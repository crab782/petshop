import { useCallback, useMemo } from 'react'
import { useAdminStore } from '@/stores/admin'
import { useAppStore } from '@/stores/useAppStore'
import { useMerchantStore } from '@/stores/merchant'
import { useUserStore } from '@/stores/user'
import type { UserRole } from '@/router/types'
import {
  filterMenuByPermission,
  hasAllPermissions,
  hasPermissionCode,
  hasRoleCode,
  isSuperAdmin,
  type PermissionInput,
  type PermissionMode,
  type PermissionMenuNode,
  type RoleInput,
} from './core'

function readStringArray(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : []
}

/** 响应式读取当前三端 store 的权限集合（等价 Vue v-permission 的 userStore.permissions 订阅） */
export function useCurrentPermissions(override?: string[]): string[] {
  const userPermissions = useUserStore((state) => state.permissions)
  const userInfoPermissions = useUserStore((state) => readStringArray(state.userInfo?.permissions))
  const adminPermissions = useAdminStore((state) => readStringArray(state.adminInfo?.permissions))
  const merchantPermissions = useMerchantStore((state) => readStringArray(state.merchantInfo?.permissions))

  return useMemo(() => {
    if (override) return override
    return Array.from(
      new Set([...userPermissions, ...userInfoPermissions, ...adminPermissions, ...merchantPermissions])
    )
  }, [override, userPermissions, userInfoPermissions, adminPermissions, merchantPermissions])
}

export function useCurrentRole(override?: UserRole): UserRole | undefined {
  const appRole = useAppStore((state) => state.role)
  const userLoggedIn = useUserStore((state) => state.isLoggedIn)
  const merchantLoggedIn = useMerchantStore((state) => state.isLoggedIn)
  const adminLoggedIn = useAdminStore((state) => state.isLoggedIn)

  return useMemo(() => {
    if (override) return override
    if (appRole) return appRole
    if (adminLoggedIn) return 'admin'
    if (merchantLoggedIn) return 'merchant'
    if (userLoggedIn) return 'user'
    return undefined
  }, [override, appRole, adminLoggedIn, merchantLoggedIn, userLoggedIn])
}

export interface UsePermissionResult {
  permissions: string[]
  role?: UserRole
  hasPermission: (permission: PermissionInput, mode?: PermissionMode) => boolean
  hasAnyPermission: (permission: PermissionInput) => boolean
  hasAllPermissions: (permission: PermissionInput) => boolean
  hasRole: (role: RoleInput) => boolean
  isSuperAdmin: boolean
  setPermissions: (permissions: string[]) => void
  clearPermissions: () => void
}

/** 统一权限 Hook：按钮权限、角色判断与权限集合管理 */
export function usePermissionChecks(overridePermissions?: string[]): UsePermissionResult {
  const permissions = useCurrentPermissions(overridePermissions)
  const role = useCurrentRole()
  const setStorePermissions = useUserStore((state) => state.setPermissions)

  const hasPermission = useCallback(
    (permission: PermissionInput, mode: PermissionMode = 'any') =>
      hasPermissionCode(permissions, permission, mode),
    [permissions]
  )
  const hasAnyPermission = useCallback(
    (permission: PermissionInput) => hasPermissionCode(permissions, permission, 'any'),
    [permissions]
  )
  const hasAll = useCallback(
    (permission: PermissionInput) => hasAllPermissions(permissions, permission),
    [permissions]
  )
  const hasRole = useCallback((required: RoleInput) => hasRoleCode(role, required), [role])

  return {
    permissions,
    role,
    hasPermission,
    hasAnyPermission,
    hasAllPermissions: hasAll,
    hasRole,
    isSuperAdmin: isSuperAdmin(permissions),
    setPermissions: setStorePermissions,
    clearPermissions: () => setStorePermissions([]),
  }
}

/** 对应 Vue v-permission 指令的布尔判定 */
export function useHasPermission(
  permission?: PermissionInput,
  mode: PermissionMode = 'any'
): boolean {
  const permissions = useCurrentPermissions()
  return hasPermissionCode(permissions, permission, mode)
}

export function useHasRole(required?: RoleInput): boolean {
  const role = useCurrentRole()
  return hasRoleCode(role, required)
}

export interface UseDynamicMenuOptions {
  role?: UserRole
  permissions?: string[]
  strictRole?: boolean
}

/** 动态菜单：按当前角色与权限集合过滤菜单树 */
export function useDynamicMenu<T extends PermissionMenuNode>(
  items: T[],
  options: UseDynamicMenuOptions = {}
): T[] {
  const permissions = useCurrentPermissions(options.permissions)
  const role = useCurrentRole(options.role)
  return useMemo(
    () => filterMenuByPermission(items, { role, permissions, strictRole: options.strictRole }),
    [items, role, permissions, options.strictRole]
  )
}

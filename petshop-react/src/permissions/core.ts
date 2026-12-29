import { useAdminStore } from '@/stores/admin'
import { useAppStore } from '@/stores/useAppStore'
import { useMerchantStore } from '@/stores/merchant'
import { useUserStore } from '@/stores/user'
import type { UserRole } from '@/router/types'

/** 对应 Vue v-permission 指令中的超级权限通配码 */
export const ALL_PERMISSIONS = '*:*:*'
export const WILDCARD_PERMISSION = '*'

export type PermissionInput = string | string[] | undefined
export type RoleInput = string | UserRole | Array<string | UserRole> | undefined
export type PermissionMode = 'any' | 'all'

export interface RoutePermissionMeta {
  requiresAuth?: boolean
  role?: string
  roles?: Array<string | UserRole>
  permission?: string | string[]
  permissions?: string[]
  permissionMode?: PermissionMode
  hidden?: boolean
  [key: string]: unknown
}

export interface PermissionContext {
  role?: string | UserRole
  permissions?: string[]
  authenticated?: boolean
  /** 菜单过滤时按 meta.role 精确限制角色可见性 */
  strictRole?: boolean
}

export interface PermissionMenuNode {
  key: string
  label: string
  permission?: string | string[]
  permissions?: string[]
  roles?: Array<string | UserRole>
  role?: string
  hidden?: boolean
  permissionMode?: PermissionMode
  children?: PermissionMenuNode[]
}

function toArray<T>(value: T | T[] | undefined): T[] {
  if (value === undefined || value === null) return []
  return Array.isArray(value) ? value : [value]
}

function patternToRegExp(pattern: string): RegExp {
  const escaped = pattern
    .split(':')
    .map((segment) => {
      if (segment === '**') return '.*'
      return segment.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '[^:]*')
    })
    .join(':')
  return new RegExp(`^${escaped}$`)
}

/** 单个权限码匹配：支持精确、*:*:*、* 以及 erp:inventory:* 段通配 */
export function matchPermissionCode(granted: string[], required: string): boolean {
  if (!required) return true
  if (granted.includes(ALL_PERMISSIONS) || granted.includes(WILDCARD_PERMISSION)) return true
  if (granted.includes(required)) return true
  if (required.includes('*')) {
    const matcher = patternToRegExp(required)
    return granted.some((item) => matcher.test(item))
  }
  return granted.some((item) => item.includes('*') && patternToRegExp(item).test(required))
}

/** 对应 Vue directive/permission.js：数组按 some 语义，支持 mode='all' 扩展 */
export function hasPermissionCode(
  granted: string[],
  required: PermissionInput,
  mode: PermissionMode = 'any'
): boolean {
  const requiredList = toArray(required).filter(Boolean)
  if (requiredList.length === 0) return true
  if (mode === 'all') return requiredList.every((code) => matchPermissionCode(granted, code))
  return requiredList.some((code) => matchPermissionCode(granted, code))
}

export function hasAllPermissions(granted: string[], required: PermissionInput): boolean {
  return hasPermissionCode(granted, required, 'all')
}

export function isSuperAdmin(granted: string[]): boolean {
  return granted.includes(ALL_PERMISSIONS) || granted.includes(WILDCARD_PERMISSION)
}

/** 角色判断：required 为 undefined/空数组时放行，支持单角色与多角色任一匹配 */
export function hasRoleCode(currentRole: string | undefined, required: RoleInput): boolean {
  const requiredList = toArray(required).filter(Boolean)
  if (requiredList.length === 0) return true
  if (!currentRole) return false
  return requiredList.includes(currentRole)
}

function readPermissionsFrom(value: unknown): string[] {
  if (Array.isArray(value)) return value.filter((item): item is string => typeof item === 'string')
  return []
}

/**
 * 聚合当前激活端的权限集合。
 * 优先取 userStore.permissions（与 Vue v-permission 指令一致），
 * 并兼容 userInfo/adminInfo/merchantInfo 中携带的权限码。
 */
export function getActivePermissions(): string[] {
  const result = new Set<string>()
  try {
    const user = useUserStore.getState()
    for (const perm of readPermissionsFrom(user.permissions)) result.add(perm)
    for (const perm of readPermissionsFrom(user.userInfo?.permissions)) result.add(perm)

    const admin = useAdminStore.getState()
    for (const perm of readPermissionsFrom(admin.adminInfo?.permissions)) result.add(perm)

    const merchant = useMerchantStore.getState()
    for (const perm of readPermissionsFrom(merchant.merchantInfo?.permissions)) result.add(perm)
  } catch {
    // 允许在非浏览器/测试环境下安全降级
  }
  return Array.from(result)
}

/** 与 vue-router meta.role 对应的当前激活角色 */
export function getActiveRole(): UserRole | undefined {
  try {
    const appRole = useAppStore.getState().role
    if (appRole) return appRole
    if (useAdminStore.getState().isLoggedIn) return 'admin'
    if (useMerchantStore.getState().isLoggedIn) return 'merchant'
    if (useUserStore.getState().isLoggedIn) return 'user'
  } catch {
    // 忽略初始化阶段的存储异常
  }
  return undefined
}

export function getRoutePermission(meta?: RoutePermissionMeta): PermissionInput {
  if (!meta) return undefined
  const list = [...toArray(meta.permission), ...toArray(meta.permissions)]
  if (list.length === 0) return undefined
  return list.length === 1 ? list[0] : list
}

/** 对应路由 meta.permission / meta.permissions 的权限校验 */
export function hasRoutePermission(meta: RoutePermissionMeta | undefined, granted: string[]): boolean {
  if (!meta) return true
  return hasPermissionCode(granted, getRoutePermission(meta), meta.permissionMode ?? 'any')
}

/** 综合判断路由/菜单是否可访问（角色 + 权限码） */
export function isRouteAuthorized(meta: RoutePermissionMeta | undefined, context: PermissionContext): boolean {
  if (!meta) return true
  const granted = context.permissions ?? getActivePermissions()
  if (context.strictRole && meta.role && context.role && meta.role !== context.role) return false
  if (!hasRoleCode(context.role, meta.roles)) return false
  return hasRoutePermission(meta, granted)
}

/** 递归过滤带 meta 的路由树，并裁剪因子项全部被过滤而空的分组 */
export function filterAuthorizedRoutes<T extends { meta?: RoutePermissionMeta; children?: T[] }>(
  routes: T[],
  context: PermissionContext
): T[] {
  const result: T[] = []
  for (const route of routes) {
    if (route.meta?.hidden) continue
    if (!isRouteAuthorized(route.meta, context)) continue
    const children = route.children ? filterAuthorizedRoutes(route.children, context) : undefined
    result.push(children ? { ...route, children } : route)
  }
  return result
}

/** 动态菜单过滤：无权限元数据的项保持可见，带权限元数据的项按当前权限裁剪 */
export function filterMenuByPermission<T extends PermissionMenuNode>(
  items: T[],
  context: PermissionContext
): T[] {
  const granted = context.permissions ?? getActivePermissions()
  const role = context.role ?? getActiveRole()
  const result: T[] = []

  for (const item of items) {
    if (item.hidden) continue
    if (context.strictRole && !hasRoleCode(role, item.roles ?? item.role)) continue
    if (!hasRoleCode(role, item.roles)) continue
    const required = [...toArray(item.permission), ...toArray(item.permissions)]
    if (!hasPermissionCode(granted, required, item.permissionMode ?? 'any')) continue

    const children = item.children ? filterMenuByPermission(item.children, context) : undefined
    if (item.children && children && children.length === 0) continue
    result.push(children ? { ...item, children } : item)
  }
  return result
}

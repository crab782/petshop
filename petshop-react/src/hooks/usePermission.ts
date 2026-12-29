import { useCallback, useState } from 'react'
import { usePermissionChecks } from '@/permissions'

export interface Permission {
  code: string
  name?: string
}

export interface UsePermissionReturn {
  hasPermission: (permissionCode: string) => boolean
  hasAnyPermission: (permissionCodes: string[]) => boolean
  hasAllPermissions: (permissionCodes: string[]) => boolean
  setPermissions: (permissions: string[]) => void
  clearPermissions: () => void
  permissions: string[]
}

/**
 * 兼容旧版 usePermission(initialPermissions) 的局部权限状态；
 * 未传初始权限时直接订阅三端 store 的当前权限集合。
 */
export function usePermission(initialPermissions: string[] = []): UsePermissionReturn {
  const [localPermissions, setLocalPermissions] = useState<string[]>(initialPermissions)
  const hasInitialOverride = initialPermissions.length > 0
  const checks = usePermissionChecks(hasInitialOverride ? localPermissions : undefined)

  const setPermissions = useCallback(
    (permissions: string[]) => {
      if (hasInitialOverride) setLocalPermissions(permissions)
      else checks.setPermissions(permissions)
    },
    [hasInitialOverride, checks]
  )
  const clearPermissions = useCallback(() => setPermissions([]), [setPermissions])
  const hasPermission = useCallback(
    (permissionCode: string) => checks.hasPermission(permissionCode),
    [checks]
  )
  const hasAnyPermission = useCallback(
    (permissionCodes: string[]) => checks.hasAnyPermission(permissionCodes),
    [checks]
  )
  const hasAllPermissions = useCallback(
    (permissionCodes: string[]) => checks.hasAllPermissions(permissionCodes),
    [checks]
  )

  return {
    hasPermission,
    hasAnyPermission,
    hasAllPermissions,
    setPermissions,
    clearPermissions,
    permissions: checks.permissions,
  }
}

export default usePermission

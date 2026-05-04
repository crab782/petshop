import { useState, useCallback } from 'react'

export interface Permission {
  code: string
  name?: string
}

interface UsePermissionReturn {
  hasPermission: (permissionCode: string) => boolean
  hasAnyPermission: (permissionCodes: string[]) => boolean
  hasAllPermissions: (permissionCodes: string[]) => boolean
  setPermissions: (permissions: string[]) => void
  clearPermissions: () => void
  permissions: string[]
}

export function usePermission(initialPermissions: string[] = []): UsePermissionReturn {
  const [permissions, setPermissionsState] = useState<string[]>(initialPermissions)

  const hasPermission = useCallback((permissionCode: string): boolean => {
    return permissions.indexOf(permissionCode) !== -1
  }, [permissions])

  const hasAnyPermission = useCallback((permissionCodes: string[]): boolean => {
    return permissionCodes.some(code => permissions.indexOf(code) !== -1)
  }, [permissions])

  const hasAllPermissions = useCallback((permissionCodes: string[]): boolean => {
    return permissionCodes.every(code => permissions.indexOf(code) !== -1)
  }, [permissions])

  const setPermissions = useCallback((newPermissions: string[]): void => {
    setPermissionsState(newPermissions)
  }, [])

  const clearPermissions = useCallback((): void => {
    setPermissionsState([])
  }, [])

  return {
    hasPermission,
    hasAnyPermission,
    hasAllPermissions,
    setPermissions,
    clearPermissions,
    permissions
  }
}

export default usePermission

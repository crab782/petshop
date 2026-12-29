import type { ReactNode } from 'react'
import { useCurrentPermissions, useCurrentRole } from './hooks'
import { hasPermissionCode, hasRoleCode, type PermissionInput, type PermissionMode, type RoleInput } from './core'

export interface CanProps {
  permission?: PermissionInput
  permissions?: PermissionInput
  /** 'any'（默认，与 Vue v-permission 一致）或 'all' */
  mode?: PermissionMode
  all?: boolean
  role?: RoleInput
  roles?: RoleInput
  /** remove：不渲染；hide：渲染但 display:none（与 Vue v-permission 指令行为一致） */
  renderMode?: 'remove' | 'hide'
  fallback?: ReactNode
  children: ReactNode
}

/**
 * 权限控制组件：同时覆盖 Vue 的 v-permission 指令与 v-if 按钮权限写法。
 * 支持 renderMode='hide' 精确复刻指令的 display:none 隐藏与权限恢复行为。
 */
export function Can({
  permission,
  permissions,
  mode,
  all = false,
  role,
  roles,
  renderMode = 'remove',
  fallback = null,
  children,
}: CanProps) {
  const granted = useCurrentPermissions()
  const currentRole = useCurrentRole()
  const required = permission ?? permissions
  const effectiveMode: PermissionMode = mode ?? (all ? 'all' : 'any')

  const allowed =
    hasPermissionCode(granted, required, effectiveMode) &&
    hasRoleCode(currentRole, role ?? roles)

  if (allowed) return <>{children}</>
  if (renderMode === 'hide') return <div style={{ display: 'none' }}>{children}</div>
  return <>{fallback}</>
}

/** 与 Vue v-permission 指令等价的声明式组件别名 */
export const Permission = Can

export default Can

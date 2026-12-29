import { useMemo } from 'react'
import { generateMenuRoutes, rootRoutes, type GenerateMenuOptions, type GeneratedMenuRoute } from '@/router'
import { useCurrentPermissions, useCurrentRole } from './hooks'

/**
 * 基于路由表 meta 生成动态菜单（与 Vue meta.icon / meta.title / meta.permission / meta.hidden 对应）。
 * 未显式配置权限码的路由保持可见，带 permission 的运营路由按当前权限裁剪。
 */
export function buildDynamicMenuFromRoutes(options: GenerateMenuOptions = {}): GeneratedMenuRoute[] {
  return generateMenuRoutes(rootRoutes, '', { ...options, applyPermission: true })
}

export function useDynamicRoutes(options: GenerateMenuOptions = {}): GeneratedMenuRoute[] {
  const optionPermissions = options.permissions
  const optionRole = options.role
  const strictRole = options.strictRole
  const applyPermission = options.applyPermission
  const permissions = useCurrentPermissions(optionPermissions)
  const role = useCurrentRole(optionRole)
  return useMemo(
    () => buildDynamicMenuFromRoutes({ strictRole, applyPermission, permissions, role }),
    [optionPermissions, optionRole, strictRole, applyPermission, permissions, role]
  )
}

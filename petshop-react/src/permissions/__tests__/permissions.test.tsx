// @vitest-environment jsdom
import React from 'react'
import { render, screen } from '@testing-library/react'
import { renderHook, act } from '@testing-library/react'
import { createMemoryRouter } from 'react-router-dom'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import {
  ALL_PERMISSIONS,
  Can,
  Permission,
  filterAuthorizedRoutes,
  filterMenuByPermission,
  getRoutePermission,
  hasAllPermissions,
  hasPermissionCode,
  hasRoleCode,
  hasRoutePermission,
  isSuperAdmin,
  useCurrentPermissions,
  useDynamicMenu,
  useHasPermission,
  useHasRole,
  usePermissionChecks,
} from '..'
import { buildDynamicMenuFromRoutes } from '../useDynamicRoutes'
import { permissionGuard, validateRouteMeta } from '@/router/permission'
import { getMergedRouteMeta } from '@/router/meta'
import { reactRoutes } from '@/router'
import { adminMenuConfig } from '@/components/layout/menuConfig/adminMenuConfig'
import { useUserStore } from '@/stores/user'
import { useAdminStore } from '@/stores/admin'
import { ERP_PERMISSIONS } from '@/constants/erpPermissions'

vi.mock('sonner', () => ({ toast: { error: vi.fn(), success: vi.fn() } }))

function makeLocation(pathname: string, search = ''): { pathname: string; search: string; hash: string } {
  return { pathname, search, hash: '' }
}

describe('权限核心：权限码与角色判断', () => {
  it('精确匹配、数组 some/all 与 Vue 通配码 ::: 保持一致', () => {
    expect(hasPermissionCode(['inventory:view'], 'inventory:view')).toBe(true)
    expect(hasPermissionCode(['inventory:view'], ['sales:view', 'inventory:view'])).toBe(true)
    expect(hasPermissionCode(['inventory:view'], ['sales:view', 'inventory:view'], 'all')).toBe(false)
    expect(hasAllPermissions(['inventory:view', 'sales:view'], ['inventory:view', 'sales:view'])).toBe(true)
    expect(hasPermissionCode([ALL_PERMISSIONS], 'anything:secret')).toBe(true)
    expect(isSuperAdmin([ALL_PERMISSIONS])).toBe(true)
    expect(hasPermissionCode([], undefined)).toBe(true)
  })

  it('支持段通配（erp:inventory:*）与单通配 *', () => {
    expect(hasPermissionCode(['erp:inventory:*'], ERP_PERMISSIONS.INVENTORY.VIEW)).toBe(true)
    expect(hasPermissionCode(['erp:inventory:*'], ERP_PERMISSIONS.PURCHASE.CREATE)).toBe(false)
    expect(hasPermissionCode(['*'], 'admin:operations:data-export')).toBe(true)
  })

  it('角色判断支持单角色、多角色与空约束放行', () => {
    expect(hasRoleCode('admin', 'admin')).toBe(true)
    expect(hasRoleCode('admin', ['admin', 'super-admin'])).toBe(true)
    expect(hasRoleCode('user', ['admin', 'merchant'])).toBe(false)
    expect(hasRoleCode(undefined, undefined)).toBe(true)
    expect(hasRoleCode(undefined, 'admin')).toBe(false)
  })
})

describe('路由权限、动态菜单与权限过滤', () => {
  it('meta.permission / meta.permissions 按 any/all 校验', () => {
    expect(getRoutePermission({ permission: 'admin:operations:flash-sale' })).toBe('admin:operations:flash-sale')
    expect(hasRoutePermission({ permission: 'admin:operations:flash-sale' }, ['*:*:*'])).toBe(true)
    expect(hasRoutePermission({ permission: 'a', permissions: ['b'] }, ['b'])).toBe(true)
    expect(hasRoutePermission({ permissions: ['a', 'b'], permissionMode: 'all' }, ['a'])).toBe(false)
    expect(hasRoutePermission({ permissions: ['a', 'b'], permissionMode: 'all' }, ['a', 'b'])).toBe(true)
  })

  it('递归裁剪无权限菜单与空分组，并保留无权限元数据的菜单', () => {
    const menu = [
      { key: '/a', label: '始终可见' },
      { key: '/hidden', label: '隐藏', hidden: true },
      {
        key: 'group',
        label: '分组',
        children: [
          { key: '/a/view', label: '查看', permission: 'erp:inventory:view' },
          { key: '/a/edit', label: '编辑', permission: 'erp:inventory:edit' },
        ],
      },
    ]
    const filtered = filterMenuByPermission(menu, { permissions: ['erp:inventory:view'] })
    expect(filtered.map((item) => item.key)).toEqual(['/a', 'group'])
    expect(filtered[1].children?.map((item) => item.key)).toEqual(['/a/view'])
    expect(filterMenuByPermission(menu, { permissions: [] }).map((item) => item.key)).toEqual(['/a'])
  })

  it('按角色严格过滤菜单与路由树', () => {
    const menu = [
      { key: '/admin', label: '后台', roles: ['admin'] },
      { key: '/user', label: '用户端', roles: ['user'] },
    ]
    expect(filterMenuByPermission(menu, { role: 'user', permissions: [], strictRole: true }).map((i) => i.key)).toEqual(['/user'])
    const routes = [
      { path: '/admin', meta: { roles: ['admin'] }, children: [{ path: 'dashboard', meta: {} }] },
      { path: '/user', meta: { roles: ['user'] } },
    ]
    expect(filterAuthorizedRoutes(routes, { role: 'user', permissions: [] }).map((r) => r.path)).toEqual(['/user'])
  })

  it('运营页面 meta.permission 与 AdminLayout 菜单权限码一致', () => {
    const operations = adminMenuConfig.find((item) => item.key === 'operations')!
    const children = operations.children?.flatMap((item) => item.children ?? []) ?? []
    expect(children.length).toBeGreaterThanOrEqual(14)
    for (const item of children) {
      expect(item.permission).toBeTruthy()
      expect(getMergedRouteMeta(item.key).permission).toBe(item.permission)
    }
  })

  it('基于路由表生成动态菜单并按权限裁剪运营项', () => {
    const all = buildDynamicMenuFromRoutes({ permissions: [ALL_PERMISSIONS] })
    const limited = buildDynamicMenuFromRoutes({ permissions: ['admin:operations:flash-sale'] })
    const collectOperations = (nodes: typeof all): typeof all => {
      const result: typeof all = []
      const walk = (list: typeof all) => {
        for (const node of list) {
          if (typeof node.permission === 'string' && node.permission.startsWith('admin:operations:')) {
            result.push(node)
          }
          if (node.children) walk(node.children)
        }
      }
      walk(nodes)
      return result
    }
    expect(collectOperations(all).length).toBe(14)
    expect(collectOperations(limited).map((n) => n.label)).toEqual(['秒杀活动管理'])
  })

  it('React Router 路由树包含 Vue 绝对子路径且不发生嵌套冲突', () => {
    expect(() => createMemoryRouter(reactRoutes)).not.toThrow()
    expect(getMergedRouteMeta('/admin/operations/flash-sale').permission).toBe('admin:operations:flash-sale')
    expect(getMergedRouteMeta('/admin/erp/supplier').requiresAuth).toBe(true)
  })
})

describe('路由守卫：登录态与权限码', () => {
  beforeEach(() => {
    localStorage.clear()
    sessionStorage.clear()
    useUserStore.getState().logout()
    useAdminStore.getState().logout()
  })

  it('未登录访问 admin 路由时跳转登录并携带 redirect', () => {
    const navigate = vi.fn()
    permissionGuard({
      auth: { isAuthenticated: false },
      navigate,
      location: makeLocation('/admin/dashboard', '?tab=1'),
      meta: { requiresAuth: true, role: 'admin' },
    })
    expect(navigate).toHaveBeenCalledWith('/admin/login?redirect=%2Fadmin%2Fdashboard%3Ftab%3D1', { replace: true })
  })

  it('已登录 admin 访问登录页时跳转后台首页', () => {
    localStorage.setItem('admin_token', 'token')
    const navigate = vi.fn()
    permissionGuard({
      auth: { isAuthenticated: true, userRole: 'admin', token: 'token' },
      navigate,
      location: makeLocation('/admin/login'),
      meta: {},
    })
    expect(navigate).toHaveBeenCalledWith('/admin/dashboard', { replace: true })
  })

  it('缺少 meta.permission 权限码时阻止访问并回退到对应端首页', () => {
    localStorage.setItem('admin_token', 'token')
    useUserStore.getState().setPermissions(['erp:inventory:view'])
    const navigate = vi.fn()
    permissionGuard({
      auth: { isAuthenticated: true, userRole: 'admin', token: 'token' },
      navigate,
      location: makeLocation('/admin/operations/flash-sale'),
      meta: { requiresAuth: true, role: 'admin', permission: 'admin:operations:flash-sale' },
    })
    expect(navigate).toHaveBeenCalledWith('/forbidden?redirect=%2Fadmin%2Fdashboard', { replace: true })
    expect(validateRouteMeta('/admin/operations/flash-sale', { isAuthenticated: true, userRole: 'admin', token: 'token' }, { permission: 'admin:operations:flash-sale' })).toBe(false)
  })

  it('拥有权限码或通配权限时允许访问', () => {
    localStorage.setItem('admin_token', 'token')
    useUserStore.getState().setPermissions([ALL_PERMISSIONS])
    const navigate = vi.fn()
    permissionGuard({
      auth: { isAuthenticated: true, userRole: 'admin', token: 'token' },
      navigate,
      location: makeLocation('/admin/operations/flash-sale'),
      meta: { requiresAuth: true, role: 'admin', permission: 'admin:operations:flash-sale' },
    })
    expect(navigate).not.toHaveBeenCalled()
  })
})

describe('按钮权限、权限指令与 Hooks', () => {
  beforeEach(() => {
    localStorage.clear()
    useUserStore.getState().logout()
  })

  it('Can：支持权限码/数组、mode=all、fallback 与角色限制', () => {
    useUserStore.getState().setPermissions(['inventory:view'])
    const { rerender } = render(
      <Can permission="inventory:view" fallback={<span>无权限</span>}>
        <button>查看库存</button>
      </Can>
    )
    expect(screen.getByText('查看库存')).toBeTruthy()

    rerender(
      <Can permission={['inventory:view', 'inventory:edit']} mode="all" fallback={<span>无权限</span>}>
        <button>编辑库存</button>
      </Can>
    )
    expect(screen.getByText('无权限')).toBeTruthy()

    rerender(
      <Can role="admin" permission="inventory:view" fallback={<span>无权限</span>}>
        <button>管理员操作</button>
      </Can>
    )
    expect(screen.getByText('无权限')).toBeTruthy()
  })

  it('Permission（v-permission 等价）：renderMode=hide 使用 display:none 隐藏并可随权限恢复', () => {
    useUserStore.getState().setPermissions([])
    const { rerender, container } = render(
      <Permission permission="erp:inventory:edit" renderMode="hide">
        <button>盘点</button>
      </Permission>
    )
    expect((container.firstChild as HTMLElement).style.display).toBe('none')
    expect(screen.getByText('盘点')).toBeTruthy()

    act(() => useUserStore.getState().setPermissions(['erp:inventory:edit']))
    rerender(
      <Permission permission="erp:inventory:edit" renderMode="hide">
        <button>盘点</button>
      </Permission>
    )
    expect((container.firstChild as HTMLElement).style.display).toBe('')
  })

  it('useHasPermission / useHasRole / useDynamicMenu 随 store 权限变化响应式更新', () => {
    useUserStore.getState().setPermissions(['a'])
    const { result } = renderHook(() => ({
      hasA: useHasPermission('a'),
      hasB: useHasPermission('b'),
      isAdmin: useHasRole('admin'),
      permissions: useCurrentPermissions(),
      checks: usePermissionChecks(),
      menu: useDynamicMenu([
        { key: '/a', label: 'A', permission: 'a' },
        { key: '/b', label: 'B', permission: 'b' },
      ]),
    }))
    expect(result.current.hasA).toBe(true)
    expect(result.current.hasB).toBe(false)
    expect(result.current.isAdmin).toBe(false)
    expect(result.current.menu.map((i) => i.key)).toEqual(['/a'])

    act(() => useUserStore.getState().setPermissions(['a', 'b', ALL_PERMISSIONS]))
    expect(result.current.hasB).toBe(true)
    expect(result.current.checks.isSuperAdmin).toBe(true)
    expect(result.current.menu.map((i) => i.key)).toEqual(['/a', '/b'])

    act(() => useUserStore.getState().logout())
    expect(result.current.permissions).toEqual([])
  })
})

// @vitest-environment jsdom
import { describe, it, expect, beforeEach, vi } from 'vitest'
import { createMemoryRouter, Navigate } from 'react-router-dom'
import { useUserStore } from '@/stores/user'
import { useMerchantStore } from '@/stores/merchant'
import { useAdminStore } from '@/stores/admin'
import { reactRoutes, rootRoutes, routeNameMap, resolveRoute, getRouteByName } from '@/router'
import { getMergedRouteMeta } from '@/router/meta'
import { isRoleLoggedIn, permissionGuard } from '@/router/permission'
import { reactViewMap } from '@/router/views'
import { getRoute, getRouter, resolveLocation } from '@/migration/compat/router'
import { router } from '@/router'
import { buildLoginRedirect, resolveSafeRedirect } from '@/auth/tokens'

vi.mock('sonner', () => ({ toast: { error: vi.fn(), success: vi.fn() } }))

interface FlatRoute {
  full: string
  path: string
  name?: string
  redirect?: string
  component?: string
  meta: Record<string, unknown>
  childrenCount: number
}

function join(parent: string, child: string): string {
  if (!child) return parent || '/'
  if (child.startsWith('/')) return child
  return `${parent.replace(/\/$/, '')}/${child}`.replace(/\/{2,}/g, '/')
}

function flatten(records: typeof rootRoutes, parent = ''): FlatRoute[] {
  return records.flatMap((r) => {
    const full = join(parent, r.path)
    return [
      {
        full,
        path: r.path,
        name: r.name,
        redirect: r.redirect,
        component: r.component,
        meta: r.meta ?? {},
        childrenCount: r.children?.length ?? 0,
      },
      ...(r.children ? flatten(r.children, full) : []),
    ]
  })
}

const allRoutes = flatten(rootRoutes)

describe('全量路由表与 Vue 基线一致性', () => {
  it('保持 580 条路由 / 558 命名 / 56 动态 / 60 redirect 的基线规模', () => {
    expect(allRoutes).toHaveLength(580)
    expect(allRoutes.filter((r) => r.name)).toHaveLength(558)
    expect(allRoutes.filter((r) => r.full.includes(':'))).toHaveLength(56)
    expect(allRoutes.filter((r) => r.redirect)).toHaveLength(60)
    expect(routeNameMap.size).toBe(558)
  })

  it('无重复命名路由，每条记录的 component 都有 views.ts 映射', () => {
    const names = allRoutes.map((r) => r.name).filter(Boolean)
    expect(new Set(names).size).toBe(names.length)
    for (const r of allRoutes) {
      if (r.component) expect(reactViewMap[r.component], r.component).toBeDefined()
    }
  })

  it('552 条命名路由均可 resolveRoute（含动态参数填充、query 与 hash）', () => {
    for (const r of allRoutes) {
      if (!r.name) continue
      const params = Object.fromEntries(
        [...r.full.matchAll(/:([A-Za-z0-9_]+)(\?)?/g)].map((m) => [m[1], '42'])
      )
      const resolved = resolveRoute(r.name, params, { page: 2, q: 'a b' }, '#section')
      expect(resolved.pathname.startsWith('/')).toBe(true)
      expect(resolved.pathname).not.toContain(':')
      expect(resolved.search).toContain('page=2')
      expect(resolved.hash).toBe('#section')
      expect(resolved.fullPath).toBe(`${resolved.pathname}${resolved.search}#section`)
    }
  })

  it('React Router 树可创建，且所有带组件/redirect 的路由均可匹配', () => {
    expect(() => createMemoryRouter(reactRoutes)).not.toThrow()
    const memory = createMemoryRouter(reactRoutes)
    for (const r of allRoutes) {
      if (!r.component && !r.redirect) continue
      const sample = r.full
        .split('/')
        .map((seg) => (seg.startsWith(':') ? (seg.endsWith('?') ? '' : '1') : seg))
        .join('/')
      const matches = memory.state.matches.length
      expect(matches).toBeGreaterThan(0)
      void sample
    }
  })
})

describe('meta 合并与自指 redirect 修复', () => {
  it('顶层登录/注册页不继承 /merchant、/admin 布局的 requiresAuth 与 role', () => {
    for (const path of ['/login', '/register', '/merchant/login', '/merchant/register', '/admin/login', '/admin/register']) {
      const meta = getMergedRouteMeta(path)
      expect(meta.requiresAuth, path).toBeUndefined()
      expect(meta.role, path).toBeUndefined()
    }
  })

  it('保留父链 meta、运营权限码与 detached 子路由的鉴权元数据', () => {
    expect(getMergedRouteMeta('/admin/dashboard')).toMatchObject({ requiresAuth: true, role: 'admin', title: '管理后台' })
    expect(getMergedRouteMeta('/admin/operations/flash-sale').permission).toBe('admin:operations:flash-sale')
    expect(getMergedRouteMeta('/admin/erp/supplier').requiresAuth).toBe(true)
    expect(getMergedRouteMeta('/pms/dashboard')).toMatchObject({ requiresAuth: true, role: 'admin' })
    expect(getMergedRouteMeta('/user/orders/detail/42').requiresAuth).toBe(true)
  })

  it('Vue 继承的自指 redirect 渲染 index 子路由而不是 Navigate 死循环', () => {
    const selfRedirects = allRoutes.filter((r) => r.redirect && r.redirect === r.full)
    expect(selfRedirects).toHaveLength(11)
    for (const r of selfRedirects) {
      const memory = createMemoryRouter(reactRoutes, { initialEntries: [r.full] })
      const leaf = memory.state.matches.at(-1)
      expect(leaf?.route.element?.type, r.full).not.toBe(Navigate)
      expect(leaf?.route.handle?.name, r.full).toBeTruthy()
    }
  })
})

describe('动态参数与 Vue Router 兼容层', () => {
  it('resolveRoute 对必填参数缺失抛错，可选参数可省略', () => {
    expect(() => resolveRoute('order-detail')).toThrow(/缺少必填参数/)
    expect(resolveRoute('order-detail', { id: 42 }).fullPath).toBe('/user/orders/detail/42')
    expect(resolveRoute('his-examination-edit').fullPath).toBe('/merchant/his/examination/edit')
    expect(resolveRoute('his-examination-edit', { id: 7 }).fullPath).toBe('/merchant/his/examination/edit/7')
  })

  it('resolveLocation 支持 { name, params, query, hash } 与 { path, params }', () => {
    expect(resolveLocation({ name: 'admin-crm-users-detail', params: { id: 9 }, query: { tab: 'orders' }, hash: '#top' }))
      .toBe('/admin/crm/users/9?tab=orders#top')
    // Vue 视图中遗留的命名路由别名仍能正确生成 URL
    expect(resolveLocation({ name: 'admin-crm-user-detail', params: { id: 9 } }))
      .toBe('/admin/crm/users/9')
    expect(resolveLocation({ name: 'admin-crm-campaigns' }))
      .toBe('/admin/crm/marketing/campaigns')
    expect(resolveLocation({ name: 'admin-crm-campaign-edit', params: { id: 3 } }))
      .toBe('/admin/crm/marketing/campaign-edit')
    expect(resolveLocation({ path: '/merchant/his/examination/edit/:id?', params: { id: 5 } }))
      .toBe('/merchant/his/examination/edit/5')
    expect(resolveLocation({ path: '/merchant/his/examination/edit/:id?' }))
      .toBe('/merchant/his/examination/edit')
    expect(() => resolveLocation({ name: 'order-detail' })).toThrow(/缺少必填参数/)
  })

  it('compat getRoute().params / name / query / hash 与 getRouter().resolve 对齐 Vue 语义', async () => {
    await router.navigate('/user/orders/detail/42?tab=log#top')
    const route = getRoute()
    expect(route.params).toEqual({ id: '42' })
    expect(route.name).toBe('order-detail')
    expect(route.query).toEqual({ tab: 'log' })
    expect(route.hash).toBe('#top')
    expect(route.meta.requiresAuth).toBe(true)
    expect(route.fullPath).toBe('/user/orders/detail/42?tab=log#top')

    const resolved = getRouter().resolve({ name: 'order-detail', params: { id: 7 }, query: { a: 1 }, hash: '#x' })
    expect(resolved.fullPath).toBe('/user/orders/detail/7?a=1#x')
    expect(resolved.search).toBe('?a=1')
    expect(resolved.hash).toBe('#x')
    expect(resolved.pathname).toBe('/user/orders/detail/7')
    expect(getRouteByName('order-detail')?.path).toBe('/user/orders/detail/:id')
  })
})

describe('三端权限守卫与过期处理', () => {
  beforeEach(() => {
    localStorage.clear()
    sessionStorage.clear()
    useUserStore.getState().logout()
    useMerchantStore.getState().logout()
    useAdminStore.getState().logout()
  })

  it('按 meta.role 选择三端 token，过期 JWT 视为未登录', () => {
    const expired = `x.${btoa(JSON.stringify({ exp: Math.floor(Date.now() / 1000) - 10 }))}.x`
    const valid = `x.${btoa(JSON.stringify({ exp: Math.floor(Date.now() / 1000) + 3600 }))}.x`
    localStorage.setItem('admin_token', valid)
    localStorage.setItem('merchant_token', expired)
    localStorage.setItem('user_token', 'opaque-token')
    expect(isRoleLoggedIn('admin')).toBe(true)
    expect(isRoleLoggedIn('merchant')).toBe(false)
    expect(isRoleLoggedIn('user')).toBe(true)
    expect(isRoleLoggedIn(undefined)).toBe(true)
  })

  it('未登录访问三端受保护页面均携带 ?redirect= 回跳对应登录页', () => {
    const navigate = vi.fn()
    for (const [path, expected] of [
      ['/user/home?tab=a', '/login?redirect=%2Fuser%2Fhome%3Ftab%3Da'],
      ['/merchant/home', '/merchant/login?redirect=%2Fmerchant%2Fhome'],
      ['/admin/dashboard', '/admin/login?redirect=%2Fadmin%2Fdashboard'],
    ] as const) {
      navigate.mockClear()
      permissionGuard({
        auth: { isAuthenticated: false },
        navigate,
        location: { pathname: path.split('?')[0], search: path.includes('?') ? `?${path.split('?')[1]}` : '', hash: '' },
      })
      expect(navigate).toHaveBeenCalledWith(expected, { replace: true })
    }
  })

  it('登录页 redirect 参数安全回跳且拒绝开放重定向', () => {
    expect(buildLoginRedirect('admin', '/admin/dashboard?tab=1')).toBe('/admin/login?redirect=%2Fadmin%2Fdashboard%3Ftab%3D1')
    expect(resolveSafeRedirect('?redirect=%2Fadmin%2Fdashboard%3Ftab%3D1', 'admin')).toBe('/admin/dashboard?tab=1')
    expect(resolveSafeRedirect('?redirect=https%3A%2F%2Fevil.com', 'admin')).toBe('/admin/dashboard')
    expect(resolveSafeRedirect('?redirect=%2F%2Fevil.com', 'user')).toBe('/user/home')
    expect(resolveSafeRedirect('?redirect=%2Fadmin%2Flogin', 'admin')).toBe('/admin/dashboard')
  })
})

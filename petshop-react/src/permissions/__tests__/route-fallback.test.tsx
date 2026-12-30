// @vitest-environment jsdom
import { describe, it, expect } from 'vitest'
import { createMemoryRouter } from 'react-router-dom'
import { reactRoutes } from '@/router'

describe('默认路由与 404', () => {
  it('/ 配置了到 /user/home 的重定向', () => {
    const root = (reactRoutes as any[]).find((r) => r.path === '/')
    expect(root?.handle?.redirect).toBe('/user/home')
  })

  it('/admin 重定向到 /admin/dashboard', () => {
    const router = createMemoryRouter(reactRoutes, { initialEntries: ['/admin'] })
    const match = router.state.matches.find((m: any) => (m.route.handle as any)?.redirect === '/admin/dashboard')
    expect(match).toBeTruthy()
  })

  it('/merchant 重定向到 /merchant/home', () => {
    const router = createMemoryRouter(reactRoutes, { initialEntries: ['/merchant'] })
    const match = router.state.matches.find((m: any) => (m.route.handle as any)?.redirect === '/merchant/home')
    expect(match).toBeTruthy()
  })

  it('/user 重定向到 /user/home', () => {
    const router = createMemoryRouter(reactRoutes, { initialEntries: ['/user'] })
    const match = router.state.matches.find((m: any) => (m.route.handle as any)?.redirect === '/user/home')
    expect(match).toBeTruthy()
  })

  it('未知路径命中 404 通配路由', () => {
    const router = createMemoryRouter(reactRoutes, { initialEntries: ['/no-such-page-xyz'] })
    const leaf = router.state.matches.at(-1)
    expect(leaf?.route.path).toBe('*')
  })
})

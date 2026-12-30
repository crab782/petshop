// @vitest-environment jsdom
import { describe, it, expect } from 'vitest'
import { createMemoryRouter } from 'react-router-dom'
import { reactRoutes } from '@/router'

describe('detached 路由渲染冒烟', () => {
  const cases: Array<[string, string]> = [
    ['/admin/erp/supplier', 'admin-erp-supplier'],
    ['/admin/erp/purchase', 'admin-erp-purchase'],
    ['/admin/erp/logistics', 'admin-erp-logistics'],
    ['/admin/erp/cold-chain', 'admin-erp-cold-chain'],
    ['/pms/dashboard', 'admin-pms-dashboard'],
  ]

  for (const [path, expectedName] of cases) {
    it(`${path} 命中 ${expectedName}`, () => {
      const router = createMemoryRouter(reactRoutes, { initialEntries: [path] })
      const leaf = router.state.matches.at(-1)
      expect(leaf?.route.handle?.name).toBe(expectedName)
    })
  }
})

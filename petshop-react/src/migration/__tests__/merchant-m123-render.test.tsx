// @vitest-environment jsdom
// M1/M2/M3 商家端模块渲染回归：后台首页 / 店铺管理(20页) / 预约与排队(16页)
// 覆盖 migrated 生成页与 shim→手写页两条实现路径的运行时渲染。
import React from 'react'
import { describe, it, expect, vi, beforeAll, afterEach } from 'vitest'
import { render, cleanup } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { setupApiMocks } from '@/migration/__tests__/helpers/migrated-page'

beforeAll(() => { setupApiMocks() })
afterEach(() => { cleanup() })

const PAGES: Array<[string, string]> = [
  ['M1', 'merchant/merchant-home/index'],
  ['M2', 'merchant/shop-info/index'],
  ['M2', 'merchant/shop-info/qualification'],
  ['M2', 'merchant/shop-info/status'],
  ['M2', 'merchant/shop-edit/index'],
  ['M2', 'merchant/shop-staff/index'],
  ['M2', 'merchant/shop-settings/index'],
  ['M2', 'merchant/shop-statistics/index'],
  ['M2', 'merchant/qualification/index'],
  ['M2', 'merchant/qualification/detail'],
  ['M2', 'merchant/qualification/review'],
  ['M2', 'merchant/qualification/upload'],
  ['M2', 'merchant/staff/index'],
  ['M2', 'merchant/staff/detail'],
  ['M2', 'merchant/staff/edit'],
  ['M2', 'merchant/staff/attendance'],
  ['M2', 'merchant/staff/salary'],
  ['M2', 'merchant/settings/announcements'],
  ['M2', 'merchant/settings/pricing'],
  ['M2', 'merchant/settings/promotions'],
  ['M2', 'merchant/settings/rules'],
  ['M3', 'merchant/merchant-appointments/index'],
  ['M3', 'merchant/appointments/index'],
  ['M3', 'merchant/appointments/calendar'],
  ['M3', 'merchant/appointments/edit'],
  ['M3', 'merchant/appointments/queue'],
  ['M3', 'merchant/appointments/allocation'],
  ['M3', 'merchant/pms/appointments/index'],
  ['M3', 'merchant/pms/appointments/calendar'],
  ['M3', 'merchant/pms/appointments/edit'],
  ['M3', 'merchant/pms/appointments/queue'],
  ['M3', 'merchant/pms/appointments/allocation'],
  ['M3', 'merchant/stats-appointments/index'],
  ['M3', 'merchant/queue/index'],
  ['M3', 'merchant/schedule/index'],
  ['M3', 'merchant/schedule/edit'],
  ['M3', 'merchant/pms/technicians/schedule'],
]

describe('M1/M2/M3 商家端模块全页面渲染', () => {
  for (const [mod, page] of PAGES) {
    it(`[${mod}] ${page}`, async () => {
      const mod1 = await import(`@/migrated/views/${page}`)
      const Component = mod1.default
      expect(typeof Component).toBe('function')
      const { container } = render(<MemoryRouter><Component /></MemoryRouter>)
      expect(container.innerHTML.length).toBeGreaterThan(0)
      expect(container.innerHTML).not.toContain('页面待迁移')
      expect(container.innerHTML).not.toContain('尚未转换为 React')
    })
  }
})

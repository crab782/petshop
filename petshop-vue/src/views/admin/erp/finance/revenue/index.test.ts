/**
 * 平台营收页面组件测试
 */

import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { createTestingPinia } from '@pinia/testing'
import { createRouter, createMemoryHistory } from 'vue-router'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'

import PlatformRevenue from '@/views/admin/erp/finance/revenue/index.vue'
import { mockRevenues } from '@/test/erp/mocks/finance-mock'

vi.mock('@/api/erp/platform-revenue', () => ({
  getRevenueList: vi.fn(() => Promise.resolve({
    data: mockRevenues,
    total: mockRevenues.length
  })),
  exportRevenue: vi.fn(() => Promise.resolve({}))
}))

describe('PlatformRevenue Component', () => {
  let wrapper: any

  const createWrapper = () => {
    return mount(PlatformRevenue, {
      global: {
        plugins: [
          ElementPlus,
          createTestingPinia({
            createSpy: vi.fn
          }),
          createRouter({
            history: createMemoryHistory(),
            routes: [{ path: '/admin/erp/finance/revenue', component: PlatformRevenue }]
          })
        ],
        stubs: {
          'el-breadcrumb': true,
          'el-card': true,
          'el-input': true,
          'el-select': true,
          'el-option': true,
          'el-date-picker': true,
          'el-button': true,
          'el-table': true,
          'el-table-column': true,
          'el-tag': true,
          'el-pagination': true,
          'el-empty': true,
          'el-dialog': true,
          'e-chart': true
        }
      }
    })
  }

  beforeEach(async () => {
    wrapper = createWrapper()
    await flushPromises()
  })

  it('should render revenue page', () => {
    expect(wrapper.find('.revenue-page').exists()).toBe(true)
  })

  it('should display search bar', () => {
    expect(wrapper.find('.search-bar').exists()).toBe(true)
  })

  it('should display date range picker', () => {
    const datePicker = wrapper.find('.el-date-picker')
    expect(datePicker.exists()).toBe(true)
  })

  it('should display export button', () => {
    const exportButton = wrapper.find('button:has-text("导出")')
    expect(exportButton.exists()).toBe(true)
  })

  it('should display table with revenue data', async () => {
    const { getRevenueList } = await import('@/api/erp/platform-revenue')
    expect(getRevenueList).toHaveBeenCalled()
  })

  it('should display revenue information', () => {
    expect(wrapper.text()).toContain('125000')
    expect(wrapper.text()).toContain('110000')
  })

  it('should display growth rate', () => {
    expect(wrapper.text()).toContain('12.5')
    expect(wrapper.text()).toContain('8.3')
  })

  it('should display revenue breakdown', () => {
    expect(wrapper.text()).toContain('45000')
    expect(wrapper.text()).toContain('80000')
  })

  it('should display pagination', () => {
    const pagination = wrapper.find('.el-pagination')
    expect(pagination.exists()).toBe(true)
  })

  it('should display chart', () => {
    const chart = wrapper.find('.e-chart')
    expect(chart.exists()).toBe(true)
  })
})

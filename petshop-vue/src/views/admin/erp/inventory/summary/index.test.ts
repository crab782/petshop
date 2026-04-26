/**
 * 库存总览页面组件测试
 */

import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { createTestingPinia } from '@pinia/testing'
import { createRouter, createMemoryHistory } from 'vue-router'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'

import InventorySummary from '@/views/admin/erp/inventory/summary/index.vue'
import { mockInventorySummaries } from '@/test/erp/mocks/inventory-mock'

vi.mock('@/api/erp/inventory-summary', () => ({
  getInventorySummaryList: vi.fn(() => Promise.resolve({
    data: mockInventorySummaries,
    total: mockInventorySummaries.length
  })),
  exportInventorySummary: vi.fn(() => Promise.resolve({}))
}))

describe('InventorySummary Component', () => {
  let wrapper: any

  const createWrapper = () => {
    return mount(InventorySummary, {
      global: {
        plugins: [
          ElementPlus,
          createTestingPinia({
            createSpy: vi.fn
          }),
          createRouter({
            history: createMemoryHistory(),
            routes: [{ path: '/admin/erp/inventory/summary', component: InventorySummary }]
          })
        ],
        stubs: {
          'el-breadcrumb': true,
          'el-card': true,
          'el-input': true,
          'el-select': true,
          'el-option': true,
          'el-button': true,
          'el-table': true,
          'el-table-column': true,
          'el-tag': true,
          'el-pagination': true,
          'el-empty': true,
          'el-dialog': true
        }
      }
    })
  }

  beforeEach(async () => {
    wrapper = createWrapper()
    await flushPromises()
  })

  it('should render inventory summary page', () => {
    expect(wrapper.find('.inventory-summary-page').exists()).toBe(true)
  })

  it('should display search bar', () => {
    expect(wrapper.find('.search-bar').exists()).toBe(true)
  })

  it('should display product name search input', () => {
    const searchInput = wrapper.find('input[placeholder*="商品名称"]')
    expect(searchInput.exists()).toBe(true)
  })

  it('should display warehouse filter', () => {
    const warehouseSelect = wrapper.find('.el-select')
    expect(warehouseSelect.exists()).toBe(true)
  })

  it('should display export button', () => {
    const exportButton = wrapper.find('button:has-text("导出")')
    expect(exportButton.exists()).toBe(true)
  })

  it('should display table with inventory data', async () => {
    const { getInventorySummaryList } = await import('@/api/erp/inventory-summary')
    expect(getInventorySummaryList).toHaveBeenCalled()
  })

  it('should display inventory information', () => {
    expect(wrapper.text()).toContain('皇家狗粮小型犬成犬粮')
    expect(wrapper.text()).toContain('麦富迪猫粮成猫粮')
  })

  it('should display stock quantity', () => {
    expect(wrapper.text()).toContain('150')
    expect(wrapper.text()).toContain('80')
  })

  it('should display warehouse name', () => {
    expect(wrapper.text()).toContain('北京仓')
    expect(wrapper.text()).toContain('上海仓')
  })

  it('should display available and locked quantity', () => {
    expect(wrapper.text()).toContain('140')
    expect(wrapper.text()).toContain('10')
  })

  it('should display view detail button', () => {
    const viewButton = wrapper.find('button:has-text("查看")')
    expect(viewButton.exists()).toBe(true)
  })

  it('should display pagination', () => {
    const pagination = wrapper.find('.el-pagination')
    expect(pagination.exists()).toBe(true)
  })
})

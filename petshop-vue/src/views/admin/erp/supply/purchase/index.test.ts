/**
 * 采购管理页面组件测试
 */

import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { createTestingPinia } from '@pinia/testing'
import { createRouter, createMemoryHistory } from 'vue-router'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'

import Purchase from '@/views/admin/erp/supply/purchase/index.vue'
import { mockPurchases } from '@/test/erp/mocks/supply-mock'

vi.mock('@/api/erp/purchase', () => ({
  getPurchaseList: vi.fn(() => Promise.resolve({
    data: mockPurchases,
    total: mockPurchases.length
  })),
  createPurchase: vi.fn(() => Promise.resolve({}))
}))

describe('Purchase Component', () => {
  let wrapper: any

  const createWrapper = () => {
    return mount(Purchase, {
      global: {
        plugins: [
          ElementPlus,
          createTestingPinia({
            createSpy: vi.fn
          }),
          createRouter({
            history: createMemoryHistory(),
            routes: [{ path: '/admin/erp/supply/purchase', component: Purchase }]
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
          'el-dialog': true
        }
      }
    })
  }

  beforeEach(async () => {
    wrapper = createWrapper()
    await flushPromises()
  })

  it('should render purchase page', () => {
    expect(wrapper.find('.purchase-page').exists()).toBe(true)
  })

  it('should display search bar', () => {
    expect(wrapper.find('.search-bar').exists()).toBe(true)
  })

  it('should display purchase order search input', () => {
    const searchInput = wrapper.find('input[placeholder*="采购单号"]')
    expect(searchInput.exists()).toBe(true)
  })

  it('should display status filter', () => {
    const statusSelect = wrapper.find('.el-select')
    expect(statusSelect.exists()).toBe(true)
  })

  it('should display create purchase button', () => {
    const createButton = wrapper.find('button:has-text("创建采购单")')
    expect(createButton.exists()).toBe(true)
  })

  it('should display table with purchase data', async () => {
    const { getPurchaseList } = await import('@/api/erp/purchase')
    expect(getPurchaseList).toHaveBeenCalled()
  })

  it('should display purchase order information', () => {
    expect(wrapper.text()).toContain('PO20240115001')
    expect(wrapper.text()).toContain('PO20240114001')
  })

  it('should display supplier name', () => {
    expect(wrapper.text()).toContain('皇家宠物食品有限公司')
    expect(wrapper.text()).toContain('麦富迪宠物用品厂')
  })

  it('should display total amount', () => {
    expect(wrapper.text()).toContain('50000')
    expect(wrapper.text()).toContain('30000')
  })

  it('should display status tags', () => {
    expect(wrapper.find('.el-tag').exists()).toBe(true)
  })

  it('should display view button', () => {
    const viewButton = wrapper.find('button:has-text("查看")')
    expect(viewButton.exists()).toBe(true)
  })

  it('should display pagination', () => {
    const pagination = wrapper.find('.el-pagination')
    expect(pagination.exists()).toBe(true)
  })

  it('should handle search', async () => {
    const searchInput = wrapper.find('input[placeholder*="采购单号"]')
    await searchInput.setValue('PO2024')
    
    const searchButton = wrapper.find('button:has-text("搜索")')
    await searchButton.trigger('click')
    await flushPromises()
    
    expect(wrapper.vm.searchKeyword).toBe('PO2024')
  })

  it('should open create dialog', async () => {
    const createButton = wrapper.find('button:has-text("创建采购单")')
    await createButton.trigger('click')
    await flushPromises()
    
    const dialog = wrapper.find('.el-dialog')
    expect(dialog.exists()).toBe(true)
  })
})

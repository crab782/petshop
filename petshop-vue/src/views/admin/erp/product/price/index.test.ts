/**
 * 商品价格监控页面组件测试
 */

import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { createTestingPinia } from '@pinia/testing'
import { createRouter, createMemoryHistory } from 'vue-router'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'

import ProductPrice from '@/views/admin/erp/product/price/index.vue'
import { mockPriceMonitors } from '@/test/erp/mocks/product-mock'

vi.mock('@/api/erp/product-price-monitor', () => ({
  getProductPriceList: vi.fn(() => Promise.resolve({
    data: mockPriceMonitors,
    total: mockPriceMonitors.length
  })),
  updatePriceWarning: vi.fn(() => Promise.resolve({}))
}))

describe('ProductPrice Component', () => {
  let wrapper: any

  const createWrapper = () => {
    return mount(ProductPrice, {
      global: {
        plugins: [
          ElementPlus,
          createTestingPinia({
            createSpy: vi.fn
          }),
          createRouter({
            history: createMemoryHistory(),
            routes: [{ path: '/admin/erp/product/price', component: ProductPrice }]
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
          'el-dialog': true,
          'el-input-number': true
        }
      }
    })
  }

  beforeEach(async () => {
    wrapper = createWrapper()
    await flushPromises()
  })

  it('should render price page', () => {
    expect(wrapper.find('.price-page').exists()).toBe(true)
  })

  it('should display search bar', () => {
    expect(wrapper.find('.search-bar').exists()).toBe(true)
  })

  it('should display product name search input', () => {
    const searchInput = wrapper.find('input[placeholder*="商品名称"]')
    expect(searchInput.exists()).toBe(true)
  })

  it('should display merchant filter', () => {
    const merchantSelect = wrapper.find('.el-select')
    expect(merchantSelect.exists()).toBe(true)
  })

  it('should display status filter', () => {
    const statusSelect = wrapper.findAll('.el-select')
    expect(statusSelect.length).toBeGreaterThanOrEqual(1)
  })

  it('should display table with price data', async () => {
    const { getProductPriceList } = await import('@/api/erp/product-price-monitor')
    expect(getProductPriceList).toHaveBeenCalled()
  })

  it('should display price information', () => {
    expect(wrapper.text()).toContain('皇家狗粮小型犬成犬粮')
    expect(wrapper.text()).toContain('麦富迪猫粮成猫粮')
  })

  it('should display current price', () => {
    expect(wrapper.text()).toContain('199')
    expect(wrapper.text()).toContain('179')
  })

  it('should display price change rate', () => {
    expect(wrapper.text()).toContain('12.58')
  })

  it('should display status tags', () => {
    expect(wrapper.find('.el-tag--success').exists()).toBe(true)
    expect(wrapper.find('.el-tag--warning').exists()).toBe(true)
  })

  it('should display warning button for warning items', () => {
    const warningButton = wrapper.find('button:has-text("预警")')
    expect(warningButton.exists()).toBe(true)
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
    const searchInput = wrapper.find('input[placeholder*="商品名称"]')
    await searchInput.setValue('猫粮')
    
    const searchButton = wrapper.find('button:has-text("搜索")')
    await searchButton.trigger('click')
    await flushPromises()
    
    expect(wrapper.vm.searchKeyword).toBe('猫粮')
  })

  it('should display price range', () => {
    expect(wrapper.text()).toContain('180')
    expect(wrapper.text()).toContain('220')
  })
})

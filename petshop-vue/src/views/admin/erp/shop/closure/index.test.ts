/**
 * 店铺闭店管理页面组件测试
 */

import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { createTestingPinia } from '@pinia/testing'
import { createRouter, createMemoryHistory } from 'vue-router'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'

import ShopClosure from '@/views/admin/erp/shop/closure/index.vue'
import { mockClosureShops } from '@/test/erp/mocks/shop-mock'

vi.mock('@/api/erp/shop-closure', () => ({
  getShopClosureList: vi.fn(() => Promise.resolve({
    data: mockClosureShops,
    total: mockClosureShops.length
  })),
  approveClosure: vi.fn(() => Promise.resolve({})),
  rejectClosure: vi.fn(() => Promise.resolve({}))
}))

describe('ShopClosure Component', () => {
  let wrapper: any

  const createWrapper = () => {
    return mount(ShopClosure, {
      global: {
        plugins: [
          ElementPlus,
          createTestingPinia({
            createSpy: vi.fn
          }),
          createRouter({
            history: createMemoryHistory(),
            routes: [{ path: '/admin/erp/shop/closure', component: ShopClosure }]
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

  it('should render closure page', () => {
    expect(wrapper.find('.closure-page').exists()).toBe(true)
  })

  it('should display search bar', () => {
    expect(wrapper.find('.search-bar').exists()).toBe(true)
  })

  it('should display shop name search input', () => {
    const searchInput = wrapper.find('input[placeholder*="店铺名称"]')
    expect(searchInput.exists()).toBe(true)
  })

  it('should display closure type filter', () => {
    const typeSelect = wrapper.find('.el-select')
    expect(typeSelect.exists()).toBe(true)
  })

  it('should display date range picker', () => {
    const datePicker = wrapper.find('.el-date-picker')
    expect(datePicker.exists()).toBe(true)
  })

  it('should display table with closure data', async () => {
    const { getShopClosureList } = await import('@/api/erp/shop-closure')
    expect(getShopClosureList).toHaveBeenCalled()
  })

  it('should display closure information', () => {
    expect(wrapper.text()).toContain('宠物小店')
    expect(wrapper.text()).toContain('爱宠坊')
  })

  it('should display closure type', () => {
    expect(wrapper.text()).toContain('temporary')
    expect(wrapper.text()).toContain('permanent')
  })

  it('should display status tags', () => {
    expect(wrapper.find('.el-tag').exists()).toBe(true)
  })

  it('should display approve button for pending closures', () => {
    const approveButton = wrapper.find('button:has-text("通过")')
    expect(approveButton.exists()).toBe(true)
  })

  it('should display reject button for pending closures', () => {
    const rejectButton = wrapper.find('button:has-text("拒绝")')
    expect(rejectButton.exists()).toBe(true)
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
    const searchInput = wrapper.find('input[placeholder*="店铺名称"]')
    await searchInput.setValue('宠物')
    
    const searchButton = wrapper.find('button:has-text("搜索")')
    await searchButton.trigger('click')
    await flushPromises()
    
    expect(wrapper.vm.searchKeyword).toBe('宠物')
  })

  it('should open detail dialog', async () => {
    const viewButtons = wrapper.findAll('button:has-text("查看")')
    if (viewButtons.length > 0) {
      await viewButtons[0].trigger('click')
      await flushPromises()
      
      const dialog = wrapper.find('.el-dialog')
      expect(dialog.exists()).toBe(true)
    }
  })
})

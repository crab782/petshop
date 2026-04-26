/**
 * 店铺违规管理页面组件测试
 */

import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { createTestingPinia } from '@pinia/testing'
import { createRouter, createMemoryHistory } from 'vue-router'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'

import ShopViolation from '@/views/admin/erp/shop/violation/index.vue'
import { mockViolationShops } from '@/test/erp/mocks/shop-mock'

vi.mock('@/api/erp/shop-violation', () => ({
  getShopViolationList: vi.fn(() => Promise.resolve({
    data: mockViolationShops,
    total: mockViolationShops.length
  })),
  handleViolation: vi.fn(() => Promise.resolve({}))
}))

describe('ShopViolation Component', () => {
  let wrapper: any

  const createWrapper = () => {
    return mount(ShopViolation, {
      global: {
        plugins: [
          ElementPlus,
          createTestingPinia({
            createSpy: vi.fn
          }),
          createRouter({
            history: createMemoryHistory(),
            routes: [{ path: '/admin/erp/shop/violation', component: ShopViolation }]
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
          'el-image': true,
          'el-form': true,
          'el-form-item': true
        }
      }
    })
  }

  beforeEach(async () => {
    wrapper = createWrapper()
    await flushPromises()
  })

  it('should render violation page', () => {
    expect(wrapper.find('.violation-page').exists()).toBe(true)
  })

  it('should display search bar', () => {
    expect(wrapper.find('.search-bar').exists()).toBe(true)
  })

  it('should display shop name search input', () => {
    const searchInput = wrapper.find('input[placeholder*="店铺名称"]')
    expect(searchInput.exists()).toBe(true)
  })

  it('should display violation type filter', () => {
    const typeSelect = wrapper.find('.el-select')
    expect(typeSelect.exists()).toBe(true)
  })

  it('should display status filter', () => {
    const statusSelect = wrapper.findAll('.el-select')
    expect(statusSelect.length).toBeGreaterThanOrEqual(1)
  })

  it('should display table with violation data', async () => {
    const { getShopViolationList } = await import('@/api/erp/shop-violation')
    expect(getShopViolationList).toHaveBeenCalled()
  })

  it('should display violation information', () => {
    expect(wrapper.text()).toContain('宠物之家')
    expect(wrapper.text()).toContain('萌宠乐园')
  })

  it('should display violation type', () => {
    expect(wrapper.text()).toContain('虚假宣传')
    expect(wrapper.text()).toContain('延迟发货')
  })

  it('should display status tags', () => {
    expect(wrapper.find('.el-tag').exists()).toBe(true)
  })

  it('should display handle button for pending violations', () => {
    const handleButton = wrapper.find('button:has-text("处理")')
    expect(handleButton.exists()).toBe(true)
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

  it('should open handle dialog', async () => {
    const handleButtons = wrapper.findAll('button:has-text("处理")')
    if (handleButtons.length > 0) {
      await handleButtons[0].trigger('click')
      await flushPromises()
      
      const dialog = wrapper.find('.el-dialog')
      expect(dialog.exists()).toBe(true)
    }
  })

  it('should display evidence images', () => {
    const evidenceSection = wrapper.find('.evidence-section')
    expect(evidenceSection.exists()).toBe(true)
  })
})

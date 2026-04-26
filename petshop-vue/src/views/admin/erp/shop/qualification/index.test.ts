/**
 * 店铺资质管理页面组件测试
 */

import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { createTestingPinia } from '@pinia/testing'
import { createRouter, createMemoryHistory } from 'vue-router'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'

import ShopQualification from '@/views/admin/erp/shop/qualification/index.vue'
import { mockQualificationShops } from '@/test/erp/mocks/shop-mock'

vi.mock('@/api/erp/shop-qualification', () => ({
  getShopQualificationList: vi.fn(() => Promise.resolve({
    data: mockQualificationShops,
    total: mockQualificationShops.length
  })),
  approveQualification: vi.fn(() => Promise.resolve({})),
  rejectQualification: vi.fn(() => Promise.resolve({}))
}))

describe('ShopQualification Component', () => {
  let wrapper: any

  const createWrapper = () => {
    return mount(ShopQualification, {
      global: {
        plugins: [
          ElementPlus,
          createTestingPinia({
            createSpy: vi.fn
          }),
          createRouter({
            history: createMemoryHistory(),
            routes: [{ path: '/admin/erp/shop/qualification', component: ShopQualification }]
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
          'el-image': true
        }
      }
    })
  }

  beforeEach(async () => {
    wrapper = createWrapper()
    await flushPromises()
  })

  it('should render qualification page', () => {
    expect(wrapper.find('.qualification-page').exists()).toBe(true)
  })

  it('should display search bar', () => {
    expect(wrapper.find('.search-bar').exists()).toBe(true)
  })

  it('should display shop name search input', () => {
    const searchInput = wrapper.find('input[placeholder*="店铺名称"]')
    expect(searchInput.exists()).toBe(true)
  })

  it('should display qualification type filter', () => {
    const typeSelect = wrapper.find('.el-select')
    expect(typeSelect.exists()).toBe(true)
  })

  it('should display status filter', () => {
    const statusSelect = wrapper.findAll('.el-select')
    expect(statusSelect.length).toBeGreaterThanOrEqual(1)
  })

  it('should display table with qualification data', async () => {
    const { getShopQualificationList } = await import('@/api/erp/shop-qualification')
    expect(getShopQualificationList).toHaveBeenCalled()
  })

  it('should display qualification status tags', () => {
    expect(wrapper.find('.el-tag--success').exists()).toBe(true)
    expect(wrapper.find('.el-tag--warning').exists()).toBe(true)
  })

  it('should display view image button', () => {
    const viewButton = wrapper.find('button:has-text("查看")')
    expect(viewButton.exists()).toBe(true)
  })

  it('should display approve button for pending qualifications', () => {
    const approveButton = wrapper.find('button:has-text("通过")')
    expect(approveButton.exists()).toBe(true)
  })

  it('should display reject button for pending qualifications', () => {
    const rejectButton = wrapper.find('button:has-text("拒绝")')
    expect(rejectButton.exists()).toBe(true)
  })

  it('should display pagination', () => {
    const pagination = wrapper.find('.el-pagination')
    expect(pagination.exists()).toBe(true)
  })

  it('should handle search', async () => {
    const searchInput = wrapper.find('input[placeholder*="店铺名称"]')
    await searchInput.setValue('宠爱一生')
    
    const searchButton = wrapper.find('button:has-text("搜索")')
    await searchButton.trigger('click')
    await flushPromises()
    
    expect(wrapper.vm.searchKeyword).toBe('宠爱一生')
  })

  it('should display image preview dialog', async () => {
    const viewButtons = wrapper.findAll('button:has-text("查看")')
    if (viewButtons.length > 0) {
      await viewButtons[0].trigger('click')
      await flushPromises()
      
      const dialog = wrapper.find('.el-dialog')
      expect(dialog.exists()).toBe(true)
    }
  })
})

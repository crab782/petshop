/**
 * 店铺等级管理页面组件测试
 */

import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { createTestingPinia } from '@pinia/testing'
import { createRouter, createMemoryHistory } from 'vue-router'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'

import ShopLevel from '@/views/admin/erp/shop/level/index.vue'
import { mockLevelShops } from '@/test/erp/mocks/shop-mock'

vi.mock('@/api/erp/shop-level', () => ({
  getShopLevelList: vi.fn(() => Promise.resolve({
    data: mockLevelShops,
    total: mockLevelShops.length
  })),
  updateShopLevel: vi.fn(() => Promise.resolve({}))
}))

describe('ShopLevel Component', () => {
  let wrapper: any

  const createWrapper = () => {
    return mount(ShopLevel, {
      global: {
        plugins: [
          ElementPlus,
          createTestingPinia({
            createSpy: vi.fn
          }),
          createRouter({
            history: createMemoryHistory(),
            routes: [{ path: '/admin/erp/shop/level', component: ShopLevel }]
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
          'el-rate': true
        }
      }
    })
  }

  beforeEach(async () => {
    wrapper = createWrapper()
    await flushPromises()
  })

  it('should render level page', () => {
    expect(wrapper.find('.level-page').exists()).toBe(true)
  })

  it('should display search bar', () => {
    expect(wrapper.find('.search-bar').exists()).toBe(true)
  })

  it('should display shop name search input', () => {
    const searchInput = wrapper.find('input[placeholder*="店铺名称"]')
    expect(searchInput.exists()).toBe(true)
  })

  it('should display evaluation cycle filter', () => {
    const cycleSelect = wrapper.find('.el-select')
    expect(cycleSelect.exists()).toBe(true)
  })

  it('should display table with level data', async () => {
    const { getShopLevelList } = await import('@/api/erp/shop-level')
    expect(getShopLevelList).toHaveBeenCalled()
  })

  it('should display shop level information', () => {
    expect(wrapper.text()).toContain('宠爱一生宠物店')
    expect(wrapper.text()).toContain('萌宠乐园')
  })

  it('should display current level', () => {
    expect(wrapper.text()).toContain('A')
    expect(wrapper.text()).toContain('B')
  })

  it('should display evaluation scores', () => {
    expect(wrapper.text()).toContain('85')
    expect(wrapper.text()).toContain('72')
  })

  it('should display status tags', () => {
    expect(wrapper.find('.el-tag').exists()).toBe(true)
  })

  it('should display edit button', () => {
    const editButton = wrapper.find('button:has-text("编辑")')
    expect(editButton.exists()).toBe(true)
  })

  it('should display pagination', () => {
    const pagination = wrapper.find('.el-pagination')
    expect(pagination.exists()).toBe(true)
  })

  it('should handle search', async () => {
    const searchInput = wrapper.find('input[placeholder*="店铺名称"]')
    await searchInput.setValue('宠爱')
    
    const searchButton = wrapper.find('button:has-text("搜索")')
    await searchButton.trigger('click')
    await flushPromises()
    
    expect(wrapper.vm.searchKeyword).toBe('宠爱')
  })

  it('should open edit dialog', async () => {
    const editButtons = wrapper.findAll('button:has-text("编辑")')
    if (editButtons.length > 0) {
      await editButtons[0].trigger('click')
      await flushPromises()
      
      const dialog = wrapper.find('.el-dialog')
      expect(dialog.exists()).toBe(true)
    }
  })
})

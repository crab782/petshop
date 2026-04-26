/**
 * 商品质量管理页面组件测试
 */

import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { createTestingPinia } from '@pinia/testing'
import { createRouter, createMemoryHistory } from 'vue-router'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'

import ProductQuality from '@/views/admin/erp/product/quality/index.vue'
import { mockQualityChecks } from '@/test/erp/mocks/product-mock'

vi.mock('@/api/erp/product-quality', () => ({
  getProductQualityList: vi.fn(() => Promise.resolve({
    data: mockQualityChecks,
    total: mockQualityChecks.length
  })),
  createQualityCheck: vi.fn(() => Promise.resolve({}))
}))

describe('ProductQuality Component', () => {
  let wrapper: any

  const createWrapper = () => {
    return mount(ProductQuality, {
      global: {
        plugins: [
          ElementPlus,
          createTestingPinia({
            createSpy: vi.fn
          }),
          createRouter({
            history: createMemoryHistory(),
            routes: [{ path: '/admin/erp/product/quality', component: ProductQuality }]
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
          'el-progress': true
        }
      }
    })
  }

  beforeEach(async () => {
    wrapper = createWrapper()
    await flushPromises()
  })

  it('should render quality page', () => {
    expect(wrapper.find('.quality-page').exists()).toBe(true)
  })

  it('should display search bar', () => {
    expect(wrapper.find('.search-bar').exists()).toBe(true)
  })

  it('should display product name search input', () => {
    const searchInput = wrapper.find('input[placeholder*="商品名称"]')
    expect(searchInput.exists()).toBe(true)
  })

  it('should display check type filter', () => {
    const typeSelect = wrapper.find('.el-select')
    expect(typeSelect.exists()).toBe(true)
  })

  it('should display check result filter', () => {
    const resultSelect = wrapper.findAll('.el-select')
    expect(resultSelect.length).toBeGreaterThanOrEqual(1)
  })

  it('should display table with quality data', async () => {
    const { getProductQualityList } = await import('@/api/erp/product-quality')
    expect(getProductQualityList).toHaveBeenCalled()
  })

  it('should display quality check information', () => {
    expect(wrapper.text()).toContain('皇家狗粮小型犬成犬粮')
    expect(wrapper.text()).toContain('宠物零食鸡肉干')
  })

  it('should display check score', () => {
    expect(wrapper.text()).toContain('95')
    expect(wrapper.text()).toContain('45')
  })

  it('should display check result tags', () => {
    expect(wrapper.find('.el-tag--success').exists()).toBe(true)
    expect(wrapper.find('.el-tag--danger').exists()).toBe(true)
  })

  it('should display view detail button', () => {
    const viewButton = wrapper.find('button:has-text("查看")')
    expect(viewButton.exists()).toBe(true)
  })

  it('should display add check button', () => {
    const addButton = wrapper.find('button:has-text("添加质检")')
    expect(addButton.exists()).toBe(true)
  })

  it('should display pagination', () => {
    const pagination = wrapper.find('.el-pagination')
    expect(pagination.exists()).toBe(true)
  })

  it('should handle search', async () => {
    const searchInput = wrapper.find('input[placeholder*="商品名称"]')
    await searchInput.setValue('狗粮')
    
    const searchButton = wrapper.find('button:has-text("搜索")')
    await searchButton.trigger('click')
    await flushPromises()
    
    expect(wrapper.vm.searchKeyword).toBe('狗粮')
  })

  it('should display quality issues', () => {
    expect(wrapper.text()).toContain('包装破损')
    expect(wrapper.text()).toContain('保质期模糊')
  })
})

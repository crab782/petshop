/**
 * 商品分类管理页面组件测试
 */

import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { createTestingPinia } from '@pinia/testing'
import { createRouter, createMemoryHistory } from 'vue-router'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'

import ProductCategory from '@/views/admin/erp/product/category/index.vue'
import { mockCategories } from '@/test/erp/mocks/product-mock'

vi.mock('@/api/erp/product-category', () => ({
  getProductCategoryList: vi.fn(() => Promise.resolve({
    data: mockCategories,
    total: mockCategories.length
  })),
  addCategory: vi.fn(() => Promise.resolve({})),
  updateCategory: vi.fn(() => Promise.resolve({})),
  deleteCategory: vi.fn(() => Promise.resolve({}))
}))

describe('ProductCategory Component', () => {
  let wrapper: any

  const createWrapper = () => {
    return mount(ProductCategory, {
      global: {
        plugins: [
          ElementPlus,
          createTestingPinia({
            createSpy: vi.fn
          }),
          createRouter({
            history: createMemoryHistory(),
            routes: [{ path: '/admin/erp/product/category', component: ProductCategory }]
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
          'el-form': true,
          'el-form-item': true,
          'el-tree': true
        }
      }
    })
  }

  beforeEach(async () => {
    wrapper = createWrapper()
    await flushPromises()
  })

  it('should render category page', () => {
    expect(wrapper.find('.category-page').exists()).toBe(true)
  })

  it('should display search bar', () => {
    expect(wrapper.find('.search-bar').exists()).toBe(true)
  })

  it('should display category name search input', () => {
    const searchInput = wrapper.find('input[placeholder*="分类名称"]')
    expect(searchInput.exists()).toBe(true)
  })

  it('should display add category button', () => {
    const addButton = wrapper.find('button:has-text("添加分类")')
    expect(addButton.exists()).toBe(true)
  })

  it('should display table with category data', async () => {
    const { getProductCategoryList } = await import('@/api/erp/product-category')
    expect(getProductCategoryList).toHaveBeenCalled()
  })

  it('should display category information', () => {
    expect(wrapper.text()).toContain('主粮')
    expect(wrapper.text()).toContain('零食')
    expect(wrapper.text()).toContain('用品')
  })

  it('should display product count', () => {
    expect(wrapper.text()).toContain('1250')
    expect(wrapper.text()).toContain('850')
  })

  it('should display status tags', () => {
    expect(wrapper.find('.el-tag--success').exists()).toBe(true)
  })

  it('should display edit button', () => {
    const editButton = wrapper.find('button:has-text("编辑")')
    expect(editButton.exists()).toBe(true)
  })

  it('should display delete button', () => {
    const deleteButton = wrapper.find('button:has-text("删除")')
    expect(deleteButton.exists()).toBe(true)
  })

  it('should display pagination', () => {
    const pagination = wrapper.find('.el-pagination')
    expect(pagination.exists()).toBe(true)
  })

  it('should handle search', async () => {
    const searchInput = wrapper.find('input[placeholder*="分类名称"]')
    await searchInput.setValue('粮')
    
    const searchButton = wrapper.find('button:has-text("搜索")')
    await searchButton.trigger('click')
    await flushPromises()
    
    expect(wrapper.vm.searchKeyword).toBe('粮')
  })

  it('should open add dialog', async () => {
    const addButton = wrapper.find('button:has-text("添加分类")')
    await addButton.trigger('click')
    await flushPromises()
    
    const dialog = wrapper.find('.el-dialog')
    expect(dialog.exists()).toBe(true)
  })

  it('should display category level', () => {
    expect(wrapper.text()).toContain('level')
  })
})

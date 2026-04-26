/**
 * 供应商管理页面组件测试
 */

import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { createTestingPinia } from '@pinia/testing'
import { createRouter, createMemoryHistory } from 'vue-router'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'

import Supplier from '@/views/admin/erp/supply/supplier/index.vue'
import { mockSuppliers } from '@/test/erp/mocks/supply-mock'

vi.mock('@/api/erp/supplier', () => ({
  getSupplierList: vi.fn(() => Promise.resolve({
    data: mockSuppliers,
    total: mockSuppliers.length
  })),
  addSupplier: vi.fn(() => Promise.resolve({})),
  updateSupplier: vi.fn(() => Promise.resolve({})),
  deleteSupplier: vi.fn(() => Promise.resolve({}))
}))

describe('Supplier Component', () => {
  let wrapper: any

  const createWrapper = () => {
    return mount(Supplier, {
      global: {
        plugins: [
          ElementPlus,
          createTestingPinia({
            createSpy: vi.fn
          }),
          createRouter({
            history: createMemoryHistory(),
            routes: [{ path: '/admin/erp/supply/supplier', component: Supplier }]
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
          'el-rate': true
        }
      }
    })
  }

  beforeEach(async () => {
    wrapper = createWrapper()
    await flushPromises()
  })

  it('should render supplier page', () => {
    expect(wrapper.find('.supplier-page').exists()).toBe(true)
  })

  it('should display search bar', () => {
    expect(wrapper.find('.search-bar').exists()).toBe(true)
  })

  it('should display supplier name search input', () => {
    const searchInput = wrapper.find('input[placeholder*="供应商名称"]')
    expect(searchInput.exists()).toBe(true)
  })

  it('should display status filter', () => {
    const statusSelect = wrapper.find('.el-select')
    expect(statusSelect.exists()).toBe(true)
  })

  it('should display add supplier button', () => {
    const addButton = wrapper.find('button:has-text("添加供应商")')
    expect(addButton.exists()).toBe(true)
  })

  it('should display table with supplier data', async () => {
    const { getSupplierList } = await import('@/api/erp/supplier')
    expect(getSupplierList).toHaveBeenCalled()
  })

  it('should display supplier information', () => {
    expect(wrapper.text()).toContain('皇家宠物食品有限公司')
    expect(wrapper.text()).toContain('麦富迪宠物用品厂')
  })

  it('should display contact person', () => {
    expect(wrapper.text()).toContain('赵六')
    expect(wrapper.text()).toContain('钱七')
  })

  it('should display rating', () => {
    expect(wrapper.text()).toContain('4.8')
    expect(wrapper.text()).toContain('4.5')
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

  it('should display view button', () => {
    const viewButton = wrapper.find('button:has-text("查看")')
    expect(viewButton.exists()).toBe(true)
  })

  it('should display pagination', () => {
    const pagination = wrapper.find('.el-pagination')
    expect(pagination.exists()).toBe(true)
  })

  it('should handle search', async () => {
    const searchInput = wrapper.find('input[placeholder*="供应商名称"]')
    await searchInput.setValue('皇家')
    
    const searchButton = wrapper.find('button:has-text("搜索")')
    await searchButton.trigger('click')
    await flushPromises()
    
    expect(wrapper.vm.searchKeyword).toBe('皇家')
  })

  it('should open add dialog', async () => {
    const addButton = wrapper.find('button:has-text("添加供应商")')
    await addButton.trigger('click')
    await flushPromises()
    
    const dialog = wrapper.find('.el-dialog')
    expect(dialog.exists()).toBe(true)
  })
})

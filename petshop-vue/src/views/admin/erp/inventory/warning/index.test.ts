/**
 * 库存预警页面组件测试
 */

import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { createTestingPinia } from '@pinia/testing'
import { createRouter, createMemoryHistory } from 'vue-router'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'

import InventoryWarning from '@/views/admin/erp/inventory/warning/index.vue'
import { mockInventoryWarnings } from '@/test/erp/mocks/inventory-mock'

vi.mock('@/api/erp/inventory-warning', () => ({
  getInventoryWarningList: vi.fn(() => Promise.resolve({
    data: mockInventoryWarnings,
    total: mockInventoryWarnings.length
  })),
  handleWarning: vi.fn(() => Promise.resolve({}))
}))

describe('InventoryWarning Component', () => {
  let wrapper: any

  const createWrapper = () => {
    return mount(InventoryWarning, {
      global: {
        plugins: [
          ElementPlus,
          createTestingPinia({
            createSpy: vi.fn
          }),
          createRouter({
            history: createMemoryHistory(),
            routes: [{ path: '/admin/erp/inventory/warning', component: InventoryWarning }]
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

  it('should render inventory warning page', () => {
    expect(wrapper.find('.inventory-warning-page').exists()).toBe(true)
  })

  it('should display search bar', () => {
    expect(wrapper.find('.search-bar').exists()).toBe(true)
  })

  it('should display product name search input', () => {
    const searchInput = wrapper.find('input[placeholder*="商品名称"]')
    expect(searchInput.exists()).toBe(true)
  })

  it('should display warning type filter', () => {
    const typeSelect = wrapper.find('.el-select')
    expect(typeSelect.exists()).toBe(true)
  })

  it('should display status filter', () => {
    const statusSelect = wrapper.findAll('.el-select')
    expect(statusSelect.length).toBeGreaterThanOrEqual(1)
  })

  it('should display table with warning data', async () => {
    const { getInventoryWarningList } = await import('@/api/erp/inventory-warning')
    expect(getInventoryWarningList).toHaveBeenCalled()
  })

  it('should display warning information', () => {
    expect(wrapper.text()).toContain('宠物零食鸡肉干')
    expect(wrapper.text()).toContain('宠物沐浴露')
  })

  it('should display current stock', () => {
    expect(wrapper.text()).toContain('5')
    expect(wrapper.text()).toContain('250')
  })

  it('should display min and max stock', () => {
    expect(wrapper.text()).toContain('20')
    expect(wrapper.text()).toContain('200')
  })

  it('should display warning type tags', () => {
    expect(wrapper.find('.el-tag').exists()).toBe(true)
  })

  it('should display handle button for pending warnings', () => {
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
})

/**
 * 临期商品页面组件测试
 */

import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { createTestingPinia } from '@pinia/testing'
import { createRouter, createMemoryHistory } from 'vue-router'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'

import Expiring from '@/views/admin/erp/inventory/expiring/index.vue'
import { mockExpiringItems } from '@/test/erp/mocks/inventory-mock'

vi.mock('@/api/erp/expiring', () => ({
  getExpiringList: vi.fn(() => Promise.resolve({
    data: mockExpiringItems,
    total: mockExpiringItems.length
  })),
  handleExpiring: vi.fn(() => Promise.resolve({}))
}))

describe('Expiring Component', () => {
  let wrapper: any

  const createWrapper = () => {
    return mount(Expiring, {
      global: {
        plugins: [
          ElementPlus,
          createTestingPinia({
            createSpy: vi.fn
          }),
          createRouter({
            history: createMemoryHistory(),
            routes: [{ path: '/admin/erp/inventory/expiring', component: Expiring }]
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

  it('should render expiring page', () => {
    expect(wrapper.find('.expiring-page').exists()).toBe(true)
  })

  it('should display search bar', () => {
    expect(wrapper.find('.search-bar').exists()).toBe(true)
  })

  it('should display product name search input', () => {
    const searchInput = wrapper.find('input[placeholder*="商品名称"]')
    expect(searchInput.exists()).toBe(true)
  })

  it('should display status filter', () => {
    const statusSelect = wrapper.find('.el-select')
    expect(statusSelect.exists()).toBe(true)
  })

  it('should display table with expiring data', async () => {
    const { getExpiringList } = await import('@/api/erp/expiring')
    expect(getExpiringList).toHaveBeenCalled()
  })

  it('should display expiring information', () => {
    expect(wrapper.text()).toContain('宠物益生菌')
    expect(wrapper.text()).toContain('宠物维生素片')
  })

  it('should display days to expiry', () => {
    expect(wrapper.text()).toContain('0')
    expect(wrapper.text()).toContain('20')
  })

  it('should display batch number', () => {
    expect(wrapper.text()).toContain('B20230115')
    expect(wrapper.text()).toContain('B20230601')
  })

  it('should display status tags', () => {
    expect(wrapper.find('.el-tag--danger').exists()).toBe(true)
    expect(wrapper.find('.el-tag--warning').exists()).toBe(true)
  })

  it('should display handle button', () => {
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

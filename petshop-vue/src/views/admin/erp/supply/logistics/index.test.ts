/**
 * 物流管理页面组件测试
 */

import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { createTestingPinia } from '@pinia/testing'
import { createRouter, createMemoryHistory } from 'vue-router'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'

import Logistics from '@/views/admin/erp/supply/logistics/index.vue'
import { mockLogistics } from '@/test/erp/mocks/supply-mock'

vi.mock('@/api/erp/logistics', () => ({
  getLogisticsList: vi.fn(() => Promise.resolve({
    data: mockLogistics,
    total: mockLogistics.length
  })),
  trackLogistics: vi.fn(() => Promise.resolve({}))
}))

describe('Logistics Component', () => {
  let wrapper: any

  const createWrapper = () => {
    return mount(Logistics, {
      global: {
        plugins: [
          ElementPlus,
          createTestingPinia({
            createSpy: vi.fn
          }),
          createRouter({
            history: createMemoryHistory(),
            routes: [{ path: '/admin/erp/supply/logistics', component: Logistics }]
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

  it('should render logistics page', () => {
    expect(wrapper.find('.logistics-page').exists()).toBe(true)
  })

  it('should display search bar', () => {
    expect(wrapper.find('.search-bar').exists()).toBe(true)
  })

  it('should display logistics number search input', () => {
    const searchInput = wrapper.find('input[placeholder*="物流单号"]')
    expect(searchInput.exists()).toBe(true)
  })

  it('should display logistics company filter', () => {
    const companySelect = wrapper.find('.el-select')
    expect(companySelect.exists()).toBe(true)
  })

  it('should display status filter', () => {
    const statusSelect = wrapper.findAll('.el-select')
    expect(statusSelect.length).toBeGreaterThanOrEqual(1)
  })

  it('should display table with logistics data', async () => {
    const { getLogisticsList } = await import('@/api/erp/logistics')
    expect(getLogisticsList).toHaveBeenCalled()
  })

  it('should display logistics information', () => {
    expect(wrapper.text()).toContain('SF1234567890')
    expect(wrapper.text()).toContain('YT9876543210')
  })

  it('should display logistics company', () => {
    expect(wrapper.text()).toContain('顺丰速运')
    expect(wrapper.text()).toContain('圆通速递')
  })

  it('should display status tags', () => {
    expect(wrapper.find('.el-tag').exists()).toBe(true)
  })

  it('should display track button', () => {
    const trackButton = wrapper.find('button:has-text("追踪")')
    expect(trackButton.exists()).toBe(true)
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
    const searchInput = wrapper.find('input[placeholder*="物流单号"]')
    await searchInput.setValue('SF')
    
    const searchButton = wrapper.find('button:has-text("搜索")')
    await searchButton.trigger('click')
    await flushPromises()
    
    expect(wrapper.vm.searchKeyword).toBe('SF')
  })

  it('should display origin and destination', () => {
    expect(wrapper.text()).toContain('北京市')
    expect(wrapper.text()).toContain('上海市')
  })
})

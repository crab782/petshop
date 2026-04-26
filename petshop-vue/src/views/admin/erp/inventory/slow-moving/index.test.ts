/**
 * 滞销商品页面组件测试
 */

import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { createTestingPinia } from '@pinia/testing'
import { createRouter, createMemoryHistory } from 'vue-router'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'

import SlowMoving from '@/views/admin/erp/inventory/slow-moving/index.vue'
import { mockSlowMovingItems } from '@/test/erp/mocks/inventory-mock'

vi.mock('@/api/erp/slow-moving', () => ({
  getSlowMovingList: vi.fn(() => Promise.resolve({
    data: mockSlowMovingItems,
    total: mockSlowMovingItems.length
  })),
  handleSlowMoving: vi.fn(() => Promise.resolve({}))
}))

describe('SlowMoving Component', () => {
  let wrapper: any

  const createWrapper = () => {
    return mount(SlowMoving, {
      global: {
        plugins: [
          ElementPlus,
          createTestingPinia({
            createSpy: vi.fn
          }),
          createRouter({
            history: createMemoryHistory(),
            routes: [{ path: '/admin/erp/inventory/slow-moving', component: SlowMoving }]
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

  it('should render slow moving page', () => {
    expect(wrapper.find('.slow-moving-page').exists()).toBe(true)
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

  it('should display table with slow moving data', async () => {
    const { getSlowMovingList } = await import('@/api/erp/slow-moving')
    expect(getSlowMovingList).toHaveBeenCalled()
  })

  it('should display slow moving information', () => {
    expect(wrapper.text()).toContain('宠物玩具球')
    expect(wrapper.text()).toContain('宠物食盆不锈钢')
  })

  it('should display days without sales', () => {
    expect(wrapper.text()).toContain('45')
    expect(wrapper.text()).toContain('61')
  })

  it('should display status tags', () => {
    expect(wrapper.find('.el-tag--warning').exists()).toBe(true)
    expect(wrapper.find('.el-tag--danger').exists()).toBe(true)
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

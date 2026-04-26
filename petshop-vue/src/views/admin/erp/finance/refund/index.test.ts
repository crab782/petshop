/**
 * 退款管理页面组件测试
 */

import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { createTestingPinia } from '@pinia/testing'
import { createRouter, createMemoryHistory } from 'vue-router'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'

import RefundManagement from '@/views/admin/erp/finance/refund/index.vue'
import { mockRefunds } from '@/test/erp/mocks/finance-mock'

vi.mock('@/api/erp/refund-management', () => ({
  getRefundList: vi.fn(() => Promise.resolve({
    data: mockRefunds,
    total: mockRefunds.length
  })),
  approveRefund: vi.fn(() => Promise.resolve({})),
  rejectRefund: vi.fn(() => Promise.resolve({}))
}))

describe('RefundManagement Component', () => {
  let wrapper: any

  const createWrapper = () => {
    return mount(RefundManagement, {
      global: {
        plugins: [
          ElementPlus,
          createTestingPinia({
            createSpy: vi.fn
          }),
          createRouter({
            history: createMemoryHistory(),
            routes: [{ path: '/admin/erp/finance/refund', component: RefundManagement }]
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

  it('should render refund page', () => {
    expect(wrapper.find('.refund-page').exists()).toBe(true)
  })

  it('should display search bar', () => {
    expect(wrapper.find('.search-bar').exists()).toBe(true)
  })

  it('should display refund number search input', () => {
    const searchInput = wrapper.find('input[placeholder*="退款单号"]')
    expect(searchInput.exists()).toBe(true)
  })

  it('should display status filter', () => {
    const statusSelect = wrapper.find('.el-select')
    expect(statusSelect.exists()).toBe(true)
  })

  it('should display table with refund data', async () => {
    const { getRefundList } = await import('@/api/erp/refund-management')
    expect(getRefundList).toHaveBeenCalled()
  })

  it('should display refund information', () => {
    expect(wrapper.text()).toContain('REF20240115001')
    expect(wrapper.text()).toContain('REF20240114001')
  })

  it('should display refund amount', () => {
    expect(wrapper.text()).toContain('199')
    expect(wrapper.text()).toContain('298')
  })

  it('should display status tags', () => {
    expect(wrapper.find('.el-tag').exists()).toBe(true)
  })

  it('should display approve button for pending refunds', () => {
    const approveButton = wrapper.find('button:has-text("通过")')
    expect(approveButton.exists()).toBe(true)
  })

  it('should display reject button for pending refunds', () => {
    const rejectButton = wrapper.find('button:has-text("拒绝")')
    expect(rejectButton.exists()).toBe(true)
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

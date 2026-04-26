/**
 * 保证金管理页面组件测试
 */

import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { createTestingPinia } from '@pinia/testing'
import { createRouter, createMemoryHistory } from 'vue-router'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'

import DepositManagement from '@/views/admin/erp/finance/deposit/index.vue'
import { mockDeposits } from '@/test/erp/mocks/finance-mock'

vi.mock('@/api/erp/deposit-management', () => ({
  getDepositList: vi.fn(() => Promise.resolve({
    data: mockDeposits,
    total: mockDeposits.length
  })),
  refundDeposit: vi.fn(() => Promise.resolve({}))
}))

describe('DepositManagement Component', () => {
  let wrapper: any

  const createWrapper = () => {
    return mount(DepositManagement, {
      global: {
        plugins: [
          ElementPlus,
          createTestingPinia({
            createSpy: vi.fn
          }),
          createRouter({
            history: createMemoryHistory(),
            routes: [{ path: '/admin/erp/finance/deposit', component: DepositManagement }]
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

  it('should render deposit page', () => {
    expect(wrapper.find('.deposit-page').exists()).toBe(true)
  })

  it('should display search bar', () => {
    expect(wrapper.find('.search-bar').exists()).toBe(true)
  })

  it('should display merchant name search input', () => {
    const searchInput = wrapper.find('input[placeholder*="商家名称"]')
    expect(searchInput.exists()).toBe(true)
  })

  it('should display status filter', () => {
    const statusSelect = wrapper.find('.el-select')
    expect(statusSelect.exists()).toBe(true)
  })

  it('should display table with deposit data', async () => {
    const { getDepositList } = await import('@/api/erp/deposit-management')
    expect(getDepositList).toHaveBeenCalled()
  })

  it('should display deposit information', () => {
    expect(wrapper.text()).toContain('宠爱一生宠物店')
    expect(wrapper.text()).toContain('萌宠乐园')
  })

  it('should display deposit amount', () => {
    expect(wrapper.text()).toContain('10000')
  })

  it('should display status tags', () => {
    expect(wrapper.find('.el-tag').exists()).toBe(true)
  })

  it('should display refund button', () => {
    const refundButton = wrapper.find('button:has-text("退款")')
    expect(refundButton.exists()).toBe(true)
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

/**
 * 佣金结算页面组件测试
 */

import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { createTestingPinia } from '@pinia/testing'
import { createRouter, createMemoryHistory } from 'vue-router'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'

import CommissionSettlement from '@/views/admin/erp/finance/commission/index.vue'
import { mockCommissions } from '@/test/erp/mocks/finance-mock'

vi.mock('@/api/erp/commission-settlement', () => ({
  getCommissionList: vi.fn(() => Promise.resolve({
    data: mockCommissions,
    total: mockCommissions.length
  })),
  settleCommission: vi.fn(() => Promise.resolve({}))
}))

describe('CommissionSettlement Component', () => {
  let wrapper: any

  const createWrapper = () => {
    return mount(CommissionSettlement, {
      global: {
        plugins: [
          ElementPlus,
          createTestingPinia({
            createSpy: vi.fn
          }),
          createRouter({
            history: createMemoryHistory(),
            routes: [{ path: '/admin/erp/finance/commission', component: CommissionSettlement }]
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

  it('should render commission page', () => {
    expect(wrapper.find('.commission-page').exists()).toBe(true)
  })

  it('should display search bar', () => {
    expect(wrapper.find('.search-bar').exists()).toBe(true)
  })

  it('should display merchant name search input', () => {
    const searchInput = wrapper.find('input[placeholder*="商家名称"]')
    expect(searchInput.exists()).toBe(true)
  })

  it('should display settlement period filter', () => {
    const periodSelect = wrapper.find('.el-select')
    expect(periodSelect.exists()).toBe(true)
  })

  it('should display status filter', () => {
    const statusSelect = wrapper.findAll('.el-select')
    expect(statusSelect.length).toBeGreaterThanOrEqual(1)
  })

  it('should display table with commission data', async () => {
    const { getCommissionList } = await import('@/api/erp/commission-settlement')
    expect(getCommissionList).toHaveBeenCalled()
  })

  it('should display commission information', () => {
    expect(wrapper.text()).toContain('宠爱一生宠物店')
    expect(wrapper.text()).toContain('萌宠乐园')
  })

  it('should display commission amount', () => {
    expect(wrapper.text()).toContain('7500')
    expect(wrapper.text()).toContain('6000')
  })

  it('should display status tags', () => {
    expect(wrapper.find('.el-tag').exists()).toBe(true)
  })

  it('should display settle button for pending commissions', () => {
    const settleButton = wrapper.find('button:has-text("结算")')
    expect(settleButton.exists()).toBe(true)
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
    const searchInput = wrapper.find('input[placeholder*="商家名称"]')
    await searchInput.setValue('宠爱')
    
    const searchButton = wrapper.find('button:has-text("搜索")')
    await searchButton.trigger('click')
    await flushPromises()
    
    expect(wrapper.vm.searchKeyword).toBe('宠爱')
  })
})

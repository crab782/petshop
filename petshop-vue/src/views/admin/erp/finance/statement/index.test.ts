/**
 * 对账单管理页面组件测试
 */

import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { createTestingPinia } from '@pinia/testing'
import { createRouter, createMemoryHistory } from 'vue-router'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'

import FinancialStatement from '@/views/admin/erp/finance/statement/index.vue'
import { mockStatements } from '@/test/erp/mocks/finance-mock'

vi.mock('@/api/erp/financial-statement', () => ({
  getStatementList: vi.fn(() => Promise.resolve({
    data: mockStatements,
    total: mockStatements.length
  })),
  confirmStatement: vi.fn(() => Promise.resolve({})),
  exportStatement: vi.fn(() => Promise.resolve({}))
}))

describe('FinancialStatement Component', () => {
  let wrapper: any

  const createWrapper = () => {
    return mount(FinancialStatement, {
      global: {
        plugins: [
          ElementPlus,
          createTestingPinia({
            createSpy: vi.fn
          }),
          createRouter({
            history: createMemoryHistory(),
            routes: [{ path: '/admin/erp/finance/statement', component: FinancialStatement }]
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

  it('should render statement page', () => {
    expect(wrapper.find('.statement-page').exists()).toBe(true)
  })

  it('should display search bar', () => {
    expect(wrapper.find('.search-bar').exists()).toBe(true)
  })

  it('should display merchant name search input', () => {
    const searchInput = wrapper.find('input[placeholder*="商家名称"]')
    expect(searchInput.exists()).toBe(true)
  })

  it('should display period filter', () => {
    const periodSelect = wrapper.find('.el-select')
    expect(periodSelect.exists()).toBe(true)
  })

  it('should display status filter', () => {
    const statusSelect = wrapper.findAll('.el-select')
    expect(statusSelect.length).toBeGreaterThanOrEqual(1)
  })

  it('should display table with statement data', async () => {
    const { getStatementList } = await import('@/api/erp/financial-statement')
    expect(getStatementList).toHaveBeenCalled()
  })

  it('should display statement information', () => {
    expect(wrapper.text()).toContain('宠爱一生宠物店')
    expect(wrapper.text()).toContain('萌宠乐园')
  })

  it('should display settlement amount', () => {
    expect(wrapper.text()).toContain('142301')
    expect(wrapper.text()).toContain('114000')
  })

  it('should display status tags', () => {
    expect(wrapper.find('.el-tag').exists()).toBe(true)
  })

  it('should display confirm button', () => {
    const confirmButton = wrapper.find('button:has-text("确认")')
    expect(confirmButton.exists()).toBe(true)
  })

  it('should display export button', () => {
    const exportButton = wrapper.find('button:has-text("导出")')
    expect(exportButton.exists()).toBe(true)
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

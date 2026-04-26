/**
 * 商品审核页面组件测试
 */

import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { createTestingPinia } from '@pinia/testing'
import { createRouter, createMemoryHistory } from 'vue-router'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'

import ProductAudit from '@/views/admin/erp/product/audit/index.vue'
import { mockProductAudits } from '@/test/erp/mocks/product-mock'

vi.mock('@/api/erp/product-audit', () => ({
  getProductAuditList: vi.fn(() => Promise.resolve({
    data: mockProductAudits,
    total: mockProductAudits.length
  })),
  approveProductAudit: vi.fn(() => Promise.resolve({})),
  rejectProductAudit: vi.fn(() => Promise.resolve({}))
}))

describe('ProductAudit Component', () => {
  let wrapper: any

  const createWrapper = () => {
    return mount(ProductAudit, {
      global: {
        plugins: [
          ElementPlus,
          createTestingPinia({
            createSpy: vi.fn
          }),
          createRouter({
            history: createMemoryHistory(),
            routes: [{ path: '/admin/erp/product/audit', component: ProductAudit }]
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
          'el-dialog': true,
          'el-descriptions': true,
          'el-descriptions-item': true
        }
      }
    })
  }

  beforeEach(async () => {
    wrapper = createWrapper()
    await flushPromises()
  })

  it('should render product audit page', () => {
    expect(wrapper.find('.product-audit-page').exists()).toBe(true)
  })

  it('should display search bar', () => {
    expect(wrapper.find('.search-bar').exists()).toBe(true)
  })

  it('should display product name search input', () => {
    const searchInput = wrapper.find('input[placeholder*="商品名称"]')
    expect(searchInput.exists()).toBe(true)
  })

  it('should display merchant filter', () => {
    const merchantSelect = wrapper.find('.el-select')
    expect(merchantSelect.exists()).toBe(true)
  })

  it('should display audit type filter', () => {
    const typeSelects = wrapper.findAll('.el-select')
    expect(typeSelects.length).toBeGreaterThanOrEqual(2)
  })

  it('should display audit status filter', () => {
    const statusSelect = wrapper.find('.el-select')
    expect(statusSelect.exists()).toBe(true)
  })

  it('should display table with audit data', async () => {
    const { getProductAuditList } = await import('@/api/erp/product-audit')
    expect(getProductAuditList).toHaveBeenCalled()
  })

  it('should display product audit information', () => {
    expect(wrapper.text()).toContain('皇家狗粮小型犬成犬粮')
    expect(wrapper.text()).toContain('麦富迪猫粮成猫粮')
  })

  it('should display merchant name', () => {
    expect(wrapper.text()).toContain('宠爱一生宠物店')
    expect(wrapper.text()).toContain('萌宠乐园')
  })

  it('should display audit type tags', () => {
    expect(wrapper.find('.el-tag').exists()).toBe(true)
  })

  it('should display audit status tags', () => {
    expect(wrapper.find('.el-tag--warning').exists()).toBe(true)
    expect(wrapper.find('.el-tag--success').exists()).toBe(true)
    expect(wrapper.find('.el-tag--danger').exists()).toBe(true)
  })

  it('should display approve button for pending audits', () => {
    const approveButton = wrapper.find('button:has-text("审核通过")')
    expect(approveButton.exists()).toBe(true)
  })

  it('should display reject button for pending audits', () => {
    const rejectButton = wrapper.find('button:has-text("审核拒绝")')
    expect(rejectButton.exists()).toBe(true)
  })

  it('should display view detail button', () => {
    const viewButton = wrapper.find('button:has-text("查看详情")')
    expect(viewButton.exists()).toBe(true)
  })

  it('should display pagination', () => {
    const pagination = wrapper.find('.el-pagination')
    expect(pagination.exists()).toBe(true)
  })

  it('should handle search', async () => {
    const searchInput = wrapper.find('input[placeholder*="商品名称"]')
    await searchInput.setValue('狗粮')
    
    const searchButton = wrapper.find('button:has-text("搜索")')
    await searchButton.trigger('click')
    await flushPromises()
    
    expect(wrapper.vm.searchKeyword).toBe('狗粮')
  })

  it('should handle reset', async () => {
    const searchInput = wrapper.find('input[placeholder*="商品名称"]')
    await searchInput.setValue('test')
    
    const resetButton = wrapper.find('button:has-text("重置")')
    await resetButton.trigger('click')
    await flushPromises()
    
    expect(wrapper.vm.searchKeyword).toBe('')
  })

  it('should open detail dialog', async () => {
    const viewButtons = wrapper.findAll('button:has-text("查看详情")')
    if (viewButtons.length > 0) {
      await viewButtons[0].trigger('click')
      await flushPromises()
      
      const dialog = wrapper.find('.el-dialog')
      expect(dialog.exists()).toBe(true)
    }
  })
})

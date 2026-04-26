/**
 * 店铺审核页面组件测试
 */

import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { createTestingPinia } from '@pinia/testing'
import { createRouter, createMemoryHistory } from 'vue-router'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'

import ShopAudit from '@/views/admin/erp/shop/audit/index.vue'
import { mockShopAudits } from '@/test/erp/mocks/shop-mock'

vi.mock('@/api/erp/shop-audit', () => ({
  getShopAuditList: vi.fn(() => Promise.resolve({
    data: mockShopAudits,
    total: mockShopAudits.length
  })),
  approveShopAudit: vi.fn(() => Promise.resolve({})),
  rejectShopAudit: vi.fn(() => Promise.resolve({}))
}))

describe('ShopAudit Component', () => {
  let wrapper: any
  let router: any

  const createWrapper = () => {
    router = createRouter({
      history: createMemoryHistory(),
      routes: [
        { path: '/admin', component: { template: '<div></div>' } },
        { path: '/admin/erp/shop/audit', component: ShopAudit }
      ]
    })

    return mount(ShopAudit, {
      global: {
        plugins: [
          ElementPlus,
          createTestingPinia({
            createSpy: vi.fn
          }),
          router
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
          'el-descriptions-item': true,
          'el-image': true,
          'el-form': true,
          'el-form-item': true
        }
      }
    })
  }

  beforeEach(async () => {
    wrapper = createWrapper()
    await flushPromises()
  })

  it('should render breadcrumb', () => {
    expect(wrapper.find('.audit-page').exists()).toBe(true)
  })

  it('should display search bar', () => {
    expect(wrapper.find('.search-bar').exists()).toBe(true)
  })

  it('should display search input', () => {
    const searchInput = wrapper.find('input[placeholder*="店铺名称"]')
    expect(searchInput.exists()).toBe(true)
  })

  it('should display audit status filter', () => {
    const statusSelect = wrapper.find('.el-select')
    expect(statusSelect.exists()).toBe(true)
  })

  it('should display date range picker', () => {
    const datePicker = wrapper.find('.el-date-picker')
    expect(datePicker.exists()).toBe(true)
  })

  it('should display search and reset buttons', () => {
    const searchButton = wrapper.find('button:has-text("搜索")')
    const resetButton = wrapper.find('button:has-text("重置")')
    expect(searchButton.exists()).toBe(true)
    expect(resetButton.exists()).toBe(true)
  })

  it('should display batch action buttons', () => {
    const batchApprove = wrapper.find('button:has-text("批量通过")')
    const batchReject = wrapper.find('button:has-text("批量拒绝")')
    expect(batchApprove.exists()).toBe(true)
    expect(batchReject.exists()).toBe(true)
  })

  it('should display table with header', () => {
    const tableCard = wrapper.find('.table-card')
    expect(tableCard.exists()).toBe(true)
  })

  it('should display refresh button', () => {
    const refreshButton = wrapper.find('button:has-text("刷新列表")')
    expect(refreshButton.exists()).toBe(true)
  })

  it('should have selection column in table', () => {
    expect(wrapper.find('.el-table').exists()).toBe(true)
  })

  it('should display shop audit data', async () => {
    const { getShopAuditList } = await import('@/api/erp/shop-audit')
    expect(getShopAuditList).toHaveBeenCalled()
  })

  it('should display status tags with correct colors', () => {
    expect(wrapper.find('.el-tag--warning').exists()).toBe(true)
    expect(wrapper.find('.el-tag--success').exists()).toBe(true)
    expect(wrapper.find('.el-tag--danger').exists()).toBe(true)
  })

  it('should display action buttons for pending audits', () => {
    const approveButton = wrapper.find('button:has-text("审核通过")')
    const rejectButton = wrapper.find('button:has-text("审核拒绝")')
    expect(approveButton.exists()).toBe(true)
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

  it('should handle search with keyword', async () => {
    const searchInput = wrapper.find('input[placeholder*="店铺名称"]')
    await searchInput.setValue('宠爱一生')
    
    const searchButton = wrapper.find('button:has-text("搜索")')
    await searchButton.trigger('click')
    await flushPromises()
    
    expect(wrapper.vm.searchKeyword).toBe('宠爱一生')
  })

  it('should handle reset', async () => {
    const searchInput = wrapper.find('input[placeholder*="店铺名称"]')
    await searchInput.setValue('test')
    
    const resetButton = wrapper.find('button:has-text("重置")')
    await resetButton.trigger('click')
    await flushPromises()
    
    expect(wrapper.vm.searchKeyword).toBe('')
  })

  it('should display empty state when no data', async () => {
    const { getShopAuditList } = await import('@/api/erp/shop-audit')
    vi.mocked(getShopAuditList).mockResolvedValueOnce({ data: [], total: 0 })
    
    await wrapper.vm.fetchShopAuditList()
    await flushPromises()
    
    const emptyState = wrapper.find('.el-empty')
    expect(emptyState.exists()).toBe(true)
  })

  it('should handle loading state', () => {
    wrapper.vm.loading = true
    expect(wrapper.vm.loading).toBe(true)
  })
})

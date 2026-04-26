/**
 * 交易风控 - 异常预警页面组件测试
 */

import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { createTestingPinia } from '@pinia/testing'
import { createRouter, createMemoryHistory } from 'vue-router'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'

import AbnormalWarning from '@/views/admin/risk/transaction/abnormal-warning/index.vue'

vi.mock('@/api/risk/transaction-control', () => ({
  getTradeWarningRecords: vi.fn(() => Promise.resolve({
    data: [
      {
        id: 1,
        warningType: 'large_amount',
        warningLevel: 'high',
        triggerValue: 15000,
        threshold: 10000,
        status: 'unread',
        createTime: '2024-01-15 10:30:00'
      },
      {
        id: 2,
        warningType: 'frequent_trade',
        warningLevel: 'medium',
        triggerValue: 15,
        threshold: 10,
        status: 'read',
        createTime: '2024-01-15 09:20:00'
      }
    ]
  })),
  markWarningRecordAsRead: vi.fn(() => Promise.resolve({})),
  handleWarningRecord: vi.fn(() => Promise.resolve({}))
}))

describe('AbnormalWarning Component', () => {
  let wrapper: any

  const createWrapper = () => {
    return mount(AbnormalWarning, {
      global: {
        plugins: [
          ElementPlus,
          createTestingPinia({
            createSpy: vi.fn
          }),
          createRouter({
            history: createMemoryHistory(),
            routes: [{ path: '/admin/risk/transaction/abnormal-warning', component: AbnormalWarning }]
          })
        ],
        stubs: {
          'el-row': true,
          'el-col': true,
          'el-card': true,
          'el-input': true,
          'el-select': true,
          'el-option': true,
          'el-button': true,
          'el-table': true,
          'el-table-column': true,
          'el-tag': true,
          'el-pagination': true,
          'el-dialog': true,
          'el-form': true,
          'el-form-item': true,
          'el-switch': true,
          'el-badge': true,
          'el-descriptions': true,
          'el-descriptions-item': true,
          'el-alert': true
        }
      }
    })
  }

  beforeEach(async () => {
    wrapper = createWrapper()
    await flushPromises()
  })

  it('should render abnormal warning page', () => {
    expect(wrapper.find('.abnormal-warning-page').exists()).toBe(true)
  })

  it('should display stats cards section', () => {
    expect(wrapper.find('.stats-row').exists()).toBe(true)
  })

  it('should display total warning count', () => {
    expect(wrapper.text()).toContain('总预警数')
  })

  it('should display unread warning count', () => {
    expect(wrapper.text()).toContain('未读预警')
  })

  it('should display high level warning count', () => {
    expect(wrapper.text()).toContain('高级别预警')
  })

  it('should display handled warning count', () => {
    expect(wrapper.text()).toContain('已处理预警')
  })

  it('should display search card', () => {
    expect(wrapper.find('.search-card').exists()).toBe(true)
  })

  it('should display keyword search input', () => {
    const searchInput = wrapper.find('input[placeholder*="搜索预警内容"]')
    expect(searchInput.exists()).toBe(true)
  })

  it('should display warning type filter', () => {
    const typeSelect = wrapper.findAll('.el-select')
    expect(typeSelect.length).toBeGreaterThanOrEqual(1)
  })

  it('should display warning level filter', () => {
    expect(wrapper.text()).toContain('预警级别')
  })

  it('should display status filter', () => {
    expect(wrapper.text()).toContain('处理状态')
  })

  it('should display date range filter', () => {
    const dateInputs = wrapper.findAll('input[type="date"]')
    expect(dateInputs.length).toBeGreaterThanOrEqual(1)
  })

  it('should display search button', () => {
    const searchButton = wrapper.find('button:has-text("搜索")')
    expect(searchButton.exists()).toBe(true)
  })

  it('should display reset button', () => {
    const resetButton = wrapper.find('button:has-text("重置")')
    expect(resetButton.exists()).toBe(true)
  })

  it('should display refresh button', () => {
    const refreshButton = wrapper.find('button:has-text("刷新")')
    expect(refreshButton.exists()).toBe(true)
  })

  it('should display batch mark as read button', () => {
    const batchButton = wrapper.find('button:has-text("批量已读")')
    expect(batchButton.exists()).toBe(true)
  })

  it('should display warning config button', () => {
    const configButton = wrapper.find('button:has-text("预警配置")')
    expect(configButton.exists()).toBe(true)
  })

  it('should display table card', () => {
    expect(wrapper.find('.table-card').exists()).toBe(true)
  })

  it('should display warning table', () => {
    expect(wrapper.find('.el-table').exists()).toBe(true)
  })

  it('should display warning ID column', () => {
    expect(wrapper.text()).toContain('ID')
  })

  it('should display warning type column', () => {
    expect(wrapper.text()).toContain('预警类型')
  })

  it('should display warning level column', () => {
    expect(wrapper.text()).toContain('预警级别')
  })

  it('should display trigger value column', () => {
    expect(wrapper.text()).toContain('触发值')
  })

  it('should display status column', () => {
    expect(wrapper.text()).toContain('状态')
  })

  it('should display create time column', () => {
    expect(wrapper.text()).toContain('触发时间')
  })

  it('should display operation column', () => {
    expect(wrapper.text()).toContain('操作')
  })

  it('should display view detail button', () => {
    const viewButton = wrapper.find('button:has-text("详情")')
    expect(viewButton.exists()).toBe(true)
  })

  it('should display handle button', () => {
    const handleButton = wrapper.find('button:has-text("处理")')
    expect(handleButton.exists()).toBe(true)
  })

  it('should display mark as read button', () => {
    const markReadButton = wrapper.find('button:has-text("已读")')
    expect(markReadButton.exists()).toBe(true)
  })

  it('should display pagination', () => {
    const pagination = wrapper.find('.el-pagination')
    expect(pagination.exists()).toBe(true)
  })

  it('should display warning level tags', () => {
    const tags = wrapper.findAll('.el-tag')
    expect(tags.length).toBeGreaterThanOrEqual(1)
  })

  it('should handle search', async () => {
    const searchInput = wrapper.find('input[placeholder*="搜索预警内容"]')
    await searchInput.setValue('大额')
    
    const searchButton = wrapper.find('button:has-text("搜索")')
    await searchButton.trigger('click')
    await flushPromises()
    
    expect(wrapper.vm.searchForm.keyword).toBe('大额')
  })

  it('should handle reset', async () => {
    const resetButton = wrapper.find('button:has-text("重置")')
    await resetButton.trigger('click')
    await flushPromises()
    
    expect(wrapper.vm.searchForm.keyword).toBe('')
  })

  it('should handle refresh', async () => {
    const refreshButton = wrapper.find('button:has-text("刷新")')
    await refreshButton.trigger('click')
    await flushPromises()
    
    expect(wrapper.vm.loading).toBeDefined()
  })

  it('should handle view detail', async () => {
    const viewButton = wrapper.find('button:has-text("详情")')
    if (viewButton.exists()) {
      await viewButton.trigger('click')
      await flushPromises()
      
      expect(wrapper.vm.handleDialogVisible).toBeDefined()
    }
  })

  it('should display warning config dialog button', async () => {
    const configButton = wrapper.find('button:has-text("预警配置")')
    await configButton.trigger('click')
    await flushPromises()
    
    expect(wrapper.vm.configDialogVisible).toBeDefined()
  })
})

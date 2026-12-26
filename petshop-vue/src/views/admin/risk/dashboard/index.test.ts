/**
 * 风控系统首页组件测试
 */

import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { createTestingPinia } from '@pinia/testing'
import { createRouter, createMemoryHistory } from 'vue-router'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'

vi.mock('echarts', () => ({
  init: vi.fn(() => ({
    setOption: vi.fn(),
    resize: vi.fn(),
    dispose: vi.fn()
  }))
}))

import RiskDashboard from '@/views/admin/risk/dashboard/index.vue'

vi.mock('@/api/risk/dashboard', () => ({
  getRiskDashboardData: vi.fn(() => Promise.resolve({
    data: {
      overview: {
        todayRisks: 100,
        环比增长率: 5.2
      }
    }
  })),
  getPendingRisks: vi.fn(() => Promise.resolve({
    data: [
      {
        id: 1,
        riskTitle: '交易风险预警',
        riskTypeName: '交易风控',
        riskLevel: 'high',
        createTime: '2024-01-15 10:30:00'
      },
      {
        id: 2,
        riskTitle: '内容违规检测',
        riskTypeName: '内容风控',
        riskLevel: 'medium',
        createTime: '2024-01-15 09:20:00'
      }
    ]
  }))
}))

describe('RiskDashboard Component', () => {
  let wrapper: any

  const createWrapper = () => {
    return mount(RiskDashboard, {
      global: {
        plugins: [
          ElementPlus,
          createTestingPinia({
            createSpy: vi.fn
          }),
          createRouter({
            history: createMemoryHistory(),
            routes: [{ path: '/admin/risk/dashboard', component: RiskDashboard }]
          })
        ],
        stubs: {
          'el-card': true,
          'el-row': true,
          'el-col': true,
          'el-select': true,
          'el-option': true,
          'el-button': true,
          'el-table': true,
          'el-table-column': true,
          'el-tag': true,
          'el-empty': true
        }
      }
    })
  }

  beforeEach(async () => {
    wrapper = createWrapper()
    await flushPromises()
  })

  it('should render risk dashboard page', () => {
    expect(wrapper.find('.risk-dashboard').exists()).toBe(true)
  })

  it('should display header section', () => {
    expect(wrapper.find('.header-section').exists()).toBe(true)
  })

  it('should display page title', () => {
    expect(wrapper.find('.page-title').exists()).toBe(true)
    expect(wrapper.find('.page-title').text()).toContain('风控系统首页')
  })

  it('should display time range selector', () => {
    const timeSelect = wrapper.find('.header-actions button[role="combobox"]')
    expect(timeSelect.exists()).toBe(true)
  })

  it('should display refresh button', () => {
    const refreshButton = wrapper.findAll('button').find(button => button.text().includes('刷新数据'))
    expect(refreshButton?.exists()).toBe(true)
  })

  it('should display stats section', () => {
    expect(wrapper.find('.stats-section').exists()).toBe(true)
  })

  it('should display risk cards', () => {
    const riskCards = wrapper.findAll('.risk-card')
    expect(riskCards.length).toBeGreaterThanOrEqual(1)
  })

  it('should display transaction risk card', () => {
    expect(wrapper.text()).toContain('交易风险')
  })

  it('should display content risk card', () => {
    expect(wrapper.text()).toContain('内容风险')
  })

  it('should display qualification risk card', () => {
    expect(wrapper.text()).toContain('资质风险')
  })

  it('should display data risk card', () => {
    expect(wrapper.text()).toContain('数据风险')
  })

  it('should display security risk card', () => {
    expect(wrapper.text()).toContain('安全风险')
  })

  it('should display main content section', () => {
    expect(wrapper.find('.main-content').exists()).toBe(true)
  })

  it('should display chart section', () => {
    expect(wrapper.find('.chart-section').exists()).toBe(true)
  })

  it('should display pending risks section', () => {
    expect(wrapper.find('.pending-risks-section').exists()).toBe(true)
  })

  it('should display risk trend chart title', () => {
    expect(wrapper.text()).toContain('风险趋势分析')
  })

  it('should display risk type distribution title', () => {
    expect(wrapper.text()).toContain('风险类型分布')
  })

  it('should display quick actions section', () => {
    expect(wrapper.find('.quick-actions-section').exists()).toBe(true)
  })

  it('should display quick action items', () => {
    const quickActions = wrapper.findAll('.quick-action-item')
    expect(quickActions.length).toBeGreaterThanOrEqual(1)
  })

  it('should display transaction control quick action', () => {
    expect(wrapper.text()).toContain('交易风控')
  })

  it('should display malicious order quick action', () => {
    expect(wrapper.text()).toContain('恶意订单')
  })

  it('should display brush order quick action', () => {
    expect(wrapper.text()).toContain('刷单检测')
  })

  it('should display abnormal warning quick action', () => {
    expect(wrapper.text()).toContain('异常预警')
  })

  it('should display rule management quick action', () => {
    expect(wrapper.text()).toContain('规则管理')
  })

  it('should display pending risks table', () => {
    expect(wrapper.find('.risks-table').exists()).toBe(true)
  })

  it('should handle time range change', async () => {
    expect(wrapper.vm.timeRange).toBe('week')
    wrapper.vm.handleTimeRangeChange('month')
    await flushPromises()
    expect(wrapper.vm.timeRange).toBe('month')
  })

  it('should handle refresh button click', async () => {
    const refreshButton = wrapper.findAll('button').find(button => button.text().includes('刷新数据'))
    expect(refreshButton).toBeDefined()
    await refreshButton!.trigger('click')
    await flushPromises()
    
    expect(wrapper.vm.loading).toBeDefined()
  })

  it('should display risk level tags', () => {
    const tableText = wrapper.find('.pending-risks-section').text()
    expect(tableText).toContain('高风险')
    expect(tableText).toContain('中风险')
  })

  it('should display trend information', () => {
    expect(wrapper.find('.card-footer').exists()).toBe(true)
  })

  it('should display chart containers', () => {
    expect(wrapper.find('.chart-container').exists()).toBe(true)
  })

  it('should handle quick action click', async () => {
    const quickAction = wrapper.find('.quick-action-item')
    await quickAction.trigger('click')
    await flushPromises()
    
    expect(wrapper.vm.handleQuickAction).toBeDefined()
  })
})

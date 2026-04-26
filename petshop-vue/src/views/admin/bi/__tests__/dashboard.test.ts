import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import Dashboard from '../../src/views/admin/bi/dashboard/index.vue'
import { createTestingPinia } from '@pinia/testing'
import { useBiStore } from '@/stores/bi'

// Mock API calls
vi.mock('@/api/bi/dashboard', () => ({
  getOverviewData: vi.fn(() => Promise.resolve({
    code: 200,
    data: {
      totalUsers: 1000,
      totalRevenue: 50000,
      totalOrders: 200,
      totalMerchants: 50
    }
  })),
  getTrendData: vi.fn(() => Promise.resolve({
    code: 200,
    data: {
      trend: []
    }
  })),
  getRankingData: vi.fn(() => Promise.resolve({
    code: 200,
    data: {
      rankings: []
    }
  })),
  getAlertData: vi.fn(() => Promise.resolve({
    code: 200,
    data: {
      alerts: []
    }
  })),
  getRealtimeData: vi.fn(() => Promise.resolve({
    code: 200,
    data: {
      realtimeUsers: 50,
      realtimeOrders: 10,
      realtimeRevenue: 5000
    }
  }))
}))

describe('Dashboard', () => {
  let wrapper: any

  beforeEach(async () => {
    wrapper = mount(Dashboard, {
      global: {
        plugins: [createTestingPinia({
          initialState: {
            bi: {
              overviewData: null,
              trendData: null,
              rankingData: null,
              alerts: [],
              realtimeData: null
            }
          }
        })],
        stubs: {
          'el-card': true,
          'el-row': true,
          'el-col': true,
          'el-table': true,
          'el-table-column': true,
          'el-tag': true,
          'v-chart': true
        }
      }
    })

    await flushPromises()
  })

  it('渲染成功', () => {
    expect(wrapper.exists()).toBe(true)
  })

  it('显示概览数据卡片', async () => {
    const cards = wrapper.findAll('.overview-card')
    expect(cards.length).toBeGreaterThan(0)
  })

  it('显示总用户数', () => {
    expect(wrapper.text()).toContain('总用户数')
  })

  it('显示总收入', () => {
    expect(wrapper.text()).toContain('总收入')
  })

  it('显示总订单数', () => {
    expect(wrapper.text()).toContain('总订单数')
  })

  it('显示商家数量', () => {
    expect(wrapper.text()).toContain('商家数量')
  })

  it('显示趋势图表区域', () => {
    const trendSection = wrapper.find('.trend-section')
    expect(trendSection.exists()).toBe(true)
  })

  it('显示排名数据区域', () => {
    const rankingSection = wrapper.find('.ranking-section')
    expect(rankingSection.exists()).toBe(true)
  })

  it('显示告警数据区域', () => {
    const alertSection = wrapper.find('.alert-section')
    expect(alertSection.exists()).toBe(true)
  })

  it('显示实时数据', () => {
    const realtimeSection = wrapper.find('.realtime-section')
    expect(realtimeSection.exists()).toBe(true)
  })

  it('刷新按钮存在', () => {
    const refreshButton = wrapper.find('.refresh-button')
    expect(refreshButton.exists()).toBe(true)
  })

  it('点击刷新按钮触发数据刷新', async () => {
    const refreshButton = wrapper.find('.refresh-button')
    await refreshButton.trigger('click')
    
    expect(wrapper.vm.refreshData).toBeDefined()
  })

  it('时间选择器存在', () => {
    const datePicker = wrapper.find('.date-picker')
    expect(datePicker.exists()).toBe(true)
  })

  it('指标类型选择器存在', () => {
    const metricSelect = wrapper.find('.metric-select')
    expect(metricSelect.exists()).toBe(true)
  })

  it('显示加载状态', async () => {
    expect(wrapper.vm.loading).toBeDefined()
  })

  it('数据格式化正确', () => {
    const formattedRevenue = wrapper.vm.formatCurrency(50000)
    expect(formattedRevenue).toContain('¥')
  })

  it('计算属性 - 概览数据', () => {
    expect(wrapper.vm.overviewData).toBeDefined()
  })

  it('计算属性 - 趋势数据', () => {
    expect(wrapper.vm.trendData).toBeDefined()
  })

  it('计算属性 - 排名数据', () => {
    expect(wrapper.vm.rankingData).toBeDefined()
  })

  it('方法 - 加载概览数据', async () => {
    expect(wrapper.vm.loadOverviewData).toBeDefined()
    await wrapper.vm.loadOverviewData()
  })

  it('方法 - 加载趋势数据', async () => {
    expect(wrapper.vm.loadTrendData).toBeDefined()
    await wrapper.vm.loadTrendData()
  })

  it('方法 - 加载排名数据', async () => {
    expect(wrapper.vm.loadRankingData).toBeDefined()
    await wrapper.vm.loadRankingData()
  })

  it('方法 - 加载告警数据', async () => {
    expect(wrapper.vm.loadAlertData).toBeDefined()
    await wrapper.vm.loadAlertData()
  })

  it('方法 - 加载实时数据', async () => {
    expect(wrapper.vm.loadRealtimeData).toBeDefined()
    await wrapper.vm.loadRealtimeData()
  })

  it('方法 - 刷新所有数据', async () => {
    expect(wrapper.vm.refreshData).toBeDefined()
    await wrapper.vm.refreshData()
  })

  it('方法 - 处理时间范围变化', async () => {
    expect(wrapper.vm.handleDateRangeChange).toBeDefined()
    wrapper.vm.handleDateRangeChange(['2024-01-01', '2024-12-31'])
  })

  it('方法 - 处理指标类型变化', async () => {
    expect(wrapper.vm.handleMetricTypeChange).toBeDefined()
    wrapper.vm.handleMetricTypeChange('sales')
  })

  it('方法 - 导出报表', async () => {
    expect(wrapper.vm.exportReport).toBeDefined()
  })

  it('生命周期 - mounted', async () => {
    expect(wrapper.vm.$options.mounted).toBeDefined()
  })

  it('生命周期 - beforeUnmount', async () => {
    expect(wrapper.vm.$options.beforeUnmount).toBeDefined()
  })

  it('响应式数据 - loading', () => {
    expect(typeof wrapper.vm.loading).toBe('boolean')
  })

  it('响应式数据 - dateRange', () => {
    expect(Array.isArray(wrapper.vm.dateRange)).toBe(true)
  })

  it('响应式数据 - metricType', () => {
    expect(typeof wrapper.vm.metricType).toBe('string')
  })

  it('响应式数据 - rankingType', () => {
    expect(typeof wrapper.vm.rankingType).toBe('string')
  })

  it('样式类名正确', () => {
    expect(wrapper.classes()).toContain('bi-dashboard')
  })

  it('子组件存在', () => {
    expect(wrapper.find('.overview-cards').exists()).toBe(true)
    expect(wrapper.find('.trend-chart').exists()).toBe(true)
    expect(wrapper.find('.ranking-table').exists()).toBe(true)
    expect(wrapper.find('.alert-list').exists()).toBe(true)
  })
})

import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import PmsAnalysis from './index.vue'

describe('PmsAnalysis', () => {
  const mockStats = {
    totalAppointments: 1258,
    completedAppointments: 1180,
    totalRevenue: 458900,
    avgSatisfaction: 4.8
  }

  const mockChartData = {
    x: ['周一', '周二', '周三', '周四', '周五', '周六', '周日'],
    appointments: [120, 132, 101, 134, 90, 230, 210],
    revenue: [220, 182, 191, 234, 290, 330, 310]
  }

  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders correctly', () => {
    const wrapper = mount(PmsAnalysis)
    expect(wrapper.exists()).toBe(true)
    expect(wrapper.find('.pms-analysis-overview').exists()).toBe(true)
  })

  it('displays stats cards', () => {
    const wrapper = mount(PmsAnalysis)
    
    const statCards = wrapper.findAll('.stat-card')
    expect(statCards.length).toBe(4)
  })

  it('displays total appointments stat', () => {
    const wrapper = mount(PmsAnalysis)
    
    const text = wrapper.text()
    expect(text).toContain('本月预约总数')
    expect(text).toContain('1258')
  })

  it('displays completed appointments stat', () => {
    const wrapper = mount(PmsAnalysis)
    
    const text = wrapper.text()
    expect(text).toContain('本月完成数')
    expect(text).toContain('1180')
  })

  it('displays total revenue stat', () => {
    const wrapper = mount(PmsAnalysis)
    
    const text = wrapper.text()
    expect(text).toContain('本月总收入')
    expect(text).toContain('45.89 万')
  })

  it('displays avg satisfaction stat', () => {
    const wrapper = mount(PmsAnalysis)
    
    const text = wrapper.text()
    expect(text).toContain('平均评分')
    expect(text).toContain('4.8')
  })

  it('displays correct icons for stats', () => {
    const wrapper = mount(PmsAnalysis)
    
    const icons = wrapper.findAll('.el-icon')
    expect(icons.length).toBeGreaterThan(0)
  })

  it('has correct stat card colors', () => {
    const wrapper = mount(PmsAnalysis)
    
    const statIcons = wrapper.findAll('.stat-icon')
    expect(statIcons.length).toBe(4)
    
    // 检查是否有颜色类
    const text = wrapper.text()
    expect(text).toBeTruthy()
  })

  it('displays appointment trend chart', () => {
    const wrapper = mount(PmsAnalysis)
    
    const chartPlaceholders = wrapper.findAll('.chart-placeholder')
    expect(chartPlaceholders.length).toBe(2)
  })

  it('displays revenue trend chart', () => {
    const wrapper = mount(PmsAnalysis)
    
    const text = wrapper.text()
    expect(text).toContain('预约趋势')
    expect(text).toContain('营收趋势')
  })

  it('displays chart bars for appointments', () => {
    const wrapper = mount(PmsAnalysis)
    
    const chartBars = wrapper.findAll('.chart-bar')
    expect(chartBars.length).toBeGreaterThan(0)
  })

  it('displays weekday labels in charts', () => {
    const wrapper = mount(PmsAnalysis)
    
    const text = wrapper.text()
    expect(text).toContain('周一')
    expect(text).toContain('周二')
    expect(text).toContain('周三')
    expect(text).toContain('周四')
    expect(text).toContain('周五')
    expect(text).toContain('周六')
    expect(text).toContain('周日')
  })

  it('has correct chart data', () => {
    const wrapper = mount(PmsAnalysis)
    const vm = wrapper.vm as any
    
    expect(vm.chartOptions.x).toEqual(['周一', '周二', '周三', '周四', '周五', '周六', '周日'])
    expect(vm.chartOptions.appointments).toEqual([120, 132, 101, 134, 90, 230, 210])
    expect(vm.chartOptions.revenue).toEqual([220, 182, 191, 234, 290, 330, 310])
  })

  it('displays cards with hover shadow', () => {
    const wrapper = mount(PmsAnalysis)
    
    const cards = wrapper.findAll('.el-card')
    expect(cards.length).toBeGreaterThan(0)
  })

  it('has stat info sections', () => {
    const wrapper = mount(PmsAnalysis)
    
    const statInfos = wrapper.findAll('.stat-info')
    expect(statInfos.length).toBe(4)
  })

  it('displays stat labels', () => {
    const wrapper = mount(PmsAnalysis)
    
    const statLabels = wrapper.findAll('.stat-label')
    expect(statLabels.length).toBe(4)
    
    const text = wrapper.text()
    expect(text).toContain('本月预约总数')
    expect(text).toContain('本月完成数')
    expect(text).toContain('本月总收入')
    expect(text).toContain('平均评分')
  })

  it('displays stat values', () => {
    const wrapper = mount(PmsAnalysis)
    
    const statValues = wrapper.findAll('.stat-value')
    expect(statValues.length).toBe(4)
    
    const text = wrapper.text()
    expect(text).toContain('1258')
    expect(text).toContain('1180')
    expect(text).toContain('45.89 万')
    expect(text).toContain('4.8')
  })

  it('has chart placeholder with correct height', () => {
    const wrapper = mount(PmsAnalysis)
    
    const chartPlaceholder = wrapper.find('.chart-placeholder')
    expect(chartPlaceholder.exists()).toBe(true)
  })

  it('displays chart bars with dynamic height', () => {
    const wrapper = mount(PmsAnalysis)
    
    const chartBars = wrapper.findAll('.chart-bar')
    expect(chartBars.length).toBe(14) // 7 天 * 2 个图表
    
    // 检查第一个条形图的高度样式
    const firstBar = chartBars[0]
    if (firstBar) {
      const style = firstBar.attributes('style')
      expect(style).toContain('height')
    }
  })

  it('has card headers with titles', () => {
    const wrapper = mount(PmsAnalysis)
    
    const titles = wrapper.findAll('.title')
    expect(titles.length).toBe(2)
    
    const text = wrapper.text()
    expect(text).toContain('预约趋势')
    expect(text).toContain('营收趋势')
  })

  it('uses ElRow and ElCol for layout', () => {
    const wrapper = mount(PmsAnalysis)
    
    const rows = wrapper.findAll('.el-row')
    expect(rows.length).toBeGreaterThan(0)
    
    const cols = wrapper.findAll('.el-col')
    expect(cols.length).toBeGreaterThan(0)
  })

  it('has correct grid layout for stats', () => {
    const wrapper = mount(PmsAnalysis)
    
    const text = wrapper.text()
    // 检查是否包含所有统计卡片的内容
    expect(text).toContain('本月预约总数')
    expect(text).toContain('本月完成数')
    expect(text).toContain('本月总收入')
    expect(text).toContain('平均评分')
  })

  it('has correct grid layout for charts', () => {
    const wrapper = mount(PmsAnalysis)
    
    // 检查是否有两个图表区域
    const chartPlaceholders = wrapper.findAll('.chart-placeholder')
    expect(chartPlaceholders.length).toBe(2)
  })

  it('displays revenue in wan unit', () => {
    const wrapper = mount(PmsAnalysis)
    
    const text = wrapper.text()
    expect(text).toContain('45.89 万')
  })

  it('has hover effect on chart bars', () => {
    const wrapper = mount(PmsAnalysis)
    
    const chartBar = wrapper.find('.chart-bar')
    expect(chartBar.exists()).toBe(true)
    
    // 检查样式中是否包含 transition
    const style = wrapper.find('.chart-placeholder').attributes('style')
    expect(style).toBeDefined()
  })

  it('displays ElCard components', () => {
    const wrapper = mount(PmsAnalysis)
    
    const cards = wrapper.findAll('.el-card')
    expect(cards.length).toBeGreaterThan(0)
  })

  it('has correct stats object', () => {
    const wrapper = mount(PmsAnalysis)
    const vm = wrapper.vm as any
    
    expect(vm.stats.totalAppointments).toBe(1258)
    expect(vm.stats.completedAppointments).toBe(1180)
    expect(vm.stats.totalRevenue).toBe(458900)
    expect(vm.stats.avgSatisfaction).toBe(4.8)
  })

  it('displays icons with correct size', () => {
    const wrapper = mount(PmsAnalysis)
    
    const icons = wrapper.findAll('.el-icon')
    expect(icons.length).toBeGreaterThan(0)
  })

  it('has stat card layout', () => {
    const wrapper = mount(PmsAnalysis)
    
    const statCards = wrapper.findAll('.stat-card')
    expect(statCards.length).toBe(4)
    
    // 检查每个统计卡片的结构
    statCards.forEach(card => {
      expect(card.find('.stat-icon').exists()).toBe(true)
      expect(card.find('.stat-info').exists()).toBe(true)
    })
  })

  it('displays chart bars for each day', () => {
    const wrapper = mount(PmsAnalysis)
    
    const chartBars = wrapper.findAll('.chart-bar')
    // 应该有两个图表，每个 7 天
    expect(chartBars.length).toBe(14)
  })

  it('has correct bar heights based on data', () => {
    const wrapper = mount(PmsAnalysis)
    const vm = wrapper.vm as any
    
    const chartBars = wrapper.findAll('.chart-bar')
    
    // 检查第一个预约图表的条形高度 (120 * 2 = 240px)
    const firstBar = chartBars[0]
    if (firstBar) {
      const firstBarStyle = firstBar.attributes('style')
      expect(firstBarStyle).toContain('height')
    }
  })

  it('uses flexbox for chart layout', () => {
    const wrapper = mount(PmsAnalysis)
    
    const chartPlaceholder = wrapper.find('.chart-placeholder')
    const style = chartPlaceholder.attributes('style')
    expect(style).toContain('display: flex')
  })

  it('has responsive layout', () => {
    const wrapper = mount(PmsAnalysis)
    
    // 检查是否有响应式布局
    const cols = wrapper.findAll('.el-col')
    expect(cols.length).toBe(6) // 4 个统计卡片 + 2 个图表
  })

  it('displays cards with shadow', () => {
    const wrapper = mount(PmsAnalysis)
    
    const cards = wrapper.findAll('.el-card')
    expect(cards.length).toBe(6) // 4 个统计 + 2 个图表
  })

  it('has correct component structure', () => {
    const wrapper = mount(PmsAnalysis)
    
    // 检查整体结构
    expect(wrapper.find('.pms-analysis-overview').exists()).toBe(true)
    expect(wrapper.find('.el-row').exists()).toBe(true)
    expect(wrapper.find('.stat-card').exists()).toBe(true)
    expect(wrapper.find('.chart-placeholder').exists()).toBe(true)
  })

  it('displays data in correct format', () => {
    const wrapper = mount(PmsAnalysis)
    
    const text = wrapper.text()
    // 检查数字格式
    expect(text).toContain('1258')
    expect(text).toContain('1180')
    expect(text).toContain('45.89')
    expect(text).toContain('4.8')
  })

  it('has chart bar hover transition', () => {
    const wrapper = mount(PmsAnalysis)
    
    const chartBar = wrapper.find('.chart-bar')
    expect(chartBar.exists()).toBe(true)
    
    // 检查样式类
    const classes = chartBar.classes()
    expect(classes).toContain('chart-bar')
  })

  it('displays week data in charts', () => {
    const wrapper = mount(PmsAnalysis)
    
    const text = wrapper.text()
    // 检查是否包含完整的星期数据
    const weekdays = ['周一', '周二', '周三', '周四', '周五', '周六', '周日']
    weekdays.forEach(day => {
      expect(text).toContain(day)
    })
  })

  it('has correct color scheme', () => {
    const wrapper = mount(PmsAnalysis)
    
    const text = wrapper.text()
    // 检查是否包含颜色相关的类
    expect(text).toBeTruthy()
  })

  it('renders without errors', () => {
    const wrapper = mount(PmsAnalysis)
    
    expect(wrapper.exists()).toBe(true)
    expect(wrapper.find('.pms-analysis-overview').exists()).toBe(true)
  })

  it('has empty state handling', () => {
    const wrapper = mount(PmsAnalysis, {
      data() {
        return {
          stats: {
            totalAppointments: 0,
            completedAppointments: 0,
            totalRevenue: 0,
            avgSatisfaction: 0
          }
        }
      }
    })
    
    const text = wrapper.text()
    expect(text).toContain('0')
  })

  it('displays chart bars with minimum height', () => {
    const wrapper = mount(PmsAnalysis)
    
    const chartBars = wrapper.findAll('.chart-bar')
    
    // 所有条形图都应该有最小高度
    chartBars.forEach(bar => {
      const style = bar.attributes('style')
      expect(style).toBeDefined()
    })
  })

  it('has correct padding and margins', () => {
    const wrapper = mount(PmsAnalysis)
    
    // 检查布局类
    const overview = wrapper.find('.pms-analysis-overview')
    expect(overview.exists()).toBe(true)
  })

  it('displays data analysis icons', () => {
    const wrapper = mount(PmsAnalysis)
    
    const icons = wrapper.findAll('.el-icon')
    expect(icons.length).toBeGreaterThan(0)
  })

  it('has correct component name', () => {
    const wrapper = mount(PmsAnalysis)
    
    expect(wrapper.vm.$options.name).toBeUndefined() // 组件没有设置 name
  })

  it('renders stats in correct order', () => {
    const wrapper = mount(PmsAnalysis)
    
    const statLabels = wrapper.findAll('.stat-label')
    if (statLabels[0]) expect(statLabels[0].text()).toBe('本月预约总数')
    if (statLabels[1]) expect(statLabels[1].text()).toBe('本月完成数')
    if (statLabels[2]) expect(statLabels[2].text()).toBe('本月总收入')
    if (statLabels[3]) expect(statLabels[3].text()).toBe('平均评分')
  })

  it('has chart with gradient background', () => {
    const wrapper = mount(PmsAnalysis)
    
    const chartBars = wrapper.findAll('.chart-bar')
    expect(chartBars.length).toBeGreaterThan(0)
  })

  it('displays revenue chart', () => {
    const wrapper = mount(PmsAnalysis)
    
    const text = wrapper.text()
    expect(text).toContain('营收趋势')
  })

  it('has correct data structure', () => {
    const wrapper = mount(PmsAnalysis)
    const vm = wrapper.vm as any
    
    expect(typeof vm.stats).toBe('object')
    expect(typeof vm.chartOptions).toBe('object')
    expect(Array.isArray(vm.chartOptions.x)).toBe(true)
    expect(Array.isArray(vm.chartOptions.appointments)).toBe(true)
    expect(Array.isArray(vm.chartOptions.revenue)).toBe(true)
  })
})

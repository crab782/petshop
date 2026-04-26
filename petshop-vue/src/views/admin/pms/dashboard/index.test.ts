import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { nextTick } from 'vue'
import { ElCard, ElRow, ElCol, ElIcon } from 'element-plus'
import PmsDashboard from './index.vue'
import * as dashboardApi from '@/api/pms/dashboard'

// Mock API
vi.mock('@/api/pms/dashboard', () => ({
  getPmsDashboardData: vi.fn()
}))

// Mock Element Plus components
vi.mock('element-plus', async () => {
  const actual = await vi.importActual('element-plus')
  return {
    ...actual,
    ElCard: {
      name: 'ElCard',
      template: '<div class="el-card"><slot /></div>'
    },
    ElRow: {
      name: 'ElRow',
      template: '<div class="el-row"><slot /></div>'
    },
    ElCol: {
      name: 'ElCol',
      template: '<div class="el-col"><slot /></div>'
    },
    ElIcon: {
      name: 'ElIcon',
      props: ['size'],
      template: '<span class="el-icon"><slot /></span>'
    }
  }
})

describe('PmsDashboard', () => {
  const mockDashboardData = {
    serviceStats: {
      totalServices: 150,
      pendingAudits: 5,
      activeServices: 120
    },
    appointmentStats: {
      totalToday: 45,
      pendingConfirm: 8,
      exceptions: 2
    },
    projectStats: {
      totalProjects: 30,
      ongoingProjects: 12,
      completedThisMonth: 8
    },
    qualityStats: {
      avgRating: 4.5,
      totalReviews: 200,
      complaints: 3
    }
  }

  const mockTodoItems = [
    { id: 1, title: '待审核服务', count: 5, type: 'service-audit', path: '/pms/service/audit' },
    { id: 2, title: '待处理异常', count: 3, type: 'appointment-exception', path: '/pms/appointment/exception' }
  ]

  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders correctly', () => {
    const wrapper = mount(PmsDashboard, {
      global: {
        components: {
          ElCard,
          ElRow,
          ElCol,
          ElIcon
        }
      }
    })

    expect(wrapper.exists()).toBe(true)
    expect(wrapper.find('.pms-dashboard').exists()).toBe(true)
  })

  it('displays page title', () => {
    const wrapper = mount(PmsDashboard)
    
    const title = wrapper.find('h2')
    expect(title.text()).toContain('PMS 管理平台')
  })

  it('loads dashboard data on mount', async () => {
    const getPmsDashboardDataMock = vi.mocked(dashboardApi.getPmsDashboardData)
    getPmsDashboardDataMock.mockResolvedValue({
      code: 200,
      data: mockDashboardData
    })

    const wrapper = mount(PmsDashboard)
    await flushPromises()
    await nextTick()

    expect(getPmsDashboardDataMock).toHaveBeenCalledTimes(1)
  })

  it('displays service statistics', async () => {
    const getPmsDashboardDataMock = vi.mocked(dashboardApi.getPmsDashboardData)
    getPmsDashboardDataMock.mockResolvedValue({
      code: 200,
      data: mockDashboardData
    })

    const wrapper = mount(PmsDashboard)
    await flushPromises()
    await nextTick()

    const serviceStatsText = wrapper.text()
    expect(serviceStatsText).toContain('150')
    expect(serviceStatsText).toContain('5')
    expect(serviceStatsText).toContain('120')
  })

  it('displays appointment statistics', async () => {
    const getPmsDashboardDataMock = vi.mocked(dashboardApi.getPmsDashboardData)
    getPmsDashboardDataMock.mockResolvedValue({
      code: 200,
      data: mockDashboardData
    })

    const wrapper = mount(PmsDashboard)
    await flushPromises()
    await nextTick()

    const appointmentStatsText = wrapper.text()
    expect(appointmentStatsText).toContain('45')
    expect(appointmentStatsText).toContain('8')
    expect(appointmentStatsText).toContain('2')
  })

  it('displays project statistics', async () => {
    const getPmsDashboardDataMock = vi.mocked(dashboardApi.getPmsDashboardData)
    getPmsDashboardDataMock.mockResolvedValue({
      code: 200,
      data: mockDashboardData
    })

    const wrapper = mount(PmsDashboard)
    await flushPromises()
    await nextTick()

    const projectStatsText = wrapper.text()
    expect(projectStatsText).toContain('30')
    expect(projectStatsText).toContain('12')
    expect(projectStatsText).toContain('8')
  })

  it('displays quality statistics', async () => {
    const getPmsDashboardDataMock = vi.mocked(dashboardApi.getPmsDashboardData)
    getPmsDashboardDataMock.mockResolvedValue({
      code: 200,
      data: mockDashboardData
    })

    const wrapper = mount(PmsDashboard)
    await flushPromises()
    await nextTick()

    const qualityStatsText = wrapper.text()
    expect(qualityStatsText).toContain('4.5')
    expect(qualityStatsText).toContain('200')
    expect(qualityStatsText).toContain('3')
  })

  it('displays todo items', () => {
    const wrapper = mount(PmsDashboard)
    
    const todoItems = wrapper.vm.todoItems
    expect(todoItems).toHaveLength(4)
    expect(todoItems[0].title).toBe('待审核服务')
    expect(todoItems[0].count).toBe(5)
  })

  it('displays quick actions', () => {
    const wrapper = mount(PmsDashboard)
    
    const quickActions = wrapper.vm.quickActions
    expect(quickActions).toHaveLength(6)
    expect(quickActions[0].label).toBe('服务审核')
    expect(quickActions[1].label).toBe('预约监控')
  })

  it('handles API error gracefully', async () => {
    const getPmsDashboardDataMock = vi.mocked(dashboardApi.getPmsDashboardData)
    getPmsDashboardDataMock.mockRejectedValue(new Error('API Error'))

    const wrapper = mount(PmsDashboard)
    await flushPromises()
    await nextTick()

    // 组件应该不会崩溃，只是数据显示为空
    expect(wrapper.exists()).toBe(true)
  })

  it('has correct stat cards', () => {
    const wrapper = mount(PmsDashboard)
    
    // 检查是否有 4 个统计卡片
    const statCards = wrapper.findAll('.stat-card')
    expect(statCards.length).toBeGreaterThanOrEqual(4)
  })

  it('navigates to service audit page', async () => {
    const wrapper = mount(PmsDashboard)
    
    const todoItem = wrapper.vm.todoItems.find(item => item.type === 'service-audit')
    expect(todoItem).toBeDefined()
    expect(todoItem!.path).toBe('/pms/service/audit')
  })

  it('navigates to appointment monitor page', async () => {
    const wrapper = mount(PmsDashboard)
    
    const quickAction = wrapper.vm.quickActions.find(action => action.label === '预约监控')
    expect(quickAction).toBeDefined()
    expect(quickAction!.path).toBe('/pms/appointment/monitor')
  })

  it('has empty state when no data', async () => {
    const getPmsDashboardDataMock = vi.mocked(dashboardApi.getPmsDashboardData)
    getPmsDashboardDataMock.mockResolvedValue({
      code: 200,
      data: {
        serviceStats: { totalServices: 0, pendingAudits: 0, activeServices: 0 },
        appointmentStats: { totalToday: 0, pendingConfirm: 0, exceptions: 0 },
        projectStats: { totalProjects: 0, ongoingProjects: 0, completedThisMonth: 0 },
        qualityStats: { avgRating: 0, totalReviews: 0, complaints: 0 }
      }
    })

    const wrapper = mount(PmsDashboard)
    await flushPromises()
    await nextTick()

    const text = wrapper.text()
    expect(text).toContain('0')
  })
})

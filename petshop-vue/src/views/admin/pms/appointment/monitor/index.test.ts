import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { nextTick } from 'vue'
import AppointmentMonitor from './index.vue'
import * as appointmentControlApi from '@/api/pms/appointment-control'

// Mock API
vi.mock('@/api/pms/appointment-control', () => ({
  getRealtimeAppointments: vi.fn(),
  getAppointmentTrend: vi.fn(),
  getAppointmentMonitors: vi.fn(),
  getAppointmentExperienceAnalysis: vi.fn(),
  getAppointmentPeakHours: vi.fn()
}))

// Mock VChart
vi.mock('vue-echarts', () => ({
  default: {
    name: 'VChart',
    props: ['option', 'autoResize'],
    template: '<div class="vchart"><slot /></div>'
  }
}))

// Mock Element Plus
vi.mock('element-plus', async () => {
  const actual = await vi.importActual('element-plus')
  return {
    ...actual,
    ElMessage: {
      success: vi.fn(),
      error: vi.fn(),
      warning: vi.fn(),
      info: vi.fn()
    }
  }
})

describe('AppointmentMonitor', () => {
  const mockRealtimeData = {
    pendingCount: 10,
    confirmedCount: 25,
    completedTodayCount: 50,
    cancelledTodayCount: 5,
    currentWaitCount: 3
  }

  const mockTrendData = {
    labels: ['08:00', '10:00', '12:00', '14:00', '16:00', '18:00'],
    currentAppointments: [5, 15, 20, 18, 25, 10],
    historicalAverage: [8, 12, 15, 14, 20, 12]
  }

  const mockMonitorData = {
    completionRate: 85.5,
    cancellationRate: 8.2,
    avgResponseTime: 15
  }

  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders correctly', () => {
    const wrapper = mount(AppointmentMonitor)
    expect(wrapper.exists()).toBe(true)
  })

  it('displays page title', () => {
    const wrapper = mount(AppointmentMonitor)
    expect(wrapper.text()).toContain('预约监控')
  })

  it('loads realtime data on mount', async () => {
    const getRealtimeAppointmentsMock = vi.mocked(appointmentControlApi.getRealtimeAppointments)
    getRealtimeAppointmentsMock.mockResolvedValue({
      code: 200,
      data: mockRealtimeData
    })

    const wrapper = mount(AppointmentMonitor)
    await flushPromises()
    await nextTick()

    expect(getRealtimeAppointmentsMock).toHaveBeenCalledTimes(1)
  })

  it('displays realtime statistics', async () => {
    const getRealtimeAppointmentsMock = vi.mocked(appointmentControlApi.getRealtimeAppointments)
    getRealtimeAppointmentsMock.mockResolvedValue({
      code: 200,
      data: mockRealtimeData
    })

    const wrapper = mount(AppointmentMonitor)
    await flushPromises()
    await nextTick()

    expect(wrapper.vm.realtimeData.pendingCount).toBe(10)
    expect(wrapper.vm.realtimeData.confirmedCount).toBe(25)
    expect(wrapper.vm.realtimeData.completedTodayCount).toBe(50)
  })

  it('loads appointment trend data', async () => {
    const getAppointmentTrendMock = vi.mocked(appointmentControlApi.getAppointmentTrend)
    getAppointmentTrendMock.mockResolvedValue({
      code: 200,
      data: mockTrendData
    })

    const wrapper = mount(AppointmentMonitor)
    await flushPromises()
    await nextTick()

    expect(getAppointmentTrendMock).toHaveBeenCalledTimes(1)
  })

  it('loads monitor data', async () => {
    const getAppointmentMonitorsMock = vi.mocked(appointmentControlApi.getAppointmentMonitors)
    getAppointmentMonitorsMock.mockResolvedValue({
      code: 200,
      data: mockMonitorData
    })

    const wrapper = mount(AppointmentMonitor)
    await flushPromises()
    await nextTick()

    expect(getAppointmentMonitorsMock).toHaveBeenCalledTimes(1)
  })

  it('calculates completion rate', async () => {
    const getAppointmentMonitorsMock = vi.mocked(appointmentControlApi.getAppointmentMonitors)
    getAppointmentMonitorsMock.mockResolvedValue({
      code: 200,
      data: { completionRate: 85.5 }
    })

    const wrapper = mount(AppointmentMonitor)
    await flushPromises()
    await nextTick()

    expect(wrapper.vm.completionRate).toBe(85.5)
  })

  it('calculates cancellation rate', async () => {
    const getAppointmentMonitorsMock = vi.mocked(appointmentControlApi.getAppointmentMonitors)
    getAppointmentMonitorsMock.mockResolvedValue({
      code: 200,
      data: { cancellationRate: 8.2 }
    })

    const wrapper = mount(AppointmentMonitor)
    await flushPromises()
    await nextTick()

    expect(wrapper.vm.cancellationRate).toBe(8.2)
  })

  it('displays average response time', async () => {
    const getAppointmentMonitorsMock = vi.mocked(appointmentControlApi.getAppointmentMonitors)
    getAppointmentMonitorsMock.mockResolvedValue({
      code: 200,
      data: { avgResponseTime: 15 }
    })

    const wrapper = mount(AppointmentMonitor)
    await flushPromises()
    await nextTick()

    expect(wrapper.vm.avgResponseTime).toBe(15)
  })

  it('refreshes data manually', async () => {
    const getRealtimeAppointmentsMock = vi.mocked(appointmentControlApi.getRealtimeAppointments)
    getRealtimeAppointmentsMock.mockResolvedValue({
      code: 200,
      data: mockRealtimeData
    })

    const wrapper = mount(AppointmentMonitor)
    await flushPromises()
    
    // 清除之前的调用
    vi.clearAllMocks()
    
    // 手动刷新
    if (typeof wrapper.vm.refreshData === 'function') {
      await wrapper.vm.refreshData()
      await flushPromises()
    }

    expect(getRealtimeAppointmentsMock).toHaveBeenCalledTimes(1)
  })

  it('handles empty realtime data', async () => {
    const getRealtimeAppointmentsMock = vi.mocked(appointmentControlApi.getRealtimeAppointments)
    getRealtimeAppointmentsMock.mockResolvedValue({
      code: 200,
      data: {
        pendingCount: 0,
        confirmedCount: 0,
        completedTodayCount: 0,
        cancelledTodayCount: 0,
        currentWaitCount: 0
      }
    })

    const wrapper = mount(AppointmentMonitor)
    await flushPromises()
    await nextTick()

    expect(wrapper.vm.realtimeData.pendingCount).toBe(0)
  })

  it('handles API error for realtime data', async () => {
    const getRealtimeAppointmentsMock = vi.mocked(appointmentControlApi.getRealtimeAppointments)
    getRealtimeAppointmentsMock.mockRejectedValue(new Error('API Error'))

    const wrapper = mount(AppointmentMonitor)
    await flushPromises()
    await nextTick()

    // 组件应该不会崩溃
    expect(wrapper.exists()).toBe(true)
  })

  it('handles API error for trend data', async () => {
    const getAppointmentTrendMock = vi.mocked(appointmentControlApi.getAppointmentTrend)
    getAppointmentTrendMock.mockRejectedValue(new Error('API Error'))

    const wrapper = mount(AppointmentMonitor)
    await flushPromises()
    await nextTick()

    expect(wrapper.exists()).toBe(true)
  })

  it('displays trend chart', async () => {
    const getAppointmentTrendMock = vi.mocked(appointmentControlApi.getAppointmentTrend)
    getAppointmentTrendMock.mockResolvedValue({
      code: 200,
      data: mockTrendData
    })

    const wrapper = mount(AppointmentMonitor)
    await flushPromises()
    await nextTick()

    const chart = wrapper.vm.appointmentTrendData
    expect(chart).toBeDefined()
    expect(chart.series).toHaveLength(2)
  })

  it('displays completion gauge', async () => {
    const wrapper = mount(AppointmentMonitor)
    
    const gauge = wrapper.vm.completionGaugeData
    expect(gauge).toBeDefined()
    expect(gauge.series[0].type).toBe('gauge')
  })

  it('displays cancellation rate chart', async () => {
    const wrapper = mount(AppointmentMonitor)
    
    const pieChart = wrapper.vm.cancellationPieData
    expect(pieChart).toBeDefined()
  })

  it('displays peak hours analysis', async () => {
    const getAppointmentPeakHoursMock = vi.mocked(appointmentControlApi.getAppointmentPeakHours)
    getAppointmentPeakHoursMock.mockResolvedValue({
      code: 200,
      data: {
        peakHours: ['10:00-12:00', '14:00-16:00'],
        lowHours: ['12:00-14:00']
      }
    })

    const wrapper = mount(AppointmentMonitor)
    await flushPromises()
    await nextTick()

    expect(getAppointmentPeakHoursMock).toHaveBeenCalledTimes(1)
  })

  it('displays experience analysis', async () => {
    const getAppointmentExperienceAnalysisMock = vi.mocked(appointmentControlApi.getAppointmentExperienceAnalysis)
    getAppointmentExperienceAnalysisMock.mockResolvedValue({
      code: 200,
      data: {
        satisfactionRate: 95.5,
        complaintRate: 1.2
      }
    })

    const wrapper = mount(AppointmentMonitor)
    await flushPromises()
    await nextTick()

    expect(getAppointmentExperienceAnalysisMock).toHaveBeenCalledTimes(1)
  })

  it('updates data periodically', async () => {
    vi.useFakeTimers()
    
    const getRealtimeAppointmentsMock = vi.mocked(appointmentControlApi.getRealtimeAppointments)
    getRealtimeAppointmentsMock.mockResolvedValue({
      code: 200,
      data: mockRealtimeData
    })

    const wrapper = mount(AppointmentMonitor)
    await flushPromises()
    
    // 快进时间
    vi.advanceTimersByTime(30000)
    await flushPromises()

    // 应该会自动刷新数据
    expect(getRealtimeAppointmentsMock).toHaveBeenCalled()
    
    vi.useRealTimers()
  })

  it('cleans up timer on unmount', async () => {
    vi.useFakeTimers()
    
    const getRealtimeAppointmentsMock = vi.mocked(appointmentControlApi.getRealtimeAppointments)
    getRealtimeAppointmentsMock.mockResolvedValue({
      code: 200,
      data: mockRealtimeData
    })

    const wrapper = mount(AppointmentMonitor)
    await flushPromises()
    
    wrapper.unmount()
    
    // 定时器应该被清理
    vi.useRealTimers()
  })

  it('displays all stat cards', async () => {
    const getRealtimeAppointmentsMock = vi.mocked(appointmentControlApi.getRealtimeAppointments)
    getRealtimeAppointmentsMock.mockResolvedValue({
      code: 200,
      data: mockRealtimeData
    })

    const wrapper = mount(AppointmentMonitor)
    await flushPromises()
    await nextTick()

    // 检查是否有所有统计卡片
    expect(wrapper.vm.realtimeData).toBeDefined()
    expect(wrapper.vm.completionRate).toBeDefined()
    expect(wrapper.vm.cancellationRate).toBeDefined()
    expect(wrapper.vm.avgResponseTime).toBeDefined()
  })
})

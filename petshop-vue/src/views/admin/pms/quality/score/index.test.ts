import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { nextTick } from 'vue'
import QualityScore from './index.vue'
import * as qualityApi from '@/api/pms/quality-control'

// Mock API
vi.mock('@/api/pms/quality-control', () => ({
  getQualityScores: vi.fn(),
  getQualityTrend: vi.fn(),
  getScoreDistribution: vi.fn(),
  getQualityDetails: vi.fn()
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

// Mock composables
vi.mock('@/composables/usePagination', () => ({
  usePagination: vi.fn(() => ({
    page: 1,
    pageSize: 10,
    total: 0,
    setPage: vi.fn(),
    setPageSize: vi.fn(),
    setTotal: vi.fn()
  }))
}))

describe('QualityScore', () => {
  const mockQualityScores = [
    {
      id: 1,
      serviceName: '宠物洗澡',
      merchantName: '宠物店 A',
      avgRating: 4.8,
      totalReviews: 150,
      fiveStarCount: 120,
      fourStarCount: 20,
      threeStarCount: 5,
      twoStarCount: 3,
      oneStarCount: 2,
      month: '2024-01'
    },
    {
      id: 2,
      serviceName: '宠物美容',
      merchantName: '宠物店 B',
      avgRating: 4.5,
      totalReviews: 100,
      fiveStarCount: 70,
      fourStarCount: 20,
      threeStarCount: 5,
      twoStarCount: 3,
      oneStarCount: 2,
      month: '2024-01'
    },
    {
      id: 3,
      serviceName: '宠物医疗',
      merchantName: '宠物医院 C',
      avgRating: 4.9,
      totalReviews: 200,
      fiveStarCount: 180,
      fourStarCount: 15,
      threeStarCount: 3,
      twoStarCount: 1,
      oneStarCount: 1,
      month: '2024-01'
    }
  ]

  const mockTrendData = {
    labels: ['2024-01', '2024-02', '2024-03', '2024-04'],
    avgScores: [4.5, 4.6, 4.7, 4.8],
    reviewCounts: [500, 550, 600, 650]
  }

  const mockDistributionData = {
    fiveStar: 60,
    fourStar: 25,
    threeStar: 10,
    twoStar: 3,
    oneStar: 2
  }

  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders correctly', () => {
    const wrapper = mount(QualityScore)
    expect(wrapper.exists()).toBe(true)
  })

  it('displays page title', () => {
    const wrapper = mount(QualityScore)
    expect(wrapper.text()).toContain('服务质量评分')
  })

  it('loads quality scores on mount', async () => {
    const getQualityScoresMock = vi.mocked(qualityApi.getQualityScores)
    getQualityScoresMock.mockResolvedValue({
      code: 200,
      data: {
        list: mockQualityScores,
        total: 3
      }
    })

    const wrapper = mount(QualityScore)
    await flushPromises()
    await nextTick()

    expect(getQualityScoresMock).toHaveBeenCalledTimes(1)
  })

  it('displays quality score list', async () => {
    const getQualityScoresMock = vi.mocked(qualityApi.getQualityScores)
    getQualityScoresMock.mockResolvedValue({
      code: 200,
      data: {
        list: mockQualityScores,
        total: 3
      }
    })

    const wrapper = mount(QualityScore)
    await flushPromises()
    await nextTick()

    expect(wrapper.text()).toContain('宠物洗澡')
    expect(wrapper.text()).toContain('4.8')
  })

  it('displays average rating', async () => {
    const getQualityScoresMock = vi.mocked(qualityApi.getQualityScores)
    getQualityScoresMock.mockResolvedValue({
      code: 200,
      data: {
        list: mockQualityScores,
        total: 3
      }
    })

    const wrapper = mount(QualityScore)
    await flushPromises()
    await nextTick()

    // 计算平均评分
    const avgRating = mockQualityScores.reduce((sum, item) => sum + item.avgRating, 0) / mockQualityScores.length
    expect(wrapper.vm.averageRating).toBeCloseTo(avgRating, 1)
  })

  it('displays total reviews', async () => {
    const getQualityScoresMock = vi.mocked(qualityApi.getQualityScores)
    getQualityScoresMock.mockResolvedValue({
      code: 200,
      data: {
        list: mockQualityScores,
        total: 3
      }
    })

    const wrapper = mount(QualityScore)
    await flushPromises()
    await nextTick()

    const totalReviews = mockQualityScores.reduce((sum, item) => sum + item.totalReviews, 0)
    expect(wrapper.vm.totalReviews).toBe(totalReviews)
  })

  it('loads quality trend data', async () => {
    const getQualityTrendMock = vi.mocked(qualityApi.getQualityTrend)
    getQualityTrendMock.mockResolvedValue({
      code: 200,
      data: mockTrendData
    })

    const wrapper = mount(QualityScore)
    await flushPromises()
    await nextTick()

    expect(getQualityTrendMock).toHaveBeenCalledTimes(1)
  })

  it('displays trend chart', async () => {
    const getQualityTrendMock = vi.mocked(qualityApi.getQualityTrend)
    getQualityTrendMock.mockResolvedValue({
      code: 200,
      data: mockTrendData
    })

    const wrapper = mount(QualityScore)
    await flushPromises()
    await nextTick()

    const trendChart = wrapper.vm.trendChartData
    expect(trendChart).toBeDefined()
    expect(trendChart.series).toHaveLength(2)
  })

  it('loads score distribution data', async () => {
    const getScoreDistributionMock = vi.mocked(qualityApi.getScoreDistribution)
    getScoreDistributionMock.mockResolvedValue({
      code: 200,
      data: mockDistributionData
    })

    const wrapper = mount(QualityScore)
    await flushPromises()
    await nextTick()

    expect(getScoreDistributionMock).toHaveBeenCalledTimes(1)
  })

  it('displays distribution pie chart', async () => {
    const getScoreDistributionMock = vi.mocked(qualityApi.getScoreDistribution)
    getScoreDistributionMock.mockResolvedValue({
      code: 200,
      data: mockDistributionData
    })

    const wrapper = mount(QualityScore)
    await flushPromises()
    await nextTick()

    const pieChart = wrapper.vm.distributionPieData
    expect(pieChart).toBeDefined()
  })

  it('filters by service name', async () => {
    const getQualityScoresMock = vi.mocked(qualityApi.getQualityScores)
    getQualityScoresMock.mockResolvedValue({
      code: 200,
      data: {
        list: mockQualityScores,
        total: 3
      }
    })

    const wrapper = mount(QualityScore)
    await flushPromises()
    await nextTick()

    wrapper.vm.searchQuery = '宠物洗澡'
    wrapper.vm.handleSearch()
    await nextTick()

    const filteredList = wrapper.vm.filteredList
    expect(filteredList.length).toBe(1)
  })

  it('filters by rating range', async () => {
    const getQualityScoresMock = vi.mocked(qualityApi.getQualityScores)
    getQualityScoresMock.mockResolvedValue({
      code: 200,
      data: {
        list: mockQualityScores,
        total: 3
      }
    })

    const wrapper = mount(QualityScore)
    await flushPromises()
    await nextTick()

    wrapper.vm.minRating = 4.5
    wrapper.vm.maxRating = 5.0
    await nextTick()

    const filteredList = wrapper.vm.filteredList
    expect(filteredList.length).toBe(3)
  })

  it('searches by keyword', async () => {
    const getQualityScoresMock = vi.mocked(qualityApi.getQualityScores)
    getQualityScoresMock.mockResolvedValue({
      code: 200,
      data: {
        list: mockQualityScores,
        total: 3
      }
    })

    const wrapper = mount(QualityScore)
    await flushPromises()
    await nextTick()

    wrapper.vm.searchQuery = '宠物店 A'
    wrapper.vm.handleSearch()
    await nextTick()

    const filteredList = wrapper.vm.filteredList
    expect(filteredList.length).toBe(1)
  })

  it('handles reset', async () => {
    const wrapper = mount(QualityScore)
    wrapper.vm.searchQuery = 'test'
    wrapper.vm.minRating = 4.0
    wrapper.vm.maxRating = 5.0

    wrapper.vm.handleReset()
    await nextTick()

    expect(wrapper.vm.searchQuery).toBe('')
  })

  it('displays rating stars correctly', async () => {
    const getQualityScoresMock = vi.mocked(qualityApi.getQualityScores)
    getQualityScoresMock.mockResolvedValue({
      code: 200,
      data: {
        list: mockQualityScores,
        total: 3
      }
    })

    const wrapper = mount(QualityScore)
    await flushPromises()
    await nextTick()

    // 检查是否有星级显示
    expect(wrapper.vm.averageRating).toBeGreaterThan(0)
  })

  it('handles empty data state', async () => {
    const getQualityScoresMock = vi.mocked(qualityApi.getQualityScores)
    getQualityScoresMock.mockResolvedValue({
      code: 200,
      data: {
        list: [],
        total: 0
      }
    })

    const wrapper = mount(QualityScore)
    await flushPromises()
    await nextTick()

    const filteredList = wrapper.vm.filteredList
    expect(filteredList.length).toBe(0)
  })

  it('handles API error gracefully', async () => {
    const getQualityScoresMock = vi.mocked(qualityApi.getQualityScores)
    getQualityScoresMock.mockRejectedValue(new Error('API Error'))

    const wrapper = mount(QualityScore)
    await flushPromises()
    await nextTick()

    expect(wrapper.exists()).toBe(true)
  })

  it('displays score statistics', async () => {
    const getQualityScoresMock = vi.mocked(qualityApi.getQualityScores)
    getQualityScoresMock.mockResolvedValue({
      code: 200,
      data: {
        list: mockQualityScores,
        total: 3
      }
    })

    const wrapper = mount(QualityScore)
    await flushPromises()
    await nextTick()

    expect(wrapper.vm.averageRating).toBeDefined()
    expect(wrapper.vm.totalReviews).toBeDefined()
  })

  it('displays quality details', async () => {
    const getQualityDetailsMock = vi.mocked(qualityApi.getQualityDetails)
    getQualityDetailsMock.mockResolvedValue({
      code: 200,
      data: {
        serviceName: '宠物洗澡',
        rating: 4.8,
        reviews: []
      }
    })

    const wrapper = mount(QualityScore)
    await wrapper.vm.handleViewDetail(mockQualityScores[0])
    await flushPromises()

    expect(getQualityDetailsMock).toHaveBeenCalledWith(1)
  })

  it('refreshes data manually', async () => {
    const getQualityScoresMock = vi.mocked(qualityApi.getQualityScores)
    getQualityScoresMock.mockResolvedValue({
      code: 200,
      data: mockQualityScores
    })

    const wrapper = mount(QualityScore)
    await flushPromises()
    
    vi.clearAllMocks()
    
    if (typeof wrapper.vm.loadData === 'function') {
      await wrapper.vm.loadData()
      await flushPromises()
    }

    expect(getQualityScoresMock).toHaveBeenCalledTimes(1)
  })

  it('displays all charts', async () => {
    const wrapper = mount(QualityScore)
    
    expect(wrapper.vm.trendChartData).toBeDefined()
    expect(wrapper.vm.distributionPieData).toBeDefined()
  })

  it('handles rating filter correctly', async () => {
    const getQualityScoresMock = vi.mocked(qualityApi.getQualityScores)
    getQualityScoresMock.mockResolvedValue({
      code: 200,
      data: {
        list: mockQualityScores,
        total: 3
      }
    })

    const wrapper = mount(QualityScore)
    await flushPromises()
    await nextTick()

    wrapper.vm.minRating = 4.8
    wrapper.vm.maxRating = 5.0
    await nextTick()

    const filteredList = wrapper.vm.filteredList
    expect(filteredList.length).toBeGreaterThanOrEqual(1)
  })
})

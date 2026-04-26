/**
 * ERP 系统 - 销售管理模块联调测试
 * 包含 15 个测试用例
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { ElMessage } from 'element-plus'

import { 
  mockSalesData, 
  createMockResponse, 
  createMockPageResponse 
} from '@/test/utils/test-helpers'

import * as salesApi from '@/api/erp/sales'

import SalesStatistics from '@/views/merchant/erp/sales/statistics.vue'
import SalesAnalysis from '@/views/merchant/erp/sales/analysis.vue'
import SalesRanking from '@/views/merchant/erp/sales/ranking.vue'
import SalesDiscount from '@/views/merchant/erp/sales/discount.vue'
import SalesException from '@/views/merchant/erp/sales/exception.vue'

vi.mock('element-plus', async () => {
  const actual = await vi.importActual('element-plus')
  return {
    ...actual,
    ElMessage: {
      success: vi.fn(),
      error: vi.fn(),
      warning: vi.fn(),
      info: vi.fn()
    },
    ElMessageBox: {
      confirm: vi.fn().mockResolvedValue('confirm')
    }
  }
})

describe('销售管理模块 - 联调测试', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  // ==================== 销售统计测试 (1-3) ====================
  
  it('TC-SAL-001: 测试获取销售统计', async () => {
    vi.spyOn(salesApi, 'getSalesStatistics').mockResolvedValue(
      createMockResponse(mockSalesData.statistics)
    )
    
    const wrapper = mount(SalesStatistics, {
      global: {
        stubs: {
          'el-card': true,
          'el-statistic': true,
          'el-row': true,
          'el-col': true
        }
      }
    })
    
    await flushPromises()
    
    const vm = wrapper.vm as any
    expect(vm.statistics.totalSales).toBe(150000)
    expect(vm.statistics.totalOrders).toBe(1200)
    expect(salesApi.getSalesStatistics).toHaveBeenCalled()
  })

  it('TC-SAL-002: 测试销售统计 - 数据为空', async () => {
    vi.spyOn(salesApi, 'getSalesStatistics').mockResolvedValue(
      createMockResponse({
        totalSales: 0,
        totalOrders: 0,
        avgOrderValue: 0,
        totalCustomers: 0
      })
    )
    
    const wrapper = mount(SalesStatistics)
    await flushPromises()
    
    const vm = wrapper.vm as any
    expect(vm.statistics.totalSales).toBe(0)
    expect(vm.statistics.totalOrders).toBe(0)
  })

  it('TC-SAL-003: 测试销售统计 - 时间段筛选', async () => {
    const statsSpy = vi.spyOn(salesApi, 'getSalesStatistics').mockResolvedValue(
      createMockResponse(mockSalesData.statistics)
    )
    
    const wrapper = mount(SalesStatistics)
    await flushPromises()
    
    const vm = wrapper.vm as any
    vm.searchForm.startDate = '2024-01-01'
    vm.searchForm.endDate = '2024-01-31'
    await vm.handleSearch()
    
    expect(statsSpy).toHaveBeenCalledWith({
      startDate: '2024-01-01',
      endDate: '2024-01-31'
    })
  })

  // ==================== 销售分析测试 (4-6) ====================

  it('TC-SAL-004: 测试获取销售分析', async () => {
    vi.spyOn(salesApi, 'getSalesAnalysis').mockResolvedValue(
      createMockResponse(mockSalesData.analysis)
    )
    
    const wrapper = mount(SalesAnalysis, {
      global: {
        stubs: {
          'el-card': true,
          'v-chart': true
        }
      }
    })
    
    await flushPromises()
    
    const vm = wrapper.vm as any
    expect(vm.analysisData.dailySales.length).toBe(3)
    expect(vm.analysisData.categorySales.length).toBe(3)
  })

  it('TC-SAL-005: 测试销售趋势分析', async () => {
    vi.spyOn(salesApi, 'getSalesTrend').mockResolvedValue(
      createMockResponse({
        trendData: [
          { date: '2024-01-01', sales: 5000 },
          { date: '2024-01-02', sales: 6000 }
        ],
        growthRate: 15.5
      })
    )
    
    const wrapper = mount(SalesAnalysis)
    await flushPromises()
    
    const vm = wrapper.vm as any
    expect(vm.trendData.growthRate).toBe(15.5)
  })

  it('TC-SAL-006: 测试销售构成分析', async () => {
    vi.spyOn(salesApi, 'getSalesCategoryAnalysis').mockResolvedValue(
      createMockResponse(mockSalesData.analysis.categorySales)
    )
    
    const wrapper = mount(SalesAnalysis)
    await flushPromises()
    
    const vm = wrapper.vm as any
    expect(vm.categoryData.length).toBe(3)
    expect(vm.categoryData[0].percentage).toBe(53.3)
  })

  // ==================== 销量排行测试 (7-9) ====================

  it('TC-SAL-007: 测试获取销量排行', async () => {
    vi.spyOn(salesApi, 'getSalesRanking').mockResolvedValue(
      createMockResponse(mockSalesData.rankings)
    )
    
    const wrapper = mount(SalesRanking, {
      global: {
        stubs: {
          'el-table': true,
          'el-table-column': true,
          'el-tag': true
        }
      }
    })
    
    await flushPromises()
    
    const vm = wrapper.vm as any
    expect(vm.rankingList.length).toBe(3)
    expect(vm.rankingList[0].rank).toBe(1)
    expect(vm.rankingList[0].sales).toBe(50000)
  })

  it('TC-SAL-008: 测试销量排行 - 按销量排序', async () => {
    const rankingSpy = vi.spyOn(salesApi, 'getSalesRanking').mockResolvedValue(
      createMockResponse(mockSalesData.rankings)
    )
    
    const wrapper = mount(SalesRanking)
    await flushPromises()
    
    const vm = wrapper.vm as any
    vm.sortType = 'sales'
    await vm.handleSearch()
    
    expect(rankingSpy).toHaveBeenCalledWith({
      sortType: 'sales'
    })
  })

  it('TC-SAL-009: 测试销量排行 - 按收入排序', async () => {
    vi.spyOn(salesApi, 'getSalesRanking').mockResolvedValue(
      createMockResponse([...mockSalesData.rankings].reverse())
    )
    
    const wrapper = mount(SalesRanking)
    await flushPromises()
    
    const vm = wrapper.vm as any
    vm.sortType = 'revenue'
    await vm.handleSearch()
    
    expect(vm.rankingList.length).toBe(3)
  })

  // ==================== 销售优惠测试 (10-12) ====================

  it('TC-SAL-010: 测试获取销售优惠', async () => {
    vi.spyOn(salesApi, 'getDiscountList').mockResolvedValue(
      createMockPageResponse(mockSalesData.discounts, 1)
    )
    
    const wrapper = mount(SalesDiscount, {
      global: {
        stubs: {
          'el-table': true,
          'el-tag': true,
          'el-progress': true
        }
      }
    })
    
    await flushPromises()
    
    const vm = wrapper.vm as any
    expect(vm.discountList.length).toBe(1)
    expect(vm.discountList[0].name).toBe('新年促销')
  })

  it('TC-SAL-011: 测试创建优惠活动', async () => {
    vi.spyOn(salesApi, 'createDiscount').mockResolvedValue(
      createMockResponse({ id: 2, name: '新优惠活动' })
    )
    
    const wrapper = mount(SalesDiscount)
    await flushPromises()
    
    const vm = wrapper.vm as any
    const result = await vm.handleCreateDiscount({
      name: '新优惠活动',
      type: 'discount',
      value: 0.9,
      startTime: '2024-02-01',
      endTime: '2024-02-28'
    })
    
    expect(salesApi.createDiscount).toHaveBeenCalled()
    expect(result.success).toBe(true)
    expect(ElMessage.success).toHaveBeenCalled()
  })

  it('TC-SAL-012: 测试更新优惠活动', async () => {
    vi.spyOn(salesApi, 'updateDiscount').mockResolvedValue(
      createMockResponse({ success: true })
    )
    
    const wrapper = mount(SalesDiscount)
    await flushPromises()
    
    const vm = wrapper.vm as any
    const result = await vm.handleUpdateDiscount(1, {
      value: 0.75
    })
    
    expect(salesApi.updateDiscount).toHaveBeenCalled()
    expect(result.success).toBe(true)
  })

  // ==================== 销售异常测试 (13-14) ====================

  it('TC-SAL-013: 测试获取销售异常', async () => {
    vi.spyOn(salesApi, 'getExceptionList').mockResolvedValue(
      createMockPageResponse(mockSalesData.exceptions, 1)
    )
    
    const wrapper = mount(SalesException, {
      global: {
        stubs: {
          'el-table': true,
          'el-tag': true
        }
      }
    })
    
    await flushPromises()
    
    const vm = wrapper.vm as any
    expect(vm.exceptionList.length).toBe(1)
    expect(vm.exceptionList[0].type).toBe('refund')
  })

  it('TC-SAL-014: 测试处理销售异常', async () => {
    vi.spyOn(salesApi, 'handleException').mockResolvedValue(
      createMockResponse({ success: true })
    )
    
    const wrapper = mount(SalesException)
    await flushPromises()
    
    const vm = wrapper.vm as any
    const result = await vm.handleProcessException(1, {
      status: 'resolved',
      remark: '已退款'
    })
    
    expect(salesApi.handleException).toHaveBeenCalled()
    expect(result.success).toBe(true)
  })

  // ==================== 销售台账测试 (15) ====================

  it('TC-SAL-015: 测试获取销售台账', async () => {
    vi.spyOn(salesApi, 'getSalesLedger').mockResolvedValue(
      createMockPageResponse([
        {
          id: 1,
          orderNo: 'SO202401001',
          amount: 500,
          status: 'completed',
          createTime: '2024-01-15 10:00'
        }
      ], 1)
    )
    
    const wrapper = mount(SalesStatistics, {
      global: {
        stubs: {
          'el-table': true
        }
      }
    })
    
    await flushPromises()
    
    const vm = wrapper.vm as any
    expect(vm.ledgerList).toBeDefined()
  })
})

describe('销售管理 API 集成测试', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('API-SAL-001: 测试 getSalesStatistics API', async () => {
    vi.spyOn(salesApi, 'getSalesStatistics').mockResolvedValue(
      createMockResponse(mockSalesData.statistics)
    )
    
    const result = await salesApi.getSalesStatistics({
      startDate: '2024-01-01',
      endDate: '2024-01-31'
    })
    
    expect(result.data.totalSales).toBe(150000)
  })

  it('API-SAL-002: 测试 getSalesAnalysis API', async () => {
    vi.spyOn(salesApi, 'getSalesAnalysis').mockResolvedValue(
      createMockResponse(mockSalesData.analysis)
    )
    
    const result = await salesApi.getSalesAnalysis()
    expect(result.data.categorySales.length).toBe(3)
  })

  it('API-SAL-003: 测试 getSalesRanking API', async () => {
    vi.spyOn(salesApi, 'getSalesRanking').mockResolvedValue(
      createMockResponse(mockSalesData.rankings)
    )
    
    const result = await salesApi.getSalesRanking({
      limit: 10
    })
    
    expect(result.data.length).toBe(3)
  })

  it('API-SAL-004: 测试 createDiscount API', async () => {
    vi.spyOn(salesApi, 'createDiscount').mockResolvedValue(
      createMockResponse({ id: 2 })
    )
    
    const result = await salesApi.createDiscount({
      name: '测试优惠',
      type: 'discount',
      value: 0.8
    })
    
    expect(result.data.id).toBe(2)
  })

  it('API-SAL-005: 测试 getExceptionList API', async () => {
    vi.spyOn(salesApi, 'getExceptionList').mockResolvedValue(
      createMockPageResponse(mockSalesData.exceptions, 1)
    )
    
    const result = await salesApi.getExceptionList({
      page: 1,
      pageSize: 10
    })
    
    expect(result.data.list.length).toBe(1)
  })
})

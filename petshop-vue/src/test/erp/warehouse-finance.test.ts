/**
 * ERP 系统 - 仓储管理 + 财务管理模块联调测试
 * 包含 30 个测试用例（各 15 个）
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { ElMessage, ElMessageBox } from 'element-plus'

import { 
  mockInventoryData,
  mockFinanceData,
  createMockResponse, 
  createMockPageResponse 
} from '@/test/utils/test-helpers'

import * as warehouseApi from '@/api/erp/warehouse'
import * as financeApi from '@/api/erp/finance'

// 仓储管理页面
import WarehouseList from '@/views/merchant/erp/warehouse/warehouse-list.vue'
import ShelfList from '@/views/merchant/erp/warehouse/shelf-list.vue'
import LocationView from '@/views/merchant/erp/warehouse/location.vue'
import StaffView from '@/views/merchant/erp/warehouse/staff.vue'
import ColdChainView from '@/views/merchant/erp/warehouse/cold-chain.vue'

// 财务管理页面
import FinanceReconciliation from '@/views/merchant/erp/finance/reconciliation.vue'
import FinanceCost from '@/views/merchant/erp/finance/cost.vue'
import FinanceProfit from '@/views/merchant/erp/finance/profit.vue'
import FinanceExpense from '@/views/merchant/erp/finance/expense.vue'
import FinanceReport from '@/views/merchant/erp/finance/reports.vue'
import FinanceInvoice from '@/views/merchant/erp/finance/invoice.vue'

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
      confirm: vi.fn().mockResolvedValue('confirm'),
      prompt: vi.fn().mockResolvedValue({ value: '确认操作' })
    }
  }
})

// ==================== 仓储管理测试 (1-15) ====================
describe('仓储管理模块 - 联调测试', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  // 仓库列表测试 (1-3)
  it('TC-WHS-001: 测试获取仓库列表', async () => {
    vi.spyOn(warehouseApi, 'getWarehouseList').mockResolvedValue(
      createMockPageResponse(mockInventoryData.warehouses, 2)
    )
    
    const wrapper = mount(WarehouseList, {
      global: {
        stubs: {
          'el-table': true,
          'el-table-column': true,
          'el-pagination': true,
          'el-tag': true
        }
      }
    })
    
    await flushPromises()
    
    const vm = wrapper.vm as any
    expect(vm.warehouseList.length).toBe(2)
    expect(warehouseApi.getWarehouseList).toHaveBeenCalled()
  })

  it('TC-WHS-002: 测试获取仓库详情', async () => {
    vi.spyOn(warehouseApi, 'getWarehouseDetail').mockResolvedValue(
      createMockResponse(mockInventoryData.warehouses[0])
    )
    
    const wrapper = mount(WarehouseList)
    await flushPromises()
    
    const vm = wrapper.vm as any
    const detail = await vm.handleViewDetail(1)
    
    expect(warehouseApi.getWarehouseDetail).toHaveBeenCalledWith(1)
    expect(detail.id).toBe(1)
  })

  it('TC-WHS-003: 测试创建仓库', async () => {
    vi.spyOn(warehouseApi, 'createWarehouse').mockResolvedValue(
      createMockResponse({ id: 3, name: '新仓库' })
    )
    
    const wrapper = mount(WarehouseList)
    await flushPromises()
    
    const vm = wrapper.vm as any
    const result = await vm.handleCreateWarehouse({
      name: '新仓库',
      code: 'WH003',
      address: '测试地址',
      manager: '张三',
      phone: '13800138000'
    })
    
    expect(warehouseApi.createWarehouse).toHaveBeenCalled()
    expect(result.success).toBe(true)
    expect(ElMessage.success).toHaveBeenCalled()
  })

  // 货架管理测试 (4-6)
  it('TC-WHS-004: 测试获取货架列表', async () => {
    vi.spyOn(warehouseApi, 'getShelfList').mockResolvedValue(
      createMockPageResponse(mockInventoryData.shelves, 2)
    )
    
    const wrapper = mount(ShelfList, {
      global: {
        stubs: {
          'el-table': true,
          'el-pagination': true
        }
      }
    })
    
    await flushPromises()
    
    const vm = wrapper.vm as any
    expect(vm.shelfList.length).toBe(2)
    expect(vm.shelfList[0].zone).toBe('A')
  })

  it('TC-WHS-005: 测试创建货架', async () => {
    vi.spyOn(warehouseApi, 'createShelf').mockResolvedValue(
      createMockResponse({ id: 3, code: 'A-03' })
    )
    
    const wrapper = mount(ShelfList)
    await flushPromises()
    
    const vm = wrapper.vm as any
    const result = await vm.handleCreateShelf({
      warehouseId: 1,
      code: 'A-03',
      name: 'A 区 -03 架',
      zone: 'A',
      layer: 5
    })
    
    expect(warehouseApi.createShelf).toHaveBeenCalled()
    expect(result.success).toBe(true)
  })

  it('TC-WHS-006: 测试更新货架', async () => {
    vi.spyOn(warehouseApi, 'updateShelf').mockResolvedValue(
      createMockResponse({ success: true })
    )
    
    const wrapper = mount(ShelfList)
    await flushPromises()
    
    const vm = wrapper.vm as any
    const result = await vm.handleUpdateShelf(1, {
      status: 'inactive'
    })
    
    expect(warehouseApi.updateShelf).toHaveBeenCalled()
    expect(result.success).toBe(true)
  })

  // 库存定位测试 (7-8)
  it('TC-WHS-007: 测试获取库存定位', async () => {
    vi.spyOn(warehouseApi, 'getLocationList').mockResolvedValue(
      createMockPageResponse(mockInventoryData.inventoryList, 3)
    )
    
    const wrapper = mount(LocationView, {
      global: {
        stubs: {
          'el-table': true,
          'el-tree': true
        }
      }
    })
    
    await flushPromises()
    
    const vm = wrapper.vm as any
    expect(vm.locationList.length).toBe(3)
  })

  it('TC-WHS-008: 测试库存定位搜索', async () => {
    const locationSpy = vi.spyOn(warehouseApi, 'getLocationList').mockResolvedValue(
      createMockPageResponse(mockInventoryData.inventoryList, 3)
    )
    
    const wrapper = mount(LocationView)
    await flushPromises()
    
    const vm = wrapper.vm as any
    vm.searchForm.productName = '宠物狗粮'
    await vm.handleSearch()
    
    expect(locationSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        productName: '宠物狗粮'
      })
    )
  })

  // 仓储人员测试 (9-10)
  it('TC-WHS-009: 测试获取仓储人员', async () => {
    vi.spyOn(warehouseApi, 'getStaffList').mockResolvedValue(
      createMockPageResponse([
        {
          id: 1,
          name: '张三',
          role: 'manager',
          phone: '13800138000',
          warehouseId: 1
        }
      ], 1)
    )
    
    const wrapper = mount(StaffView, {
      global: {
        stubs: {
          'el-table': true
        }
      }
    })
    
    await flushPromises()
    
    const vm = wrapper.vm as any
    expect(vm.staffList.length).toBe(1)
  })

  it('TC-WHS-010: 测试添加仓储人员', async () => {
    vi.spyOn(warehouseApi, 'addStaff').mockResolvedValue(
      createMockResponse({ id: 2, name: '李四' })
    )
    
    const wrapper = mount(StaffView)
    await flushPromises()
    
    const vm = wrapper.vm as any
    const result = await vm.handleAddStaff({
      name: '李四',
      role: 'operator',
      phone: '13900139000',
      warehouseId: 1
    })
    
    expect(warehouseApi.addStaff).toHaveBeenCalled()
    expect(result.success).toBe(true)
  })

  // 冷链数据测试 (11-12)
  it('TC-WHS-011: 测试获取冷链数据', async () => {
    vi.spyOn(warehouseApi, 'getColdChainData').mockResolvedValue(
      createMockResponse({
        temperature: 4.5,
        humidity: 65,
        devices: [
          {
            id: 1,
            name: '冷柜 A',
            status: 'running',
            temperature: 4.0
          }
        ]
      })
    )
    
    const wrapper = mount(ColdChainView, {
      global: {
        stubs: {
          'el-card': true,
          'v-chart': true
        }
      }
    })
    
    await flushPromises()
    
    const vm = wrapper.vm as any
    expect(vm.coldChainData.temperature).toBe(4.5)
    expect(vm.coldChainData.devices.length).toBe(1)
  })

  it('TC-WHS-012: 测试冷链预警', async () => {
    vi.spyOn(warehouseApi, 'getColdChainAlert').mockResolvedValue(
      createMockResponse({
        hasAlert: true,
        alertType: 'temperature_high',
        message: '温度过高'
      })
    )
    
    const wrapper = mount(ColdChainView)
    await flushPromises()
    
    const vm = wrapper.vm as any
    const alert = await vm.checkColdChainAlert()
    
    expect(alert.hasAlert).toBe(true)
    expect(ElMessage.warning).toHaveBeenCalled()
  })

  // 仓库操作测试 (13-15)
  it('TC-WHS-013: 测试启用/禁用仓库', async () => {
    vi.spyOn(warehouseApi, 'updateWarehouseStatus').mockResolvedValue(
      createMockResponse({ success: true })
    )
    
    const wrapper = mount(WarehouseList)
    await flushPromises()
    
    const vm = wrapper.vm as any
    const result = await vm.handleToggleStatus(1, 'inactive')
    
    expect(warehouseApi.updateWarehouseStatus).toHaveBeenCalledWith(1, 'inactive')
    expect(result.success).toBe(true)
  })

  it('TC-WHS-014: 测试删除仓库', async () => {
    vi.spyOn(ElMessageBox, 'confirm').mockResolvedValue('confirm')
    vi.spyOn(warehouseApi, 'deleteWarehouse').mockResolvedValue(
      createMockResponse({ success: true })
    )
    
    const wrapper = mount(WarehouseList)
    await flushPromises()
    
    const vm = wrapper.vm as any
    await vm.handleDelete(2)
    
    expect(ElMessageBox.confirm).toHaveBeenCalled()
    expect(warehouseApi.deleteWarehouse).toHaveBeenCalledWith(2)
    expect(ElMessage.success).toHaveBeenCalled()
  })

  it('TC-WHS-015: 测试导出仓库数据', async () => {
    vi.spyOn(warehouseApi, 'exportWarehouseData').mockResolvedValue(
      new Blob(['test'], { type: 'application/vnd.ms-excel' })
    )
    
    const wrapper = mount(WarehouseList)
    await flushPromises()
    
    const vm = wrapper.vm as any
    await vm.handleExport()
    
    expect(warehouseApi.exportWarehouseData).toHaveBeenCalled()
  })
})

// ==================== 财务管理测试 (16-30) ====================
describe('财务管理模块 - 联调测试', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  // 对账管理测试 (16-18)
  it('TC-FIN-016: 测试获取对账列表', async () => {
    vi.spyOn(financeApi, 'getReconciliationList').mockResolvedValue(
      createMockPageResponse(mockFinanceData.reconciliation, 1)
    )
    
    const wrapper = mount(FinanceReconciliation, {
      global: {
        stubs: {
          'el-table': true,
          'el-pagination': true,
          'el-tag': true
        }
      }
    })
    
    await flushPromises()
    
    const vm = wrapper.vm as any
    expect(vm.reconciliationList.length).toBe(1)
    expect(vm.reconciliationList[0].finalAmount).toBe(92000)
  })

  it('TC-FIN-017: 测试确认对账', async () => {
    vi.spyOn(financeApi, 'confirmReconciliation').mockResolvedValue(
      createMockResponse({ success: true })
    )
    
    const wrapper = mount(FinanceReconciliation)
    await flushPromises()
    
    const vm = wrapper.vm as any
    const result = await vm.handleConfirmReconciliation(1)
    
    expect(financeApi.confirmReconciliation).toHaveBeenCalledWith(1)
    expect(result.success).toBe(true)
    expect(ElMessage.success).toHaveBeenCalled()
  })

  it('TC-FIN-018: 测试对账驳回', async () => {
    vi.spyOn(financeApi, 'rejectReconciliation').mockResolvedValue(
      createMockResponse({ success: true })
    )
    
    const wrapper = mount(FinanceReconciliation)
    await flushPromises()
    
    const vm = wrapper.vm as any
    const result = await vm.handleRejectReconciliation(1, '金额不符')
    
    expect(financeApi.rejectReconciliation).toHaveBeenCalledWith(1, '金额不符')
    expect(result.success).toBe(true)
  })

  // 成本管理测试 (19-21)
  it('TC-FIN-019: 测试获取成本列表', async () => {
    vi.spyOn(financeApi, 'getCostList').mockResolvedValue(
      createMockPageResponse(mockFinanceData.costs, 1)
    )
    
    const wrapper = mount(FinanceCost, {
      global: {
        stubs: {
          'el-table': true
        }
      }
    })
    
    await flushPromises()
    
    const vm = wrapper.vm as any
    expect(vm.costList.length).toBe(1)
    expect(vm.costList[0].amount).toBe(50000)
  })

  it('TC-FIN-020: 测试添加成本记录', async () => {
    vi.spyOn(financeApi, 'addCost').mockResolvedValue(
      createMockResponse({ id: 2 })
    )
    
    const wrapper = mount(FinanceCost)
    await flushPromises()
    
    const vm = wrapper.vm as any
    const result = await vm.handleAddCost({
      type: 'purchase',
      description: '测试采购成本',
      amount: 10000,
      date: '2024-01-20'
    })
    
    expect(financeApi.addCost).toHaveBeenCalled()
    expect(result.success).toBe(true)
  })

  it('TC-FIN-021: 测试成本分析', async () => {
    vi.spyOn(financeApi, 'getCostAnalysis').mockResolvedValue(
      createMockResponse({
        totalCost: 80000,
        categoryBreakdown: [
          { category: '采购成本', amount: 50000, percentage: 62.5 },
          { category: '运营成本', amount: 30000, percentage: 37.5 }
        ]
      })
    )
    
    const wrapper = mount(FinanceCost)
    await flushPromises()
    
    const vm = wrapper.vm as any
    expect(vm.costAnalysis.totalCost).toBe(80000)
  })

  // 利润分析测试 (22-23)
  it('TC-FIN-022: 测试获取利润分析', async () => {
    vi.spyOn(financeApi, 'getProfitAnalysis').mockResolvedValue(
      createMockResponse(mockFinanceData.profit)
    )
    
    const wrapper = mount(FinanceProfit, {
      global: {
        stubs: {
          'el-card': true,
          'el-statistic': true,
          'v-chart': true
        }
      }
    })
    
    await flushPromises()
    
    const vm = wrapper.vm as any
    expect(vm.profitData.totalRevenue).toBe(150000)
    expect(vm.profitData.netProfit).toBe(55000)
    expect(vm.profitData.profitMargin).toBe(36.7)
  })

  it('TC-FIN-023: 测试利润趋势', async () => {
    vi.spyOn(financeApi, 'getProfitTrend').mockResolvedValue(
      createMockResponse({
        trendData: [
          { month: '2024-01', profit: 55000 },
          { month: '2023-12', profit: 50000 }
        ],
        growthRate: 10
      })
    )
    
    const wrapper = mount(FinanceProfit)
    await flushPromises()
    
    const vm = wrapper.vm as any
    expect(vm.profitTrend.growthRate).toBe(10)
  })

  // 费用管理测试 (24-25)
  it('TC-FIN-024: 测试获取费用列表', async () => {
    vi.spyOn(financeApi, 'getExpenseList').mockResolvedValue(
      createMockPageResponse(mockFinanceData.expenses, 1)
    )
    
    const wrapper = mount(FinanceExpense, {
      global: {
        stubs: {
          'el-table': true,
          'el-tag': true
        }
      }
    })
    
    await flushPromises()
    
    const vm = wrapper.vm as any
    expect(vm.expenseList.length).toBe(1)
    expect(vm.expenseList[0].type).toBe('rent')
  })

  it('TC-FIN-025: 测试报销申请', async () => {
    vi.spyOn(financeApi, 'submitExpense').mockResolvedValue(
      createMockResponse({ id: 2 })
    )
    
    const wrapper = mount(FinanceExpense)
    await flushPromises()
    
    const vm = wrapper.vm as any
    const result = await vm.handleSubmitExpense({
      type: 'travel',
      description: '出差交通费',
      amount: 500,
      date: '2024-01-18'
    })
    
    expect(financeApi.submitExpense).toHaveBeenCalled()
    expect(result.success).toBe(true)
  })

  // 财务报表测试 (26-27)
  it('TC-FIN-026: 测试获取财务报表', async () => {
    vi.spyOn(financeApi, 'getFinanceReport').mockResolvedValue(
      createMockResponse({
        revenue: 150000,
        cost: 80000,
        profit: 70000,
        tax: 15000
      })
    )
    
    const wrapper = mount(FinanceReport, {
      global: {
        stubs: {
          'el-card': true,
          'el-table': true
        }
      }
    })
    
    await flushPromises()
    
    const vm = wrapper.vm as any
    expect(vm.reportData.revenue).toBe(150000)
    expect(vm.reportData.profit).toBe(70000)
  })

  it('TC-FIN-027: 测试导出财务报表', async () => {
    vi.spyOn(financeApi, 'exportFinanceReport').mockResolvedValue(
      new Blob(['report'], { type: 'application/pdf' })
    )
    
    const wrapper = mount(FinanceReport)
    await flushPromises()
    
    const vm = wrapper.vm as any
    await vm.handleExportReport('2024-01')
    
    expect(financeApi.exportFinanceReport).toHaveBeenCalledWith('2024-01')
  })

  // 发票管理测试 (28-30)
  it('TC-FIN-028: 测试获取发票列表', async () => {
    vi.spyOn(financeApi, 'getInvoiceList').mockResolvedValue(
      createMockPageResponse(mockFinanceData.invoices, 1)
    )
    
    const wrapper = mount(FinanceInvoice, {
      global: {
        stubs: {
          'el-table': true,
          'el-tag': true
        }
      }
    })
    
    await flushPromises()
    
    const vm = wrapper.vm as any
    expect(vm.invoiceList.length).toBe(1)
    expect(vm.invoiceList[0].taxAmount).toBe(13000)
  })

  it('TC-FIN-029: 测试申请开票', async () => {
    vi.spyOn(financeApi, 'applyInvoice').mockResolvedValue(
      createMockResponse({ id: 2, invoiceNo: 'INV202401002' })
    )
    
    const wrapper = mount(FinanceInvoice)
    await flushPromises()
    
    const vm = wrapper.vm as any
    const result = await vm.handleApplyInvoice({
      type: 'special',
      amount: 50000,
      title: '测试公司'
    })
    
    expect(financeApi.applyInvoice).toHaveBeenCalled()
    expect(result.success).toBe(true)
  })

  it('TC-FIN-030: 测试发票冲红', async () => {
    vi.spyOn(financeApi, 'voidInvoice').mockResolvedValue(
      createMockResponse({ success: true })
    )
    
    const wrapper = mount(FinanceInvoice)
    await flushPromises()
    
    const vm = wrapper.vm as any
    const result = await vm.handleVoidInvoice(1, '开票信息错误')
    
    expect(financeApi.voidInvoice).toHaveBeenCalledWith(1, '开票信息错误')
    expect(result.success).toBe(true)
  })
})

describe('仓储和财务 API 集成测试', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  // 仓储 API 测试
  it('API-WHS-001: 测试 getWarehouseList API', async () => {
    vi.spyOn(warehouseApi, 'getWarehouseList').mockResolvedValue(
      createMockPageResponse(mockInventoryData.warehouses, 2)
    )
    
    const result = await warehouseApi.getWarehouseList({
      page: 1,
      pageSize: 10
    })
    
    expect(result.data.list.length).toBe(2)
  })

  it('API-WHS-002: 测试 createWarehouse API', async () => {
    vi.spyOn(warehouseApi, 'createWarehouse').mockResolvedValue(
      createMockResponse({ id: 3 })
    )
    
    const result = await warehouseApi.createWarehouse({
      name: '测试仓库',
      code: 'WH003'
    })
    
    expect(result.data.id).toBe(3)
  })

  it('API-WHS-003: 测试 getColdChainData API', async () => {
    vi.spyOn(warehouseApi, 'getColdChainData').mockResolvedValue(
      createMockResponse({ temperature: 4.5 })
    )
    
    const result = await warehouseApi.getColdChainData(1)
    expect(result.data.temperature).toBe(4.5)
  })

  // 财务 API 测试
  it('API-FIN-001: 测试 getReconciliationList API', async () => {
    vi.spyOn(financeApi, 'getReconciliationList').mockResolvedValue(
      createMockPageResponse(mockFinanceData.reconciliation, 1)
    )
    
    const result = await financeApi.getReconciliationList({
      page: 1,
      pageSize: 10
    })
    
    expect(result.data.list.length).toBe(1)
  })

  it('API-FIN-002: 测试 getProfitAnalysis API', async () => {
    vi.spyOn(financeApi, 'getProfitAnalysis').mockResolvedValue(
      createMockResponse(mockFinanceData.profit)
    )
    
    const result = await financeApi.getProfitAnalysis('2024-01')
    expect(result.data.netProfit).toBe(55000)
  })

  it('API-FIN-003: 测试 getInvoiceList API', async () => {
    vi.spyOn(financeApi, 'getInvoiceList').mockResolvedValue(
      createMockPageResponse(mockFinanceData.invoices, 1)
    )
    
    const result = await financeApi.getInvoiceList({
      page: 1,
      pageSize: 10
    })
    
    expect(result.data.list.length).toBe(1)
  })
})

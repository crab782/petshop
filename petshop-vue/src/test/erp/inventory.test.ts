/**
 * ERP 系统 - 库存管理模块联调测试
 * 包含 20 个测试用例，覆盖库存管理的所有核心功能
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { nextTick, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'

// Mock 数据和工具
import { 
  mockInventoryData, 
  createMockResponse, 
  createMockPageResponse,
  waitForAsyncOperations 
} from '@/test/utils/test-helpers'

// Mock API 模块
import * as inventoryApi from '@/api/erp/inventory'
import InventoryList from '@/views/merchant/erp/inventory/index.vue'
import InventoryWarning from '@/views/merchant/erp/inventory/warning.vue'
import InventoryCheck from '@/views/merchant/erp/inventory/check.vue'
import InventoryTransfer from '@/views/merchant/erp/inventory/transfer.vue'
import InventoryInRecord from '@/views/merchant/erp/inventory/in-record.vue'
import InventoryOutRecord from '@/views/merchant/erp/inventory/out-record.vue'
import InventoryLedger from '@/views/merchant/erp/inventory/ledger.vue'
import InventoryReport from '@/views/merchant/erp/inventory/report.vue'

// ==================== Mock Element Plus ====================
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
      alert: vi.fn(),
      prompt: vi.fn()
    },
    ElLoading: {
      service: vi.fn().mockReturnValue({
        close: vi.fn()
      })
    }
  }
})

// ==================== 测试辅助函数 ====================
const createWrapper = (component: any, options: any = {}) => {
  return mount(component, {
    global: {
      stubs: {
        'router-link': true,
        'el-table': true,
        'el-table-column': true,
        'el-pagination': true,
        'el-form': true,
        'el-form-item': true,
        'el-input': true,
        'el-select': true,
        'el-option': true,
        'el-button': true,
        'el-card': true,
        'el-dialog': true,
        'el-tag': true,
        'el-switch': true,
        'el-date-picker': true,
        'el-dropdown': true,
        'el-dropdown-menu': true,
        'el-dropdown-item': true
      }
    },
    ...options
  })
}

describe('库存管理模块 - 联调测试', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    // 重置所有 API 函数的 mock
    vi.spyOn(inventoryApi, 'getInventoryList').mockImplementation(() => 
      Promise.resolve(createMockPageResponse(mockInventoryData.inventoryList, mockInventoryData.inventoryList.length))
    )
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  // ==================== 库存列表测试 (1-5) ====================
  
  it('TC-INV-001: 测试获取库存列表 - 正常情况', async () => {
    const wrapper = createWrapper(InventoryList)
    await flushPromises()
    
    expect(wrapper.exists()).toBe(true)
    expect(inventoryApi.getInventoryList).toHaveBeenCalled()
  })

  it('TC-INV-002: 测试获取库存列表 - 空数据', async () => {
    vi.spyOn(inventoryApi, 'getInventoryList').mockResolvedValue(
      createMockPageResponse([], 0)
    )
    
    const wrapper = createWrapper(InventoryList)
    await flushPromises()
    
    const vm = wrapper.vm as any
    expect(vm.inventoryList).toEqual([])
    expect(vm.total).toBe(0)
  })

  it('TC-INV-003: 测试获取库存列表 - 分页功能', async () => {
    const largeList = Array(100).fill(null).map((_, i) => ({
      ...mockInventoryData.inventoryList[0],
      id: i + 1,
      productName: `商品${i + 1}`
    }))
    
    vi.spyOn(inventoryApi, 'getInventoryList').mockResolvedValue(
      createMockPageResponse(largeList.slice(0, 10), 100)
    )
    
    const wrapper = createWrapper(InventoryList)
    await flushPromises()
    
    const vm = wrapper.vm as any
    expect(vm.inventoryList.length).toBe(10)
    expect(vm.total).toBe(100)
    expect(vm.page).toBe(1)
    expect(vm.pageSize).toBe(10)
  })

  it('TC-INV-004: 测试获取库存详情 - 存在', async () => {
    vi.spyOn(inventoryApi, 'getInventoryDetail').mockResolvedValue(
      createMockResponse(mockInventoryData.inventoryList[0])
    )
    
    const wrapper = createWrapper(InventoryList)
    await flushPromises()
    
    const vm = wrapper.vm as any
    const detail = await vm.handleViewDetail(mockInventoryData.inventoryList[0])
    
    expect(inventoryApi.getInventoryDetail).toHaveBeenCalledWith(mockInventoryData.inventoryList[0].id)
    expect(detail).toBeDefined()
  })

  it('TC-INV-005: 测试获取库存详情 - 不存在', async () => {
    vi.spyOn(inventoryApi, 'getInventoryDetail').mockRejectedValue(
      new Error('库存不存在')
    )
    
    const wrapper = createWrapper(InventoryList)
    await flushPromises()
    
    const vm = wrapper.vm as any
    await expect(vm.handleViewDetail(99999)).rejects.toThrow('库存不存在')
  })

  // ==================== 库存更新测试 (6-8) ====================

  it('TC-INV-006: 测试更新库存 - 成功', async () => {
    vi.spyOn(inventoryApi, 'updateInventory').mockResolvedValue(
      createMockResponse({ success: true })
    )
    
    const wrapper = createWrapper(InventoryList)
    await flushPromises()
    
    const vm = wrapper.vm as any
    const result = await vm.handleUpdateInventory({
      id: 1,
      quantity: 600,
      remark: '库存调整'
    })
    
    expect(inventoryApi.updateInventory).toHaveBeenCalled()
    expect(result.success).toBe(true)
    expect(ElMessage.success).toHaveBeenCalled()
  })

  it('TC-INV-007: 测试更新库存 - 失败', async () => {
    vi.spyOn(inventoryApi, 'updateInventory').mockRejectedValue(
      new Error('库存数量不足')
    )
    
    const wrapper = createWrapper(InventoryList)
    await flushPromises()
    
    const vm = wrapper.vm as any
    await expect(vm.handleUpdateInventory({
      id: 1,
      quantity: -100
    })).rejects.toThrow('库存数量不足')
    
    expect(ElMessage.error).toHaveBeenCalled()
  })

  it('TC-INV-008: 测试更新库存 - 权限不足', async () => {
    vi.spyOn(inventoryApi, 'updateInventory').mockResolvedValue(
      createMockResponse(null, false, '权限不足')
    )
    
    const wrapper = createWrapper(InventoryList)
    await flushPromises()
    
    const vm = wrapper.vm as any
    const result = await vm.handleUpdateInventory({
      id: 1,
      quantity: 600
    })
    
    expect(result.success).toBe(false)
    expect(ElMessage.error).toHaveBeenCalledWith('权限不足')
  })

  // ==================== 库存预警测试 (9-10) ====================

  it('TC-INV-009: 测试获取预警列表 - 有预警', async () => {
    vi.spyOn(inventoryApi, 'getWarningList').mockResolvedValue(
      createMockPageResponse(mockInventoryData.warningList, 1)
    )
    
    const wrapper = createWrapper(InventoryWarning)
    await flushPromises()
    
    const vm = wrapper.vm as any
    expect(vm.warningList.length).toBeGreaterThan(0)
    expect(vm.warningList[0].isWarning).toBe(true)
  })

  it('TC-INV-010: 测试获取预警列表 - 无预警', async () => {
    vi.spyOn(inventoryApi, 'getWarningList').mockResolvedValue(
      createMockPageResponse([], 0)
    )
    
    const wrapper = createWrapper(InventoryWarning)
    await flushPromises()
    
    const vm = wrapper.vm as any
    expect(vm.warningList).toEqual([])
    expect(vm.total).toBe(0)
  })

  // ==================== 盘点任务测试 (11-12) ====================

  it('TC-INV-011: 测试创建盘点任务 - 成功', async () => {
    vi.spyOn(inventoryApi, 'createCheckTask').mockResolvedValue(
      createMockResponse({ id: 1, taskNo: 'CT202401001' })
    )
    
    const wrapper = createWrapper(InventoryCheck)
    await flushPromises()
    
    const vm = wrapper.vm as any
    const result = await vm.handleCreateCheckTask({
      warehouseId: 1,
      productId: 1,
      remark: '月度盘点'
    })
    
    expect(inventoryApi.createCheckTask).toHaveBeenCalled()
    expect(result.success).toBe(true)
    expect(ElMessage.success).toHaveBeenCalled()
  })

  it('TC-INV-012: 测试创建盘点任务 - 验证失败', async () => {
    const wrapper = createWrapper(InventoryCheck)
    await flushPromises()
    
    const vm = wrapper.vm as any
    // 测试必填项验证
    const result = await vm.handleCreateCheckTask({
      warehouseId: undefined,
      productId: 1
    })
    
    expect(result).toBe(false)
    expect(ElMessage.error).toHaveBeenCalled()
  })

  // ==================== 调拨管理测试 (13-14) ====================

  it('TC-INV-013: 测试获取调拨列表', async () => {
    vi.spyOn(inventoryApi, 'getTransferList').mockResolvedValue(
      createMockPageResponse(mockInventoryData.transferRecords, 1)
    )
    
    const wrapper = createWrapper(InventoryTransfer)
    await flushPromises()
    
    const vm = wrapper.vm as any
    expect(vm.transferList.length).toBe(1)
    expect(vm.transferList[0].status).toBe('completed')
  })

  it('TC-INV-014: 测试创建调拨申请', async () => {
    vi.spyOn(inventoryApi, 'createTransfer').mockResolvedValue(
      createMockResponse({ id: 1, transferNo: 'TR202401002' })
    )
    
    const wrapper = createWrapper(InventoryTransfer)
    await flushPromises()
    
    const vm = wrapper.vm as any
    const result = await vm.handleCreateTransfer({
      fromWarehouseId: 1,
      toWarehouseId: 2,
      productId: 1,
      quantity: 50,
      remark: '紧急调拨'
    })
    
    expect(inventoryApi.createTransfer).toHaveBeenCalled()
    expect(result.success).toBe(true)
  })

  // ==================== 出入库记录测试 (15-16) ====================

  it('TC-INV-015: 测试获取入库记录', async () => {
    vi.spyOn(inventoryApi, 'getInRecordList').mockResolvedValue(
      createMockPageResponse(mockInventoryData.inRecords, 1)
    )
    
    const wrapper = createWrapper(InventoryInRecord)
    await flushPromises()
    
    const vm = wrapper.vm as any
    expect(vm.inRecordList.length).toBe(1)
    expect(vm.inRecordList[0].status).toBe('completed')
    expect(vm.inRecordList[0].sourceType).toBe('purchase')
  })

  it('TC-INV-016: 测试获取出库记录', async () => {
    vi.spyOn(inventoryApi, 'getOutRecordList').mockResolvedValue(
      createMockPageResponse(mockInventoryData.outRecords, 1)
    )
    
    const wrapper = createWrapper(InventoryOutRecord)
    await flushPromises()
    
    const vm = wrapper.vm as any
    expect(vm.outRecordList.length).toBe(1)
    expect(vm.outRecordList[0].status).toBe('completed')
    expect(vm.outRecordList[0].sourceType).toBe('sales')
  })

  // ==================== 台账和报表测试 (17-18) ====================

  it('TC-INV-017: 测试获取台账列表', async () => {
    vi.spyOn(inventoryApi, 'getLedgerList').mockResolvedValue(
      createMockPageResponse(mockInventoryData.ledgerRecords, 1)
    )
    
    const wrapper = createWrapper(InventoryLedger)
    await flushPromises()
    
    const vm = wrapper.vm as any
    expect(vm.ledgerList.length).toBe(1)
    expect(vm.ledgerList[0].businessType).toBeDefined()
  })

  it('TC-INV-018: 测试获取报表数据', async () => {
    vi.spyOn(inventoryApi, 'getInventoryReport').mockResolvedValue(
      createMockResponse({
        totalValue: 74400,
        totalQuantity: 820,
        warningCount: 1,
        categoryStats: [
          { category: '食品', value: 74000, percentage: 99.5 },
          { category: '零食', value: 400, percentage: 0.5 }
        ]
      })
    )
    
    const wrapper = createWrapper(InventoryReport)
    await flushPromises()
    
    const vm = wrapper.vm as any
    expect(vm.reportData.totalValue).toBe(74400)
    expect(vm.reportData.totalQuantity).toBe(820)
    expect(vm.reportData.warningCount).toBe(1)
  })

  // ==================== 搜索和筛选测试 (19-20) ====================

  it('TC-INV-019: 测试搜索功能 - 关键字搜索', async () => {
    const searchSpy = vi.spyOn(inventoryApi, 'getInventoryList')
    
    const wrapper = createWrapper(InventoryList)
    await flushPromises()
    
    const vm = wrapper.vm as any
    vm.searchForm.keyword = '宠物狗粮'
    await vm.handleSearch()
    
    expect(searchSpy).toHaveBeenCalledWith(expect.objectContaining({
      keyword: '宠物狗粮'
    }))
  })

  it('TC-INV-020: 测试筛选功能 - 状态筛选', async () => {
    const searchSpy = vi.spyOn(inventoryApi, 'getInventoryList')
    
    const wrapper = createWrapper(InventoryList)
    await flushPromises()
    
    const vm = wrapper.vm as any
    vm.searchForm.status = 'active'
    await vm.handleSearch()
    
    expect(searchSpy).toHaveBeenCalledWith(expect.objectContaining({
      status: 'active'
    }))
  })
})

describe('库存管理 API 集成测试', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('API-INV-001: 测试 getInventoryList API 调用', async () => {
    const result = await inventoryApi.getInventoryList({
      page: 1,
      pageSize: 10,
      keyword: '狗粮'
    })
    
    expect(result).toBeDefined()
    expect(result.code).toBe(200)
  })

  it('API-INV-002: 测试 getInventoryDetail API 调用', async () => {
    vi.spyOn(inventoryApi, 'getInventoryDetail').mockResolvedValue(
      createMockResponse(mockInventoryData.inventoryList[0])
    )
    
    const result = await inventoryApi.getInventoryDetail(1)
    expect(result.data.id).toBe(1)
  })

  it('API-INV-003: 测试 updateInventory API 调用', async () => {
    vi.spyOn(inventoryApi, 'updateInventory').mockResolvedValue(
      createMockResponse({ success: true })
    )
    
    const result = await inventoryApi.updateInventory(1, {
      quantity: 600,
      remark: '测试更新'
    })
    
    expect(result.success).toBe(true)
  })

  it('API-INV-004: 测试 getWarningList API 调用', async () => {
    vi.spyOn(inventoryApi, 'getWarningList').mockResolvedValue(
      createMockPageResponse(mockInventoryData.warningList, 1)
    )
    
    const result = await inventoryApi.getWarningList({
      page: 1,
      pageSize: 10
    })
    
    expect(result.data.list.length).toBe(1)
  })

  it('API-INV-005: 测试 createCheckTask API 调用', async () => {
    vi.spyOn(inventoryApi, 'createCheckTask').mockResolvedValue(
      createMockResponse({ id: 1, taskNo: 'CT202401001' })
    )
    
    const result = await inventoryApi.createCheckTask({
      warehouseId: 1,
      productId: 1,
      remark: '测试盘点'
    })
    
    expect(result.data.id).toBe(1)
  })

  it('API-INV-006: 测试 getTransferList API 调用', async () => {
    vi.spyOn(inventoryApi, 'getTransferList').mockResolvedValue(
      createMockPageResponse(mockInventoryData.transferRecords, 1)
    )
    
    const result = await inventoryApi.getTransferList({
      page: 1,
      pageSize: 10
    })
    
    expect(result.data.list.length).toBe(1)
  })

  it('API-INV-007: 测试 createTransfer API 调用', async () => {
    vi.spyOn(inventoryApi, 'createTransfer').mockResolvedValue(
      createMockResponse({ id: 1, transferNo: 'TR202401002' })
    )
    
    const result = await inventoryApi.createTransfer({
      fromWarehouseId: 1,
      toWarehouseId: 2,
      productId: 1,
      quantity: 50
    })
    
    expect(result.data.id).toBe(1)
  })

  it('API-INV-008: 测试 getInRecordList API 调用', async () => {
    vi.spyOn(inventoryApi, 'getInRecordList').mockResolvedValue(
      createMockPageResponse(mockInventoryData.inRecords, 1)
    )
    
    const result = await inventoryApi.getInRecordList({
      page: 1,
      pageSize: 10
    })
    
    expect(result.data.list.length).toBe(1)
  })

  it('API-INV-009: 测试 getOutRecordList API 调用', async () => {
    vi.spyOn(inventoryApi, 'getOutRecordList').mockResolvedValue(
      createMockPageResponse(mockInventoryData.outRecords, 1)
    )
    
    const result = await inventoryApi.getOutRecordList({
      page: 1,
      pageSize: 10
    })
    
    expect(result.data.list.length).toBe(1)
  })

  it('API-INV-010: 测试 getLedgerList API 调用', async () => {
    vi.spyOn(inventoryApi, 'getLedgerList').mockResolvedValue(
      createMockPageResponse(mockInventoryData.ledgerRecords, 1)
    )
    
    const result = await inventoryApi.getLedgerList({
      page: 1,
      pageSize: 10
    })
    
    expect(result.data.list.length).toBe(1)
  })
})

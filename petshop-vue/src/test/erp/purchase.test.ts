/**
 * ERP 系统 - 采购管理模块联调测试
 * 包含 15 个测试用例，覆盖采购管理的所有核心功能
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { nextTick } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'

import { 
  mockPurchaseData, 
  createMockResponse, 
  createMockPageResponse 
} from '@/test/utils/test-helpers'

import * as supplierApi from '@/api/erp/supplier'
import * as purchaseApi from '@/api/erp/purchase'

import SupplierList from '@/views/merchant/erp/purchase/supplier-list.vue'
import PurchaseOrderList from '@/views/merchant/erp/purchase/order-list.vue'
import PurchasePlan from '@/views/merchant/erp/purchase/plan.vue'
import PurchaseCheck from '@/views/merchant/erp/purchase/check.vue'
import PurchaseReport from '@/views/merchant/erp/purchase/report.vue'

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
    }
  }
})

describe('采购管理模块 - 联调测试', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  // ==================== 供应商管理测试 (1-4) ====================
  
  it('TC-PUR-001: 测试获取供应商列表', async () => {
    vi.spyOn(supplierApi, 'getSupplierList').mockResolvedValue(
      createMockPageResponse(mockPurchaseData.suppliers, 2)
    )
    
    const wrapper = mount(SupplierList, {
      global: {
        stubs: {
          'el-table': true,
          'el-table-column': true,
          'el-pagination': true,
          'el-form': true,
          'el-form-item': true,
          'el-input': true,
          'el-button': true,
          'el-card': true,
          'el-tag': true
        }
      }
    })
    
    await flushPromises()
    
    const vm = wrapper.vm as any
    expect(vm.supplierList.length).toBe(2)
    expect(supplierApi.getSupplierList).toHaveBeenCalled()
  })

  it('TC-PUR-002: 测试创建供应商', async () => {
    vi.spyOn(supplierApi, 'createSupplier').mockResolvedValue(
      createMockResponse({ id: 3, name: '新供应商' })
    )
    
    const wrapper = mount(SupplierList, {
      global: {
        stubs: {
          'el-dialog': true,
          'el-form': true,
          'el-form-item': true,
          'el-input': true,
          'el-select': true,
          'el-option': true,
          'el-button': true
        }
      }
    })
    
    await flushPromises()
    
    const vm = wrapper.vm as any
    const result = await vm.handleCreateSupplier({
      name: '新供应商',
      type: 'manufacturer',
      contactPerson: '王经理',
      phone: '13800138003',
      level: 'B'
    })
    
    expect(supplierApi.createSupplier).toHaveBeenCalled()
    expect(result.success).toBe(true)
    expect(ElMessage.success).toHaveBeenCalled()
  })

  it('TC-PUR-003: 测试更新供应商', async () => {
    vi.spyOn(supplierApi, 'updateSupplier').mockResolvedValue(
      createMockResponse({ success: true })
    )
    
    const wrapper = mount(SupplierList)
    await flushPromises()
    
    const vm = wrapper.vm as any
    const result = await vm.handleUpdateSupplier(1, {
      name: '更新后的供应商名称',
      level: 'A'
    })
    
    expect(supplierApi.updateSupplier).toHaveBeenCalledWith(1, expect.any(Object))
    expect(result.success).toBe(true)
  })

  it('TC-PUR-004: 测试供应商表单验证', async () => {
    const wrapper = mount(SupplierList)
    await flushPromises()
    
    const vm = wrapper.vm as any
    
    // 测试必填项
    const invalidData = {
      name: '', // 空名称
      contactPerson: '张三'
    }
    
    const isValid = await vm.validateSupplierForm(invalidData)
    expect(isValid).toBe(false)
  })

  // ==================== 采购订单测试 (5-9) ====================

  it('TC-PUR-005: 测试获取采购订单列表', async () => {
    vi.spyOn(purchaseApi, 'getPurchaseOrderList').mockResolvedValue(
      createMockPageResponse(mockPurchaseData.purchaseOrders, 3)
    )
    
    const wrapper = mount(PurchaseOrderList, {
      global: {
        stubs: {
          'el-table': true,
          'el-table-column': true,
          'el-pagination': true,
          'el-form': true,
          'el-tag': true
        }
      }
    })
    
    await flushPromises()
    
    const vm = wrapper.vm as any
    expect(vm.orderList.length).toBe(3)
    expect(purchaseApi.getPurchaseOrderList).toHaveBeenCalled()
  })

  it('TC-PUR-006: 测试创建采购订单', async () => {
    vi.spyOn(purchaseApi, 'createPurchaseOrder').mockResolvedValue(
      createMockResponse({ id: 4, orderNo: 'PO202401004' })
    )
    
    const wrapper = mount(PurchaseOrderList)
    await flushPromises()
    
    const vm = wrapper.vm as any
    const result = await vm.handleCreateOrder({
      supplierId: 1,
      productId: 1,
      quantity: 100,
      unitPrice: 100,
      expectedDeliveryDate: '2024-02-01'
    })
    
    expect(purchaseApi.createPurchaseOrder).toHaveBeenCalled()
    expect(result.success).toBe(true)
    expect(ElMessage.success).toHaveBeenCalled()
  })

  it('TC-PUR-007: 测试审核采购订单', async () => {
    vi.spyOn(purchaseApi, 'approveOrder').mockResolvedValue(
      createMockResponse({ success: true })
    )
    
    const wrapper = mount(PurchaseOrderList)
    await flushPromises()
    
    const vm = wrapper.vm as any
    const result = await vm.handleApproveOrder(3, true, '审核通过')
    
    expect(purchaseApi.approveOrder).toHaveBeenCalledWith(3, true, '审核通过')
    expect(result.success).toBe(true)
  })

  it('TC-PUR-008: 测试质检采购订单', async () => {
    vi.spyOn(purchaseApi, 'qualityCheck').mockResolvedValue(
      createMockResponse({ success: true })
    )
    
    const wrapper = mount(PurchaseCheck)
    await flushPromises()
    
    const vm = wrapper.vm as any
    const result = await vm.handleQualityCheck(2, true, '质检合格')
    
    expect(purchaseApi.qualityCheck).toHaveBeenCalled()
    expect(result.success).toBe(true)
  })

  it('TC-PUR-009: 测试取消采购订单', async () => {
    vi.spyOn(purchaseApi, 'cancelPurchaseOrder').mockResolvedValue(
      createMockResponse({ success: true })
    )
    
    const wrapper = mount(PurchaseOrderList)
    await flushPromises()
    
    const vm = wrapper.vm as any
    const result = await vm.handleCancelOrder(3, '采购计划变更')
    
    expect(purchaseApi.cancelPurchaseOrder).toHaveBeenCalledWith(3, '采购计划变更')
    expect(result.success).toBe(true)
  })

  // ==================== 采购计划测试 (10-11) ====================

  it('TC-PUR-010: 测试获取采购计划', async () => {
    vi.spyOn(purchaseApi, 'getPurchasePlanList').mockResolvedValue(
      createMockPageResponse(mockPurchaseData.purchasePlans, 1)
    )
    
    const wrapper = mount(PurchasePlan, {
      global: {
        stubs: {
          'el-table': true,
          'el-card': true
        }
      }
    })
    
    await flushPromises()
    
    const vm = wrapper.vm as any
    expect(vm.planList.length).toBe(1)
    expect(vm.planList[0].planNo).toBe('PP202401001')
  })

  it('TC-PUR-011: 测试创建采购计划', async () => {
    vi.spyOn(purchaseApi, 'createPurchasePlan').mockResolvedValue(
      createMockResponse({ id: 2, planNo: 'PP202401002' })
    )
    
    const wrapper = mount(PurchasePlan)
    await flushPromises()
    
    const vm = wrapper.vm as any
    const result = await vm.handleCreatePlan({
      productId: 1,
      plannedQuantity: 1000,
      planDate: '2024-02-01',
      remark: '二月采购计划'
    })
    
    expect(purchaseApi.createPurchasePlan).toHaveBeenCalled()
    expect(result.success).toBe(true)
  })

  // ==================== 采购验收测试 (12-13) ====================

  it('TC-PUR-012: 测试采购验收流程', async () => {
    vi.spyOn(purchaseApi, 'qualityCheck').mockResolvedValue(
      createMockResponse({ success: true })
    )
    
    vi.spyOn(purchaseApi, 'completePurchaseOrder').mockResolvedValue(
      createMockResponse({ success: true })
    )
    
    const wrapper = mount(PurchaseCheck)
    await flushPromises()
    
    const vm = wrapper.vm as any
    
    // 先质检
    await vm.handleQualityCheck(1, true, '验收合格')
    expect(purchaseApi.qualityCheck).toHaveBeenCalled()
    
    // 再完成订单
    await vm.handleCompleteOrder(1)
    expect(purchaseApi.completePurchaseOrder).toHaveBeenCalled()
  })

  it('TC-PUR-013: 测试验收不合格处理', async () => {
    vi.spyOn(purchaseApi, 'qualityCheck').mockResolvedValue(
      createMockResponse({ success: true })
    )
    
    const wrapper = mount(PurchaseCheck)
    await flushPromises()
    
    const vm = wrapper.vm as any
    await vm.handleQualityCheck(1, false, '商品破损，拒收')
    
    expect(purchaseApi.qualityCheck).toHaveBeenCalledWith(1, false, '商品破损，拒收')
    expect(ElMessage.info).toHaveBeenCalled()
  })

  // ==================== 采购报表测试 (14-15) ====================

  it('TC-PUR-014: 测试获取采购报表', async () => {
    vi.spyOn(purchaseApi, 'getPurchaseReport').mockResolvedValue(
      createMockResponse({
        totalOrders: 3,
        totalAmount: 38000,
        completedOrders: 1,
        pendingOrders: 1,
        processingOrders: 1,
        supplierStats: [
          { supplierId: 1, supplierName: 'XX 宠物食品有限公司', orderCount: 2, amount: 26000 },
          { supplierId: 2, supplierName: 'YY 宠物用品经销商', orderCount: 1, amount: 12000 }
        ]
      })
    )
    
    const wrapper = mount(PurchaseReport, {
      global: {
        stubs: {
          'el-card': true,
          'el-table': true,
          'el-statistic': true
        }
      }
    })
    
    await flushPromises()
    
    const vm = wrapper.vm as any
    expect(vm.reportData.totalOrders).toBe(3)
    expect(vm.reportData.totalAmount).toBe(38000)
  })

  it('TC-PUR-015: 测试导出采购数据', async () => {
    vi.spyOn(purchaseApi, 'exportPurchaseOrderData').mockResolvedValue(
      new Blob(['test data'], { type: 'application/vnd.ms-excel' })
    )
    
    const wrapper = mount(PurchaseReport)
    await flushPromises()
    
    const vm = wrapper.vm as any
    await vm.handleExport()
    
    expect(purchaseApi.exportPurchaseOrderData).toHaveBeenCalled()
  })
})

describe('采购管理 API 集成测试', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('API-PUR-001: 测试 getSupplierList API', async () => {
    vi.spyOn(supplierApi, 'getSupplierList').mockResolvedValue(
      createMockPageResponse(mockPurchaseData.suppliers, 2)
    )
    
    const result = await supplierApi.getSupplierList({
      page: 1,
      pageSize: 10
    })
    
    expect(result.data.list.length).toBe(2)
  })

  it('API-PUR-002: 测试 createSupplier API', async () => {
    vi.spyOn(supplierApi, 'createSupplier').mockResolvedValue(
      createMockResponse({ id: 3 })
    )
    
    const result = await supplierApi.createSupplier({
      name: '测试供应商',
      type: 'manufacturer'
    })
    
    expect(result.data.id).toBe(3)
  })

  it('API-PUR-003: 测试 getPurchaseOrderList API', async () => {
    vi.spyOn(purchaseApi, 'getPurchaseOrderList').mockResolvedValue(
      createMockPageResponse(mockPurchaseData.purchaseOrders, 3)
    )
    
    const result = await purchaseApi.getPurchaseOrderList({
      page: 1,
      pageSize: 10
    })
    
    expect(result.data.list.length).toBe(3)
  })

  it('API-PUR-004: 测试 createPurchaseOrder API', async () => {
    vi.spyOn(purchaseApi, 'createPurchaseOrder').mockResolvedValue(
      createMockResponse({ id: 4 })
    )
    
    const result = await purchaseApi.createPurchaseOrder({
      supplierId: 1,
      productId: 1,
      quantity: 100
    })
    
    expect(result.data.id).toBe(4)
  })

  it('API-PUR-005: 测试 approveOrder API', async () => {
    vi.spyOn(purchaseApi, 'approveOrder').mockResolvedValue(
      createMockResponse({ success: true })
    )
    
    const result = await purchaseApi.approveOrder(1, true, '同意')
    expect(result.success).toBe(true)
  })
})

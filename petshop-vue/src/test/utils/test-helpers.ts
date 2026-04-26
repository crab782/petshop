/**
 * ERP 系统联调测试工具文件
 * 包含通用测试工具、Mock 数据和测试辅助函数
 */

import { vi } from 'vitest'
import request from '@/api/request'

// ==================== Mock 数据生成器 ====================

/**
 * 库存 Mock 数据
 */
export const mockInventoryData = {
  productList: [
    {
      id: 1,
      productNo: 'P001',
      name: '宠物狗粮',
      category: '食品',
      spec: '5kg',
      unit: '袋',
      costPrice: 100,
      sellingPrice: 150,
      stock: 500,
      warningStock: 50,
      status: 'active'
    },
    {
      id: 2,
      productNo: 'P002',
      name: '宠物猫粮',
      category: '食品',
      spec: '3kg',
      unit: '袋',
      costPrice: 80,
      sellingPrice: 120,
      stock: 300,
      warningStock: 30,
      status: 'active'
    },
    {
      id: 3,
      productNo: 'P003',
      name: '宠物零食',
      category: '零食',
      spec: '500g',
      unit: '包',
      costPrice: 20,
      sellingPrice: 35,
      stock: 20,
      warningStock: 50,
      status: 'active'
    }
  ],
  
  inventoryList: [
    {
      id: 1,
      productId: 1,
      productName: '宠物狗粮',
      spec: '5kg',
      warehouseId: 1,
      warehouseName: '主仓库',
      shelfId: 1,
      shelfName: 'A 区 -01 架',
      quantity: 500,
      lockedQuantity: 50,
      availableQuantity: 450,
      unit: '袋',
      costPrice: 100,
      totalValue: 50000,
      lastInTime: '2024-01-15 10:00',
      lastOutTime: '2024-01-16 14:00'
    },
    {
      id: 2,
      productId: 2,
      productName: '宠物猫粮',
      spec: '3kg',
      warehouseId: 1,
      warehouseName: '主仓库',
      shelfId: 2,
      shelfName: 'A 区 -02 架',
      quantity: 300,
      lockedQuantity: 30,
      availableQuantity: 270,
      unit: '袋',
      costPrice: 80,
      totalValue: 24000,
      lastInTime: '2024-01-14 09:00',
      lastOutTime: '2024-01-16 11:00'
    },
    {
      id: 3,
      productId: 3,
      productName: '宠物零食',
      spec: '500g',
      warehouseId: 2,
      warehouseName: '分仓库',
      shelfId: 1,
      shelfName: 'B 区 -01 架',
      quantity: 20,
      lockedQuantity: 0,
      availableQuantity: 20,
      unit: '包',
      costPrice: 20,
      totalValue: 400,
      lastInTime: '2024-01-10 08:00',
      lastOutTime: '2024-01-15 16:00',
      isWarning: true
    }
  ],

  warningList: [
    {
      id: 1,
      productId: 3,
      productName: '宠物零食',
      currentStock: 20,
      warningStock: 50,
      shortage: 30,
      lastRestockDate: '2024-01-10',
      suggestedRestockQuantity: 100
    }
  ],

  warehouses: [
    {
      id: 1,
      name: '主仓库',
      code: 'WH001',
      address: '北京市朝阳区 XX 路 XX 号',
      manager: '张三',
      phone: '13800138000',
      area: 1000,
      type: 'main',
      status: 'active'
    },
    {
      id: 2,
      name: '分仓库',
      code: 'WH002',
      address: '北京市海淀区 XX 路 XX 号',
      manager: '李四',
      phone: '13900139000',
      area: 500,
      type: 'sub',
      status: 'active'
    }
  ],

  shelves: [
    {
      id: 1,
      warehouseId: 1,
      code: 'A-01',
      name: 'A 区 -01 架',
      zone: 'A',
      row: 1,
      column: 1,
      layer: 5,
      status: 'active'
    },
    {
      id: 2,
      warehouseId: 1,
      code: 'A-02',
      name: 'A 区 -02 架',
      zone: 'A',
      row: 1,
      column: 2,
      layer: 5,
      status: 'active'
    }
  ],

  transferRecords: [
    {
      id: 1,
      transferNo: 'TR202401001',
      fromWarehouseId: 1,
      fromWarehouseName: '主仓库',
      toWarehouseId: 2,
      toWarehouseName: '分仓库',
      productId: 1,
      productName: '宠物狗粮',
      quantity: 100,
      status: 'completed',
      applicantId: 1,
      applicantName: '张三',
      approverId: 2,
      approverName: '李四',
      applyTime: '2024-01-15 09:00',
      approveTime: '2024-01-15 10:00',
      completeTime: '2024-01-15 14:00'
    }
  ],

  inRecords: [
    {
      id: 1,
      inNo: 'IN202401001',
      warehouseId: 1,
      warehouseName: '主仓库',
      productId: 1,
      productName: '宠物狗粮',
      quantity: 200,
      unit: '袋',
      costPrice: 100,
      totalPrice: 20000,
      sourceType: 'purchase',
      sourceId: 1,
      sourceNo: 'PO202401001',
      supplierId: 1,
      supplierName: 'XX 供应商',
      operatorId: 1,
      operatorName: '张三',
      operateTime: '2024-01-15 10:00',
      status: 'completed'
    }
  ],

  outRecords: [
    {
      id: 1,
      outNo: 'OUT202401001',
      warehouseId: 1,
      warehouseName: '主仓库',
      productId: 1,
      productName: '宠物狗粮',
      quantity: 50,
      unit: '袋',
      costPrice: 100,
      totalPrice: 5000,
      sourceType: 'sales',
      sourceId: 1,
      sourceNo: 'SO202401001',
      operatorId: 1,
      operatorName: '张三',
      operateTime: '2024-01-16 14:00',
      status: 'completed'
    }
  ],

  ledgerRecords: [
    {
      id: 1,
      recordNo: 'LED202401001',
      productId: 1,
      productName: '宠物狗粮',
      warehouseId: 1,
      warehouseName: '主仓库',
      beforeQuantity: 450,
      inQuantity: 200,
      outQuantity: 50,
      afterQuantity: 600,
      businessType: 'in',
      businessNo: 'IN202401001',
      operatorId: 1,
      operatorName: '张三',
      operateTime: '2024-01-15 10:00',
      remark: '采购入库'
    }
  ]
}

/**
 * 采购 Mock 数据
 */
export const mockPurchaseData = {
  suppliers: [
    {
      id: 1,
      name: 'XX 宠物食品有限公司',
      type: 'manufacturer',
      contactPerson: '王经理',
      phone: '13800138001',
      email: 'contact@xxpet.com',
      address: '北京市朝阳区 XX 路 XX 号',
      level: 'A',
      status: 'active',
      rating: 4.8,
      creditScore: 95,
      createTime: '2023-01-01 00:00:00',
      updateTime: '2024-01-15 10:00:00'
    },
    {
      id: 2,
      name: 'YY 宠物用品经销商',
      type: 'distributor',
      contactPerson: '李经理',
      phone: '13900139002',
      email: 'contact@yypet.com',
      level: 'B',
      status: 'active',
      rating: 4.5,
      creditScore: 88,
      createTime: '2023-06-01 00:00:00',
      updateTime: '2024-01-14 09:00:00'
    }
  ],

  purchaseOrders: [
    {
      id: 1,
      orderNo: 'PO202401001',
      supplierId: 1,
      supplierName: 'XX 宠物食品有限公司',
      productId: 1,
      productName: '宠物狗粮',
      quantity: 200,
      unitPrice: 100,
      totalPrice: 20000,
      status: 'completed',
      purchaserId: 1,
      purchaserName: '采购员 A',
      approverId: 2,
      approverName: '审核员 B',
      approveTime: '2024-01-10 10:00',
      expectedDeliveryDate: '2024-01-15',
      actualDeliveryDate: '2024-01-14',
      qualityCheckStatus: 'passed',
      qualityCheckTime: '2024-01-14 15:00',
      createTime: '2024-01-09 09:00',
      updateTime: '2024-01-14 15:00'
    },
    {
      id: 2,
      orderNo: 'PO202401002',
      supplierId: 2,
      supplierName: 'YY 宠物用品经销商',
      productId: 2,
      productName: '宠物猫粮',
      quantity: 150,
      unitPrice: 80,
      totalPrice: 12000,
      status: 'processing',
      purchaserId: 1,
      purchaserName: '采购员 A',
      expectedDeliveryDate: '2024-01-20',
      createTime: '2024-01-12 10:00',
      updateTime: '2024-01-13 09:00'
    },
    {
      id: 3,
      orderNo: 'PO202401003',
      supplierId: 1,
      supplierName: 'XX 宠物食品有限公司',
      productId: 3,
      productName: '宠物零食',
      quantity: 300,
      unitPrice: 20,
      totalPrice: 6000,
      status: 'pending',
      purchaserId: 2,
      purchaserName: '采购员 B',
      expectedDeliveryDate: '2024-01-25',
      createTime: '2024-01-14 11:00',
      updateTime: '2024-01-14 11:00'
    }
  ],

  purchasePlans: [
    {
      id: 1,
      planNo: 'PP202401001',
      productId: 1,
      productName: '宠物狗粮',
      plannedQuantity: 500,
      purchasedQuantity: 200,
      remainingQuantity: 300,
      estimatedAmount: 50000,
      actualAmount: 20000,
      planDate: '2024-01-01',
      status: 'processing',
      remark: '月度采购计划'
    }
  ]
}

/**
 * 销售 Mock 数据
 */
export const mockSalesData = {
  statistics: {
    totalSales: 150000,
    totalOrders: 1200,
    avgOrderValue: 125,
    totalCustomers: 800,
    newCustomers: 150,
    returningCustomers: 650,
    topProductId: 1,
    topProductName: '宠物狗粮',
    period: '2024-01'
  },

  analysis: {
    dailySales: [
      { date: '2024-01-01', sales: 5000, orders: 40 },
      { date: '2024-01-02', sales: 6000, orders: 48 },
      { date: '2024-01-03', sales: 5500, orders: 44 }
    ],
    categorySales: [
      { category: '食品', sales: 80000, percentage: 53.3 },
      { category: '用品', sales: 50000, percentage: 33.3 },
      { category: '零食', sales: 20000, percentage: 13.4 }
    ],
    trendData: {
      growthRate: 15.5,
      growth: 8.2
    }
  },

  rankings: [
    {
      rank: 1,
      productId: 1,
      productName: '宠物狗粮',
      sales: 50000,
      quantity: 500,
      revenue: 75000
    },
    {
      rank: 2,
      productId: 2,
      productName: '宠物猫粮',
      sales: 40000,
      quantity: 400,
      revenue: 48000
    },
    {
      rank: 3,
      productId: 3,
      productName: '宠物零食',
      sales: 30000,
      quantity: 1000,
      revenue: 35000
    }
  ],

  discounts: [
    {
      id: 1,
      name: '新年促销',
      type: 'discount',
      value: 0.8,
      startTime: '2024-01-01 00:00',
      endTime: '2024-01-31 23:59',
      status: 'active',
      usedCount: 500,
      totalCount: 1000
    }
  ],

  exceptions: [
    {
      id: 1,
      orderNo: 'SO202401001',
      type: 'refund',
      reason: '商品破损',
      status: 'pending',
      amount: 200,
      createTime: '2024-01-15 10:00'
    }
  ]
}

/**
 * 财务 Mock 数据
 */
export const mockFinanceData = {
  reconciliation: [
    {
      id: 1,
      reconciliationNo: 'REC202401001',
      merchantId: 1,
      merchantName: 'XX 店铺',
      period: '2024-01',
      orderAmount: 100000,
      platformFee: 5000,
      commission: 3000,
      penalty: 0,
      finalAmount: 92000,
      status: 'pending',
      createTime: '2024-01-31 23:59'
    }
  ],

  costs: [
    {
      id: 1,
      type: 'purchase',
      description: '采购成本',
      amount: 50000,
      date: '2024-01-15',
      voucherNo: 'VOU202401001'
    }
  ],

  profit: {
    totalRevenue: 150000,
    totalCost: 80000,
    grossProfit: 70000,
    netProfit: 55000,
    profitMargin: 36.7,
    period: '2024-01'
  },

  expenses: [
    {
      id: 1,
      type: 'rent',
      description: '仓库租金',
      amount: 10000,
      date: '2024-01-01',
      status: 'paid'
    }
  ],

  invoices: [
    {
      id: 1,
      invoiceNo: 'INV202401001',
      type: 'special',
      amount: 100000,
      taxRate: 0.13,
      taxAmount: 13000,
      status: 'issued',
      issueDate: '2024-01-15'
    }
  ]
}

// ==================== Mock API 响应 ====================

/**
 * 创建 Mock API 响应
 */
export function createMockResponse<T>(data: T, success = true, message = 'success') {
  return {
    code: success ? 200 : 500,
    message,
    data,
    success
  }
}

/**
 * 创建分页 Mock 响应
 */
export function createMockPageResponse<T>(list: T[], total: number, page = 1, pageSize = 10) {
  return createMockResponse({
    list,
    total,
    page,
    pageSize
  })
}

// ==================== 测试辅助函数 ====================

/**
 * Mock request 模块
 */
export function mockRequest() {
  return vi.spyOn(request, 'get').mockImplementation(() => Promise.resolve({ data: {} }))
}

/**
 * 等待异步操作完成
 */
export async function waitForAsyncOperations(ms = 100) {
  return new Promise(resolve => setTimeout(resolve, ms))
}

/**
 * 创建测试容器
 */
export function createTestContainer() {
  const container = document.createElement('div')
  container.setAttribute('data-testid', 'test-container')
  document.body.appendChild(container)
  return container
}

/**
 * 清理测试容器
 */
export function cleanupTestContainer() {
  const container = document.querySelector('[data-testid="test-container"]')
  if (container) {
    container.remove()
  }
}

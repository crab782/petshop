/**
 * 库存管理模块 Mock 数据
 */

export const mockInventorySummaries = [
  {
    id: 1,
    productId: 1001,
    productName: '皇家狗粮小型犬成犬粮 2.5kg',
    merchantId: 101,
    merchantName: '宠爱一生宠物店',
    warehouseId: 1,
    warehouseName: '北京仓',
    stockQuantity: 150,
    availableQuantity: 140,
    lockedQuantity: 10,
    unit: '袋',
    lastUpdateTime: '2024-01-15 10:00:00'
  },
  {
    id: 2,
    productId: 1002,
    productName: '麦富迪猫粮成猫粮 10kg',
    merchantId: 102,
    merchantName: '萌宠乐园',
    warehouseId: 2,
    warehouseName: '上海仓',
    stockQuantity: 80,
    availableQuantity: 75,
    lockedQuantity: 5,
    unit: '袋',
    lastUpdateTime: '2024-01-15 09:00:00'
  }
]

export const mockInventoryWarnings = [
  {
    id: 1,
    productId: 1003,
    productName: '宠物零食鸡肉干 500g',
    merchantId: 103,
    merchantName: '宠物之家',
    warehouseId: 1,
    warehouseName: '北京仓',
    currentStock: 5,
    minStock: 20,
    maxStock: 200,
    warningType: 'low_stock',
    status: 'pending',
    createTime: '2024-01-15 10:00:00'
  },
  {
    id: 2,
    productId: 1004,
    productName: '宠物沐浴露 500ml',
    merchantId: 101,
    merchantName: '宠爱一生宠物店',
    warehouseId: 2,
    warehouseName: '上海仓',
    currentStock: 250,
    minStock: 20,
    maxStock: 200,
    warningType: 'overstock',
    status: 'handled',
    createTime: '2024-01-14 09:00:00',
    handleTime: '2024-01-15 14:00:00'
  }
]

export const mockInventoryTransfers = [
  {
    id: 1,
    transferNo: 'TR20240115001',
    productId: 1001,
    productName: '皇家狗粮小型犬成犬粮 2.5kg',
    fromWarehouseId: 1,
    fromWarehouseName: '北京仓',
    toWarehouseId: 2,
    toWarehouseName: '上海仓',
    quantity: 50,
    status: 'pending',
    createTime: '2024-01-15 10:00:00',
    completeTime: null,
    creatorName: '库管 A'
  },
  {
    id: 2,
    transferNo: 'TR20240114001',
    productId: 1002,
    productName: '麦富迪猫粮成猫粮 10kg',
    fromWarehouseId: 2,
    fromWarehouseName: '上海仓',
    toWarehouseId: 3,
    toWarehouseName: '广州仓',
    quantity: 30,
    status: 'completed',
    createTime: '2024-01-14 09:00:00',
    completeTime: '2024-01-15 16:00:00',
    creatorName: '库管 B'
  }
]

export const mockSlowMovingItems = [
  {
    id: 1,
    productId: 1005,
    productName: '宠物玩具球',
    merchantId: 101,
    merchantName: '宠爱一生宠物店',
    warehouseId: 1,
    warehouseName: '北京仓',
    stockQuantity: 500,
    lastSalesDate: '2023-12-01',
    daysNoSales: 45,
    avgDailySales: 0.5,
    status: 'warning'
  },
  {
    id: 2,
    productId: 1006,
    productName: '宠物食盆不锈钢',
    merchantId: 102,
    merchantName: '萌宠乐园',
    warehouseId: 2,
    warehouseName: '上海仓',
    stockQuantity: 300,
    lastSalesDate: '2023-11-15',
    daysNoSales: 61,
    avgDailySales: 0.2,
    status: 'critical'
  }
]

export const mockExpiringItems = [
  {
    id: 1,
    productId: 1007,
    productName: '宠物益生菌 60g',
    merchantId: 101,
    merchantName: '宠爱一生宠物店',
    warehouseId: 1,
    warehouseName: '北京仓',
    batchNo: 'B20230115',
    productionDate: '2023-01-15',
    expiryDate: '2024-01-15',
    stockQuantity: 100,
    daysToExpiry: 0,
    status: 'expired'
  },
  {
    id: 2,
    productId: 1008,
    productName: '宠物维生素片',
    merchantId: 102,
    merchantName: '萌宠乐园',
    warehouseId: 2,
    warehouseName: '上海仓',
    batchNo: 'B20230601',
    productionDate: '2023-06-01',
    expiryDate: '2024-02-15',
    stockQuantity: 50,
    daysToExpiry: 20,
    status: 'warning'
  }
]

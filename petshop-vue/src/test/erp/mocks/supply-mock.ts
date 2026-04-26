/**
 * 供应链管理模块 Mock 数据
 */

export const mockSuppliers = [
  {
    id: 1,
    name: '皇家宠物食品有限公司',
    contactPerson: '赵六',
    phone: '13900139001',
    email: 'zhaoliu@royalpet.com',
    address: '河北省石家庄市裕华区 1 号',
    businessLicense: '91130000000000001X',
    status: 'active',
    rating: 4.8,
    createTime: '2023-06-15 10:00:00'
  },
  {
    id: 2,
    name: '麦富迪宠物用品厂',
    contactPerson: '钱七',
    phone: '13900139002',
    email: 'qianqi@myfoodie.com',
    address: '山东省临沂市兰山区 2 号',
    businessLicense: '91370000000000002X',
    status: 'active',
    rating: 4.5,
    createTime: '2023-07-20 14:30:00'
  }
]

export const mockPurchases = [
  {
    id: 1,
    purchaseOrderNo: 'PO20240115001',
    supplierId: 1,
    supplierName: '皇家宠物食品有限公司',
    totalAmount: 50000,
    status: 'pending',
    orderDate: '2024-01-15 10:00:00',
    expectedDeliveryDate: '2024-01-20 00:00:00',
    actualDeliveryDate: null,
    creatorName: '采购员 A'
  },
  {
    id: 2,
    purchaseOrderNo: 'PO20240114001',
    supplierId: 2,
    supplierName: '麦富迪宠物用品厂',
    totalAmount: 30000,
    status: 'completed',
    orderDate: '2024-01-14 09:00:00',
    expectedDeliveryDate: '2024-01-18 00:00:00',
    actualDeliveryDate: '2024-01-17 15:00:00',
    creatorName: '采购员 B'
  }
]

export const mockLogistics = [
  {
    id: 1,
    logisticsNo: 'SF1234567890',
    logisticsCompany: '顺丰速运',
    orderId: 1001,
    orderType: 'purchase',
    status: 'in_transit',
    origin: '北京市',
    destination: '上海市',
    createTime: '2024-01-15 10:00:00',
    updateTime: '2024-01-16 08:00:00'
  },
  {
    id: 2,
    logisticsNo: 'YT9876543210',
    logisticsCompany: '圆通速递',
    orderId: 1002,
    orderType: 'sales',
    status: 'delivered',
    origin: '广州市',
    destination: '深圳市',
    createTime: '2024-01-14 09:00:00',
    updateTime: '2024-01-16 14:00:00'
  }
]

export const mockColdChainRecords = [
  {
    id: 1,
    logisticsNo: 'SF1234567890',
    productName: '宠物疫苗',
    temperature: 4.5,
    humidity: 60,
    recordTime: '2024-01-15 10:00:00',
    status: 'normal',
    location: '北京市顺义区'
  },
  {
    id: 2,
    logisticsNo: 'SF1234567890',
    productName: '宠物疫苗',
    temperature: 8.2,
    humidity: 65,
    recordTime: '2024-01-15 14:00:00',
    status: 'warning',
    location: '天津市武清区'
  }
]

/**
 * 商品管控模块 Mock 数据
 */

import type { ProductAudit } from '@/api/erp/product-audit'

export const mockProductAudits: ProductAudit[] = [
  {
    id: 1,
    productId: 1001,
    productName: '皇家狗粮小型犬成犬粮 2.5kg',
    merchantId: 101,
    merchantName: '宠爱一生宠物店',
    auditType: 'create',
    originalData: null,
    newData: JSON.stringify({ name: '皇家狗粮', price: 199, stock: 100 }),
    auditStatus: 'pending',
    createTime: '2024-01-15 10:00:00',
    updateTime: '2024-01-15 10:00:00'
  },
  {
    id: 2,
    productId: 1002,
    productName: '麦富迪猫粮成猫粮 10kg',
    merchantId: 102,
    merchantName: '萌宠乐园',
    auditType: 'modify',
    originalData: JSON.stringify({ name: '麦富迪猫粮', price: 159, stock: 50 }),
    newData: JSON.stringify({ name: '麦富迪猫粮', price: 179, stock: 50 }),
    auditStatus: 'approved',
    auditorId: 1,
    auditorName: '管理员',
    auditTime: '2024-01-16 14:30:00',
    createTime: '2024-01-14 09:00:00',
    updateTime: '2024-01-16 14:30:00'
  },
  {
    id: 3,
    productId: 1003,
    productName: '宠物零食鸡肉干 500g',
    merchantId: 103,
    merchantName: '宠物之家',
    auditType: 'price_change',
    originalData: JSON.stringify({ price: 59 }),
    newData: JSON.stringify({ price: 79 }),
    auditStatus: 'rejected',
    auditReason: '价格调整幅度过大',
    auditorId: 1,
    auditorName: '管理员',
    auditTime: '2024-01-15 16:00:00',
    createTime: '2024-01-13 11:00:00',
    updateTime: '2024-01-15 16:00:00'
  }
]

export const mockCategories = [
  {
    id: 1,
    name: '主粮',
    parentId: 0,
    level: 1,
    productCount: 1250,
    status: 'enabled',
    createTime: '2024-01-01 00:00:00'
  },
  {
    id: 2,
    name: '零食',
    parentId: 0,
    level: 1,
    productCount: 850,
    status: 'enabled',
    createTime: '2024-01-01 00:00:00'
  },
  {
    id: 3,
    name: '用品',
    parentId: 0,
    level: 1,
    productCount: 2100,
    status: 'enabled',
    createTime: '2024-01-01 00:00:00'
  },
  {
    id: 4,
    name: '狗粮',
    parentId: 1,
    level: 2,
    productCount: 680,
    status: 'enabled',
    createTime: '2024-01-01 00:00:00'
  },
  {
    id: 5,
    name: '猫粮',
    parentId: 1,
    level: 2,
    productCount: 570,
    status: 'enabled',
    createTime: '2024-01-01 00:00:00'
  }
]

export const mockQualityChecks = [
  {
    id: 1,
    productName: '皇家狗粮小型犬成犬粮 2.5kg',
    productId: 1001,
    merchantId: 101,
    merchantName: '宠爱一生宠物店',
    checkType: 'routine',
    checkResult: 'passed',
    checkScore: 95,
    issues: [],
    checkTime: '2024-01-15 10:00:00',
    checkerName: '质检员 A'
  },
  {
    id: 2,
    productName: '宠物零食鸡肉干 500g',
    productId: 1003,
    merchantId: 103,
    merchantName: '宠物之家',
    checkType: 'complaint',
    checkResult: 'failed',
    checkScore: 45,
    issues: ['包装破损', '保质期模糊'],
    checkTime: '2024-01-14 09:00:00',
    checkerName: '质检员 B'
  }
]

export const mockPriceMonitors = [
  {
    id: 1,
    productName: '皇家狗粮小型犬成犬粮 2.5kg',
    productId: 1001,
    merchantId: 101,
    merchantName: '宠爱一生宠物店',
    currentPrice: 199,
    originalPrice: 199,
    priceChange: 0,
    priceChangeRate: 0,
    minPrice: 180,
    maxPrice: 220,
    avgPrice: 195,
    status: 'normal',
    monitorTime: '2024-01-15 10:00:00'
  },
  {
    id: 2,
    productName: '麦富迪猫粮成猫粮 10kg',
    productId: 1002,
    merchantId: 102,
    merchantName: '萌宠乐园',
    currentPrice: 179,
    originalPrice: 159,
    priceChange: 20,
    priceChangeRate: 12.58,
    minPrice: 150,
    maxPrice: 200,
    avgPrice: 165,
    status: 'warning',
    monitorTime: '2024-01-15 10:00:00'
  }
]

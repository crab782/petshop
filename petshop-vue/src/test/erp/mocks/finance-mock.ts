/**
 * 财务管理模块 Mock 数据
 */

export const mockRevenues = [
  {
    id: 1,
    date: '2024-01-15',
    platformRevenue: 125000,
    serviceRevenue: 45000,
    productRevenue: 80000,
    otherRevenue: 0,
    growthRate: 12.5
  },
  {
    id: 2,
    date: '2024-01-14',
    platformRevenue: 110000,
    serviceRevenue: 40000,
    productRevenue: 70000,
    otherRevenue: 0,
    growthRate: 8.3
  }
]

export const mockCommissions = [
  {
    id: 1,
    merchantId: 101,
    merchantName: '宠爱一生宠物店',
    settlementPeriod: '2024-01',
    totalSales: 150000,
    commissionRate: 5,
    commissionAmount: 7500,
    status: 'pending',
    settlementDate: null,
    createTime: '2024-01-15 10:00:00'
  },
  {
    id: 2,
    merchantId: 102,
    merchantName: '萌宠乐园',
    settlementPeriod: '2024-01',
    totalSales: 120000,
    commissionRate: 5,
    commissionAmount: 6000,
    status: 'settled',
    settlementDate: '2024-01-16 14:30:00',
    createTime: '2024-01-14 09:00:00'
  }
]

export const mockDeposits = [
  {
    id: 1,
    merchantId: 101,
    merchantName: '宠爱一生宠物店',
    depositAmount: 10000,
    paymentMethod: 'bank_transfer',
    status: 'active',
    paymentTime: '2024-01-10 10:00:00',
    refundTime: null,
    notes: '入驻保证金'
  },
  {
    id: 2,
    merchantId: 102,
    merchantName: '萌宠乐园',
    depositAmount: 10000,
    paymentMethod: 'alipay',
    status: 'refunding',
    paymentTime: '2024-01-08 09:00:00',
    refundTime: null,
    notes: '退出保证金'
  }
]

export const mockRefunds = [
  {
    id: 1,
    refundNo: 'REF20240115001',
    orderId: 1001,
    orderType: 'product',
    userId: 201,
    userName: '张三',
    refundAmount: 199,
    refundReason: '商品质量问题',
    status: 'pending',
    applyTime: '2024-01-15 10:00:00',
    handleTime: null,
    handlerName: null
  },
  {
    id: 2,
    refundNo: 'REF20240114001',
    orderId: 1002,
    orderType: 'service',
    userId: 202,
    userName: '李四',
    refundAmount: 298,
    refundReason: '服务不满意',
    status: 'approved',
    applyTime: '2024-01-14 09:00:00',
    handleTime: '2024-01-15 14:30:00',
    handlerName: '客服 A'
  }
]

export const mockStatements = [
  {
    id: 1,
    merchantId: 101,
    merchantName: '宠爱一生宠物店',
    statementPeriod: '2024-01',
    totalSales: 150000,
    totalCommission: 7500,
    totalRefund: 199,
    totalDeposit: 0,
    actualSettlement: 142301,
    status: 'pending',
    createTime: '2024-01-15 10:00:00'
  },
  {
    id: 2,
    merchantId: 102,
    merchantName: '萌宠乐园',
    statementPeriod: '2024-01',
    totalSales: 120000,
    totalCommission: 6000,
    totalRefund: 0,
    totalDeposit: 0,
    actualSettlement: 114000,
    status: 'settled',
    createTime: '2024-01-14 09:00:00'
  }
]

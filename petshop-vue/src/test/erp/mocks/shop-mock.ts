/**
 * 店铺管理模块 Mock 数据
 */

import type { ShopAudit } from '@/api/erp/shop-audit'

export const mockShopAudits: ShopAudit[] = [
  {
    id: 1,
    merchantId: 101,
    shopName: '宠爱一生宠物店',
    applicantName: '张三',
    applicantPhone: '13800138001',
    applicantEmail: 'zhangsan@example.com',
    shopAddress: '北京市朝阳区建国路 1 号',
    businessLicense: '91110000000000001X',
    licenseImage: 'https://example.com/license1.jpg',
    otherQualifications: ['https://example.com/qual1.jpg'],
    auditStatus: 'pending',
    createTime: '2024-01-15 10:00:00',
    updateTime: '2024-01-15 10:00:00'
  },
  {
    id: 2,
    merchantId: 102,
    shopName: '萌宠乐园',
    applicantName: '李四',
    applicantPhone: '13800138002',
    applicantEmail: 'lisi@example.com',
    shopAddress: '上海市浦东新区世纪大道 100 号',
    businessLicense: '91310000000000002X',
    licenseImage: 'https://example.com/license2.jpg',
    otherQualifications: [],
    auditStatus: 'approved',
    auditorId: 1,
    auditorName: '管理员',
    auditTime: '2024-01-16 14:30:00',
    createTime: '2024-01-14 09:00:00',
    updateTime: '2024-01-16 14:30:00'
  },
  {
    id: 3,
    merchantId: 103,
    shopName: '宠物之家',
    applicantName: '王五',
    applicantPhone: '13800138003',
    applicantEmail: 'wangwu@example.com',
    shopAddress: '广州市天河区天河路 200 号',
    businessLicense: '91440000000000003X',
    licenseImage: 'https://example.com/license3.jpg',
    otherQualifications: ['https://example.com/qual3-1.jpg', 'https://example.com/qual3-2.jpg'],
    auditStatus: 'rejected',
    auditReason: '营业执照不清晰',
    auditorId: 1,
    auditorName: '管理员',
    auditTime: '2024-01-15 16:00:00',
    createTime: '2024-01-13 11:00:00',
    updateTime: '2024-01-15 16:00:00'
  }
]

export const mockQualificationShops = [
  {
    id: 1,
    shopName: '宠爱一生宠物店',
    merchantId: 101,
    qualificationType: '营业执照',
    qualificationImage: 'https://example.com/license1.jpg',
    status: 'approved',
    expireDate: '2025-12-31',
    checkTime: '2024-01-15 10:00:00'
  },
  {
    id: 2,
    shopName: '萌宠乐园',
    merchantId: 102,
    qualificationType: '食品经营许可证',
    qualificationImage: 'https://example.com/food-license.jpg',
    status: 'pending',
    expireDate: '2025-06-30',
    checkTime: null
  }
]

export const mockLevelShops = [
  {
    id: 1,
    shopName: '宠爱一生宠物店',
    merchantId: 101,
    currentLevel: 'A',
    targetLevel: 'S',
    score: 85,
    evaluationCycle: '2024-Q1',
    status: 'evaluating'
  },
  {
    id: 2,
    shopName: '萌宠乐园',
    merchantId: 102,
    currentLevel: 'B',
    targetLevel: 'A',
    score: 72,
    evaluationCycle: '2024-Q1',
    status: 'pending'
  }
]

export const mockViolationShops = [
  {
    id: 1,
    shopName: '宠物之家',
    merchantId: 103,
    violationType: '虚假宣传',
    description: '商品描述与实际不符',
    evidence: ['https://example.com/evidence1.jpg'],
    status: 'pending',
    penaltyType: 'warning',
    penaltyAmount: 0,
    reportTime: '2024-01-15 10:00:00',
    handleTime: null
  },
  {
    id: 2,
    shopName: '萌宠乐园',
    merchantId: 102,
    violationType: '延迟发货',
    description: '超过 48 小时未发货',
    evidence: [],
    status: 'handled',
    penaltyType: 'fine',
    penaltyAmount: 500,
    reportTime: '2024-01-14 09:00:00',
    handleTime: '2024-01-15 14:00:00'
  }
]

export const mockClosureShops = [
  {
    id: 1,
    shopName: '宠物小店',
    merchantId: 104,
    closureType: 'temporary',
    reason: '店铺装修',
    startTime: '2024-01-20 00:00:00',
    endTime: '2024-01-27 00:00:00',
    status: 'pending',
    applyTime: '2024-01-15 10:00:00'
  },
  {
    id: 2,
    shopName: '爱宠坊',
    merchantId: 105,
    closureType: 'permanent',
    reason: '经营不善',
    startTime: '2024-01-18 00:00:00',
    endTime: null,
    status: 'approved',
    applyTime: '2024-01-14 09:00:00'
  }
]

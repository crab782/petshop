import { get, post } from '@/utils/request'

/**
 * 店铺监管信息
 */
export interface ShopMonitor {
  /** 店铺 ID */
  id: number
  /** 店铺名称 */
  shopName: string
  /** 商家 ID */
  merchantId: number
  /** 商家名称 */
  merchantName: string
  /** 店铺状态：normal/warning/forbidden */
  status: string
  /** 店铺状态名称 */
  statusName: string
  /** 店铺等级 */
  level: number
  /** 店铺评分 */
  score: number
  /** 商品数量 */
  productCount: number
  /** 订单数量 */
  orderCount: number
  /** 违规次数 */
  violationCount: number
  /** 投诉次数 */
  complaintCount: number
  /** 退款率 */
  refundRate: number
  /** 好评率 */
  positiveRate: number
  /** 监管原因 */
  monitorReason?: string
  /** 监管开始时间 */
  monitorStartTime?: string
  /** 监管结束时间 */
  monitorEndTime?: string
  /** 创建时间 */
  createTime: string
  /** 更新时间 */
  updateTime: string
}

/**
 * 商品监管信息
 */
export interface ProductMonitor {
  /** 商品 ID */
  id: number
  /** 商品名称 */
  productName: string
  /** 商品图片 */
  productImage: string
  /** 店铺 ID */
  shopId: number
  /** 店铺名称 */
  shopName: string
  /** 商品状态：normal/warning/offline/forbidden */
  status: string
  /** 商品状态名称 */
  statusName: string
  /** 价格 */
  price: number
  /** 库存 */
  stock: number
  /** 销量 */
  sales: number
  /** 违规次数 */
  violationCount: number
  /** 投诉次数 */
  complaintCount: number
  /** 监管原因 */
  monitorReason?: string
  /** 监管开始时间 */
  monitorStartTime?: string
  /** 监管结束时间 */
  monitorEndTime?: string
  /** 创建时间 */
  createTime: string
  /** 更新时间 */
  updateTime: string
}

/**
 * 违规信息
 */
export interface Violation {
  /** 违规 ID */
  id: number
  /** 违规类型：shop/product/service */
  type: string
  /** 违规类型名称 */
  typeName: string
  /** 违规对象 ID */
  objectId: number
  /** 违规对象名称 */
  objectName: string
  /** 违规对象类型：shop/product/service */
  objectType: string
  /** 违规标题 */
  title: string
  /** 违规描述 */
  description: string
  /** 违规等级：minor/moderate/severe */
  level: string
  /** 违规等级名称 */
  levelName: string
  /** 违规状态：pending/handled/ignored */
  status: string
  /** 违规状态名称 */
  statusName: string
  /** 处罚类型：warning/offline/forbidden/fine */
  penaltyType?: string
  /** 处罚类型名称 */
  penaltyTypeName?: string
  /** 处罚描述 */
  penaltyDescription?: string
  /** 处理人 ID */
  handlerId?: number
  /** 处理人姓名 */
  handlerName?: string
  /** 处理时间 */
  handleTime?: string
  /** 处理备注 */
  handleRemark?: string
  /** 证据图片 */
  evidenceImages: string[]
  /** 创建时间 */
  createTime: string
  /** 更新时间 */
  updateTime: string
}

/**
 * 店铺监管列表参数
 */
export interface ShopMonitorListParams {
  /** 页码 */
  page?: number
  /** 每页数量 */
  pageSize?: number
  /** 店铺状态 */
  status?: string
  /** 店铺名称关键词 */
  keyword?: string
  /** 排序字段 */
  sortBy?: string
  /** 排序方式 */
  sortOrder?: string
}

/**
 * 商品监管列表参数
 */
export interface ProductMonitorListParams {
  /** 页码 */
  page?: number
  /** 每页数量 */
  pageSize?: number
  /** 商品状态 */
  status?: string
  /** 商品名称关键词 */
  keyword?: string
  /** 店铺 ID */
  shopId?: number
  /** 排序字段 */
  sortBy?: string
  /** 排序方式 */
  sortOrder?: string
}

/**
 * 违规列表参数
 */
export interface ViolationListParams {
  /** 页码 */
  page?: number
  /** 每页数量 */
  pageSize?: number
  /** 违规类型 */
  type?: string
  /** 违规等级 */
  level?: string
  /** 违规状态 */
  status?: string
  /** 关键词搜索 */
  keyword?: string
  /** 开始日期 */
  startDate?: string
  /** 结束日期 */
  endDate?: string
}

/**
 * 处理违规参数
 */
export interface HandleViolationParams {
  /** 违规 ID */
  violationId: number
  /** 操作：handle/ignore */
  action: string
  /** 处罚类型：warning/offline/forbidden/fine */
  penaltyType?: string
  /** 处罚描述 */
  penaltyDescription?: string
  /** 处理备注 */
  remark?: string
}

/**
 * 获取店铺监管列表
 */
export function getShopMonitorList(params?: ShopMonitorListParams) {
  return get<{ list: ShopMonitor[]; total: number }>('/api/admin/erp/shop-monitor', params)
}

/**
 * 获取商品监管列表
 */
export function getProductMonitorList(params?: ProductMonitorListParams) {
  return get<{ list: ProductMonitor[]; total: number }>('/api/admin/erp/product-monitor', params)
}

/**
 * 获取违规列表
 */
export function getViolationList(params?: ViolationListParams) {
  return get<{ list: Violation[]; total: number }>('/api/admin/erp/violation', params)
}

/**
 * 处理违规
 */
export function handleViolation(data: HandleViolationParams) {
  return post('/api/admin/erp/violation/handle', data)
}

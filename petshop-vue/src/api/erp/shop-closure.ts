import request from '../request'

/**
 * 店铺关闭信息接口
 */
export interface ShopClosure {
  id: number
  merchantId: number
  shopName: string
  closureType: 'temporary' | 'permanent' | 'forced'
  closureReason: string
  evidence?: string[]
  expectedReopenTime?: string
  actualReopenTime?: string
  status: 'pending' | 'approved' | 'rejected' | 'closed' | 'reopened'
  applicantId?: number
  applicantName?: string
  applicantType: 'merchant' | 'platform'
  approverId?: number
  approverName?: string
  approveTime?: string
  approveRemark?: string
  createTime: string
  updateTime: string
}

/**
 * 店铺关闭列表查询参数
 */
export interface ShopClosureListParams {
  page?: number
  pageSize?: number
  merchantId?: number
  keyword?: string
  closureType?: string
  status?: string
  startTime?: string
  endTime?: string
}

/**
 * 获取店铺关闭列表
 */
export function getShopClosureList(params: ShopClosureListParams) {
  return request({
    url: '/api/admin/erp/shop-closure/list',
    method: 'get',
    params
  })
}

/**
 * 获取店铺关闭详情
 */
export function getShopClosureDetail(id: number) {
  return request({
    url: `/api/admin/erp/shop-closure/${id}`,
    method: 'get'
  })
}

/**
 * 创建店铺关闭申请
 */
export function createShopClosure(data: Partial<ShopClosure>) {
  return request({
    url: '/api/admin/erp/shop-closure/create',
    method: 'post',
    data
  })
}

/**
 * 更新店铺关闭信息
 */
export function updateShopClosure(id: number, data: Partial<ShopClosure>) {
  return request({
    url: `/api/admin/erp/shop-closure/${id}`,
    method: 'put',
    data
  })
}

/**
 * 审批店铺关闭申请
 */
export function approveShopClosure(id: number, remark?: string) {
  return request({
    url: `/api/admin/erp/shop-closure/${id}/approve`,
    method: 'put',
    data: { remark }
  })
}

/**
 * 拒绝店铺关闭申请
 */
export function rejectShopClosure(id: number, reason: string) {
  return request({
    url: `/api/admin/erp/shop-closure/${id}/reject`,
    method: 'put',
    data: { reason }
  })
}

/**
 * 重新开启店铺
 */
export function reopenShop(id: number) {
  return request({
    url: `/api/admin/erp/shop-closure/${id}/reopen`,
    method: 'put'
  })
}

/**
 * 强制关闭店铺
 */
export function forceCloseShop(merchantId: number, data: {
  reason: string
  evidence?: string[]
}) {
  return request({
    url: `/api/admin/erp/shop-closure/force-close/${merchantId}`,
    method: 'post',
    data
  })
}

/**
 * 删除店铺关闭记录
 */
export function deleteShopClosure(id: number) {
  return request({
    url: `/api/admin/erp/shop-closure/${id}`,
    method: 'delete'
  })
}

/**
 * 批量删除店铺关闭记录
 */
export function batchDeleteShopClosures(ids: number[]) {
  return request({
    url: '/api/admin/erp/shop-closure/batch/delete',
    method: 'delete',
    data: { ids }
  })
}

/**
 * 获取当前关闭中的店铺列表
 */
export function getClosedShops() {
  return request({
    url: '/api/admin/erp/shop-closure/closed',
    method: 'get'
  })
}

/**
 * 导出店铺关闭数据
 */
export function exportShopClosureData(params: ShopClosureListParams) {
  return request({
    url: '/api/admin/erp/shop-closure/export',
    method: 'get',
    params,
    responseType: 'blob'
  })
}

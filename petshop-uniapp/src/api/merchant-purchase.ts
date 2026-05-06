import request from '@/utils/request'

/**
 * 采购订单接口
 */
export interface PurchaseOrder {
  id: number
  orderNo: string
  supplierId: number
  supplierName: string
  totalAmount: number
  totalCount: number
  status: 'draft' | 'pending' | 'approved' | 'ordered' | 'partial_arrival' | 'completed' | 'cancelled'
  statusName: string
  expectedDate?: string
  actualDate?: string
  operatorId: number
  operatorName: string
  remark?: string
  createTime: string
  items: PurchaseOrderItem[]
}

/**
 * 采购订单商品明细
 */
export interface PurchaseOrderItem {
  id: number
  productId: number
  productName: string
  sku: string
  quantity: number
  price: number
  totalAmount: number
  unit: string
  receivedQuantity: number
  location?: string
}

/**
 * 供应商接口
 */
export interface Supplier {
  id: number
  name: string
  code: string
  contact: string
  phone: string
  email?: string
  address?: string
  category: string
  categoryName: string
  status: 'active' | 'inactive'
  statusName: string
  rating: number
  totalOrders: number
  totalAmount: number
  remark?: string
  createdAt: string
}

/**
 * 采购订单列表请求参数
 */
export interface PurchaseOrderListParams {
  page?: number
  size?: number
  supplierId?: number
  status?: string
  keyword?: string
  startDate?: string
  endDate?: string
}

/**
 * 创建采购订单请求参数
 */
export interface CreatePurchaseOrderParams {
  supplierId: number
  expectedDate?: string
  remark?: string
  items: Array<{
    productId: number
    quantity: number
    price: number
    unit: string
  }>
}

/**
 * 更新采购订单请求参数
 */
export interface UpdatePurchaseOrderParams {
  supplierId?: number
  expectedDate?: string
  remark?: string
  items?: Array<{
    id?: number
    productId: number
    quantity: number
    price: number
    unit: string
  }>
}

/**
 * 供应商列表请求参数
 */
export interface SupplierListParams {
  page?: number
  size?: number
  category?: string
  status?: string
  keyword?: string
}

/**
 * 采购统计接口
 */
export interface PurchaseStats {
  totalOrders: number
  totalAmount: number
  pendingOrders: number
  completedOrders: number
  monthAmount: number
}

/**
 * 获取采购订单列表
 * @param params 查询参数
 * @returns 采购订单列表
 */
export const getPurchaseOrderList = (params?: PurchaseOrderListParams) => {
  return request<PurchaseOrder[]>({
    url: '/api/merchant/purchase/orders',
    method: 'GET',
    data: params
  })
}

/**
 * 获取采购订单详情
 * @param id 采购订单 ID
 * @returns 采购订单详情
 */
export const getPurchaseOrderDetail = (id: number) => {
  return request<PurchaseOrder>({
    url: `/api/merchant/purchase/orders/${id}`,
    method: 'GET'
  })
}

/**
 * 创建采购订单
 * @param data 采购订单数据
 * @returns 采购订单 ID
 */
export const createPurchaseOrder = (data: CreatePurchaseOrderParams) => {
  return request<number>({
    url: '/api/merchant/purchase/orders',
    method: 'POST',
    data
  })
}

/**
 * 更新采购订单
 * @param id 采购订单 ID
 * @param data 更新数据
 * @returns 成功标识
 */
export const updatePurchaseOrder = (id: number, data: UpdatePurchaseOrderParams) => {
  return request<boolean>({
    url: `/api/merchant/purchase/orders/${id}`,
    method: 'PUT',
    data
  })
}

/**
 * 删除采购订单
 * @param id 采购订单 ID
 * @returns 成功标识
 */
export const deletePurchaseOrder = (id: number) => {
  return request<boolean>({
    url: `/api/merchant/purchase/orders/${id}`,
    method: 'DELETE'
  })
}

/**
 * 提交采购订单
 * @param id 采购订单 ID
 * @returns 成功标识
 */
export const submitPurchaseOrder = (id: number) => {
  return request<boolean>({
    url: `/api/merchant/purchase/orders/${id}/submit`,
    method: 'POST'
  })
}

/**
 * 审批采购订单
 * @param id 采购订单 ID
 * @returns 成功标识
 */
export const approvePurchaseOrder = (id: number) => {
  return request<boolean>({
    url: `/api/merchant/purchase/orders/${id}/approve`,
    method: 'POST'
  })
}

/**
 * 取消采购订单
 * @param id 采购订单 ID
 * @returns 成功标识
 */
export const cancelPurchaseOrder = (id: number) => {
  return request<boolean>({
    url: `/api/merchant/purchase/orders/${id}/cancel`,
    method: 'POST'
  })
}

/**
 * 获取供应商列表
 * @param params 查询参数
 * @returns 供应商列表
 */
export const getSupplierList = (params?: SupplierListParams) => {
  return request<Supplier[]>({
    url: '/api/merchant/purchase/suppliers',
    method: 'GET',
    data: params
  })
}

/**
 * 获取供应商详情
 * @param id 供应商 ID
 * @returns 供应商详情
 */
export const getSupplierDetail = (id: number) => {
  return request<Supplier>({
    url: `/api/merchant/purchase/suppliers/${id}`,
    method: 'GET'
  })
}

/**
 * 创建供应商
 * @param data 供应商数据
 * @returns 供应商 ID
 */
export const createSupplier = (data: Partial<Supplier>) => {
  return request<number>({
    url: '/api/merchant/purchase/suppliers',
    method: 'POST',
    data
  })
}

/**
 * 更新供应商
 * @param id 供应商 ID
 * @param data 更新数据
 * @returns 成功标识
 */
export const updateSupplier = (id: number, data: Partial<Supplier>) => {
  return request<boolean>({
    url: `/api/merchant/purchase/suppliers/${id}`,
    method: 'PUT',
    data
  })
}

/**
 * 删除供应商
 * @param id 供应商 ID
 * @returns 成功标识
 */
export const deleteSupplier = (id: number) => {
  return request<boolean>({
    url: `/api/merchant/purchase/suppliers/${id}`,
    method: 'DELETE'
  })
}

/**
 * 获取采购统计
 * @returns 采购统计数据
 */
export const getPurchaseStats = () => {
  return request<PurchaseStats>({
    url: '/api/merchant/purchase/stats',
    method: 'GET'
  })
}

/**
 * 获取供应商分类列表
 * @returns 分类列表
 */
export const getSupplierCategories = () => {
  return request<Array<{ value: string; label: string }>>({
    url: '/api/merchant/purchase/suppliers/categories',
    method: 'GET'
  })
}

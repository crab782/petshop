import request from '@/utils/request'

/**
 * 销售订单接口
 */
export interface SalesOrder {
  id: number
  orderNo: string
  customerId: number
  customerName: string
  customerPhone?: string
  totalAmount: number
  discountAmount: number
  payAmount: number
  status: 'pending' | 'processing' | 'completed' | 'cancelled' | 'refunded'
  statusName: string
  paymentMethod?: string
  paymentStatus: 'unpaid' | 'partial' | 'paid' | 'refunded'
  paymentStatusName: string
  operatorId: number
  operatorName: string
  remark?: string
  createTime: string
  payTime?: string
  items: SalesOrderItem[]
}

/**
 * 销售订单商品明细
 */
export interface SalesOrderItem {
  id: number
  productId: number
  productName: string
  sku: string
  quantity: number
  price: number
  totalAmount: number
  unit: string
}

/**
 * 销售统计接口
 */
export interface SalesStats {
  totalOrders: number
  totalAmount: number
  todayOrders: number
  todayAmount: number
  monthOrders: number
  monthAmount: number
  averageOrderValue: number
  completionRate: number
}

/**
 * 销售趋势数据
 */
export interface SalesTrendData {
  date: string
  orders: number
  amount: number
  customers: number
}

/**
 * 商品销售排行数据
 */
export interface ProductSalesRanking {
  productId: number
  productName: string
  productImage?: string
  quantity: number
  amount: number
  rank: number
}

/**
 * 客户分析数据
 */
export interface CustomerAnalysis {
  totalCustomers: number
  newCustomers: number
  repeatCustomers: number
  vipCustomers: number
  averageOrderValue: number
  customerValueData: Array<{
    level: string
    count: number
    amount: number
  }>
}

/**
 * 销售分析数据
 */
export interface SalesAnalysis {
  stats: SalesStats
  trendData: SalesTrendData[]
  categoryData: Array<{
    categoryId: number
    categoryName: string
    amount: number
    percentage: number
  }>
  productRanking: ProductSalesRanking[]
  customerAnalysis: CustomerAnalysis
}

/**
 * 销售订单列表请求参数
 */
export interface SalesOrderListParams {
  page?: number
  size?: number
  status?: string
  paymentStatus?: string
  keyword?: string
  startDate?: string
  endDate?: string
  customerId?: number
}

/**
 * 销售趋势请求参数
 */
export interface SalesTrendParams {
  timeRange: 'day' | 'week' | 'month' | 'quarter' | 'year'
  startDate?: string
  endDate?: string
}

/**
 * 获取销售订单列表
 * @param params 查询参数
 * @returns 销售订单列表
 */
export const getSalesOrderList = (params?: SalesOrderListParams) => {
  return request<SalesOrder[]>({
    url: '/api/merchant/sales/orders',
    method: 'GET',
    data: params
  })
}

/**
 * 获取销售订单详情
 * @param id 销售订单 ID
 * @returns 销售订单详情
 */
export const getSalesOrderDetail = (id: number) => {
  return request<SalesOrder>({
    url: `/api/merchant/sales/orders/${id}`,
    method: 'GET'
  })
}

/**
 * 获取销售统计
 * @returns 销售统计数据
 */
export const getSalesStats = () => {
  return request<SalesStats>({
    url: '/api/merchant/sales/stats',
    method: 'GET'
  })
}

/**
 * 获取销售分析数据
 * @param timeRange 时间范围
 * @returns 销售分析数据
 */
export const getSalesAnalysis = (timeRange: 'day' | 'week' | 'month' | 'quarter' | 'year' = 'month') => {
  return request<SalesAnalysis>({
    url: '/api/merchant/sales/analysis',
    method: 'GET',
    data: { timeRange }
  })
}

/**
 * 获取销售趋势数据
 * @param params 趋势参数
 * @returns 销售趋势数据
 */
export const getSalesTrend = (params: SalesTrendParams) => {
  return request<SalesTrendData[]>({
    url: '/api/merchant/sales/trend',
    method: 'GET',
    data: params
  })
}

/**
 * 获取商品销售排行
 * @param timeRange 时间范围
 * @param limit 返回数量
 * @returns 商品销售排行
 */
export const getProductSalesRanking = (timeRange: 'day' | 'week' | 'month' | 'quarter' | 'year' = 'month', limit: number = 10) => {
  return request<ProductSalesRanking[]>({
    url: '/api/merchant/sales/product-ranking',
    method: 'GET',
    data: { timeRange, limit }
  })
}

/**
 * 获取客户分析数据
 * @returns 客户分析数据
 */
export const getCustomerAnalysis = () => {
  return request<CustomerAnalysis>({
    url: '/api/merchant/sales/customer-analysis',
    method: 'GET'
  })
}

/**
 * 获取分类销售数据
 * @param timeRange 时间范围
 * @returns 分类销售数据
 */
export const getCategorySales = (timeRange: 'day' | 'week' | 'month' | 'quarter' | 'year' = 'month') => {
  return request<Array<{
    categoryId: number
    categoryName: string
    amount: number
    orders: number
    percentage: number
  }>>({
    url: '/api/merchant/sales/category-sales',
    method: 'GET',
    data: { timeRange }
  })
}

/**
 * 完成销售订单
 * @param id 销售订单 ID
 * @returns 成功标识
 */
export const completeSalesOrder = (id: number) => {
  return request<boolean>({
    url: `/api/merchant/sales/orders/${id}/complete`,
    method: 'POST'
  })
}

/**
 * 取消销售订单
 * @param id 销售订单 ID
 * @param reason 取消原因
 * @returns 成功标识
 */
export const cancelSalesOrder = (id: number, reason: string) => {
  return request<boolean>({
    url: `/api/merchant/sales/orders/${id}/cancel`,
    method: 'POST',
    data: { reason }
  })
}

/**
 * 退款销售订单
 * @param id 销售订单 ID
 * @param reason 退款原因
 * @param amount 退款金额
 * @returns 成功标识
 */
export const refundSalesOrder = (id: number, reason: string, amount?: number) => {
  return request<boolean>({
    url: `/api/merchant/sales/orders/${id}/refund`,
    method: 'POST',
    data: { reason, amount }
  })
}

/**
 * 导出销售订单
 * @param params 导出参数
 * @returns 导出文件 URL
 */
export const exportSalesOrders = (params?: SalesOrderListParams) => {
  return request<string>({
    url: '/api/merchant/sales/orders/export',
    method: 'POST',
    data: params
  })
}

import { api } from './axios'
import type { ProductOrder, OrderDetail } from './user'

export type { OrderDetail } from './user'

export interface OrderQuery {
  status?: string
  keyword?: string
  startDate?: string
  endDate?: string
  page?: number
  pageSize?: number
}

export interface OrderListResponse {
  total: number
  data: ProductOrder[]
  totalPages: number
  pageSize: number
  page: number
}

export const getOrders = (params?: OrderQuery) => {
  return api.get<OrderListResponse>('/api/user/orders', { params })
}

export const getOrderById = (id: number) => {
  return api.get<OrderDetail>(`/api/user/orders/${id}`)
}

export const cancelOrder = (id: number) => {
  return api.put(`/api/user/orders/${id}/cancel`)
}

export const refundOrder = (id: number, reason: string) => {
  return api.post(`/api/user/orders/${id}/refund`, { reason })
}

export const confirmReceiveOrder = (id: number) => {
  return api.put(`/api/user/orders/${id}/confirm`)
}

export const deleteOrder = (id: number) => {
  return api.delete(`/api/user/orders/${id}`)
}

export const batchCancelOrders = (ids: number[]) => {
  return api.put('/api/user/orders/batch-cancel', { ids })
}

export const batchDeleteOrders = (ids: number[]) => {
  return api.delete('/api/user/orders/batch-delete', { data: { ids } })
}

export const payOrder = (orderId: number, payMethod: string) => {
  return api.post('/api/user/orders/' + orderId + '/pay', { payMethod })
}

export interface PayStatusResponse {
  orderId: number
  payStatus: 'pending' | 'paying' | 'success' | 'failed'
  payTime?: string
  transactionId?: string
}

export const getPayStatus = (orderId: number) => {
  return api.get<PayStatusResponse>(`/api/user/orders/${orderId}/pay/status`)
}

export interface OrderPreview {
  items: {
    productId: number
    productName: string
    productImage: string
    price: number
    quantity: number
    subtotal: number
  }[]
  productTotal: number
  shippingFee: number
  discount: number
  totalAmount: number
}

export const previewOrder = (items: { productId: number; quantity: number }[]) => {
  return api.post<OrderPreview>('/api/user/orders/preview', { items })
}

export interface CreateOrderItem {
  productId: number
  quantity: number
  price?: number
}

export interface CreateOrderRequest {
  productId?: number
  addressId?: number
  quantity?: number
  paymentMethod?: string
  remark?: string
  deliveryMethod?: string
  tradeMode?: string
  prescriptionUrl?: string
  customInfo?: string
  specialAttributes?: string
  items?: CreateOrderItem[]
}

export const createOrder = (data: CreateOrderRequest) => {
  return api.post<{ orderId?: number; orderNo?: string; id?: number }>('/api/user/orders', data)
}

export interface MerchantOrderQuery {
  status?: string
  startDate?: string
  endDate?: string
  page?: number
  pageSize?: number
}

export interface MerchantOrder {
  id: number
  orderNo: string
  customerName: string
  customerPhone: string
  totalPrice: number
  status: string
  createTime: string
  payTime?: string
  shipTime?: string
  completeTime?: string
  items: OrderItem[]
  address: ShippingAddress
  logisticsCompany?: string
  trackingNumber?: string
}

export interface OrderItem {
  productId: number
  productName: string
  productImage?: string
  price: number
  quantity: number
  subtotal: number
}

export interface ShippingAddress {
  name: string
  phone: string
  province: string
  city: string
  district: string
  detailAddress: string
}

export const getMerchantOrders = (params?: MerchantOrderQuery) => {
  return api.get<OrderListResponse>('/api/merchant/orders', { params })
}

export const getMerchantOrderDetail = (id: number) => {
  return api.get<MerchantOrder>(`/api/merchant/orders/${id}`)
}

export const shipOrder = (id: number, logisticsCompany: string, trackingNumber: string) => {
  return api.put(`/api/merchant/orders/${id}/ship`, { logisticsCompany, trackingNumber })
}

export interface OrderStats {
  totalOrders: number
  pendingOrders: number
  completedOrders: number
  cancelledOrders: number
  totalRevenue: number
  trendData: { date: string; count: number; revenue: number }[]
}

export const getOrderStats = (startDate?: string, endDate?: string) => {
  return api.get<OrderStats>('/api/merchant/orders/stats', { params: { startDate, endDate } })
}

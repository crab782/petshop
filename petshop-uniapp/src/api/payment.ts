import { get, post } from '@/utils/request'

/**
 * 支付方式
 */
export interface PaymentMethod {
  code: string
  name: string
  description: string
  icon?: string
  enabled: boolean
}

/**
 * 支付请求参数
 */
export interface PaymentRequest {
  orderId: string
  outTradeNo?: string
  subject: string
  body?: string
  amount: number
  currency?: string
  paymentMethod: string
  paymentType: string
  notifyUrl?: string
  returnUrl?: string
  clientIp?: string
  userId?: string
  merchantId?: string
  extraParams?: Record<string, any>
}

/**
 * 支付结果
 */
export interface PaymentResult {
  success: boolean
  code?: string
  message?: string
  orderId: string
  outTradeNo?: string
  transactionId?: string
  status: string
  amount?: number
  currency?: string
  paymentMethod?: string
  payUrl?: string
  qrCode?: string
  prepayId?: string
  extraData?: Record<string, any>
  payTime?: string
  expireTime?: string
}

/**
 * 退款请求参数
 */
export interface RefundRequest {
  orderId: string
  outTradeNo?: string
  transactionId?: string
  refundId?: string
  totalAmount: number
  refundAmount: number
  reason?: string
  notifyUrl?: string
  extraParams?: Record<string, any>
}

/**
 * 退款结果
 */
export interface RefundResult {
  success: boolean
  code?: string
  message?: string
  refundId?: string
  outRefundNo?: string
  transactionId?: string
  refundAmount?: number
  totalAmount?: number
  refundStatus?: string
  refundTime?: string
  extraData?: Record<string, any>
}

/**
 * 支付状态
 */
export interface PayStatus {
  orderId: string
  payStatus: 'pending' | 'paying' | 'success' | 'failed'
  payTime?: string
  transactionId?: string
  amount?: number
  paymentMethod?: string
}

/**
 * 创建订单
 * @param data 订单信息
 * @returns 订单信息
 */
export const createOrder = (data: {
  items: { productId: number; quantity: number }[]
  addressId: number
  remark?: string
}) => {
  return post<{ orderId: string; orderNo: string; totalPrice: number }>('/api/user/orders', data)
}

/**
 * 发起支付
 * @param orderId 订单 ID
 * @param payMethod 支付方式
 * @returns 支付结果
 */
export const pay = (orderId: number | string, payMethod: string) => {
  return post<PaymentResult>(`/api/user/orders/${orderId}/pay`, { payMethod })
}

/**
 * 查询支付状态
 * @param orderId 订单 ID
 * @returns 支付状态
 */
export const query = (orderId: number | string) => {
  return get<PayStatus>(`/api/user/orders/${orderId}/pay/status`)
}

/**
 * 申请退款
 * @param orderId 订单 ID
 * @param reason 退款原因
 * @param refundAmount 退款金额（可选，默认为订单全额）
 * @returns 退款结果
 */
export const refund = (orderId: number | string, reason: string, refundAmount?: number) => {
  return post<RefundResult>(`/api/user/orders/${orderId}/refund`, { reason, refundAmount })
}

/**
 * 获取可用支付方式
 * @returns 支付方式列表
 */
export const getPaymentMethods = () => {
  return get<PaymentMethod[]>('/api/payment/methods')
}

/**
 * 查询订单支付信息
 * @param orderId 订单 ID
 * @returns 支付信息
 */
export const getPaymentInfo = (orderId: number | string) => {
  return get<PaymentResult>(`/api/payment/order/${orderId}`)
}

export default {
  createOrder,
  pay,
  query,
  refund,
  getPaymentMethods,
  getPaymentInfo
}

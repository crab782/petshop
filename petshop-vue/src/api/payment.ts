import request from '@/utils/request'

export interface PaymentMethod {
  code: string
  name: string
  description: string
}

export interface PaymentType {
  code: string
  name: string
}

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
  expireTime?: Date
  extraParams?: Record<string, string>
  openid?: string
}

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
  extraData?: Record<string, string>
  payTime?: Date
  expireTime?: Date
  buyerId?: string
  buyerAccount?: string
}

export interface RefundRequest {
  orderId: string
  outTradeNo?: string
  transactionId?: string
  refundId?: string
  outRefundNo?: string
  totalAmount: number
  refundAmount: number
  reason?: string
  notifyUrl?: string
  userId?: string
  merchantId?: string
  extraParams?: Record<string, string>
}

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
  refundTime?: Date
  extraData?: Record<string, string>
}

export interface PaymentCallback {
  orderId: string
  outTradeNo?: string
  transactionId?: string
  status: string
  amount?: number
  currency?: string
  paymentMethod?: string
  buyerId?: string
  buyerAccount?: string
  payTime?: Date
  rawCallbackData?: string
  extraData?: Record<string, string>
  signatureValid?: boolean
}

export const paymentApi = {
  createPayment(data: PaymentRequest): Promise<PaymentResult> {
    return request.post('/api/payment/create', data)
  },

  queryPayment(orderId: string, outTradeNo?: string, method?: string): Promise<PaymentResult> {
    return request.get('/api/payment/query', {
      params: { orderId, outTradeNo, method }
    })
  },

  refund(data: RefundRequest, method?: string): Promise<RefundResult> {
    return request.post('/api/payment/refund', data, {
      params: { method }
    })
  },

  closePayment(orderId: string, outTradeNo?: string, method?: string): Promise<boolean> {
    return request.post('/api/payment/close', null, {
      params: { orderId, outTradeNo, method }
    })
  },

  getEnabledPaymentMethods(): Promise<PaymentMethod[]> {
    return request.get('/api/payment/methods')
  }
}

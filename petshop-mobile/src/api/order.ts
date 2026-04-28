import { request } from '../utils/request'
import type { Order, PaginationParams, PaginationResult } from '../types'

export const orderApi = {
  getList(params: PaginationParams & { status?: number }) {
    return request.get<PaginationResult<Order>>('/mobile/order/list', params)
  },

  getDetail(orderNo: string) {
    return request.get<Order>(`/mobile/order/${orderNo}`)
  },

  create(data: { serviceId: number; petId?: number; appointmentTime?: string; remark?: string }) {
    return request.post<{ orderNo: string; payAmount: number }>('/mobile/order/create', data)
  },

  pay(orderNo: string, paymentMethod: string = 'wechat') {
    return request.post<{ payParams: any }>('/mobile/order/pay', { orderNo, paymentMethod })
  },

  cancel(orderNo: string, reason: string) {
    return request.post('/mobile/order/cancel', { orderNo, reason })
  },

  refund(orderNo: string, reason: string) {
    return request.post('/mobile/order/refund', { orderNo, reason })
  },

  confirm(orderNo: string) {
    return request.post('/mobile/order/confirm', { orderNo })
  },

  review(orderNo: string, data: { rating: number; content: string; images?: string[] }) {
    return request.post('/mobile/order/review', { orderNo, ...data })
  },
}

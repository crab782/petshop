import { get, post } from '@/utils/request'
import type { Order } from '@/types'

export function createOrder(data: { cartItemIds: number[]; addressId: number; remark?: string }) {
  return post<Order>('/api/orders', data)
}

export function getOrderList(params?: { status?: string; page?: number; size?: number }) {
  return get<{ list: Order[]; total: number }>('/api/orders', params)
}

export function getOrderDetail(id: number) {
  return get<Order>(`/api/orders/${id}`)
}

export function cancelOrder(id: number) {
  return post(`/api/orders/${id}/cancel`)
}

export function payOrder(id: number, payMethod: string) {
  return post<{ payUrl: string }>(`/api/orders/${id}/pay`, { payMethod })
}

export function confirmReceive(id: number) {
  return post(`/api/orders/${id}/confirm`)
}

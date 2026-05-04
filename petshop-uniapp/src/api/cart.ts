import { get, post, del } from '@/utils/request'
import type { CartItem } from '@/types'

export function getCartList() {
  return get<CartItem[]>('/api/cart')
}

export function addToCart(data: { productId: number; quantity: number }) {
  return post<CartItem>('/api/cart', data)
}

export function updateCartItem(id: number, data: { quantity?: number; selected?: boolean }) {
  return post<CartItem>(`/api/cart/${id}`, data)
}

export function removeFromCart(id: number) {
  return del(`/api/cart/${id}`)
}

export function clearCart() {
  return del('/api/cart')
}

export function getCartCount() {
  return get<{ count: number }>('/api/cart/count')
}

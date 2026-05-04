import { get, post, put, del } from '@/utils/request'
import type { Pet, Appointment, Service, MerchantInfo, MerchantReview, Product, Address, Review, CartItem, Order, HomeStats, Activity } from '@/types'

export const getUserPets = () => {
  return get<Pet[]>('/api/user/pets')
}

export const getPetById = (id: number) => {
  return get<Pet>(`/api/user/pets/${id}`)
}

export const addPet = (data: Omit<Pet, 'id' | 'userId'>) => {
  return post<Pet>('/api/user/pets', data)
}

export const updatePet = (id: number, data: Partial<Pet>) => {
  return put<Pet>(`/api/user/pets/${id}`, data)
}

export const deletePet = (id: number) => {
  return del(`/api/user/pets/${id}`)
}

export const getUserAppointments = (params?: {
  status?: string
  keyword?: string
  page?: number
  pageSize?: number
}) => {
  return get<{ total: number; data: Appointment[]; totalPages: number; page: number }>('/api/user/appointments', params)
}

export const cancelAppointment = (id: number) => {
  return put(`/api/user/appointments/${id}/cancel`)
}

export const createAppointment = (data: {
  serviceId: number
  petId: number
  appointmentTime: string
  notes?: string
}) => {
  return post('/api/user/appointments', data)
}

export const getServices = (params?: { type?: string; serviceType?: string }) => {
  return get<Service[]>('/api/services', params)
}

export const getServiceById = (id: number) => {
  return get<Service>(`/api/services/${id}`)
}

export const getServicesByKeyword = (keyword: string) => {
  return get<Service[]>('/api/services/search', { keyword })
}

export const getMerchantInfo = (id: number) => {
  return get<MerchantInfo>(`/api/merchant/${id}`)
}

export const getMerchantServices = (id: number) => {
  return get<Service[]>(`/api/merchant/${id}/services`)
}

export const getMerchantProducts = (id: number) => {
  return get<Product[]>(`/api/merchant/${id}/products`)
}

export const getMerchantReviews = (id: number) => {
  return get<MerchantReview[]>(`/api/merchant/${id}/reviews`)
}

export const addFavorite = (merchantId: number) => {
  return post('/api/user/favorites', { merchantId })
}

export const removeFavorite = (merchantId: number) => {
  return del(`/api/user/favorites/${merchantId}`)
}

export const getProducts = (params?: { name?: string; categoryId?: string; page?: number; pageSize?: number }) => {
  return get<Product[]>('/api/products', params)
}

export const getProductById = (id: number) => {
  return get<Product>(`/api/products/${id}`)
}

export const searchProducts = (keyword: string) => {
  return get<Product[]>('/api/products/search', { keyword })
}

export const searchServices = (keyword: string) => {
  return get<Service[]>('/api/services/search', { keyword })
}

export const getAddresses = () => {
  return get<Address[]>('/api/user/addresses')
}

export const addAddress = (data: Omit<Address, 'id' | 'userId'>) => {
  return post<Address>('/api/user/addresses', data)
}

export const updateAddress = (id: number, data: Partial<Address>) => {
  return put<Address>(`/api/user/addresses/${id}`, data)
}

export const deleteAddress = (id: number) => {
  return del(`/api/user/addresses/${id}`)
}

export const setDefaultAddress = (id: number) => {
  return put(`/api/user/addresses/${id}/default`)
}

export const getCart = () => {
  return get<CartItem[]>('/api/user/cart')
}

export const addToCart = (data: { productId: number; quantity: number }) => {
  return post('/api/user/cart', data)
}

export const updateCartItem = (cartId: number, quantity: number) => {
  return put('/api/user/cart', { cartId, quantity })
}

export const removeFromCart = (id: number) => {
  return del(`/api/user/cart/${id}`)
}

export const getOrders = (params?: {
  status?: string
  keyword?: string
  page?: number
  pageSize?: number
}) => {
  return get<{ total: number; data: Order[]; totalPages: number; page: number }>('/api/user/orders', params)
}

export const getOrderById = (id: number) => {
  return get<Order>(`/api/user/orders/${id}`)
}

export const createOrder = (data: { items: { productId: number; quantity: number }[]; addressId: number; remark?: string }) => {
  return post<{ orderId: number; orderNo: string }>('/api/user/orders', data)
}

export const payOrder = (orderId: number, payMethod: string) => {
  return post(`/api/user/orders/${orderId}/pay`, { payMethod })
}

export const cancelOrder = (id: number) => {
  return put(`/api/user/orders/${id}/cancel`)
}

export const confirmReceiveOrder = (id: number) => {
  return put(`/api/user/orders/${id}/confirm`)
}

export const deleteOrder = (id: number) => {
  return del(`/api/user/orders/${id}`)
}

export const getUserReviews = (params?: { type?: string; startDate?: string; endDate?: string }) => {
  return get<Review[]>('/api/user/reviews', params)
}

export const addReview = (data: Review) => {
  return post('/api/user/reviews', data)
}

export const getHomeStats = () => {
  return get<HomeStats>('/api/user/home/stats')
}

export const getRecentActivities = (limit?: number) => {
  return get<Activity[]>('/api/user/home/activities', { limit })
}

export const getRecommendedServices = (limit?: number) => {
  return get<Service[]>('/api/services/recommended', { limit })
}

export const getMerchantList = (params?: {
  name?: string
  minRating?: number
  page?: number
  pageSize?: number
}) => {
  return get<{ data: MerchantInfo[]; total: number }>('/api/merchants', params)
}

export const getProductReviews = (productId: number) => {
  return get<Review[]>(`/api/products/${productId}/reviews`)
}

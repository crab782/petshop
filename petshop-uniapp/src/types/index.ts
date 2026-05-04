export interface ApiResponse<T = any> {
  code: number
  message: string
  data: T
}

export interface UserInfo {
  id: number
  username: string
  email?: string
  phone?: string
  avatar?: string
  nickname?: string
  role?: string
  createdAt?: string
  [key: string]: any
}

export interface Product {
  id: number
  name: string
  price: number
  originalPrice?: number
  image?: string
  description?: string
  stock: number
  sales?: number
  categoryId?: number
  merchantId: number
  merchantName?: string
  type?: 'live_pet' | 'pet_supplies'
  rating?: number
  status?: 'enabled' | 'disabled'
  petBreed?: string
  petGender?: 'male' | 'female'
  [key: string]: any
}

export interface Category {
  id: number
  name: string
  icon?: string
  parentId?: number
  children?: Category[]
  [key: string]: any
}

export interface CartItem {
  id: number
  productId: number
  productName: string
  productImage?: string
  price: number
  quantity: number
  merchantId: number
  merchantName: string
  productType?: 'live_pet' | 'pet_supplies'
  petBreed?: string
  petGender?: 'male' | 'female'
  selected?: boolean
  [key: string]: any
}

export interface Order {
  id: number
  orderNo: string
  status: string
  totalAmount: number
  payAmount?: number
  createTime: string
  payTime?: string
  shipTime?: string
  completeTime?: string
  cancelTime?: string
  items: OrderItem[]
  address?: OrderAddress
  remark?: string
  [key: string]: any
}

export interface OrderItem {
  id: number
  productId: number
  productName: string
  productImage: string
  price: number
  quantity: number
  subtotal: number
}

export interface OrderAddress {
  name: string
  phone: string
  address: string
}

export interface Pet {
  id: number
  name: string
  type: string
  breed?: string
  age?: number
  gender?: string
  avatar?: string
  description?: string
  weight?: number
  userId: number
  [key: string]: any
}

export interface Appointment {
  id: number
  userId: number
  serviceId: number
  merchantId: number
  serviceName: string
  merchantName: string
  appointmentTime: string
  status: string
  notes?: string
  totalPrice?: number
  petId?: number
  petName?: string
  createdAt?: string
  updatedAt?: string
}

export interface Service {
  id: number
  name: string
  description?: string
  price: number
  duration?: number
  image?: string
  merchantId: number
  merchantName: string
  category?: string
  rating?: number
  reviewCount?: number
  status?: 'enabled' | 'disabled'
  serviceType?: 'grooming' | 'medical' | 'boarding' | 'training' | 'transportation' | 'funeral' | 'other'
  maxCapacity?: number
  availableCapacity?: number
  distance?: number
  requirements?: string
  [key: string]: any
}

export interface MerchantInfo {
  id: number
  name: string
  logo?: string
  contact?: string
  phone?: string
  address?: string
  description?: string
  rating?: number
  reviewCount?: number
  serviceCount?: number
  productCount?: number
  isFavorited?: boolean
  [key: string]: any
}

export interface MerchantReview {
  id: number
  userId: number
  userName: string
  merchantId: number
  rating: number
  content: string
  createTime: string
}

export interface Address {
  id?: number
  userId?: number
  contactName: string
  phone: string
  province: string
  city: string
  district: string
  detailAddress: string
  isDefault: boolean
}

export interface Review {
  id?: number
  appointmentId: number
  merchantId: number
  serviceId: number
  rating: number
  comment: string
  createdAt?: string
}

export interface HomeStats {
  petCount: number
  pendingAppointments: number
  reviewCount: number
}

export interface Activity {
  id: number
  type: 'appointment' | 'review' | 'order'
  title: string
  time: string
  status: string
  statusColor: string
  relatedId?: number
}

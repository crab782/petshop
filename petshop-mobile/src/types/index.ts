export interface ApiResponse<T = any> {
  code: number
  message: string
  data: T
}

export interface User {
  id: number
  username: string
  nickname: string
  phone: string
  avatar: string
  email: string
  gender: number
  birthday: string
  createTime: string
}

export interface Pet {
  id: number
  userId: number
  name: string
  type: string
  breed: string
  gender: number
  birthday: string
  weight: number
  avatar: string
  notes: string
  createTime: string
}

export interface Address {
  id: number
  userId: number
  receiverName: string
  receiverPhone: string
  province: string
  city: string
  district: string
  detailAddress: string
  isDefault: boolean
  createTime: string
}

export interface Service {
  id: number
  shopId: number
  shopName: string
  categoryId: number
  categoryName: string
  name: string
  description: string
  price: number
  originalPrice: number
  duration: number
  image: string
  images: string[]
  salesCount: number
  rating: number
  status: number
}

export interface Appointment {
  id: number
  orderNo: string
  userId: number
  serviceId: number
  serviceName: string
  shopId: number
  shopName: string
  petId: number
  petName: string
  appointmentTime: string
  status: number
  statusText: string
  technicianName: string
  remark: string
  createTime: string
}

export interface Order {
  id: number
  orderNo: string
  userId: number
  totalAmount: number
  payAmount: number
  discountAmount: number
  status: number
  statusText: string
  paymentMethod: string
  paymentTime: string
  items: OrderItem[]
  createTime: string
}

export interface OrderItem {
  id: number
  orderId: number
  serviceId: number
  serviceName: string
  serviceImage: string
  price: number
  quantity: number
  amount: number
}

export interface Message {
  id: number
  userId: number
  title: string
  content: string
  type: number
  isRead: boolean
  createTime: string
}

export interface LoginParams {
  phone?: string
  code?: string
  username?: string
  password?: string
  loginType: 'phone' | 'password' | 'wechat'
}

export interface LoginResult {
  token: string
  refreshToken: string
  expiresIn: number
  user: User
}

export interface PaginationParams {
  page: number
  pageSize: number
}

export interface PaginationResult<T> {
  list: T[]
  total: number
  page: number
  pageSize: number
  totalPages: number
}

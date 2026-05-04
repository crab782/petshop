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
  [key: string]: any
}

export interface Product {
  id: number
  name: string
  price: number
  originalPrice?: number
  image: string
  description?: string
  stock: number
  sales: number
  categoryId: number
  merchantId: number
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
  product: Product
  quantity: number
  selected: boolean
  [key: string]: any
}

export interface Order {
  id: number
  orderNo: string
  status: string
  totalAmount: number
  payAmount: number
  createTime: string
  items: OrderItem[]
  [key: string]: any
}

export interface OrderItem {
  id: number
  productId: number
  productName: string
  productImage: string
  price: number
  quantity: number
  [key: string]: any
}

export interface Pet {
  id: number
  name: string
  type: string
  breed?: string
  age?: number
  gender?: string
  avatar?: string
  [key: string]: any
}

export interface Appointment {
  id: number
  serviceId: number
  serviceName: string
  petId: number
  petName: string
  appointmentTime: string
  status: string
  merchantId: number
  merchantName: string
  [key: string]: any
}

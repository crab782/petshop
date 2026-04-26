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
  bodyType?: string
  furColor?: string
  personality?: string
  userId: number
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
  createdAt?: string
  updatedAt?: string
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

export interface Favorite {
  id: number
  userId: number
  merchantId: number
  createTime: string
}

export interface Product {
  id: number
  name: string
  description?: string
  price: number
  stock: number
  merchantId: number
  merchantName?: string
  image?: string
  category?: string
  categoryId?: number
  sales?: number
  rating?: number
  status?: 'enabled' | 'disabled'
  createdAt?: string
  type?: 'live_pet' | 'pet_supplies'
  petType?: string
  petTypeId?: number
  petBreed?: string
  petGender?: 'male' | 'female'
  birthDate?: string
  vaccinationRecords?: string
  dewormingRecords?: string
  quarantineCertificate?: string
  chipNumber?: string
  parentInfo?: string
  deliveryMethod?: 'logistics' | 'pickup'
  deliveryMethods?: string
  neutered?: boolean
  bloodlineGrade?: string
  appearanceDescription?: string
  actualPhotos?: string
  shortVideoUrl?: string
  detailedDescription?: string
  weight?: number
  coatColor?: string
  coatPattern?: string
  tradeMode?: 'retail' | 'wholesale' | 'auction' | 'crowdfunding'
  expiryDate?: string
  isNearExpiry?: boolean
  prescriptionRequired?: boolean
  purchaseLimit?: number
  restrictedRegions?: string
  sizeOptions?: string
  customFields?: string
  secondHandCondition?: string
  auctionConfig?: string
  crowdfundingConfig?: string
}

export interface MerchantInfo {
  id: number
  name: string
  logo?: string
  contact?: string
  contactPerson?: string
  phone?: string
  email?: string
  address?: string
  description?: string
  rating?: number
  reviewCount?: number
  serviceCount?: number
  productCount?: number
  status?: 'pending' | 'approved' | 'rejected' | 'disabled'
  isFavorited?: boolean
  createdAt?: string
  updatedAt?: string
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
  category?: string
  categoryId?: number
  expiryDate?: string
  isNearExpiry?: boolean
  prescriptionRequired?: boolean
  prescriptionUploaded?: boolean
  prescriptionImage?: string
  purchaseLimit?: number
  restrictedRegions?: string
  customFields?: string
  customInfo?: string
  customInfoFilled?: boolean
  coldChain?: boolean
  largeSize?: boolean
}

export interface ProductOrder {
  id: number
  orderNo?: string
  productName: string
  merchantName: string
  quantity: number
  totalPrice: number
  status: string
  orderTime: string
  orderType?: 'live_pet' | 'regular'
  category?: string
  tradeMode?: 'retail' | 'wholesale' | 'auction' | 'crowdfunding'
  deliveryMethod?: 'logistics' | 'pickup' | 'express'
  breedName?: string
  prescriptionStatus?: 'pending' | 'approved' | 'rejected'
  verificationCode?: string
}

export interface OrderDetail {
  id: number
  orderNo: string
  status: string
  createTime: string
  payTime?: string
  shipTime?: string
  completeTime?: string
  cancelTime?: string
  totalPrice: number
  freight: number
  payMethod?: string
  remark?: string
  items: OrderItem[]
  address: OrderAddress
  timeline?: OrderTimelineItem[]
  logisticsCompany?: string
  trackingNumber?: string
  orderType?: 'live_pet' | 'regular'
  category?: string
  tradeMode?: 'retail' | 'wholesale' | 'auction' | 'crowdfunding'
  deliveryMethod?: 'logistics' | 'pickup' | 'express'
  prescriptionRequired?: boolean
  prescriptionStatus?: 'pending' | 'approved' | 'rejected'
  prescriptionImage?: string
  verificationCode?: string
  merchantName?: string
  merchantAddress?: string
  auctionConfig?: string
  auctionCurrentPrice?: number
  auctionBidCount?: number
  auctionStartPrice?: number
  auctionDeposit?: number
  crowdfundingConfig?: string
  crowdfundingCurrentAmount?: number
  crowdfundingTargetAmount?: number
  crowdfundingBackerCount?: number
  specialAttributes?: string[]
  expiryDate?: string
  isNearExpiry?: boolean
  coldChain?: boolean
  customInfo?: string
  adoptionInfo?: string
}

export interface OrderItem {
  id: number
  productId: number
  productName: string
  productImage?: string
  price: number
  quantity: number
  subtotal: number
}

export interface OrderAddress {
  name: string
  phone: string
  address: string
}

export interface OrderTimelineItem {
  status: string
  time: string
  description: string
}

export interface FavoriteMerchant {
  id: number
  merchantId: number
  merchantName: string
  merchantLogo: string
  merchantAddress: string
  merchantPhone: string
  createdAt: string
}

export interface FavoriteService {
  id: number
  serviceId: number
  serviceName: string
  serviceImage: string
  servicePrice: number
  serviceDuration: number
  merchantId: number
  merchantName: string
  createdAt: string
}

export interface UserReview {
  id: number
  appointmentId: number
  serviceName: string
  merchantName: string
  merchantId: number
  serviceId: number
  rating: number
  comment: string
  createdAt: string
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

export interface AppointmentDetail {
  id: number
  serviceId: number
  serviceName: string
  servicePrice: number
  serviceDuration: number
  merchantId: number
  merchantName: string
  merchantPhone: string
  merchantAddress: string
  petId: number
  petName: string
  petType: string
  appointmentTime: string
  status: string
  totalPrice: number
  notes?: string
  createdAt: string
  updatedAt: string
}

export interface AppointmentStats {
  total: number
  pending: number
  confirmed: number
  completed: number
  cancelled: number
}

export interface UserPurchasedService {
  id: number
  name: string
  merchant: string
  merchantId: number
  price: number
  purchaseDate: string
  expiryDate: string
  status: 'active' | 'used' | 'expired'
  category: string
  serviceId: number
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

export interface PayStatusResponse {
  orderId: number
  payStatus: 'pending' | 'paying' | 'success' | 'failed'
  payTime?: string
  transactionId?: string
}

export interface AvailableSlot {
  time: string
  available: boolean
}

export interface AvailableSlotsResponse {
  date: string
  slots: AvailableSlot[]
  workingHours: {
    start: string
    end: string
  }
}

export interface QueueStatus {
  queueNumber: number
  position: number
  estimatedWaitTime: number
  peopleAhead: number
  status: string
}

export interface CurrentQueue {
  currentServing: number
  totalWaiting: number
  averageWaitTime: number
}

export interface MerchantListItem {
  id: number
  name: string
  logo?: string
  address?: string
  phone?: string
  rating?: number
  serviceCount: number
  isFavorited?: boolean
}
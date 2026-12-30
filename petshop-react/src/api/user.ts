import request from './request'
import { api } from './axios'
import { getOrderById, getPayStatus } from './order'
export { getOrderById, getPayStatus }
export type { OrderStats } from './order'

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
  healthCondition?: string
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
  petType?: string
  createdAt?: string
  updatedAt?: string
  remark?: string
  merchantAddress?: string
  merchantPhone?: string
  serviceType?: string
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
  serviceType?: 'grooming' | 'medical' | 'boarding' | 'training' | 'transportation' | 'funeral' | 'other'
  maxCapacity?: number
  availableCapacity?: number
  distance?: number
  requirements?: string
  equipment?: string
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

export const getUserPets = () => {
  return api.get<Pet[]>('/api/user/pets')
}

export const getPetById = (id: number) => {
  return api.get<Pet>(`/api/user/pets/${id}`)
}

export const addPet = (data: Omit<Pet, 'id' | 'userId'> & { userId?: number }) => {
  return api.post<Pet>('/api/user/pets', data)
}

export const updatePet = (id: number, data: Partial<Pet>) => {
  return api.put<Pet>(`/api/user/pets/${id}`, data)
}

export const deletePet = (id: number) => {
  return api.delete(`/api/user/pets/${id}`)
}

export const getUserAppointments = (params?: {
  status?: string
  keyword?: string
  startDate?: string
  endDate?: string
  page?: number
  pageSize?: number
}) => {
  return api.get<{
    total: number
    data: Appointment[]
    totalPages: number
    pageSize: number
    page: number
  }>('/api/user/appointments', { params })
}

export const cancelAppointment = (id: number, reason?: string) => {
  return api.post(`/api/user/appointments/${id}/cancel`, null, { params: { reason } })
}

export const createUserAppointment = (data: {
  serviceId: number
  petId: number
  appointmentTime: string
  notes?: string
}) => {
  return api.post('/api/user/appointments', data)
}

export const getServices = (params?: {
  type?: string
  serviceType?: string
  name?: string
  status?: string
  page?: number
  pageSize?: number
}) => {
  return api
    .get<Service[] | { data?: Service[]; list?: Service[] }>('/api/services', {
      params: { page: 0, pageSize: 100, ...params },
    })
    .then((res) => (Array.isArray(res) ? res : res?.data || res?.list || []))
}

export const getServiceById = (id: number) => {
  return api.get<Service>(`/api/services/${id}`)
}

export const getServicesByKeyword = (keyword: string) => {
  return api.get<Service[]>('/api/services/search', { params: { keyword } })
}

export const getMerchantInfoById = (id: number) => {
  return api.get<MerchantInfo>(`/api/merchant/${id}`)
}

export const getMerchantServicesById = (id: number) => {
  return api.get<Service[]>(`/api/merchant/${id}/services`)
}

export const getMerchantReviewsById = (id: number) => {
  return api.get<MerchantReview[]>(`/api/merchant/${id}/reviews`)
}

export const addFavorite = (merchantId: number) => {
  return api.post<Favorite>('/api/user/favorites', { merchantId })
}

export interface FavoriteMerchant {
  id: number
  merchantId: number
  merchantName: string
  merchantLogo?: string | null
  merchantAddress?: string | null
  merchantPhone?: string | null
  /** 后端 FavoriteDTO 返回 createTime */
  createTime?: string
  createdAt?: string
}

export const getFavorites = () => {
  return api.get<FavoriteMerchant[]>('/api/user/favorites')
}

export const removeFavorite = (merchantId: number) => {
  return api.delete(`/api/user/favorites/${merchantId}`)
}

export const addServiceFavorite = (serviceId: number) => {
  return api.post('/api/user/favorites/services', { serviceId })
}

export interface FavoriteService {
  id: number
  serviceId: number
  serviceName: string
  serviceImage?: string | null
  servicePrice: number
  serviceDuration?: number | null
  merchantId: number
  merchantName: string
  createdAt?: string
}

export const getServiceFavorites = () => {
  return api.get<FavoriteService[]>('/api/user/favorites/services')
}

export const removeServiceFavorite = (serviceId: number) => {
  return api.delete(`/api/user/favorites/services/${serviceId}`)
}

export const searchProducts = (keywordOrParams: string | { keyword: string; type?: string; page?: number; pageSize?: number }) => {
  const params = typeof keywordOrParams === 'string' 
    ? { keyword: keywordOrParams } 
    : keywordOrParams
  return api.get<Product[]>('/api/products/search', { params })
}

export const searchServices = (keyword: string) => {
  return api.get<Service[]>('/api/services/search', { params: { keyword } })
}

export const getProducts = (params?: { name?: string; categoryId?: string; page?: number; pageSize?: number }) => {
  return api.get<Product[]>('/api/products', { params })
}

export const getProductById = (id: number) => {
  return api.get<Product>(`/api/products/${id}`)
}

export interface Review {
  id?: number
  appointmentId: number
  merchantId: number
  serviceId: number
  rating: number
  comment: string
  userName?: string
  createTime?: string
}

export const getProductReviews = (productId: number) => {
  return api.get<Review[]>(`/api/products/${productId}/reviews`)
}

export const addProductFavorite = (productId: number) => {
  return api.post(`/api/user/favorites/products`, { productId })
}

export const removeProductFavorite = (productId: number) => {
  return api.delete(`/api/user/favorites/products/${productId}`)
}

export const checkProductFavorite = (productId: number) => {
  return api.get<{ isFavorited: boolean }>(`/api/user/favorites/products/${productId}/check`)
}

export const addToCart = (data: { productId: number; quantity: number }) => {
  return api.post('/api/user/cart', data)
}

export const purchaseProduct = (data: { productId: number; addressId: number; quantity: number }) => {
  return api.post('/api/user/orders', data)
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

export const getAddresses = () => {
  return api.get<Address[]>('/api/user/addresses')
}

export const addAddress = (data: Omit<Address, 'id'>) => {
  return api.post<Address>('/api/user/addresses', data)
}

export const updateAddress = (id: number, data: Partial<Address>) => {
  return api.put<Address>(`/api/user/addresses/${id}`, data)
}

export const deleteAddress = (id: number) => {
  return api.delete(`/api/user/addresses/${id}`)
}

export const setDefaultAddress = (id: number) => {
  return api.put(`/api/user/addresses/${id}/default`)
}

export const addReview = (data: Review) => {
  return api.post('/api/user/reviews', data)
}

/** 后端 /api/user/reviews 返回 MyBatis-Plus Page<ReviewDTO> */
export interface ReviewRecord {
  id: number
  appointmentId?: number
  merchantId?: number
  merchantName?: string
  serviceId?: number
  serviceName?: string
  userName?: string
  rating: number
  comment: string
  createTime: string
}

export interface PageResult<T> {
  records: T[]
  total: number
  current?: number
  size?: number
  pages?: number
}

export const getUserReviews = (params?: { rating?: number; page?: number; size?: number }) => {
  return api.get<PageResult<ReviewRecord>>('/api/user/reviews', { params })
}

export const updateReview = (id: number, data: { rating: number; comment: string }) => {
  return api.put(`/api/user/reviews/${id}`, data)
}

export const deleteReview = (id: number) => {
  return api.delete(`/api/user/reviews/${id}`)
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

export const getCart = () => {
  return api.get<CartItem[]>('/api/user/cart')
}

export const updateCartItem = (cartId: number, quantity: number) => {
  return api.put('/api/user/cart', { cartId, quantity })
}

export const removeFromCart = (id: number) => {
  return api.delete(`/api/user/cart/${id}`)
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

export const getProductOrders = (params?: {
  status?: string
  keyword?: string
  startDate?: string
  endDate?: string
  page?: number
  pageSize?: number
}) => {
  return api.get<{
    total: number
    data: ProductOrder[]
    totalPages: number
    pageSize: number
    page: number
  }>('/api/user/orders', { params })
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
  items: UserOrderItem[]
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
  breedName?: string
  petGender?: 'male' | 'female'
  petBirthDate?: string
  petWeight?: number
  actualPhotos?: string[]
  petVideo?: string
  healthRecords?: { title?: string; content: string }[]
  specialNotes?: string
}

export interface UserOrderItem {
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

export const getMerchantList = (params?: {
  name?: string
  minRating?: number
  page?: number
  pageSize?: number
}) => {
  return api
    .get<MerchantInfo[] | { data?: MerchantInfo[]; total?: number }>('/api/merchants', { params })
    .then((res) => {
      const data = (Array.isArray(res) ? res : res?.data || []).map((item) => ({
        ...item,
        id: item.id,
        name: item.name,
        logo: item.logo,
        address: item.address,
        phone: item.phone,
        status: item.status,
        rating: item.rating,
        serviceCount: item.serviceCount || 0,
        isFavorited: item.isFavorited,
      })) as MerchantListItem[]
      const total = Array.isArray(res) ? data.length : res?.total ?? data.length
      return { data, total }
    })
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

export const getUserReviewsList = (params?: {
  rating?: number
  startDate?: string
  endDate?: string
  page?: number
  size?: number
}) => {
  return api.get<PageResult<ReviewRecord>>('/api/user/reviews', { params })
}

export interface HomeStats {
  petCount: number
  pendingAppointments: number
  reviewCount: number
}

export const getHomeStats = () => {
  return api.get<HomeStats>('/api/user/home/stats')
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

export const getRecentActivities = (limit?: number) => {
  return api.get<Activity[]>('/api/user/home/activities', { params: { limit } })
}

export const getRecommendedServices = (limit?: number) => {
  return api.get<Service[]>('/api/services/recommended', { params: { limit } })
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

export const getAppointmentById = (id: number) => {
  return api
    .get<AppointmentDetail | { appointment?: Appointment }>(`/api/user/appointments/${id}`)
    .then((res) => {
      const raw = res as { appointment?: Appointment; queueInfo?: Record<string, unknown> }
      if (raw?.appointment) {
        const a = raw.appointment
        return {
          ...a,
          servicePrice: a.totalPrice || 0,
          serviceDuration: 0,
          merchantPhone: a.merchantPhone || '',
          merchantAddress: a.merchantAddress || '',
          petId: a.petId || 0,
          petName: a.petName || '',
          petType: '',
          totalPrice: a.totalPrice || 0,
          notes: a.remark || a.notes,
          createdAt: '',
          updatedAt: '',
        } as AppointmentDetail
      }
      return res as AppointmentDetail
    })
}

export interface AppointmentStats {
  total: number
  pending: number
  confirmed: number
  completed: number
  cancelled: number
}

export const getAppointmentStats = () => {
  return api.get<AppointmentStats>('/api/user/appointments/stats')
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

export const getUserPurchasedServices = (params?: {
  keyword?: string
  status?: string
  page?: number
  pageSize?: number
}) => {
  return api.get<{ data: UserPurchasedService[]; total: number }>('/api/user/services', { params })
}

export const batchRemoveFromCart = (ids: number[]) => {
  return api.delete('/api/user/cart/batch', { data: { ids } })
}

export const getMerchantProductsById = (id: number) => {
  return api.get<Product[]>(`/api/merchant/${id}/products`)
}

export interface MerchantAvailableSlot {
  time: string
  available: boolean
}

export interface MerchantAvailableSlotsResponse {
  date: string
  slots: MerchantAvailableSlot[]
  workingHours: {
    start: string
    end: string
  }
}

export const getMerchantAvailableSlots = (merchantId: number, date: string) => {
  return api.get<MerchantAvailableSlotsResponse>(`/api/merchant/${merchantId}/available-slots`, { params: { date } })
}

export const searchMerchants = (keyword: string) => {
  return api.get<MerchantInfo[]>('/api/merchants/search', { params: { keyword } })
}

export interface QueueStatus {
  queueId?: number
  queueNumber: number
  position: number
  estimatedWaitMinutes?: number
  estimatedWaitTime?: number
  peopleAhead?: number
  status: string
  currentServingNumber?: number
  checkInType?: string
  checkInAt?: string
  serviceName?: string
  merchantName?: string
}

export interface CurrentQueue {
  currentServingNumber?: number
  waitingCount?: number
  merchantName?: string
  currentServing?: number
  totalWaiting?: number
  averageWaitTime?: number
}

export const checkIn = (appointmentId: number) => {
  return api.post(`/api/user/appointments/${appointmentId}/check-in`)
}

export const getQueueStatus = (appointmentId: number) => {
  return api.get<QueueStatus>(`/api/user/appointments/${appointmentId}/queue-status`)
}

export const getCurrentQueue = (merchantId: number) => {
  return api.get<CurrentQueue>('/api/user/queue/current', { params: { merchantId } })
}

export const getPetDetail = getPetById
export const getPets = getUserPets
export const createPet = addPet

export const getTodayAppointment = async (): Promise<AppointmentDetail | null> => {
  const start = new Date()
  start.setHours(0, 0, 0, 0)
  const end = new Date()
  end.setHours(23, 59, 59, 999)
  const res = await getUserAppointments({
    startDate: start.toISOString().slice(0, 19),
    endDate: end.toISOString().slice(0, 19),
    page: 1,
    pageSize: 20,
  })
  const list = Array.isArray(res?.data) ? res.data : Array.isArray(res) ? res : []
  const today = new Date().toDateString()
  const match =
    list.find(
      (item) =>
        new Date(item.appointmentTime).toDateString() === today &&
        ['paid', 'checked_in', 'in_service'].includes(item.status)
    ) || list.find((item) => new Date(item.appointmentTime).toDateString() === today)
  if (!match) return null
  return {
    ...match,
    servicePrice: match.totalPrice || 0,
    serviceDuration: 0,
    merchantPhone: match.merchantPhone || '',
    merchantAddress: match.merchantAddress || '',
    petId: match.petId || 0,
    petName: match.petName || '',
    petType: match.petType || '',
    totalPrice: match.totalPrice || 0,
    notes: match.remark || match.notes,
    createdAt: match.createdAt || '',
    updatedAt: match.updatedAt || '',
  } as AppointmentDetail
}

export const getOrderDetail = getOrderById
export const getPaymentStatus = getPayStatus

export interface AdoptionApplication {
  id: number
  petId: number
  petName: string
  applicantName: string
  applicantPhone: string
  applicantAddress: string
  reason: string
  contactName?: string
  contactPhone?: string
  status: string
  type?: string
  content?: string
  createdAt: string
}

export interface AdoptionPet {
  id: number
  name: string
  type: string
  breed: string
  age: string
  gender: string
  weight: number
  color: string
  avatar: string
  images: string[]
  description: string
  healthStatus: string
  vaccinated: boolean
  neutered: boolean
  status: string
  createdAt: string
  shelter: {
    id: number
    name: string
    phone: string
    email: string
    address: string
    description: string
  }
}

export const submitApplication = (data: Partial<AdoptionApplication>) => {
  return api.post<AdoptionApplication>('/api/user/adoptions/apply', data)
}

export const getAdoptionDetail = (id: number) => {
  return api.get<AdoptionPet>(`/api/user/adoptions/${id}`)
}

export const getAdoptionList = (params?: { page?: number; pageSize?: number; status?: string }) => {
  return api.get<{ list: AdoptionApplication[]; total: number }>('/api/user/adoptions', { params })
}

export interface Auction {
  id: number
  title: string
  description: string
  imageUrl: string
  startPrice: number
  currentPrice: number
  endTime: string
  status: string
}

export interface AuctionItem {
  id: number
  title: string
  description: string
  images: string[]
  startPrice: number
  currentPrice: number
  reservePrice: number
  bidIncrement: number
  status: string
  startTime: string
  endTime: string
  seller: {
    id: number
    name: string
    avatar: string
    rating: number
  }
  bids: {
    id: number
    userId: number
    userName: string
    userAvatar: string
    amount: number
    createdAt: string
  }[]
  bidCount: number
  watcherCount: number
  isWatching: boolean
}

export const getAuctionDetail = (id: number) => {
  return api.get<AuctionItem>(`/api/user/auctions/${id}`)
}

export const placeBid = (auctionId: number, amount: number) => {
  return api.post<{ success: boolean; currentPrice: number }>(`/api/user/auctions/${auctionId}/bid`, { amount })
}

export const getAuctionList = (params?: { page?: number; pageSize?: number }) => {
  return api.get<{ list: Auction[]; total: number }>('/api/user/auctions', { params })
}

export interface Breeding {
  id: number
  petName: string
  petType: string
  breed: string
  age: number
  gender: string
  status: string
  createdAt: string
}

export interface BreedingPet {
  id: number
  name: string
  type: string
  breed: string
  age: string
  gender: string
  weight: number
  color: string
  avatar: string
  images: string[]
  description: string
  healthStatus: string
  vaccinated: boolean
  neutered: boolean
  pedigree: string
  price: number
  status: string
  createdAt: string
  owner: {
    id: number
    name: string
    avatar: string
    phone: string
    email: string
    address: string
    rating: number
    breedingCount: number
  }
  reviews: {
    id: number
    userId: number
    userName: string
    userAvatar: string
    rating: number
    content: string
    createdAt: string
  }[]
  reviewCount: number
}

export const getBreedingDetail = (id: number) => {
  return api.get<BreedingPet>(`/api/user/breeding/${id}`)
}

export const getBreedingList = (params?: { page?: number; pageSize?: number }) => {
  return api.get<{ list: Breeding[]; total: number }>('/api/user/breeding', { params })
}

export interface CheckInRecord {
  id: number
  date: string
  points: number
  createdAt: string
}

export const getCheckInStatus = () => {
  return api.get<{ checkedIn: boolean; consecutiveDays: number; todayPoints: number }>('/api/user/check-in/status')
}

export const getCheckInRecords = (params?: { page?: number; pageSize?: number }) => {
  return api.get<{ list: CheckInRecord[]; total: number }>('/api/user/check-in/records', { params })
}

export const getCartList = (params?: { page?: number; pageSize?: number }) => {
  return api.get<CartItem[]>('/api/user/cart', { params })
}

export interface InstallmentOrder {
  id: number
  orderId: number
  totalAmount: number
  paidAmount: number
  remainingAmount: number
  nextPaymentDate: string
  nextPaymentAmount: number
  status: string
}

export interface InstallmentOrderDetail {
  order: {
    id: number
    orderNo: string
    totalAmount: number
    downPayment: number
    loanAmount: number
    periods: number
    interestRate: number
    monthlyPayment: number
    totalInterest: number
    totalRepayment: number
    status: string
    createdAt: string
  }
  paidAmount: number
  remainingAmount: number
  repayments: {
    id: number
    repaymentNo: number
    dueDate: string
    repaymentAmount: number
    principal: number
    interest: number
    status: string
    paidAt?: string
  }[]
}

export const getInstallmentOrders = (params?: { page?: number; pageSize?: number; status?: string }) => {
  return api.get<{ list: InstallmentOrder[]; total: number }>('/api/finance/installment/order/my', { params })
}

export const getInstallmentOrderDetail = (id: number) => {
  return api.get<InstallmentOrderDetail>(`/api/finance/installment/order/${id}`)
}

export const repayInstallment = (orderId: number, amount: number) => {
  return api.post(`/api/finance/installment/order/${orderId}/repay`, { amount })
}

export interface InstallmentPlan {
  id: number
  name: string
  description: string
  periods: number
  rate: number
}

export const getInstallmentPlans = () => {
  return api.get<InstallmentPlan[]>('/api/finance/installment/plans')
}

export interface HealthPackage {
  id: number
  name: string
  description: string
  price: number
  originalPrice: number
  services: string[]
  validityDays: number
}

export const getHealthPackages = () => {
  return api.get<HealthPackage[]>('/api/user/health-packages')
}

export interface InsuranceProduct {
  id: number
  name: string
  description: string
  price: number
  coverage: string
  duration: number
}

export interface MyInsurance {
  id: number
  insuranceId: number
  insuranceName: string
  startDate: string
  endDate: string
  status: string
}

export const getInsuranceProducts = () => {
  return api.get<InsuranceProduct[]>('/api/finance/insurance/products')
}

export const getMyInsurances = () => {
  return api.get<MyInsurance[]>('/api/finance/insurance/policy/my')
}

export const applyInsurance = (insuranceId: number) => {
  return api.post(`/api/finance/insurance/policy`, { productId: insuranceId })
}

export interface MedicalRecord {
  id: number
  petId: number
  petName: string
  hospital: string
  doctor: string
  diagnosis: string
  treatment: string
  date: string
  createdAt: string
}

export interface MedicalRecordDetail {
  id: number
  petId: number
  petName: string
  petType: string
  petBreed: string
  petAge: string
  petWeight: number
  hospitalId: number
  hospitalName: string
  hospitalAddress: string
  doctorId: number
  doctorName: string
  doctorTitle: string
  type: string
  diagnosis: string
  symptoms: string
  treatment: string
  prescription: {
    name: string
    dosage: string
    frequency: string
    duration: string
  }[]
  examinationResults: {
    name: string
    result: string
    reference: string
    status: string
  }[]
  images: string[]
  attachments: {
    name: string
    url: string
  }[]
  visitDate: string
  nextVisitDate: string
  status: string
  notes: string
  createdAt: string
}

export const getMedicalRecordDetail = (id: number) => {
  return api.get<MedicalRecordDetail>(`/api/user/medical-records/${id}`)
}

export const getMedicalRecords = (params?: { page?: number; pageSize?: number; petId?: number; type?: string }) => {
  return api.get<{ list: MedicalRecord[]; total: number }>('/api/user/medical-records', { params })
}

export interface MembershipInfo {
  level: string
  points: number
  benefits: string[]
  discount: number
  nextLevel: string
  pointsToNextLevel: number
}

export interface MembershipLevel {
  level: string
  name: string
  minPoints: number
  discount: number
  benefits: string[]
}

export const getMembershipInfo = () => {
  return api.get<MembershipInfo>('/api/user/membership/info')
}

export const getMembershipLevels = () => {
  return api.get<MembershipLevel[]>('/api/user/membership/levels')
}

export interface Article {
  id: number
  title: string
  content: string
  author: string
  createdAt: string
}

export const searchArticles = (keyword: string, params?: { page?: number; pageSize?: number }) => {
  return api.get<{ list: Article[]; total: number }>('/api/user/articles/search', { params: { keyword, ...params } })
}

export const getHotKeywords = () => {
  return api.get<string[]>('/api/user/search/hot-keywords')
}

export const getSearchHistory = () => {
  return api.get<string[]>('/api/user/search/history')
}

// ==================== 订单主链路补充 API（对齐 Vue src/api/user.ts） ====================

export const createOrder = (data: {
  productId?: number
  addressId?: number
  quantity?: number
  paymentMethod?: string
  remark?: string
  deliveryMethod?: string
  prescriptionUrl?: string
  customInfo?: string
  items?: { productId: number; quantity: number }[]
}) => {
  return api.post<{ orderId?: number; orderNo?: string }>('/api/user/orders', data)
}

export const cancelOrder = (id: number) => {
  return api.put(`/api/user/orders/${id}/cancel`)
}

export const deleteOrder = (id: number) => {
  return api.delete(`/api/user/orders/${id}`)
}

export const batchCancelOrders = (ids: number[]) => {
  return api.put('/api/user/orders/batch-cancel', { ids })
}

export const batchDeleteOrders = (ids: number[]) => {
  return api.delete('/api/user/orders/batch-delete', { data: { ids } })
}


/* Vue API 兼容补齐 */
export const confirmReceiveOrder = (id: number) => {
  return request.put(`/api/user/orders/${id}/confirm`)
}

export const createAppointment = (data: {
  serviceId: number
  petId: number
  appointmentTime: string
  notes?: string
}) => {
  return request.post('/api/user/appointments', data)
}

export const getMerchantInfo = (id: number) => {
  return request.get<MerchantInfo>(`/api/merchant/${id}`)
}

export const getMerchantProducts = (id: number) => {
  return request.get<Product[]>(`/api/merchant/${id}/products`)
}

export const getMerchantReviews = (id: number) => {
  return request.get<MerchantReview[]>(`/api/merchant/${id}/reviews`)
}

export const getMerchantServices = (id: number) => {
  return request.get<Service[]>(`/api/merchant/${id}/services`)
}

export const payOrder = (orderId: number, payMethod: string) => {
  return request.post('/api/user/orders/' + orderId + '/pay', { payMethod })
}

export const refundOrder = (id: number, reason: string) => {
  return request.post(`/api/user/orders/${id}/refund`, { reason })
}

/* ===== 与 Vue 原 API 模块对齐：补齐迁移中遗漏的导出函数 ===== */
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
export interface AvailableSlot {
  time: string
  available: boolean
}
export const previewOrder = (items: { productId: number; quantity: number }[]) => {
  return request.post<OrderPreview>('/api/user/orders/preview', { items })
}
export const getAvailableSlots = (merchantId: number, date: string) => {
  return request.get<AvailableSlotsResponse>(`/api/merchant/${merchantId}/available-slots`, { params: { date } })
}

/* ===== 补齐迁移页面引用的类型定义 ===== */
export interface AvailableSlotsResponse {
  date: string
  slots: AvailableSlot[]
  workingHours: {
    start: string
    end: string
  }
}

// ===== 以下自 petshop-vue 对齐补齐（API 导出遗漏）=====


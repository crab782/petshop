import axiosInstance from './axios'
import './interceptors'
import type { ApiResponse } from '../types'

export const api = axiosInstance

export interface ApiResult<T = any> extends ApiResponse<T> {
  data: T
}

export async function get<T = any>(url: string, config?: any): Promise<ApiResult<T>> {
  const response = await axiosInstance.get<ApiResponse<T>>(url, config)
  return {
    code: response.data?.code ?? 200,
    message: response.data?.message ?? '',
    data: response.data?.data as T
  }
}

export async function post<T = any>(url: string, data?: any, config?: any): Promise<ApiResult<T>> {
  const response = await axiosInstance.post<ApiResponse<T>>(url, data, config)
  return {
    code: response.data?.code ?? 200,
    message: response.data?.message ?? '',
    data: response.data?.data as T
  }
}

export async function put<T = any>(url: string, data?: any, config?: any): Promise<ApiResult<T>> {
  const response = await axiosInstance.put<ApiResponse<T>>(url, data, config)
  return {
    code: response.data?.code ?? 200,
    message: response.data?.message ?? '',
    data: response.data?.data as T
  }
}

export async function del<T = any>(url: string, config?: any): Promise<ApiResult<T>> {
  const response = await axiosInstance.delete<ApiResponse<T>>(url, config)
  return {
    code: response.data?.code ?? 200,
    message: response.data?.message ?? '',
    data: response.data?.data as T
  }
}

export async function patch<T = any>(url: string, data?: any, config?: any): Promise<ApiResult<T>> {
  const response = await axiosInstance.patch<ApiResponse<T>>(url, data, config)
  return {
    code: response.data?.code ?? 200,
    message: response.data?.message ?? '',
    data: response.data?.data as T
  }
}

export { login, register, logout, getUserInfo, updateUserInfo, sendVerifyCode, resetPassword, changePassword, merchantRegister, adminRegister } from './auth'
export type { LoginData, RegisterData, UserInfo, UpdateUserInfoData, SendVerifyCodeData, ResetPasswordData, ChangePasswordData, MerchantRegisterData, AdminRegisterData } from './auth'

export { getUserHomeStats, getUserActivities, getMerchantInfo, getMerchantServices, getMerchantReviews, getProducts, getProductById, getServiceById, getServices, searchProducts, getProductReviews, createReview, deleteReview, addToCart, getCart, updateCartItem, removeFromCart, clearCart, createOrder, getOrders, getOrderById, cancelOrder, deleteOrder, confirmReceiveOrder, payOrder, getPayStatus, refundOrder, previewOrder, batchCancelOrders, batchDeleteOrders, getAvailableSlots, createAppointment, getAppointments, getAppointmentById, cancelAppointment, updateAppointment, getFavorites, addFavorite, removeFavorite, getUserPets, addUserPet, updateUserPet, deleteUserPet, getAddresses, addAddress, updateAddress, deleteAddress, setDefaultAddress, getCoupons, getUserCoupons, claimCoupon, getWalletBalance, getWalletTransactions, rechargeWallet, withdrawWallet, getMessages, markMessageRead, deleteMessage, getUserReviews, getMerchantProducts } from './user'
export type { HomeStats, Activity, MerchantInfo, Service, Product, Review, UserReview, CartItem, OrderItem, OrderPreview, PayStatusResponse, AvailableSlotsResponse, Appointment, AppointmentStats, Pet, Address, Coupon, WalletTransaction, Message, ProductOrder } from './user'

export { getMerchantDashboard, getMerchantOrders, updateOrderStatus, getMerchantProducts, createProduct, updateProduct, deleteProduct, getMerchantServices, createService, updateService, deleteService, getCategories, addCategory, updateCategory, deleteCategory, getAllServiceCategories, createServiceCategory, updateServiceCategory, deleteServiceCategory, getStaffList, addStaff, updateStaff, deleteStaff, getMerchantStats, getMerchantFinance } from './merchant'
export type { MerchantStats, MerchantOrder, MerchantProduct, MerchantService, Category, ServiceCategory, Staff, PaginationParams, PetType, RecentOrder } from './merchant'

export { getAdminDashboard, getAdminUsers, updateUserStatus, getAdminMerchants, updateMerchantStatus, getAdminOrders, getAdminServices, getAdminStats, getAdminFinance, getSystemConfig, updateSystemConfig, getAuditList, approveMerchant, rejectMerchant, getCategoryTree, createCategory, updateCategoryTree, deleteCategoryFromTree, getTaskList, updateTask, getRiskList, handleRisk } from './admin'
export type { AdminDashboardData, AdminUser, AdminMerchant, AdminOrder, AdminService, AdminStats, SystemConfig, AuditItem, Task, RiskItem } from './admin'

export { getAppointmentsAdmin, getAppointmentDetailAdmin, updateAppointmentStatusAdmin, assignStaffAdmin, getAppointmentStatsAdmin } from './appointment'
export type { AppointmentAdmin, AppointmentDetailAdmin, AppointmentStatsAdmin } from './appointment'

export { getProductsAdmin, getProductDetailAdmin, createProductAdmin, updateProductAdmin, deleteProductAdmin, batchUpdateProductsAdmin, getProductStatsAdmin } from './product'
export type { ProductAdmin, ProductDetailAdmin, ProductStatsAdmin } from './product'

export { getOrdersAdmin, getOrderDetailAdmin, updateOrderStatusAdmin, cancelOrderAdmin, refundOrderAdmin, getOrderStatsAdmin } from './order'
export type { OrderAdmin, OrderDetailAdmin, OrderStatsAdmin } from './order'

export { getPaymentsAdmin, getPaymentDetailAdmin, processRefundAdmin, getPaymentStatsAdmin } from './payment'
export type { PaymentAdmin, PaymentDetailAdmin, PaymentStatsAdmin } from './payment'

export default api

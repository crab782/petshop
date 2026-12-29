import request from './request'
import { api } from './axios'

/**
 * 物流服务商
 */
export interface LogisticsProvider {
  code: string
  name: string
  logo?: string
  website?: string
  phone?: string
  status: 'active' | 'inactive'
}

/**
 * 物流订单
 */
export interface LogisticsOrder {
  id: number
  orderNo: string
  providerCode: string
  trackingNumber?: string
  status: string
  senderName: string
  senderPhone: string
  senderAddress: string
  receiverName: string
  receiverPhone: string
  receiverAddress: string
  weight?: number
  volume?: number
  shippingFee?: number
  createTime?: string
  shipTime?: string
  deliveredTime?: string
}

/**
 * 物流跟踪信息
 */
export interface TrackingInfo {
  trackingNumber: string
  providerCode: string
  providerName: string
  status: string
  currentLocation?: string
  estimatedDeliveryTime?: string
  events: TrackingEvent[]
}

/**
 * 物流跟踪事件
 */
export interface TrackingEvent {
  time: string
  location: string
  description: string
  status: string
}

/**
 * 创建物流订单请求
 */
export interface CreateLogisticsOrderRequest {
  providerCode: string
  senderName: string
  senderPhone: string
  senderAddress: string
  receiverName: string
  receiverPhone: string
  receiverAddress: string
  weight?: number
  volume?: number
  itemDescription?: string
  itemQuantity?: number
}

/**
 * 订阅物流追踪请求
 */
export interface SubscribeTrackingRequest {
  providerCode: string
  trackingNumber: string
  callbackUrl?: string
}

/**
 * 生成面单请求
 */
export interface GenerateLabelRequest {
  providerCode: string
  senderName: string
  senderPhone: string
  senderAddress: string
  receiverName: string
  receiverPhone: string
  receiverAddress: string
  weight?: number
  itemDescription?: string
  itemQuantity?: number
}

/**
 * 获取可用物流服务商列表
 */
export const getLogisticsProviders = () => {
  return api.get<LogisticsProvider[]>('/api/logistics/providers')
}

/**
 * 创建物流订单
 */
export const createLogisticsOrder = (providerCode: string, data: CreateLogisticsOrderRequest) => {
  return api.post<LogisticsOrder>(`/api/logistics/${providerCode}/order`, data)
}

/**
 * 查询物流订单
 */
export const queryLogisticsOrder = (providerCode: string, trackingNumber: string) => {
  return api.get<LogisticsOrder>(`/api/logistics/${providerCode}/order/${trackingNumber}`)
}

/**
 * 订阅物流追踪
 */
export const subscribeTracking = (providerCode: string, data: SubscribeTrackingRequest) => {
  return api.post<void>(`/api/logistics/${providerCode}/tracking/subscribe`, data)
}

/**
 * 生成物流面单
 */
export const generateLogisticsLabel = (providerCode: string, data: GenerateLabelRequest) => {
  return api.post<{ labelUrl: string }>(`/api/logistics/${providerCode}/label`, data)
}

/**
 * 取消物流订单
 */
export const cancelLogisticsOrder = (providerCode: string, trackingNumber: string) => {
  return api.delete<void>(`/api/logistics/${providerCode}/order/${trackingNumber}`)
}

/**
 * 获取物流跟踪信息
 */
export const getLogisticsTrackingInfo = (providerCode: string, trackingNumber: string) => {
  return api.get<TrackingInfo>(`/api/logistics/${providerCode}/tracking/${trackingNumber}`)
}

/**
 * 物流服务健康检查
 */
export const logisticsHealthCheck = () => {
  return api.get<{ status: string }>('/api/logistics/health')
}


/* Vue API 兼容补齐 */
export const logisticsApi = {} as any

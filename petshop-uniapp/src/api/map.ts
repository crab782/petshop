import { get, post } from '@/utils/request'

/**
 * 商家类型
 */
export type ShopType = 'pet_shop' | 'hospital' | 'grooming' | 'training' | 'hotel' | 'breeding'

/**
 * 交通方式
 */
export type TransportMode = 'driving' | 'transit' | 'walking' | 'cycling'

/**
 * 位置坐标
 */
export interface Location {
  latitude: number
  longitude: number
}

/**
 * 商家位置信息
 */
export interface ShopLocation {
  id: number
  name: string
  type: ShopType
  address: string
  latitude: number
  longitude: number
  distance?: number
  phone: string
  rating: number
  reviewCount: number
  coverImage: string
  images: string[]
  businessHours: string
  services: string[]
  priceRange: string
  isOpen: boolean
}

/**
 * 路线规划点
 */
export interface RoutePoint {
  latitude: number
  longitude: number
  name?: string
  address?: string
}

/**
 * 路线步骤
 */
export interface RouteStep {
  instruction: string
  distance: number
  duration: number
  startLocation: Location
  endLocation: Location
  polyline: Location[]
}

/**
 * 路线信息
 */
export interface RouteInfo {
  distance: number
  duration: number
  startAddress: string
  endAddress: string
  steps: RouteStep[]
  polyline: Location[]
  taxiFare?: {
    min: number
    max: number
  }
}

/**
 * 搜索结果
 */
export interface SearchResult {
  id: string
  name: string
  address: string
  latitude: number
  longitude: number
  type?: string
  distance?: number
}

/**
 * 附近商家查询参数
 */
export interface NearbyShopsParams {
  latitude: number
  longitude: number
  type?: ShopType
  radius?: number
  page?: number
  pageSize?: number
}

/**
 * 获取附近商家
 * @param params 查询参数
 */
export function getNearbyShops(params: NearbyShopsParams) {
  return get<{ list: ShopLocation[]; total: number }>('/api/map/nearby-shops', params)
}

/**
 * 获取路线规划
 * @param origin 起点
 * @param destination 终点
 * @param mode 交通方式
 */
export function getRoute(
  origin: Location,
  destination: Location,
  mode: TransportMode = 'driving'
) {
  return post<RouteInfo>('/api/map/route', {
    origin,
    destination,
    mode
  })
}

/**
 * 搜索位置
 * @param keyword 搜索关键词
 * @param location 当前位置（可选，用于优先显示附近结果）
 */
export function searchLocation(keyword: string, location?: Location) {
  return get<SearchResult[]>('/api/map/search', { keyword, ...location })
}

/**
 * 地理编码（地址转坐标）
 * @param address 地址
 */
export function geocode(address: string) {
  return get<Location>('/api/map/geocode', { address })
}

/**
 * 逆地理编码（坐标转地址）
 * @param latitude 纬度
 * @param longitude 经度
 */
export function reverseGeocode(latitude: number, longitude: number) {
  return get<{ address: string; formattedAddress: string }>('/api/map/reverse-geocode', {
    latitude,
    longitude
  })
}

/**
 * 获取商家详情
 * @param id 商家 ID
 */
export function getShopDetail(id: number) {
  return get<ShopLocation>(`/api/map/shops/${id}`)
}

/**
 * 获取路线规划（多途经点）
 * @param origin 起点
 * @param destination 终点
 * @param waypoints 途经点
 * @param mode 交通方式
 */
export function getRouteWithWaypoints(
  origin: Location,
  destination: Location,
  waypoints: Location[],
  mode: TransportMode = 'driving'
) {
  return post<RouteInfo>('/api/map/route-waypoints', {
    origin,
    destination,
    waypoints,
    mode
  })
}

/**
 * 计算距离
 * @param origin 起点
 * @param destination 终点
 */
export function calculateDistance(origin: Location, destination: Location) {
  return get<{ distance: number; duration: number }>('/api/map/distance', {
    origin,
    destination
  })
}

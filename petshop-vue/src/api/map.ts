import request from '@/api/request'

export interface GeocodingResult {
  success: boolean
  address: string
  longitude: number
  latitude: number
  province: string
  city: string
  district: string
  street: string
  streetNumber: string
  errorMessage?: string
}

export interface ReverseGeocodingResult {
  success: boolean
  longitude: number
  latitude: number
  formattedAddress: string
  province: string
  city: string
  district: string
  township: string
  street: string
  streetNumber: string
  errorMessage?: string
}

export interface RouteStep {
  instruction: string
  road: string
  distance: number
  duration: number
  polyline: string
  action: string
}

export interface RouteResult {
  success: boolean
  distance: number
  duration: number
  strategy: string
  steps: RouteStep[]
  polyline: string
  errorMessage?: string
}

export interface PlaceResult {
  id: string
  name: string
  address: string
  longitude: number
  latitude: number
  distance: number
  type: string
  typeCode: string
  tel: string
  rating: string
  cost: string
}

export interface RouteRequest {
  originLongitude: number
  originLatitude: number
  destinationLongitude: number
  destinationLatitude: number
  strategy?: string
  mode?: string
}

export interface PlaceSearchRequest {
  keywords: string
  types?: string
  longitude?: number
  latitude?: number
  radius?: number
  pageSize?: number
  pageNum?: number
}

export const geocoding = async (address: string): Promise<GeocodingResult> => {
  return request.get<GeocodingResult>('/api/map/geocoding', {
    params: { address }
  })
}

export const reverseGeocoding = async (
  longitude: number,
  latitude: number
): Promise<ReverseGeocodingResult> => {
  return request.get<ReverseGeocodingResult>('/api/map/reverse-geocoding', {
    params: { longitude, latitude }
  })
}

export const planRoute = async (routeRequest: RouteRequest): Promise<RouteResult> => {
  return request.post<RouteResult>('/api/map/route', routeRequest)
}

export const searchPlaces = async (placeRequest: PlaceSearchRequest): Promise<PlaceResult[]> => {
  return request.get<PlaceResult[]>('/api/map/places', {
    params: placeRequest
  })
}

export const getNavigationUrl = async (
  originLng: number,
  originLat: number,
  destLng: number,
  destLat: number,
  mode: string = 'driving'
): Promise<string> => {
  return request.get<string>('/api/map/navigation-url', {
    params: {
      originLng,
      originLat,
      destLng,
      destLat,
      mode
    }
  })
}

export const getProviderStatus = async (): Promise<Record<string, any>> => {
  return request.get<Record<string, any>>('/api/map/provider-status')
}

export const clearMapCache = async (): Promise<void> => {
  await request.delete('/api/map/cache')
}

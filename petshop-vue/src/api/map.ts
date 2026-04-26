import request from '@/utils/request'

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
  const response = await request.get('/api/map/geocoding', {
    params: { address }
  })
  return response.data
}

export const reverseGeocoding = async (
  longitude: number,
  latitude: number
): Promise<ReverseGeocodingResult> => {
  const response = await request.get('/api/map/reverse-geocoding', {
    params: { longitude, latitude }
  })
  return response.data
}

export const planRoute = async (request: RouteRequest): Promise<RouteResult> => {
  const response = await request.post('/api/map/route', request)
  return response.data
}

export const searchPlaces = async (request: PlaceSearchRequest): Promise<PlaceResult[]> => {
  const response = await request.get('/api/map/places', {
    params: request
  })
  return response.data
}

export const getNavigationUrl = async (
  originLng: number,
  originLat: number,
  destLng: number,
  destLat: number,
  mode: string = 'driving'
): Promise<string> => {
  const response = await request.get('/api/map/navigation-url', {
    params: {
      originLng,
      originLat,
      destLng,
      destLat,
      mode
    }
  })
  return response.data
}

export const getProviderStatus = async (): Promise<Record<string, any>> => {
  const response = await request.get('/api/map/provider-status')
  return response.data
}

export const clearMapCache = async (): Promise<void> => {
  await request.delete('/api/map/cache')
}

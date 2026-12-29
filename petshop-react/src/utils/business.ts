export interface PriceCalculationOptions {
  originalPrice: number
  discount?: number
  quantity?: number
  taxRate?: number
  serviceFee?: number
}

export function calcPrice(options: PriceCalculationOptions): number {
  const { originalPrice, discount = 0, quantity = 1, taxRate = 0, serviceFee = 0 } = options

  if (originalPrice < 0 || discount < 0 || discount > 100 || quantity < 0 || taxRate < 0 || serviceFee < 0) {
    return 0
  }

  const discountedPrice = originalPrice * (1 - discount / 100)
  const subtotal = discountedPrice * quantity
  const tax = subtotal * (taxRate / 100)
  const total = subtotal + tax + serviceFee

  return Math.round(total * 100) / 100
}

export type OrderStatus = 'pending' | 'paid' | 'processing' | 'shipped' | 'completed' | 'cancelled' | 'refunded'

const orderStatusMap: Record<OrderStatus, string> = {
  pending: '待支付',
  paid: '已支付',
  processing: '处理中',
  shipped: '已发货',
  completed: '已完成',
  cancelled: '已取消',
  refunded: '已退款'
}

export function formatOrderStatus(status: OrderStatus): string {
  return orderStatusMap[status] || '未知状态'
}

export function getOrderStatusColor(status: OrderStatus): string {
  const colorMap: Record<OrderStatus, string> = {
    pending: '#909399',
    paid: '#409EFF',
    processing: '#E6A23C',
    shipped: '#67C23A',
    completed: '#67C23A',
    cancelled: '#909399',
    refunded: '#F56C6C'
  }
  return colorMap[status] || '#909399'
}

const EARTH_RADIUS = 6371

function toRadians(degrees: number): number {
  return degrees * (Math.PI / 180)
}

export interface Coordinate {
  latitude: number
  longitude: number
}

export function calcDistance(coord1: Coordinate, coord2: Coordinate): number {
  const { latitude: lat1, longitude: lon1 } = coord1
  const { latitude: lat2, longitude: lon2 } = coord2

  if (
    typeof lat1 !== 'number' || typeof lon1 !== 'number' ||
    typeof lat2 !== 'number' || typeof lon2 !== 'number' ||
    isNaN(lat1) || isNaN(lon1) || isNaN(lat2) || isNaN(lon2)
  ) {
    return 0
  }

  if (lat1 < -90 || lat1 > 90 || lat2 < -90 || lat2 > 90) {
    return 0
  }

  if (lon1 < -180 || lon1 > 180 || lon2 < -180 || lon2 > 180) {
    return 0
  }

  const dLat = toRadians(lat2 - lat1)
  const dLon = toRadians(lon2 - lon1)

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(lat1)) * Math.cos(toRadians(lat2)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2)

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))

  return Math.round(EARTH_RADIUS * c * 100) / 100
}
import request from './request'

export interface AuctionProduct {
  id: number
  merchantId?: number
  name: string
  description?: string
  price?: number | string
  image?: string
  tradeMode?: string
  auctionConfig?: string | Record<string, unknown>
  stock?: number
  status?: string
  createdAt?: string
}

export interface AuctionBid {
  id: number
  productId?: number
  userId?: number
  userName?: string
  bidAmount?: number | string
  bidPrice?: number | string
  isHighest?: boolean
  isWinner?: boolean
  status?: string
  createdAt?: string
  user?: { id?: number; username?: string; nickname?: string; avatar?: string }
}

export interface NormalizedAuction {
  id: number
  name: string
  description: string
  image: string
  startingPrice: number
  currentPrice: number
  minimumBid: number
  depositAmount: number
  bidCount: number
  startTime: string
  endTime: string
  status: string
  merchantId?: number
}

const parseAuctionConfig = (raw: AuctionProduct['auctionConfig']): Record<string, unknown> => {
  if (!raw) return {}
  if (typeof raw === 'object') return raw as Record<string, unknown>
  try {
    const parsed = JSON.parse(String(raw))
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : {}
  } catch {
    return {}
  }
}

export const normalizeAuctionProduct = (product: AuctionProduct): NormalizedAuction => {
  const config = parseAuctionConfig(product.auctionConfig)
  const startingPrice = Number(config.startingPrice ?? product.price ?? 0)
  return {
    id: Number(product.id),
    name: product.name || '',
    description: product.description || '',
    image: product.image || '',
    startingPrice: Number.isFinite(startingPrice) ? startingPrice : 0,
    currentPrice: Number(config.currentPrice ?? startingPrice) || 0,
    minimumBid: Number(config.minimumBid ?? 1) || 0,
    depositAmount: Number(config.depositAmount ?? 0) || 0,
    bidCount: Number(config.bidCount ?? 0) || 0,
    startTime: String(config.startTime ?? ''),
    endTime: String(config.endTime ?? ''),
    status: String(config.status ?? 'active'),
    merchantId: product.merchantId,
  }
}

export const getActiveAuctions = () => {
  return request.get<AuctionProduct[]>('/api/auctions/active')
}

export const getAuctionBids = (productId: number) => {
  return request.get<AuctionBid[]>(`/api/auctions/${productId}/bids`)
}

export const getAuctionHighestBid = (productId: number) => {
  return request.get<AuctionBid | null>(`/api/auctions/${productId}/highest-bid`)
}

export const placeAuctionBid = (productId: number, amount: number, userId: number) => {
  return request.post<AuctionBid>(`/api/auctions/${productId}/bid`, undefined, {
    params: { amount, userId },
  })
}

export const getUserAuctionBids = (userId: number) => {
  return request.get<AuctionBid[]>(`/api/auctions/user/${userId}/bids`)
}

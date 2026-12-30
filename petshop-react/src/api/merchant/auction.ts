import request from '@/api/request'

export interface MerchantAuctionForm {
  name: string
  description: string
  startingPrice: number
  minimumBid: number
  depositAmount: number
  startTime: string
  endTime: string
  image: string
}

export interface MerchantAuctionItem extends MerchantAuctionForm {
  id: number
  status: 'pending' | 'active' | 'ended'
  bidCount: number
  currentPrice: number
  winnerId?: number
  winnerName?: string
  createdAt: string
}

const unwrapList = (raw: any): any[] => {
  if (Array.isArray(raw)) return raw
  return raw?.records || raw?.content || raw?.list || raw?.data || []
}

const parseConfig = (raw: any): Record<string, any> => {
  if (!raw) return {}
  if (typeof raw === 'object') return raw
  try {
    return JSON.parse(String(raw)) || {}
  } catch {
    return {}
  }
}

const toItem = (product: any): MerchantAuctionItem => {
  const config = parseConfig(product?.auctionConfig)
  const startingPrice = Number(config.startingPrice ?? product?.price ?? 0)
  return {
    id: Number(product?.id),
    name: product?.name || '',
    description: product?.description || '',
    image: product?.image || '',
    startingPrice,
    minimumBid: Number(config.minimumBid ?? 1),
    depositAmount: Number(config.depositAmount ?? 0),
    startTime: config.startTime || '',
    endTime: config.endTime || '',
    status: config.status || 'pending',
    bidCount: Number(config.bidCount ?? 0),
    currentPrice: Number(config.currentPrice ?? startingPrice),
    winnerId: config.winnerId,
    winnerName: config.winnerName,
    createdAt: product?.createdAt || ''
  }
}

const toProductPayload = (form: MerchantAuctionForm, extra: Record<string, any> = {}) => ({
  name: form.name,
  description: form.description,
  image: form.image,
  price: Number(form.startingPrice || 0),
  stock: 1,
  status: 'enabled',
  tradeMode: 'auction',
  auctionConfig: JSON.stringify({
    startingPrice: Number(form.startingPrice || 0),
    minimumBid: Number(form.minimumBid || 0),
    depositAmount: Number(form.depositAmount || 0),
    startTime: form.startTime || '',
    endTime: form.endTime || '',
    status: extra.status || 'pending',
    bidCount: Number(extra.bidCount || 0),
    currentPrice: Number(extra.currentPrice ?? form.startingPrice ?? 0),
    winnerId: extra.winnerId,
    winnerName: extra.winnerName
  })
})

export async function getMerchantAuctions(): Promise<MerchantAuctionItem[]> {
  const raw: any = await request.get('/api/merchant/products')
  return unwrapList(raw)
    .filter((item: any) => item?.tradeMode === 'auction')
    .map(toItem)
}

export function createMerchantAuction(form: MerchantAuctionForm) {
  return request.post('/api/merchant/products', toProductPayload(form))
}

export function updateMerchantAuction(id: number, form: MerchantAuctionForm, existing?: Partial<MerchantAuctionItem>) {
  return request.put(`/api/merchant/products/${id}`, toProductPayload(form, {
    status: existing?.status,
    bidCount: existing?.bidCount,
    currentPrice: existing?.currentPrice,
    winnerId: existing?.winnerId,
    winnerName: existing?.winnerName
  }))
}

export function deleteMerchantAuction(id: number) {
  return request.delete(`/api/merchant/products/${id}`)
}

export async function getAuctionBidRecords(productId: number) {
  const raw: any = await request.get(`/api/auctions/${productId}/bids`)
  return unwrapList(raw).map((bid: any) => ({
    id: bid.id,
    auctionId: bid.productId ?? productId,
    userId: bid.userId,
    userName: bid.userName || bid.user?.name || `用户${bid.userId || ''}`,
    bidPrice: Number(bid.bidAmount ?? bid.bidPrice ?? 0),
    bidTime: bid.createdAt || bid.bidTime || ''
  }))
}

export function confirmMerchantAuctionWin(id: number) {
  return request.post(`/api/auctions/${id}/confirm-win`)
}

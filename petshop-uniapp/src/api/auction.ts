import { get, post } from '@/utils/request'

/**
 * 竞拍商品状态
 */
export type AuctionStatus = 'pending' | 'active' | 'ended' | 'cancelled'

/**
 * 宠物类型
 */
export type PetType = 'cat' | 'dog' | 'other'

/**
 * 竞拍商品
 */
export interface AuctionItem {
  id: number
  title: string
  description: string
  petType: PetType
  breed: string
  age: number
  gender: 'male' | 'female'
  images: string[]
  coverImage: string
  startPrice: number
  currentPrice: number
  minIncrement: number
  deposit: number
  startTime: string
  endTime: string
  status: AuctionStatus
  bidCount: number
  highestBidderId?: number
  highestBidderName?: string
  sellerId: number
  sellerName: string
  location: string
  createdAt: string
}

/**
 * 出价记录
 */
export interface BidRecord {
  id: number
  auctionId: number
  userId: number
  userName: string
  userAvatar?: string
  amount: number
  createdAt: string
  isHighest: boolean
}

/**
 * 我的竞拍
 */
export interface MyAuction {
  id: number
  auctionId: number
  auction: AuctionItem
  myBidAmount: number
  isHighestBidder: boolean
  status: 'bidding' | 'won' | 'lost' | 'cancelled'
  createdAt: string
}

/**
 * 出价请求参数
 */
export interface PlaceBidParams {
  auctionId: number
  amount: number
}

/**
 * 竞拍列表查询参数
 */
export interface AuctionListParams {
  petType?: PetType
  status?: AuctionStatus
  keyword?: string
  minPrice?: number
  maxPrice?: number
  page?: number
  pageSize?: number
}

/**
 * 获取竞拍列表
 * @param params 查询参数
 */
export function getAuctionList(params?: AuctionListParams) {
  return get<{ list: AuctionItem[]; total: number }>('/api/auction/list', params)
}

/**
 * 获取竞拍详情
 * @param id 竞拍 ID
 */
export function getAuctionDetail(id: number) {
  return get<AuctionItem>(`/api/auction/${id}`)
}

/**
 * 出价
 * @param data 出价参数
 */
export function placeBid(data: PlaceBidParams) {
  return post<{ bidId: number; currentPrice: number }>('/api/auction/bid', data)
}

/**
 * 获取出价记录
 * @param auctionId 竞拍 ID
 * @param page 页码
 * @param pageSize 每页数量
 */
export function getBidHistory(auctionId: number, page = 1, pageSize = 20) {
  return get<{ list: BidRecord[]; total: number }>(`/api/auction/${auctionId}/bids`, { page, pageSize })
}

/**
 * 获取我的竞拍
 * @param params 查询参数
 */
export function getMyAuctions(params?: {
  status?: 'bidding' | 'won' | 'lost' | 'cancelled'
  page?: number
  pageSize?: number
}) {
  return get<{ list: MyAuction[]; total: number }>('/api/auction/my', params)
}

/**
 * 缴纳保证金
 * @param auctionId 竞拍 ID
 */
export function payDeposit(auctionId: number) {
  return post<{ depositOrderId: number }>(`/api/auction/${auctionId}/deposit`)
}

/**
 * 获取保证金状态
 * @param auctionId 竞拍 ID
 */
export function getDepositStatus(auctionId: number) {
  return get<{ hasPaid: boolean; depositAmount: number }>(`/api/auction/${auctionId}/deposit/status`)
}

/**
 * 取消出价
 * @param auctionId 竞拍 ID
 */
export function cancelBid(auctionId: number) {
  return post(`/api/auction/${auctionId}/cancel-bid`)
}

/**
 * 确认竞拍结果（获胜者）
 * @param auctionId 竞拍 ID
 */
export function confirmAuctionResult(auctionId: number) {
  return post<{ orderId: number }>(`/api/auction/${auctionId}/confirm`)
}

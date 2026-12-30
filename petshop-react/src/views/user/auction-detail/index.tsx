import { useCallback, useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { toast } from 'sonner'
import {
  ArrowLeft,
  Clock,
  Gavel,
  Inbox,
  Loader2,
  Send,
  User,
} from 'lucide-react'
import {
  getActiveAuctions,
  getAuctionBids,
  normalizeAuctionProduct,
  placeAuctionBid,
  type AuctionBid,
  type AuctionProduct,
  type NormalizedAuction,
} from '@/api/auction'
import { useUserStore } from '@/stores/user'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/Dialog'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'

const statusLabels: Record<string, string> = {
  pending: '即将开始',
  active: '拍卖中',
  ended: '已结束',
  cancelled: '已取消',
}

const statusVariants: Record<string, 'default' | 'success' | 'warning' | 'secondary' | 'destructive'> = {
  pending: 'warning',
  active: 'success',
  ended: 'secondary',
  cancelled: 'secondary',
}

const parseList = <T,>(raw: unknown): T[] => {
  if (Array.isArray(raw)) return raw as T[]
  const source = raw as { data?: unknown; records?: unknown; list?: unknown } | null
  if (Array.isArray(source?.data)) return source.data as T[]
  if (Array.isArray(source?.records)) return source.records as T[]
  if (Array.isArray(source?.list)) return source.list as T[]
  return []
}

const formatMoney = (value: number) =>
  new Intl.NumberFormat('zh-CN', { style: 'currency', currency: 'CNY' }).format(value || 0)

const formatDate = (value?: string) => {
  if (!value) return '-'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleString('zh-CN')
}

const getTimeLeft = (endTime: string, now: number) => {
  if (!endTime) return '未设置截止时间'
  const end = new Date(endTime).getTime()
  if (Number.isNaN(end)) return endTime
  const diff = end - now
  if (diff <= 0) return '已结束'
  const days = Math.floor(diff / (1000 * 60 * 60 * 24))
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))
  const seconds = Math.floor((diff % (1000 * 60)) / 1000)
  if (days > 0) return `${days}天 ${hours}时 ${minutes}分 ${seconds}秒`
  if (hours > 0) return `${hours}时 ${minutes}分 ${seconds}秒`
  return `${minutes}分 ${seconds}秒`
}

const AuctionDetailPage = () => {
  const navigate = useNavigate()
  const { id } = useParams<{ id: string }>()
  const auctionId = Number(id)
  const validId = Number.isFinite(auctionId) && auctionId > 0
  const userId = useUserStore((state) => state.userInfo?.id)
  const [loading, setLoading] = useState(false)
  const [auction, setAuction] = useState<NormalizedAuction | null>(null)
  const [bids, setBids] = useState<AuctionBid[]>([])
  const [now, setNow] = useState(() => Date.now())
  const [bidOpen, setBidOpen] = useState(false)
  const [bidAmount, setBidAmount] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const loadDetail = useCallback(async () => {
    if (!validId) return
    setLoading(true)
    try {
      const [activeRes, bidsRes] = await Promise.all([
        getActiveAuctions().catch(() => []),
        getAuctionBids(auctionId).catch(() => []),
      ])
      const products = parseList<AuctionProduct>(activeRes)
      const target = products.find((item) => Number(item.id) === auctionId)
      const normalized = target ? normalizeAuctionProduct(target) : null
      setAuction(normalized)
      setBids(parseList<AuctionBid>(bidsRes))
    } catch {
      toast.error('获取拍卖详情失败')
    } finally {
      setLoading(false)
    }
  }, [auctionId, validId])

  useEffect(() => {
    void loadDetail()
  }, [loadDetail])

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(timer)
  }, [])

  const bidList = [...bids].sort((a, b) => {
    const amountDiff = Number(b.bidAmount ?? b.bidPrice ?? 0) - Number(a.bidAmount ?? a.bidPrice ?? 0)
    if (amountDiff !== 0) return amountDiff
    return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
  })

  const minBid = auction ? auction.currentPrice + auction.minimumBid : 0

  const openBidDialog = () => {
    if (!auction) return
    if (!userId) {
      toast.error('请先登录后再出价')
      return
    }
    setBidAmount(String(minBid))
    setBidOpen(true)
  }

  const handleBid = async () => {
    if (!auction) return
    if (!userId) {
      toast.error('请先登录后再出价')
      return
    }
    const amount = Number(bidAmount)
    if (!Number.isFinite(amount) || amount < minBid) {
      toast.warning(`出价不得低于 ${formatMoney(minBid)}`)
      return
    }
    setSubmitting(true)
    try {
      await placeAuctionBid(auction.id, amount, userId)
      toast.success('出价成功')
      setBidOpen(false)
      await loadDetail()
    } catch {
      toast.error('出价失败')
    } finally {
      setSubmitting(false)
    }
  }

  if (!validId) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center text-muted-foreground">
        <p className="mb-4">无效的拍卖编号</p>
        <Button type="button" onClick={() => navigate('/user/auctions')}>
          返回拍卖列表
        </Button>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-muted/30 px-4 py-8">
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Button
              type="button"
              variant="outline"
              size="icon"
              aria-label="返回"
              onClick={() => navigate(-1)}
            >
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <h1 className="flex items-center gap-2 text-2xl font-bold">
              <Gavel className="h-6 w-6 text-primary" />
              拍卖详情
            </h1>
          </div>
          <Button type="button" variant="outline" onClick={() => navigate('/user/auctions')}>
            返回拍卖列表
          </Button>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20 text-muted-foreground">
            <Loader2 className="mr-2 h-5 w-5 animate-spin" />
            加载中...
          </div>
        ) : !auction ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-16 text-muted-foreground">
              <Inbox className="mb-3 h-12 w-12 opacity-30" />
              <p>拍卖商品不存在或已下架</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-6 lg:grid-cols-5">
            <div className="space-y-4 lg:col-span-2">
              <Card className="overflow-hidden">
                <div className="h-80 w-full bg-muted">
                  {auction.image ? (
                    <img
                      src={auction.image}
                      alt={auction.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-6xl">🏷️</div>
                  )}
                </div>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">商品描述</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="whitespace-pre-wrap text-sm text-muted-foreground">
                    {auction.description || '暂无描述'}
                  </p>
                </CardContent>
              </Card>
            </div>

            <div className="space-y-6 lg:col-span-3">
              <Card>
                <CardHeader className="flex-row items-start justify-between space-y-0">
                  <div>
                    <CardTitle className="text-xl">{auction.name}</CardTitle>
                    <div className="mt-2 flex flex-wrap gap-2">
                      <Badge variant={statusVariants[auction.status] || 'secondary'}>
                        {statusLabels[auction.status] || auction.status}
                      </Badge>
                      {auction.merchantId && (
                        <Badge variant="outline">商家 #{auction.merchantId}</Badge>
                      )}
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="rounded-lg bg-green-50 p-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">当前价</span>
                      <span className="text-3xl font-bold text-green-600">
                        {formatMoney(auction.currentPrice)}
                      </span>
                    </div>
                    <div className="mt-2 flex items-center justify-between text-sm text-muted-foreground">
                      <span>起拍价 {formatMoney(auction.startingPrice)}</span>
                      <span>加价幅度 {formatMoney(auction.minimumBid)}</span>
                    </div>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="rounded-lg bg-muted/50 p-3">
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Clock className="h-4 w-4" />
                        剩余时间
                      </div>
                      <div className="mt-1 font-medium">
                        {getTimeLeft(auction.endTime, now)}
                      </div>
                    </div>
                    <div className="rounded-lg bg-muted/50 p-3">
                      <div className="text-sm text-muted-foreground">出价次数</div>
                      <div className="mt-1 font-medium">{auction.bidCount} 次</div>
                    </div>
                    <div className="rounded-lg bg-muted/50 p-3">
                      <div className="text-sm text-muted-foreground">保证金</div>
                      <div className="mt-1 font-medium">{formatMoney(auction.depositAmount)}</div>
                    </div>
                    <div className="rounded-lg bg-muted/50 p-3">
                      <div className="text-sm text-muted-foreground">结束时间</div>
                      <div className="mt-1 font-medium">{formatDate(auction.endTime)}</div>
                    </div>
                  </div>

                  <Button
                    type="button"
                    size="lg"
                    className="w-full"
                    disabled={auction.status !== 'active'}
                    onClick={openBidDialog}
                  >
                    <Gavel className="mr-2 h-5 w-5" />
                    {auction.status === 'active' ? `出价（最低 ${formatMoney(minBid)}）` : '当前不可出价'}
                  </Button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">出价记录</CardTitle>
                </CardHeader>
                <CardContent>
                  {bidList.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-10 text-muted-foreground">
                      <Inbox className="mb-3 h-10 w-10 opacity-30" />
                      <p>暂无出价记录</p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {bidList.map((bid, index) => {
                        const amount = Number(bid.bidAmount ?? bid.bidPrice ?? 0)
                        const name =
                          bid.userName ||
                          bid.user?.nickname ||
                          bid.user?.username ||
                          `用户 #${bid.userId ?? '-'}`
                        return (
                          <div
                            key={bid.id ?? `${amount}-${index}`}
                            className="flex flex-wrap items-center justify-between gap-2 rounded-md border p-3"
                          >
                            <div className="flex items-center gap-2">
                              <span className="w-5 text-sm text-muted-foreground">{index + 1}</span>
                              <User className="h-4 w-4 text-muted-foreground" />
                              <span className="font-medium">{name}</span>
                              {index === 0 && <Badge variant="success">领先</Badge>}
                            </div>
                            <div className="text-right">
                              <div className="font-semibold text-green-600">
                                {formatMoney(amount)}
                              </div>
                              <div className="text-xs text-muted-foreground">
                                {formatDate(bid.createdAt)}
                              </div>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        )}
      </div>

      <Dialog open={bidOpen} onOpenChange={setBidOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>参与出价</DialogTitle>
          </DialogHeader>
          {auction && (
            <div className="space-y-4">
              <div className="rounded-md bg-muted p-3 text-sm">
                <div>当前价：{formatMoney(auction.currentPrice)}</div>
                <div className="mt-1 text-muted-foreground">
                  最低出价：{formatMoney(minBid)}
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="bid-amount">出价金额（元）</Label>
                <Input
                  id="bid-amount"
                  type="number"
                  min={minBid}
                  step={auction.minimumBid || 1}
                  value={bidAmount}
                  onChange={(event) => setBidAmount(event.target.value)}
                />
              </div>
            </div>
          )}
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={submitting}
              onClick={() => setBidOpen(false)}
            >
              取消
            </Button>
            <Button type="button" disabled={submitting} onClick={() => void handleBid()}>
              {submitting ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Send className="mr-2 h-4 w-4" />
              )}
              确认出价
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default AuctionDetailPage

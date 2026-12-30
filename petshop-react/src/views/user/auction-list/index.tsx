import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { ArrowLeft, Clock, Gavel, Inbox, Loader2, Search } from 'lucide-react'
import { getActiveAuctions, type AuctionProduct } from '@/api/auction'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/Select'
import { DataPagination } from '@/components/business/DataPagination'

export interface AuctionView {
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

const parseConfig = (raw: AuctionProduct['auctionConfig']): Record<string, unknown> => {
  if (!raw) return {}
  if (typeof raw === 'object') return raw as Record<string, unknown>
  try {
    const parsed = JSON.parse(String(raw))
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : {}
  } catch {
    return {}
  }
}

export const toAuctionView = (product: AuctionProduct): AuctionView => {
  const config = parseConfig(product.auctionConfig)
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

const parseList = (raw: unknown): AuctionProduct[] => {
  if (Array.isArray(raw)) return raw as AuctionProduct[]
  const source = raw as { data?: unknown; records?: unknown; list?: unknown } | null
  if (Array.isArray(source?.data)) return source.data as AuctionProduct[]
  if (Array.isArray(source?.records)) return source.records as AuctionProduct[]
  if (Array.isArray(source?.list)) return source.list as AuctionProduct[]
  return []
}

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

const formatMoney = (value: number) =>
  new Intl.NumberFormat('zh-CN', { style: 'currency', currency: 'CNY' }).format(value || 0)

const formatTimeLeft = (endTime: string) => {
  if (!endTime) return '未设置'
  const end = new Date(endTime).getTime()
  if (Number.isNaN(end)) return endTime
  const diff = end - Date.now()
  if (diff <= 0) return '已结束'
  const days = Math.floor(diff / (1000 * 60 * 60 * 24))
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))
  if (days > 0) return `${days}天${hours}时`
  if (hours > 0) return `${hours}时${minutes}分`
  return `${minutes}分`
}

const AuctionListPage = () => {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [auctions, setAuctions] = useState<AuctionView[]>([])
  const [keyword, setKeyword] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [sortBy, setSortBy] = useState('default')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(8)

  const loadAuctions = useCallback(async () => {
    setLoading(true)
    try {
      const res = await getActiveAuctions()
      setAuctions(parseList(res).map(toAuctionView))
    } catch {
      toast.error('获取拍卖列表失败')
      setAuctions([])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadAuctions()
  }, [loadAuctions])

  const filteredList = useMemo(() => {
    const kw = keyword.trim().toLowerCase()
    const list = auctions.filter((item) => {
      const keywordMatched =
        !kw ||
        item.name.toLowerCase().includes(kw) ||
        item.description.toLowerCase().includes(kw)
      const statusMatched = statusFilter === 'all' || item.status === statusFilter
      return keywordMatched && statusMatched
    })
    if (sortBy === 'price_asc') return [...list].sort((a, b) => a.currentPrice - b.currentPrice)
    if (sortBy === 'price_desc') return [...list].sort((a, b) => b.currentPrice - a.currentPrice)
    if (sortBy === 'ending_soon') {
      return [...list].sort(
        (a, b) => new Date(a.endTime).getTime() - new Date(b.endTime).getTime()
      )
    }
    if (sortBy === 'bid_count') return [...list].sort((a, b) => b.bidCount - a.bidCount)
    return list
  }, [auctions, keyword, statusFilter, sortBy])

  const pagedList = useMemo(() => {
    const start = (page - 1) * pageSize
    return filteredList.slice(start, start + pageSize)
  }, [filteredList, page, pageSize])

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
            <div>
              <h1 className="flex items-center gap-2 text-2xl font-bold">
                <Gavel className="h-6 w-6 text-primary" />
                拍卖专场
              </h1>
              <p className="mt-1 text-sm text-muted-foreground">挑选心仪好物，参与限时竞价</p>
            </div>
          </div>
          <Button type="button" variant="outline" onClick={() => navigate('/user')}>
            返回个人中心
          </Button>
        </div>

        <Card>
          <CardContent className="flex flex-wrap items-center gap-3 p-4">
            <div className="relative min-w-[200px] flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={keyword}
                onChange={(event) => {
                  setKeyword(event.target.value)
                  setPage(1)
                }}
                placeholder="搜索拍卖商品"
                className="pl-9"
                aria-label="搜索拍卖商品"
              />
            </div>
            <Select
              value={statusFilter}
              onValueChange={(value) => {
                setStatusFilter(value)
                setPage(1)
              }}
            >
              <SelectTrigger className="w-32" aria-label="拍卖状态">
                <SelectValue placeholder="拍卖状态" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部状态</SelectItem>
                <SelectItem value="active">拍卖中</SelectItem>
                <SelectItem value="pending">即将开始</SelectItem>
                <SelectItem value="ended">已结束</SelectItem>
              </SelectContent>
            </Select>
            <Select
              value={sortBy}
              onValueChange={(value) => {
                setSortBy(value)
                setPage(1)
              }}
            >
              <SelectTrigger className="w-36" aria-label="排序方式">
                <SelectValue placeholder="排序方式" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="default">默认排序</SelectItem>
                <SelectItem value="ending_soon">即将结束</SelectItem>
                <SelectItem value="price_asc">价格从低到高</SelectItem>
                <SelectItem value="price_desc">价格从高到低</SelectItem>
                <SelectItem value="bid_count">出价最多</SelectItem>
              </SelectContent>
            </Select>
            <Button type="button" variant="outline" onClick={() => void loadAuctions()}>
              刷新
            </Button>
          </CardContent>
        </Card>

        {loading ? (
          <div className="flex items-center justify-center py-20 text-muted-foreground">
            <Loader2 className="mr-2 h-5 w-5 animate-spin" />
            加载中...
          </div>
        ) : pagedList.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-16 text-muted-foreground">
              <Inbox className="mb-3 h-12 w-12 opacity-30" />
              <p>暂无拍卖商品</p>
            </CardContent>
          </Card>
        ) : (
          <>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {pagedList.map((item) => (
                <Card key={item.id} className="flex flex-col overflow-hidden">
                  <div className="relative h-44 bg-muted">
                    {item.image ? (
                      <img src={item.image} alt={item.name} className="h-full w-full object-cover" />
                    ) : (
                      <div className="flex h-full items-center justify-center text-4xl">🏷️</div>
                    )}
                    <Badge
                      variant={statusVariants[item.status] || 'secondary'}
                      className="absolute left-2 top-2"
                    >
                      {statusLabels[item.status] || item.status}
                    </Badge>
                  </div>
                  <CardHeader className="pb-2">
                    <CardTitle className="line-clamp-1 text-base">{item.name}</CardTitle>
                    <p className="line-clamp-2 text-sm text-muted-foreground">
                      {item.description || '暂无描述'}
                    </p>
                  </CardHeader>
                  <CardContent className="mt-auto space-y-2 text-sm">
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">当前价</span>
                      <span className="text-lg font-bold text-green-600">
                        {formatMoney(item.currentPrice)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-muted-foreground">
                      <span>起拍价 {formatMoney(item.startingPrice)}</span>
                      <span>出价 {item.bidCount} 次</span>
                    </div>
                    <div className="flex items-center gap-1 text-muted-foreground">
                      <Clock className="h-3.5 w-3.5" />
                      <span>剩余 {formatTimeLeft(item.endTime)}</span>
                    </div>
                    <Button
                      type="button"
                      className="w-full"
                      onClick={() => navigate(`/user/auction/${item.id}`)}
                    >
                      {item.status === 'active' ? '立即出价' : '查看详情'}
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
            <DataPagination
              currentPage={page}
              pageSize={pageSize}
              total={filteredList.length}
              pageSizes={[8, 16, 24, 32]}
              onPageChange={setPage}
              onSizeChange={(size) => {
                setPageSize(size)
                setPage(1)
              }}
            />
          </>
        )}
      </div>
    </div>
  )
}

export default AuctionListPage

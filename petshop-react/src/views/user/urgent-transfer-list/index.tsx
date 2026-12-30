import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { ArrowLeft, Flame, Inbox, Loader2, MapPin, Search, Sparkles } from 'lucide-react'
import { getUrgentTransfers, type UrgentTransfer } from '@/api/transfer'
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

const urgencyLabels: Record<string, string> = {
  normal: '普通',
  urgent: '急转',
  super_urgent: '超急',
}

const urgencyVariants: Record<string, 'default' | 'success' | 'warning' | 'secondary' | 'destructive'> = {
  normal: 'secondary',
  urgent: 'warning',
  super_urgent: 'destructive',
}

const statusLabels: Record<string, string> = {
  available: '转让中',
  pending: '交易中',
  completed: '已完成',
  cancelled: '已取消',
  offline: '已下架',
}

const parsePage = (raw: unknown): { list: UrgentTransfer[]; total: number } => {
  if (Array.isArray(raw)) return { list: raw as UrgentTransfer[], total: raw.length }
  const source = raw as { data?: unknown; records?: unknown; total?: unknown } | null
  const list = Array.isArray(source?.data)
    ? (source.data as UrgentTransfer[])
    : Array.isArray(source?.records)
      ? (source.records as UrgentTransfer[])
      : []
  return { list, total: Number(source?.total) || list.length }
}

const formatMoney = (value?: number | string) => {
  if (value === undefined || value === null || value === '') return '面议'
  const num = Number(value)
  return Number.isFinite(num) ? `¥${num.toFixed(2)}` : `¥${value}`
}

const UrgentTransferListPage = () => {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [items, setItems] = useState<UrgentTransfer[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(12)
  const [keyword, setKeyword] = useState('')
  const [typeFilter, setTypeFilter] = useState('all')
  const [urgencyFilter, setUrgencyFilter] = useState('all')

  const loadItems = useCallback(async () => {
    setLoading(true)
    try {
      const res = await getUrgentTransfers({
        keyword: keyword.trim() || undefined,
        type: typeFilter === 'all' ? undefined : typeFilter,
        urgency: urgencyFilter === 'all' ? undefined : urgencyFilter,
        status: 'available',
        page,
        pageSize,
      })
      const parsed = parsePage(res)
      setItems(parsed.list)
      setTotal(parsed.total)
    } catch {
      toast.error('获取急转列表失败')
      setItems([])
      setTotal(0)
    } finally {
      setLoading(false)
    }
  }, [keyword, typeFilter, urgencyFilter, page, pageSize])

  useEffect(() => {
    void loadItems()
  }, [loadItems])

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
                <Flame className="h-6 w-6 text-orange-500" />
                急转专区
              </h1>
              <p className="mt-1 text-sm text-muted-foreground">个人急转宠物与用品，价格透明</p>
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
                placeholder="搜索标题、品种"
                className="pl-9"
                aria-label="搜索急转信息"
              />
            </div>
            <Select value={typeFilter} onValueChange={(v) => { setTypeFilter(v); setPage(1) }}>
              <SelectTrigger className="w-32" aria-label="宠物类型">
                <SelectValue placeholder="宠物类型" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部类型</SelectItem>
                <SelectItem value="cat">猫</SelectItem>
                <SelectItem value="dog">狗</SelectItem>
                <SelectItem value="other">其他</SelectItem>
              </SelectContent>
            </Select>
            <Select value={urgencyFilter} onValueChange={(v) => { setUrgencyFilter(v); setPage(1) }}>
              <SelectTrigger className="w-32" aria-label="紧急程度">
                <SelectValue placeholder="紧急程度" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部程度</SelectItem>
                <SelectItem value="normal">普通</SelectItem>
                <SelectItem value="urgent">急转</SelectItem>
                <SelectItem value="super_urgent">超急</SelectItem>
              </SelectContent>
            </Select>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setKeyword('')
                setTypeFilter('all')
                setUrgencyFilter('all')
                setPage(1)
              }}
            >
              重置
            </Button>
          </CardContent>
        </Card>

        {loading ? (
          <div className="flex items-center justify-center py-20 text-muted-foreground">
            <Loader2 className="mr-2 h-5 w-5 animate-spin" />
            加载中...
          </div>
        ) : items.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-16 text-muted-foreground">
              <Inbox className="mb-3 h-12 w-12 opacity-30" />
              <p>暂无急转信息</p>
            </CardContent>
          </Card>
        ) : (
          <>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {items.map((item) => (
                <Card key={item.id} className="flex flex-col overflow-hidden">
                  <div className="relative h-44 w-full bg-muted">
                    {item.image || item.images?.[0] ? (
                      <img
                        src={item.image || item.images?.[0]}
                        alt={item.title}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-4xl">🐾</div>
                    )}
                    <Badge
                      variant={urgencyVariants[item.urgency || 'normal'] || 'secondary'}
                      className="absolute left-2 top-2"
                    >
                      {urgencyLabels[item.urgency || 'normal'] || item.urgency}
                    </Badge>
                    <Badge variant="outline" className="absolute right-2 top-2 bg-background">
                      {statusLabels[item.status || 'available'] || item.status}
                    </Badge>
                  </div>
                  <CardHeader className="pb-2">
                    <CardTitle className="line-clamp-1 text-base">{item.title}</CardTitle>
                    <div className="flex flex-wrap gap-1 text-xs text-muted-foreground">
                      {item.type && <span>{item.type}</span>}
                      {item.breed && <span>· {item.breed}</span>}
                      {item.age !== undefined && item.age !== null && <span>· {item.age}</span>}
                    </div>
                  </CardHeader>
                  <CardContent className="flex flex-1 flex-col gap-2 text-sm">
                    <div className="flex items-baseline gap-2">
                      <span className="text-lg font-bold text-orange-600">
                        {formatMoney(item.transferPrice)}
                      </span>
                      {item.originalPrice !== undefined && item.originalPrice !== null && (
                        <span className="text-xs text-muted-foreground line-through">
                          {formatMoney(item.originalPrice)}
                        </span>
                      )}
                    </div>
                    {item.location && (
                      <div className="flex items-center gap-1 text-muted-foreground">
                        <MapPin className="h-3.5 w-3.5" />
                        <span>{item.location}</span>
                      </div>
                    )}
                    <p className="line-clamp-2 text-muted-foreground">
                      {item.description || item.reason || '暂无描述'}
                    </p>
                    <Button
                      type="button"
                      className="mt-auto w-full"
                      onClick={() => navigate(`/user/urgent-transfer/${item.id}`)}
                    >
                      <Sparkles className="mr-1 h-4 w-4" />
                      查看详情
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
            <DataPagination
              currentPage={page}
              pageSize={pageSize}
              total={total}
              pageSizes={[12, 24, 36, 48]}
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

export default UrgentTransferListPage

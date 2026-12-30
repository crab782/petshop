import { useCallback, useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { toast } from 'sonner'
import {
  ArrowLeft,
  Clock,
  Flame,
  Inbox,
  Loader2,
  MapPin,
  PawPrint,
  Phone,
  User,
} from 'lucide-react'
import { getUrgentTransferDetail, type UrgentTransfer } from '@/api/transfer'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'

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

const parseObject = <T,>(raw: unknown): T | null => {
  if (!raw || typeof raw !== 'object') return null
  return raw as T
}

const formatMoney = (value?: number | string) => {
  if (value === undefined || value === null || value === '') return '面议'
  const num = Number(value)
  return Number.isFinite(num) ? `¥${num.toFixed(2)}` : `¥${value}`
}

const formatDate = (value?: string) => {
  if (!value) return '-'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleString('zh-CN')
}

const UrgentTransferDetailPage = () => {
  const navigate = useNavigate()
  const { id } = useParams<{ id: string }>()
  const transferId = Number(id)
  const validId = Number.isFinite(transferId) && transferId > 0
  const [loading, setLoading] = useState(false)
  const [item, setItem] = useState<UrgentTransfer | null>(null)
  const [activeImage, setActiveImage] = useState('')

  const loadDetail = useCallback(async () => {
    if (!validId) return
    setLoading(true)
    try {
      const res = await getUrgentTransferDetail(transferId)
      const detail = parseObject<UrgentTransfer>(res)
      setItem(detail)
      setActiveImage(detail?.image || detail?.images?.[0] || '')
    } catch {
      toast.error('获取急转详情失败')
      setItem(null)
    } finally {
      setLoading(false)
    }
  }, [transferId, validId])

  useEffect(() => {
    void loadDetail()
  }, [loadDetail])

  if (!validId) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center text-muted-foreground">
        <p className="mb-4">无效的急转信息编号</p>
        <Button type="button" onClick={() => navigate('/user/urgent-transfers')}>
          返回急转列表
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
              <Flame className="h-6 w-6 text-orange-500" />
              急转详情
            </h1>
          </div>
          <Button type="button" variant="outline" onClick={() => navigate('/user/urgent-transfers')}>
            返回急转列表
          </Button>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20 text-muted-foreground">
            <Loader2 className="mr-2 h-5 w-5 animate-spin" />
            加载中...
          </div>
        ) : !item ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-16 text-muted-foreground">
              <Inbox className="mb-3 h-12 w-12 opacity-30" />
              <p>急转信息不存在或已下架</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-6 lg:grid-cols-5">
            <div className="space-y-4 lg:col-span-2">
              <Card className="overflow-hidden">
                <div className="h-80 w-full bg-muted">
                  {activeImage ? (
                    <img src={activeImage} alt={item.title} className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full items-center justify-center text-6xl">🐾</div>
                  )}
                </div>
                {(item.images?.length || 0) > 1 && (
                  <CardContent className="flex flex-wrap gap-2 pt-4">
                    {item.images?.map((img, index) => (
                      <button
                        key={`${img}-${index}`}
                        type="button"
                        className={`h-16 w-16 overflow-hidden rounded border-2 ${
                          activeImage === img ? 'border-primary' : 'border-transparent'
                        }`}
                        onClick={() => setActiveImage(img)}
                      >
                        <img src={img} alt={`${item.title}-${index}`} className="h-full w-full object-cover" />
                      </button>
                    ))}
                  </CardContent>
                )}
              </Card>
            </div>

            <div className="space-y-6 lg:col-span-3">
              <Card>
                <CardHeader>
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <CardTitle className="text-2xl">{item.title}</CardTitle>
                    <div className="flex flex-wrap gap-2">
                      <Badge variant={urgencyVariants[item.urgency || 'normal'] || 'secondary'}>
                        {urgencyLabels[item.urgency || 'normal'] || item.urgency}
                      </Badge>
                      <Badge variant="outline">
                        {statusLabels[item.status || 'available'] || item.status || '-'}
                      </Badge>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4 text-sm">
                  <div className="rounded-lg bg-orange-50 p-4">
                    <div className="flex flex-wrap items-baseline gap-3">
                      <span className="text-3xl font-bold text-orange-600">
                        {formatMoney(item.transferPrice)}
                      </span>
                      {item.originalPrice !== undefined && item.originalPrice !== null && (
                        <span className="text-muted-foreground line-through">
                          原价 {formatMoney(item.originalPrice)}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="rounded-lg bg-muted/50 p-3">
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <PawPrint className="h-4 w-4" />
                        宠物类型
                      </div>
                      <div className="mt-1 font-medium">
                        {[item.type, item.breed].filter(Boolean).join(' / ') || '-'}
                      </div>
                    </div>
                    <div className="rounded-lg bg-muted/50 p-3">
                      <div className="text-muted-foreground">年龄 / 性别</div>
                      <div className="mt-1 font-medium">
                        {[item.age !== undefined ? `${item.age}` : '', item.gender]
                          .filter(Boolean)
                          .join(' / ') || '-'}
                      </div>
                    </div>
                    <div className="rounded-lg bg-muted/50 p-3">
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <MapPin className="h-4 w-4" />
                        所在地
                      </div>
                      <div className="mt-1 font-medium">{item.location || '-'}</div>
                    </div>
                    <div className="rounded-lg bg-muted/50 p-3">
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Clock className="h-4 w-4" />
                        发布时间
                      </div>
                      <div className="mt-1 font-medium">{formatDate(item.createdAt)}</div>
                    </div>
                  </div>

                  <div>
                    <div className="mb-1 font-medium">转让原因</div>
                    <p className="whitespace-pre-wrap text-muted-foreground">
                      {item.reason || '暂无说明'}
                    </p>
                  </div>
                  <div>
                    <div className="mb-1 font-medium">详细描述</div>
                    <p className="whitespace-pre-wrap text-muted-foreground">
                      {item.description || '暂无描述'}
                    </p>
                  </div>
                  {item.condition && (
                    <div>
                      <div className="mb-1 font-medium">宠物状况</div>
                      <p className="whitespace-pre-wrap text-muted-foreground">{item.condition}</p>
                    </div>
                  )}

                  <div className="space-y-2 rounded-lg border p-4">
                    <div className="flex items-center gap-2 font-medium">
                      <User className="h-4 w-4" />
                      联系人：{item.userName || '发布者'}
                    </div>
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Phone className="h-4 w-4" />
                      {item.contactPhone ? (
                        <a className="text-primary underline" href={`tel:${item.contactPhone}`}>
                          {item.contactPhone}
                        </a>
                      ) : (
                        <span>暂无联系方式</span>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default UrgentTransferDetailPage

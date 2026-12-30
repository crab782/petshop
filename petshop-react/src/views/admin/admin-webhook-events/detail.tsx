import { useCallback, useEffect, useState, type ReactNode } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'
import { ArrowLeft, RefreshCw } from 'lucide-react'
import {
  getWebhookEventById,
  retryWebhookEvent,
  type WebhookEvent,
} from '@/api/open-api/webhook'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/Dialog'

const statusMeta: Record<string, { label: string; variant: 'success' | 'warning' | 'destructive' }> = {
  pending: { label: '待发送', variant: 'warning' },
  success: { label: '成功', variant: 'success' },
  failed: { label: '失败', variant: 'destructive' },
}

const formatDateTime = (value?: string) => (value ? value.replace('T', ' ').slice(0, 19) : '-')

const formatJson = (value?: string) => {
  if (!value) return '-'
  try {
    return JSON.stringify(JSON.parse(value), null, 2)
  } catch {
    return value
  }
}

function InfoItem({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="rounded-lg border p-3">
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className="mt-1 break-all text-sm">{value}</div>
    </div>
  )
}

export default function AdminWebhookEventDetailPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const idParam = searchParams.get('id') || ''
  const eventId = Number(idParam)

  const [loading, setLoading] = useState(false)
  const [detail, setDetail] = useState<WebhookEvent | null>(null)
  const [tick, setTick] = useState(0)
  const [retryOpen, setRetryOpen] = useState(false)
  const [retrying, setRetrying] = useState(false)

  const loadData = useCallback(async () => {
    if (!eventId || Number.isNaN(eventId)) {
      toast.error('事件 ID 无效')
      setDetail(null)
      return
    }
    setLoading(true)
    try {
      const res = await getWebhookEventById(eventId)
      setDetail(res || null)
    } catch {
      toast.error('获取事件详情失败')
      setDetail(null)
    } finally {
      setLoading(false)
    }
  }, [eventId, tick])

  useEffect(() => {
    loadData()
  }, [loadData])

  const handleBack = () => navigate('/admin/api-management/webhook-events')

  const handleRetry = async () => {
    if (!detail) return
    setRetrying(true)
    try {
      await retryWebhookEvent(detail.id)
      toast.success('重试请求已提交')
      setRetryOpen(false)
      setTick((t) => t + 1)
    } catch {
      toast.error('重试失败')
    } finally {
      setRetrying(false)
    }
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Button variant="outline" size="sm" onClick={handleBack}>
                <ArrowLeft className="mr-1 h-4 w-4" /> 返回
              </Button>
              <CardTitle className="text-lg">Webhook 事件详情</CardTitle>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={() => setTick((t) => t + 1)}>
                <RefreshCw className="mr-1 h-4 w-4" /> 刷新
              </Button>
              {detail?.status === 'failed' ? (
                <Button size="sm" onClick={() => setRetryOpen(true)}>
                  重试
                </Button>
              ) : null}
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="py-8 text-center text-muted-foreground">加载中...</div>
          ) : !detail ? (
            <div className="py-8 text-center text-muted-foreground">事件不存在</div>
          ) : (
            <div className="space-y-4">
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
                <InfoItem label="事件 ID" value={detail.id} />
                <InfoItem label="订阅 ID" value={detail.subscriptionId ?? '-'} />
                <InfoItem label="事件类型" value={detail.eventType || '-'} />
                <InfoItem
                  label="状态"
                  value={
                    <Badge variant={statusMeta[detail.status]?.variant || 'secondary'}>
                      {statusMeta[detail.status]?.label || detail.status || '-'}
                    </Badge>
                  }
                />
                <InfoItem label="HTTP 状态码" value={detail.httpStatus ?? '-'} />
                <InfoItem label="重试次数" value={detail.retryCount ?? 0} />
                <InfoItem label="最大重试次数" value={detail.maxRetries ?? '-'} />
                <InfoItem label="下次重试时间" value={formatDateTime(detail.nextRetryAt)} />
                <InfoItem label="发送时间" value={formatDateTime(detail.sentAt)} />
                <InfoItem label="创建时间" value={formatDateTime(detail.createdAt)} />
                <InfoItem label="更新时间" value={formatDateTime(detail.updatedAt)} />
              </div>
              <div className="rounded-lg border p-3">
                <div className="text-xs text-muted-foreground">事件数据</div>
                <pre className="mt-2 max-h-[320px] overflow-auto rounded bg-muted p-3 text-xs">
                  {formatJson(detail.eventData)}
                </pre>
              </div>
              <div className="rounded-lg border p-3">
                <div className="text-xs text-muted-foreground">响应内容</div>
                <pre className="mt-2 max-h-[240px] overflow-auto rounded bg-muted p-3 text-xs">
                  {formatJson(detail.responseBody)}
                </pre>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={retryOpen} onOpenChange={setRetryOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>重试事件</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            确定要重试事件「{detail?.id}」吗？事件状态将被重置为待发送。
          </p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRetryOpen(false)}>
              取消
            </Button>
            <Button onClick={handleRetry} disabled={retrying}>
              {retrying ? '提交中...' : '确定'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

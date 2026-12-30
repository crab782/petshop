import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { Eye, RefreshCw, RotateCcw, Search } from 'lucide-react'
import {
  getWebhookEvents,
  getFailedWebhookEvents,
  retryWebhookEvent,
  type WebhookEvent,
} from '@/api/open-api/webhook'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Badge } from '@/components/ui/Badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/Select'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/Dialog'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/Table'
import { DataPagination } from '@/components/business/DataPagination'

const statusOptions = [
  { value: 'pending', label: '待发送' },
  { value: 'success', label: '成功' },
  { value: 'failed', label: '失败' },
]

const statusMeta: Record<string, { label: string; variant: 'success' | 'warning' | 'destructive' }> = {
  pending: { label: '待发送', variant: 'warning' },
  success: { label: '成功', variant: 'success' },
  failed: { label: '失败', variant: 'destructive' },
}

const formatDateTime = (value?: string) => (value ? value.replace('T', ' ').slice(0, 19) : '-')

export default function AdminWebhookEventsPage() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [list, setList] = useState<WebhookEvent[]>([])
  const [filters, setFilters] = useState({ subscriptionId: '', status: 'all' })
  const [appliedFilters, setAppliedFilters] = useState({ subscriptionId: '', status: 'all' })
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [tick, setTick] = useState(0)
  const [retryTarget, setRetryTarget] = useState<WebhookEvent | null>(null)
  const [retryOpen, setRetryOpen] = useState(false)
  const [retrying, setRetrying] = useState(false)

  const loadData = useCallback(async () => {
    setLoading(true)
    try {
      const subscriptionId = appliedFilters.subscriptionId.trim()
        ? Number(appliedFilters.subscriptionId.trim())
        : undefined
      const res =
        appliedFilters.status === 'failed'
          ? await getFailedWebhookEvents(200)
          : await getWebhookEvents({
              subscriptionId:
                subscriptionId !== undefined && !Number.isNaN(subscriptionId) ? subscriptionId : undefined,
              status: appliedFilters.status === 'all' ? undefined : appliedFilters.status,
              page: 1,
              size: 200,
            })
      setList(Array.isArray(res) ? res : [])
    } catch {
      toast.error('加载事件列表失败')
      setList([])
    } finally {
      setLoading(false)
    }
  }, [appliedFilters, tick])

  useEffect(() => {
    loadData()
  }, [loadData])

  const filteredList = useMemo(() => {
    const subscriptionId = appliedFilters.subscriptionId.trim()
    return list.filter((item) => {
      if (appliedFilters.status !== 'all' && item.status !== appliedFilters.status) return false
      if (subscriptionId && String(item.subscriptionId ?? '') !== subscriptionId) return false
      return true
    })
  }, [list, appliedFilters])

  const pagedList = useMemo(() => {
    const start = (page - 1) * pageSize
    return filteredList.slice(start, start + pageSize)
  }, [filteredList, page, pageSize])

  useEffect(() => {
    setPage(1)
  }, [filteredList.length])

  const handleSearch = () => {
    setAppliedFilters({ ...filters })
    setPage(1)
    setTick((t) => t + 1)
  }

  const handleReset = () => {
    const reset = { subscriptionId: '', status: 'all' }
    setFilters(reset)
    setAppliedFilters(reset)
    setPage(1)
    setTick((t) => t + 1)
  }

  const handleView = (row: WebhookEvent) => {
    navigate(`/admin/api-management/webhook-events/detail?id=${row.id}`)
  }

  const openRetry = (row: WebhookEvent) => {
    setRetryTarget(row)
    setRetryOpen(true)
  }

  const handleRetry = async () => {
    if (!retryTarget) return
    setRetrying(true)
    try {
      await retryWebhookEvent(retryTarget.id)
      toast.success('重试请求已提交')
      setRetryOpen(false)
      setRetryTarget(null)
      setTick((t) => t + 1)
    } catch {
      toast.error('重试失败')
    } finally {
      setRetrying(false)
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg">Webhook 事件监控</CardTitle>
            <Button variant="outline" onClick={() => setTick((t) => t + 1)}>
              <RefreshCw className="mr-2 h-4 w-4" /> 刷新
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
            <Input
              value={filters.subscriptionId}
              onChange={(e) => setFilters({ ...filters, subscriptionId: e.target.value })}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleSearch()
              }}
              placeholder="订阅 ID"
            />
            <Select
              value={filters.status}
              onValueChange={(v) => setFilters({ ...filters, status: v })}
            >
              <SelectTrigger>
                <SelectValue placeholder="全部状态" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部状态</SelectItem>
                {statusOptions.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <div className="flex items-center gap-2 md:col-span-2">
              <Button onClick={handleSearch}>
                <Search className="mr-2 h-4 w-4" /> 查询
              </Button>
              <Button variant="outline" onClick={handleReset}>
                <RotateCcw className="mr-2 h-4 w-4" /> 重置
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="pt-6">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>事件 ID</TableHead>
                <TableHead>订阅 ID</TableHead>
                <TableHead>事件类型</TableHead>
                <TableHead>状态</TableHead>
                <TableHead>HTTP 状态</TableHead>
                <TableHead>重试次数</TableHead>
                <TableHead>发送时间</TableHead>
                <TableHead>创建时间</TableHead>
                <TableHead className="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={9} className="py-8 text-center text-muted-foreground">
                    加载中...
                  </TableCell>
                </TableRow>
              ) : pagedList.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={9} className="py-8 text-center text-muted-foreground">
                    暂无数据
                  </TableCell>
                </TableRow>
              ) : (
                pagedList.map((row) => (
                  <TableRow key={row.id}>
                    <TableCell>{row.id}</TableCell>
                    <TableCell>{row.subscriptionId ?? '-'}</TableCell>
                    <TableCell>{row.eventType || '-'}</TableCell>
                    <TableCell>
                      <Badge variant={statusMeta[row.status]?.variant || 'secondary'}>
                        {statusMeta[row.status]?.label || row.status || '-'}
                      </Badge>
                    </TableCell>
                    <TableCell>{row.httpStatus ?? '-'}</TableCell>
                    <TableCell>
                      {row.retryCount ?? 0}
                      {row.maxRetries !== undefined ? ` / ${row.maxRetries}` : ''}
                    </TableCell>
                    <TableCell>{formatDateTime(row.sentAt)}</TableCell>
                    <TableCell>{formatDateTime(row.createdAt)}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button size="sm" variant="outline" onClick={() => handleView(row)}>
                          <Eye className="mr-1 h-4 w-4" /> 详情
                        </Button>
                        {row.status === 'failed' ? (
                          <Button size="sm" variant="outline" onClick={() => openRetry(row)}>
                            重试
                          </Button>
                        ) : null}
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
          <DataPagination
            className="mt-4"
            currentPage={page}
            pageSize={pageSize}
            total={filteredList.length}
            onPageChange={setPage}
            onSizeChange={(size) => {
              setPageSize(size)
              setPage(1)
            }}
            showJumper
          />
        </CardContent>
      </Card>

      <Dialog open={retryOpen} onOpenChange={setRetryOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>重试事件</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            确定要重试事件「{retryTarget?.id}」吗？事件状态将被重置为待发送。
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

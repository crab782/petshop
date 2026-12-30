import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { Loader2, Plus, RefreshCw, Trash2 } from 'lucide-react'
import {
  deleteDeveloperWebhookSubscription,
  disableDeveloperWebhookSubscription,
  enableDeveloperWebhookSubscription,
  getDeveloperApplications,
  getDeveloperWebhookSubscriptions,
  resolveDeveloperId,
  type DeveloperApplication,
  type DeveloperWebhookSubscription,
} from '@/api/developer'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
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
import { DataPagination } from '@/components/business/DataPagination'

const formatDateTime = (value?: string) => {
  if (!value) return '-'
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString('zh-CN', { hour12: false })
}

export function DeveloperWebhooks() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [subscriptions, setSubscriptions] = useState<DeveloperWebhookSubscription[]>([])
  const [apps, setApps] = useState<DeveloperApplication[]>([])
  const [appId, setAppId] = useState('')
  const [status, setStatus] = useState('')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [deleteTarget, setDeleteTarget] = useState<DeveloperWebhookSubscription | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [togglingId, setTogglingId] = useState<number | null>(null)

  const loadData = useCallback(async () => {
    setLoading(true)
    try {
      const developerId = await resolveDeveloperId()
      const appList = await getDeveloperApplications(developerId, 'user')
      const safeApps = Array.isArray(appList) ? appList : []
      setApps(safeApps)
      const results = await Promise.all(
        safeApps.map(async (app) => {
          try {
            const list = await getDeveloperWebhookSubscriptions(app.id)
            return Array.isArray(list) ? list : []
          } catch {
            return []
          }
        })
      )
      setSubscriptions(results.flat())
    } catch {
      toast.error('加载 Webhook 订阅失败')
      setSubscriptions([])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadData()
  }, [loadData])

  const filtered = useMemo(() => {
    return subscriptions.filter((item) => {
      const matchApp = !appId || String(item.appId) === appId
      const matchStatus =
        !status || (status === 'enabled' ? item.enabled : !item.enabled)
      return matchApp && matchStatus
    })
  }, [subscriptions, appId, status])

  const pageData = useMemo(() => {
    const start = (page - 1) * pageSize
    return filtered.slice(start, start + pageSize)
  }, [filtered, page, pageSize])

  const handleToggle = async (item: DeveloperWebhookSubscription) => {
    setTogglingId(item.id)
    try {
      if (item.enabled) {
        await disableDeveloperWebhookSubscription(item.id)
        toast.success('已禁用订阅')
      } else {
        await enableDeveloperWebhookSubscription(item.id)
        toast.success('已启用订阅')
      }
      await loadData()
    } catch {
      toast.error(item.enabled ? '禁用订阅失败' : '启用订阅失败')
    } finally {
      setTogglingId(null)
    }
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await deleteDeveloperWebhookSubscription(deleteTarget.id)
      toast.success('Webhook 订阅已删除')
      setDeleteTarget(null)
      await loadData()
    } catch {
      toast.error('删除订阅失败')
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="space-y-5 p-5">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Webhook 订阅</CardTitle>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={loadData} disabled={loading}>
                <RefreshCw className="mr-1 h-4 w-4" />
                刷新
              </Button>
              <Button size="sm" onClick={() => navigate('/developer/webhook-subscriptions/create')}>
                <Plus className="mr-1 h-4 w-4" />
                创建订阅
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="mb-4 flex flex-wrap items-center gap-4">
            <Select
              value={appId}
              onValueChange={(value) => {
                setAppId(value)
                setPage(1)
              }}
            >
              <SelectTrigger className="w-[220px]">
                <SelectValue placeholder="全部应用" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">全部应用</SelectItem>
                {apps.map((app) => (
                  <SelectItem key={app.id} value={String(app.id)}>
                    {app.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select
              value={status}
              onValueChange={(value) => {
                setStatus(value)
                setPage(1)
              }}
            >
              <SelectTrigger className="w-[160px]">
                <SelectValue placeholder="全部状态" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">全部状态</SelectItem>
                <SelectItem value="enabled">已启用</SelectItem>
                <SelectItem value="disabled">已禁用</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {loading ? (
            <div className="flex justify-center py-10">
              <Loader2 className="h-8 w-8 animate-spin text-green-500" />
            </div>
          ) : filtered.length === 0 ? (
            <div className="py-10 text-center text-muted-foreground">暂无 Webhook 订阅</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="border-b bg-muted/50">
                    <th className="p-3 text-left text-sm font-medium">所属应用</th>
                    <th className="p-3 text-left text-sm font-medium">事件类型</th>
                    <th className="p-3 text-left text-sm font-medium">回调地址</th>
                    <th className="p-3 text-left text-sm font-medium">状态</th>
                    <th className="p-3 text-left text-sm font-medium">重试次数</th>
                    <th className="p-3 text-left text-sm font-medium">超时(秒)</th>
                    <th className="p-3 text-left text-sm font-medium">最近触发</th>
                    <th className="p-3 text-left text-sm font-medium">创建时间</th>
                    <th className="w-44 p-3 text-left text-sm font-medium">操作</th>
                  </tr>
                </thead>
                <tbody>
                  {pageData.map((item) => (
                    <tr key={item.id} className="border-b hover:bg-muted/50">
                      <td className="p-3 text-sm">
                        {apps.find((app) => app.id === item.appId)?.name || `应用#${item.appId}`}
                      </td>
                      <td className="p-3 text-sm font-medium">{item.eventType}</td>
                      <td className="max-w-[280px] truncate p-3 text-sm" title={item.callbackUrl}>
                        {item.callbackUrl}
                      </td>
                      <td className="p-3">
                        <Badge variant={item.enabled ? 'default' : 'secondary'}>
                          {item.enabled ? '已启用' : '已禁用'}
                        </Badge>
                      </td>
                      <td className="p-3 text-sm">{item.retryCount ?? '-'}</td>
                      <td className="p-3 text-sm">{item.timeoutSeconds ?? '-'}</td>
                      <td className="p-3 text-sm">{formatDateTime(item.lastTriggeredAt)}</td>
                      <td className="p-3 text-sm">{formatDateTime(item.createdAt)}</td>
                      <td className="p-3">
                        <div className="flex flex-wrap items-center gap-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            loading={togglingId === item.id}
                            onClick={() => handleToggle(item)}
                          >
                            {item.enabled ? '禁用' : '启用'}
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-red-600"
                            onClick={() => setDeleteTarget(item)}
                          >
                            <Trash2 className="mr-1 h-4 w-4" />
                            删除
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {filtered.length > 0 ? (
            <div className="mt-4">
              <DataPagination
                currentPage={page}
                pageSize={pageSize}
                total={filtered.length}
                pageSizes={[10, 20, 50]}
                onPageChange={setPage}
                onSizeChange={(size) => {
                  setPageSize(size)
                  setPage(1)
                }}
              />
            </div>
          ) : null}
        </CardContent>
      </Card>

      <Dialog open={Boolean(deleteTarget)} onOpenChange={(open) => { if (!open) setDeleteTarget(null) }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>删除 Webhook 订阅</DialogTitle>
          </DialogHeader>
          <div className="py-2 text-sm">
            确定要删除事件「{deleteTarget?.eventType}」的订阅吗？删除后不可恢复。
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteTarget(null)}>
              取消
            </Button>
            <Button variant="destructive" loading={deleting} onClick={handleDelete}>
              确认删除
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default DeveloperWebhooks

import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { Eye, Loader2, Plus, RefreshCw, Trash2 } from 'lucide-react'
import {
  deleteDeveloperApplication,
  getDeveloperApplications,
  resolveDeveloperId,
  type DeveloperApplication,
} from '@/api/developer'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Input } from '@/components/ui/Input'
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

const appTypeText: Record<string, string> = {
  internal: '内部应用',
  external: '外部应用',
  partner: '合作伙伴应用',
}

const statusText: Record<string, string> = {
  pending: '待审核',
  approved: '已通过',
  rejected: '已拒绝',
  suspended: '已暂停',
}

const statusVariant = (status: string): 'default' | 'secondary' | 'destructive' | 'outline' => {
  if (status === 'approved') return 'default'
  if (status === 'rejected') return 'destructive'
  if (status === 'pending') return 'secondary'
  return 'outline'
}

const formatDateTime = (value?: string) => {
  if (!value) return '-'
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString('zh-CN', { hour12: false })
}

export function DeveloperApplications() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [apps, setApps] = useState<DeveloperApplication[]>([])
  const [keyword, setKeyword] = useState('')
  const [status, setStatus] = useState('')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [deleteTarget, setDeleteTarget] = useState<DeveloperApplication | null>(null)
  const [deleting, setDeleting] = useState(false)

  const loadApps = useCallback(async () => {
    setLoading(true)
    try {
      const developerId = await resolveDeveloperId()
      const data = await getDeveloperApplications(developerId, 'user')
      setApps(Array.isArray(data) ? data : [])
    } catch {
      toast.error('加载应用列表失败')
      setApps([])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadApps()
  }, [loadApps])

  const filtered = useMemo(() => {
    const key = keyword.trim().toLowerCase()
    return apps.filter((app) => {
      const matchKeyword =
        !key ||
        (app.name || '').toLowerCase().includes(key) ||
        (app.contactName || '').toLowerCase().includes(key)
      const matchStatus = !status || app.status === status
      return matchKeyword && matchStatus
    })
  }, [apps, keyword, status])

  const pageData = useMemo(() => {
    const start = (page - 1) * pageSize
    return filtered.slice(start, start + pageSize)
  }, [filtered, page, pageSize])

  const handleDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await deleteDeveloperApplication(deleteTarget.id)
      toast.success('应用已删除')
      setDeleteTarget(null)
      await loadApps()
    } catch {
      toast.error('删除应用失败')
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="space-y-5 p-5">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>我的应用</CardTitle>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={loadApps} disabled={loading}>
                <RefreshCw className="mr-1 h-4 w-4" />
                刷新
              </Button>
              <Button size="sm" onClick={() => navigate('/developer/applications/create')}>
                <Plus className="mr-1 h-4 w-4" />
                创建应用
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="mb-4 flex flex-wrap items-center gap-4">
            <Input
              className="w-[220px]"
              placeholder="搜索应用名称/联系人"
              value={keyword}
              onChange={(event) => {
                setKeyword(event.target.value)
                setPage(1)
              }}
            />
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
                <SelectItem value="pending">待审核</SelectItem>
                <SelectItem value="approved">已通过</SelectItem>
                <SelectItem value="rejected">已拒绝</SelectItem>
                <SelectItem value="suspended">已暂停</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {loading ? (
            <div className="flex justify-center py-10">
              <Loader2 className="h-8 w-8 animate-spin text-green-500" />
            </div>
          ) : filtered.length === 0 ? (
            <div className="py-10 text-center text-muted-foreground">暂无应用</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="border-b bg-muted/50">
                    <th className="p-3 text-left text-sm font-medium">应用名称</th>
                    <th className="p-3 text-left text-sm font-medium">应用类型</th>
                    <th className="p-3 text-left text-sm font-medium">联系人</th>
                    <th className="p-3 text-left text-sm font-medium">状态</th>
                    <th className="p-3 text-left text-sm font-medium">创建时间</th>
                    <th className="w-44 p-3 text-left text-sm font-medium">操作</th>
                  </tr>
                </thead>
                <tbody>
                  {pageData.map((app) => (
                    <tr key={app.id} className="border-b hover:bg-muted/50">
                      <td className="p-3 text-sm font-medium">{app.name}</td>
                      <td className="p-3 text-sm">{appTypeText[app.appType] || app.appType}</td>
                      <td className="p-3 text-sm">{app.contactName || '-'}</td>
                      <td className="p-3">
                        <Badge variant={statusVariant(app.status)}>{statusText[app.status] || app.status}</Badge>
                      </td>
                      <td className="p-3 text-sm">{formatDateTime(app.createdAt)}</td>
                      <td className="p-3">
                        <div className="flex items-center gap-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => navigate(`/developer/applications/${app.id}`)}
                          >
                            <Eye className="mr-1 h-4 w-4" />
                            详情
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-red-600"
                            onClick={() => setDeleteTarget(app)}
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
            <DialogTitle>删除应用</DialogTitle>
          </DialogHeader>
          <div className="py-2 text-sm">确定要删除应用「{deleteTarget?.name}」吗？删除后不可恢复。</div>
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

export default DeveloperApplications

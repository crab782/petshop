import { useCallback, useEffect, useState } from 'react'
import { toast } from 'sonner'
import { Search, RefreshCw, Eye, Check, X } from 'lucide-react'
import {
  getServiceAuditRecords,
  getServiceAuditRecordDetail,
  approveServiceAudit,
  rejectServiceAudit,
  getAuditStatistics,
} from '@/api/pms/service-control'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/Dialog'
import { Badge } from '@/components/ui/Badge'
import { Checkbox } from '@/components/ui/Checkbox'
import { DataPagination } from '@/components/business/DataPagination'

const statusOptions = [
  { label: '待审核', value: 'pending' },
  { label: '已通过', value: 'approved' },
  { label: '已驳回', value: 'rejected' },
]

const getStatusBadge = (status: string) => {
  const map: Record<string, { variant: 'default' | 'secondary' | 'destructive' | 'outline'; label: string }> = {
    pending: { variant: 'destructive', label: '待审核' },
    approved: { variant: 'default', label: '已通过' },
    rejected: { variant: 'secondary', label: '已驳回' },
  }
  return map[status] || { variant: 'outline', label: status || '-' }
}

export default function ServiceAuditPage() {
  const [loading, setLoading] = useState(false)
  const [list, setList] = useState<any[]>([])
  const [stats, setStats] = useState<any>({})
  const [filters, setFilters] = useState({ keyword: '', status: '', auditType: '' })
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [total, setTotal] = useState(0)
  const [tick, setTick] = useState(0)
  const [selectedIds, setSelectedIds] = useState<number[]>([])

  const [detail, setDetail] = useState<any>(null)
  const [detailVisible, setDetailVisible] = useState(false)
  const [rejectTarget, setRejectTarget] = useState<any>(null)
  const [rejectReason, setRejectReason] = useState('')

  const loadData = useCallback(async () => {
    setLoading(true)
    try {
      const params = {
        keyword: filters.keyword || undefined,
        status: filters.status || undefined,
        auditType: filters.auditType || undefined,
      }
      const [res, statRes] = await Promise.all([
        getServiceAuditRecords(params) as any,
        getAuditStatistics(params) as any,
      ])
      const all: any[] = Array.isArray(res) ? res : res?.list ?? res?.data ?? []
      const filtered = all.filter((item) => {
        if (filters.keyword) {
          const kw = filters.keyword.toLowerCase()
          return [item.serviceName, item.merchantName, item.id]
            .map((v) => String(v ?? '').toLowerCase())
            .some((v) => v.includes(kw))
        }
        if (filters.status && item.status !== filters.status) return false
        if (filters.auditType && item.auditType !== filters.auditType) return false
        return true
      })
      const serverPaged = !Array.isArray(res) && (res?.total !== undefined || res?.list !== undefined)
      setList(serverPaged ? filtered : filtered.slice((page - 1) * pageSize, page * pageSize))
      setTotal(serverPaged && !filters.keyword && !filters.status && !filters.auditType ? Number(res?.total ?? filtered.length) : filtered.length)
      setStats(statRes || {})
    } catch (error) {
      toast.error('加载服务审核列表失败')
      console.error(error)
    } finally {
      setLoading(false)
    }
  }, [filters, page, pageSize, tick])

  useEffect(() => {
    loadData()
  }, [loadData])

  const handleSearch = () => {
    setPage(1)
    setTick((t) => t + 1)
  }

  const handleReset = () => {
    setFilters({ keyword: '', status: '', auditType: '' })
    setPage(1)
    setTick((t) => t + 1)
  }

  const openDetail = async (row: any) => {
    try {
      const res: any = await getServiceAuditRecordDetail(row.id).catch(() => row)
      setDetail(res || row)
    } catch {
      setDetail(row)
    }
    setDetailVisible(true)
  }

  const handleApprove = async (row: any) => {
    try {
      await approveServiceAudit(row.id)
      toast.success('审核已通过')
      setTick((t) => t + 1)
    } catch (error) {
      toast.error('审核通过失败')
    }
  }

  const openReject = (row: any) => {
    setRejectTarget(row)
    setRejectReason('')
  }

  const handleReject = async () => {
    if (!rejectTarget) return
    if (!rejectReason.trim()) {
      toast.warning('请填写驳回原因')
      return
    }
    try {
      await rejectServiceAudit(rejectTarget.id, { reason: rejectReason.trim() })
      toast.success('已驳回')
      setRejectTarget(null)
      setTick((t) => t + 1)
    } catch (error) {
      toast.error('驳回失败')
    }
  }

  const pendingSelected = list.filter((item) => selectedIds.includes(item.id) && item.status === 'pending')

  const batchAudit = async (action: 'approve' | 'reject') => {
    if (pendingSelected.length === 0) {
      toast.warning('请选择待审核记录')
      return
    }
    try {
      for (const item of pendingSelected) {
        if (action === 'approve') await approveServiceAudit(item.id)
        else await rejectServiceAudit(item.id, { reason: '批量驳回' })
      }
      toast.success(action === 'approve' ? '批量通过成功' : '批量驳回成功')
      setSelectedIds([])
      setTick((t) => t + 1)
    } catch (error) {
      toast.error('批量操作失败')
    }
  }

  return (
    <div className="pms-service-audit space-y-6">
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {[
          { label: '审核总数', value: stats.total ?? 0 },
          { label: '待审核', value: stats.pending ?? 0 },
          { label: '已通过', value: stats.approved ?? 0 },
          { label: '已驳回', value: stats.rejected ?? 0 },
        ].map((item) => (
          <Card key={item.label}>
            <CardContent className="p-4">
              <div className="text-sm text-muted-foreground">{item.label}</div>
              <div className="text-2xl font-bold">{item.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">搜索筛选</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
            <div className="space-y-2">
              <Label>关键词</Label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={filters.keyword}
                  onChange={(e) => setFilters({ ...filters, keyword: e.target.value })}
                  onKeyUp={(e) => e.key === 'Enter' && handleSearch()}
                  placeholder="服务名称/商家"
                  className="pl-9"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>审核状态</Label>
              <Select value={filters.status || 'all'} onValueChange={(v) => setFilters({ ...filters, status: v === 'all' ? '' : v })}>
                <SelectTrigger><SelectValue placeholder="全部" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">全部</SelectItem>
                  {statusOptions.map((opt) => <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>审核类型</Label>
              <Select value={filters.auditType || 'all'} onValueChange={(v) => setFilters({ ...filters, auditType: v === 'all' ? '' : v })}>
                <SelectTrigger><SelectValue placeholder="全部" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">全部</SelectItem>
                  <SelectItem value="new">新上架</SelectItem>
                  <SelectItem value="modify">修改</SelectItem>
                  <SelectItem value="offline">下架</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-end gap-2">
              <Button onClick={handleSearch}><Search className="mr-2 h-4 w-4" /> 搜索</Button>
              <Button variant="outline" onClick={handleReset}><RefreshCw className="mr-2 h-4 w-4" /> 重置</Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="pt-6">
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <span className="text-sm text-muted-foreground">已选 {pendingSelected.length} 项</span>
            <Button size="sm" variant="outline" onClick={() => batchAudit('approve')}>批量通过</Button>
            <Button size="sm" variant="outline" onClick={() => batchAudit('reject')}>批量驳回</Button>
          </div>
          <div className="overflow-hidden rounded-lg border">
            <table className="w-full">
              <thead className="bg-muted/50">
                <tr>
                  <th className="w-12 px-4 py-3 text-left">
                    <Checkbox
                      checked={list.length > 0 && selectedIds.length === list.length}
                      onCheckedChange={(checked) => setSelectedIds(checked ? list.map((i) => i.id) : [])}
                    />
                  </th>
                  <th className="px-4 py-3 text-left text-sm font-medium">服务名称</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">商家</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">审核类型</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">提交时间</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">状态</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {loading ? (
                  <tr><td colSpan={7} className="px-4 py-8 text-center text-muted-foreground">加载中...</td></tr>
                ) : list.length === 0 ? (
                  <tr><td colSpan={7} className="px-4 py-8 text-center text-muted-foreground">暂无数据</td></tr>
                ) : list.map((row) => (
                  <tr key={row.id} className="hover:bg-muted/50">
                    <td className="px-4 py-3">
                      <Checkbox
                        checked={selectedIds.includes(row.id)}
                        onCheckedChange={(checked) =>
                          setSelectedIds((prev) => (checked ? [...prev, row.id] : prev.filter((id) => id !== row.id)))
                        }
                      />
                    </td>
                    <td className="px-4 py-3 text-sm">{row.serviceName || '-'}</td>
                    <td className="px-4 py-3 text-sm">{row.merchantName || '-'}</td>
                    <td className="px-4 py-3 text-sm">{row.auditType || '-'}</td>
                    <td className="px-4 py-3 text-sm">{row.submitTime || row.createTime || '-'}</td>
                    <td className="px-4 py-3">
                      <Badge variant={getStatusBadge(row.status).variant}>{getStatusBadge(row.status).label}</Badge>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <Button size="sm" variant="outline" onClick={() => openDetail(row)}>
                          <Eye className="mr-1 h-4 w-4" /> 详情
                        </Button>
                        {row.status === 'pending' && (
                          <>
                            <Button size="sm" onClick={() => handleApprove(row)}>
                              <Check className="mr-1 h-4 w-4" /> 通过
                            </Button>
                            <Button size="sm" variant="destructive" onClick={() => openReject(row)}>
                              <X className="mr-1 h-4 w-4" /> 驳回
                            </Button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-4">
            <DataPagination
              currentPage={page}
              pageSize={pageSize}
              total={total}
              onPageChange={setPage}
              onSizeChange={(size) => { setPageSize(size); setPage(1) }}
            />
          </div>
        </CardContent>
      </Card>

      <Dialog open={detailVisible} onOpenChange={setDetailVisible}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader><DialogTitle>审核详情</DialogTitle></DialogHeader>
          {detail && (
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div><div className="text-muted-foreground">服务名称</div><div className="font-medium">{detail.serviceName || '-'}</div></div>
              <div><div className="text-muted-foreground">商家</div><div className="font-medium">{detail.merchantName || '-'}</div></div>
              <div><div className="text-muted-foreground">审核类型</div><div className="font-medium">{detail.auditType || '-'}</div></div>
              <div><div className="text-muted-foreground">状态</div><div className="font-medium">{getStatusBadge(detail.status).label}</div></div>
              <div><div className="text-muted-foreground">提交时间</div><div className="font-medium">{detail.submitTime || detail.createTime || '-'}</div></div>
              <div><div className="text-muted-foreground">审核人</div><div className="font-medium">{detail.auditorName || '-'}</div></div>
              <div className="col-span-2"><div className="text-muted-foreground">说明</div><div className="mt-1 rounded bg-muted/50 p-2">{detail.reason || detail.description || '-'}</div></div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setDetailVisible(false)}>关闭</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(rejectTarget)} onOpenChange={(open) => !open && setRejectTarget(null)}>
        <DialogContent className="sm:max-w-[420px]">
          <DialogHeader><DialogTitle>驳回审核</DialogTitle></DialogHeader>
          <div className="space-y-2">
            <Label>驳回原因</Label>
            <textarea
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              className="min-h-[90px] w-full rounded-md border p-2"
              placeholder="请输入驳回原因"
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRejectTarget(null)}>取消</Button>
            <Button variant="destructive" onClick={handleReject}>确认驳回</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

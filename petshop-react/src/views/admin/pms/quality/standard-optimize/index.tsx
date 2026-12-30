import { useCallback, useEffect, useState } from 'react'
import { toast } from 'sonner'
import { Search, RefreshCw, Eye, CheckCircle } from 'lucide-react'
import {
  getStandardOptimizations,
  getStandardOptimizationDetail,
  getStandardOptimizationStatistics,
  updateQualityStandard,
} from '@/api/pms/quality-control'
import { Button } from '@/components/ui/Button'
import { Card, CardContent } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/Dialog'
import { Badge } from '@/components/ui/Badge'
import { DataPagination } from '@/components/business/DataPagination'

const statusBadge = (status: string) => {
  if (status === 'pending') return { variant: 'destructive' as const, label: '待处理' }
  if (status === 'adopted') return { variant: 'default' as const, label: '已采纳' }
  if (status === 'processed') return { variant: 'secondary' as const, label: '已处理' }
  return { variant: 'secondary' as const, label: status || '-' }
}

export default function StandardOptimizePage() {
  const [loading, setLoading] = useState(false)
  const [list, setList] = useState<any[]>([])
  const [stats, setStats] = useState<any>({})
  const [filters, setFilters] = useState({ keyword: '', status: '' })
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [total, setTotal] = useState(0)
  const [tick, setTick] = useState(0)
  const [detail, setDetail] = useState<any>(null)
  const [adoptTarget, setAdoptTarget] = useState<any>(null)
  const [adoptForm, setAdoptForm] = useState({ content: '', remark: '' })

  const loadData = useCallback(async () => {
    setLoading(true)
    try {
      const [res, statRes] = await Promise.all([
        getStandardOptimizations({ keyword: filters.keyword || undefined, status: filters.status || undefined }) as any,
        getStandardOptimizationStatistics() as any,
      ])
      const all: any[] = Array.isArray(res) ? res : res?.list ?? res?.data ?? []
      const serverPaged = !Array.isArray(res) && (res?.total !== undefined || res?.list !== undefined)
      setList(serverPaged ? all.slice((page - 1) * pageSize, page * pageSize) : all)
      setTotal(serverPaged ? Number(res?.total ?? all.length) : all.length)
      setStats(statRes || {})
    } catch (error) {
      toast.error('加载标准优化建议失败')
    } finally {
      setLoading(false)
    }
  }, [filters, page, pageSize, tick])

  useEffect(() => { loadData() }, [loadData])

  const openDetail = async (row: any) => {
    try {
      const res: any = await getStandardOptimizationDetail(row.id)
      setDetail(res || row)
    } catch {
      setDetail(row)
    }
  }

  const openAdopt = (row: any) => {
    setAdoptTarget(row)
    setAdoptForm({ content: row.suggestedContent || row.optimizationContent || '', remark: '' })
  }

  const submitAdopt = async () => {
    if (!adoptTarget) return
    if (!adoptForm.content.trim()) {
      toast.warning('请填写优化后内容')
      return
    }
    try {
      await updateQualityStandard(adoptTarget.standardId ?? adoptTarget.id, {
        content: adoptForm.content.trim(),
        remark: adoptForm.remark,
        status: 'adopted',
      })
      toast.success('采纳成功')
      setAdoptTarget(null)
      setTick((t) => t + 1)
    } catch (error) {
      toast.error('采纳失败')
    }
  }

  return (
    <div className="pms-standard-optimize space-y-6">
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {[
          { label: '优化建议总数', value: stats.total ?? 0 },
          { label: '待处理', value: stats.pending ?? 0 },
          { label: '已采纳', value: stats.adopted ?? 0 },
          { label: '已处理', value: stats.processed ?? 0 },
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
        <CardContent className="pt-6">
          <div className="mb-4 grid grid-cols-1 gap-4 md:grid-cols-4">
            <div className="relative md:col-span-2">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input value={filters.keyword} onChange={(e) => { setFilters({ ...filters, keyword: e.target.value }); setPage(1) }} onKeyUp={(e) => e.key === 'Enter' && setTick((t) => t + 1)} placeholder="标准/建议内容" className="pl-9" />
            </div>
            <Select value={filters.status || 'all'} onValueChange={(v) => { setFilters({ ...filters, status: v === 'all' ? '' : v }); setPage(1) }}>
              <SelectTrigger><SelectValue placeholder="全部状态" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部状态</SelectItem>
                <SelectItem value="pending">待处理</SelectItem>
                <SelectItem value="adopted">已采纳</SelectItem>
                <SelectItem value="processed">已处理</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" onClick={() => { setFilters({ keyword: '', status: '' }); setPage(1); setTick((t) => t + 1) }}>
              <RefreshCw className="mr-2 h-4 w-4" /> 重置
            </Button>
          </div>
          <div className="overflow-hidden rounded-lg border">
            <table className="w-full">
              <thead className="bg-muted/50">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium">优化建议</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">关联标准</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">状态</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">提交时间</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {loading ? (
                  <tr><td colSpan={5} className="px-4 py-8 text-center text-muted-foreground">加载中...</td></tr>
                ) : list.length === 0 ? (
                  <tr><td colSpan={5} className="px-4 py-8 text-center text-muted-foreground">暂无数据</td></tr>
                ) : list.map((row) => {
                  const badge = statusBadge(row.status)
                  return (
                    <tr key={row.id} className="hover:bg-muted/50">
                      <td className="max-w-[260px] truncate px-4 py-3 text-sm">{row.suggestedContent || row.optimizationContent || row.content || '-'}</td>
                      <td className="px-4 py-3 text-sm">{row.standardName || row.standardId || '-'}</td>
                      <td className="px-4 py-3"><Badge variant={badge.variant}>{badge.label}</Badge></td>
                      <td className="px-4 py-3 text-sm">{row.createTime || '-'}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <Button size="sm" variant="outline" onClick={() => openDetail(row)}><Eye className="mr-1 h-4 w-4" /> 详情</Button>
                          {row.status === 'pending' && (
                            <Button size="sm" onClick={() => openAdopt(row)}><CheckCircle className="mr-1 h-4 w-4" /> 采纳</Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
          <div className="mt-4">
            <DataPagination currentPage={page} pageSize={pageSize} total={total} onPageChange={setPage} onSizeChange={(s) => { setPageSize(s); setPage(1) }} />
          </div>
        </CardContent>
      </Card>

      <Dialog open={Boolean(detail)} onOpenChange={(open) => !open && setDetail(null)}>
        <DialogContent className="sm:max-w-[520px]">
          <DialogHeader><DialogTitle>标准优化建议详情</DialogTitle></DialogHeader>
          {detail && (
            <div className="space-y-2 text-sm">
              <div><span className="text-muted-foreground">优化建议：</span>{detail.suggestedContent || detail.optimizationContent || detail.content || '-'}</div>
              <div><span className="text-muted-foreground">关联标准：</span>{detail.standardName || detail.standardId || '-'}</div>
              <div><span className="text-muted-foreground">状态：</span>{statusBadge(detail.status).label}</div>
              <div><span className="text-muted-foreground">提交时间：</span>{detail.createTime || '-'}</div>
              <div><span className="text-muted-foreground">原因说明：</span>{detail.reason || detail.description || '-'}</div>
            </div>
          )}
          <DialogFooter><Button variant="outline" onClick={() => setDetail(null)}>关闭</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(adoptTarget)} onOpenChange={(open) => !open && setAdoptTarget(null)}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader><DialogTitle>采纳优化建议</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>优化后标准内容</Label>
              <textarea value={adoptForm.content} onChange={(e) => setAdoptForm({ ...adoptForm, content: e.target.value })} className="min-h-[100px] w-full rounded-md border p-2" placeholder="请输入优化后内容" />
            </div>
            <div className="space-y-2">
              <Label>备注</Label>
              <Input value={adoptForm.remark} onChange={(e) => setAdoptForm({ ...adoptForm, remark: e.target.value })} placeholder="备注" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAdoptTarget(null)}>取消</Button>
            <Button onClick={submitAdopt}>确认采纳</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

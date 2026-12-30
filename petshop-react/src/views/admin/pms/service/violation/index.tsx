import { useCallback, useEffect, useState } from 'react'
import { toast } from 'sonner'
import { Search, RefreshCw, Eye, CheckCircle } from 'lucide-react'
import {
  getViolationRecords,
  getViolationDetail,
  handleViolation,
  getViolationStatistics,
} from '@/api/pms/service-control'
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
  if (status === 'processed' || status === 'handled') return { variant: 'default' as const, label: '已处理' }
  if (status === 'appealed') return { variant: 'secondary' as const, label: '已申诉' }
  return { variant: 'secondary' as const, label: status || '-' }
}

export default function ViolationPage() {
  const [loading, setLoading] = useState(false)
  const [list, setList] = useState<any[]>([])
  const [stats, setStats] = useState<any>({})
  const [filters, setFilters] = useState({ keyword: '', status: '' })
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [total, setTotal] = useState(0)
  const [tick, setTick] = useState(0)
  const [detail, setDetail] = useState<any>(null)
  const [handleTarget, setHandleTarget] = useState<any>(null)
  const [handleForm, setHandleForm] = useState({ result: '', penalty: '', remark: '' })

  const loadData = useCallback(async () => {
    setLoading(true)
    try {
      const [res, statRes] = await Promise.all([
        getViolationRecords({ keyword: filters.keyword || undefined, status: filters.status || undefined }) as any,
        getViolationStatistics() as any,
      ])
      const all: any[] = Array.isArray(res) ? res : res?.list ?? res?.data ?? []
      const serverPaged = !Array.isArray(res) && (res?.total !== undefined || res?.list !== undefined)
      setList(serverPaged ? all.slice((page - 1) * pageSize, page * pageSize) : all)
      setTotal(serverPaged ? Number(res?.total ?? all.length) : all.length)
      setStats(statRes || {})
    } catch (error) {
      toast.error('加载违规记录失败')
    } finally {
      setLoading(false)
    }
  }, [filters, page, pageSize, tick])

  useEffect(() => { loadData() }, [loadData])

  const loadDetail = async (row: any) => {
    try {
      const res: any = await getViolationDetail(row.id)
      setDetail(res || row)
    } catch {
      setDetail(row)
    }
  }

  const openHandle = (row: any) => {
    setHandleTarget(row)
    setHandleForm({ result: '', penalty: '', remark: '' })
  }

  const submitHandle = async () => {
    if (!handleTarget) return
    if (!handleForm.result.trim()) {
      toast.warning('请填写处理结果')
      return
    }
    try {
      await handleViolation(handleTarget.id, { result: handleForm.result.trim(), penalty: handleForm.penalty, remark: handleForm.remark })
      toast.success('处理成功')
      setHandleTarget(null)
      setTick((t) => t + 1)
    } catch (error) {
      toast.error('处理失败')
    }
  }

  return (
    <div className="pms-violation space-y-6">
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {[
          { label: '违规总数', value: stats.total ?? 0 },
          { label: '待处理', value: stats.pending ?? 0 },
          { label: '已处理', value: stats.processed ?? 0 },
          { label: '申诉中', value: stats.appealed ?? 0 },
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
              <Input value={filters.keyword} onChange={(e) => { setFilters({ ...filters, keyword: e.target.value }); setPage(1) }} onKeyUp={(e) => e.key === 'Enter' && setTick((t) => t + 1)} placeholder="违规内容/商家" className="pl-9" />
            </div>
            <Select value={filters.status || 'all'} onValueChange={(v) => { setFilters({ ...filters, status: v === 'all' ? '' : v }); setPage(1) }}>
              <SelectTrigger><SelectValue placeholder="全部状态" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部状态</SelectItem>
                <SelectItem value="pending">待处理</SelectItem>
                <SelectItem value="processed">已处理</SelectItem>
                <SelectItem value="appealed">申诉中</SelectItem>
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
                  <th className="px-4 py-3 text-left text-sm font-medium">违规内容</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">商家</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">严重程度</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">状态</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">发现时间</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {loading ? (
                  <tr><td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">加载中...</td></tr>
                ) : list.length === 0 ? (
                  <tr><td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">暂无数据</td></tr>
                ) : list.map((row) => {
                  const badge = statusBadge(row.status)
                  return (
                    <tr key={row.id} className="hover:bg-muted/50">
                      <td className="max-w-[240px] truncate px-4 py-3 text-sm">{row.content || row.description || row.violationContent || '-'}</td>
                      <td className="px-4 py-3 text-sm">{row.merchantName || '-'}</td>
                      <td className="px-4 py-3"><Badge variant={row.severity === 'high' || row.level === 'high' ? 'destructive' : 'secondary'}>{row.severity || row.level || '-'}</Badge></td>
                      <td className="px-4 py-3"><Badge variant={badge.variant}>{badge.label}</Badge></td>
                      <td className="px-4 py-3 text-sm">{row.createTime || row.detectTime || '-'}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <Button size="sm" variant="outline" onClick={() => loadDetail(row)}><Eye className="mr-1 h-4 w-4" /> 详情</Button>
                          {row.status === 'pending' && (
                            <Button size="sm" onClick={() => openHandle(row)}><CheckCircle className="mr-1 h-4 w-4" /> 处理</Button>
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
          <DialogHeader><DialogTitle>违规详情</DialogTitle></DialogHeader>
          {detail && (
            <div className="space-y-2 text-sm">
              <div><span className="text-muted-foreground">违规内容：</span>{detail.content || detail.description || detail.violationContent || '-'}</div>
              <div><span className="text-muted-foreground">商家：</span>{detail.merchantName || '-'}</div>
              <div><span className="text-muted-foreground">严重程度：</span>{detail.severity || detail.level || '-'}</div>
              <div><span className="text-muted-foreground">状态：</span>{statusBadge(detail.status).label}</div>
              <div><span className="text-muted-foreground">发现时间：</span>{detail.createTime || detail.detectTime || '-'}</div>
              <div><span className="text-muted-foreground">处理结果：</span>{detail.handleResult || detail.result || '-'}</div>
              <div><span className="text-muted-foreground">处罚：</span>{detail.penalty || '-'}</div>
              <div><span className="text-muted-foreground">备注：</span>{detail.remark || '-'}</div>
            </div>
          )}
          <DialogFooter><Button variant="outline" onClick={() => setDetail(null)}>关闭</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(handleTarget)} onOpenChange={(open) => !open && setHandleTarget(null)}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader><DialogTitle>处理违规</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>处理结果</Label>
              <textarea value={handleForm.result} onChange={(e) => setHandleForm({ ...handleForm, result: e.target.value })} className="min-h-[80px] w-full rounded-md border p-2" placeholder="请输入处理结果" />
            </div>
            <div className="space-y-2">
              <Label>处罚措施</Label>
              <Input value={handleForm.penalty} onChange={(e) => setHandleForm({ ...handleForm, penalty: e.target.value })} placeholder="如：警告 / 罚款" />
            </div>
            <div className="space-y-2">
              <Label>备注</Label>
              <Input value={handleForm.remark} onChange={(e) => setHandleForm({ ...handleForm, remark: e.target.value })} placeholder="备注" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setHandleTarget(null)}>取消</Button>
            <Button onClick={submitHandle}>确认处理</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

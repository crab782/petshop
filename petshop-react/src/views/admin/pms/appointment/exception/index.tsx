import { useCallback, useEffect, useState } from 'react'
import { toast } from 'sonner'
import { Search, RefreshCw, Eye, CheckCircle } from 'lucide-react'
import {
  getAppointmentExceptions,
  getAppointmentExceptionDetail,
  handleAppointmentException,
  getAppointmentExceptionStatistics,
  getTimeoutUnconfirmedAppointments,
  getResourceConflictAppointments,
} from '@/api/pms/appointment-control'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/Dialog'
import { Badge } from '@/components/ui/Badge'
import { DataPagination } from '@/components/business/DataPagination'

const statusBadge = (status: string) => {
  if (status === 'pending') return { variant: 'destructive' as const, label: '待处理' }
  if (status === 'processing') return { variant: 'default' as const, label: '处理中' }
  if (status === 'resolved') return { variant: 'secondary' as const, label: '已解决' }
  return { variant: 'secondary' as const, label: status || '-' }
}

export default function AppointmentExceptionPage() {
  const [loading, setLoading] = useState(false)
  const [list, setList] = useState<any[]>([])
  const [stats, setStats] = useState<any>({})
  const [timeoutList, setTimeoutList] = useState<any[]>([])
  const [conflictList, setConflictList] = useState<any[]>([])
  const [filters, setFilters] = useState({ keyword: '', status: '', startDate: '', endDate: '' })
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [tick, setTick] = useState(0)
  const [detail, setDetail] = useState<any>(null)
  const [handleTarget, setHandleTarget] = useState<any>(null)
  const [handleForm, setHandleForm] = useState({ result: '', remark: '' })

  const loadData = useCallback(async () => {
    setLoading(true)
    try {
      const [res, statRes, timeoutRes, conflictRes] = await Promise.all([
        getAppointmentExceptions({
          keyword: filters.keyword || undefined,
          status: filters.status || undefined,
          startDate: filters.startDate || undefined,
          endDate: filters.endDate || undefined,
        }) as any,
        getAppointmentExceptionStatistics() as any,
        getTimeoutUnconfirmedAppointments() as any,
        getResourceConflictAppointments() as any,
      ])
      const all: any[] = Array.isArray(res) ? res : res?.list ?? res?.data ?? []
      const serverPaged = !Array.isArray(res) && (res?.total !== undefined || res?.list !== undefined)
      setList(serverPaged ? all.slice((page - 1) * pageSize, page * pageSize) : all)
      setStats(statRes || {})
      setTimeoutList(Array.isArray(timeoutRes) ? timeoutRes : timeoutRes?.list ?? timeoutRes?.data ?? [])
      setConflictList(Array.isArray(conflictRes) ? conflictRes : conflictRes?.list ?? conflictRes?.data ?? [])
    } catch (error) {
      toast.error('加载预约异常失败')
    } finally {
      setLoading(false)
    }
  }, [filters, page, pageSize, tick])

  useEffect(() => { loadData() }, [loadData])

  const loadDetail = async (row: any) => {
    try {
      const res: any = await getAppointmentExceptionDetail(row.id)
      setDetail(res || row)
    } catch {
      setDetail(row)
    }
  }

  const openHandle = (row: any) => {
    setHandleTarget(row)
    setHandleForm({ result: '', remark: '' })
  }

  const submitHandle = async () => {
    if (!handleTarget) return
    if (!handleForm.result.trim()) {
      toast.warning('请填写处理结果')
      return
    }
    try {
      await handleAppointmentException(handleTarget.id, { result: handleForm.result.trim(), remark: handleForm.remark })
      toast.success('处理成功')
      setHandleTarget(null)
      setTick((t) => t + 1)
    } catch (error) {
      toast.error('处理失败')
    }
  }

  return (
    <div className="pms-appointment-exception space-y-6">
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {[
          { label: '异常总数', value: stats.totalExceptions ?? 0 },
          { label: '待处理', value: stats.pendingExceptions ?? 0 },
          { label: '处理中', value: stats.processingExceptions ?? 0 },
          { label: '已解决', value: stats.resolvedExceptions ?? 0 },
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
          <div className="grid grid-cols-1 gap-4 md:grid-cols-5">
            <div className="relative md:col-span-2">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input value={filters.keyword} onChange={(e) => { setFilters({ ...filters, keyword: e.target.value }); setPage(1) }} onKeyUp={(e) => e.key === 'Enter' && setTick((t) => t + 1)} placeholder="异常内容/预约号/商家" className="pl-9" />
            </div>
            <Select value={filters.status || 'all'} onValueChange={(v) => { setFilters({ ...filters, status: v === 'all' ? '' : v }); setPage(1) }}>
              <SelectTrigger><SelectValue placeholder="全部状态" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部状态</SelectItem>
                <SelectItem value="pending">待处理</SelectItem>
                <SelectItem value="processing">处理中</SelectItem>
                <SelectItem value="resolved">已解决</SelectItem>
              </SelectContent>
            </Select>
            <Input type="date" value={filters.startDate} onChange={(e) => { setFilters({ ...filters, startDate: e.target.value }); setPage(1) }} />
            <div className="flex items-center gap-2">
              <Input type="date" value={filters.endDate} onChange={(e) => { setFilters({ ...filters, endDate: e.target.value }); setPage(1) }} />
              <Button variant="outline" onClick={() => setTick((t) => t + 1)}><RefreshCw className="h-4 w-4" /></Button>
            </div>
          </div>
          <div className="mt-4 overflow-hidden rounded-lg border">
            <table className="w-full">
              <thead className="bg-muted/50">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium">异常类型</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">预约号</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">描述</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">商家</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">状态</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">发生时间</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {loading ? (
                  <tr><td colSpan={7} className="px-4 py-8 text-center text-muted-foreground">加载中...</td></tr>
                ) : list.length === 0 ? (
                  <tr><td colSpan={7} className="px-4 py-8 text-center text-muted-foreground">暂无数据</td></tr>
                ) : list.map((row) => {
                  const badge = statusBadge(row.status)
                  return (
                    <tr key={row.id} className="hover:bg-muted/50">
                      <td className="px-4 py-3 text-sm">{row.exceptionType || row.type || '-'}</td>
                      <td className="px-4 py-3 text-sm">{row.appointmentNo || '-'}</td>
                      <td className="max-w-[220px] truncate px-4 py-3 text-sm">{row.description || '-'}</td>
                      <td className="px-4 py-3 text-sm">{row.merchantName || '-'}</td>
                      <td className="px-4 py-3"><Badge variant={badge.variant}>{badge.label}</Badge></td>
                      <td className="px-4 py-3 text-sm">{row.createTime || row.exceptionTime || '-'}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <Button size="sm" variant="outline" onClick={() => loadDetail(row)}><Eye className="mr-1 h-4 w-4" /> 详情</Button>
                          {row.status !== 'resolved' && (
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
            <DataPagination currentPage={page} pageSize={pageSize} total={Array.isArray(list) ? list.length : 0} onPageChange={setPage} onSizeChange={(s) => { setPageSize(s); setPage(1) }} />
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle className="text-lg">超时未确认预约</CardTitle></CardHeader>
          <CardContent>
            {timeoutList.length === 0 ? (
              <div className="py-6 text-center text-sm text-muted-foreground">暂无超时未确认预约</div>
            ) : (
              <div className="space-y-2">
                {timeoutList.slice(0, 8).map((item, idx) => (
                  <div key={item.id ?? idx} className="flex items-center justify-between rounded border px-3 py-2 text-sm">
                    <span>{item.appointmentNo || item.id} · {item.userName || '-'}</span>
                    <span className="text-muted-foreground">{item.appointmentTime || item.createTime || '-'}</span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="text-lg">资源冲突预约</CardTitle></CardHeader>
          <CardContent>
            {conflictList.length === 0 ? (
              <div className="py-6 text-center text-sm text-muted-foreground">暂无资源冲突预约</div>
            ) : (
              <div className="space-y-2">
                {conflictList.slice(0, 8).map((item, idx) => (
                  <div key={item.id ?? idx} className="flex items-center justify-between rounded border px-3 py-2 text-sm">
                    <span>{item.appointmentNo || item.id} · {item.resourceName || item.merchantName || '-'}</span>
                    <span className="text-muted-foreground">{item.appointmentTime || item.conflictTime || '-'}</span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Dialog open={Boolean(detail)} onOpenChange={(open) => !open && setDetail(null)}>
        <DialogContent className="sm:max-w-[520px]">
          <DialogHeader><DialogTitle>预约异常详情</DialogTitle></DialogHeader>
          {detail && (
            <div className="space-y-2 text-sm">
              <div><span className="text-muted-foreground">异常类型：</span>{detail.exceptionType || detail.type || '-'}</div>
              <div><span className="text-muted-foreground">预约号：</span>{detail.appointmentNo || '-'}</div>
              <div><span className="text-muted-foreground">描述：</span>{detail.description || '-'}</div>
              <div><span className="text-muted-foreground">商家：</span>{detail.merchantName || '-'}</div>
              <div><span className="text-muted-foreground">状态：</span>{statusBadge(detail.status).label}</div>
              <div><span className="text-muted-foreground">发生时间：</span>{detail.createTime || detail.exceptionTime || '-'}</div>
              <div><span className="text-muted-foreground">处理结果：</span>{detail.handleResult || detail.result || '-'}</div>
              <div><span className="text-muted-foreground">备注：</span>{detail.remark || '-'}</div>
            </div>
          )}
          <DialogFooter><Button variant="outline" onClick={() => setDetail(null)}>关闭</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(handleTarget)} onOpenChange={(open) => !open && setHandleTarget(null)}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader><DialogTitle>处理预约异常</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>处理结果</Label>
              <textarea value={handleForm.result} onChange={(e) => setHandleForm({ ...handleForm, result: e.target.value })} className="min-h-[80px] w-full rounded-md border p-2" placeholder="请输入处理结果" />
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

import { useCallback, useEffect, useRef, useState } from 'react'
import { toast } from 'sonner'
import { Search, RefreshCw, Eye, CheckCircle, Bell } from 'lucide-react'
import * as echarts from 'echarts'
import type { EChartsOption } from 'echarts'
import {
  getExceptionList,
  getExceptionStats,
  processException,
  notifyException,
  getMerchants,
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
  if (status === 'processing') return { variant: 'default' as const, label: '处理中' }
  if (status === 'resolved' || status === 'handled') return { variant: 'secondary' as const, label: '已解决' }
  return { variant: 'secondary' as const, label: status || '-' }
}

export default function QualityExceptionPage() {
  const [loading, setLoading] = useState(false)
  const [list, setList] = useState<any[]>([])
  const [stats, setStats] = useState<any>({})
  const [merchants, setMerchants] = useState<any[]>([])
  const [filters, setFilters] = useState({ keyword: '', status: '', merchantId: '', exceptionType: '' })
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [total, setTotal] = useState(0)
  const [tick, setTick] = useState(0)
  const [detail, setDetail] = useState<any>(null)
  const [handleTarget, setHandleTarget] = useState<any>(null)
  const [handleForm, setHandleForm] = useState({ result: '', remark: '' })

  const chartDom = useRef<HTMLDivElement | null>(null)
  const chartRef = useRef<echarts.ECharts | null>(null)

  const loadData = useCallback(async () => {
    setLoading(true)
    try {
      const [res, statRes, merchantRes] = await Promise.all([
        getExceptionList({
          keyword: filters.keyword || undefined,
          status: filters.status || undefined,
          merchantId: filters.merchantId || undefined,
          exceptionType: filters.exceptionType || undefined,
        }) as any,
        getExceptionStats() as any,
        getMerchants() as any,
      ])
      const all: any[] = Array.isArray(res) ? res : res?.list ?? res?.data ?? []
      const serverPaged = !Array.isArray(res) && (res?.total !== undefined || res?.list !== undefined)
      setList(serverPaged ? all.slice((page - 1) * pageSize, page * pageSize) : all)
      setTotal(serverPaged ? Number(res?.total ?? all.length) : all.length)
      setStats(statRes || {})
      setMerchants(Array.isArray(merchantRes) ? merchantRes : merchantRes?.list ?? merchantRes?.data ?? [])
    } catch (error) {
      toast.error('加载质量异常失败')
    } finally {
      setLoading(false)
    }
  }, [filters, page, pageSize, tick])

  useEffect(() => { loadData() }, [loadData])

  useEffect(() => {
    if (!chartDom.current) return
    if (chartRef.current) chartRef.current.dispose()
    const chart = echarts.init(chartDom.current)
    chartRef.current = chart
    const typeCount: Record<string, number> = {}
    list.forEach((item) => {
      const key = item.exceptionType || '其他'
      typeCount[key] = (typeCount[key] || 0) + 1
    })
    const option: EChartsOption = {
      title: { text: '异常类型分布', left: 'center' },
      tooltip: { trigger: 'item' },
      series: [
        {
          type: 'pie',
          radius: ['40%', '65%'],
          data: Object.entries(typeCount).map(([name, value]) => ({ name, value })),
        },
      ],
    }
    chart.setOption(option)
    const handler = () => chart.resize()
    window.addEventListener('resize', handler)
    return () => {
      window.removeEventListener('resize', handler)
      chart.dispose()
      chartRef.current = null
    }
  }, [list])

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
      await processException({ id: handleTarget.id, result: handleForm.result.trim(), remark: handleForm.remark })
      toast.success('处理成功')
      setHandleTarget(null)
      setTick((t) => t + 1)
    } catch (error) {
      toast.error('处理失败')
    }
  }

  const handleNotify = async (row: any) => {
    try {
      await notifyException({ id: row.id, message: `异常通知：${row.description || row.exceptionType || ''}` })
      toast.success('通知已发送')
      setTick((t) => t + 1)
    } catch (error) {
      toast.error('通知发送失败')
    }
  }

  return (
    <div className="pms-quality-exception space-y-6">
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

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardContent className="pt-6">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
              <div className="relative md:col-span-2">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input value={filters.keyword} onChange={(e) => { setFilters({ ...filters, keyword: e.target.value }); setPage(1) }} onKeyUp={(e) => e.key === 'Enter' && setTick((t) => t + 1)} placeholder="异常描述" className="pl-9" />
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
              <Button variant="outline" onClick={() => { setFilters({ keyword: '', status: '', merchantId: '', exceptionType: '' }); setPage(1); setTick((t) => t + 1) }}>
                <RefreshCw className="mr-2 h-4 w-4" /> 重置
              </Button>
              <Select value={filters.merchantId || 'all'} onValueChange={(v) => { setFilters({ ...filters, merchantId: v === 'all' ? '' : v }); setPage(1) }}>
                <SelectTrigger className="md:col-span-2"><SelectValue placeholder="全部商家" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">全部商家</SelectItem>
                  {merchants.map((m: any) => <SelectItem key={m.id} value={String(m.id)}>{m.name || m.merchantName || m.id}</SelectItem>)}
                </SelectContent>
              </Select>
              <Input value={filters.exceptionType} onChange={(e) => { setFilters({ ...filters, exceptionType: e.target.value }); setPage(1) }} placeholder="异常类型" />
            </div>
          </CardContent>
        </Card>
        <Card><CardContent className="pt-6"><div ref={chartDom} className="h-[220px] w-full" /></CardContent></Card>
      </div>

      <Card>
        <CardContent className="pt-6">
          <div className="overflow-hidden rounded-lg border">
            <table className="w-full">
              <thead className="bg-muted/50">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium">异常类型</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">描述</th>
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
                      <td className="px-4 py-3 text-sm">{row.exceptionType || '-'}</td>
                      <td className="max-w-[220px] truncate px-4 py-3 text-sm">{row.description || '-'}</td>
                      <td className="px-4 py-3"><Badge variant={row.severity === 'high' || row.severity === 'critical' ? 'destructive' : 'secondary'}>{row.severity || '-'}</Badge></td>
                      <td className="px-4 py-3"><Badge variant={badge.variant}>{badge.label}</Badge></td>
                      <td className="px-4 py-3 text-sm">{row.detectedAt || row.createTime || '-'}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1">
                          <Button size="sm" variant="outline" onClick={() => setDetail(row)}><Eye className="mr-1 h-4 w-4" /> 详情</Button>
                          {row.status !== 'resolved' && (
                            <>
                              <Button size="sm" onClick={() => openHandle(row)}><CheckCircle className="mr-1 h-4 w-4" /> 处理</Button>
                              <Button size="sm" variant="outline" onClick={() => handleNotify(row)}><Bell className="mr-1 h-4 w-4" /> 通知</Button>
                            </>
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
        <DialogContent className="sm:max-w-[560px]">
          <DialogHeader><DialogTitle>质量异常详情</DialogTitle></DialogHeader>
          {detail && (
            <div className="space-y-3 text-sm">
              <div><span className="text-muted-foreground">异常类型：</span>{detail.exceptionType || '-'}</div>
              <div><span className="text-muted-foreground">描述：</span>{detail.description || '-'}</div>
              <div><span className="text-muted-foreground">严重程度：</span>{detail.severity || '-'}</div>
              <div><span className="text-muted-foreground">状态：</span>{statusBadge(detail.status).label}</div>
              <div><span className="text-muted-foreground">发现时间：</span>{detail.detectedAt || '-'}</div>
              <div><span className="text-muted-foreground">处理人：</span>{detail.handlerName || '-'}</div>
              <div><span className="text-muted-foreground">处理时间：</span>{detail.handledAt || '-'}</div>
              <div><span className="text-muted-foreground">处理结果：</span>{detail.handleResult || '-'}</div>
              {detail.evidenceUrl && (
                <div>
                  <div className="mb-1 text-muted-foreground">证据图片：</div>
                  <img src={detail.evidenceUrl} alt="证据" className="max-h-60 rounded border object-contain" />
                </div>
              )}
              {Array.isArray(detail.handleRecords) && detail.handleRecords.length > 0 && (
                <div>
                  <div className="mb-1 text-muted-foreground">处理记录：</div>
                  <div className="space-y-1">
                    {detail.handleRecords.map((r: any, idx: number) => (
                      <div key={idx} className="rounded border px-2 py-1 text-xs">
                        {r.time || r.createTime || ''} {r.handlerName || r.operator || ''}：{r.content || r.result || r.remark || ''}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
          <DialogFooter><Button variant="outline" onClick={() => setDetail(null)}>关闭</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(handleTarget)} onOpenChange={(open) => !open && setHandleTarget(null)}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader><DialogTitle>处理质量异常</DialogTitle></DialogHeader>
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

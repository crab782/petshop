import { useCallback, useEffect, useRef, useState } from 'react'
import { toast } from 'sonner'
import { Search, RefreshCw, Eye, AlertTriangle } from 'lucide-react'
import * as echarts from 'echarts'
import type { EChartsOption } from 'echarts'
import {
  getQualityMonitor,
  getQualityTrend,
  getQualityAlerts,
  getQualityMonitorStatistics,
} from '@/api/pms/service-control'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/Dialog'
import { Badge } from '@/components/ui/Badge'
import { DataPagination } from '@/components/business/DataPagination'

export default function ServiceQualityMonitorPage() {
  const [loading, setLoading] = useState(false)
  const [stats, setStats] = useState<any>({})
  const [alerts, setAlerts] = useState<any[]>([])
  const [trend, setTrend] = useState<any>({})
  const [keyword, setKeyword] = useState('')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [total, setTotal] = useState(0)
  const [tick, setTick] = useState(0)
  const [detail, setDetail] = useState<any>(null)

  const trendRef = useRef<HTMLDivElement | null>(null)
  const chartRef = useRef<echarts.ECharts | null>(null)

  const loadData = useCallback(async () => {
    setLoading(true)
    try {
      const [statRes, alertsRes, trendRes] = await Promise.all([
        getQualityMonitorStatistics() as any,
        getQualityAlerts() as any,
        getQualityTrend() as any,
      ])
      setStats(statRes || {})
      const list: any[] = Array.isArray(alertsRes) ? alertsRes : alertsRes?.list ?? alertsRes?.data ?? []
      setAlerts(list)
      setTotal(list.length)
      setTrend(trendRes || {})
    } catch (error) {
      toast.error('加载质量监控数据失败')
    } finally {
      setLoading(false)
    }
  }, [tick])

  useEffect(() => { loadData() }, [loadData])

  useEffect(() => {
    if (!trendRef.current) return
    if (chartRef.current) chartRef.current.dispose()
    const chart = echarts.init(trendRef.current)
    chartRef.current = chart
    const trendList: any[] = Array.isArray(trend)
      ? trend
      : trend?.list ?? trend?.data ?? trend?.trend ?? trend?.points ?? []
    const option: EChartsOption = {
      title: { text: '服务质量趋势', left: 'center' },
      tooltip: { trigger: 'axis' },
      grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
      xAxis: { type: 'category', data: trendList.map((i: any) => i.date || i.month || i.label || '') },
      yAxis: { type: 'value' },
      series: [
        {
          name: '质量得分',
          type: 'line',
          smooth: true,
          data: trendList.map((i: any) => Number(i.score ?? i.avgScore ?? i.value ?? 0)),
          itemStyle: { color: '#409EFF' },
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
  }, [trend])

  const filtered = keyword
    ? alerts.filter((a) =>
        [a.message, a.merchantName, a.serviceName, a.type]
          .map((v) => String(v ?? '').toLowerCase())
          .some((v) => v.includes(keyword.toLowerCase()))
      )
    : alerts
  const paged = filtered.slice((page - 1) * pageSize, page * pageSize)

  return (
    <div className="pms-quality-monitor space-y-6">
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {[
          { label: '检查总数', value: stats.totalChecks ?? 0 },
          { label: '合格率', value: `${Number(stats.passRate ?? 0).toFixed(1)}%` },
          { label: '平均分', value: Number(stats.avgScore ?? 0).toFixed(1) },
          { label: '告警数量', value: stats.alertCount ?? 0 },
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
          <div ref={trendRef} className="h-[280px] w-full" />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <CardTitle className="text-lg">质量监控告警</CardTitle>
            <div className="flex items-center gap-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input value={keyword} onChange={(e) => { setKeyword(e.target.value); setPage(1) }} placeholder="告警内容/商家" className="w-56 pl-9" />
              </div>
              <Button variant="outline" onClick={() => setTick((t) => t + 1)}><RefreshCw className="mr-2 h-4 w-4" /> 刷新</Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-hidden rounded-lg border">
            <table className="w-full">
              <thead className="bg-muted/50">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium">告警消息</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">类型</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">等级</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">商家/服务</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">状态</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">时间</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {loading ? (
                  <tr><td colSpan={7} className="px-4 py-8 text-center text-muted-foreground">加载中...</td></tr>
                ) : paged.length === 0 ? (
                  <tr><td colSpan={7} className="px-4 py-8 text-center text-muted-foreground">暂无数据</td></tr>
                ) : paged.map((row) => (
                  <tr key={row.id} className="hover:bg-muted/50">
                    <td className="max-w-[240px] truncate px-4 py-3 text-sm">{row.message || row.description || '-'}</td>
                    <td className="px-4 py-3 text-sm">{row.type || '-'}</td>
                    <td className="px-4 py-3"><Badge variant={row.level === 'high' || row.level === 'critical' ? 'destructive' : 'secondary'}>{row.level || '-'}</Badge></td>
                    <td className="px-4 py-3 text-sm">{row.merchantName || row.serviceName || '-'}</td>
                    <td className="px-4 py-3 text-sm">{row.status || '-'}</td>
                    <td className="px-4 py-3 text-sm">{row.createTime || row.alertTime || '-'}</td>
                    <td className="px-4 py-3">
                      <Button size="sm" variant="outline" onClick={() => setDetail(row)}><Eye className="mr-1 h-4 w-4" /> 详情</Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-4">
            <DataPagination currentPage={page} pageSize={pageSize} total={filtered.length} onPageChange={setPage} onSizeChange={(s) => { setPageSize(s); setPage(1) }} />
          </div>
        </CardContent>
      </Card>

      <Dialog open={Boolean(detail)} onOpenChange={(open) => !open && setDetail(null)}>
        <DialogContent className="sm:max-w-[520px]">
          <DialogHeader><DialogTitle className="flex items-center gap-2"><AlertTriangle className="h-5 w-5 text-orange-500" /> 告警详情</DialogTitle></DialogHeader>
          {detail && (
            <div className="space-y-2 text-sm">
              <div><span className="text-muted-foreground">告警消息：</span>{detail.message || detail.description || '-'}</div>
              <div><span className="text-muted-foreground">类型：</span>{detail.type || '-'}</div>
              <div><span className="text-muted-foreground">等级：</span>{detail.level || '-'}</div>
              <div><span className="text-muted-foreground">商家/服务：</span>{detail.merchantName || detail.serviceName || '-'}</div>
              <div><span className="text-muted-foreground">状态：</span>{detail.status || '-'}</div>
              <div><span className="text-muted-foreground">时间：</span>{detail.createTime || detail.alertTime || '-'}</div>
            </div>
          )}
          <DialogFooter><Button variant="outline" onClick={() => setDetail(null)}>关闭</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

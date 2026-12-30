import { useCallback, useEffect, useRef, useState } from 'react'
import { toast } from 'sonner'
import { RefreshCw, Search } from 'lucide-react'
import * as echarts from 'echarts'
import type { EChartsOption } from 'echarts'
import {
  getAppointmentMonitors,
  getAppointmentTrend,
  getAppointmentRates,
  getAppointmentStatistics,
} from '@/api/pms/appointment-control'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select'
import { Badge } from '@/components/ui/Badge'
import { DataPagination } from '@/components/business/DataPagination'

const statusLabel: Record<string, string> = {
  pending: '待确认',
  confirmed: '已确认',
  in_progress: '进行中',
  completed: '已完成',
  cancelled: '已取消',
  exception: '异常',
}

export default function AppointmentMonitorPage() {
  const [loading, setLoading] = useState(false)
  const [list, setList] = useState<any[]>([])
  const [trend, setTrend] = useState<any[]>([])
  const [rates, setRates] = useState<any>({})
  const [stats, setStats] = useState<any>({})
  const [filters, setFilters] = useState({ keyword: '', status: '' })
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [tick, setTick] = useState(0)

  const trendRef = useRef<HTMLDivElement | null>(null)
  const peakRef = useRef<HTMLDivElement | null>(null)
  const trendChart = useRef<echarts.ECharts | null>(null)
  const peakChart = useRef<echarts.ECharts | null>(null)

  const loadData = useCallback(async () => {
    setLoading(true)
    try {
      const [monRes, trendRes, ratesRes, statRes] = await Promise.all([
        getAppointmentMonitors() as any,
        getAppointmentTrend() as any,
        getAppointmentRates() as any,
        getAppointmentStatistics() as any,
      ])
      const all: any[] = Array.isArray(monRes) ? monRes : monRes?.list ?? monRes?.data ?? []
      setList(all)
      const trList: any[] = Array.isArray(trendRes) ? trendRes : trendRes?.list ?? trendRes?.data ?? trendRes?.trend ?? []
      setTrend(trList)
      setRates(ratesRes && typeof ratesRes === 'object' ? ratesRes : {})
      setStats(statRes && typeof statRes === 'object' ? statRes : {})
    } catch (error) {
      toast.error('加载预约监控数据失败')
    } finally {
      setLoading(false)
    }
  }, [tick])

  useEffect(() => { loadData() }, [loadData])

  useEffect(() => {
    if (!trendRef.current) return
    if (trendChart.current) trendChart.current.dispose()
    const chart = echarts.init(trendRef.current)
    trendChart.current = chart
    const option: EChartsOption = {
      title: { text: '预约量趋势', left: 'center' },
      tooltip: { trigger: 'axis' },
      grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
      xAxis: { type: 'category', data: trend.map((i: any) => i.date || i.label || '') },
      yAxis: { type: 'value' },
      series: [{ name: '预约量', type: 'line', smooth: true, data: trend.map((i: any) => Number(i.count ?? i.appointments ?? i.value ?? 0)) }],
    }
    chart.setOption(option)
    const handler = () => chart.resize()
    window.addEventListener('resize', handler)
    return () => {
      window.removeEventListener('resize', handler)
      chart.dispose()
      trendChart.current = null
    }
  }, [trend])

  useEffect(() => {
    if (!peakRef.current) return
    if (peakChart.current) peakChart.current.dispose()
    const chart = echarts.init(peakRef.current)
    peakChart.current = chart
    const peakList: any[] = Array.isArray(rates?.peakHours) ? rates.peakHours : Array.isArray(rates?.hourly) ? rates.hourly : []
    const option: EChartsOption = {
      title: { text: '高峰时段分布', left: 'center' },
      tooltip: { trigger: 'axis' },
      grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
      xAxis: { type: 'category', data: peakList.map((i: any) => `${i.hour ?? i.label ?? ''}时`) },
      yAxis: { type: 'value' },
      series: [{ name: '预约量', type: 'bar', data: peakList.map((i: any) => Number(i.count ?? i.appointments ?? i.value ?? 0)) }],
    }
    chart.setOption(option)
    const handler = () => chart.resize()
    window.addEventListener('resize', handler)
    return () => {
      window.removeEventListener('resize', handler)
      chart.dispose()
      peakChart.current = null
    }
  }, [rates])

  const filtered = list.filter((row) => {
    if (filters.keyword) {
      const kw = filters.keyword.toLowerCase()
      if (![row.appointmentNo, row.userName, row.merchantName, row.serviceName]
        .some((v) => String(v ?? '').toLowerCase().includes(kw))) return false
    }
    if (filters.status && row.status !== filters.status) return false
    return true
  })
  const paged = filtered.slice((page - 1) * pageSize, page * pageSize)

  return (
    <div className="pms-appointment-monitor space-y-6">
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {[
          { label: '实时预约', value: list.length },
          { label: '待确认', value: stats.pendingAppointments ?? rates.pending ?? 0 },
          { label: '完成率', value: `${Number(rates.completionRate ?? stats.completionRate ?? 0).toFixed(1)}%` },
          { label: '取消率', value: `${Number(rates.cancellationRate ?? stats.cancellationRate ?? 0).toFixed(1)}%` },
        ].map((item) => (
          <Card key={item.label}>
            <CardContent className="p-4">
              <div className="text-sm text-muted-foreground">{item.label}</div>
              <div className="text-2xl font-bold">{item.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card><CardContent className="pt-6"><div ref={trendRef} className="h-[280px] w-full" /></CardContent></Card>
        <Card><CardContent className="pt-6"><div ref={peakRef} className="h-[280px] w-full" /></CardContent></Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <CardTitle className="text-lg">实时预约列表</CardTitle>
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input value={filters.keyword} onChange={(e) => { setFilters({ ...filters, keyword: e.target.value }); setPage(1) }} placeholder="预约号/用户/商家" className="w-56 pl-9" />
              </div>
              <Select value={filters.status || 'all'} onValueChange={(v) => { setFilters({ ...filters, status: v === 'all' ? '' : v }); setPage(1) }}>
                <SelectTrigger className="w-36"><SelectValue placeholder="全部状态" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">全部状态</SelectItem>
                  {Object.keys(statusLabel).map((k) => <SelectItem key={k} value={k}>{statusLabel[k]}</SelectItem>)}
                </SelectContent>
              </Select>
              <Button variant="outline" onClick={() => setTick((t) => t + 1)}><RefreshCw className="mr-2 h-4 w-4" /> 刷新</Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-hidden rounded-lg border">
            <table className="w-full">
              <thead className="bg-muted/50">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium">预约号</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">用户</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">商家/服务</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">预约时间</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">状态</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">金额</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {loading ? (
                  <tr><td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">加载中...</td></tr>
                ) : paged.length === 0 ? (
                  <tr><td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">暂无数据</td></tr>
                ) : paged.map((row, idx) => (
                  <tr key={row.id ?? row.appointmentNo ?? idx} className="hover:bg-muted/50">
                    <td className="px-4 py-3 text-sm">{row.appointmentNo || row.id || '-'}</td>
                    <td className="px-4 py-3 text-sm">{row.userName || '-'}</td>
                    <td className="px-4 py-3 text-sm">{row.merchantName || '-'}{row.serviceName ? ` / ${row.serviceName}` : ''}</td>
                    <td className="px-4 py-3 text-sm">{row.appointmentTime || row.createTime || '-'}</td>
                    <td className="px-4 py-3"><Badge variant={row.status === 'exception' ? 'destructive' : row.status === 'completed' ? 'default' : 'secondary'}>{statusLabel[row.status] || row.status || '-'}</Badge></td>
                    <td className="px-4 py-3 text-sm">¥{Number(row.amount ?? row.totalAmount ?? 0).toFixed(2)}</td>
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
    </div>
  )
}

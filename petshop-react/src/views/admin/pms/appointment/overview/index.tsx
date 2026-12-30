import { useCallback, useEffect, useRef, useState } from 'react'
import { toast } from 'sonner'
import { RefreshCw, Download } from 'lucide-react'
import * as echarts from 'echarts'
import type { EChartsOption } from 'echarts'
import {
  getAppointmentOverview,
  getAppointmentTrend,
  getAppointmentStatistics,
} from '@/api/pms/appointment-control'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select'

export default function AppointmentOverviewPage() {
  const [loading, setLoading] = useState(false)
  const [overview, setOverview] = useState<any>({})
  const [trend, setTrend] = useState<any[]>([])
  const [statistics, setStatistics] = useState<any>({})
  const [filters, setFilters] = useState({ startDate: '', endDate: '', timeUnit: 'day' })
  const [tick, setTick] = useState(0)

  const trendRef = useRef<HTMLDivElement | null>(null)
  const chartRef = useRef<echarts.ECharts | null>(null)

  const loadData = useCallback(async () => {
    setLoading(true)
    try {
      const params = {
        startDate: filters.startDate || undefined,
        endDate: filters.endDate || undefined,
        timeUnit: filters.timeUnit,
      }
      const [ov, tr, st] = await Promise.all([
        getAppointmentOverview(params) as any,
        getAppointmentTrend(params) as any,
        getAppointmentStatistics(params) as any,
      ])
      setOverview(ov && typeof ov === 'object' ? ov : {})
      const trList: any[] = Array.isArray(tr) ? tr : tr?.list ?? tr?.data ?? tr?.trend ?? []
      setTrend(trList)
      setStatistics(st && typeof st === 'object' ? st : {})
    } catch (error) {
      toast.error('加载预约概览失败')
    } finally {
      setLoading(false)
    }
  }, [filters, tick])

  useEffect(() => { loadData() }, [loadData])

  useEffect(() => {
    if (!trendRef.current) return
    if (chartRef.current) chartRef.current.dispose()
    const chart = echarts.init(trendRef.current)
    chartRef.current = chart
    const option: EChartsOption = {
      title: { text: '预约趋势', left: 'center' },
      tooltip: { trigger: 'axis' },
      grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
      xAxis: { type: 'category', data: trend.map((i: any) => i.date || i.month || i.label || '') },
      yAxis: { type: 'value' },
      series: [
        {
          name: '预约量',
          type: 'line',
          smooth: true,
          data: trend.map((i: any) => Number(i.count ?? i.appointments ?? i.value ?? 0)),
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

  const handleExport = () => {
    try {
      const headers = ['指标', '数值']
      const rows = [
        ['总预约数', overview.totalAppointments ?? 0],
        ['待确认', overview.pendingCount ?? 0],
        ['已确认', overview.confirmedCount ?? 0],
        ['进行中', overview.inProgressCount ?? 0],
        ['已完成', overview.completedCount ?? 0],
        ['已取消', overview.cancelledCount ?? 0],
        ['异常预约', overview.exceptionCount ?? 0],
        ['总营收', overview.totalRevenue ?? 0],
        ['平均评分', overview.avgRating ?? 0],
      ]
      const csv = [headers, ...rows].map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n')
      const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8;' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `预约概览_${new Date().toISOString().slice(0, 10)}.csv`
      a.click()
      URL.revokeObjectURL(url)
    } catch {
      toast.error('导出失败')
    }
  }

  const cards = [
    { label: '总预约数', value: overview.totalAppointments ?? 0 },
    { label: '今日预约', value: overview.todayAppointments ?? 0 },
    { label: '本周预约', value: overview.weekAppointments ?? 0 },
    { label: '本月预约', value: overview.monthAppointments ?? 0 },
    { label: '完成率', value: `${Number(overview.completionRate ?? 0).toFixed(1)}%` },
    { label: '取消率', value: `${Number(overview.cancellationRate ?? 0).toFixed(1)}%` },
    { label: '满意度', value: `${Number(overview.satisfactionRate ?? 0).toFixed(1)}%` },
    { label: '总营收', value: `¥${Number(overview.totalRevenue ?? 0).toFixed(2)}` },
  ]

  const statusList = [
    { key: 'pendingCount', label: '待确认', color: '#E6A23C' },
    { key: 'confirmedCount', label: '已确认', color: '#409EFF' },
    { key: 'inProgressCount', label: '进行中', color: '#67C23A' },
    { key: 'completedCount', label: '已完成', color: '#909399' },
    { key: 'cancelledCount', label: '已取消', color: '#F56C6C' },
    { key: 'exceptionCount', label: '异常', color: '#F56C6C' },
  ]

  const statusTotal = statusList.reduce((sum, s) => sum + Number(overview[s.key] ?? 0), 0)
  const merchantRanking: any[] = Array.isArray(statistics?.merchantRanking) ? statistics.merchantRanking : []

  return (
    <div className="pms-appointment-overview space-y-6">
      <Card>
        <CardContent className="pt-6">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-5">
            <div className="space-y-2">
              <Label>开始日期</Label>
              <Input type="date" value={filters.startDate} onChange={(e) => setFilters({ ...filters, startDate: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>结束日期</Label>
              <Input type="date" value={filters.endDate} onChange={(e) => setFilters({ ...filters, endDate: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>时间单位</Label>
              <Select value={filters.timeUnit} onValueChange={(v) => setFilters({ ...filters, timeUnit: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="day">按日</SelectItem>
                  <SelectItem value="week">按周</SelectItem>
                  <SelectItem value="month">按月</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-end gap-2 md:col-span-2">
              <Button onClick={() => setTick((t) => t + 1)}><RefreshCw className="mr-2 h-4 w-4" /> 刷新</Button>
              <Button variant="outline" onClick={handleExport}><Download className="mr-2 h-4 w-4" /> 导出 CSV</Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {cards.map((item) => (
          <Card key={item.label}>
            <CardContent className="p-4">
              <div className="text-sm text-muted-foreground">{item.label}</div>
              <div className="text-2xl font-bold">{item.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle className="text-lg">预约状态分布</CardTitle></CardHeader>
          <CardContent>
            {statusTotal === 0 ? (
              <div className="py-12 text-center text-sm text-muted-foreground">暂无预约状态数据</div>
            ) : (
              <div className="space-y-3">
                {statusList.map((s) => {
                  const count = Number(overview[s.key] ?? 0)
                  const pct = statusTotal ? (count / statusTotal) * 100 : 0
                  return (
                    <div key={s.key} className="flex items-center gap-3">
                      <div className="w-20 text-sm">{s.label}</div>
                      <div className="h-2 flex-1 overflow-hidden rounded bg-muted">
                        <div className="h-full rounded" style={{ width: `${pct}%`, backgroundColor: s.color }} />
                      </div>
                      <div className="w-16 text-right text-sm">{count} ({pct.toFixed(1)}%)</div>
                    </div>
                  )
                })}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-lg">商家预约排行</CardTitle></CardHeader>
          <CardContent>
            {merchantRanking.length === 0 ? (
              <div className="py-12 text-center text-sm text-muted-foreground">暂无商家排行数据</div>
            ) : (
              <div className="space-y-2">
                {merchantRanking.slice(0, 10).map((m, idx) => (
                  <div key={m.id ?? m.merchantId ?? idx} className="flex items-center justify-between rounded border px-3 py-2 text-sm">
                    <span>{idx + 1}. {m.merchantName || m.name || '-'}</span>
                    <span className="font-medium">{m.appointmentCount ?? m.count ?? 0}</span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardContent className="pt-6">
          <div ref={trendRef} className="h-[300px] w-full" />
          {!loading && trend.length === 0 && (
            <div className="pb-4 text-center text-sm text-muted-foreground">暂无趋势数据</div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

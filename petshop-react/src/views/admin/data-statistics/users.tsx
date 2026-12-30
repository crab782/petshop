import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { toast } from 'sonner'
import { Download, RefreshCw, Search } from 'lucide-react'
import * as echarts from 'echarts'
import type { EChartsOption } from 'echarts'
import {
  exportData,
  getUserStats,
  type UserGrowthStatsItem,
  type UserStats,
} from '@/api/admin/dataStatistics'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import {
  defaultDateRange,
  formatNumber,
  formatPercent,
  mapToSeries,
  safeNumber,
} from './utils'

function ChartCard({
  title,
  loading,
  hasData,
  option,
  height = 280,
}: {
  title: string
  loading: boolean
  hasData: boolean
  option: EChartsOption
  height?: number
}) {
  const ref = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    if (!ref.current || !hasData) return
    const chart = echarts.init(ref.current)
    chart.setOption(option)
    const handler = () => chart.resize()
    window.addEventListener('resize', handler)
    return () => {
      window.removeEventListener('resize', handler)
      chart.dispose()
    }
  }, [option, hasData])

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        {hasData ? (
          <div ref={ref} className="w-full" style={{ height }} />
        ) : (
          <div
            className="flex w-full items-center justify-center text-sm text-muted-foreground"
            style={{ height }}
          >
            {loading ? '加载中...' : '暂无数据'}
          </div>
        )}
      </CardContent>
    </Card>
  )
}

export default function DataStatisticsUsersPage() {
  const [range, setRange] = useState(defaultDateRange)
  const [query, setQuery] = useState(defaultDateRange)
  const [tick, setTick] = useState(0)
  const [loading, setLoading] = useState(false)
  const [exporting, setExporting] = useState(false)
  const [stats, setStats] = useState<UserStats | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await getUserStats({ startDate: query.startDate, endDate: query.endDate })
      setStats(res)
    } catch {
      setStats(null)
      toast.error('加载用户统计数据失败')
    } finally {
      setLoading(false)
    }
  }, [query, tick])

  useEffect(() => {
    load()
  }, [load])

  const handleQuery = () => {
    if (!range.startDate || !range.endDate) {
      toast.warning('请选择完整的日期范围')
      return
    }
    setQuery({ ...range })
  }

  const handleReset = () => {
    const next = defaultDateRange()
    setRange(next)
    setQuery(next)
  }

  const handleExport = async () => {
    if (!query.startDate || !query.endDate) {
      toast.warning('请选择完整的日期范围')
      return
    }
    setExporting(true)
    try {
      const res = await exportData({
        exportType: 'users',
        startDate: query.startDate,
        endDate: query.endDate,
        format: 'excel',
      })
      toast.success(`导出成功：${res?.fileName ?? '-'}（${res?.status ?? '-'}）`)
      if (res?.fileUrl) window.open(res.fileUrl, '_blank')
    } catch {
      toast.error('导出用户数据失败')
    } finally {
      setExporting(false)
    }
  }

  const cards = useMemo(
    () => [
      { label: '用户总数', value: formatNumber(stats?.totalUsers) },
      { label: '今日新增用户', value: formatNumber(stats?.todayNewUsers) },
      { label: '本周新增用户', value: formatNumber(stats?.weekNewUsers) },
      { label: '本月新增用户', value: formatNumber(stats?.monthNewUsers) },
      { label: '活跃用户', value: formatNumber(stats?.activeUsers) },
      { label: '月活跃用户', value: formatNumber(stats?.monthlyActiveUsers) },
      { label: '留存率', value: formatPercent(stats?.retentionRate) },
      { label: '日留存率', value: formatPercent(stats?.dailyRetentionRate) },
      { label: '周留存率', value: formatPercent(stats?.weeklyRetentionRate) },
      { label: '月留存率', value: formatPercent(stats?.monthlyRetentionRate) },
    ],
    [stats]
  )

  const newUserPoints = useMemo(() => mapToSeries(stats?.newUserTrend ?? {}), [stats])
  const activeUserPoints = useMemo(() => mapToSeries(stats?.activeUserTrend ?? {}), [stats])

  const trendOption = useMemo<EChartsOption>(() => {
    const activeMap = new Map(activeUserPoints.map((p) => [p.name, p.value]))
    const categories = Array.from(new Set([...newUserPoints.map((p) => p.name), ...activeUserPoints.map((p) => p.name)]))
    const newMap = new Map(newUserPoints.map((p) => [p.name, p.value]))
    return {
      tooltip: { trigger: 'axis' },
      legend: { bottom: 0 },
      grid: { left: '3%', right: '4%', bottom: 30, top: 20, containLabel: true },
      xAxis: { type: 'category', data: categories },
      yAxis: { type: 'value' },
      series: [
        {
          name: '新增用户',
          type: 'line',
          smooth: true,
          data: categories.map((c) => safeNumber(newMap.get(c))),
        },
        {
          name: '活跃用户',
          type: 'line',
          smooth: true,
          data: categories.map((c) => safeNumber(activeMap.get(c))),
        },
      ],
    }
  }, [newUserPoints, activeUserPoints])

  const growthRows: UserGrowthStatsItem[] = Array.isArray(stats?.growthStats) ? stats.growthStats : []
  const hasTrend = newUserPoints.length > 0 || activeUserPoints.length > 0

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="flex flex-wrap items-end gap-3">
              <div className="space-y-2">
                <Label>开始日期</Label>
                <Input
                  type="date"
                  value={range.startDate}
                  onChange={(e) => setRange({ ...range, startDate: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>结束日期</Label>
                <Input
                  type="date"
                  value={range.endDate}
                  onChange={(e) => setRange({ ...range, endDate: e.target.value })}
                />
              </div>
              <Button onClick={handleQuery}>
                <Search className="mr-2 h-4 w-4" /> 查询
              </Button>
              <Button variant="outline" onClick={handleReset}>
                重置
              </Button>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" onClick={() => setTick((t) => t + 1)} disabled={loading}>
                <RefreshCw className="mr-2 h-4 w-4" /> 刷新
              </Button>
              <Button variant="outline" onClick={handleExport} disabled={exporting}>
                <Download className="mr-2 h-4 w-4" /> 导出
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-5">
        {cards.map((c) => (
          <Card key={c.label}>
            <CardContent className="p-4">
              <div className="text-sm text-muted-foreground">{c.label}</div>
              <div className="mt-1 text-2xl font-bold">{loading ? '--' : c.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <ChartCard
        title="用户趋势（新增 / 活跃）"
        loading={loading}
        hasData={hasTrend}
        option={trendOption}
        height={320}
      />

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">用户增长明细</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-hidden rounded-lg border">
            <table className="w-full">
              <thead className="bg-muted/50">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium">日期</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">新增用户</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">活跃用户</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">留存率</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {loading ? (
                  <tr>
                    <td colSpan={4} className="px-4 py-8 text-center text-muted-foreground">
                      加载中...
                    </td>
                  </tr>
                ) : growthRows.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-4 py-8 text-center text-muted-foreground">
                      暂无数据
                    </td>
                  </tr>
                ) : (
                  growthRows.map((row, idx) => (
                    <tr key={row?.date ?? idx} className="hover:bg-muted/50">
                      <td className="px-4 py-3 text-sm">{row?.date ?? '-'}</td>
                      <td className="px-4 py-3 text-sm">{formatNumber(row?.newUsers)}</td>
                      <td className="px-4 py-3 text-sm">{formatNumber(row?.activeUsers)}</td>
                      <td className="px-4 py-3 text-sm">{formatPercent(row?.retentionRate)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

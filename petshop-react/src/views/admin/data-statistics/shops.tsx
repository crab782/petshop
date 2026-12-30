import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { toast } from 'sonner'
import { Download, RefreshCw, Search } from 'lucide-react'
import * as echarts from 'echarts'
import type { EChartsOption } from 'echarts'
import {
  exportData,
  getShopStats,
  type ShopGrowthStatsItem,
  type ShopStats,
} from '@/api/admin/dataStatistics'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import {
  defaultDateRange,
  formatNumber,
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

export default function DataStatisticsShopsPage() {
  const [range, setRange] = useState(defaultDateRange)
  const [query, setQuery] = useState(defaultDateRange)
  const [tick, setTick] = useState(0)
  const [loading, setLoading] = useState(false)
  const [exporting, setExporting] = useState(false)
  const [stats, setStats] = useState<ShopStats | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await getShopStats({ startDate: query.startDate, endDate: query.endDate })
      setStats(res)
    } catch {
      setStats(null)
      toast.error('加载店铺统计数据失败')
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
        exportType: 'shops',
        startDate: query.startDate,
        endDate: query.endDate,
        format: 'excel',
      })
      toast.success(`导出成功：${res?.fileName ?? '-'}（${res?.status ?? '-'}）`)
      if (res?.fileUrl) window.open(res.fileUrl, '_blank')
    } catch {
      toast.error('导出店铺数据失败')
    } finally {
      setExporting(false)
    }
  }

  const cards = useMemo(
    () => [
      { label: '店铺总数', value: formatNumber(stats?.totalShops) },
      { label: '已通过店铺', value: formatNumber(stats?.approvedShops) },
      { label: '待审核店铺', value: formatNumber(stats?.pendingShops) },
      { label: '已拒绝店铺', value: formatNumber(stats?.rejectedShops) },
      { label: '今日新增店铺', value: formatNumber(stats?.todayNewShops) },
      { label: '本周新增店铺', value: formatNumber(stats?.weekNewShops) },
      { label: '本月新增店铺', value: formatNumber(stats?.monthNewShops) },
      { label: '活跃店铺', value: formatNumber(stats?.activeShops) },
    ],
    [stats]
  )

  const growthRows: ShopGrowthStatsItem[] = Array.isArray(stats?.growthStats) ? stats.growthStats : []

  const growthOption = useMemo<EChartsOption>(
    () => ({
      tooltip: { trigger: 'axis' },
      legend: { bottom: 0 },
      grid: { left: '3%', right: '4%', bottom: 30, top: 20, containLabel: true },
      xAxis: { type: 'category', data: growthRows.map((r) => String(r?.date ?? '')) },
      yAxis: { type: 'value' },
      series: [
        {
          name: '新增店铺',
          type: 'line',
          smooth: true,
          data: growthRows.map((r) => safeNumber(r?.newShops)),
        },
        {
          name: '通过店铺',
          type: 'line',
          smooth: true,
          data: growthRows.map((r) => safeNumber(r?.approvedShops)),
        },
      ],
    }),
    [growthRows]
  )

  const statusPoints = useMemo(() => mapToSeries(stats?.statusDistribution ?? {}), [stats])
  const regionPoints = useMemo(() => mapToSeries(stats?.regionDistribution ?? {}), [stats])
  const ratingPoints = useMemo(() => mapToSeries(stats?.ratingStats?.ratingDistribution ?? {}), [stats])

  const statusOption = useMemo<EChartsOption>(
    () => ({
      tooltip: { trigger: 'item' },
      legend: { bottom: 0 },
      series: [
        {
          name: '店铺状态分布',
          type: 'pie',
          radius: ['40%', '65%'],
          data: statusPoints.map((p) => ({ name: p.name, value: p.value })),
          label: { formatter: '{b}: {d}%' },
        },
      ],
    }),
    [statusPoints]
  )

  const regionOption = useMemo<EChartsOption>(
    () => ({
      tooltip: { trigger: 'axis' },
      grid: { left: '3%', right: '4%', bottom: '3%', top: 20, containLabel: true },
      xAxis: { type: 'category', data: regionPoints.map((p) => p.name) },
      yAxis: { type: 'value' },
      series: [
        {
          name: '店铺数',
          type: 'bar',
          data: regionPoints.map((p) => p.value),
        },
      ],
    }),
    [regionPoints]
  )

  const ratingOption = useMemo<EChartsOption>(
    () => ({
      tooltip: { trigger: 'axis' },
      grid: { left: '3%', right: '4%', bottom: '3%', top: 20, containLabel: true },
      xAxis: { type: 'category', data: ratingPoints.map((p) => p.name) },
      yAxis: { type: 'value' },
      series: [
        {
          name: '店铺数',
          type: 'bar',
          data: ratingPoints.map((p) => p.value),
        },
      ],
    }),
    [ratingPoints]
  )

  const hasStatusData = statusPoints.some((p) => safeNumber(p.value) > 0)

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

      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {cards.map((c) => (
          <Card key={c.label}>
            <CardContent className="p-4">
              <div className="text-sm text-muted-foreground">{c.label}</div>
              <div className="mt-1 text-2xl font-bold">{loading ? '--' : c.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <ChartCard
          title="店铺增长趋势"
          loading={loading}
          hasData={growthRows.length > 0}
          option={growthOption}
        />
        <ChartCard
          title="店铺状态分布"
          loading={loading}
          hasData={hasStatusData}
          option={statusOption}
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <ChartCard
          title="区域分布"
          loading={loading}
          hasData={regionPoints.length > 0}
          option={regionOption}
        />
        <ChartCard
          title="评分分布"
          loading={loading}
          hasData={ratingPoints.length > 0}
          option={ratingOption}
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">店铺增长明细</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-hidden rounded-lg border">
              <table className="w-full">
                <thead className="bg-muted/50">
                  <tr>
                    <th className="px-4 py-3 text-left text-sm font-medium">日期</th>
                    <th className="px-4 py-3 text-left text-sm font-medium">新增店铺</th>
                    <th className="px-4 py-3 text-left text-sm font-medium">通过店铺</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {loading ? (
                    <tr>
                      <td colSpan={3} className="px-4 py-8 text-center text-muted-foreground">
                        加载中...
                      </td>
                    </tr>
                  ) : growthRows.length === 0 ? (
                    <tr>
                      <td colSpan={3} className="px-4 py-8 text-center text-muted-foreground">
                        暂无数据
                      </td>
                    </tr>
                  ) : (
                    growthRows.map((row, idx) => (
                      <tr key={row?.date ?? idx} className="hover:bg-muted/50">
                        <td className="px-4 py-3 text-sm">{row?.date ?? '-'}</td>
                        <td className="px-4 py-3 text-sm">{formatNumber(row?.newShops)}</td>
                        <td className="px-4 py-3 text-sm">{formatNumber(row?.approvedShops)}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">评分统计</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="mb-4 rounded-lg border p-4">
              <div className="text-sm text-muted-foreground">平均评分</div>
              <div className="mt-1 text-2xl font-bold">
                {loading ? '--' : formatNumber(stats?.ratingStats?.averageRating, 2)}
              </div>
            </div>
            <div className="overflow-hidden rounded-lg border">
              <table className="w-full">
                <thead className="bg-muted/50">
                  <tr>
                    <th className="px-4 py-3 text-left text-sm font-medium">评分</th>
                    <th className="px-4 py-3 text-left text-sm font-medium">店铺数</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {loading ? (
                    <tr>
                      <td colSpan={2} className="px-4 py-8 text-center text-muted-foreground">
                        加载中...
                      </td>
                    </tr>
                  ) : ratingPoints.length === 0 ? (
                    <tr>
                      <td colSpan={2} className="px-4 py-8 text-center text-muted-foreground">
                        暂无数据
                      </td>
                    </tr>
                  ) : (
                    ratingPoints.map((row, idx) => (
                      <tr key={row.name ?? idx} className="hover:bg-muted/50">
                        <td className="px-4 py-3 text-sm">{row.name}</td>
                        <td className="px-4 py-3 text-sm">{formatNumber(row.value)}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

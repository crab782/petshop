import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { toast } from 'sonner'
import { Download, RefreshCw, Search } from 'lucide-react'
import * as echarts from 'echarts'
import type { EChartsOption } from 'echarts'
import {
  exportData,
  getRevenueStats,
  type RevenueStats,
} from '@/api/admin/dataStatistics'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import {
  defaultDateRange,
  formatCurrency,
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

export default function DataStatisticsRevenuePage() {
  const [range, setRange] = useState(defaultDateRange)
  const [query, setQuery] = useState(defaultDateRange)
  const [tick, setTick] = useState(0)
  const [loading, setLoading] = useState(false)
  const [exporting, setExporting] = useState(false)
  const [stats, setStats] = useState<RevenueStats | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await getRevenueStats({ startDate: query.startDate, endDate: query.endDate })
      setStats(res)
    } catch {
      setStats(null)
      toast.error('加载营收统计数据失败')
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
        exportType: 'revenue',
        startDate: query.startDate,
        endDate: query.endDate,
        format: 'excel',
      })
      toast.success(`导出成功：${res?.fileName ?? '-'}（${res?.status ?? '-'}）`)
      if (res?.fileUrl) window.open(res.fileUrl, '_blank')
    } catch {
      toast.error('导出营收数据失败')
    } finally {
      setExporting(false)
    }
  }

  const cards = useMemo(
    () => [
      { label: '总营收', value: formatCurrency(stats?.totalRevenue) },
      { label: '服务营收', value: formatCurrency(stats?.serviceRevenue) },
      { label: '商品营收', value: formatCurrency(stats?.productRevenue) },
      { label: '订单总数', value: formatNumber(stats?.totalOrders) },
      { label: '服务订单数', value: formatNumber(stats?.serviceOrderCount) },
      { label: '商品订单数', value: formatNumber(stats?.productOrderCount) },
      { label: '平均客单价', value: formatCurrency(stats?.averageOrderValue) },
      { label: '增长率', value: formatPercent(stats?.growthRate) },
    ],
    [stats]
  )

  const dailyPoints = useMemo(() => mapToSeries(stats?.dailyRevenue ?? {}), [stats])

  const dailyOption = useMemo<EChartsOption>(() => {
    return {
      tooltip: { trigger: 'axis' },
      grid: { left: '3%', right: '4%', bottom: '3%', top: 20, containLabel: true },
      xAxis: { type: 'category', data: dailyPoints.map((p) => p.name) },
      yAxis: { type: 'value' },
      series: [
        {
          name: '营收',
          type: 'line',
          smooth: true,
          data: dailyPoints.map((p) => p.value),
          areaStyle: { opacity: 0.1 },
        },
      ],
    }
  }, [dailyPoints])

  const compositionData = useMemo(
    () => [
      { name: '服务营收', value: safeNumber(stats?.serviceRevenue, 2) },
      { name: '商品营收', value: safeNumber(stats?.productRevenue, 2) },
    ],
    [stats]
  )

  const compositionOption = useMemo<EChartsOption>(() => {
    return {
      tooltip: { trigger: 'item' },
      legend: { bottom: 0 },
      series: [
        {
          name: '营收构成',
          type: 'pie',
          radius: ['40%', '65%'],
          data: compositionData.map((d) => ({ name: d.name, value: d.value })),
          label: { formatter: '{b}: {d}%' },
        },
      ],
    }
  }, [compositionData])

  const hasComposition = compositionData.some((d) => d.value > 0)
  const weeklyStats = Array.isArray(stats?.weeklyStats) ? stats.weeklyStats : []
  const monthlyStats = Array.isArray(stats?.monthlyStats) ? stats.monthlyStats : []
  const servicePercentage = safeNumber(stats?.composition?.servicePercentage, 2)
  const productPercentage = safeNumber(stats?.composition?.productPercentage, 2)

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

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <ChartCard
            title="每日营收趋势"
            loading={loading}
            hasData={dailyPoints.length > 0}
            option={dailyOption}
          />
        </div>
        <ChartCard
          title="营收构成"
          loading={loading}
          hasData={hasComposition}
          option={compositionOption}
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">营收构成占比</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="rounded-lg border p-4">
              <div className="text-sm text-muted-foreground">服务营收占比</div>
              <div className="mt-1 text-2xl font-bold">{formatPercent(servicePercentage)}</div>
            </div>
            <div className="rounded-lg border p-4">
              <div className="text-sm text-muted-foreground">商品营收占比</div>
              <div className="mt-1 text-2xl font-bold">{formatPercent(productPercentage)}</div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">周营收统计</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-hidden rounded-lg border">
              <table className="w-full">
                <thead className="bg-muted/50">
                  <tr>
                    <th className="px-4 py-3 text-left text-sm font-medium">周</th>
                    <th className="px-4 py-3 text-left text-sm font-medium">营收</th>
                    <th className="px-4 py-3 text-left text-sm font-medium">订单数</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {loading ? (
                    <tr>
                      <td colSpan={3} className="px-4 py-8 text-center text-muted-foreground">
                        加载中...
                      </td>
                    </tr>
                  ) : weeklyStats.length === 0 ? (
                    <tr>
                      <td colSpan={3} className="px-4 py-8 text-center text-muted-foreground">
                        暂无数据
                      </td>
                    </tr>
                  ) : (
                    weeklyStats.map((row, idx) => (
                      <tr key={row?.week ?? idx} className="hover:bg-muted/50">
                        <td className="px-4 py-3 text-sm">{row?.week ?? '-'}</td>
                        <td className="px-4 py-3 text-sm">{formatCurrency(row?.revenue)}</td>
                        <td className="px-4 py-3 text-sm">{formatNumber(row?.orderCount)}</td>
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
            <CardTitle className="text-lg">月营收统计</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-hidden rounded-lg border">
              <table className="w-full">
                <thead className="bg-muted/50">
                  <tr>
                    <th className="px-4 py-3 text-left text-sm font-medium">月</th>
                    <th className="px-4 py-3 text-left text-sm font-medium">营收</th>
                    <th className="px-4 py-3 text-left text-sm font-medium">订单数</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {loading ? (
                    <tr>
                      <td colSpan={3} className="px-4 py-8 text-center text-muted-foreground">
                        加载中...
                      </td>
                    </tr>
                  ) : monthlyStats.length === 0 ? (
                    <tr>
                      <td colSpan={3} className="px-4 py-8 text-center text-muted-foreground">
                        暂无数据
                      </td>
                    </tr>
                  ) : (
                    monthlyStats.map((row, idx) => (
                      <tr key={row?.month ?? idx} className="hover:bg-muted/50">
                        <td className="px-4 py-3 text-sm">{row?.month ?? '-'}</td>
                        <td className="px-4 py-3 text-sm">{formatCurrency(row?.revenue)}</td>
                        <td className="px-4 py-3 text-sm">{formatNumber(row?.orderCount)}</td>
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

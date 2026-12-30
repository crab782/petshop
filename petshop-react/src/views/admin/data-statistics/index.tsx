import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { RefreshCw, Search, Users, Store, ShoppingCart, DollarSign, Package, AlertTriangle } from 'lucide-react'
import * as echarts from 'echarts'
import type { EChartsOption } from 'echarts'
import {
  getOverviewData,
  getOrderStats,
  getUserStats,
  type OrderStats,
  type OverviewData,
  type UserStats,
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
  height = 260,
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

const buildLineOption = (name: string, points: Array<{ name: string; value: number }>): EChartsOption => ({
  tooltip: { trigger: 'axis' },
  grid: { left: '3%', right: '4%', bottom: '3%', top: 20, containLabel: true },
  xAxis: { type: 'category', data: points.map((p) => p.name) },
  yAxis: { type: 'value' },
  series: [
    {
      name,
      type: 'line',
      smooth: true,
      data: points.map((p) => p.value),
      areaStyle: { opacity: 0.1 },
    },
  ],
})

export default function DataStatisticsOverviewPage() {
  const navigate = useNavigate()
  const [range, setRange] = useState(defaultDateRange)
  const [query, setQuery] = useState(defaultDateRange)
  const [tick, setTick] = useState(0)
  const [loading, setLoading] = useState(false)
  const [overview, setOverview] = useState<OverviewData | null>(null)
  const [userStats, setUserStats] = useState<UserStats | null>(null)
  const [orderStats, setOrderStats] = useState<OrderStats | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const [ov, us, os] = await Promise.all([
        getOverviewData().catch(() => null),
        getUserStats({ startDate: query.startDate, endDate: query.endDate }).catch(() => null),
        getOrderStats({ startDate: query.startDate, endDate: query.endDate }).catch(() => null),
      ])
      setOverview(ov)
      setUserStats(us)
      setOrderStats(os)
      if (!ov && !us && !os) toast.error('加载数据统计总览失败')
    } catch {
      toast.error('加载数据统计总览失败')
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

  const cards = useMemo(
    () => [
      { label: '用户总数', value: formatNumber(overview?.totalUsers) },
      { label: '今日新增用户', value: formatNumber(overview?.todayNewUsers) },
      { label: '商家总数', value: formatNumber(overview?.totalMerchants) },
      { label: '待审核商家', value: formatNumber(overview?.pendingMerchants) },
      { label: '今日订单', value: formatNumber(overview?.todayOrders) },
      { label: '今日服务订单', value: formatNumber(overview?.todayServiceOrders) },
      { label: '今日商品订单', value: formatNumber(overview?.todayProductOrders) },
      { label: '本月营收', value: formatCurrency(overview?.monthRevenue) },
      { label: '本月服务营收', value: formatCurrency(overview?.monthServiceRevenue) },
      { label: '本月商品营收', value: formatCurrency(overview?.monthProductRevenue) },
      { label: '订单总数', value: formatNumber(overview?.totalOrders) },
      { label: '评价总数', value: formatNumber(overview?.totalReviews) },
      { label: '平均评分', value: formatNumber(overview?.averageRating, 2) },
      { label: '活跃商家', value: formatNumber(overview?.activeMerchants) },
      { label: '活跃用户', value: formatNumber(overview?.activeUsers) },
    ],
    [overview]
  )

  const newUserPoints = useMemo(() => mapToSeries(userStats?.newUserTrend ?? {}), [userStats])
  const dailyOrderPoints = useMemo(() => mapToSeries(orderStats?.dailyOrders ?? {}), [orderStats])

  const newUserOption = useMemo(() => buildLineOption('新增用户', newUserPoints), [newUserPoints])
  const dailyOrderOption = useMemo(() => buildLineOption('订单数', dailyOrderPoints), [dailyOrderPoints])

  const quickLinks = [
    { label: '营收统计', path: '/admin/data-statistics/revenue', icon: DollarSign },
    { label: '订单统计', path: '/admin/data-statistics/orders', icon: ShoppingCart },
    { label: '用户统计', path: '/admin/data-statistics/users', icon: Users },
    { label: '店铺统计', path: '/admin/data-statistics/shops', icon: Store },
    { label: '商品统计', path: '/admin/data-statistics/products', icon: Package },
    { label: '数据预警', path: '/admin/data-statistics/warning', icon: AlertTriangle },
  ]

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
            <Button variant="outline" onClick={() => setTick((t) => t + 1)} disabled={loading}>
              <RefreshCw className="mr-2 h-4 w-4" /> 刷新
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
        {cards.map((c) => (
          <Card key={c.label}>
            <CardContent className="p-4">
              <div className="text-sm text-muted-foreground">{c.label}</div>
              <div className="mt-1 text-2xl font-bold">{loading ? '--' : c.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
        {quickLinks.map((link) => {
          const Icon = link.icon
          return (
            <Button
              key={link.path}
              variant="outline"
              className="h-20 flex-col gap-2"
              onClick={() => navigate(link.path)}
            >
              <Icon className="h-5 w-5" />
              <span>{link.label}</span>
            </Button>
          )
        })}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <ChartCard
          title="新增用户趋势"
          loading={loading}
          hasData={newUserPoints.length > 0}
          option={newUserOption}
        />
        <ChartCard
          title="订单趋势"
          loading={loading}
          hasData={dailyOrderPoints.length > 0}
          option={dailyOrderOption}
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">核心指标明细</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-hidden rounded-lg border">
            <table className="w-full">
              <thead className="bg-muted/50">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium">指标</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">数值</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">指标</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">数值</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                <tr>
                  <td className="px-4 py-3 text-sm text-muted-foreground">服务订单占比</td>
                  <td className="px-4 py-3 text-sm">
                    {formatPercent(
                      safeNumber(overview?.todayOrders) > 0
                        ? (safeNumber(overview?.todayServiceOrders) / safeNumber(overview?.todayOrders)) * 100
                        : 0
                    )}
                  </td>
                  <td className="px-4 py-3 text-sm text-muted-foreground">商品订单占比</td>
                  <td className="px-4 py-3 text-sm">
                    {formatPercent(
                      safeNumber(overview?.todayOrders) > 0
                        ? (safeNumber(overview?.todayProductOrders) / safeNumber(overview?.todayOrders)) * 100
                        : 0
                    )}
                  </td>
                </tr>
                <tr>
                  <td className="px-4 py-3 text-sm text-muted-foreground">本月服务营收占比</td>
                  <td className="px-4 py-3 text-sm">
                    {formatPercent(
                      safeNumber(overview?.monthRevenue) > 0
                        ? (safeNumber(overview?.monthServiceRevenue) / safeNumber(overview?.monthRevenue)) * 100
                        : 0
                    )}
                  </td>
                  <td className="px-4 py-3 text-sm text-muted-foreground">本月商品营收占比</td>
                  <td className="px-4 py-3 text-sm">
                    {formatPercent(
                      safeNumber(overview?.monthRevenue) > 0
                        ? (safeNumber(overview?.monthProductRevenue) / safeNumber(overview?.monthRevenue)) * 100
                        : 0
                    )}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

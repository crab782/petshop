import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { toast } from 'sonner'
import { RefreshCw, Download, Search } from 'lucide-react'
import * as echarts from 'echarts'
import type { EChartsOption } from 'echarts'
import {
  getKeyMetrics,
  getRevenueTrend,
  getOrderTrend,
  getUserTrend,
  getMerchantRanking,
  getProductRanking,
  getServiceRanking,
  getAlerts,
  getRealtimeData,
} from '@/api/bi/dashboard'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import {
  extractMapRows,
  safeNumber,
  formatNumber,
  formatCurrency,
  formatDateTime,
  exportCsv,
  StatusBadge,
} from '../components/utils'

const extractTrendPoints = (res: any): Array<{ date: string; value: number }> => {
  if (!res) return []
  const nestedKeys = ['data', 'dataPoints', 'trend', 'list', 'records', 'points', 'items', 'rows', 'values']
  let raw: any = res
  if (!Array.isArray(res)) {
    for (const key of nestedKeys) {
      const v = res?.[key]
      if (Array.isArray(v) || (v && typeof v === 'object')) {
        raw = v
        break
      }
    }
  }
  if (Array.isArray(raw)) {
    return raw.map((i: any) => ({
      date: String(i?.date ?? i?.label ?? i?.time ?? i?.name ?? ''),
      value: safeNumber(i?.value ?? i?.count ?? i?.amount ?? i?.total ?? 0, 2),
    }))
  }
  if (raw && typeof raw === 'object') {
    return Object.entries(raw).map(([k, v]: [string, any]) => ({
      date: k,
      value: safeNumber(v && typeof v === 'object' ? (v.value ?? v.count ?? v.amount ?? 0) : v, 2),
    }))
  }
  return []
}

const extractRanking = (res: any): any[] => {
  if (!res) return []
  if (Array.isArray(res)) return res
  const keys = ['rankings', 'list', 'records', 'data', 'items', 'rows', 'results']
  for (const key of keys) {
    if (Array.isArray(res?.[key])) return res[key]
  }
  if (typeof res === 'object') {
    return Object.entries(res).map(([name, value]: [string, any]) => ({ name, value }))
  }
  return []
}

function TrendChart({
  title,
  points,
  loading,
}: {
  title: string
  points: Array<{ date: string; value: number }>
  loading: boolean
}) {
  const ref = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    if (!ref.current || points.length === 0) return
    const chart = echarts.init(ref.current)
    const option: EChartsOption = {
      tooltip: { trigger: 'axis' },
      grid: { left: '3%', right: '4%', bottom: '3%', top: 20, containLabel: true },
      xAxis: { type: 'category', data: points.map((p) => p.date) },
      yAxis: { type: 'value' },
      series: [
        {
          name: title,
          type: 'line',
          smooth: true,
          data: points.map((p) => p.value),
          areaStyle: { opacity: 0.1 },
        },
      ],
    }
    chart.setOption(option)
    const handler = () => chart.resize()
    window.addEventListener('resize', handler)
    return () => {
      window.removeEventListener('resize', handler)
      chart.dispose()
    }
  }, [points, title])

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        {points.length > 0 ? (
          <div ref={ref} className="h-[260px] w-full" />
        ) : (
          <div className="flex h-[260px] items-center justify-center text-sm text-muted-foreground">
            {loading ? '加载中...' : '暂无趋势数据'}
          </div>
        )}
      </CardContent>
    </Card>
  )
}

function RankingPanel({ title, rows }: { title: string; rows: any[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="overflow-hidden rounded-lg border">
          <table className="w-full">
            <thead className="bg-muted/50">
              <tr>
                <th className="px-3 py-2 text-left text-sm font-medium">排名</th>
                <th className="px-3 py-2 text-left text-sm font-medium">名称</th>
                <th className="px-3 py-2 text-left text-sm font-medium">数值</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={3} className="px-3 py-6 text-center text-sm text-muted-foreground">
                    暂无排行数据
                  </td>
                </tr>
              ) : (
                rows.slice(0, 10).map((row, idx) => (
                  <tr key={row?.id ?? idx} className="hover:bg-muted/50">
                    <td className="px-3 py-2 text-sm">{row?.rank ?? idx + 1}</td>
                    <td className="px-3 py-2 text-sm">
                      {row?.name ?? row?.merchantName ?? row?.productName ?? row?.serviceName ?? row?.shopName ?? '-'}
                    </td>
                    <td className="px-3 py-2 text-sm">{formatNumber(row?.value ?? row?.amount ?? row?.count ?? 0, 2)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  )
}

export default function BiDashboardPage() {
  const [loading, setLoading] = useState(false)
  const [metrics, setMetrics] = useState<any>({})
  const [revenueRes, setRevenueRes] = useState<any>(null)
  const [orderRes, setOrderRes] = useState<any>(null)
  const [userRes, setUserRes] = useState<any>(null)
  const [merchantRanking, setMerchantRanking] = useState<any[]>([])
  const [productRanking, setProductRanking] = useState<any[]>([])
  const [serviceRanking, setServiceRanking] = useState<any[]>([])
  const [alerts, setAlerts] = useState<any[]>([])
  const [realtime, setRealtime] = useState<any>({})
  const [range, setRange] = useState({ startDate: '', endDate: '' })
  const [query, setQuery] = useState({ startDate: '', endDate: '' })
  const [tick, setTick] = useState(0)

  const load = useCallback(async () => {
    setLoading(true)
    const params = { startDate: query.startDate || undefined, endDate: query.endDate || undefined }
    try {
      const [m, rev, ord, usr, mr, pr, sr, al, rt] = await Promise.all([
        getKeyMetrics().catch(() => null),
        getRevenueTrend(params).catch(() => null),
        getOrderTrend(params).catch(() => null),
        getUserTrend(params).catch(() => null),
        getMerchantRanking({ limit: 10 }).catch(() => null),
        getProductRanking({ limit: 10 }).catch(() => null),
        getServiceRanking({ limit: 10 }).catch(() => null),
        getAlerts({ limit: 10 }).catch(() => null),
        getRealtimeData().catch(() => null),
      ])
      setMetrics(m || {})
      setRevenueRes(rev)
      setOrderRes(ord)
      setUserRes(usr)
      setMerchantRanking(extractRanking(mr))
      setProductRanking(extractRanking(pr))
      setServiceRanking(extractRanking(sr))
      setAlerts(extractMapRows(al))
      setRealtime(rt || {})
    } catch {
      toast.error('加载 BI 概览失败')
    } finally {
      setLoading(false)
    }
  }, [query, tick])

  useEffect(() => {
    load()
  }, [load])

  const revenuePoints = useMemo(() => extractTrendPoints(revenueRes), [revenueRes])
  const orderPoints = useMemo(() => extractTrendPoints(orderRes), [orderRes])
  const userPoints = useMemo(() => extractTrendPoints(userRes), [userRes])

  const cards = [
    { label: '用户总数', value: formatNumber(metrics?.totalUsers) },
    { label: '总营收', value: formatCurrency(metrics?.totalRevenue) },
    { label: '订单总数', value: formatNumber(metrics?.totalOrders) },
    { label: '商家总数', value: formatNumber(metrics?.totalMerchants) },
    { label: '服务总数', value: formatNumber(metrics?.totalServices) },
    { label: '商品总数', value: formatNumber(metrics?.totalProducts) },
  ]

  const realtimeFields = [
    { label: '实时 GMV', key: 'gmv', money: true },
    { label: '实时订单数', key: 'orderCount' },
    { label: '活跃商家', key: 'activeMerchants' },
    { label: '用户留存', key: 'userRetention' },
    { label: '支付金额', key: 'paymentAmount', money: true },
    { label: '退款金额', key: 'refundAmount', money: true },
    { label: '新增用户', key: 'newUserCount' },
    { label: '新增订单', key: 'newOrderCount' },
    { label: '转化率', key: 'conversionRate' },
    { label: '客单价', key: 'averageOrderValue', money: true },
  ]

  const hasRealtime = realtime && typeof realtime === 'object' && Object.keys(realtime).length > 0

  const handleExport = () => {
    const rows: any[][] = [
      ...cards.map((c) => [`指标-${c.label}`, c.value]),
      ...revenuePoints.map((p) => [`营收趋势-${p.date}`, p.value]),
      ...orderPoints.map((p) => [`订单趋势-${p.date}`, p.value]),
      ...userPoints.map((p) => [`用户趋势-${p.date}`, p.value]),
    ]
    exportCsv('BI概览', ['指标', '数值'], rows)
    toast.success('导出成功')
  }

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
              <Button onClick={() => setQuery({ ...range })}>
                <Search className="mr-2 h-4 w-4" /> 查询
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  setRange({ startDate: '', endDate: '' })
                  setQuery({ startDate: '', endDate: '' })
                }}
              >
                重置
              </Button>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" onClick={() => setTick((t) => t + 1)}>
                <RefreshCw className="mr-2 h-4 w-4" /> 刷新
              </Button>
              <Button variant="outline" onClick={handleExport}>
                <Download className="mr-2 h-4 w-4" /> 导出 CSV
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
        {cards.map((c) => (
          <Card key={c.label}>
            <CardContent className="p-4">
              <div className="text-sm text-muted-foreground">{c.label}</div>
              <div className="mt-1 text-2xl font-bold">{c.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <TrendChart title="营收趋势" points={revenuePoints} loading={loading} />
        <TrendChart title="订单趋势" points={orderPoints} loading={loading} />
        <TrendChart title="用户趋势" points={userPoints} loading={loading} />
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">实时概览</CardTitle>
          </CardHeader>
          <CardContent>
            {hasRealtime ? (
              <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
                {realtimeFields.map((f) => (
                  <div key={f.key} className="rounded-lg border p-3">
                    <div className="text-xs text-muted-foreground">{f.label}</div>
                    <div className="mt-1 text-base font-semibold">
                      {f.money
                        ? formatCurrency(realtime?.[f.key])
                        : formatNumber(realtime?.[f.key], 2)}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-8 text-center text-sm text-muted-foreground">
                {loading ? '加载中...' : '暂无实时数据'}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <RankingPanel title="商家排行" rows={merchantRanking} />
        <RankingPanel title="商品排行" rows={productRanking} />
        <RankingPanel title="服务排行" rows={serviceRanking} />
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">告警信息</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-hidden rounded-lg border">
            <table className="w-full">
              <thead className="bg-muted/50">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium">等级</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">标题</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">内容</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">状态</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">时间</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {loading ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-muted-foreground">
                      加载中...
                    </td>
                  </tr>
                ) : alerts.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-muted-foreground">
                      暂无告警数据
                    </td>
                  </tr>
                ) : (
                  alerts.slice(0, 10).map((row: any, idx: number) => (
                    <tr key={row?.id ?? idx} className="hover:bg-muted/50">
                      <td className="px-4 py-3">
                        <StatusBadge value={row?.level ?? '-'} />
                      </td>
                      <td className="px-4 py-3 text-sm">{row?.title ?? '-'}</td>
                      <td className="max-w-[360px] truncate px-4 py-3 text-sm">{row?.message ?? '-'}</td>
                      <td className="px-4 py-3 text-sm">{row?.status ?? '-'}</td>
                      <td className="px-4 py-3 text-sm">{formatDateTime(row?.createdAt)}</td>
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

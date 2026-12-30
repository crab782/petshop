import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { toast } from 'sonner'
import { RefreshCw } from 'lucide-react'
import * as echarts from 'echarts'
import type { EChartsOption } from 'echarts'
import {
  getRealtimeMetrics,
  getRealtimeGmv,
  getRealtimeOrders,
  getActiveMerchants,
  getUserRetention,
  refreshRealtimeCache,
} from '@/api/bi/realtime'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import {
  extractMapRows,
  safeNumber,
  formatNumber,
  formatCurrency,
  formatDateTime,
  MapDataTable,
} from '../components/utils'

const extractGmvPoints = (res: any): Array<{ time: string; value: number }> => {
  if (!res) return []
  const toPoint = (item: any, key?: string) => ({
    time: String(
      item && typeof item === 'object'
        ? item.time ?? item.date ?? item.hour ?? item.label ?? item.timestamp ?? key ?? ''
        : key ?? '',
    ),
    value: safeNumber(
      item && typeof item === 'object'
        ? item.gmv ?? item.value ?? item.amount ?? item.orderAmount ?? 0
        : item,
      2,
    ),
  })
  if (Array.isArray(res)) return res.map((item: any) => toPoint(item))
  const nestedKeys = ['data', 'trend', 'list', 'records', 'points', 'gmvTrend', 'items', 'rows', 'hourlyTrend', 'dailyTrend']
  for (const key of nestedKeys) {
    const value = res?.[key]
    if (Array.isArray(value)) return value.map((item: any) => toPoint(item))
    if (value && typeof value === 'object') {
      return Object.entries(value).map(([k, v]: [string, any]) => toPoint(v, k))
    }
  }
  return Object.entries(res)
    .filter(
      ([k, v]) =>
        v !== null &&
        typeof v !== 'object' &&
        (/\d{4}-\d{2}-\d{2}/.test(k) || /^\d{1,2}(:\d{2})?$/.test(k) || /^\d{10,13}$/.test(k)),
    )
    .map(([k, v]: [string, any]) => ({ time: k, value: safeNumber(v, 2) }))
}

export default function BiRealtimeDashboardPage() {
  const [loading, setLoading] = useState(false)
  const [refreshing, setRefreshing] = useState(false)
  const [tick, setTick] = useState(0)
  const [metrics, setMetrics] = useState<any>({})
  const [gmvRes, setGmvRes] = useState<any>(null)
  const [orders, setOrders] = useState<any[]>([])
  const [activeMerchants, setActiveMerchants] = useState<any>(null)
  const [userRetention, setUserRetention] = useState<any>(null)
  const chartRef = useRef<HTMLDivElement | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const [m, gmv, ord, merchants, retention] = await Promise.all([
        getRealtimeMetrics().catch(() => null),
        getRealtimeGmv().catch(() => null),
        getRealtimeOrders({ limit: 20 }).catch(() => null),
        getActiveMerchants().catch(() => null),
        getUserRetention().catch(() => null),
      ])
      setMetrics(m || {})
      setGmvRes(gmv)
      setOrders(extractMapRows(ord))
      setActiveMerchants(merchants)
      setUserRetention(retention)
    } catch {
      toast.error('加载实时数据失败')
    } finally {
      setLoading(false)
    }
  }, [tick])

  useEffect(() => {
    load()
  }, [load])

  const gmvPoints = useMemo(() => extractGmvPoints(gmvRes), [gmvRes])

  useEffect(() => {
    if (!chartRef.current || gmvPoints.length === 0) return
    const chart = echarts.init(chartRef.current)
    const option: EChartsOption = {
      tooltip: { trigger: 'axis' },
      grid: { left: '3%', right: '4%', bottom: '3%', top: 20, containLabel: true },
      xAxis: { type: 'category', data: gmvPoints.map((p) => p.time) },
      yAxis: { type: 'value' },
      series: [
        {
          name: 'GMV',
          type: 'line',
          smooth: true,
          data: gmvPoints.map((p) => p.value),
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
  }, [gmvPoints])

  const cards = [
    { label: '实时 GMV', value: formatCurrency(metrics?.gmv) },
    { label: '订单数', value: formatNumber(metrics?.orderCount) },
    { label: '活跃商家', value: formatNumber(metrics?.activeMerchants) },
    { label: '用户留存', value: formatNumber(metrics?.userRetention, 2) },
    { label: '支付金额', value: formatCurrency(metrics?.paymentAmount) },
    { label: '退款金额', value: formatCurrency(metrics?.refundAmount) },
    { label: '新增用户', value: formatNumber(metrics?.newUserCount) },
    { label: '新增订单', value: formatNumber(metrics?.newOrderCount) },
    { label: '转化率', value: formatNumber(metrics?.conversionRate, 2) },
    { label: '客单价', value: formatCurrency(metrics?.averageOrderValue) },
  ]

  const handleRefresh = async () => {
    setRefreshing(true)
    try {
      await refreshRealtimeCache()
      toast.success('缓存已刷新')
      setTick((t) => t + 1)
    } catch {
      toast.error('刷新缓存失败')
    } finally {
      setRefreshing(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-end gap-2">
        <Button variant="outline" onClick={() => setTick((t) => t + 1)}>
          <RefreshCw className="mr-2 h-4 w-4" /> 重新加载
        </Button>
        <Button onClick={handleRefresh} disabled={refreshing}>
          <RefreshCw className="mr-2 h-4 w-4" /> 刷新实时缓存
        </Button>
      </div>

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

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">GMV 趋势</CardTitle>
        </CardHeader>
        <CardContent>
          {gmvPoints.length > 0 ? (
            <div ref={chartRef} className="h-[280px] w-full" />
          ) : (
            <div className="flex h-[280px] items-center justify-center text-sm text-muted-foreground">
              {loading ? '加载中...' : '暂无 GMV 趋势数据'}
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">实时订单</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-hidden rounded-lg border">
            <table className="w-full">
              <thead className="bg-muted/50">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium">订单编号</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">商家</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">用户</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">金额</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">状态</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">下单时间</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {loading ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">
                      加载中...
                    </td>
                  </tr>
                ) : orders.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">
                      暂无实时订单
                    </td>
                  </tr>
                ) : (
                  orders.slice(0, 20).map((row: any, idx: number) => (
                    <tr key={row?.id ?? row?.orderId ?? idx} className="hover:bg-muted/50">
                      <td className="px-4 py-3 text-sm">{row?.orderNo ?? row?.orderSn ?? row?.id ?? '-'}</td>
                      <td className="px-4 py-3 text-sm">
                        {row?.merchantName ?? row?.shopName ?? row?.merchantId ?? '-'}
                      </td>
                      <td className="px-4 py-3 text-sm">{row?.userName ?? row?.userId ?? '-'}</td>
                      <td className="px-4 py-3 text-sm">
                        {formatCurrency(row?.amount ?? row?.payAmount ?? row?.totalAmount)}
                      </td>
                      <td className="px-4 py-3 text-sm">{row?.status ?? row?.orderStatus ?? '-'}</td>
                      <td className="px-4 py-3 text-sm">
                        {formatDateTime(row?.createdAt ?? row?.createTime)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">活跃商家</CardTitle>
          </CardHeader>
          <CardContent>
            <MapDataTable title="活跃商家数据" data={activeMerchants} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">用户留存</CardTitle>
          </CardHeader>
          <CardContent>
            <MapDataTable title="用户留存数据" data={userRetention} />
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

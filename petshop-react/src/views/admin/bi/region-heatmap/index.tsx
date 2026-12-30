import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { toast } from 'sonner'
import { RefreshCw, Search, Radar } from 'lucide-react'
import * as echarts from 'echarts'
import type { EChartsOption } from 'echarts'
import {
  getRegionHeatmap,
  getRegionStats,
  getRegionAnomalies,
  regionDrillDown,
  detectRegionAnomalies,
  refreshRegionCache,
} from '@/api/bi/realtime'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/Dialog'
import {
  extractMapRows,
  safeNumber,
  formatNumber,
  formatCurrency,
  formatDateTime,
  MapDataTable,
  StatusBadge,
} from '../components/utils'

const metricOptions = [
  { value: 'gmv', label: 'GMV' },
  { value: 'order', label: '订单' },
  { value: 'user', label: '用户' },
  { value: 'merchant', label: '商家' },
]

const levelOptions = [
  { value: 'province', label: '省级' },
  { value: 'city', label: '市级' },
  { value: 'district', label: '区县级' },
]

export default function BiRegionHeatmapPage() {
  const [loading, setLoading] = useState(false)
  const [tick, setTick] = useState(0)
  const [filters, setFilters] = useState({ date: '', metricType: 'gmv', regionLevel: 'province' })
  const [statsRange, setStatsRange] = useState({ startDate: '', endDate: '' })
  const [heatmapRows, setHeatmapRows] = useState<any[]>([])
  const [statsRows, setStatsRows] = useState<any[]>([])
  const [anomalies, setAnomalies] = useState<any[]>([])
  const [detecting, setDetecting] = useState(false)
  const [refreshing, setRefreshing] = useState(false)
  const [drillOpen, setDrillOpen] = useState(false)
  const [drillLoading, setDrillLoading] = useState(false)
  const [drillResult, setDrillResult] = useState<any>(null)
  const chartRef = useRef<HTMLDivElement | null>(null)

  const loadData = useCallback(async () => {
    setLoading(true)
    try {
      const [heatmap, stats, anomaly] = await Promise.all([
        getRegionHeatmap({
          date: filters.date || undefined,
          metricType: filters.metricType || undefined,
          regionLevel: filters.regionLevel || undefined,
        }).catch(() => null),
        getRegionStats({
          startDate: statsRange.startDate || undefined,
          endDate: statsRange.endDate || undefined,
          regionLevel: filters.regionLevel || undefined,
        }).catch(() => null),
        getRegionAnomalies({
          startDate: statsRange.startDate || undefined,
          endDate: statsRange.endDate || undefined,
        }).catch(() => null),
      ])
      setHeatmapRows(extractMapRows(heatmap))
      setStatsRows(extractMapRows(stats))
      setAnomalies(extractMapRows(anomaly))
    } catch {
      toast.error('加载区域数据失败')
    } finally {
      setLoading(false)
    }
  }, [filters, statsRange, tick])

  useEffect(() => {
    loadData()
  }, [loadData])

  const heatValueOf = (row: any) =>
    safeNumber(row?.heatValue ?? row?.value ?? row?.gmv ?? row?.orderCount ?? row?.userCount ?? 0, 2)

  const chartRows = useMemo(() => {
    return [...heatmapRows]
      .sort((a, b) => heatValueOf(b) - heatValueOf(a))
      .slice(0, 10)
      .map((row) => ({
        name: String(row?.regionName ?? row?.name ?? row?.regionCode ?? row?.code ?? '-'),
        value: heatValueOf(row),
      }))
  }, [heatmapRows])

  useEffect(() => {
    if (!chartRef.current || chartRows.length === 0) return
    const chart = echarts.init(chartRef.current)
    const option: EChartsOption = {
      tooltip: { trigger: 'axis' },
      grid: { left: '3%', right: '4%', bottom: '3%', top: 20, containLabel: true },
      xAxis: { type: 'category', data: chartRows.map((r) => r.name) },
      yAxis: { type: 'value' },
      series: [{ name: '热度值', type: 'bar', data: chartRows.map((r) => r.value) }],
    }
    chart.setOption(option)
    const handler = () => chart.resize()
    window.addEventListener('resize', handler)
    return () => {
      window.removeEventListener('resize', handler)
      chart.dispose()
    }
  }, [chartRows])

  const statsCards = useMemo(() => {
    const heatSum = statsRows.reduce((sum, r) => sum + heatValueOf(r), 0)
    const gmvSum = statsRows.reduce((sum, r) => sum + safeNumber(r?.gmv ?? r?.gmvAmount ?? r?.amount), 0)
    const orderSum = statsRows.reduce((sum, r) => sum + safeNumber(r?.orderCount ?? r?.orders), 0)
    const userSum = statsRows.reduce((sum, r) => sum + safeNumber(r?.userCount ?? r?.users), 0)
    return [
      { label: '区域数量', value: formatNumber(statsRows.length) },
      { label: '热度合计', value: formatNumber(heatSum, 2) },
      { label: 'GMV 合计', value: formatCurrency(gmvSum) },
      { label: '订单合计', value: formatNumber(orderSum) },
      { label: '用户合计', value: formatNumber(userSum) },
      { label: '异常数量', value: formatNumber(anomalies.length) },
    ]
  }, [statsRows, anomalies])

  const handleDetect = async () => {
    if (!filters.date) {
      toast.warning('请先选择日期')
      return
    }
    setDetecting(true)
    try {
      await detectRegionAnomalies(filters.date)
      toast.success('异常检测已完成')
      setTick((t) => t + 1)
    } catch {
      toast.error('异常检测失败')
    } finally {
      setDetecting(false)
    }
  }

  const handleRefreshCache = async () => {
    setRefreshing(true)
    try {
      await refreshRegionCache()
      toast.success('区域缓存已刷新')
      setTick((t) => t + 1)
    } catch {
      toast.error('刷新缓存失败')
    } finally {
      setRefreshing(false)
    }
  }

  const handleDrillDown = async (row: any) => {
    const regionCode = row?.regionCode ?? row?.code ?? row?.adcode
    if (!regionCode) {
      toast.warning('该区域缺少区域编码')
      return
    }
    setDrillLoading(true)
    try {
      const res: any = await regionDrillDown({
        regionCode,
        regionName: row?.regionName ?? row?.name,
        regionLevel: filters.regionLevel,
        date: filters.date || undefined,
        metricType: filters.metricType,
      })
      setDrillResult(res)
      setDrillOpen(true)
    } catch {
      toast.error('区域下钻失败')
    } finally {
      setDrillLoading(false)
    }
  }

  const renderAnomalyValue = (row: any, keys: string[]) => {
    for (const key of keys) {
      const v = row?.[key]
      if (v !== undefined && v !== null && v !== '') return String(v)
    }
    return '-'
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="pt-6">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-5">
            <div className="space-y-2">
              <Label>日期</Label>
              <Input
                type="date"
                value={filters.date}
                onChange={(e) => setFilters({ ...filters, date: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>指标</Label>
              <Select
                value={filters.metricType || 'gmv'}
                onValueChange={(v) => setFilters({ ...filters, metricType: v })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="请选择指标" />
                </SelectTrigger>
                <SelectContent>
                  {metricOptions.map((m) => (
                    <SelectItem key={m.value} value={m.value}>
                      {m.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>区域层级</Label>
              <Select
                value={filters.regionLevel || 'province'}
                onValueChange={(v) => setFilters({ ...filters, regionLevel: v })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="请选择层级" />
                </SelectTrigger>
                <SelectContent>
                  {levelOptions.map((l) => (
                    <SelectItem key={l.value} value={l.value}>
                      {l.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>统计开始日期</Label>
              <Input
                type="date"
                value={statsRange.startDate}
                onChange={(e) => setStatsRange({ ...statsRange, startDate: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>统计结束日期</Label>
              <Input
                type="date"
                value={statsRange.endDate}
                onChange={(e) => setStatsRange({ ...statsRange, endDate: e.target.value })}
              />
            </div>
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <Button onClick={() => setTick((t) => t + 1)}>
              <Search className="mr-2 h-4 w-4" /> 查询
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                setFilters({ date: '', metricType: 'gmv', regionLevel: 'province' })
                setStatsRange({ startDate: '', endDate: '' })
              }}
            >
              重置
            </Button>
            <Button variant="outline" onClick={handleDetect} disabled={detecting}>
              <Radar className="mr-2 h-4 w-4" /> 检测异常
            </Button>
            <Button variant="outline" onClick={handleRefreshCache} disabled={refreshing}>
              <RefreshCw className="mr-2 h-4 w-4" /> 刷新缓存
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
        {statsCards.map((c) => (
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
          <CardTitle className="text-lg">区域热度排行</CardTitle>
        </CardHeader>
        <CardContent>
          {chartRows.length > 0 ? (
            <div ref={chartRef} className="h-[300px] w-full" />
          ) : (
            <div className="flex h-[300px] items-center justify-center text-sm text-muted-foreground">
              {loading ? '加载中...' : '暂无区域热度数据'}
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">区域热力数据</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-hidden rounded-lg border">
            <table className="w-full">
              <thead className="bg-muted/50">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium">区域</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">区域编码</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">热度值</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">GMV</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">订单数</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">用户数</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">商家数</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {loading ? (
                  <tr>
                    <td colSpan={8} className="px-4 py-8 text-center text-muted-foreground">
                      加载中...
                    </td>
                  </tr>
                ) : heatmapRows.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-4 py-8 text-center text-muted-foreground">
                      暂无区域热力数据
                    </td>
                  </tr>
                ) : (
                  heatmapRows.map((row: any, idx: number) => (
                    <tr key={row?.regionCode ?? row?.code ?? idx} className="hover:bg-muted/50">
                      <td className="px-4 py-3 text-sm">{row?.regionName ?? row?.name ?? row?.region ?? '-'}</td>
                      <td className="px-4 py-3 text-sm">{row?.regionCode ?? row?.code ?? row?.adcode ?? '-'}</td>
                      <td className="px-4 py-3 text-sm">{formatNumber(heatValueOf(row), 2)}</td>
                      <td className="px-4 py-3 text-sm">
                        {formatCurrency(row?.gmv ?? row?.gmvAmount ?? row?.amount)}
                      </td>
                      <td className="px-4 py-3 text-sm">{formatNumber(row?.orderCount ?? row?.orders)}</td>
                      <td className="px-4 py-3 text-sm">{formatNumber(row?.userCount ?? row?.users)}</td>
                      <td className="px-4 py-3 text-sm">{formatNumber(row?.merchantCount ?? row?.merchants)}</td>
                      <td className="px-4 py-3">
                        <Button size="sm" variant="outline" onClick={() => handleDrillDown(row)} disabled={drillLoading}>
                          下钻
                        </Button>
                      </td>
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
          <CardTitle className="text-lg">区域异常列表</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-hidden rounded-lg border">
            <table className="w-full">
              <thead className="bg-muted/50">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium">区域</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">指标</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">异常类型</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">实际值</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">预期值</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">偏差</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">等级</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">处理状态</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">时间</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {loading ? (
                  <tr>
                    <td colSpan={9} className="px-4 py-8 text-center text-muted-foreground">
                      加载中...
                    </td>
                  </tr>
                ) : anomalies.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="px-4 py-8 text-center text-muted-foreground">
                      暂无区域异常
                    </td>
                  </tr>
                ) : (
                  anomalies.map((row: any, idx: number) => (
                    <tr key={row?.id ?? idx} className="hover:bg-muted/50">
                      <td className="px-4 py-3 text-sm">
                        {renderAnomalyValue(row, ['regionName', 'regionCode', 'region', 'name'])}
                      </td>
                      <td className="px-4 py-3 text-sm">
                        {renderAnomalyValue(row, ['metricName', 'metricType', 'metric', 'indicator'])}
                      </td>
                      <td className="px-4 py-3 text-sm">
                        {renderAnomalyValue(row, ['anomalyType', 'type', 'anomalyName'])}
                      </td>
                      <td className="px-4 py-3 text-sm">
                        {renderAnomalyValue(row, ['actualValue', 'value', 'currentValue'])}
                      </td>
                      <td className="px-4 py-3 text-sm">
                        {renderAnomalyValue(row, ['expectedValue', 'baseline', 'threshold'])}
                      </td>
                      <td className="px-4 py-3 text-sm">
                        {renderAnomalyValue(row, ['deviationRate', 'deviation', 'changeRate'])}
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge value={row?.severity ?? row?.level ?? '-'} />
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge
                          value={
                            row?.isHandled === true || row?.isHandled === 1
                              ? '已处理'
                              : row?.isHandled === false || row?.isHandled === 0
                                ? '未处理'
                                : row?.status ?? '-'
                          }
                        />
                      </td>
                      <td className="px-4 py-3 text-sm">
                        {formatDateTime(row?.detectedAt ?? row?.createdAt ?? row?.createTime)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <Dialog open={drillOpen} onOpenChange={setDrillOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>区域下钻结果</DialogTitle>
          </DialogHeader>
          <div className="max-h-[60vh] overflow-auto py-2">
            <MapDataTable title="下钻数据" data={drillResult} />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDrillOpen(false)}>
              关闭
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

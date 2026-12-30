import { useCallback, useEffect, useRef, useState } from 'react'
import { toast } from 'sonner'
import { RefreshCw, Download } from 'lucide-react'
import * as echarts from 'echarts'
import type { EChartsOption } from 'echarts'
import { getRiskDashboardData } from '@/api/risk/dashboard'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { exportCsv, getVal } from '../components/RiskListPage'

const toArray = (v: any): any[] => {
  if (Array.isArray(v)) return v
  return v?.list ?? v?.records ?? v?.data ?? v?.items ?? []
}

export default function RiskDashboardPage() {
  const [loading, setLoading] = useState(false)
  const [data, setData] = useState<any>({ overview: {}, trend: [], distribution: {}, pending: [], efficiency: {}, warning: {}, activities: [] })
  const [tick, setTick] = useState(0)
  const trendRef = useRef<HTMLDivElement | null>(null)
  const distRef = useRef<HTMLDivElement | null>(null)
  const trendChart = useRef<echarts.ECharts | null>(null)
  const distChart = useRef<echarts.ECharts | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res: any = await getRiskDashboardData()
      setData(res || { overview: {}, trend: [], distribution: {}, pending: [], efficiency: {}, warning: {}, activities: [] })
    } catch {
      toast.error('加载风控仪表盘失败')
    } finally { setLoading(false) }
  }, [tick])

  useEffect(() => { load() }, [load])

  const trend = toArray(data.trend)
  useEffect(() => {
    if (!trendRef.current) return
    if (trendChart.current) trendChart.current.dispose()
    const chart = echarts.init(trendRef.current)
    trendChart.current = chart
    const option: EChartsOption = {
      title: { text: '风险趋势', left: 'center' },
      tooltip: { trigger: 'axis' },
      grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
      xAxis: { type: 'category', data: trend.map((i: any) => i.date || i.label || i.time || '') },
      yAxis: { type: 'value' },
      series: [{ name: '风险数', type: 'line', smooth: true, data: trend.map((i: any) => Number(i.count ?? i.riskCount ?? i.value ?? 0)) }],
    }
    chart.setOption(option)
    const handler = () => chart.resize()
    window.addEventListener('resize', handler)
    return () => { window.removeEventListener('resize', handler); chart.dispose(); trendChart.current = null }
  }, [data.trend])

  const dist = data.distribution || {}
  const distEntries = Object.entries(dist).flatMap(([k, v]: any) => {
    if (Array.isArray(v)) return v.map((i: any) => ({ name: i.name ?? i.type ?? k, value: Number(i.value ?? i.count ?? 0) }))
    if (v && typeof v === 'object') return Object.entries(v).map(([name, value]) => ({ name, value: Number(value ?? 0) }))
    return [{ name: k, value: Number(v ?? 0) }]
  })
  useEffect(() => {
    if (!distRef.current) return
    if (distChart.current) distChart.current.dispose()
    const chart = echarts.init(distRef.current)
    distChart.current = chart
    chart.setOption({
      title: { text: '风险类型分布', left: 'center' },
      tooltip: { trigger: 'item' },
      series: [{ type: 'pie', radius: ['40%', '65%'], data: distEntries }],
    } as EChartsOption)
    const handler = () => chart.resize()
    window.addEventListener('resize', handler)
    return () => { window.removeEventListener('resize', handler); chart.dispose(); distChart.current = null }
  }, [data.distribution])

  const overview = data.overview || {}
  const cards = [
    { label: '风险总数', value: overview.totalCount ?? overview.totalRisks ?? 0 },
    { label: '待处理', value: overview.pendingCount ?? overview.pendingRisks ?? 0 },
    { label: '今日新增', value: overview.todayCount ?? overview.todayRisks ?? 0 },
    { label: '高风险', value: overview.highRiskCount ?? 0 },
  ]
  const pending = toArray(data.pending)
  const activities = toArray(data.activities?.activities ?? data.activities)
  const modules = [
    { label: '交易风险', value: overview.transactionRiskCount ?? overview.transactionCount ?? 0 },
    { label: '内容风险', value: overview.contentRiskCount ?? overview.contentCount ?? 0 },
    { label: '资质风险', value: overview.qualificationRiskCount ?? overview.qualificationCount ?? 0 },
    { label: '数据风险', value: overview.dataRiskCount ?? overview.dataCount ?? 0 },
    { label: '安全风险', value: overview.securityRiskCount ?? overview.securityCount ?? 0 },
  ]

  const doExport = () => {
    exportCsv('风控仪表盘', ['指标', '数值'], [...cards.map((c) => [c.label, c.value]), ...modules.map((m) => [m.label, m.value])])
    toast.success('导出成功')
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-end gap-2">
        <Button variant="outline" onClick={() => setTick((t) => t + 1)}><RefreshCw className="mr-2 h-4 w-4" /> 刷新</Button>
        <Button variant="outline" onClick={doExport}><Download className="mr-2 h-4 w-4" /> 导出 CSV</Button>
      </div>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {cards.map((c) => (
          <Card key={c.label}><CardContent className="p-4"><div className="text-sm text-muted-foreground">{c.label}</div><div className="text-2xl font-bold">{c.value}</div></CardContent></Card>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card><CardContent className="pt-6"><div ref={trendRef} className="h-[280px] w-full" />{!loading && trend.length === 0 && <div className="text-center text-sm text-muted-foreground">暂无趋势数据</div>}</CardContent></Card>
        <Card><CardContent className="pt-6"><div ref={distRef} className="h-[280px] w-full" />{!loading && distEntries.length === 0 && <div className="text-center text-sm text-muted-foreground">暂无分布数据</div>}</CardContent></Card>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader><CardTitle className="text-lg">待处理风险</CardTitle></CardHeader>
          <CardContent>
            <div className="overflow-hidden rounded-lg border">
              <table className="w-full">
                <thead className="bg-muted/50"><tr>
                  <th className="px-4 py-3 text-left text-sm font-medium">风险编号</th><th className="px-4 py-3 text-left text-sm font-medium">类型</th><th className="px-4 py-3 text-left text-sm font-medium">等级</th><th className="px-4 py-3 text-left text-sm font-medium">描述</th><th className="px-4 py-3 text-left text-sm font-medium">时间</th>
                </tr></thead>
                <tbody className="divide-y">
                  {loading ? <tr><td colSpan={5} className="px-4 py-6 text-center text-muted-foreground">加载中...</td></tr> : pending.length === 0 ? <tr><td colSpan={5} className="px-4 py-6 text-center text-muted-foreground">暂无待处理风险</td></tr> : pending.slice(0, 8).map((row: any, idx: number) => (
                    <tr key={row.id ?? idx} className="hover:bg-muted/50">
                      <td className="px-4 py-3 text-sm">{getVal(row, 'riskNo') || getVal(row, 'id') || '-'}</td>
                      <td className="px-4 py-3 text-sm">{getVal(row, 'riskType') || getVal(row, 'type') || '-'}</td>
                      <td className="px-4 py-3"><Badge variant={String(getVal(row, 'riskLevel') || getVal(row, 'level')).match(/high|critical/) ? 'destructive' : 'secondary'}>{getVal(row, 'riskLevel') || getVal(row, 'level') || '-'}</Badge></td>
                      <td className="max-w-[220px] truncate px-4 py-3 text-sm">{getVal(row, 'description') || getVal(row, 'content') || '-'}</td>
                      <td className="px-4 py-3 text-sm">{getVal(row, 'createTime') || getVal(row, 'riskTime') || '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader><CardTitle className="text-lg">风险模块分布</CardTitle></CardHeader>
            <CardContent className="space-y-2">
              {modules.map((m) => (
                <div key={m.label} className="flex items-center justify-between rounded border px-3 py-2 text-sm">
                  <span>{m.label}</span><span className="font-medium">{m.value}</span>
                </div>
              ))}
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle className="text-lg">实时动态</CardTitle></CardHeader>
            <CardContent>
              {activities.length === 0 ? <div className="py-4 text-center text-sm text-muted-foreground">暂无动态</div> : (
                <div className="space-y-2">
                  {activities.slice(0, 6).map((a: any, idx: number) => (
                    <div key={a.id ?? idx} className="rounded border px-2 py-1 text-xs">{getVal(a, 'title') || getVal(a, 'content') || getVal(a, 'description') || '-'}</div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

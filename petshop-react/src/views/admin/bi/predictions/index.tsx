import { useEffect, useRef, useState } from 'react'
import { toast } from 'sonner'
import * as echarts from 'echarts'
import type { EChartsOption } from 'echarts'
import { Download, RefreshCw, TrendingUp, Cpu } from 'lucide-react'
import {
  getPredictionModelStatus,
  predictMarketTrend,
  predictSalesTrend,
  predictSeasonalFluctuation,
  predictUserDemand,
  trainPredictionModel,
} from '@/api/bi/predictions'
import type { PredictionMap } from '@/api/bi/predictions'
import { downloadBlob, exportCsv, extractMapRows, MapDataTable } from '../components/utils'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/Tabs'

function TimeSeriesChart({ data }: { data: any[] }) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const chartRef = useRef<echarts.ECharts | null>(null)

  useEffect(() => {
    if (!containerRef.current) return
    if (chartRef.current) chartRef.current.dispose()
    const chart = echarts.init(containerRef.current)
    chartRef.current = chart

    const rows = Array.isArray(data) ? data.filter((r) => r && typeof r === 'object') : []
    const first = rows[0] || {}
    const keys = Object.keys(first)
    const xCandidates = ['date', 'time', 'label', 'name', 'period', 'month', 'day', 'week']
    const xKey = keys.find((k) => xCandidates.includes(k.toLowerCase())) || keys[0] || ''
    const yKeys = keys.filter(
      (k) => k !== xKey && rows.some((r) => typeof r?.[k] === 'number' || (r?.[k] !== null && r?.[k] !== '' && !Number.isNaN(Number(r?.[k]))))
    )
    const option: EChartsOption = {
      tooltip: { trigger: 'axis' },
      legend: { top: 0 },
      grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
      xAxis: {
        type: 'category',
        data: rows.map((r) => String(r?.[xKey] ?? '')),
      },
      yAxis: { type: 'value' },
      series: yKeys.map((k) => ({
        name: k,
        type: 'line',
        smooth: true,
        data: rows.map((r) => Number(r?.[k] ?? 0)),
      })),
    }
    chart.setOption(option)
    const handler = () => chart.resize()
    window.addEventListener('resize', handler)
    return () => {
      window.removeEventListener('resize', handler)
      chart.dispose()
      chartRef.current = null
    }
  }, [data])

  return <div ref={containerRef} className="h-80 w-full" />
}

function PredictionResult({ result }: { result: PredictionMap | null }) {
  if (!result || typeof result !== 'object') {
    return <div className="rounded-lg border px-4 py-8 text-center text-muted-foreground">暂无数据</div>
  }
  const entries = Object.entries(result)
  if (entries.length === 0) {
    return <div className="rounded-lg border px-4 py-8 text-center text-muted-foreground">暂无数据</div>
  }
  const primitiveEntries = entries.filter(([, v]) => v === null || typeof v !== 'object')
  const timeSeries = Array.isArray(result.timeSeriesData) ? result.timeSeriesData : null
  const complexEntries = entries.filter(
    ([k, v]) => v !== null && typeof v === 'object' && k !== 'timeSeriesData'
  )

  return (
    <div className="space-y-6">
      {primitiveEntries.length > 0 && (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3 lg:grid-cols-4">
          {primitiveEntries.map(([k, v]) => (
            <div key={k} className="rounded-lg border p-3">
              <div className="text-xs text-muted-foreground">{k}</div>
              <div className="mt-1 break-all text-sm">{String(v ?? '-')}</div>
            </div>
          ))}
        </div>
      )}

      {timeSeries && timeSeries.length > 0 && (
        <div className="space-y-2">
          <div className="text-sm font-medium">时间序列趋势</div>
          <TimeSeriesChart data={timeSeries} />
        </div>
      )}

      {complexEntries.map(([k, v]) => (
        <MapDataTable key={k} title={k} data={v} />
      ))}

      {primitiveEntries.length === 0 && !timeSeries && complexEntries.length === 0 && (
        <div className="rounded-lg border px-4 py-8 text-center text-muted-foreground">暂无数据</div>
      )}
    </div>
  )
}

const tabLabels: Record<string, string> = {
  sales: '销售趋势',
  demand: '用户需求',
  trend: '市场趋势',
  seasonal: '季节波动',
  model: '模型状态',
}

export default function BiPredictionsPage() {
  const [tab, setTab] = useState('sales')
  const [loading, setLoading] = useState(false)
  const [results, setResults] = useState<Record<string, PredictionMap | null>>({})
  const [modelLoading, setModelLoading] = useState(false)
  const [training, setTraining] = useState(false)

  const [salesForm, setSalesForm] = useState({ startDate: '', endDate: '', period: 'day' })
  const [demandForm, setDemandForm] = useState({ category: '', months: '3' })
  const [trendForm, setTrendForm] = useState({ industry: '' })
  const [seasonalForm, setSeasonalForm] = useState({ productType: '' })

  const loadModelStatus = async () => {
    setModelLoading(true)
    try {
      const res: any = await getPredictionModelStatus()
      setResults((prev) => ({ ...prev, model: res && typeof res === 'object' ? res : {} }))
    } catch {
      toast.error('加载模型状态失败')
    } finally {
      setModelLoading(false)
    }
  }

  useEffect(() => {
    if (tab === 'model' && results.model === undefined) {
      loadModelStatus()
    }
  }, [tab])

  const runPrediction = async (key: string, action: () => Promise<any>) => {
    setLoading(true)
    try {
      const res: any = await action()
      setResults((prev) => ({ ...prev, [key]: res && typeof res === 'object' ? res : {} }))
    } catch {
      toast.error('预测请求失败')
    } finally {
      setLoading(false)
    }
  }

  const handleSales = () => {
    if (!salesForm.startDate || !salesForm.endDate) {
      toast.warning('请选择开始和结束日期')
      return
    }
    runPrediction('sales', () =>
      predictSalesTrend({
        startDate: salesForm.startDate,
        endDate: salesForm.endDate,
        period: salesForm.period,
      })
    )
  }

  const handleDemand = () => {
    const months = Number(demandForm.months)
    if (!demandForm.category.trim()) {
      toast.warning('请输入商品分类')
      return
    }
    if (!Number.isFinite(months) || months <= 0) {
      toast.warning('请输入有效的预测月数')
      return
    }
    runPrediction('demand', () => predictUserDemand({ category: demandForm.category.trim(), months }))
  }

  const handleTrend = () => {
    if (!trendForm.industry.trim()) {
      toast.warning('请输入行业')
      return
    }
    runPrediction('trend', () => predictMarketTrend({ industry: trendForm.industry.trim() }))
  }

  const handleSeasonal = () => {
    if (!seasonalForm.productType.trim()) {
      toast.warning('请输入商品类型')
      return
    }
    runPrediction('seasonal', () => predictSeasonalFluctuation({ productType: seasonalForm.productType.trim() }))
  }

  const handleTrain = async () => {
    setTraining(true)
    try {
      await trainPredictionModel()
      toast.success('模型训练已触发')
      await loadModelStatus()
    } catch {
      toast.error('模型训练失败')
    } finally {
      setTraining(false)
    }
  }

  const currentResult = results[tab] ?? null

  const handleExportJson = () => {
    if (!currentResult) {
      toast.warning('暂无可导出的数据')
      return
    }
    const blob = new Blob([JSON.stringify(currentResult, null, 2)], { type: 'application/json;charset=utf-8;' })
    downloadBlob(blob, `${tabLabels[tab] || tab}_${new Date().toISOString().slice(0, 10)}.json`)
    toast.success('导出成功')
  }

  const handleExportCsv = () => {
    if (!currentResult) {
      toast.warning('暂无可导出的数据')
      return
    }
    const rows = extractMapRows(currentResult)
    if (rows.length > 0) {
      const keys = Array.from(new Set(rows.flatMap((r) => Object.keys(r || {})))).slice(0, 20)
      exportCsv(
        tabLabels[tab] || tab,
        keys,
        rows.map((r) => keys.map((k) => (typeof r?.[k] === 'object' ? JSON.stringify(r?.[k]) : r?.[k] ?? '')))
      )
      toast.success('导出成功')
      return
    }
    const entries = Object.entries(currentResult).filter(([, v]) => v === null || typeof v !== 'object')
    if (entries.length === 0) {
      toast.warning('暂无可导出的数据')
      return
    }
    exportCsv(
      tabLabels[tab] || tab,
      ['指标', '值'],
      entries.map(([k, v]) => [k, v ?? ''])
    )
    toast.success('导出成功')
  }

  const exportButtons = (
    <div className="flex flex-wrap items-center gap-2">
      <Button variant="outline" size="sm" onClick={handleExportJson}>
        <Download className="mr-1 h-4 w-4" /> 导出 JSON
      </Button>
      <Button variant="outline" size="sm" onClick={handleExportCsv}>
        <Download className="mr-1 h-4 w-4" /> 导出 CSV
      </Button>
    </div>
  )

  return (
    <div className="bi-predictions space-y-6">
      <Tabs value={tab} onValueChange={setTab}>
        <TabsList>
          {Object.keys(tabLabels).map((k) => (
            <TabsTrigger key={k} value={k}>
              {tabLabels[k]}
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value="sales" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <TrendingUp className="h-4 w-4" /> 销售趋势预测
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
                <div className="space-y-2">
                  <Label>开始日期</Label>
                  <Input
                    type="date"
                    value={salesForm.startDate}
                    onChange={(e) => setSalesForm({ ...salesForm, startDate: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>结束日期</Label>
                  <Input
                    type="date"
                    value={salesForm.endDate}
                    onChange={(e) => setSalesForm({ ...salesForm, endDate: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>统计周期</Label>
                  <Select
                    value={salesForm.period}
                    onValueChange={(v) => setSalesForm({ ...salesForm, period: v })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="day">按天</SelectItem>
                      <SelectItem value="week">按周</SelectItem>
                      <SelectItem value="month">按月</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-end">
                  <Button onClick={handleSales} disabled={loading}>
                    {loading ? '预测中...' : '开始预测'}
                  </Button>
                </div>
              </div>
              <div className="flex justify-end">{exportButtons}</div>
              <PredictionResult result={results.sales ?? null} />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="demand" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <TrendingUp className="h-4 w-4" /> 用户需求预测
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <div className="space-y-2">
                  <Label>商品分类</Label>
                  <Input
                    value={demandForm.category}
                    onChange={(e) => setDemandForm({ ...demandForm, category: e.target.value })}
                    placeholder="请输入商品分类"
                  />
                </div>
                <div className="space-y-2">
                  <Label>预测月数</Label>
                  <Input
                    type="number"
                    min={1}
                    value={demandForm.months}
                    onChange={(e) => setDemandForm({ ...demandForm, months: e.target.value })}
                    placeholder="如 3"
                  />
                </div>
                <div className="flex items-end">
                  <Button onClick={handleDemand} disabled={loading}>
                    {loading ? '预测中...' : '开始预测'}
                  </Button>
                </div>
              </div>
              <div className="flex justify-end">{exportButtons}</div>
              <PredictionResult result={results.demand ?? null} />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="trend" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <TrendingUp className="h-4 w-4" /> 市场趋势预测
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label>行业</Label>
                  <Input
                    value={trendForm.industry}
                    onChange={(e) => setTrendForm({ industry: e.target.value })}
                    placeholder="请输入行业"
                  />
                </div>
                <div className="flex items-end">
                  <Button onClick={handleTrend} disabled={loading}>
                    {loading ? '预测中...' : '开始预测'}
                  </Button>
                </div>
              </div>
              <div className="flex justify-end">{exportButtons}</div>
              <PredictionResult result={results.trend ?? null} />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="seasonal" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <TrendingUp className="h-4 w-4" /> 季节波动预测
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label>商品类型</Label>
                  <Input
                    value={seasonalForm.productType}
                    onChange={(e) => setSeasonalForm({ productType: e.target.value })}
                    placeholder="请输入商品类型"
                  />
                </div>
                <div className="flex items-end">
                  <Button onClick={handleSeasonal} disabled={loading}>
                    {loading ? '预测中...' : '开始预测'}
                  </Button>
                </div>
              </div>
              <div className="flex justify-end">{exportButtons}</div>
              <PredictionResult result={results.seasonal ?? null} />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="model" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Cpu className="h-4 w-4" /> 预测模型状态
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex flex-wrap items-center gap-2">
                <Button variant="outline" onClick={loadModelStatus} disabled={modelLoading}>
                  <RefreshCw className="mr-2 h-4 w-4" /> {modelLoading ? '加载中...' : '刷新状态'}
                </Button>
                <Button onClick={handleTrain} disabled={training}>
                  {training ? '训练中...' : '训练模型'}
                </Button>
              </div>
              <div className="flex justify-end">{exportButtons}</div>
              {modelLoading && results.model === undefined ? (
                <div className="rounded-lg border px-4 py-8 text-center text-muted-foreground">加载中...</div>
              ) : (
                <PredictionResult result={results.model ?? null} />
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}

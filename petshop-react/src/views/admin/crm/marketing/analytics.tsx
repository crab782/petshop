import { useCallback, useEffect, useRef, useState } from 'react'
import { toast } from 'sonner'
import * as echarts from 'echarts'
import type { EChartsOption } from 'echarts'
import { getMarketingAnalytics } from '@/api/admin/crm'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Label } from '@/components/ui/Label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select'

const rangeOptions = [
  { label: '最近 7 天', value: '7' },
  { label: '最近 30 天', value: '30' },
  { label: '最近 90 天', value: '90' },
]

const formatDate = (date: Date) => date.toISOString().split('T')[0]

export default function MarketingAnalyticsPage() {
  const [loading, setLoading] = useState(false)
  const [dateRange, setDateRange] = useState('30')
  const [analytics, setAnalytics] = useState<any>(null)

  const trendChartRef = useRef<HTMLDivElement | null>(null)
  const conversionChartRef = useRef<HTMLDivElement | null>(null)
  const chartRefs = useRef<echarts.ECharts[]>([])

  const loadAnalytics = useCallback(async () => {
    setLoading(true)
    try {
      const endDate = new Date()
      const startDate = new Date(endDate.getTime() - Number(dateRange) * 24 * 60 * 60 * 1000)
      const res: any = await getMarketingAnalytics({
        startDate: formatDate(startDate),
        endDate: formatDate(endDate),
      })
      setAnalytics(res)
    } catch (error) {
      toast.error('加载营销分析数据失败')
      console.error('Error loading marketing analytics:', error)
    } finally {
      setLoading(false)
    }
  }, [dateRange])

  useEffect(() => {
    loadAnalytics()
  }, [loadAnalytics])

  useEffect(() => {
    chartRefs.current.forEach((c) => c.dispose())
    chartRefs.current = []
    if (trendChartRef.current && analytics) {
      const chart = echarts.init(trendChartRef.current)
      const trend = analytics.campaignTrend || []
      const option: EChartsOption = {
        title: { text: '营销趋势', left: 'center' },
        tooltip: { trigger: 'axis' },
        legend: { data: ['活动数', '参与人数', '转化数'], bottom: 10 },
        grid: { left: '3%', right: '4%', bottom: '15%', containLabel: true },
        xAxis: { type: 'category', data: trend.map((item: any) => item.date) },
        yAxis: { type: 'value' },
        series: [
          {
            name: '活动数',
            type: 'line',
            data: trend.map((item: any) => item.campaigns ?? item.count ?? 0),
            itemStyle: { color: '#409EFF' },
          },
          {
            name: '参与人数',
            type: 'line',
            data: trend.map((item: any) => item.participants ?? 0),
            itemStyle: { color: '#67C23A' },
          },
          {
            name: '转化数',
            type: 'line',
            data: trend.map((item: any) => item.conversions ?? 0),
            itemStyle: { color: '#E6A23C' },
          },
        ],
      }
      chart.setOption(option)
      chartRefs.current.push(chart)
    }
    if (conversionChartRef.current && analytics) {
      const chart = echarts.init(conversionChartRef.current)
      const ranking: any[] =
        analytics.campaignRanking || analytics.topCampaigns || analytics.campaignPerformance || []
      const option: EChartsOption = {
        title: { text: '活动转化排行', left: 'center' },
        tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
        grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
        xAxis: { type: 'value', name: '转化数' },
        yAxis: { type: 'category', data: ranking.map((item: any) => item.name || item.campaignName || '') },
        series: [
          {
            name: '转化数',
            type: 'bar',
            data: ranking.map((item: any) => item.conversions ?? item.conversionCount ?? 0),
            itemStyle: { color: '#67C23A' },
          },
        ],
      }
      chart.setOption(option)
      chartRefs.current.push(chart)
    }
    const handler = () => chartRefs.current.forEach((c) => c.resize())
    if (chartRefs.current.length > 0) {
      window.addEventListener('resize', handler)
      return () => {
        window.removeEventListener('resize', handler)
        chartRefs.current.forEach((c) => c.dispose())
        chartRefs.current = []
      }
    }
  }, [analytics])

  const ranking: any[] = analytics?.campaignRanking || analytics?.topCampaigns || analytics?.campaignPerformance || []

  const statCards = [
    { label: '活动总数', value: analytics?.totalCampaigns || 0 },
    { label: '参与人次', value: analytics?.totalParticipants || 0 },
    { label: '转化数', value: analytics?.totalConversions || 0 },
    { label: '带来收入 (元)', value: `¥${Number(analytics?.totalRevenue || 0).toFixed(2)}` },
  ]

  return (
    <div className="marketing-analytics space-y-6">
      <nav className="flex items-center space-x-2 text-sm text-muted-foreground">
        <span>首页</span>
        <span>/</span>
        <span>CRM 管理</span>
        <span>/</span>
        <span className="text-foreground">营销分析</span>
      </nav>

      <Card>
        <CardContent className="flex flex-wrap items-end justify-between gap-4 pt-6">
          <div className="space-y-2">
            <Label>时间范围</Label>
            <Select value={dateRange} onValueChange={setDateRange}>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {rangeOptions.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Button onClick={loadAnalytics} disabled={loading}>
            刷新数据
          </Button>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
        {statCards.map((card) => (
          <Card key={card.label}>
            <CardContent className="p-4">
              <div className="text-sm text-muted-foreground">{card.label}</div>
              <div className="text-2xl font-bold">{card.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <Card>
          <CardContent className="pt-6">
            <div ref={trendChartRef} className="h-[300px] w-full"></div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div ref={conversionChartRef} className="h-[300px] w-full"></div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">活动效果排行</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-hidden rounded-lg border">
            <table className="w-full">
              <thead className="bg-muted/50">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium">排名</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">活动名称</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">参与人数</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">转化数</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">转化率</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">收入 (元)</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {ranking.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">
                      暂无数据
                    </td>
                  </tr>
                ) : (
                  ranking.map((item: any, index: number) => (
                    <tr key={item.id || index} className="hover:bg-muted/50">
                      <td className="px-4 py-3 text-sm">{index + 1}</td>
                      <td className="px-4 py-3 text-sm">{item.name || item.campaignName}</td>
                      <td className="px-4 py-3 text-sm">{item.participants ?? 0}</td>
                      <td className="px-4 py-3 text-sm">{item.conversions ?? item.conversionCount ?? 0}</td>
                      <td className="px-4 py-3 text-sm">{Number(item.conversionRate || 0).toFixed(2)}%</td>
                      <td className="px-4 py-3 text-sm">¥{Number(item.revenue || 0).toFixed(2)}</td>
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

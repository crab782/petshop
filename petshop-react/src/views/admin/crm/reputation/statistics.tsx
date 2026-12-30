import { useCallback, useEffect, useRef, useState } from 'react'
import { toast } from 'sonner'
import { Star } from 'lucide-react'
import * as echarts from 'echarts'
import type { EChartsOption } from 'echarts'
import { getReputationStats } from '@/api/admin/crm'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select'

const timeRangeOptions = [
  { label: '本周', value: 'week' },
  { label: '本月', value: 'month' },
  { label: '本季度', value: 'quarter' },
  { label: '本年', value: 'year' },
]

export default function ReputationStatisticsPage() {
  const [loading, setLoading] = useState(false)
  const [timeRange, setTimeRange] = useState('month')
  const [stats, setStats] = useState<any>(null)

  const ratingChartRef = useRef<HTMLDivElement | null>(null)
  const trendChartRef = useRef<HTMLDivElement | null>(null)
  const chartRefs = useRef<echarts.ECharts[]>([])

  const loadStats = useCallback(async () => {
    setLoading(true)
    try {
      const res: any = await getReputationStats(timeRange)
      setStats(res)
    } catch (error) {
      toast.error('加载口碑统计失败')
      console.error('Error loading reputation stats:', error)
    } finally {
      setLoading(false)
    }
  }, [timeRange])

  useEffect(() => {
    loadStats()
  }, [loadStats])

  useEffect(() => {
    chartRefs.current.forEach((c) => c.dispose())
    chartRefs.current = []
    if (ratingChartRef.current && stats) {
      const chart = echarts.init(ratingChartRef.current)
      const dist = stats.ratingDistribution || {}
      const option: EChartsOption = {
        title: { text: '评分分布', left: 'center' },
        tooltip: { trigger: 'item', formatter: '{b}: {c} ({d}%)' },
        legend: { orient: 'vertical', left: 'left', top: 'middle' },
        series: [
          {
            type: 'pie',
            radius: '60%',
            data: [
              { name: '5星', value: dist.five || 0 },
              { name: '4星', value: dist.four || 0 },
              { name: '3星', value: dist.three || 0 },
              { name: '2星', value: dist.two || 0 },
              { name: '1星', value: dist.one || 0 },
            ],
          },
        ],
      }
      chart.setOption(option)
      chartRefs.current.push(chart)
    }
    if (trendChartRef.current && stats) {
      const chart = echarts.init(trendChartRef.current)
      const trend = stats.reviewTrend || []
      const option: EChartsOption = {
        title: { text: '评价趋势', left: 'center' },
        tooltip: { trigger: 'axis' },
        legend: { data: ['评价数', '平均评分'], bottom: 10 },
        grid: { left: '3%', right: '4%', bottom: '15%', containLabel: true },
        xAxis: { type: 'category', data: trend.map((item: any) => item.date) },
        yAxis: [
          { type: 'value', name: '评价数', position: 'left' },
          { type: 'value', name: '评分', position: 'right', min: 0, max: 5 },
        ],
        series: [
          {
            name: '评价数',
            type: 'bar',
            data: trend.map((item: any) => item.count),
            itemStyle: { color: '#409EFF' },
          },
          {
            name: '平均评分',
            type: 'line',
            yAxisIndex: 1,
            data: trend.map((item: any) => item.avgRating),
            itemStyle: { color: '#E6A23C' },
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
  }, [stats])

  const merchantRanking: any[] = stats?.merchantRanking || []

  return (
    <div className="reputation-statistics space-y-6">
      <nav className="flex items-center space-x-2 text-sm text-muted-foreground">
        <span>首页</span>
        <span>/</span>
        <span>口碑管理</span>
        <span>/</span>
        <span className="text-foreground">口碑统计</span>
      </nav>

      <Card>
        <CardContent className="flex items-center gap-3 pt-6">
          <span className="text-sm text-muted-foreground">时间范围</span>
          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {timeRangeOptions.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>
                  {opt.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {loading && <span className="text-sm text-muted-foreground">加载中...</span>}
        </CardContent>
      </Card>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <div className="text-sm text-muted-foreground">平均评分</div>
            <div className="flex items-center gap-1 text-2xl font-bold">
              <Star className="h-5 w-5 fill-yellow-400 text-yellow-400" />
              {Number(stats?.avgRating || 0).toFixed(2)}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-sm text-muted-foreground">评价总数</div>
            <div className="text-2xl font-bold">{stats?.totalReviews || 0}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-sm text-muted-foreground">好评率</div>
            <div className="text-2xl font-bold">{Number(stats?.positiveRate || 0).toFixed(1)}%</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-sm text-muted-foreground">回复率</div>
            <div className="text-2xl font-bold">{Number(stats?.responseRate || 0).toFixed(1)}%</div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <Card>
          <CardContent className="pt-6">
            <div ref={ratingChartRef} className="h-[300px] w-full"></div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div ref={trendChartRef} className="h-[300px] w-full"></div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">商家评分排行</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-hidden rounded-lg border">
            <table className="w-full">
              <thead className="bg-muted/50">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium">排名</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">商家名称</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">平均评分</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">评价数</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">好评率</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">回复率</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {merchantRanking.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">
                      暂无数据
                    </td>
                  </tr>
                ) : (
                  merchantRanking.map((merchant, index) => (
                    <tr key={merchant.id || index} className="hover:bg-muted/50">
                      <td className="px-4 py-3 text-sm">{index + 1}</td>
                      <td className="px-4 py-3 text-sm">{merchant.name}</td>
                      <td className="px-4 py-3 text-sm">{Number(merchant.avgRating || 0).toFixed(2)}</td>
                      <td className="px-4 py-3 text-sm">{merchant.reviewCount || 0}</td>
                      <td className="px-4 py-3 text-sm">{Number(merchant.positiveRate || 0).toFixed(1)}%</td>
                      <td className="px-4 py-3 text-sm">{Number(merchant.responseRate || 0).toFixed(1)}%</td>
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

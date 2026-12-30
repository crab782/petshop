import { useCallback, useEffect, useRef, useState } from 'react'
import { toast } from 'sonner'
import * as echarts from 'echarts'
import type { EChartsOption } from 'echarts'
import {
  getPerformanceStats,
  getAllAgentsPerformance,
  getPerformanceTrend,
} from '@/api/admin/crm/customer-service'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select'

const periodOptions = [
  { label: '本周', value: 'week' },
  { label: '本月', value: 'month' },
  { label: '本季度', value: 'quarter' },
  { label: '本年', value: 'year' },
]

export default function AgentPerformancePage() {
  const [loading, setLoading] = useState(false)
  const [period, setPeriod] = useState('month')
  const [stats, setStats] = useState<any>(null)
  const [agentPerformance, setAgentPerformance] = useState<any[]>([])
  const [trendData, setTrendData] = useState<any[]>([])

  const trendChartRef = useRef<HTMLDivElement | null>(null)
  const chartRef = useRef<echarts.ECharts | null>(null)

  const loadPerformance = useCallback(async () => {
    setLoading(true)
    try {
      const [statsRes, rankingRes, trendRes] = await Promise.all([
        getPerformanceStats({ period }),
        getAllAgentsPerformance({ period }),
        getPerformanceTrend({ period }),
      ])
      setStats(statsRes)
      const ranking: any = rankingRes
      setAgentPerformance(Array.isArray(ranking) ? ranking : ranking?.data ?? [])
      const trend: any = trendRes
      setTrendData(Array.isArray(trend) ? trend : trend?.data ?? trend?.trend ?? [])
    } catch (error) {
      toast.error('加载绩效数据失败')
      console.error('Error loading performance:', error)
    } finally {
      setLoading(false)
    }
  }, [period])

  useEffect(() => {
    loadPerformance()
  }, [loadPerformance])

  useEffect(() => {
    if (!trendChartRef.current) return
    if (chartRef.current) chartRef.current.dispose()
    const chart = echarts.init(trendChartRef.current)
    chartRef.current = chart
    const option: EChartsOption = {
      title: { text: '客服绩效趋势', left: 'center' },
      tooltip: { trigger: 'axis' },
      legend: { data: ['处理工单', '解决工单', '满意度'], bottom: 10 },
      grid: { left: '3%', right: '4%', bottom: '15%', containLabel: true },
      xAxis: {
        type: 'category',
        data: trendData.map((item: any) => item.date || item.period || item.label || ''),
      },
      yAxis: [
        { type: 'value', name: '工单数', position: 'left' },
        { type: 'value', name: '满意度', position: 'right', max: 100 },
      ],
      series: [
        {
          name: '处理工单',
          type: 'bar',
          data: trendData.map((item: any) => item.totalTickets ?? item.tickets ?? item.count ?? 0),
          itemStyle: { color: '#409EFF' },
        },
        {
          name: '解决工单',
          type: 'bar',
          data: trendData.map((item: any) => item.resolvedTickets ?? item.resolved ?? 0),
          itemStyle: { color: '#67C23A' },
        },
        {
          name: '满意度',
          type: 'line',
          yAxisIndex: 1,
          data: trendData.map((item: any) => item.satisfactionRate ?? item.satisfaction ?? 0),
          itemStyle: { color: '#E6A23C' },
        },
      ],
    }
    chart.setOption(option)
    const handler = () => chart.resize()
    window.addEventListener('resize', handler)
    return () => {
      window.removeEventListener('resize', handler)
      chart.dispose()
      chartRef.current = null
    }
  }, [trendData])

  const statCards = [
    { label: '总工单数', value: stats?.totalTickets || 0 },
    { label: '已解决工单', value: stats?.resolvedTickets || 0 },
    { label: '解决率', value: `${Number(stats?.resolutionRate || 0).toFixed(1)}%` },
    { label: '平均响应时间', value: `${Number(stats?.avgResponseTime || 0).toFixed(1)} 分钟` },
    { label: '平均解决时间', value: `${Number(stats?.avgResolutionTime || 0).toFixed(1)} 小时` },
    { label: '满意度', value: `${Number(stats?.satisfactionRate || 0).toFixed(1)}%` },
  ]

  const maxSatisfaction = Math.max(...agentPerformance.map((a: any) => a.satisfactionRate || 0), 1)

  return (
    <div className="agent-performance space-y-6">
      <nav className="flex items-center space-x-2 text-sm text-muted-foreground">
        <span>首页</span>
        <span>/</span>
        <span>客户服务</span>
        <span>/</span>
        <span className="text-foreground">客服绩效</span>
      </nav>

      <Card>
        <CardContent className="flex items-center justify-between pt-6">
          <div className="flex items-center gap-3">
            <span className="text-sm text-muted-foreground">统计周期</span>
            <Select value={period} onValueChange={setPeriod}>
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {periodOptions.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Button onClick={loadPerformance} disabled={loading}>
            刷新数据
          </Button>
        </CardContent>
      </Card>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
        {statCards.map((card) => (
          <Card key={card.label}>
            <CardContent className="p-4">
              <div className="text-sm text-muted-foreground">{card.label}</div>
              <div className="text-2xl font-bold">{card.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">绩效趋势</CardTitle>
        </CardHeader>
        <CardContent>
          {trendData.length === 0 ? (
            <div className="py-8 text-center text-muted-foreground">暂无数据</div>
          ) : (
            <div ref={trendChartRef} className="h-[350px] w-full"></div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">客服绩效排名</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-hidden rounded-lg border">
            <table className="w-full">
              <thead className="bg-muted/50">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium">排名</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">客服姓名</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">总工单</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">已解决</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">解决率</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">平均响应</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">平均解决时长</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">满意度</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">平均评分</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {agentPerformance.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="px-4 py-8 text-center text-muted-foreground">
                      暂无数据
                    </td>
                  </tr>
                ) : (
                  [...agentPerformance]
                    .sort((a: any, b: any) => (b.totalTickets || 0) - (a.totalTickets || 0))
                    .map((agent: any, index: number) => (
                      <tr key={agent.agentId || agent.id || index} className="hover:bg-muted/50">
                        <td className="px-4 py-3">
                          <Badge variant={index < 3 ? 'default' : 'secondary'}>{index + 1}</Badge>
                        </td>
                        <td className="px-4 py-3 text-sm">{agent.agentName || agent.name}</td>
                        <td className="px-4 py-3 text-sm">{agent.totalTickets || 0}</td>
                        <td className="px-4 py-3 text-sm">{agent.resolvedTickets || 0}</td>
                        <td className="px-4 py-3 text-sm">{Number(agent.resolutionRate || 0).toFixed(1)}%</td>
                        <td className="px-4 py-3 text-sm">{Number(agent.avgResponseTime || 0).toFixed(1)} 分钟</td>
                        <td className="px-4 py-3 text-sm">{Number(agent.avgResolutionTime || 0).toFixed(1)} 小时</td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <div className="h-2 w-20 overflow-hidden rounded-full bg-muted">
                              <div
                                className="h-full bg-green-500"
                                style={{
                                  width: `${Math.min(100, ((agent.satisfactionRate || 0) / maxSatisfaction) * 100)}%`,
                                }}
                              ></div>
                            </div>
                            <span className="text-sm">{Number(agent.satisfactionRate || 0).toFixed(1)}%</span>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-sm">{Number(agent.avgRating || 0).toFixed(2)}</td>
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

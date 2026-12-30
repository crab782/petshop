import { useCallback, useEffect, useRef, useState } from 'react'
import { toast } from 'sonner'
import * as echarts from 'echarts'
import type { EChartsOption } from 'echarts'
import { getMemberStats, getMemberLevels } from '@/api/admin/crm'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import { Badge } from '@/components/ui/Badge'

const formatDate = (date: Date) => date.toISOString().split('T')[0]

export default function MemberStatisticsPage() {
  const [loading, setLoading] = useState(false)
  const [memberStats, setMemberStats] = useState<any>(null)
  const [levels, setLevels] = useState<any[]>([])
  const [startDate, setStartDate] = useState(
    formatDate(new Date(Date.now() - 30 * 24 * 60 * 60 * 1000))
  )
  const [endDate, setEndDate] = useState(formatDate(new Date()))

  const distributionChartRef = useRef<HTMLDivElement | null>(null)
  const overviewChartRef = useRef<HTMLDivElement | null>(null)
  const chartRefs = useRef<echarts.ECharts[]>([])

  const loadAllStats = useCallback(async () => {
    setLoading(true)
    try {
      const [statsRes, levelsRes] = await Promise.all([getMemberStats(), getMemberLevels()])
      setMemberStats(statsRes)
      setLevels(Array.isArray(levelsRes) ? levelsRes : (levelsRes as any)?.data ?? [])
    } catch (error) {
      toast.error('加载统计数据失败')
      console.error('Error loading stats:', error)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadAllStats()
  }, [loadAllStats])

  useEffect(() => {
    chartRefs.current.forEach((c) => c.dispose())
    chartRefs.current = []
    if (distributionChartRef.current && memberStats) {
      const chart = echarts.init(distributionChartRef.current)
      const distribution =
        memberStats.levelDistribution?.map((item: any) => ({
          value: item.count,
          name: item.levelName || item.level,
        })) || []
      const option: EChartsOption = {
        title: { text: '会员等级分布', left: 'center' },
        tooltip: { trigger: 'item', formatter: '{b}: {c} ({d}%)' },
        legend: { orient: 'vertical', left: 'left', top: 'middle' },
        series: [
          {
            type: 'pie',
            radius: '60%',
            data: distribution,
          },
        ],
      }
      chart.setOption(option)
      chartRefs.current.push(chart)
    }
    if (overviewChartRef.current && memberStats) {
      const chart = echarts.init(overviewChartRef.current)
      const option: EChartsOption = {
        title: { text: '会员概览', left: 'center' },
        tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
        grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
        xAxis: {
          type: 'category',
          data: ['总会员', '活跃会员', '不活跃', '冻结会员', '今日新增', '本周新增', '本月新增'],
        },
        yAxis: { type: 'value' },
        series: [
          {
            name: '会员数',
            type: 'bar',
            barWidth: '40%',
            data: [
              memberStats.totalMembers || 0,
              memberStats.activeMembers || 0,
              memberStats.inactiveMembers || 0,
              memberStats.frozenMembers || 0,
              memberStats.todayNewMembers || 0,
              memberStats.weekNewMembers || 0,
              memberStats.monthNewMembers ?? memberStats.newMembersThisMonth ?? 0,
            ],
            itemStyle: { color: '#409EFF' },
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
  }, [memberStats])

  const statCards = [
    { label: '总会员数', value: memberStats?.totalMembers || 0 },
    { label: '活跃会员', value: memberStats?.activeMembers || 0 },
    { label: '不活跃会员', value: memberStats?.inactiveMembers || 0 },
    { label: '冻结会员', value: memberStats?.frozenMembers || 0 },
    { label: '今日新增', value: memberStats?.todayNewMembers || 0 },
    { label: '本周新增', value: memberStats?.weekNewMembers || 0 },
    { label: '本月新增', value: memberStats?.monthNewMembers ?? memberStats?.newMembersThisMonth ?? 0 },
  ]

  return (
    <div className="member-statistics space-y-6">
      <nav className="flex items-center space-x-2 text-sm text-muted-foreground">
        <span>首页</span>
        <span>/</span>
        <span>会员管理</span>
        <span>/</span>
        <span className="text-foreground">会员统计</span>
      </nav>

      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <CardTitle className="text-lg">会员概览</CardTitle>
            <div className="flex items-end gap-2">
              <div className="space-y-1">
                <Label className="text-xs">开始日期</Label>
                <Input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">结束日期</Label>
                <Input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
              </div>
              <Button onClick={loadAllStats} disabled={loading}>
                查询
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4 lg:grid-cols-7">
            {statCards.map((card) => (
              <Card key={card.label}>
                <CardContent className="p-4 text-center">
                  <div className="mb-1 text-2xl font-bold text-primary">{card.value}</div>
                  <div className="text-sm text-muted-foreground">{card.label}</div>
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <Card>
          <CardContent className="pt-6">
            <div ref={distributionChartRef} className="h-[300px] w-full"></div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div ref={overviewChartRef} className="h-[300px] w-full"></div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">详细统计</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <h4 className="mb-3 font-medium">会员等级配置</h4>
            <div className="overflow-hidden rounded-lg border">
              <table className="w-full">
                <thead className="bg-muted/50">
                  <tr>
                    <th className="px-4 py-3 text-left text-sm font-medium">等级</th>
                    <th className="px-4 py-3 text-left text-sm font-medium">名称</th>
                    <th className="px-4 py-3 text-left text-sm font-medium">成长值要求</th>
                    <th className="px-4 py-3 text-left text-sm font-medium">折扣</th>
                    <th className="px-4 py-3 text-left text-sm font-medium">状态</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {levels.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-4 py-8 text-center text-muted-foreground">
                        暂无数据
                      </td>
                    </tr>
                  ) : (
                    levels.map((level) => (
                      <tr key={level.id}>
                        <td className="px-4 py-3 text-sm">Lv.{level.level}</td>
                        <td className="px-4 py-3 text-sm">{level.name}</td>
                        <td className="px-4 py-3 text-sm">{level.minGrowthValue ?? level.minPoints ?? 0}</td>
                        <td className="px-4 py-3 text-sm">{level.discount ?? 100}%</td>
                        <td className="px-4 py-3">
                          <Badge variant={level.status === 'inactive' ? 'secondary' : 'default'}>
                            {level.status === 'inactive' ? '禁用' : '启用'}
                          </Badge>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="rounded-lg border p-4">
              <div className="text-sm text-muted-foreground">总积分</div>
              <div className="text-xl font-semibold">{memberStats?.totalPoints || 0}</div>
            </div>
            <div className="rounded-lg border p-4">
              <div className="text-sm text-muted-foreground">平均积分</div>
              <div className="text-xl font-semibold">{memberStats?.averagePoints || 0}</div>
            </div>
            <div className="rounded-lg border p-4">
              <div className="text-sm text-muted-foreground">统计时间范围</div>
              <div className="text-xl font-semibold">
                {startDate} 至 {endDate}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

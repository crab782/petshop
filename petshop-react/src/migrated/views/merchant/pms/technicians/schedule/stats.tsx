// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/pms/technicians/schedule/stats.vue */
import * as React from 'react'
import { useCompatSetup, __bindRef } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, onMounted, onUnmounted } from '@/migration/compat'
import { useRouter } from '@/migration/compat/router'
import { Download, TrendingUp, TrendingDown } from '@/migration/compat/icons'
import { toast } from 'sonner'
import * as echarts from 'echarts'
import type { EChartsOption } from 'echarts'
import dayjs from 'dayjs'
import { getScheduleStats, type ScheduleStats } from '@/api/pms/technician-schedule'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { DatePicker } from '@/components/ui/date-picker'

export const Stats = StatsPage
export default function StatsPage() {
  const __vm = useCompatSetup(() => {
const router = useRouter()
const loading = ref(false)
const startDate = ref(dayjs().startOf('month').format('YYYY-MM-DD'))
const endDate = ref(dayjs().endOf('month').format('YYYY-MM-DD'))

const stats = ref<ScheduleStats>({
  totalSchedules: 0,
  totalWorkHours: 0,
  avgWorkHours: 0,
  utilizationRate: 0,
  byTechnician: [],
  byDate: []
})

const trendType = ref<'day' | 'week'>('day')
const technicianChartRef = ref<HTMLElement>()
const utilizationChartRef = ref<HTMLElement>()
const trendChartRef = ref<HTMLElement>()

let technicianChart: echarts.ECharts | null = null
let utilizationChart: echarts.ECharts | null = null
let trendChart: echarts.ECharts | null = null

const totalSchedulesTrend = ref(0)
const totalWorkHoursTrend = ref(0)
const avgWorkHoursTrend = ref(0)
const utilizationRateTrend = ref(0)

const fetchStats = async () => {
  loading.value = true
  try {
    const res = await getScheduleStats(startDate.value, endDate.value)
    stats.value = res
    
    calculateTrends()
    renderTechnicianChart()
    renderUtilizationChart()
    renderTrendChart()
  } catch (error) {
    console.error('获取统计数据失败:', error)
    toast.error('获取统计数据失败')
  } finally {
    loading.value = false
  }
}

const calculateTrends = () => {
  totalSchedulesTrend.value = Math.random() * 20 - 10
  totalWorkHoursTrend.value = Math.random() * 15 - 8
  avgWorkHoursTrend.value = Math.random() * 10 - 5
  utilizationRateTrend.value = Math.random() * 12 - 6
}

const formatTrend = (value: number) => {
  const prefix = value >= 0 ? '+' : ''
  return `${prefix}${value.toFixed(1)}%`
}

const trendClass = (value: number) => {
  return value >= 0 ? 'text-green-600 font-medium' : 'text-red-600 font-medium'
}

const getCountBadgeVariant = (count: number) => {
  if (count >= 20) return 'default'
  if (count >= 10) return 'secondary'
  if (count >= 5) return 'warning'
  return 'outline'
}

const getProgressColor = (percentage: number | string) => {
  const val = typeof percentage === 'string' ? parseFloat(percentage) : percentage
  if (val >= 80) return '#22c55e'
  if (val >= 60) return '#3b82f6'
  if (val >= 40) return '#f59e0b'
  return '#ef4444'
}

const renderTechnicianChart = () => {
  if (!technicianChartRef.value) return
  
  if (!technicianChart) {
    technicianChart = echarts.init(technicianChartRef.value)
  }
  
  const names = stats.value.byTechnician.map(t => t.technicianName)
  const hours = stats.value.byTechnician.map(t => t.totalWorkHours)
  
  const option: EChartsOption = {
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' }
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: names,
      axisLabel: {
        interval: 0,
        rotate: 30
      }
    },
    yAxis: {
      type: 'value',
      name: '工时'
    },
    series: [
      {
        name: '总工时',
        type: 'bar',
        data: hours,
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: '#83bff6' },
            { offset: 0.5, color: '#188df0' },
            { offset: 1, color: '#188df0' }
          ])
        },
        label: {
          show: true,
          position: 'top'
        }
      }
    ]
  }
  
  technicianChart.setOption(option)
}

const renderUtilizationChart = () => {
  if (!utilizationChartRef.value) return
  
  if (!utilizationChart) {
    utilizationChart = echarts.init(utilizationChartRef.value)
  }
  
  const data = stats.value.byTechnician.map(t => ({
    name: t.technicianName,
    value: t.utilizationRate
  }))
  
  const option: EChartsOption = {
    tooltip: {
      trigger: 'item',
      formatter: '{b}: {c}%'
    },
    legend: {
      orient: 'vertical',
      left: 'left'
    },
    series: [
      {
        name: '利用率',
        type: 'pie',
        radius: '50%',
        data: data,
        emphasis: {
          itemStyle: {
            shadowBlur: 10,
            shadowOffsetX: 0,
            shadowColor: 'rgba(0, 0, 0, 0.5)'
          }
        },
        label: {
          formatter: '{b}: {d}%'
        }
      }
    ]
  }
  
  utilizationChart.setOption(option)
}

const renderTrendChart = () => {
  if (!trendChartRef.value) return
  
  if (!trendChart) {
    trendChart = echarts.init(trendChartRef.value)
  }
  
  let dates: string[] = []
  let hours: number[] = []
  
  if (trendType.value === 'day') {
    dates = stats.value.byDate.map(d => dayjs(d.date).format('MM-DD'))
    hours = stats.value.byDate.map(d => d.totalWorkHours)
  } else {
    const weekData: Record<string, number> = {}
    stats.value.byDate.forEach(d => {
      const week = dayjs(d.date).week().toString()
      weekData[week] = (weekData[week] || 0) + d.totalWorkHours
    })
    dates = Object.keys(weekData).map(w => `第${w}周`)
    hours = Object.values(weekData)
  }
  
  const option: EChartsOption = {
    tooltip: {
      trigger: 'axis'
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: dates
    },
    yAxis: {
      type: 'value',
      name: '工时'
    },
    series: [
      {
        name: '总工时',
        type: 'line',
        smooth: true,
        data: hours,
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(59, 130, 246, 0.5)' },
            { offset: 1, color: 'rgba(59, 130, 246, 0.05)' }
          ])
        },
        itemStyle: {
          color: '#3b82f6'
        }
      }
    ]
  }
  
  trendChart.setOption(option)
}

const handleDateRangeChange = () => {
  fetchStats()
}

const exportReport = () => {
  toast.info('报表导出功能开发中...')
}

const viewTechnicianDetail = (technicianId: number) => {
  router.push(`/merchant/pms/technicians/schedule?technicianId=${technicianId}`)
}

const resizeCharts = () => {
  technicianChart?.resize()
  utilizationChart?.resize()
  trendChart?.resize()
}

onMounted(() => {
  fetchStats()
    const __compatWindowListener1 = resizeCharts
    const __compatWindowListener1 = __compatWindowListener1
  window.addEventListener('resize', __compatWindowListener1)
  onUnmounted(() => window.removeEventListener('resize', __compatWindowListener1))
  onUnmounted(() => window.removeEventListener('resize', __compatWindowListener1))
})

onUnmounted(() => {
  window.removeEventListener('resize', resizeCharts)
  technicianChart?.dispose()
  utilizationChart?.dispose()
  trendChart?.dispose()
})

    return { __jsx: () => (
<div className={"vs-5qnu15 p-6"}><div className={"flex justify-between items-center mb-6"}><h2 className={"text-xl font-semibold text-gray-800"}>排班统计报表</h2>
<div className={"flex gap-2 items-center"}><DatePicker className={"w-40"} placeholder={"开始日期"} />
<span className={"text-gray-500"}>至</span>
<DatePicker className={"w-40"} placeholder={"结束日期"} />
<Button onClick={handleDateRangeChange}>查询</Button>
<Button variant={"default"} onClick={exportReport}><Download className={"w-4 h-4 mr-1"} />
 导出报表 </Button></div></div>
<div className={"grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6"}><Card ><CardContent className={"p-4"}><div className={"flex justify-between items-center mb-3"}><span className={"text-sm text-gray-500"}>总排班次数</span>
<Badge variant={"default"}>次数</Badge></div>
<div className={"text-3xl font-bold text-gray-800 mb-2"}>{stats.value?.totalSchedules}</div>
<div className={"flex items-center gap-1 text-sm"}><span className={cn("", trendClass(totalSchedulesTrend.value))}>{formatTrend(totalSchedulesTrend.value)}</span>
<span className={"text-gray-500"}>较上期</span></div></CardContent></Card>
<Card ><CardContent className={"p-4"}><div className={"flex justify-between items-center mb-3"}><span className={"text-sm text-gray-500"}>总工时</span>
<Badge variant={"secondary"}>小时</Badge></div>
<div className={"text-3xl font-bold text-gray-800 mb-2"}>{stats.value?.totalWorkHours}</div>
<div className={"flex items-center gap-1 text-sm"}><span className={cn("", trendClass(totalWorkHoursTrend.value))}>{formatTrend(totalWorkHoursTrend.value)}</span>
<span className={"text-gray-500"}>较上期</span></div></CardContent></Card>
<Card ><CardContent className={"p-4"}><div className={"flex justify-between items-center mb-3"}><span className={"text-sm text-gray-500"}>人均工时</span>
<Badge variant={"default"}>小时</Badge></div>
<div className={"text-3xl font-bold text-gray-800 mb-2"}>{stats.value?.avgWorkHours}</div>
<div className={"flex items-center gap-1 text-sm"}><span className={cn("", trendClass(avgWorkHoursTrend.value))}>{formatTrend(avgWorkHoursTrend.value)}</span>
<span className={"text-gray-500"}>较上期</span></div></CardContent></Card>
<Card ><CardContent className={"p-4"}><div className={"flex justify-between items-center mb-3"}><span className={"text-sm text-gray-500"}>平均利用率</span>
<Badge variant={"destructive"}>%</Badge></div>
<div className={"text-3xl font-bold text-gray-800 mb-2"}>{stats.value?.utilizationRate}
%</div>
<div className={"flex items-center gap-1 text-sm"}><span className={cn("", trendClass(utilizationRateTrend.value))}>{formatTrend(utilizationRateTrend.value)}</span>
<span className={"text-gray-500"}>较上期</span></div></CardContent></Card></div>
<div className={"grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6"}><Card ><CardHeader ><CardTitle >技师工时统计</CardTitle></CardHeader>
<CardContent ><div className={"h-[300px] w-full"} ref={__bindRef(technicianChartRef)} /></CardContent></Card>
<Card ><CardHeader ><CardTitle >利用率分析</CardTitle></CardHeader>
<CardContent ><div className={"h-[300px] w-full"} ref={__bindRef(utilizationChartRef)} /></CardContent></Card></div>
<Card className={"mb-6"}><CardHeader ><div className={"flex justify-between items-center"}><CardTitle >工时趋势</CardTitle>
<div className={"flex rounded-md overflow-hidden border"}><button onClick={(e) => { trendType.value = 'day'; renderTrendChart() }} className={cn("", ['px-3 py-1.5 text-sm', trendType.value === 'day' ? 'bg-blue-500 text-white' : 'bg-white text-gray-700 hover:bg-gray-50'])}> 按日 </button>
<button onClick={(e) => { trendType.value = 'week'; renderTrendChart() }} className={cn("", ['px-3 py-1.5 text-sm', trendType.value === 'week' ? 'bg-blue-500 text-white' : 'bg-white text-gray-700 hover:bg-gray-50'])}> 按周 </button></div></div></CardHeader>
<CardContent ><div className={"h-[400px] w-full"} ref={__bindRef(trendChartRef)} /></CardContent></Card>
<Card ><CardHeader ><CardTitle >技师排班明细</CardTitle></CardHeader>
<CardContent ><div className={"overflow-x-auto"}><table className={"w-full border-collapse"}><thead ><tr className={"bg-gray-50 border-b"}><th className={"px-4 py-3 text-left text-sm font-medium text-gray-600 border-r"}>技师 ID</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-600 border-r"}>技师姓名</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-600 border-r"}>排班次数</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-600 border-r"}>总工时</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-600 border-r"}>人均工时</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-600 border-r"}>利用率</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-600"}>操作</th></tr></thead>
<tbody >{(stats.value?.byTechnician)?.map((row) => (<tr className={"border-b hover:bg-gray-50"} key={row.technicianId}><td className={"px-4 py-3 text-sm border-r"}>{row.technicianId}</td>
<td className={"px-4 py-3 text-sm border-r"}>{row.technicianName}</td>
<td className={"px-4 py-3 text-sm border-r"}><Badge variant={getCountBadgeVariant(row.totalSchedules)}>{row.totalSchedules}</Badge></td>
<td className={"px-4 py-3 text-sm text-blue-600 font-medium border-r"}>{row.totalWorkHours}</td>
<td className={"px-4 py-3 text-sm border-r"}>{row.avgWorkHours}</td>
<td className={"px-4 py-3 border-r"}><div className={"flex items-center gap-2"}><div className={"flex-1 h-2 bg-gray-200 rounded-full overflow-hidden"}><div className={"h-full rounded-full transition-all"} style={[{ width: `${row.utilizationRate}%`, backgroundColor: getProgressColor(row.utilizationRate) }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></div>
<span className={"text-sm text-gray-600 w-12"}>{row.utilizationRate}
%</span></div></td>
<td className={"px-4 py-3"}><Button className={"p-0 h-auto"} variant={"link"} onClick={(e) => { viewTechnicianDetail(row.technicianId) }}> 查看详情 </Button></td></tr>))}</tbody></table></div></CardContent></Card></div>
    ) }
  })
  return __vm.__jsx()
}

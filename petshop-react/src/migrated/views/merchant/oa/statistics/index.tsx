// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/oa/statistics/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, onMounted, nextTick } from '@/migration/compat'
import { toast } from 'sonner'
import { Download, FileText, Calendar, Check } from '@/migration/compat/icons'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardContent, CardTitle } from '@/components/ui/card'
import * as echarts from 'echarts'
import {
  getApprovalStats,
  getTaskStats,
  getMeetingStats,
  exportApprovalReport,
  exportTaskReport,
  exportMeetingReport,
  exportComprehensiveReport,
  type ApprovalStats,
  type TaskStats,
  type MeetingStats
} from '@/api/merchant/oa/stats'
import { onUnmounted } from '@/migration/compat'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const approvalStats = ref<ApprovalStats>({
  total: 0,
  pending: 0,
  approved: 0,
  rejected: 0,
  withdrawn: 0,
  avgDuration: 0,
  passRate: 0,
  dailyStats: []
})

const taskStats = ref<TaskStats>({
  total: 0,
  todo: 0,
  inProgress: 0,
  completed: 0,
  overdue: 0,
  completionRate: 0,
  overdueRate: 0,
  dailyStats: []
})

const meetingStats = ref<MeetingStats>({
  total: 0,
  scheduled: 0,
  inProgress: 0,
  completed: 0,
  cancelled: 0,
  totalAttendees: 0,
  avgAttendees: 0,
  checkInRate: 0,
  dailyStats: []
})

const dateRange = ref<[string, string]>([
  new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
  new Date().toISOString().split('T')[0]
])

let approvalChart: echarts.ECharts | null = null
let taskChart: echarts.ECharts | null = null
let meetingChart: echarts.ECharts | null = null
let approvalTrendChart: echarts.ECharts | null = null
let taskTrendChart: echarts.ECharts | null = null
let meetingTrendChart: echarts.ECharts | null = null

const loadStats = async () => {
  try {
    const [approval, task, meeting] = await Promise.all([
      getApprovalStats({
        startDate: dateRange.value[0],
        endDate: dateRange.value[1]
      }),
      getTaskStats({
        startDate: dateRange.value[0],
        endDate: dateRange.value[1]
      }),
      getMeetingStats({
        startDate: dateRange.value[0],
        endDate: dateRange.value[1]
      })
    ])

    approvalStats.value = approval.data || approvalStats.value
    taskStats.value = task.data || taskStats.value
    meetingStats.value = meeting.data || meetingStats.value

    await nextTick()
    initCharts()
  } catch (error) {
    console.error('加载统计数据失败:', error)
    toast.error('加载统计数据失败')
  }
}

const initCharts = () => {
  initApprovalPieChart()
  initTaskBarChart()
  initMeetingLineChart()
  initApprovalTrendChart()
  initTaskTrendChart()
  initMeetingTrendChart()
}

const initApprovalPieChart = () => {
  const chartDom = document.getElementById('approval-pie-chart')
  if (!chartDom) return

  approvalChart = echarts.init(chartDom)

  const option = {
    title: {
      text: '审批状态分布',
      left: 'center',
      textStyle: {
        fontSize: 14,
        fontWeight: '500'
      }
    },
    tooltip: {
      trigger: 'item',
      formatter: '{b}: {c} ({d}%)'
    },
    legend: {
      orient: 'vertical',
      left: 'left',
      top: 'middle'
    },
    series: [
      {
        name: '审批状态',
        type: 'pie',
        radius: '60%',
        data: [
          { value: approvalStats.value.approved, name: '已通过' },
          { value: approvalStats.value.rejected, name: '已拒绝' },
          { value: approvalStats.value.pending, name: '待审批' },
          { value: approvalStats.value.withdrawn, name: '已撤回' }
        ],
        emphasis: {
          itemStyle: {
            shadowBlur: 10,
            shadowOffsetX: 0,
            shadowColor: 'rgba(0, 0, 0, 0.5)'
          }
        },
        label: {
          formatter: '{b}\n{d}%'
        }
      }
    ]
  }

  approvalChart.setOption(option)
}

const initTaskBarChart = () => {
  const chartDom = document.getElementById('task-bar-chart')
  if (!chartDom) return

  taskChart = echarts.init(chartDom)

  const option = {
    title: {
      text: '任务状态分布',
      left: 'center',
      textStyle: {
        fontSize: 14,
        fontWeight: '500'
      }
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      }
    },
    legend: {
      data: ['待办', '进行中', '已完成', '已延期'],
      bottom: 0
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '15%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: ['任务统计']
    },
    yAxis: {
      type: 'value'
    },
    series: [
      {
        name: '待办',
        type: 'bar',
        data: [taskStats.value.todo],
        itemStyle: { color: '#3b82f6' }
      },
      {
        name: '进行中',
        type: 'bar',
        data: [taskStats.value.inProgress],
        itemStyle: { color: '#eab308' }
      },
      {
        name: '已完成',
        type: 'bar',
        data: [taskStats.value.completed],
        itemStyle: { color: '#22c55e' }
      },
      {
        name: '已延期',
        type: 'bar',
        data: [taskStats.value.overdue],
        itemStyle: { color: '#ef4444' }
      }
    ]
  }

  taskChart.setOption(option)
}

const initMeetingLineChart = () => {
  const chartDom = document.getElementById('meeting-line-chart')
  if (!chartDom) return

  meetingChart = echarts.init(chartDom)

  const option = {
    title: {
      text: '会议趋势',
      left: 'center',
      textStyle: {
        fontSize: 14,
        fontWeight: '500'
      }
    },
    tooltip: {
      trigger: 'axis'
    },
    legend: {
      data: ['总会议数', '已完成', '签到率'],
      bottom: 0
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '15%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: ['本周', '上周', '前两周', '前三周', '前四周']
    },
    yAxis: {
      type: 'value',
      axisLabel: {
        formatter: '{value}'
      }
    },
    series: [
      {
        name: '总会议数',
        type: 'line',
        data: [
          meetingStats.value.total,
          meetingStats.value.total * 0.9,
          meetingStats.value.total * 0.8,
          meetingStats.value.total * 0.7,
          meetingStats.value.total * 0.6
        ],
        smooth: true,
        itemStyle: { color: '#3b82f6' }
      },
      {
        name: '已完成',
        type: 'line',
        data: [
          meetingStats.value.completed,
          meetingStats.value.completed * 0.9,
          meetingStats.value.completed * 0.8,
          meetingStats.value.completed * 0.7,
          meetingStats.value.completed * 0.6
        ],
        smooth: true,
        itemStyle: { color: '#22c55e' }
      }
    ]
  }

  meetingChart.setOption(option)
}

const initApprovalTrendChart = () => {
  const chartDom = document.getElementById('approval-trend-chart')
  if (!chartDom) return

  approvalTrendChart = echarts.init(chartDom)

  const dailyData = approvalStats.value.dailyStats || []

  const option = {
    title: {
      text: '审批趋势',
      left: 'center',
      textStyle: {
        fontSize: 14,
        fontWeight: '500'
      }
    },
    tooltip: {
      trigger: 'axis'
    },
    legend: {
      data: ['总审批', '已通过', '已拒绝'],
      bottom: 0
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '15%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: dailyData.map(item => item.date)
    },
    yAxis: {
      type: 'value'
    },
    series: [
      {
        name: '总审批',
        type: 'line',
        data: dailyData.map(item => item.total),
        smooth: true,
        itemStyle: { color: '#3b82f6' }
      },
      {
        name: '已通过',
        type: 'line',
        data: dailyData.map(item => item.approved),
        smooth: true,
        itemStyle: { color: '#22c55e' }
      },
      {
        name: '已拒绝',
        type: 'line',
        data: dailyData.map(item => item.rejected),
        smooth: true,
        itemStyle: { color: '#ef4444' }
      }
    ]
  }

  approvalTrendChart.setOption(option)
}

const initTaskTrendChart = () => {
  const chartDom = document.getElementById('task-trend-chart')
  if (!chartDom) return

  taskTrendChart = echarts.init(chartDom)

  const dailyData = taskStats.value.dailyStats || []

  const option = {
    title: {
      text: '任务趋势',
      left: 'center',
      textStyle: {
        fontSize: 14,
        fontWeight: '500'
      }
    },
    tooltip: {
      trigger: 'axis'
    },
    legend: {
      data: ['总任务', '已完成', '已延期'],
      bottom: 0
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '15%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: dailyData.map(item => item.date)
    },
    yAxis: {
      type: 'value'
    },
    series: [
      {
        name: '总任务',
        type: 'line',
        data: dailyData.map(item => item.total),
        smooth: true,
        itemStyle: { color: '#3b82f6' }
      },
      {
        name: '已完成',
        type: 'line',
        data: dailyData.map(item => item.completed),
        smooth: true,
        itemStyle: { color: '#22c55e' }
      },
      {
        name: '已延期',
        type: 'line',
        data: dailyData.map(item => item.overdue),
        smooth: true,
        itemStyle: { color: '#ef4444' }
      }
    ]
  }

  taskTrendChart.setOption(option)
}

const initMeetingTrendChart = () => {
  const chartDom = document.getElementById('meeting-trend-chart')
  if (!chartDom) return

  meetingTrendChart = echarts.init(chartDom)

  const dailyData = meetingStats.value.dailyStats || []

  const option = {
    title: {
      text: '会议趋势',
      left: 'center',
      textStyle: {
        fontSize: 14,
        fontWeight: '500'
      }
    },
    tooltip: {
      trigger: 'axis'
    },
    legend: {
      data: ['总会议', '已完成', '签到率'],
      bottom: 0
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '15%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: dailyData.map(item => item.date)
    },
    yAxis: {
      type: 'value'
    },
    series: [
      {
        name: '总会议',
        type: 'line',
        data: dailyData.map(item => item.total),
        smooth: true,
        itemStyle: { color: '#3b82f6' }
      },
      {
        name: '已完成',
        type: 'line',
        data: dailyData.map(item => item.completed),
        smooth: true,
        itemStyle: { color: '#22c55e' }
      }
    ]
  }

  meetingTrendChart.setOption(option)
}

const handleResize = () => {
  approvalChart?.resize()
  taskChart?.resize()
  meetingChart?.resize()
  approvalTrendChart?.resize()
  taskTrendChart?.resize()
  meetingTrendChart?.resize()
}

const handleExport = async (type: 'approval' | 'task' | 'meeting' | 'comprehensive') => {
  try {
    if (!confirm('确定要导出报表吗？')) return

    let blob: Blob | null = null
    let filename = ''

    if (type === 'approval') {
      const result = await exportApprovalReport({
        startDate: dateRange.value[0],
        endDate: dateRange.value[1]
      })
      blob = result.data as Blob
      filename = `审批报表_${dateRange.value[0]}_${dateRange.value[1]}.xlsx`
    } else if (type === 'task') {
      const result = await exportTaskReport({
        startDate: dateRange.value[0],
        endDate: dateRange.value[1]
      })
      blob = result.data as Blob
      filename = `任务报表_${dateRange.value[0]}_${dateRange.value[1]}.xlsx`
    } else if (type === 'meeting') {
      const result = await exportMeetingReport({
        startDate: dateRange.value[0],
        endDate: dateRange.value[1]
      })
      blob = result.data as Blob
      filename = `会议报表_${dateRange.value[0]}_${dateRange.value[1]}.xlsx`
    } else {
      const result = await exportComprehensiveReport({
        startDate: dateRange.value[0],
        endDate: dateRange.value[1]
      })
      blob = result.data as Blob
      filename = `综合报表_${dateRange.value[0]}_${dateRange.value[1]}.xlsx`
    }

    if (blob) {
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = filename
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(url)
      toast.success('导出成功')
    }
  } catch (error) {
    console.error('导出失败:', error)
    toast.error('导出失败')
  }
}

onMounted(() => {
  loadStats()
    const __compatWindowListener1 = handleResize
  window.addEventListener('resize', __compatWindowListener1)
  onUnmounted(() => window.removeEventListener('resize', __compatWindowListener1))
})


onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
  approvalChart?.dispose()
  taskChart?.dispose()
  meetingChart?.dispose()
  approvalTrendChart?.dispose()
  taskTrendChart?.dispose()
  meetingTrendChart?.dispose()
})

    return { __jsx: () => (
<div className={"vs-17l5yc oa-statistics max-w-7xl mx-auto"}><div className={"mb-6"}><h2 className={"text-2xl font-semibold text-foreground mb-2"}>OA 统计报表</h2>
<p className={"text-sm text-muted-foreground"}>数据驱动决策，提升办公效率</p></div>
<Card className={"mb-6"}><CardContent className={"pt-6"}><div className={"flex flex-wrap items-center gap-4"}><div className={"flex items-center gap-2"}><label className={"text-sm font-medium"}>日期范围</label>
<input className={"h-10 rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"} type={"date"} onChange={loadStats} />
<span className={"text-muted-foreground"}>至</span>
<input className={"h-10 rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"} type={"date"} onChange={loadStats} /></div>
<Button className={"flex items-center gap-2"} onClick={loadStats}><Check className={"w-4 h-4"} />
 查询 </Button></div></CardContent></Card>
<div className={"grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-6"}><Card className={"rounded-xl"}><CardContent className={"p-5 flex items-center gap-4"}><div className={"w-14 h-14 rounded-xl bg-blue-500 flex items-center justify-center flex-shrink-0"}><Check className={"w-8 h-8 text-white"} /></div>
<div className={"flex-1"}><div className={"text-2xl font-bold"}>{approvalStats.value?.total}</div>
<div className={"text-sm text-muted-foreground"}>审批总数</div>
<div className={"text-xs text-foreground/70"}>通过率：
{approvalStats.value?.passRate.toFixed(1)}
%</div></div></CardContent></Card>
<Card className={"rounded-xl"}><CardContent className={"p-5 flex items-center gap-4"}><div className={"w-14 h-14 rounded-xl bg-green-500 flex items-center justify-center flex-shrink-0"}><FileText className={"w-8 h-8 text-white"} /></div>
<div className={"flex-1"}><div className={"text-2xl font-bold"}>{taskStats.value?.total}</div>
<div className={"text-sm text-muted-foreground"}>任务总数</div>
<div className={"text-xs text-foreground/70"}>完成率：
{taskStats.value?.completionRate.toFixed(1)}
%</div></div></CardContent></Card>
<Card className={"rounded-xl"}><CardContent className={"p-5 flex items-center gap-4"}><div className={"w-14 h-14 rounded-xl bg-yellow-500 flex items-center justify-center flex-shrink-0"}><Calendar className={"w-8 h-8 text-white"} /></div>
<div className={"flex-1"}><div className={"text-2xl font-bold"}>{meetingStats.value?.total}</div>
<div className={"text-sm text-muted-foreground"}>会议总数</div>
<div className={"text-xs text-foreground/70"}>签到率：
{meetingStats.value?.checkInRate.toFixed(1)}
%</div></div></CardContent></Card>
<Card className={"rounded-xl"}><CardContent className={"p-5 flex items-center gap-4"}><div className={"w-14 h-14 rounded-xl bg-red-500 flex items-center justify-center flex-shrink-0"}><Download className={"w-8 h-8 text-white"} /></div>
<div className={"flex-1"}><div className={"text-2xl font-bold"}>4</div>
<div className={"text-sm text-muted-foreground"}>报表类型</div>
<div className={"text-xs text-foreground/70"}>支持 Excel/CSV</div></div></CardContent></Card></div>
<div className={"grid gap-4 md:grid-cols-3 mb-6"}><Card className={"h-[400px]"}><CardHeader className={"pb-2"}><div className={"flex justify-between items-center"}><CardTitle className={"text-base font-medium"}>审批统计</CardTitle>
<Button className={"flex items-center gap-2"} size={"sm"} onClick={(e) => { handleExport('approval') }}><Download className={"w-3 h-3"} />
 导出 </Button></div></CardHeader>
<CardContent ><div className={"w-full h-[260px]"} id={"approval-pie-chart"} />
<div className={"mt-4 grid grid-cols-2 gap-2 text-sm"}><div className={"rounded-lg border p-2"}><span className={"text-muted-foreground"}>平均时长</span>
<div className={"font-medium"}>{approvalStats.value?.avgDuration.toFixed(1)}
 小时</div></div>
<div className={"rounded-lg border p-2"}><span className={"text-muted-foreground"}>通过率</span>
<div className={"font-medium"}>{approvalStats.value?.passRate.toFixed(1)}
%</div></div></div></CardContent></Card>
<Card className={"h-[400px]"}><CardHeader className={"pb-2"}><div className={"flex justify-between items-center"}><CardTitle className={"text-base font-medium"}>任务统计</CardTitle>
<Button className={"flex items-center gap-2"} size={"sm"} onClick={(e) => { handleExport('task') }}><Download className={"w-3 h-3"} />
 导出 </Button></div></CardHeader>
<CardContent ><div className={"w-full h-[260px]"} id={"task-bar-chart"} />
<div className={"mt-4 grid grid-cols-2 gap-2 text-sm"}><div className={"rounded-lg border p-2"}><span className={"text-muted-foreground"}>完成率</span>
<div className={"font-medium"}>{taskStats.value?.completionRate.toFixed(1)}
%</div></div>
<div className={"rounded-lg border p-2"}><span className={"text-muted-foreground"}>延期率</span>
<div className={"font-medium"}>{taskStats.value?.overdueRate.toFixed(1)}
%</div></div></div></CardContent></Card>
<Card className={"h-[400px]"}><CardHeader className={"pb-2"}><div className={"flex justify-between items-center"}><CardTitle className={"text-base font-medium"}>会议统计</CardTitle>
<Button className={"flex items-center gap-2"} size={"sm"} onClick={(e) => { handleExport('meeting') }}><Download className={"w-3 h-3"} />
 导出 </Button></div></CardHeader>
<CardContent ><div className={"w-full h-[260px]"} id={"meeting-line-chart"} />
<div className={"mt-4 grid grid-cols-2 gap-2 text-sm"}><div className={"rounded-lg border p-2"}><span className={"text-muted-foreground"}>场均人数</span>
<div className={"font-medium"}>{meetingStats.value?.avgAttendees.toFixed(1)}</div></div>
<div className={"rounded-lg border p-2"}><span className={"text-muted-foreground"}>签到率</span>
<div className={"font-medium"}>{meetingStats.value?.checkInRate.toFixed(1)}
%</div></div></div></CardContent></Card></div>
<div className={"grid gap-4 md:grid-cols-2 mb-6"}><Card className={"h-[400px]"}><CardHeader className={"pb-2"}><CardTitle className={"text-base font-medium"}>审批趋势</CardTitle></CardHeader>
<CardContent ><div className={"w-full h-[320px]"} id={"approval-trend-chart"} /></CardContent></Card>
<Card className={"h-[400px]"}><CardHeader className={"pb-2"}><CardTitle className={"text-base font-medium"}>任务趋势</CardTitle></CardHeader>
<CardContent ><div className={"w-full h-[320px]"} id={"task-trend-chart"} /></CardContent></Card></div>
<Card className={"mb-6"}><CardHeader className={"pb-2"}><div className={"flex justify-between items-center"}><CardTitle className={"text-base font-medium"}>会议趋势</CardTitle>
<Button className={"flex items-center gap-2"} size={"sm"} onClick={(e) => { handleExport('comprehensive') }}><Download className={"w-3 h-3"} />
 导出综合报表 </Button></div></CardHeader>
<CardContent ><div className={"w-full h-[320px]"} id={"meeting-trend-chart"} /></CardContent></Card></div>
    ) }
  })
  return __vm.__jsx()
}

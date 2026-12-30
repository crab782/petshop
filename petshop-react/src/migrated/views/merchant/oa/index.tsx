// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/oa/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, onMounted, nextTick, onUnmounted } from '@/migration/compat'
import { useRouter } from '@/migration/compat/router'
import {
  FileText,
  Calendar,
  CalendarDays,
  Check,
  FolderOpen,
  Plus,
  TrendingUp,
  List,
  PieChart
} from '@/migration/compat/icons'
import { getDashboardStats } from '@/api/merchant/oa/stats'
import { toast } from 'sonner'
import * as echarts from 'echarts'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardContent, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { DynamicComponent } from '@/migration/compat/jsx'



export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const router = useRouter()

const stats = ref({
  pendingApprovals: 0,
  pendingTasks: 0,
  expiringTasks: 0,
  totalDocuments: 0,
  approvalStats: {
    total: 0,
    approved: 0,
    rejected: 0,
    avgDuration: 0
  },
  taskStats: {
    total: 0,
    completed: 0,
    overdue: 0,
    completionRate: 0
  },
  meetingStats: {
    total: 0,
    attended: 0,
    attendanceRate: 0
  }
})

let approvalChart: echarts.ECharts | null = null
let taskChart: echarts.ECharts | null = null
let meetingChart: echarts.ECharts | null = null

const quickActions = [
  {
    title: '创建审批',
    icon: Check,
    color: 'bg-blue-500',
    path: '/merchant/oa/approvals'
  },
  {
    title: '创建任务',
    icon: FileText,
    color: 'bg-green-500',
    path: '/merchant/oa/tasks'
  },
  {
    title: '安排会议',
    icon: CalendarDays,
    color: 'bg-amber-500',
    path: '/merchant/oa/meetings'
  },
  {
    title: '上传资料',
    icon: FolderOpen,
    color: 'bg-red-500',
    path: '/merchant/oa/materials'
  }
]

const loadStats = async () => {
  try {
    const result = await getDashboardStats()
    stats.value = {
      pendingApprovals: result.data?.pendingApprovals || 0,
      pendingTasks: result.data?.pendingTasks || 0,
      expiringTasks: result.data?.expiringTasks || 0,
      totalDocuments: result.data?.totalDocuments || 0,
      approvalStats: result.data?.approvalStats || { total: 0, approved: 0, rejected: 0, avgDuration: 0 },
      taskStats: result.data?.taskStats || { total: 0, completed: 0, overdue: 0, completionRate: 0 },
      meetingStats: result.data?.meetingStats || { total: 0, attended: 0, attendanceRate: 0 }
    }

    await nextTick()
    initCharts()
  } catch (error) {
    console.error('加载统计数据失败:', error)
    toast.error('加载统计数据失败')
  }
}

const initCharts = () => {
  initApprovalChart()
  initTaskChart()
  initMeetingChart()
}

const initApprovalChart = () => {
  const chartDom = document.getElementById('approval-chart')
  if (!chartDom) return

  approvalChart = echarts.init(chartDom)

  const option = {
    title: {
      text: '审批统计',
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
          { value: stats.value.approvalStats.approved, name: '已通过' },
          { value: stats.value.approvalStats.rejected, name: '已拒绝' },
          { value: stats.value.pendingApprovals, name: '待审批' }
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

const initTaskChart = () => {
  const chartDom = document.getElementById('task-chart')
  if (!chartDom) return

  taskChart = echarts.init(chartDom)

  const option = {
    title: {
      text: '任务统计',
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
      data: ['已完成', '待办', '已延期'],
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
        name: '已完成',
        type: 'bar',
        data: [stats.value.taskStats.completed],
        itemStyle: { color: '#22c55e' }
      },
      {
        name: '待办',
        type: 'bar',
        data: [stats.value.pendingTasks],
        itemStyle: { color: '#3b82f6' }
      },
      {
        name: '已延期',
        type: 'bar',
        data: [stats.value.taskStats.overdue],
        itemStyle: { color: '#ef4444' }
      }
    ]
  }

  taskChart.setOption(option)
}

const initMeetingChart = () => {
  const chartDom = document.getElementById('meeting-chart')
  if (!chartDom) return

  meetingChart = echarts.init(chartDom)

  const option = {
    title: {
      text: '会议统计',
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
      data: ['参会率'],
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
      data: ['本周', '上周', '前两周']
    },
    yAxis: {
      type: 'value',
      axisLabel: {
        formatter: '{value}%'
      }
    },
    series: [
      {
        name: '参会率',
        type: 'line',
        data: [
          stats.value.meetingStats.attendanceRate,
          stats.value.meetingStats.attendanceRate - 5,
          stats.value.meetingStats.attendanceRate - 10
        ],
        smooth: true,
        itemStyle: { color: '#f59e0b' },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(245, 158, 11, 0.5)' },
            { offset: 1, color: 'rgba(245, 158, 11, 0.1)' }
          ])
        }
      }
    ]
  }

  meetingChart.setOption(option)
}

const handleResize = () => {
  approvalChart?.resize()
  taskChart?.resize()
  meetingChart?.resize()
}

onMounted(() => {
  loadStats()
    const __compatWindowListener1 = handleResize
    const __compatWindowListener1 = __compatWindowListener1
  window.addEventListener('resize', __compatWindowListener1)
  onUnmounted(() => window.removeEventListener('resize', __compatWindowListener1))
  onUnmounted(() => window.removeEventListener('resize', __compatWindowListener1))
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
  approvalChart?.dispose()
  taskChart?.dispose()
  meetingChart?.dispose()
})

    return { __jsx: () => (
<div className={"vs-bls0dw p-6 max-w-[1400px] mx-auto"}><div className={"mb-6"}><h2 className={"text-2xl font-bold mb-2"}>OA 办公系统</h2>
<p className={"text-sm text-muted-foreground"}>高效办公，从这里开始</p></div>
<div className={"grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6"}><Card className={"shadow-sm"}><CardContent className={"p-5"}><div className={"flex items-center gap-4"}><div className={"w-[60px] h-[60px] rounded-xl bg-blue-500 flex items-center justify-center flex-shrink-0"}><Check className={"w-8 h-8 text-white"} /></div>
<div className={"flex-1"}><div className={"text-2xl font-bold"}>{stats.value?.pendingApprovals}</div>
<div className={"text-sm text-muted-foreground"}>待审批</div></div></div></CardContent></Card>
<Card className={"shadow-sm"}><CardContent className={"p-5"}><div className={"flex items-center gap-4"}><div className={"w-[60px] h-[60px] rounded-xl bg-green-500 flex items-center justify-center flex-shrink-0"}><FileText className={"w-8 h-8 text-white"} /></div>
<div className={"flex-1"}><div className={"text-2xl font-bold"}>{stats.value?.pendingTasks}</div>
<div className={"text-sm text-muted-foreground"}>待办任务</div></div></div></CardContent></Card>
<Card className={"shadow-sm"}><CardContent className={"p-5"}><div className={"flex items-center gap-4"}><div className={"w-[60px] h-[60px] rounded-xl bg-amber-500 flex items-center justify-center flex-shrink-0"}><Calendar className={"w-8 h-8 text-white"} /></div>
<div className={"flex-1"}><div className={"text-2xl font-bold"}>{stats.value?.expiringTasks}</div>
<div className={"text-sm text-muted-foreground"}>即将到期</div></div></div></CardContent></Card>
<Card className={"shadow-sm"}><CardContent className={"p-5"}><div className={"flex items-center gap-4"}><div className={"w-[60px] h-[60px] rounded-xl bg-red-500 flex items-center justify-center flex-shrink-0"}><FolderOpen className={"w-8 h-8 text-white"} /></div>
<div className={"flex-1"}><div className={"text-2xl font-bold"}>{stats.value?.totalDocuments}</div>
<div className={"text-sm text-muted-foreground"}>文档总数</div></div></div></CardContent></Card></div>
<div className={"grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6"}><Card className={"shadow-sm h-[320px]"}><CardContent className={"p-4"}><div className={"w-full h-[280px]"} id={"approval-chart"} /></CardContent></Card>
<Card className={"shadow-sm h-[320px]"}><CardContent className={"p-4"}><div className={"w-full h-[280px]"} id={"task-chart"} /></CardContent></Card>
<Card className={"shadow-sm h-[320px]"}><CardContent className={"p-4"}><div className={"w-full h-[280px]"} id={"meeting-chart"} /></CardContent></Card></div>
<div className={"grid grid-cols-1 md:grid-cols-2 gap-4 mb-6"}><Card className={"shadow-sm"}><CardHeader className={"pb-3"}><CardTitle className={"text-base flex items-center gap-2"}><TrendingUp className={"w-5 h-5"} />
 审批详情 </CardTitle></CardHeader>
<CardContent ><div className={"grid grid-cols-2 gap-4"}><div className={"flex items-center gap-2"}><span className={"text-sm text-muted-foreground w-24"}>审批总数</span>
<span className={"text-sm font-medium"}>{stats.value?.approvalStats.total}</span></div>
<div className={"flex items-center gap-2"}><span className={"text-sm text-muted-foreground w-24"}>已通过</span>
<Badge variant={"outline"}>{stats.value?.approvalStats.approved}</Badge></div>
<div className={"flex items-center gap-2"}><span className={"text-sm text-muted-foreground w-24"}>已拒绝</span>
<Badge variant={"destructive"}>{stats.value?.approvalStats.rejected}</Badge></div>
<div className={"flex items-center gap-2"}><span className={"text-sm text-muted-foreground w-24"}>平均时长</span>
<span className={"text-sm"}>{stats.value?.approvalStats.avgDuration.toFixed(1)}
 小时</span></div></div></CardContent></Card>
<Card className={"shadow-sm"}><CardHeader className={"pb-3"}><CardTitle className={"text-base flex items-center gap-2"}><List className={"w-5 h-5"} />
 任务详情 </CardTitle></CardHeader>
<CardContent ><div className={"grid grid-cols-2 gap-4"}><div className={"flex items-center gap-2"}><span className={"text-sm text-muted-foreground w-24"}>任务总数</span>
<span className={"text-sm font-medium"}>{stats.value?.taskStats.total}</span></div>
<div className={"flex items-center gap-2"}><span className={"text-sm text-muted-foreground w-24"}>完成率</span>
<Progress className={"w-full"} modelValue={stats.value?.taskStats.completionRate} /></div>
<div className={"flex items-center gap-2"}><span className={"text-sm text-muted-foreground w-24"}>已完成</span>
<Badge variant={"outline"}>{stats.value?.taskStats.completed}</Badge></div>
<div className={"flex items-center gap-2"}><span className={"text-sm text-muted-foreground w-24"}>已延期</span>
<Badge variant={"destructive"}>{stats.value?.taskStats.overdue}</Badge></div></div></CardContent></Card></div>
<Card className={"shadow-sm"}><CardHeader className={"pb-3"}><CardTitle className={"text-base"}>快捷操作</CardTitle></CardHeader>
<CardContent ><div className={"grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"}>{(quickActions)?.map((action) => (<div className={"flex items-center gap-3 p-4 rounded-lg border cursor-pointer transition-all hover:bg-muted hover:-translate-y-0.5 hover:shadow-md"} key={action.title} onClick={(e) => { router.push(action.path) }}><div className={cn("", ['w-12 h-12 rounded-lg flex items-center justify-center text-white flex-shrink-0', action.color])}><DynamicComponent className={"w-7 h-7"} is={action.icon} /></div>
<div className={"flex-1 text-sm font-medium"}>{action.title}</div>
<Button variant={"link"} size={"sm"} onClick={(e) => { e.stopPropagation(); router.push(action.path) }}><Plus className={"w-4 h-4"} /></Button></div>))}</div></CardContent></Card></div>
    ) }
  })
  return __vm.__jsx()
}

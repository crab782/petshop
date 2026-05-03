<script setup lang="ts">
import { ref, onMounted, nextTick, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import {
  Document,
  Calendar,
  MeetingRoom,
  Check,
  FolderOpened,
  Plus,
  TrendCharts,
  List,
  PieChart
} from 'lucide-vue-next'
import { getDashboardStats } from '@/api/merchant/oa/stats'
import { toast } from 'sonner'
import * as echarts from 'echarts'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardContent, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'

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
    icon: Document,
    color: 'bg-green-500',
    path: '/merchant/oa/tasks'
  },
  {
    title: '安排会议',
    icon: MeetingRoom,
    color: 'bg-amber-500',
    path: '/merchant/oa/meetings'
  },
  {
    title: '上传资料',
    icon: FolderOpened,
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
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
  approvalChart?.dispose()
  taskChart?.dispose()
  meetingChart?.dispose()
})
</script>

<template>
  <div class="p-6 max-w-[1400px] mx-auto">
    <div class="mb-6">
      <h2 class="text-2xl font-bold mb-2">OA 办公系统</h2>
      <p class="text-sm text-muted-foreground">高效办公，从这里开始</p>
    </div>

    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      <Card class="shadow-sm">
        <CardContent class="p-5">
          <div class="flex items-center gap-4">
            <div class="w-[60px] h-[60px] rounded-xl bg-blue-500 flex items-center justify-center flex-shrink-0">
              <Check class="w-8 h-8 text-white" />
            </div>
            <div class="flex-1">
              <div class="text-2xl font-bold">{{ stats.pendingApprovals }}</div>
              <div class="text-sm text-muted-foreground">待审批</div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card class="shadow-sm">
        <CardContent class="p-5">
          <div class="flex items-center gap-4">
            <div class="w-[60px] h-[60px] rounded-xl bg-green-500 flex items-center justify-center flex-shrink-0">
              <Document class="w-8 h-8 text-white" />
            </div>
            <div class="flex-1">
              <div class="text-2xl font-bold">{{ stats.pendingTasks }}</div>
              <div class="text-sm text-muted-foreground">待办任务</div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card class="shadow-sm">
        <CardContent class="p-5">
          <div class="flex items-center gap-4">
            <div class="w-[60px] h-[60px] rounded-xl bg-amber-500 flex items-center justify-center flex-shrink-0">
              <Calendar class="w-8 h-8 text-white" />
            </div>
            <div class="flex-1">
              <div class="text-2xl font-bold">{{ stats.expiringTasks }}</div>
              <div class="text-sm text-muted-foreground">即将到期</div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card class="shadow-sm">
        <CardContent class="p-5">
          <div class="flex items-center gap-4">
            <div class="w-[60px] h-[60px] rounded-xl bg-red-500 flex items-center justify-center flex-shrink-0">
              <FolderOpened class="w-8 h-8 text-white" />
            </div>
            <div class="flex-1">
              <div class="text-2xl font-bold">{{ stats.totalDocuments }}</div>
              <div class="text-sm text-muted-foreground">文档总数</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
      <Card class="shadow-sm h-[320px]">
        <CardContent class="p-4">
          <div id="approval-chart" class="w-full h-[280px]"></div>
        </CardContent>
      </Card>
      <Card class="shadow-sm h-[320px]">
        <CardContent class="p-4">
          <div id="task-chart" class="w-full h-[280px]"></div>
        </CardContent>
      </Card>
      <Card class="shadow-sm h-[320px]">
        <CardContent class="p-4">
          <div id="meeting-chart" class="w-full h-[280px]"></div>
        </CardContent>
      </Card>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
      <Card class="shadow-sm">
        <CardHeader class="pb-3">
          <CardTitle class="text-base flex items-center gap-2">
            <TrendCharts class="w-5 h-5" />
            审批详情
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div class="grid grid-cols-2 gap-4">
            <div class="flex items-center gap-2">
              <span class="text-sm text-muted-foreground w-24">审批总数</span>
              <span class="text-sm font-medium">{{ stats.approvalStats.total }}</span>
            </div>
            <div class="flex items-center gap-2">
              <span class="text-sm text-muted-foreground w-24">已通过</span>
              <Badge variant="outline">{{ stats.approvalStats.approved }}</Badge>
            </div>
            <div class="flex items-center gap-2">
              <span class="text-sm text-muted-foreground w-24">已拒绝</span>
              <Badge variant="destructive">{{ stats.approvalStats.rejected }}</Badge>
            </div>
            <div class="flex items-center gap-2">
              <span class="text-sm text-muted-foreground w-24">平均时长</span>
              <span class="text-sm">{{ stats.approvalStats.avgDuration.toFixed(1) }} 小时</span>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card class="shadow-sm">
        <CardHeader class="pb-3">
          <CardTitle class="text-base flex items-center gap-2">
            <List class="w-5 h-5" />
            任务详情
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div class="grid grid-cols-2 gap-4">
            <div class="flex items-center gap-2">
              <span class="text-sm text-muted-foreground w-24">任务总数</span>
              <span class="text-sm font-medium">{{ stats.taskStats.total }}</span>
            </div>
            <div class="flex items-center gap-2">
              <span class="text-sm text-muted-foreground w-24">完成率</span>
              <Progress :model-value="stats.taskStats.completionRate" class="w-full" />
            </div>
            <div class="flex items-center gap-2">
              <span class="text-sm text-muted-foreground w-24">已完成</span>
              <Badge variant="outline">{{ stats.taskStats.completed }}</Badge>
            </div>
            <div class="flex items-center gap-2">
              <span class="text-sm text-muted-foreground w-24">已延期</span>
              <Badge variant="destructive">{{ stats.taskStats.overdue }}</Badge>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>

    <Card class="shadow-sm">
      <CardHeader class="pb-3">
        <CardTitle class="text-base">快捷操作</CardTitle>
      </CardHeader>
      <CardContent>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div
            v-for="action in quickActions"
            :key="action.title"
            class="flex items-center gap-3 p-4 rounded-lg border cursor-pointer transition-all hover:bg-muted hover:-translate-y-0.5 hover:shadow-md"
            @click="router.push(action.path)"
          >
            <div :class="['w-12 h-12 rounded-lg flex items-center justify-center text-white flex-shrink-0', action.color]">
              <component :is="action.icon" class="w-7 h-7" />
            </div>
            <div class="flex-1 text-sm font-medium">{{ action.title }}</div>
            <Button variant="link" size="sm" @click.stop="router.push(action.path)">
              <Plus class="w-4 h-4" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  </div>
</template>

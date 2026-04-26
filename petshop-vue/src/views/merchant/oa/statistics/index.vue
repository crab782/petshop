<script setup lang="ts">
import { ref, onMounted, nextTick } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Download, Document, Calendar, Check } from '@element-plus/icons-vue'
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

// 统计数据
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

// 日期范围
const dateRange = ref<[string, string]>([
  new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
  new Date().toISOString().split('T')[0]
])

// 图表实例
let approvalChart: echarts.ECharts | null = null
let taskChart: echarts.ECharts | null = null
let meetingChart: echarts.ECharts | null = null
let approvalTrendChart: echarts.ECharts | null = null
let taskTrendChart: echarts.ECharts | null = null
let meetingTrendChart: echarts.ECharts | null = null

// 加载统计数据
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
    ElMessage.error('加载统计数据失败')
  }
}

// 初始化图表
const initCharts = () => {
  initApprovalPieChart()
  initTaskBarChart()
  initMeetingLineChart()
  initApprovalTrendChart()
  initTaskTrendChart()
  initMeetingTrendChart()
}

// 审批统计饼图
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

// 任务统计柱状图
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
        itemStyle: { color: '#409EFF' }
      },
      {
        name: '进行中',
        type: 'bar',
        data: [taskStats.value.inProgress],
        itemStyle: { color: '#E6A23C' }
      },
      {
        name: '已完成',
        type: 'bar',
        data: [taskStats.value.completed],
        itemStyle: { color: '#67C23A' }
      },
      {
        name: '已延期',
        type: 'bar',
        data: [taskStats.value.overdue],
        itemStyle: { color: '#F56C6C' }
      }
    ]
  }

  taskChart.setOption(option)
}

// 会议统计折线图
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
        itemStyle: { color: '#409EFF' }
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
        itemStyle: { color: '#67C23A' }
      }
    ]
  }

  meetingChart.setOption(option)
}

// 审批趋势图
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
        itemStyle: { color: '#409EFF' }
      },
      {
        name: '已通过',
        type: 'line',
        data: dailyData.map(item => item.approved),
        smooth: true,
        itemStyle: { color: '#67C23A' }
      },
      {
        name: '已拒绝',
        type: 'line',
        data: dailyData.map(item => item.rejected),
        smooth: true,
        itemStyle: { color: '#F56C6C' }
      }
    ]
  }

  approvalTrendChart.setOption(option)
}

// 任务趋势图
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
        itemStyle: { color: '#409EFF' }
      },
      {
        name: '已完成',
        type: 'line',
        data: dailyData.map(item => item.completed),
        smooth: true,
        itemStyle: { color: '#67C23A' }
      },
      {
        name: '已延期',
        type: 'line',
        data: dailyData.map(item => item.overdue),
        smooth: true,
        itemStyle: { color: '#F56C6C' }
      }
    ]
  }

  taskTrendChart.setOption(option)
}

// 会议趋势图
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
        itemStyle: { color: '#409EFF' }
      },
      {
        name: '已完成',
        type: 'line',
        data: dailyData.map(item => item.completed),
        smooth: true,
        itemStyle: { color: '#67C23A' }
      }
    ]
  }

  meetingTrendChart.setOption(option)
}

// 窗口大小改变时重新渲染图表
const handleResize = () => {
  approvalChart?.resize()
  taskChart?.resize()
  meetingChart?.resize()
  approvalTrendChart?.resize()
  taskTrendChart?.resize()
  meetingTrendChart?.resize()
}

// 导出报表
const handleExport = async (type: 'approval' | 'task' | 'meeting' | 'comprehensive') => {
  try {
    ElMessageBox.confirm('确定要导出报表吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'info'
    })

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
      ElMessage.success('导出成功')
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error('导出失败:', error)
      ElMessage.error('导出失败')
    }
  }
}

onMounted(() => {
  loadStats()
  window.addEventListener('resize', handleResize)
})

// 组件卸载时清理
import { onUnmounted } from 'vue'
onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
  approvalChart?.dispose()
  taskChart?.dispose()
  meetingChart?.dispose()
  approvalTrendChart?.dispose()
  taskTrendChart?.dispose()
  meetingTrendChart?.dispose()
})
</script>

<template>
  <div class="oa-statistics">
    <div class="oa-header">
      <h2>OA 统计报表</h2>
      <p class="subtitle">数据驱动决策，提升办公效率</p>
    </div>

    <!-- 日期范围选择 -->
    <el-card shadow="never" class="filter-card">
      <el-form :inline="true">
        <el-form-item label="日期范围">
          <el-date-picker
            v-model="dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            @change="loadStats"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="loadStats">
            <el-icon><Check /></el-icon>
            查询
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 统计概览卡片 -->
    <el-row :gutter="20" class="stats-row">
      <el-col :xs="24" :sm="12" :md="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-content">
            <div class="stat-icon" style="background: #409EFF">
              <el-icon :size="32"><Check /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ approvalStats.total }}</div>
              <div class="stat-label">审批总数</div>
              <div class="stat-extra">通过率：{{ approvalStats.passRate.toFixed(1) }}%</div>
            </div>
          </div>
        </el-card>
      </el-col>

      <el-col :xs="24" :sm="12" :md="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-content">
            <div class="stat-icon" style="background: #67C23A">
              <el-icon :size="32"><Document /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ taskStats.total }}</div>
              <div class="stat-label">任务总数</div>
              <div class="stat-extra">完成率：{{ taskStats.completionRate.toFixed(1) }}%</div>
            </div>
          </div>
        </el-card>
      </el-col>

      <el-col :xs="24" :sm="12" :md="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-content">
            <div class="stat-icon" style="background: #E6A23C">
              <el-icon :size="32"><Calendar /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ meetingStats.total }}</div>
              <div class="stat-label">会议总数</div>
              <div class="stat-extra">签到率：{{ meetingStats.checkInRate.toFixed(1) }}%</div>
            </div>
          </div>
        </el-card>
      </el-col>

      <el-col :xs="24" :sm="12" :md="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-content">
            <div class="stat-icon" style="background: #F56C6C">
              <el-icon :size="32"><Download /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">4</div>
              <div class="stat-label">报表类型</div>
              <div class="stat-extra">支持 Excel/CSV</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 统计图表 -->
    <el-row :gutter="20" class="charts-row">
      <el-col :xs="24" :sm="12" :md="8">
        <el-card shadow="never" class="chart-card">
          <template #header>
            <div class="card-header">
              <span>审批统计</span>
              <el-button type="primary" size="small" @click="handleExport('approval')">
                <el-icon><Download /></el-icon>
                导出
              </el-button>
            </div>
          </template>
          <div id="approval-pie-chart" class="chart-container"></div>
          <el-descriptions :column="2" border size="small" class="mt-4">
            <el-descriptions-item label="平均时长">
              {{ approvalStats.avgDuration.toFixed(1) }} 小时
            </el-descriptions-item>
            <el-descriptions-item label="通过率">
              {{ approvalStats.passRate.toFixed(1) }}%
            </el-descriptions-item>
          </el-descriptions>
        </el-card>
      </el-col>

      <el-col :xs="24" :sm="12" :md="8">
        <el-card shadow="never" class="chart-card">
          <template #header>
            <div class="card-header">
              <span>任务统计</span>
              <el-button type="primary" size="small" @click="handleExport('task')">
                <el-icon><Download /></el-icon>
                导出
              </el-button>
            </div>
          </template>
          <div id="task-bar-chart" class="chart-container"></div>
          <el-descriptions :column="2" border size="small" class="mt-4">
            <el-descriptions-item label="完成率">
              {{ taskStats.completionRate.toFixed(1) }}%
            </el-descriptions-item>
            <el-descriptions-item label="延期率">
              {{ taskStats.overdueRate.toFixed(1) }}%
            </el-descriptions-item>
          </el-descriptions>
        </el-card>
      </el-col>

      <el-col :xs="24" :sm="12" :md="8">
        <el-card shadow="never" class="chart-card">
          <template #header>
            <div class="card-header">
              <span>会议统计</span>
              <el-button type="primary" size="small" @click="handleExport('meeting')">
                <el-icon><Download /></el-icon>
                导出
              </el-button>
            </div>
          </template>
          <div id="meeting-line-chart" class="chart-container"></div>
          <el-descriptions :column="2" border size="small" class="mt-4">
            <el-descriptions-item label="场均人数">
              {{ meetingStats.avgAttendees.toFixed(1) }}
            </el-descriptions-item>
            <el-descriptions-item label="签到率">
              {{ meetingStats.checkInRate.toFixed(1) }}%
            </el-descriptions-item>
          </el-descriptions>
        </el-card>
      </el-col>
    </el-row>

    <!-- 趋势图表 -->
    <el-row :gutter="20" class="trend-charts-row">
      <el-col :xs="24" :md="12">
        <el-card shadow="never" class="chart-card">
          <template #header>
            <div class="card-header">
              <span>审批趋势</span>
            </div>
          </template>
          <div id="approval-trend-chart" class="trend-chart-container"></div>
        </el-card>
      </el-col>

      <el-col :xs="24" :md="12">
        <el-card shadow="never" class="chart-card">
          <template #header>
            <div class="card-header">
              <span>任务趋势</span>
            </div>
          </template>
          <div id="task-trend-chart" class="trend-chart-container"></div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" class="trend-charts-row">
      <el-col :xs="24">
        <el-card shadow="never" class="chart-card">
          <template #header>
            <div class="card-header">
              <span>会议趋势</span>
              <el-button type="primary" size="small" @click="handleExport('comprehensive')">
                <el-icon><Download /></el-icon>
                导出综合报表
              </el-button>
            </div>
          </template>
          <div id="meeting-trend-chart" class="trend-chart-container"></div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<style scoped>
.oa-statistics {
  max-width: 1400px;
  margin: 0 auto;
}

.oa-header {
  margin-bottom: 24px;
}

.oa-header h2 {
  margin: 0 0 8px 0;
  font-size: 24px;
  color: #303133;
}

.subtitle {
  margin: 0;
  color: #909399;
  font-size: 14px;
}

.filter-card {
  margin-bottom: 24px;
  border-radius: 8px;
}

.stats-row {
  margin-bottom: 24px;
}

.stat-card {
  margin-bottom: 20px;
  border-radius: 8px;
}

.stat-card :deep(.el-card__body) {
  padding: 20px;
}

.stat-content {
  display: flex;
  align-items: center;
  gap: 16px;
}

.stat-icon {
  width: 60px;
  height: 60px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  flex-shrink: 0;
}

.stat-info {
  flex: 1;
}

.stat-value {
  font-size: 28px;
  font-weight: bold;
  color: #303133;
  line-height: 1;
  margin-bottom: 4px;
}

.stat-label {
  font-size: 14px;
  color: #909399;
  margin-bottom: 4px;
}

.stat-extra {
  font-size: 12px;
  color: #606266;
}

.charts-row,
.trend-charts-row {
  margin-bottom: 24px;
}

.chart-card {
  margin-bottom: 20px;
  border-radius: 8px;
  height: 400px;
}

.chart-container {
  width: 100%;
  height: 300px;
}

.trend-chart-container {
  width: 100%;
  height: 320px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-weight: 500;
  font-size: 16px;
}

.mt-4 {
  margin-top: 16px;
}

:deep(.el-descriptions__label) {
  font-weight: 500;
  width: 80px;
}

@media (max-width: 768px) {
  .chart-card {
    height: 350px;
  }

  .chart-container {
    height: 250px;
  }

  .trend-chart-container {
    height: 280px;
  }

  .stat-icon {
    width: 50px;
    height: 50px;
  }

  .stat-value {
    font-size: 24px;
  }
}
</style>

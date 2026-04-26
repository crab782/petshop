<script setup lang="ts">
import { ref, onMounted, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import { Document, Calendar, MeetingRoom, Check, FolderOpened, Plus, TrendCharts, PieChart, List } from '@element-plus/icons-vue'
import { getDashboardStats } from '@/api/merchant/oa/stats'
import { ElMessage } from 'element-plus'
import * as echarts from 'echarts'

const router = useRouter()

// 统计数据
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

// 图表实例
let approvalChart: echarts.ECharts | null = null
let taskChart: echarts.ECharts | null = null
let meetingChart: echarts.ECharts | null = null

// 快捷操作
const quickActions = [
  {
    title: '创建审批',
    icon: Check,
    color: '#409EFF',
    path: '/merchant/oa/approvals'
  },
  {
    title: '创建任务',
    icon: Document,
    color: '#67C23A',
    path: '/merchant/oa/tasks'
  },
  {
    title: '安排会议',
    icon: MeetingRoom,
    color: '#E6A23C',
    path: '/merchant/oa/meetings'
  },
  {
    title: '上传资料',
    icon: FolderOpened,
    color: '#F56C6C',
    path: '/merchant/oa/materials'
  }
]

// 加载统计数据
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
    
    // 图表数据加载完成后渲染图表
    await nextTick()
    initCharts()
  } catch (error) {
    console.error('加载统计数据失败:', error)
    ElMessage.error('加载统计数据失败')
  }
}

// 初始化图表
const initCharts = () => {
  initApprovalChart()
  initTaskChart()
  initMeetingChart()
}

// 审批统计图表（饼图）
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

// 任务统计图表（柱状图）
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
        itemStyle: { color: '#67C23A' }
      },
      {
        name: '待办',
        type: 'bar',
        data: [stats.value.pendingTasks],
        itemStyle: { color: '#409EFF' }
      },
      {
        name: '已延期',
        type: 'bar',
        data: [stats.value.taskStats.overdue],
        itemStyle: { color: '#F56C6C' }
      }
    ]
  }
  
  taskChart.setOption(option)
}

// 会议统计图表（折线图）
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
        itemStyle: { color: '#E6A23C' },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(230, 162, 60, 0.5)' },
            { offset: 1, color: 'rgba(230, 162, 60, 0.1)' }
          ])
        }
      }
    ]
  }
  
  meetingChart.setOption(option)
}

// 窗口大小改变时重新渲染图表
const handleResize = () => {
  approvalChart?.resize()
  taskChart?.resize()
  meetingChart?.resize()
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
})
</script>

<template>
  <div class="oa-home">
    <div class="oa-header">
      <h2>OA 办公系统</h2>
      <p class="subtitle">高效办公，从这里开始</p>
    </div>

    <!-- 统计卡片 -->
    <el-row :gutter="20" class="stats-row">
      <el-col :xs="24" :sm="12" :md="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-content">
            <div class="stat-icon" style="background: #409EFF">
              <el-icon :size="32"><Check /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ stats.pendingApprovals }}</div>
              <div class="stat-label">待审批</div>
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
              <div class="stat-value">{{ stats.pendingTasks }}</div>
              <div class="stat-label">待办任务</div>
            </div>
          </div>
        </el-card>
      </el-col>

      <el-col :xs="24" :sm="12" :md="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-content">
            <div class="stat-icon" style="background: #F56C6C">
              <el-icon :size="32"><Calendar /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ stats.expiringTasks }}</div>
              <div class="stat-label">即将到期</div>
            </div>
          </div>
        </el-card>
      </el-col>

      <el-col :xs="24" :sm="12" :md="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-content">
            <div class="stat-icon" style="background: #F56C6C">
              <el-icon :size="32"><FolderOpened /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ stats.totalDocuments }}</div>
              <div class="stat-label">文档总数</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 统计图表 -->
    <el-row :gutter="20" class="charts-row">
      <el-col :xs="24" :sm="12" :md="8">
        <el-card shadow="never" class="chart-card">
          <div id="approval-chart" class="chart-container"></div>
        </el-card>
      </el-col>
      <el-col :xs="24" :sm="12" :md="8">
        <el-card shadow="never" class="chart-card">
          <div id="task-chart" class="chart-container"></div>
        </el-card>
      </el-col>
      <el-col :xs="24" :sm="12" :md="8">
        <el-card shadow="never" class="chart-card">
          <div id="meeting-chart" class="chart-container"></div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 详细统计信息 -->
    <el-row :gutter="20" class="details-row">
      <el-col :xs="24" :md="12">
        <el-card shadow="never" class="detail-card">
          <template #header>
            <div class="card-header">
              <el-icon><TrendCharts /></el-icon>
              <span>审批详情</span>
            </div>
          </template>
          <el-descriptions :column="2" border>
            <el-descriptions-item label="审批总数">
              {{ stats.approvalStats.total }}
            </el-descriptions-item>
            <el-descriptions-item label="已通过">
              <el-tag type="success">{{ stats.approvalStats.approved }}</el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="已拒绝">
              <el-tag type="danger">{{ stats.approvalStats.rejected }}</el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="平均时长">
              {{ stats.approvalStats.avgDuration.toFixed(1) }} 小时
            </el-descriptions-item>
          </el-descriptions>
        </el-card>
      </el-col>
      
      <el-col :xs="24" :md="12">
        <el-card shadow="never" class="detail-card">
          <template #header>
            <div class="card-header">
              <el-icon><List /></el-icon>
              <span>任务详情</span>
            </div>
          </template>
          <el-descriptions :column="2" border>
            <el-descriptions-item label="任务总数">
              {{ stats.taskStats.total }}
            </el-descriptions-item>
            <el-descriptions-item label="完成率">
              <el-progress 
                :percentage="stats.taskStats.completionRate.toFixed(1)" 
                :stroke-width="18"
              />
            </el-descriptions-item>
            <el-descriptions-item label="已完成">
              <el-tag type="success">{{ stats.taskStats.completed }}</el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="已延期">
              <el-tag type="danger">{{ stats.taskStats.overdue }}</el-tag>
            </el-descriptions-item>
          </el-descriptions>
        </el-card>
      </el-col>
    </el-row>

    <!-- 快捷操作 -->
    <el-card shadow="never" class="quick-actions-card">
      <template #header>
        <div class="card-header">
          <span>快捷操作</span>
        </div>
      </template>
      <el-row :gutter="20">
        <el-col
          v-for="action in quickActions"
          :key="action.title"
          :xs="24"
          :sm="12"
          :md="6"
        >
          <div class="quick-action" @click="router.push(action.path)">
            <div class="action-icon" :style="{ background: action.color }">
              <el-icon :size="28"><component :is="action.icon" /></el-icon>
            </div>
            <div class="action-title">{{ action.title }}</div>
            <el-button type="primary" link>
              <el-icon><Plus /></el-icon>
            </el-button>
          </div>
        </el-col>
      </el-row>
    </el-card>
  </div>
</template>

<style scoped>
.oa-home {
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
}

.charts-row {
  margin-bottom: 24px;
}

.chart-card {
  margin-bottom: 20px;
  border-radius: 8px;
  height: 320px;
}

.chart-container {
  width: 100%;
  height: 280px;
}

.details-row {
  margin-bottom: 24px;
}

.detail-card {
  margin-bottom: 20px;
  border-radius: 8px;
}

.card-header {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 500;
  font-size: 16px;
}

:deep(.el-descriptions__label) {
  font-weight: 500;
  width: 100px;
}

.quick-actions-card {
  margin-bottom: 24px;
  border-radius: 8px;
}

.quick-action {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
  border: 1px solid #e4e7ed;
}

.quick-action:hover {
  background-color: #f5f7fa;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.action-icon {
  width: 48px;
  height: 48px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  flex-shrink: 0;
}

.action-title {
  flex: 1;
  font-size: 14px;
  font-weight: 500;
  color: #303133;
}

:deep(.el-progress__text) {
  font-size: 14px !important;
  font-weight: 500;
}

@media (max-width: 768px) {
  .chart-card {
    height: 280px;
  }
  
  .chart-container {
    height: 240px;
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

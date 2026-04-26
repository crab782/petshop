<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { 
  ElCard, 
  ElButton, 
  ElRow, 
  ElCol, 
  ElStatistic, 
  ElIcon, 
  ElMessage,
  ElEmpty,
  ElTag
} from 'element-plus'
import { 
  TrendCharts, 
  Money, 
  Calendar, 
  Star, 
  ArrowRight, 
  Download,
  DataAnalysis,
  Timer
} from '@element-plus/icons-vue'
import { 
  getPmsOverview, 
  getTrendAnalysis,
  exportAnalysisReport 
} from '@/api/pms/pmsAnalysis'
import { useAsync } from '@/composables'
import dayjs from 'dayjs'
import type { EChartsOption } from 'echarts'
import VChart from 'vue-echarts'

type TimeType = 'week' | 'month' | 'quarter' | 'year'

const timeType = ref<TimeType>('month')
const exportLoading = ref(false)

const timeButtons = [
  { label: '近 7 天', value: 'week' },
  { label: '近 30 天', value: 'month' },
  { label: '近 90 天', value: 'quarter' },
  { label: '近 1 年', value: 'year' }
]

const getDateRange = (type: TimeType) => {
  const endDate = dayjs()
  let startDate
  switch (type) {
    case 'week':
      startDate = endDate.subtract(7, 'day')
      break
    case 'quarter':
      startDate = endDate.subtract(90, 'day')
      break
    case 'year':
      startDate = endDate.subtract(1, 'year')
      break
    default:
      startDate = endDate.subtract(30, 'day')
  }
  return {
    startDate: startDate.format('YYYY-MM-DD'),
    endDate: endDate.format('YYYY-MM-DD')
  }
}

const query = computed(() => getDateRange(timeType.value))

const { 
  data: overviewData, 
  loading: overviewLoading, 
  error: overviewError,
  execute: fetchOverview 
} = useAsync(() => getPmsOverview(query.value))

const { 
  data: trendData, 
  loading: trendLoading,
  execute: fetchTrend 
} = useAsync(() => getTrendAnalysis({ period: 'day' }))

const handleTimeTypeChange = (val: TimeType) => {
  timeType.value = val
  fetchOverview()
  fetchTrend()
}

const handleExport = async () => {
  exportLoading.value = true
  try {
    const blob = await exportAnalysisReport({
      startDate: query.value.startDate,
      endDate: query.value.endDate,
      exportType: 'overview',
      includeServiceBreakdown: true,
      includeTechnicianBreakdown: true,
      includeTrendAnalysis: true
    })
    const url = window.URL.createObjectURL(new Blob([blob]))
    const link = document.createElement('a')
    link.href = url
    link.download = `PMS 数据分析_${dayjs().format('YYYY-MM-DD')}.txt`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    window.URL.revokeObjectURL(url)
    ElMessage.success('导出成功')
  } catch (error) {
    ElMessage.error('导出失败，请稍后重试')
  } finally {
    exportLoading.value = false
  }
}

const trendChartOption = computed<EChartsOption>(() => {
  if (!trendData.value?.appointmentTrends?.length) {
    return {}
  }

  const trends = trendData.value.appointmentTrends.slice(-7)
  
  return {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      }
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      top: '10%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: trends.map(item => dayjs(item.period).format('MM-DD')),
      axisLabel: {
        interval: 0,
        rotate: 0
      }
    },
    yAxis: {
      type: 'value'
    },
    series: [
      {
        name: '预约量',
        type: 'line',
        smooth: true,
        data: trends.map(item => item.appointmentCount),
        itemStyle: {
          color: '#409eff'
        },
        areaStyle: {
          color: new (window as any).echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(64,158,255,0.5)' },
            { offset: 1, color: 'rgba(64,158,255,0.1)' }
          ])
        }
      },
      {
        name: '营收',
        type: 'line',
        smooth: true,
        data: trends.map(item => Number(item.revenue || 0)),
        itemStyle: {
          color: '#67c23a'
        },
        areaStyle: {
          color: new (window as any).echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(103,194,58,0.5)' },
            { offset: 1, color: 'rgba(103,194,58,0.1)' }
          ])
        }
      }
    ]
  }
})

const quickActions = [
  {
    title: '服务量分析',
    icon: DataAnalysis,
    route: '/merchant/pms-analysis/service-volume',
    color: '#409eff'
  },
  {
    title: '营收分析',
    icon: Money,
    route: '/merchant/pms-analysis/revenue',
    color: '#67c23a'
  },
  {
    title: '满意度分析',
    icon: Star,
    route: '/merchant/pms-analysis/satisfaction',
    color: '#e6a23c'
  },
  {
    title: '技师绩效',
    icon: TrendCharts,
    route: '/merchant/pms-analysis/performance',
    color: '#f56c6c'
  },
  {
    title: '项目热度',
    icon: Calendar,
    route: '/merchant/pms-analysis/popularity',
    color: '#909399'
  }
]

onMounted(() => {
  fetchOverview()
  fetchTrend()
})
</script>

<template>
  <div class="pms-analysis">
    <el-card shadow="hover" class="title-card">
      <template #header>
        <div class="card-header">
          <div class="title-wrapper">
            <el-icon class="title-icon"><DataAnalysis /></el-icon>
            <span class="page-title">PMS 数据分析</span>
          </div>
          <div class="header-actions">
            <el-button-group>
              <el-button
                v-for="btn in timeButtons"
                :key="btn.value"
                :type="timeType === btn.value ? 'primary' : 'default'"
                size="small"
                @click="handleTimeTypeChange(btn.value as TimeType)"
              >
                {{ btn.label }}
              </el-button>
            </el-button-group>
            <el-button 
              type="success" 
              :icon="Download" 
              :loading="exportLoading"
              size="small"
              @click="handleExport"
            >
              导出报表
            </el-button>
          </div>
        </div>
      </template>
    </el-card>

    <el-row :gutter="16" class="stats-row" v-loading="overviewLoading">
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-icon service-icon">
            <el-icon><Calendar /></el-icon>
          </div>
          <div class="stat-content">
            <div class="stat-label">总预约数</div>
            <el-statistic :value="overviewData?.totalAppointments || 0" />
            <div class="stat-sub">
              <span>待处理 {{ overviewData?.pendingAppointments || 0 }}</span>
              <span>已完成 {{ overviewData?.completedAppointments || 0 }}</span>
            </div>
          </div>
        </el-card>
      </el-col>

      <el-col :span="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-icon revenue-icon">
            <el-icon><Money /></el-icon>
          </div>
          <div class="stat-content">
            <div class="stat-label">总营收</div>
            <el-statistic 
              :value="(overviewData?.totalRevenue || 0).toFixed(2)"
              :precision="2"
              prefix="¥"
            />
            <div class="stat-sub">
              <span>今日 ¥{{ (overviewData?.todayRevenue || 0).toFixed(2) }}</span>
            </div>
          </div>
        </el-card>
      </el-col>

      <el-col :span="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-icon rating-icon">
            <el-icon><Star /></el-icon>
          </div>
          <div class="stat-content">
            <div class="stat-label">平均评分</div>
            <el-statistic 
              :value="overviewData?.averageRating || 0"
              :precision="1"
            />
            <div class="stat-sub">
              <span>总评价 {{ overviewData?.totalReviews || 0 }} 条</span>
            </div>
          </div>
        </el-card>
      </el-col>

      <el-col :span="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-icon rate-icon">
            <el-icon><Timer /></el-icon>
          </div>
          <div class="stat-content">
            <div class="stat-label">完成率</div>
            <el-statistic 
              :value="overviewData?.appointmentCompletionRate || 0"
              :precision="1"
              suffix="%"
            />
            <div class="stat-sub">
              <span>服务项目 {{ overviewData?.totalServices || 0 }} 个</span>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="16" class="content-row">
      <el-col :span="16">
        <el-card shadow="hover" class="chart-card">
          <template #header>
            <div class="card-title">
              <el-icon class="title-icon"><TrendCharts /></el-icon>
              <span>业务趋势</span>
            </div>
          </template>
          <div class="chart-container" v-loading="trendLoading">
            <v-chart 
              v-if="trendData?.appointmentTrends?.length"
              :option="trendChartOption" 
              autoresize
              :style="{ height: '300px' }"
            />
            <el-empty v-else description="暂无趋势数据" />
          </div>
        </el-card>
      </el-col>

      <el-col :span="8">
        <el-card shadow="hover" class="actions-card">
          <template #header>
            <div class="card-title">
              <el-icon class="title-icon"><DataAnalysis /></el-icon>
              <span>快捷入口</span>
            </div>
          </template>
          <div class="quick-actions">
            <div
              v-for="action in quickActions"
              :key="action.route"
              class="action-item"
              @click="$router.push(action.route)"
            >
              <div class="action-icon" :style="{ backgroundColor: action.color }">
                <el-icon :size="24"><component :is="action.icon" /></el-icon>
              </div>
              <div class="action-info">
                <div class="action-title">{{ action.title }}</div>
                <div class="action-desc">查看详细分析</div>
              </div>
              <el-icon class="action-arrow"><ArrowRight /></el-icon>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-card shadow="hover" class="update-card">
      <div class="update-info">
        <el-icon class="update-icon"><Timer /></el-icon>
        <span class="update-text">
          数据更新时间：{{ dayjs().format('YYYY-MM-DD HH:mm:ss') }}
        </span>
        <el-tag size="small" type="success">实时数据</el-tag>
      </div>
    </el-card>
  </div>
</template>

<style scoped>
.pms-analysis {
  padding: 0;
}

.title-card {
  border-radius: 12px;
  margin-bottom: 16px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.title-wrapper {
  display: flex;
  align-items: center;
  gap: 12px;
}

.title-icon {
  color: #409eff;
  font-size: 24px;
}

.page-title {
  font-size: 20px;
  font-weight: 600;
  color: #303133;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 12px;
}

.stats-row {
  margin-bottom: 16px;
}

.stat-card {
  border-radius: 12px;
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 8px;
}

.stat-icon {
  width: 64px;
  height: 64px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.stat-icon .el-icon {
  font-size: 32px;
  color: #fff;
}

.service-icon {
  background: linear-gradient(135deg, #409eff 0%, #66b1ff 100%);
}

.revenue-icon {
  background: linear-gradient(135deg, #67c23a 0%, #85ce61 100%);
}

.rating-icon {
  background: linear-gradient(135deg, #e6a23c 0%, #ebb563 100%);
}

.rate-icon {
  background: linear-gradient(135deg, #f56c6c 0%, #f78989 100%);
}

.stat-content {
  flex: 1;
  min-width: 0;
}

.stat-label {
  font-size: 14px;
  color: #909399;
  margin-bottom: 8px;
}

.stat-sub {
  display: flex;
  gap: 12px;
  margin-top: 8px;
  font-size: 12px;
  color: #606266;
}

.content-row {
  margin-bottom: 16px;
}

.chart-card,
.actions-card {
  border-radius: 12px;
  height: 100%;
}

.card-title {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
  display: flex;
  align-items: center;
  gap: 8px;
}

.chart-container {
  height: 300px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.quick-actions {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.action-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  border-radius: 8px;
  background: #f5f7fa;
  cursor: pointer;
  transition: all 0.3s;
}

.action-item:hover {
  background: #ecf5ff;
  transform: translateX(4px);
}

.action-icon {
  width: 48px;
  height: 48px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.action-info {
  flex: 1;
  min-width: 0;
}

.action-title {
  font-size: 15px;
  font-weight: 600;
  color: #303133;
  margin-bottom: 4px;
}

.action-desc {
  font-size: 12px;
  color: #909399;
}

.action-arrow {
  color: #909399;
  font-size: 18px;
}

.update-card {
  border-radius: 12px;
}

.update-info {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: #606266;
}

.update-icon {
  color: #67c23a;
}
</style>

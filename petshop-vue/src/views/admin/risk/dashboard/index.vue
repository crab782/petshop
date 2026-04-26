<script setup lang="ts">
import { ref, onMounted, onUnmounted, nextTick } from 'vue'
import { ElMessage, ElCard, ElRow, ElCol, ElTable, ElTableColumn, ElTag, ElButton, ElSelect, ElOption } from 'element-plus'
import { Warning, DataLine, DocumentChecked, Shield, Lock } from '@element-plus/icons-vue'
import * as echarts from 'echarts'
import type { EChartsOption } from 'echarts'
import { getRiskDashboardData, getPendingRisks, type RiskDashboardData, type PendingRiskItem } from '@/api/risk/dashboard'

interface RiskCard {
  title: string
  value: number
  subtitle: string
  icon: any
  iconColor: string
  trend?: 'up' | 'down' | 'stable'
  trendValue?: number
}

const loading = ref(false)
const timeRange = ref('week')
const dashboardData = ref<RiskDashboardData | null>(null)
const pendingRisks = ref<PendingRiskItem[]>([])
const trendChartRef = ref<HTMLElement | null>(null)
const pieChartRef = ref<HTMLElement | null>(null)
let trendChart: echarts.ECharts | null = null
let pieChart: echarts.ECharts | null = null
let refreshTimer: NodeJS.Timeout | null = null

const riskCards = ref<RiskCard[]>([
  {
    title: '交易风险',
    value: 0,
    subtitle: '待处理风险',
    icon: DataLine,
    iconColor: 'blue-500'
  },
  {
    title: '内容风险',
    value: 0,
    subtitle: '待处理风险',
    icon: DocumentChecked,
    iconColor: 'green-500'
  },
  {
    title: '资质风险',
    value: 0,
    subtitle: '待处理风险',
    icon: Shield,
    iconColor: 'orange-500'
  },
  {
    title: '数据风险',
    value: 0,
    subtitle: '待处理风险',
    icon: Warning,
    iconColor: 'red-500'
  },
  {
    title: '安全风险',
    value: 0,
    subtitle: '待处理风险',
    icon: Lock,
    iconColor: 'purple-500'
  }
])

const quickActions = [
  {
    title: '交易风控',
    icon: 'fa fa-line-chart',
    iconColor: 'blue-500',
    path: '/admin/risk/transaction/false-trade',
    description: '虚假交易检测'
  },
  {
    title: '恶意订单',
    icon: 'fa fa-exclamation-triangle',
    iconColor: 'red-500',
    path: '/admin/risk/transaction/malicious-order',
    description: '恶意下单识别'
  },
  {
    title: '刷单检测',
    icon: 'fa fa-shopping-cart',
    iconColor: 'orange-500',
    path: '/admin/risk/transaction/brush-order',
    description: '刷单行为分析'
  },
  {
    title: '异常预警',
    icon: 'fa fa-bell',
    iconColor: 'yellow-500',
    path: '/admin/risk/transaction/abnormal-warning',
    description: '交易异常预警'
  },
  {
    title: '规则管理',
    icon: 'fa fa-cog',
    iconColor: 'gray-500',
    path: '/admin/risk/rules',
    description: '风控规则配置'
  }
]

const getRiskLevelColor = (level: string) => {
  const colors: Record<string, string> = {
    low: 'success',
    medium: 'warning',
    high: 'danger',
    critical: 'danger'
  }
  return colors[level] || 'info'
}

const getRiskLevelText = (level: string) => {
  const texts: Record<string, string> = {
    low: '低风险',
    medium: '中风险',
    high: '高风险',
    critical: '严重'
  }
  return texts[level] || '未知'
}

const fetchDashboardData = async () => {
  try {
    loading.value = true
    const response = await getRiskDashboardData({ timeRange: timeRange.value as any })
    dashboardData.value = response.data
    
    riskCards.value = [
      {
        title: '交易风险',
        value: response.data.overview.todayRisks || 0,
        subtitle: '今日新增',
        icon: DataLine,
        iconColor: 'blue-500',
        trend: response.data.overview.环比增长率 > 0 ? 'up' : 'down',
        trendValue: Math.abs(response.data.overview.环比增长率 || 0)
      },
      {
        title: '内容风险',
        value: Math.floor((response.data.overview.todayRisks || 0) * 0.3),
        subtitle: '今日新增',
        icon: DocumentChecked,
        iconColor: 'green-500',
        trend: 'stable',
        trendValue: 0
      },
      {
        title: '资质风险',
        value: Math.floor((response.data.overview.todayRisks || 0) * 0.2),
        subtitle: '今日新增',
        icon: Shield,
        iconColor: 'orange-500',
        trend: 'down',
        trendValue: 5
      },
      {
        title: '数据风险',
        value: Math.floor((response.data.overview.todayRisks || 0) * 0.25),
        subtitle: '今日新增',
        icon: Warning,
        iconColor: 'red-500',
        trend: 'up',
        trendValue: 8
      },
      {
        title: '安全风险',
        value: Math.floor((response.data.overview.todayRisks || 0) * 0.25),
        subtitle: '今日新增',
        icon: Lock,
        iconColor: 'purple-500',
        trend: 'stable',
        trendValue: 0
      }
    ]

    initTrendChart()
    initPieChart()
  } catch (error) {
    ElMessage.error('获取风控数据失败')
    console.error('Error fetching dashboard data:', error)
  } finally {
    loading.value = false
  }
}

const fetchPendingRisksData = async () => {
  try {
    const response = await getPendingRisks({ page: 0, pageSize: 10, riskLevel: 'high,critical' })
    pendingRisks.value = response.data
  } catch (error) {
    console.error('Error fetching pending risks:', error)
  }
}

const initTrendChart = () => {
  if (!trendChartRef.value) return
  
  if (!trendChart) {
    trendChart = echarts.init(trendChartRef.value)
  }

  const mockTrendData = Array.from({ length: 7 }, (_, i) => {
    const date = new Date()
    date.setDate(date.getDate() - (6 - i))
    return {
      date: date.toISOString().split('T')[0],
      totalRisks: Math.floor(Math.random() * 100) + 50,
      handledRisks: Math.floor(Math.random() * 80) + 30
    }
  })

  const option: EChartsOption = {
    tooltip: {
      trigger: 'axis'
    },
    legend: {
      data: ['总风险数', '已处理'],
      top: 0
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
      data: mockTrendData.map(item => item.date.substring(5))
    },
    yAxis: {
      type: 'value'
    },
    series: [
      {
        name: '总风险数',
        type: 'line',
        smooth: true,
        data: mockTrendData.map(item => item.totalRisks),
        itemStyle: { color: '#F56C6C' },
        areaStyle: { opacity: 0.3 }
      },
      {
        name: '已处理',
        type: 'line',
        smooth: true,
        data: mockTrendData.map(item => item.handledRisks),
        itemStyle: { color: '#67C23A' },
        areaStyle: { opacity: 0.3 }
      }
    ]
  }

  trendChart.setOption(option)
}

const initPieChart = () => {
  if (!pieChartRef.value) return
  
  if (!pieChart) {
    pieChart = echarts.init(pieChartRef.value)
  }

  const option: EChartsOption = {
    tooltip: {
      trigger: 'item'
    },
    legend: {
      orient: 'vertical',
      left: 'left',
      top: 'middle'
    },
    series: [
      {
        name: '风险类型',
        type: 'pie',
        radius: '60%',
        data: [
          { value: 35, name: '交易风险', itemStyle: { color: '#409EFF' } },
          { value: 25, name: '内容风险', itemStyle: { color: '#67C23A' } },
          { value: 15, name: '资质风险', itemStyle: { color: '#E6A23C' } },
          { value: 15, name: '数据风险', itemStyle: { color: '#F56C6C' } },
          { value: 10, name: '安全风险', itemStyle: { color: '#909399' } }
        ],
        emphasis: {
          itemStyle: {
            shadowBlur: 10,
            shadowOffsetX: 0,
            shadowColor: 'rgba(0, 0, 0, 0.5)'
          }
        }
      }
    ]
  }

  pieChart.setOption(option)
}

const handleTimeRangeChange = (value: string) => {
  timeRange.value = value
  fetchDashboardData()
}

const handlePendingRiskClick = (risk: PendingRiskItem) => {
  console.log('处理风险:', risk)
  ElMessage.info('跳转到风险处理页面')
}

const handleQuickAction = (action: any) => {
  console.log('快捷操作:', action)
}

const startAutoRefresh = () => {
  refreshTimer = setInterval(() => {
    fetchDashboardData()
    fetchPendingRisksData()
  }, 60000)
}

onMounted(async () => {
  await fetchDashboardData()
  await fetchPendingRisksData()
  startAutoRefresh()
  
  nextTick(() => {
    window.addEventListener('resize', () => {
      trendChart?.resize()
      pieChart?.resize()
    })
  })
})

onUnmounted(() => {
  if (refreshTimer) {
    clearInterval(refreshTimer)
  }
  trendChart?.dispose()
  pieChart?.dispose()
  window.removeEventListener('resize', () => {
    trendChart?.resize()
    pieChart?.resize()
  })
})
</script>

<template>
  <div class="risk-dashboard">
    <div class="header-section">
      <el-card shadow="hover" class="header-card">
        <div class="header-content">
          <h1 class="page-title">风控系统首页</h1>
          <div class="header-actions">
            <el-select v-model="timeRange" @change="handleTimeRangeChange" size="default">
              <el-option label="今日" value="today" />
              <el-option label="近 7 天" value="week" />
              <el-option label="近 30 天" value="month" />
              <el-option label="近 90 天" value="quarter" />
            </el-select>
            <el-button type="primary" @click="fetchDashboardData" :loading="loading">
              刷新数据
            </el-button>
          </div>
        </div>
      </el-card>
    </div>

    <div class="stats-section" v-loading="loading">
      <div class="stats-grid">
        <div v-for="(card, index) in riskCards" :key="index" class="stat-card">
          <el-card shadow="hover" class="risk-card">
            <div class="card-header">
              <div class="icon-wrapper" :class="`bg-${card.iconColor}/20`">
                <component :is="card.icon" :size="24" :class="`text-${card.iconColor}`" />
              </div>
              <div class="card-info">
                <h3 class="card-title">{{ card.title }}</h3>
                <p class="card-value">{{ card.value }}</p>
                <p class="card-subtitle">{{ card.subtitle }}</p>
              </div>
            </div>
            <div v-if="card.trend" class="card-footer">
              <span class="trend-text" :class="{
                'trend-up': card.trend === 'up',
                'trend-down': card.trend === 'down'
              }">
                <i :class="card.trend === 'up' ? 'fa fa-arrow-up' : card.trend === 'down' ? 'fa fa-arrow-down' : 'fa fa-minus'"></i>
                {{ card.trendValue }}%
              </span>
              <span class="trend-label">较昨日</span>
            </div>
          </el-card>
        </div>
      </div>
    </div>

    <div class="main-content">
      <div class="left-content">
        <div class="chart-section">
          <el-card shadow="hover" class="chart-card">
            <template #header>
              <h2 class="section-title">风险趋势分析</h2>
            </template>
            <div ref="trendChartRef" class="chart-container" style="height: 350px;"></div>
          </el-card>
        </div>

        <div class="pending-risks-section">
          <el-card shadow="hover" class="risks-card">
            <template #header>
              <div class="section-header">
                <h2 class="section-title">待处理风险</h2>
                <el-button type="primary" link @click="handleQuickAction({ path: '/admin/risk/pending' })">
                  查看全部
                </el-button>
              </div>
            </template>
            <div class="risks-table" v-loading="loading">
              <el-table :data="pendingRisks" style="width: 100%" :height="300">
                <el-table-column prop="riskTitle" label="风险标题" min-width="180" show-overflow-tooltip />
                <el-table-column prop="riskTypeName" label="风险类型" width="100">
                  <template #default="{ row }">
                    <el-tag size="small">{{ row.riskTypeName }}</el-tag>
                  </template>
                </el-table-column>
                <el-table-column prop="riskLevel" label="风险级别" width="80">
                  <template #default="{ row }">
                    <el-tag :type="getRiskLevelColor(row.riskLevel)" size="small">
                      {{ getRiskLevelText(row.riskLevel) }}
                    </el-tag>
                  </template>
                </el-table-column>
                <el-table-column prop="createTime" label="发现时间" width="160" />
                <el-table-column label="操作" width="80" fixed="right">
                  <template #default="{ row }">
                    <el-button type="primary" link size="small" @click="handlePendingRiskClick(row)">
                      处理
                    </el-button>
                  </template>
                </el-table-column>
              </el-table>
              <el-empty v-if="!loading && pendingRisks.length === 0" description="暂无待处理风险" />
            </div>
          </el-card>
        </div>
      </div>

      <div class="right-content">
        <div class="pie-chart-section">
          <el-card shadow="hover" class="chart-card">
            <template #header>
              <h2 class="section-title">风险类型分布</h2>
            </template>
            <div ref="pieChartRef" class="chart-container" style="height: 300px;"></div>
          </el-card>
        </div>

        <div class="quick-actions-section">
          <el-card shadow="hover" class="quick-card">
            <template #header>
              <h2 class="section-title">快捷操作</h2>
            </template>
            <div class="quick-actions">
              <div
                v-for="(action, index) in quickActions"
                :key="index"
                class="quick-action-item"
                @click="handleQuickAction(action)"
              >
                <div class="action-icon" :class="`bg-${action.iconColor}/20`">
                  <i :class="`${action.icon} text-${action.iconColor} text-xl`"></i>
                </div>
                <div class="action-info">
                  <h3 class="action-title">{{ action.title }}</h3>
                  <p class="action-desc">{{ action.description }}</p>
                </div>
              </div>
            </div>
          </el-card>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.risk-dashboard {
  min-height: 100%;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.header-section {
  margin-bottom: 8px;
}

.header-card {
  border-radius: 8px;
  overflow: hidden;
}

.header-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.page-title {
  font-size: 24px;
  font-weight: bold;
  color: #333333;
  margin: 0;
}

.header-actions {
  display: flex;
  gap: 12px;
  align-items: center;
}

.stats-section {
  margin-bottom: 8px;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
}

.stat-card {
  min-width: 0;
}

.risk-card {
  border-radius: 8px;
  overflow: hidden;
  height: 100%;
}

.card-header {
  display: flex;
  align-items: flex-start;
  gap: 16px;
}

.icon-wrapper {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.card-info {
  flex: 1;
}

.card-title {
  font-size: 14px;
  font-weight: 500;
  color: #666666;
  margin: 0 0 8px 0;
}

.card-value {
  font-size: 28px;
  font-weight: bold;
  color: #333333;
  margin: 0;
  line-height: 1;
}

.card-subtitle {
  font-size: 12px;
  color: #999999;
  margin: 4px 0 0 0;
}

.card-footer {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px solid #f0f0f0;
}

.trend-text {
  font-size: 13px;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 4px;
}

.trend-up {
  color: #f56c6c;
}

.trend-down {
  color: #67c23a;
}

.trend-label {
  font-size: 12px;
  color: #999999;
}

.main-content {
  display: grid;
  grid-template-columns: 1fr 400px;
  gap: 24px;
}

.left-content {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.right-content {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.chart-card,
.risks-card,
.quick-card {
  border-radius: 8px;
  overflow: hidden;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.section-title {
  font-size: 18px;
  font-weight: bold;
  color: #333333;
  margin: 0;
}

.chart-container {
  width: 100%;
}

.risks-table {
  margin-top: 16px;
}

.quick-actions {
  display: grid;
  gap: 12px;
  margin-top: 16px;
}

.quick-action-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.quick-action-item:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  transform: translateY(-2px);
  border-color: var(--el-color-primary);
}

.action-icon {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.action-info {
  flex: 1;
}

.action-title {
  font-size: 14px;
  font-weight: 600;
  color: #333333;
  margin: 0 0 4px 0;
}

.action-desc {
  font-size: 12px;
  color: #999999;
  margin: 0;
}

@media (max-width: 1400px) {
  .main-content {
    grid-template-columns: 1fr;
  }

  .right-content {
    flex-direction: row;
  }

  .pie-chart-section,
  .quick-actions-section {
    flex: 1;
  }
}

@media (max-width: 768px) {
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }

  .header-content {
    flex-direction: column;
    gap: 12px;
    align-items: flex-start;
  }

  .header-actions {
    width: 100%;
    justify-content: space-between;
  }
}
</style>

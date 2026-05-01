<template>
  <div class="dashboard-container">
    <div class="dashboard-header">
      <h2 class="dashboard-title">数据分析平台</h2>
      <div class="dashboard-actions">
        <el-date-picker
          v-model="dateRange"
          type="daterange"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          :shortcuts="dateShortcuts"
          @change="handleDateChange"
        />
        <el-button :icon="Refresh" @click="refreshData">刷新</el-button>
      </div>
    </div>

    <div v-loading="loading" class="dashboard-content">
      <div class="stats-row">
        <StatCard
          title="总订单数"
          :value="dashboardStats?.totalOrders || 0"
          unit="单"
          :trend-direction="orderTrend"
          :trend-percentage="orderTrendPercent"
        />
        <StatCard
          title="总收入"
          :value="dashboardStats?.totalRevenue || 0"
          unit="元"
          :formatter="formatMoney"
          :trend-direction="revenueTrend"
          :trend-percentage="revenueTrendPercent"
        />
        <StatCard
          title="新增用户"
          :value="dashboardStats?.newUsers || 0"
          unit="人"
          :trend-direction="userTrend"
          :trend-percentage="userTrendPercent"
        />
        <StatCard
          title="转化率"
          :value="(dashboardStats?.conversionRate || 0) * 100"
          unit="%"
          :formatter="formatPercent"
        />
      </div>

      <div class="realtime-row">
        <div class="realtime-card">
          <div class="realtime-title">实时在线用户</div>
          <div class="realtime-value">{{ realtimeMetrics?.onlineUsers || 0 }}</div>
        </div>
        <div class="realtime-card">
          <div class="realtime-title">待处理订单</div>
          <div class="realtime-value">{{ realtimeMetrics?.pendingOrders || 0 }}</div>
        </div>
        <div class="realtime-card">
          <div class="realtime-title">今日收入</div>
          <div class="realtime-value">{{ formatMoney(realtimeMetrics?.todayRevenue || 0) }}</div>
        </div>
        <div class="realtime-card">
          <div class="realtime-title">今日订单</div>
          <div class="realtime-value">{{ realtimeMetrics?.todayOrders || 0 }}</div>
        </div>
        <div class="realtime-card">
          <div class="realtime-title">进行中服务</div>
          <div class="realtime-value">{{ realtimeMetrics?.activeServices || 0 }}</div>
        </div>
      </div>

      <div class="charts-row">
        <el-card class="chart-card">
          <template #header>
            <span>订单趋势</span>
          </template>
          <BaseChart
            chart-type="line"
            :data="orderTrendData"
            height="300px"
          />
        </el-card>
        <el-card class="chart-card">
          <template #header>
            <span>收入分布</span>
          </template>
          <BaseChart
            chart-type="pie"
            :data="revenueDistributionData"
            height="300px"
          />
        </el-card>
      </div>

      <div class="charts-row">
        <el-card class="chart-card">
          <template #header>
            <span>店铺销售排行</span>
          </template>
          <BaseChart
            chart-type="bar"
            :data="shopRankingData"
            height="300px"
          />
        </el-card>
        <el-card class="chart-card">
          <template #header>
            <span>用户活跃热力图</span>
          </template>
          <BaseChart
            chart-type="heatmap"
            :data="heatmapData"
            height="300px"
          />
        </el-card>
      </div>

      <div class="charts-row">
        <el-card class="chart-card">
          <template #header>
            <span>转化漏斗</span>
          </template>
          <BaseChart
            chart-type="funnel"
            :data="funnelData"
            height="300px"
          />
        </el-card>
        <el-card class="chart-card">
          <template #header>
            <span>服务满意度</span>
          </template>
          <BaseChart
            chart-type="radar"
            :data="satisfactionData"
            height="300px"
          />
        </el-card>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { Refresh } from '@element-plus/icons-vue'
import BaseChart from '@/components/charts/BaseChart.vue'
import StatCard from '@/components/charts/StatCard.vue'
import {
  getDashboardStats,
  getRealtimeMetrics,
  type DashboardStats,
  type RealtimeMetrics
} from '@/api/analytics'

const loading = ref(false)
const dateRange = ref<[Date, Date]>([
  new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
  new Date()
])
const dashboardStats = ref<DashboardStats>()
const realtimeMetrics = ref<RealtimeMetrics>()

let realtimeTimer: ReturnType<typeof setInterval> | null = null

const dateShortcuts = [
  {
    text: '最近7天',
    value: () => {
      const end = new Date()
      const start = new Date()
      start.setTime(start.getTime() - 7 * 24 * 60 * 60 * 1000)
      return [start, end]
    }
  },
  {
    text: '最近30天',
    value: () => {
      const end = new Date()
      const start = new Date()
      start.setTime(start.getTime() - 30 * 24 * 60 * 60 * 1000)
      return [start, end]
    }
  },
  {
    text: '最近90天',
    value: () => {
      const end = new Date()
      const start = new Date()
      start.setTime(start.getTime() - 90 * 24 * 60 * 60 * 1000)
      return [start, end]
    }
  }
]

const orderTrend = computed(() => {
  if (!dashboardStats.value?.orderTrend) return 'flat'
  const trend = dashboardStats.value.orderTrend
  if (trend.length < 2) return 'flat'
  const last = trend[trend.length - 1].value
  const prev = trend[trend.length - 2].value
  return last > prev ? 'up' : last < prev ? 'down' : 'flat'
})

const orderTrendPercent = computed(() => {
  if (!dashboardStats.value?.orderTrend) return 0
  const trend = dashboardStats.value.orderTrend
  if (trend.length < 2) return 0
  const last = trend[trend.length - 1].value
  const prev = trend[trend.length - 2].value
  if (prev === 0) return 0
  return Math.round(((last - prev) / prev) * 100)
})

const revenueTrend = computed(() => orderTrend.value)
const revenueTrendPercent = computed(() => orderTrendPercent.value)
const userTrend = computed(() => orderTrend.value)
const userTrendPercent = computed(() => orderTrendPercent.value)

const orderTrendData = computed(() => {
  if (!dashboardStats.value?.orderTrend) return { xAxis: [], series: [] }
  return {
    xAxis: dashboardStats.value.orderTrend.map(t => t.date),
    series: dashboardStats.value.orderTrend.map(t => t.value)
  }
})

const revenueDistributionData = computed(() => {
  return [
    { name: '美容服务', value: 3500 },
    { name: '医疗服务', value: 2800 },
    { name: '寄养服务', value: 1500 },
    { name: '商品销售', value: 4200 },
    { name: '其他', value: 800 }
  ]
})

const shopRankingData = computed(() => {
  if (!dashboardStats.value?.topShops) return { categories: [], values: [] }
  return {
    categories: dashboardStats.value.topShops.map(s => s.name || `店铺${s.id}`),
    values: dashboardStats.value.topShops.map(s => s.value)
  }
})

const heatmapData = computed(() => {
  const data: number[][] = []
  for (let i = 0; i < 24; i++) {
    for (let j = 0; j < 7; j++) {
      data.push([i, j, Math.floor(Math.random() * 100)])
    }
  }
  return data
})

const funnelData = computed(() => {
  return [
    { name: '访问', value: 10000 },
    { name: '浏览', value: 8000 },
    { name: '加购', value: 5000 },
    { name: '下单', value: 3000 },
    { name: '支付', value: 2000 }
  ]
})

const satisfactionData = computed(() => {
  return {
    indicators: [
      { name: '服务态度', max: 100 },
      { name: '专业水平', max: 100 },
      { name: '响应速度', max: 100 },
      { name: '价格合理', max: 100 },
      { name: '环境整洁', max: 100 }
    ],
    values: [92, 88, 85, 90, 95]
  }
})

function formatMoney(value: number | string): string {
  const num = typeof value === 'string' ? parseFloat(value) : value
  if (num >= 10000) {
    return (num / 10000).toFixed(1) + '万'
  }
  return num.toLocaleString()
}

function formatPercent(value: number | string): string {
  const num = typeof value === 'string' ? parseFloat(value) : value
  return num.toFixed(2)
}

async function fetchDashboardStats() {
  loading.value = true
  try {
    const [start, end] = dateRange.value
    const response = await getDashboardStats(
      start.toISOString().split('T')[0],
      end.toISOString().split('T')[0]
    )
    dashboardStats.value = response.data
  } catch (error) {
    console.error('Failed to fetch dashboard stats:', error)
  } finally {
    loading.value = false
  }
}

async function fetchRealtimeMetrics() {
  try {
    const response = await getRealtimeMetrics()
    realtimeMetrics.value = response.data
  } catch (error) {
    console.error('Failed to fetch realtime metrics:', error)
  }
}

function handleDateChange() {
  fetchDashboardStats()
}

function refreshData() {
  fetchDashboardStats()
  fetchRealtimeMetrics()
}

onMounted(() => {
  fetchDashboardStats()
  fetchRealtimeMetrics()

  realtimeTimer = setInterval(fetchRealtimeMetrics, 60000)
})

onUnmounted(() => {
  if (realtimeTimer) {
    clearInterval(realtimeTimer)
  }
})
</script>

<style scoped>
.dashboard-container {
  padding: 20px;
  background: #f5f7fa;
  min-height: 100vh;
}

.dashboard-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.dashboard-title {
  font-size: 24px;
  font-weight: 600;
  color: #303133;
  margin: 0;
}

.dashboard-actions {
  display: flex;
  gap: 12px;
}

.stats-row {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20px;
  margin-bottom: 20px;
}

.realtime-row {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 16px;
  margin-bottom: 20px;
}

.realtime-card {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 8px;
  padding: 16px;
  color: #fff;
  text-align: center;
}

.realtime-title {
  font-size: 12px;
  opacity: 0.8;
  margin-bottom: 8px;
}

.realtime-value {
  font-size: 24px;
  font-weight: 600;
}

.charts-row {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 20px;
  margin-bottom: 20px;
}

.chart-card {
  border-radius: 8px;
}

@media (max-width: 1200px) {
  .stats-row {
    grid-template-columns: repeat(2, 1fr);
  }

  .realtime-row {
    grid-template-columns: repeat(3, 1fr);
  }

  .charts-row {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 768px) {
  .stats-row {
    grid-template-columns: 1fr;
  }

  .realtime-row {
    grid-template-columns: repeat(2, 1fr);
  }

  .dashboard-header {
    flex-direction: column;
    gap: 16px;
    align-items: flex-start;
  }
}
</style>

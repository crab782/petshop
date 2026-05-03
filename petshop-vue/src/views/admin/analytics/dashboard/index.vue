<template>
  <div class="p-5 bg-gray-50 min-h-screen">
    <div class="flex justify-between items-center mb-5">
      <h2 class="text-2xl font-semibold text-gray-800 m-0">数据分析平台</h2>
      <div class="flex gap-3">
        <div class="flex gap-2 items-center">
          <input
            v-model="startDate"
            type="date"
            class="flex h-10 rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          />
          <span class="text-gray-500">至</span>
          <input
            v-model="endDate"
            type="date"
            class="flex h-10 rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          />
        </div>
        <Button @click="refreshData">
          <RefreshCw class="w-4 h-4 mr-2" />
          刷新
        </Button>
      </div>
    </div>

    <div v-if="loading" class="flex justify-center items-center py-20">
      <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
    </div>

    <div v-else class="dashboard-content">
      <div class="grid grid-cols-4 gap-5 mb-5 max-[1200px]:grid-cols-2 max-[768px]:grid-cols-1">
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

      <div class="grid grid-cols-5 gap-4 mb-5 max-[1200px]:grid-cols-3 max-[768px]:grid-cols-2">
        <div class="bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg p-4 text-white text-center">
          <div class="text-xs opacity-80 mb-2">实时在线用户</div>
          <div class="text-2xl font-semibold">{{ realtimeMetrics?.onlineUsers || 0 }}</div>
        </div>
        <div class="bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg p-4 text-white text-center">
          <div class="text-xs opacity-80 mb-2">待处理订单</div>
          <div class="text-2xl font-semibold">{{ realtimeMetrics?.pendingOrders || 0 }}</div>
        </div>
        <div class="bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg p-4 text-white text-center">
          <div class="text-xs opacity-80 mb-2">今日收入</div>
          <div class="text-2xl font-semibold">{{ formatMoney(realtimeMetrics?.todayRevenue || 0) }}</div>
        </div>
        <div class="bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg p-4 text-white text-center">
          <div class="text-xs opacity-80 mb-2">今日订单</div>
          <div class="text-2xl font-semibold">{{ realtimeMetrics?.todayOrders || 0 }}</div>
        </div>
        <div class="bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg p-4 text-white text-center">
          <div class="text-xs opacity-80 mb-2">进行中服务</div>
          <div class="text-2xl font-semibold">{{ realtimeMetrics?.activeServices || 0 }}</div>
        </div>
      </div>

      <div class="grid grid-cols-2 gap-5 mb-5 max-[1200px]:grid-cols-1">
        <Card>
          <CardHeader>
            <CardTitle class="text-lg">订单趋势</CardTitle>
          </CardHeader>
          <CardContent>
            <BaseChart
              chart-type="line"
              :data="orderTrendData"
              height="300px"
            />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle class="text-lg">收入分布</CardTitle>
          </CardHeader>
          <CardContent>
            <BaseChart
              chart-type="pie"
              :data="revenueDistributionData"
              height="300px"
            />
          </CardContent>
        </Card>
      </div>

      <div class="grid grid-cols-2 gap-5 mb-5 max-[1200px]:grid-cols-1">
        <Card>
          <CardHeader>
            <CardTitle class="text-lg">店铺销售排行</CardTitle>
          </CardHeader>
          <CardContent>
            <BaseChart
              chart-type="bar"
              :data="shopRankingData"
              height="300px"
            />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle class="text-lg">用户活跃热力图</CardTitle>
          </CardHeader>
          <CardContent>
            <BaseChart
              chart-type="heatmap"
              :data="heatmapData"
              height="300px"
            />
          </CardContent>
        </Card>
      </div>

      <div class="grid grid-cols-2 gap-5 max-[1200px]:grid-cols-1">
        <Card>
          <CardHeader>
            <CardTitle class="text-lg">转化漏斗</CardTitle>
          </CardHeader>
          <CardContent>
            <BaseChart
              chart-type="funnel"
              :data="funnelData"
              height="300px"
            />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle class="text-lg">服务满意度</CardTitle>
          </CardHeader>
          <CardContent>
            <BaseChart
              chart-type="radar"
              :data="satisfactionData"
              height="300px"
            />
          </CardContent>
        </Card>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { RefreshCw } from 'lucide-vue-next'
import BaseChart from '@/components/charts/BaseChart.vue'
import StatCard from '@/components/charts/StatCard.vue'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import {
  getDashboardStats,
  getRealtimeMetrics,
  type DashboardStats,
  type RealtimeMetrics
} from '@/api/analytics'

const loading = ref(false)
const startDate = ref(new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0])
const endDate = ref(new Date().toISOString().split('T')[0])
const dashboardStats = ref<DashboardStats>()
const realtimeMetrics = ref<RealtimeMetrics>()

let realtimeTimer: ReturnType<typeof setInterval> | null = null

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
    const response = await getDashboardStats(
      startDate.value,
      endDate.value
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

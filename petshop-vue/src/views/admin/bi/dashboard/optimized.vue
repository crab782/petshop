<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed } from 'vue'
import { toast } from 'sonner'
import {
  Users,
  DollarSign,
  ShoppingCart,
  Store,
  TrendingUp,
  BarChart3,
  AlertTriangle,
  Clock,
  ArrowUpRight,
  ArrowDownRight
} from 'lucide-vue-next'
import type { EChartsOption } from 'echarts'
import * as echarts from 'echarts'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import {
  getKeyMetrics,
  getRevenueTrend,
  getOrderTrend,
  getUserTrend,
  getServiceRanking,
  getProductRanking,
  getAlerts,
  getRealtimeData
} from '@/api/bi/dashboard'
import type {
  KeyMetrics,
  TrendAnalysis,
  RankingItem,
  AlertInfo
} from '@/api/bi/dashboard'

const loading = ref(false)
const metricsLoading = ref(false)
const chartVisible = ref({
  revenue: false,
  order: false,
  user: false
})

const keyMetrics = ref<KeyMetrics | null>(null)

let revenueChartInstance: echarts.ECharts | null = null
let orderChartInstance: echarts.ECharts | null = null
let userChartInstance: echarts.ECharts | null = null

const revenueTrendData = ref<TrendAnalysis | null>(null)
const orderTrendData = ref<TrendAnalysis | null>(null)
const userTrendData = ref<TrendAnalysis | null>(null)

const serviceRanking = ref<RankingItem[]>([])
const productRanking = ref<RankingItem[]>([])

const alerts = ref<AlertInfo[]>([])

const realtimeData = ref<{
  currentOnlineUsers: number
  currentOrders: number
  currentRevenue: number
  pendingAppointments: number
  lastUpdated: string
} | null>(null)

const dateRange = ref<[string, string]>([
  new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
  new Date().toISOString().split('T')[0]
])

let refreshTimer: number | null = null
let observers: IntersectionObserver[] = []

const metricCards = computed(() => [
  {
    title: '总用户数',
    value: keyMetrics.value?.totalUsers.toLocaleString() || '-',
    growth: keyMetrics.value?.userGrowthRate || 0,
    icon: Users,
    color: '#3b82f6'
  },
  {
    title: '总营收',
    value: keyMetrics.value?.totalRevenue.toLocaleString() || '-',
    growth: keyMetrics.value?.revenueGrowthRate || 0,
    icon: DollarSign,
    color: '#22c55e'
  },
  {
    title: '总订单数',
    value: keyMetrics.value?.totalOrders.toLocaleString() || '-',
    growth: keyMetrics.value?.orderGrowthRate || 0,
    icon: ShoppingCart,
    color: '#f59e0b'
  },
  {
    title: '商家总数',
    value: keyMetrics.value?.totalMerchants.toLocaleString() || '-',
    growth: keyMetrics.value?.merchantGrowthRate || 0,
    icon: Store,
    color: '#ef4444'
  },
  {
    title: '平均订单价值',
    value: keyMetrics.value?.avgOrderValue != null ? `¥${keyMetrics.value.avgOrderValue.toFixed(2)}` : '-',
    growth: 0,
    icon: BarChart3,
    color: '#6b7280'
  },
  {
    title: '客户满意度',
    value: keyMetrics.value?.customerSatisfaction != null ? `${keyMetrics.value.customerSatisfaction * 100}%` : '-',
    growth: 0,
    icon: TrendingUp,
    color: '#14b8a6'
  }
])

const getOptimizedChartOption = (type: string): EChartsOption => {
  const commonOption: EChartsOption = {
    animation: true,
    animationDuration: 1000,
    progressive: 1000,
    large: true,
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      }
    },
    legend: {
      bottom: 0
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '10%',
      top: '3%',
      containLabel: true
    }
  }

  if (type === 'revenue') {
    return {
      ...commonOption,
      legend: {
        ...commonOption.legend,
        data: ['服务收入', '商品收入', '总收入']
      },
      xAxis: {
        type: 'category',
        data: []
      },
      yAxis: {
        type: 'value',
        axisLabel: {
          formatter: '¥{value}'
        }
      },
      series: [
        {
          name: '服务收入',
          type: 'line',
          smooth: true,
          data: [],
          areaStyle: { opacity: 0.1 }
        },
        {
          name: '商品收入',
          type: 'line',
          smooth: true,
          data: [],
          areaStyle: { opacity: 0.1 }
        },
        {
          name: '总收入',
          type: 'line',
          smooth: true,
          data: [],
          itemStyle: { color: '#3b82f6' },
          lineStyle: { width: 3 }
        }
      ]
    }
  }

  if (type === 'order') {
    return {
      ...commonOption,
      legend: {
        ...commonOption.legend,
        data: ['完成订单', '取消订单', '总订单']
      },
      xAxis: {
        type: 'category',
        data: []
      },
      yAxis: {
        type: 'value'
      },
      series: [
        {
          name: '完成订单',
          type: 'bar',
          data: [],
          itemStyle: { color: '#22c55e' }
        },
        {
          name: '取消订单',
          type: 'bar',
          data: [],
          itemStyle: { color: '#ef4444' }
        },
        {
          name: '总订单',
          type: 'line',
          smooth: true,
          data: [],
          itemStyle: { color: '#3b82f6' },
          yAxisIndex: 0
        }
      ]
    }
  }

  if (type === 'user') {
    return {
      ...commonOption,
      legend: {
        ...commonOption.legend,
        data: ['活跃用户', '新增用户', '总用户']
      },
      xAxis: {
        type: 'category',
        data: []
      },
      yAxis: {
        type: 'value'
      },
      series: [
        {
          name: '活跃用户',
          type: 'bar',
          data: [],
          itemStyle: { color: '#14b8a6' }
        },
        {
          name: '新增用户',
          type: 'bar',
          data: [],
          itemStyle: { color: '#6b7280' }
        },
        {
          name: '总用户',
          type: 'line',
          smooth: true,
          data: [],
          itemStyle: { color: '#3b82f6' }
        }
      ]
    }
  }

  return commonOption
}

const setupLazyChart = (chartId: string, chartType: string, initFn: () => void) => {
  const element = document.getElementById(chartId)
  if (!element) return

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          chartVisible.value[chartType as keyof typeof chartVisible.value] = true
          initFn()
          observer.disconnect()
        }
      })
    },
    {
      rootMargin: '100px',
      threshold: 0.1
    }
  )

  observer.observe(element)
  observers.push(observer)
}

const initRevenueChart = () => {
  const chartDom = document.getElementById('revenue-chart')
  if (!chartDom || revenueChartInstance) return

  revenueChartInstance = echarts.init(chartDom, undefined, {
    renderer: 'canvas',
    devicePixelRatio: window.devicePixelRatio
  })

  revenueChartInstance.setOption(getOptimizedChartOption('revenue'))
}

const initOrderChart = () => {
  const chartDom = document.getElementById('order-chart')
  if (!chartDom || orderChartInstance) return

  orderChartInstance = echarts.init(chartDom, undefined, {
    renderer: 'canvas',
    devicePixelRatio: window.devicePixelRatio
  })

  orderChartInstance.setOption(getOptimizedChartOption('order'))
}

const initUserChart = () => {
  const chartDom = document.getElementById('user-chart')
  if (!chartDom || userChartInstance) return

  userChartInstance = echarts.init(chartDom, undefined, {
    renderer: 'canvas',
    devicePixelRatio: window.devicePixelRatio
  })

  userChartInstance.setOption(getOptimizedChartOption('user'))
}

const loadKeyMetrics = async () => {
  try {
    metricsLoading.value = true
    const data = await getKeyMetrics({
      startDate: dateRange.value[0],
      endDate: dateRange.value[1],
      comparePeriod: true
    })
    keyMetrics.value = data
  } catch (error) {
    console.error('加载关键指标失败:', error)
    toast.error('加载关键指标失败')
  } finally {
    metricsLoading.value = false
  }
}

const loadRevenueTrend = async () => {
  try {
    const data = await getRevenueTrend({
      startDate: dateRange.value[0],
      endDate: dateRange.value[1],
      timeUnit: 'day'
    })
    revenueTrendData.value = data.totalRevenue

    if (revenueChartInstance) {
      revenueChartInstance.setOption({
        xAxis: {
          data: data.totalRevenue.data.map((item: any) => item.date)
        },
        series: [
          {
            name: '服务收入',
            data: data.serviceRevenue?.data.map((item: any) => item.value) || []
          },
          {
            name: '商品收入',
            data: data.productRevenue?.data.map((item: any) => item.value) || []
          },
          {
            name: '总收入',
            data: data.totalRevenue.data.map((item: any) => item.value)
          }
        ]
      })
    }
  } catch (error) {
    console.error('加载营收趋势失败:', error)
  }
}

const loadOrderTrend = async () => {
  try {
    const data = await getOrderTrend({
      startDate: dateRange.value[0],
      endDate: dateRange.value[1],
      timeUnit: 'day'
    })
    orderTrendData.value = data.totalOrders

    if (orderChartInstance) {
      orderChartInstance.setOption({
        xAxis: {
          data: data.totalOrders.data.map((item: any) => item.date)
        },
        series: [
          {
            name: '完成订单',
            data: data.completedOrders?.data.map((item: any) => item.value) || []
          },
          {
            name: '取消订单',
            data: data.cancelledOrders?.data.map((item: any) => item.value) || []
          },
          {
            name: '总订单',
            data: data.totalOrders.data.map((item: any) => item.value)
          }
        ]
      })
    }
  } catch (error) {
    console.error('加载订单趋势失败:', error)
  }
}

const loadUserTrend = async () => {
  try {
    const data = await getUserTrend({
      startDate: dateRange.value[0],
      endDate: dateRange.value[1],
      timeUnit: 'day'
    })
    userTrendData.value = data.totalUsers

    if (userChartInstance) {
      userChartInstance.setOption({
        xAxis: {
          data: data.totalUsers.data.map((item: any) => item.date)
        },
        series: [
          {
            name: '活跃用户',
            data: data.activeUsers?.data.map((item: any) => item.value) || []
          },
          {
            name: '新增用户',
            data: data.newUsers?.data.map((item: any) => item.value) || []
          },
          {
            name: '总用户',
            data: data.totalUsers.data.map((item: any) => item.value)
          }
        ]
      })
    }
  } catch (error) {
    console.error('加载用户趋势失败:', error)
  }
}

const loadServiceRanking = async () => {
  try {
    const data = await getServiceRanking({
      startDate: dateRange.value[0],
      endDate: dateRange.value[1],
      limit: 10,
      sortBy: 'revenue'
    })
    serviceRanking.value = data
  } catch (error) {
    console.error('加载服务排行榜失败:', error)
  }
}

const loadProductRanking = async () => {
  try {
    const data = await getProductRanking({
      startDate: dateRange.value[0],
      endDate: dateRange.value[1],
      limit: 10,
      sortBy: 'sales'
    })
    productRanking.value = data
  } catch (error) {
    console.error('加载商品排行榜失败:', error)
  }
}

const loadAlerts = async () => {
  try {
    const data = await getAlerts({
      status: 'active',
      limit: 5
    })
    alerts.value = data
  } catch (error) {
    console.error('加载预警信息失败:', error)
  }
}

const loadRealtimeData = async () => {
  try {
    const data = await getRealtimeData()
    realtimeData.value = data
  } catch (error) {
    console.error('加载实时数据失败:', error)
  }
}

const loadAllData = async () => {
  loading.value = true
  try {
    await Promise.all([
      loadKeyMetrics(),
      loadRevenueTrend(),
      loadOrderTrend(),
      loadUserTrend(),
      loadServiceRanking(),
      loadProductRanking(),
      loadAlerts(),
      loadRealtimeData()
    ])
  } catch (error) {
    console.error('加载数据失败:', error)
    toast.error('加载数据失败')
  } finally {
    loading.value = false
  }
}

const handleResize = () => {
  revenueChartInstance?.resize()
  orderChartInstance?.resize()
  userChartInstance?.resize()
}

const setupAutoRefresh = () => {
  refreshTimer = window.setInterval(() => {
    loadRealtimeData()
  }, 30000)
}

const formatGrowth = (value: number) => {
  const formatted = (value * 100).toFixed(2)
  return value >= 0 ? `+${formatted}%` : `${formatted}%`
}

const getGrowthColor = (value: number) => {
  if (value > 0) return 'text-green-600'
  if (value < 0) return 'text-red-600'
  return 'text-gray-500'
}

const getAlertLevelColor = (level: string) => {
  const colors: Record<string, string> = {
    low: 'bg-gray-500',
    medium: 'bg-yellow-500',
    high: 'bg-red-500',
    critical: 'bg-purple-600'
  }
  return colors[level] || 'bg-gray-500'
}

const getAlertLevelText = (level: string) => {
  const texts: Record<string, string> = {
    low: '低',
    medium: '中',
    high: '高',
    critical: '严重'
  }
  return texts[level] || level
}

const getRankBadgeVariant = (index: number) => {
  if (index === 0) return 'bg-yellow-500'
  if (index === 1) return 'bg-blue-500'
  if (index === 2) return 'bg-green-500'
  return 'bg-gray-400'
}

onMounted(async () => {
  setupLazyChart('revenue-chart', 'revenue', initRevenueChart)
  setupLazyChart('order-chart', 'order', initOrderChart)
  setupLazyChart('user-chart', 'user', initUserChart)

  await loadAllData()
  setupAutoRefresh()
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  if (refreshTimer) {
    window.clearInterval(refreshTimer)
  }

  observers.forEach((observer) => observer.disconnect())
  observers = []

  revenueChartInstance?.dispose()
  orderChartInstance?.dispose()
  userChartInstance?.dispose()
  window.removeEventListener('resize', handleResize)
})
</script>

<template>
  <div class="p-6">
    <div class="flex justify-between items-center mb-6">
      <h2 class="text-2xl font-bold text-gray-900">BI 数据看板 (优化版)</h2>
      <div class="flex gap-3 items-center">
        <div class="flex gap-2 items-center">
          <Input
            type="date"
            v-model="dateRange[0]"
            class="w-36"
          />
          <span class="text-gray-500">至</span>
          <Input
            type="date"
            v-model="dateRange[1]"
            class="w-36"
          />
        </div>
        <Button @click="loadRealtimeData" :disabled="loading">
          <Clock class="w-4 h-4 mr-2" />
          刷新
        </Button>
      </div>
    </div>

    <Card class="mb-6">
      <CardHeader class="pb-2">
        <div class="flex justify-between items-center">
          <div class="flex items-center gap-2">
            <TrendingUp class="w-5 h-5 text-blue-500" />
            <CardTitle class="text-lg">实时数据</CardTitle>
          </div>
          <Badge v-if="realtimeData" variant="outline" class="bg-green-50 text-green-700 border-green-200">
            更新于 {{ new Date(realtimeData.lastUpdated).toLocaleTimeString() }}
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div class="text-center p-4">
            <div class="text-sm text-gray-500 mb-2">当前在线用户</div>
            <div class="text-2xl font-bold text-blue-500">{{ realtimeData?.currentOnlineUsers || '-' }}</div>
          </div>
          <div class="text-center p-4">
            <div class="text-sm text-gray-500 mb-2">当前订单数</div>
            <div class="text-2xl font-bold text-blue-500">{{ realtimeData?.currentOrders || '-' }}</div>
          </div>
          <div class="text-center p-4">
            <div class="text-sm text-gray-500 mb-2">当前营收</div>
            <div class="text-2xl font-bold text-blue-500">¥{{ realtimeData?.currentRevenue.toLocaleString() || '-' }}</div>
          </div>
          <div class="text-center p-4">
            <div class="text-sm text-gray-500 mb-2">待处理预约</div>
            <div class="text-2xl font-bold text-blue-500">{{ realtimeData?.pendingAppointments || '-' }}</div>
          </div>
        </div>
      </CardContent>
    </Card>

    <Card class="mb-6">
      <CardContent class="pt-6">
        <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          <div
            v-for="metric in metricCards"
            :key="metric.title"
            class="flex items-center p-4 rounded-lg hover:shadow-md transition-all hover:-translate-y-0.5"
          >
            <div
              class="w-16 h-16 rounded-xl flex items-center justify-center mr-4 shrink-0"
              :style="{ backgroundColor: metric.color + '20' }"
            >
              <component :is="metric.icon" class="w-8 h-8" :style="{ color: metric.color }" />
            </div>
            <div class="flex-1">
              <div class="text-2xl font-bold text-gray-900 mb-1">{{ metric.value }}</div>
              <div class="text-sm text-gray-500 mb-1">{{ metric.title }}</div>
              <div
                v-if="metric.growth !== undefined"
                class="flex items-center gap-1 text-sm font-medium"
                :class="getGrowthColor(metric.growth)"
              >
                <ArrowUpRight v-if="metric.growth > 0" class="w-4 h-4" />
                <ArrowDownRight v-else-if="metric.growth < 0" class="w-4 h-4" />
                {{ formatGrowth(metric.growth) }}
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>

    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
      <Card>
        <CardHeader>
          <div class="flex items-center gap-2">
            <DollarSign class="w-5 h-5 text-gray-600" />
            <CardTitle>营收趋势</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div id="revenue-chart" class="w-full h-[350px] relative">
            <div v-if="!chartVisible.revenue" class="absolute inset-0 bg-gradient-to-r from-gray-100 via-gray-200 to-gray-100 bg-[length:200%_100%] animate-pulse rounded"></div>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <div class="flex items-center gap-2">
            <ShoppingCart class="w-5 h-5 text-gray-600" />
            <CardTitle>订单趋势</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div id="order-chart" class="w-full h-[350px] relative">
            <div v-if="!chartVisible.order" class="absolute inset-0 bg-gradient-to-r from-gray-100 via-gray-200 to-gray-100 bg-[length:200%_100%] animate-pulse rounded"></div>
          </div>
        </CardContent>
      </Card>
    </div>

    <Card class="mb-6">
      <CardHeader>
        <div class="flex items-center gap-2">
          <Users class="w-5 h-5 text-gray-600" />
          <CardTitle>用户趋势</CardTitle>
        </div>
      </CardHeader>
      <CardContent>
        <div id="user-chart" class="w-full h-[350px] relative">
          <div v-if="!chartVisible.user" class="absolute inset-0 bg-gradient-to-r from-gray-100 via-gray-200 to-gray-100 bg-[length:200%_100%] animate-pulse rounded"></div>
        </div>
      </CardContent>
    </Card>

    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
      <Card>
        <CardHeader>
          <div class="flex items-center gap-2">
            <BarChart3 class="w-5 h-5 text-gray-600" />
            <CardTitle>服务排行榜 TOP 10</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div class="overflow-x-auto">
            <table class="w-full">
              <thead>
                <tr class="border-b">
                  <th class="py-3 px-4 text-left text-sm font-medium text-gray-500 w-16">排名</th>
                  <th class="py-3 px-4 text-left text-sm font-medium text-gray-500">服务名称</th>
                  <th class="py-3 px-4 text-right text-sm font-medium text-gray-500">数值</th>
                  <th class="py-3 px-4 text-center text-sm font-medium text-gray-500 w-20">趋势</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(item, index) in serviceRanking" :key="index" class="border-b last:border-0">
                  <td class="py-3 px-4">
                    <span
                      class="inline-flex items-center justify-center w-6 h-6 rounded-full text-white text-xs font-medium"
                      :class="getRankBadgeVariant(index)"
                    >
                      {{ index + 1 }}
                    </span>
                  </td>
                  <td class="py-3 px-4 text-sm text-gray-900">{{ item.name }}</td>
                  <td class="py-3 px-4 text-sm text-gray-900 text-right">
                    {{ item.value.toLocaleString() }} {{ item.unit || '' }}
                  </td>
                  <td class="py-3 px-4 text-center">
                    <ArrowUpRight v-if="item.trend === 'up'" class="w-5 h-5 text-green-500 inline-block" />
                    <ArrowDownRight v-else-if="item.trend === 'down'" class="w-5 h-5 text-red-500 inline-block" />
                    <span v-else class="text-gray-400">-</span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <div class="flex items-center gap-2">
            <ShoppingCart class="w-5 h-5 text-gray-600" />
            <CardTitle>商品排行榜 TOP 10</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div class="overflow-x-auto">
            <table class="w-full">
              <thead>
                <tr class="border-b">
                  <th class="py-3 px-4 text-left text-sm font-medium text-gray-500 w-16">排名</th>
                  <th class="py-3 px-4 text-left text-sm font-medium text-gray-500">商品名称</th>
                  <th class="py-3 px-4 text-right text-sm font-medium text-gray-500">数值</th>
                  <th class="py-3 px-4 text-center text-sm font-medium text-gray-500 w-20">趋势</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(item, index) in productRanking" :key="index" class="border-b last:border-0">
                  <td class="py-3 px-4">
                    <span
                      class="inline-flex items-center justify-center w-6 h-6 rounded-full text-white text-xs font-medium"
                      :class="getRankBadgeVariant(index)"
                    >
                      {{ index + 1 }}
                    </span>
                  </td>
                  <td class="py-3 px-4 text-sm text-gray-900">{{ item.name }}</td>
                  <td class="py-3 px-4 text-sm text-gray-900 text-right">
                    {{ item.value.toLocaleString() }} {{ item.unit || '' }}
                  </td>
                  <td class="py-3 px-4 text-center">
                    <ArrowUpRight v-if="item.trend === 'up'" class="w-5 h-5 text-green-500 inline-block" />
                    <ArrowDownRight v-else-if="item.trend === 'down'" class="w-5 h-5 text-red-500 inline-block" />
                    <span v-else class="text-gray-400">-</span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>

    <Card v-if="alerts.length > 0">
      <CardHeader>
        <div class="flex justify-between items-center">
          <div class="flex items-center gap-2">
            <AlertTriangle class="w-5 h-5 text-gray-600" />
            <CardTitle>预警信息</CardTitle>
          </div>
          <Badge variant="destructive" class="rounded-full px-2">
            {{ alerts.length }}
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div class="overflow-x-auto">
          <table class="w-full">
            <thead>
              <tr class="border-b">
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-500 w-20">级别</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-500 w-28">类型</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-500">标题</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-500">描述</th>
                <th class="py-3 px-4 text-center text-sm font-medium text-gray-500 w-24">状态</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-500 w-40">时间</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(alert, index) in alerts" :key="index" class="border-b last:border-0">
                <td class="py-3 px-4">
                  <span
                    class="inline-flex items-center justify-center px-2 py-1 rounded text-xs font-medium text-white"
                    :class="getAlertLevelColor(alert.level)"
                  >
                    {{ getAlertLevelText(alert.level) }}
                  </span>
                </td>
                <td class="py-3 px-4 text-sm text-gray-900">{{ alert.type }}</td>
                <td class="py-3 px-4 text-sm text-gray-900">{{ alert.title }}</td>
                <td class="py-3 px-4 text-sm text-gray-500 truncate max-w-xs">{{ alert.message }}</td>
                <td class="py-3 px-4 text-center">
                  <Badge :variant="alert.status === 'active' ? 'destructive' : 'default'">
                    {{ alert.status === 'active' ? '活跃' : '已处理' }}
                  </Badge>
                </td>
                <td class="py-3 px-4 text-sm text-gray-500">
                  {{ new Date(alert.createdAt).toLocaleString() }}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  </div>
</template>

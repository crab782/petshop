<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed, h } from 'vue'
import { ElMessage } from 'element-plus'
import {
  User,
  Money,
  ShoppingCart,
  Shop,
  TrendCharts,
  DataAnalysis,
  Warning,
  Clock
} from '@element-plus/icons-vue'
import type { EChartsOption } from 'echarts'
import * as echarts from 'echarts'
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

// 加载状态
const loading = ref(false)
const metricsLoading = ref(false)
const chartVisible = ref({
  revenue: false,
  order: false,
  user: false
})

// 关键指标数据
const keyMetrics = ref<KeyMetrics | null>(null)

// 图表实例
let revenueChartInstance: echarts.ECharts | null = null
let orderChartInstance: echarts.ECharts | null = null
let userChartInstance: echarts.ECharts | null = null

// 图表数据
const revenueTrendData = ref<TrendAnalysis | null>(null)
const orderTrendData = ref<TrendAnalysis | null>(null)
const userTrendData = ref<TrendAnalysis | null>(null)

// 排行榜数据
const serviceRanking = ref<RankingItem[]>([])
const productRanking = ref<RankingItem[]>([])

// 预警信息
const alerts = ref<AlertInfo[]>([])

// 实时数据
const realtimeData = ref<{
  currentOnlineUsers: number
  currentOrders: number
  currentRevenue: number
  pendingAppointments: number
  lastUpdated: string
} | null>(null)

// 时间范围选择
const dateRange = ref<[string, string]>([
  new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
  new Date().toISOString().split('T')[0]
])

// 自动刷新定时器
let refreshTimer: number | null = null

// IntersectionObserver 实例
let observers: IntersectionObserver[] = []

// 指标卡片配置
const metricCards = computed(() => [
  {
    title: '总用户数',
    value: keyMetrics.value?.totalUsers.toLocaleString() || '-',
    growth: keyMetrics.value?.userGrowthRate || 0,
    icon: User,
    color: '#409EFF'
  },
  {
    title: '总营收',
    value: keyMetrics.value?.totalRevenue.toLocaleString() || '-',
    growth: keyMetrics.value?.revenueGrowthRate || 0,
    icon: Money,
    color: '#67C23A'
  },
  {
    title: '总订单数',
    value: keyMetrics.value?.totalOrders.toLocaleString() || '-',
    growth: keyMetrics.value?.orderGrowthRate || 0,
    icon: ShoppingCart,
    color: '#E6A23C'
  },
  {
    title: '商家总数',
    value: keyMetrics.value?.totalMerchants.toLocaleString() || '-',
    growth: keyMetrics.value?.merchantGrowthRate || 0,
    icon: Shop,
    color: '#F56C6C'
  },
  {
    title: '平均订单价值',
    value: `¥${keyMetrics.value?.avgOrderValue.toFixed(2)}` || '-',
    growth: 0,
    icon: DataAnalysis,
    color: '#909399'
  },
  {
    title: '客户满意度',
    value: `${(keyMetrics.value?.customerSatisfaction || 0) * 100}%` || '-',
    growth: 0,
    icon: TrendCharts,
    color: '#13C2C2'
  }
])

// 优化后的图表配置 - 使用 Canvas 渲染器
const getOptimizedChartOption = (type: string): EChartsOption => {
  const commonOption: EChartsOption = {
    animation: true,
    animationDuration: 1000,
    progressive: 1000, // 渐进式渲染
    large: true, // 大数据优化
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
          itemStyle: { color: '#409EFF' },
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
          itemStyle: { color: '#67C23A' }
        },
        {
          name: '取消订单',
          type: 'bar',
          data: [],
          itemStyle: { color: '#F56C6C' }
        },
        {
          name: '总订单',
          type: 'line',
          smooth: true,
          data: [],
          itemStyle: { color: '#409EFF' },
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
          itemStyle: { color: '#13C2C2' }
        },
        {
          name: '新增用户',
          type: 'bar',
          data: [],
          itemStyle: { color: '#909399' }
        },
        {
          name: '总用户',
          type: 'line',
          smooth: true,
          data: [],
          itemStyle: { color: '#409EFF' }
        }
      ]
    }
  }

  return commonOption
}

// 使用 IntersectionObserver 实现懒加载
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

// 初始化营收图表
const initRevenueChart = () => {
  const chartDom = document.getElementById('revenue-chart')
  if (!chartDom || revenueChartInstance) return

  revenueChartInstance = echarts.init(chartDom, undefined, {
    renderer: 'canvas',
    devicePixelRatio: window.devicePixelRatio
  })

  revenueChartInstance.setOption(getOptimizedChartOption('revenue'))
}

// 初始化订单图表
const initOrderChart = () => {
  const chartDom = document.getElementById('order-chart')
  if (!chartDom || orderChartInstance) return

  orderChartInstance = echarts.init(chartDom, undefined, {
    renderer: 'canvas',
    devicePixelRatio: window.devicePixelRatio
  })

  orderChartInstance.setOption(getOptimizedChartOption('order'))
}

// 初始化用户图表
const initUserChart = () => {
  const chartDom = document.getElementById('user-chart')
  if (!chartDom || userChartInstance) return

  userChartInstance = echarts.init(chartDom, undefined, {
    renderer: 'canvas',
    devicePixelRatio: window.devicePixelRatio
  })

  userChartInstance.setOption(getOptimizedChartOption('user'))
}

// 加载关键指标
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
    ElMessage.error('加载关键指标失败')
  } finally {
    metricsLoading.value = false
  }
}

// 加载营收趋势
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

// 加载订单趋势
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

// 加载用户趋势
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

// 加载服务排行榜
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

// 加载商品排行榜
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

// 加载预警信息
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

// 加载实时数据
const loadRealtimeData = async () => {
  try {
    const data = await getRealtimeData()
    realtimeData.value = data
  } catch (error) {
    console.error('加载实时数据失败:', error)
  }
}

// 加载所有数据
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
    ElMessage.error('加载数据失败')
  } finally {
    loading.value = false
  }
}

// 处理窗口大小变化
const handleResize = () => {
  revenueChartInstance?.resize()
  orderChartInstance?.resize()
  userChartInstance?.resize()
}

// 设置自动刷新
const setupAutoRefresh = () => {
  refreshTimer = window.setInterval(() => {
    loadRealtimeData()
  }, 30000)
}

// 格式化增长率
const formatGrowth = (value: number) => {
  const formatted = (value * 100).toFixed(2)
  return value >= 0 ? `+${formatted}%` : `${formatted}%`
}

// 获取增长率颜色
const getGrowthColor = (value: number) => {
  if (value > 0) return '#67C23A'
  if (value < 0) return '#F56C6C'
  return '#909399'
}

// 获取预警级别颜色
const getAlertLevelColor = (level: string) => {
  const colors: Record<string, string> = {
    low: '#909399',
    medium: '#E6A23C',
    high: '#F56C6C',
    critical: '#722ED1'
  }
  return colors[level] || '#909399'
}

// 获取预警级别文本
const getAlertLevelText = (level: string) => {
  const texts: Record<string, string> = {
    low: '低',
    medium: '中',
    high: '高',
    critical: '严重'
  }
  return texts[level] || level
}

onMounted(async () => {
  // 设置懒加载
  setupLazyChart('revenue-chart', 'revenue', initRevenueChart)
  setupLazyChart('order-chart', 'order', initOrderChart)
  setupLazyChart('user-chart', 'user', initUserChart)

  // 加载数据
  await loadAllData()

  // 设置自动刷新
  setupAutoRefresh()

  // 监听窗口大小变化
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  // 清除定时器
  if (refreshTimer) {
    window.clearInterval(refreshTimer)
  }

  // 断开 IntersectionObserver
  observers.forEach((observer) => observer.disconnect())
  observers = []

  // 销毁图表实例
  revenueChartInstance?.dispose()
  orderChartInstance?.dispose()
  userChartInstance?.dispose()

  // 移除事件监听
  window.removeEventListener('resize', handleResize)
})
</script>

<template>
  <div class="bi-dashboard">
    <!-- 页面标题 -->
    <div class="page-header">
      <h2 class="page-title">BI 数据看板 (优化版)</h2>
      <div class="header-actions">
        <el-date-picker
          v-model="dateRange"
          type="daterange"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          @change="loadAllData"
          :clearable="false"
        />
        <el-button
          type="primary"
          :icon="Clock"
          @click="loadRealtimeData"
          :loading="loading"
        >
          刷新
        </el-button>
      </div>
    </div>

    <!-- 实时数据面板 -->
    <el-card class="realtime-card mb-6" shadow="hover">
      <template #header>
        <div class="card-header">
          <el-icon color="#409EFF"><TrendCharts /></el-icon>
          <span>实时数据</span>
          <el-tag v-if="realtimeData" type="success" size="small">
            更新于 {{ new Date(realtimeData.lastUpdated).toLocaleTimeString() }}
          </el-tag>
        </div>
      </template>
      <el-row :gutter="24">
        <el-col :xs="24" :sm="12" :md="6">
          <div class="realtime-stat">
            <div class="stat-label">当前在线用户</div>
            <div class="stat-value">{{ realtimeData?.currentOnlineUsers || '-' }}</div>
          </div>
        </el-col>
        <el-col :xs="24" :sm="12" :md="6">
          <div class="realtime-stat">
            <div class="stat-label">当前订单数</div>
            <div class="stat-value">{{ realtimeData?.currentOrders || '-' }}</div>
          </div>
        </el-col>
        <el-col :xs="24" :sm="12" :md="6">
          <div class="realtime-stat">
            <div class="stat-label">当前营收</div>
            <div class="stat-value">¥{{ realtimeData?.currentRevenue.toLocaleString() || '-' }}</div>
          </div>
        </el-col>
        <el-col :xs="24" :sm="12" :md="6">
          <div class="realtime-stat">
            <div class="stat-label">待处理预约</div>
            <div class="stat-value">{{ realtimeData?.pendingAppointments || '-' }}</div>
          </div>
        </el-col>
      </el-row>
    </el-card>

    <!-- 关键指标卡片 -->
    <el-card class="metrics-card mb-6" shadow="hover" :loading="metricsLoading">
      <el-row :gutter="24">
        <el-col
          v-for="metric in metricCards"
          :key="metric.title"
          :xs="24"
          :sm="12"
          :md="8"
          :lg="4"
        >
          <div class="metric-item">
            <div class="metric-icon" :style="{ backgroundColor: metric.color + '20' }">
              <el-icon :size="32" :color="metric.color">
                <component :is="metric.icon" />
              </el-icon>
            </div>
            <div class="metric-info">
              <div class="metric-value">{{ metric.value }}</div>
              <div class="metric-label">{{ metric.title }}</div>
              <div
                v-if="metric.growth !== undefined"
                class="metric-growth"
                :style="{ color: getGrowthColor(metric.growth) }"
              >
                <el-icon v-if="metric.growth > 0"><TrendCharts /></el-icon>
                <el-icon v-else-if="metric.growth < 0"><TrendCharts /></el-icon>
                {{ formatGrowth(metric.growth) }}
              </div>
            </div>
          </div>
        </el-col>
      </el-row>
    </el-card>

    <!-- 图表区域 (懒加载) -->
    <el-row :gutter="24" class="mb-6">
      <el-col :xs="24" :lg="12">
        <el-card shadow="hover">
          <template #header>
            <div class="card-header">
              <span><el-icon><Money /></el-icon> 营收趋势</span>
            </div>
          </template>
          <div id="revenue-chart" class="chart-container" :style="{ height: '350px' }">
            <div v-if="!chartVisible.revenue" class="chart-skeleton"></div>
          </div>
        </el-card>
      </el-col>
      <el-col :xs="24" :lg="12">
        <el-card shadow="hover">
          <template #header>
            <div class="card-header">
              <span><el-icon><ShoppingCart /></el-icon> 订单趋势</span>
            </div>
          </template>
          <div id="order-chart" class="chart-container" :style="{ height: '350px' }">
            <div v-if="!chartVisible.order" class="chart-skeleton"></div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-card class="mb-6" shadow="hover">
      <template #header>
        <div class="card-header">
          <span><el-icon><User /></el-icon> 用户趋势</span>
        </div>
      </template>
      <div id="user-chart" class="chart-container" :style="{ height: '350px' }">
        <div v-if="!chartVisible.user" class="chart-skeleton"></div>
      </div>
    </el-card>

    <!-- 排行榜和预警区域 (使用虚拟滚动) -->
    <el-row :gutter="24" class="mb-6">
      <el-col :xs="24" :lg="12">
        <el-card shadow="hover">
          <template #header>
            <div class="card-header">
              <span><el-icon><DataAnalysis /></el-icon> 服务排行榜 TOP 10</span>
            </div>
          </template>
          <el-table :data="serviceRanking" style="width: 100%" :show-header="true">
            <el-table-column type="index" label="排名" width="60" align="center">
              <template #default="{ $index }">
                <el-tag
                  :type="$index === 0 ? 'warning' : $index === 1 ? 'primary' : $index === 2 ? 'success' : ''"
                  size="small"
                  effect="dark"
                >
                  {{ $index + 1 }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="name" label="服务名称" />
            <el-table-column prop="value" label="数值" align="right">
              <template #default="{ row }">
                {{ row.value.toLocaleString() }} {{ row.unit || '' }}
              </template>
            </el-table-column>
            <el-table-column label="趋势" width="80" align="center">
              <template #default="{ row }">
                <el-icon
                  v-if="row.trend === 'up'"
                  color="#67C23A"
                >
                  <TrendCharts />
                </el-icon>
                <el-icon
                  v-else-if="row.trend === 'down'"
                  color="#F56C6C"
                >
                  <TrendCharts />
                </el-icon>
                <span v-else>-</span>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>
      <el-col :xs="24" :lg="12">
        <el-card shadow="hover">
          <template #header>
            <div class="card-header">
              <span><el-icon><ShoppingCart /></el-icon> 商品排行榜 TOP 10</span>
            </div>
          </template>
          <el-table :data="productRanking" style="width: 100%" :show-header="true">
            <el-table-column type="index" label="排名" width="60" align="center">
              <template #default="{ $index }">
                <el-tag
                  :type="$index === 0 ? 'warning' : $index === 1 ? 'primary' : $index === 2 ? 'success' : ''"
                  size="small"
                  effect="dark"
                >
                  {{ $index + 1 }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="name" label="商品名称" />
            <el-table-column prop="value" label="数值" align="right">
              <template #default="{ row }">
                {{ row.value.toLocaleString() }} {{ row.unit || '' }}
              </template>
            </el-table-column>
            <el-table-column label="趋势" width="80" align="center">
              <template #default="{ row }">
                <el-icon
                  v-if="row.trend === 'up'"
                  color="#67C23A"
                >
                  <TrendCharts />
                </el-icon>
                <el-icon
                  v-else-if="row.trend === 'down'"
                  color="#F56C6C"
                >
                  <TrendCharts />
                </el-icon>
                <span v-else>-</span>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>
    </el-row>

    <!-- 预警信息面板 -->
    <el-card shadow="hover" v-if="alerts.length > 0">
      <template #header>
        <div class="card-header">
          <span><el-icon><Warning /></el-icon> 预警信息</span>
          <el-badge :value="alerts.length" :max="99" type="danger" />
        </div>
      </template>
      <el-table :data="alerts" style="width: 100%">
        <el-table-column label="级别" width="80" align="center">
          <template #default="{ row }">
            <el-tag :color="getAlertLevelColor(row.level)" size="small" effect="dark">
              {{ getAlertLevelText(row.level) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="type" label="类型" width="120" />
        <el-table-column prop="title" label="标题" />
        <el-table-column prop="message" label="描述" show-overflow-tooltip />
        <el-table-column label="状态" width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="row.status === 'active' ? 'danger' : 'success'" size="small">
              {{ row.status === 'active' ? '活跃' : '已处理' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="时间" width="180">
          <template #default="{ row }">
            {{ new Date(row.createdAt).toLocaleString() }}
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<style scoped>
.bi-dashboard {
  padding: 24px;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.page-title {
  font-size: 24px;
  font-weight: bold;
  color: #333;
  margin: 0;
}

.header-actions {
  display: flex;
  gap: 12px;
  align-items: center;
}

.mb-6 {
  margin-bottom: 24px;
}

.realtime-card {
  border-radius: 8px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
}

.realtime-stat {
  padding: 16px;
  text-align: center;
}

.realtime-stat .stat-label {
  font-size: 14px;
  color: #666;
  margin-bottom: 8px;
}

.realtime-stat .stat-value {
  font-size: 28px;
  font-weight: bold;
  color: #409EFF;
}

.metric-item {
  display: flex;
  align-items: center;
  padding: 16px;
  border-radius: 8px;
  transition: all 0.3s ease;
}

.metric-item:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.metric-icon {
  width: 64px;
  height: 64px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 16px;
  flex-shrink: 0;
  transition: all 0.3s ease;
}

.metric-info {
  flex: 1;
}

.metric-value {
  font-size: 28px;
  font-weight: bold;
  color: #333;
  margin-bottom: 4px;
}

.metric-label {
  font-size: 14px;
  color: #666;
  margin-bottom: 4px;
}

.metric-growth {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 13px;
  font-weight: 500;
}

.chart-container {
  width: 100%;
  position: relative;
}

.chart-skeleton {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
  background-size: 200% 100%;
  animation: skeleton-loading 1.5s infinite;
  border-radius: 4px;
}

@keyframes skeleton-loading {
  0% {
    background-position: 200% 0;
  }
  100% {
    background-position: -200% 0;
  }
}
</style>

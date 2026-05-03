<template>
  <div class="p-5">
    <Card class="mb-5">
      <div class="p-4">
        <h2 class="text-2xl font-bold text-gray-900 mb-2">数据统计</h2>
        <p class="text-sm text-gray-500">平台运营数据汇总与分析</p>
      </div>
    </Card>

    <div class="grid grid-cols-1 md:grid-cols-4 gap-5 mb-5">
      <Card class="cursor-pointer hover:shadow-lg transition-shadow" @click="navigateTo('/admin/data-statistics/users')">
        <div class="p-5 text-center">
          <div class="w-14 h-14 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Users class="w-7 h-7 text-blue-500" />
          </div>
          <h3 class="text-base font-semibold text-gray-900 mb-2">用户统计</h3>
          <p class="text-sm text-gray-500">用户增长、活跃度与画像分析</p>
        </div>
      </Card>

      <Card class="cursor-pointer hover:shadow-lg transition-shadow" @click="navigateTo('/admin/data-statistics/shops')">
        <div class="p-5 text-center">
          <div class="w-14 h-14 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Store class="w-7 h-7 text-green-500" />
          </div>
          <h3 class="text-base font-semibold text-gray-900 mb-2">店铺统计</h3>
          <p class="text-sm text-gray-500">店铺增长、状态与地区分布</p>
        </div>
      </Card>

      <Card class="cursor-pointer hover:shadow-lg transition-shadow" @click="navigateTo('/admin/data-statistics/orders')">
        <div class="p-5 text-center">
          <div class="w-14 h-14 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <ShoppingCart class="w-7 h-7 text-purple-500" />
          </div>
          <h3 class="text-base font-semibold text-gray-900 mb-2">订单统计</h3>
          <p class="text-sm text-gray-500">订单数量、状态与类型分析</p>
        </div>
      </Card>

      <Card class="cursor-pointer hover:shadow-lg transition-shadow" @click="navigateTo('/admin/data-statistics/revenue')">
        <div class="p-5 text-center">
          <div class="w-14 h-14 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <DollarSign class="w-7 h-7 text-yellow-500" />
          </div>
          <h3 class="text-base font-semibold text-gray-900 mb-2">收益统计</h3>
          <p class="text-sm text-gray-500">收益趋势、构成与退款分析</p>
        </div>
      </Card>
    </div>

    <div class="mb-5">
      <Card>
        <div class="p-4 border-b">
          <h3 class="text-base font-semibold text-gray-900">核心数据概览</h3>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 p-5">
          <div class="text-center">
            <div class="text-sm text-gray-500 mb-2">总用户数</div>
            <div class="text-3xl font-bold text-blue-500">{{ overview.totalUsers }}</div>
            <div class="text-xs text-gray-500 mt-2">今日新增 {{ overview.newUsersToday }}</div>
          </div>
          <div class="text-center">
            <div class="text-sm text-gray-500 mb-2">营业店铺</div>
            <div class="text-3xl font-bold text-green-500">{{ overview.activeShops }}</div>
            <div class="text-xs text-gray-500 mt-2">总店铺 {{ overview.totalShops }} 家</div>
          </div>
          <div class="text-center">
            <div class="text-sm text-gray-500 mb-2">今日订单</div>
            <div class="text-3xl font-bold text-purple-500">{{ overview.todayOrders }}</div>
            <div class="text-xs text-gray-500 mt-2">完成率 {{ overview.orderCompletionRate }}%</div>
          </div>
          <div class="text-center">
            <div class="text-sm text-gray-500 mb-2">今日收益</div>
            <div class="text-3xl font-bold text-yellow-500">¥{{ overview.todayRevenue.toFixed(2) }}</div>
            <div class="text-xs text-gray-500 mt-2">较昨日 {{ overview.revenueChange }}%</div>
          </div>
        </div>
      </Card>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
      <Card>
        <div class="p-4 border-b">
          <h3 class="text-base font-semibold text-gray-900">近7日用户增长</h3>
        </div>
        <div ref="userGrowthChartRef" class="w-full" style="height: 300px"></div>
      </Card>

      <Card>
        <div class="p-4 border-b">
          <h3 class="text-base font-semibold text-gray-900">近7日订单趋势</h3>
        </div>
        <div ref="orderTrendChartRef" class="w-full" style="height: 300px"></div>
      </Card>
    </div>

    <div class="mb-5">
      <Card>
        <div class="p-4 border-b">
          <h3 class="text-base font-semibold text-gray-900">快捷操作</h3>
        </div>
        <div class="grid grid-cols-2 md:grid-cols-4 gap-4 p-5">
          <Button class="h-20 flex-col gap-2" variant="outline" @click="navigateTo('/admin/data-statistics/users')">
            <Users class="w-5 h-5" />
            <span>查看用户统计</span>
          </Button>
          <Button class="h-20 flex-col gap-2" variant="outline" @click="navigateTo('/admin/data-statistics/shops')">
            <Store class="w-5 h-5" />
            <span>查看店铺统计</span>
          </Button>
          <Button class="h-20 flex-col gap-2" variant="outline" @click="navigateTo('/admin/data-statistics/orders')">
            <ShoppingCart class="w-5 h-5" />
            <span>查看订单统计</span>
          </Button>
          <Button class="h-20 flex-col gap-2" variant="outline" @click="navigateTo('/admin/data-statistics/revenue')">
            <DollarSign class="w-5 h-5" />
            <span>查看收益统计</span>
          </Button>
        </div>
      </Card>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { useRouter } from 'vue-router'
import * as echarts from 'echarts'
import type { EChartsOption } from 'echarts'
import { Users, Store, ShoppingCart, DollarSign } from 'lucide-vue-next'
import { getOverviewData, getUserGrowthTrend, getOrderTrend, type OverviewData } from '@/api/admin/dataStatistics'
import Card from '@/components/ui/card/Card.vue'
import Button from '@/components/ui/button/Button.vue'

const router = useRouter()
const userGrowthChartRef = ref<HTMLElement>()
const orderTrendChartRef = ref<HTMLElement>()

let userGrowthChart: echarts.ECharts | null = null
let orderTrendChart: echarts.ECharts | null = null

const overview = ref<OverviewData>({
  totalUsers: 0,
  newUsersToday: 0,
  activeShops: 0,
  totalShops: 0,
  todayOrders: 0,
  orderCompletionRate: 0,
  todayRevenue: 0,
  revenueChange: 0
})

const navigateTo = (path: string) => {
  router.push(path)
}

const loadOverviewData = async () => {
  try {
    overview.value = await getOverviewData()
  } catch {
    console.error('加载概览数据失败')
  }
}

const initUserGrowthChart = async () => {
  if (!userGrowthChartRef.value) return
  
  try {
    const trendData = await getUserGrowthTrend(7)
    
    if (!userGrowthChart) {
      userGrowthChart = echarts.init(userGrowthChartRef.value)
    }
    
    const option: EChartsOption = {
      tooltip: { trigger: 'axis' },
      grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
      xAxis: { type: 'category', data: trendData.map(item => item.date) },
      yAxis: { type: 'value' },
      series: [{
        name: '新增用户',
        type: 'line',
        smooth: true,
        data: trendData.map(item => item.count),
        itemStyle: { color: '#3b82f6' },
        lineStyle: { width: 3 },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(59, 130, 246, 0.3)' },
            { offset: 1, color: 'rgba(59, 130, 246, 0.1)' }
          ])
        }
      }]
    }
    
    userGrowthChart.setOption(option)
  } catch {
    console.error('初始化用户增长图表失败')
  }
}

const initOrderTrendChart = async () => {
  if (!orderTrendChartRef.value) return
  
  try {
    const trendData = await getOrderTrend(7)
    
    if (!orderTrendChart) {
      orderTrendChart = echarts.init(orderTrendChartRef.value)
    }
    
    const option: EChartsOption = {
      tooltip: { trigger: 'axis' },
      grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
      xAxis: { type: 'category', data: trendData.map(item => item.date) },
      yAxis: { type: 'value' },
      series: [{
        name: '订单数',
        type: 'bar',
        data: trendData.map(item => item.count),
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: '#83bff6' },
            { offset: 0.5, color: '#188df0' },
            { offset: 1, color: '#188df0' }
          ])
        }
      }]
    }
    
    orderTrendChart.setOption(option)
  } catch {
    console.error('初始化订单趋势图表失败')
  }
}

const handleResize = () => {
  userGrowthChart?.resize()
  orderTrendChart?.resize()
}

onMounted(() => {
  loadOverviewData()
  initUserGrowthChart()
  initOrderTrendChart()
  window.addEventListener('resize', handleResize)
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', handleResize)
  userGrowthChart?.dispose()
  orderTrendChart?.dispose()
})
</script>

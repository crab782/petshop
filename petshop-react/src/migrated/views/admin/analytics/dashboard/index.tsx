// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/analytics/dashboard/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, computed, onMounted, onUnmounted } from '@/migration/compat'
import { RefreshCw } from '@/migration/compat/icons'
import { BaseChart } from '@/components/charts/BaseChart'
import { StatCard } from '@/components/StatCard'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import {
  getDashboardStats,
  getRealtimeMetrics,
  type DashboardStats,
  type RealtimeMetrics
} from '@/api/analytics'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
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
  return Number(num ?? 0).toLocaleString()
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

    return { __jsx: () => (
<div className={"vs-vmqdum p-5 bg-gray-50 min-h-screen"}><div className={"flex justify-between items-center mb-5"}><h2 className={"text-2xl font-semibold text-gray-800 m-0"}>数据分析平台</h2>
<div className={"flex gap-3"}><div className={"flex gap-2 items-center"}><input className={"flex h-10 rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"} type={"date"} />
<span className={"text-gray-500"}>至</span>
<input className={"flex h-10 rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"} type={"date"} /></div>
<Button onClick={refreshData}><RefreshCw className={"w-4 h-4 mr-2"} />
 刷新 </Button></div></div>
<div className={"flex justify-center items-center py-20"}><div className={"animate-spin rounded-full h-8 w-8 border-b-2 border-primary"} /></div>
null</div>
    ) }
  })
  return __vm.__jsx()
}

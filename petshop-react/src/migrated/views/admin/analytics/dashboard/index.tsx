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

    return { __jsx: () => (
<div className={"vs-vmqdum p-5 bg-gray-50 min-h-screen"}><div className={"flex justify-between items-center mb-5"}><h2 className={"text-2xl font-semibold text-gray-800 m-0"}>数据分析平台</h2>
<div className={"flex gap-3"}><div className={"flex gap-2 items-center"}><input className={"flex h-10 rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"} value={startDate.value ?? ''} onChange={(e) => { startDate.value = e.target.value }} type={"date"} />
<span className={"text-gray-500"}>至</span>
<input className={"flex h-10 rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"} value={endDate.value ?? ''} onChange={(e) => { endDate.value = e.target.value }} type={"date"} /></div>
<Button onClick={refreshData}><RefreshCw className={"w-4 h-4 mr-2"} />
 刷新 </Button></div></div>
{loading.value ? (<div className={"flex justify-center items-center py-20"}><div className={"animate-spin rounded-full h-8 w-8 border-b-2 border-primary"} /></div>) : (<div className={"dashboard-content"}><div className={"grid grid-cols-4 gap-5 mb-5 max-[1200px]:grid-cols-2 max-[768px]:grid-cols-1"}><StatCard title={"总订单数"} value={dashboardStats.value?.totalOrders || 0} unit={"单"} trendDirection={orderTrend.value} trendPercentage={orderTrendPercent.value} />
<StatCard title={"总收入"} value={dashboardStats.value?.totalRevenue || 0} unit={"元"} formatter={formatMoney} trendDirection={revenueTrend.value} trendPercentage={revenueTrendPercent.value} />
<StatCard title={"新增用户"} value={dashboardStats.value?.newUsers || 0} unit={"人"} trendDirection={userTrend.value} trendPercentage={userTrendPercent.value} />
<StatCard title={"转化率"} value={(dashboardStats.value?.conversionRate || 0) * 100} unit={"%"} formatter={formatPercent} /></div>
<div className={"grid grid-cols-5 gap-4 mb-5 max-[1200px]:grid-cols-3 max-[768px]:grid-cols-2"}><div className={"bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg p-4 text-white text-center"}><div className={"text-xs opacity-80 mb-2"}>实时在线用户</div>
<div className={"text-2xl font-semibold"}>{realtimeMetrics.value?.onlineUsers || 0}</div></div>
<div className={"bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg p-4 text-white text-center"}><div className={"text-xs opacity-80 mb-2"}>待处理订单</div>
<div className={"text-2xl font-semibold"}>{realtimeMetrics.value?.pendingOrders || 0}</div></div>
<div className={"bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg p-4 text-white text-center"}><div className={"text-xs opacity-80 mb-2"}>今日收入</div>
<div className={"text-2xl font-semibold"}>{formatMoney(realtimeMetrics.value?.todayRevenue || 0)}</div></div>
<div className={"bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg p-4 text-white text-center"}><div className={"text-xs opacity-80 mb-2"}>今日订单</div>
<div className={"text-2xl font-semibold"}>{realtimeMetrics.value?.todayOrders || 0}</div></div>
<div className={"bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg p-4 text-white text-center"}><div className={"text-xs opacity-80 mb-2"}>进行中服务</div>
<div className={"text-2xl font-semibold"}>{realtimeMetrics.value?.activeServices || 0}</div></div></div>
<div className={"grid grid-cols-2 gap-5 mb-5 max-[1200px]:grid-cols-1"}><Card ><CardHeader ><CardTitle className={"text-lg"}>订单趋势</CardTitle></CardHeader>
<CardContent ><BaseChart chart-type={"line"} data={orderTrendData.value} height={"300px"} /></CardContent></Card>
<Card ><CardHeader ><CardTitle className={"text-lg"}>收入分布</CardTitle></CardHeader>
<CardContent ><BaseChart chart-type={"pie"} data={revenueDistributionData.value} height={"300px"} /></CardContent></Card></div>
<div className={"grid grid-cols-2 gap-5 mb-5 max-[1200px]:grid-cols-1"}><Card ><CardHeader ><CardTitle className={"text-lg"}>店铺销售排行</CardTitle></CardHeader>
<CardContent ><BaseChart chart-type={"bar"} data={shopRankingData.value} height={"300px"} /></CardContent></Card>
<Card ><CardHeader ><CardTitle className={"text-lg"}>用户活跃热力图</CardTitle></CardHeader>
<CardContent ><BaseChart chart-type={"heatmap"} data={heatmapData.value} height={"300px"} /></CardContent></Card></div>
<div className={"grid grid-cols-2 gap-5 max-[1200px]:grid-cols-1"}><Card ><CardHeader ><CardTitle className={"text-lg"}>转化漏斗</CardTitle></CardHeader>
<CardContent ><BaseChart chart-type={"funnel"} data={funnelData.value} height={"300px"} /></CardContent></Card>
<Card ><CardHeader ><CardTitle className={"text-lg"}>服务满意度</CardTitle></CardHeader>
<CardContent ><BaseChart chart-type={"radar"} data={satisfactionData.value} height={"300px"} /></CardContent></Card></div></div>)}
null</div>
    ) }
  })
  return __vm.__jsx()
}

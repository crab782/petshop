// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/bi/dashboard/optimized.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, onMounted, onUnmounted, computed } from '@/migration/compat'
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
} from '@/migration/compat/icons'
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
import { DynamicComponent } from '@/migration/compat/jsx'


export const Optimized = OptimizedPage
export default function OptimizedPage() {
  const __vm = useCompatSetup(() => {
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
    const __compatWindowListener1 = handleResize
  window.addEventListener('resize', __compatWindowListener1)
  onUnmounted(() => window.removeEventListener('resize', __compatWindowListener1))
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

    return { __jsx: () => (
<div className={"vs-dd8dhg p-6"}><div className={"flex justify-between items-center mb-6"}><h2 className={"text-2xl font-bold text-gray-900"}>BI 数据看板 (优化版)</h2>
<div className={"flex gap-3 items-center"}><div className={"flex gap-2 items-center"}><Input className={"w-36"} type={"date"} value={dateRange.value[0] ?? ''} onChange={(e) => { dateRange.value[0] = e.target?.value ?? e }} />
<span className={"text-gray-500"}>至</span>
<Input className={"w-36"} type={"date"} value={dateRange.value[1] ?? ''} onChange={(e) => { dateRange.value[1] = e.target?.value ?? e }} /></div>
<Button onClick={loadRealtimeData} disabled={loading.value}><Clock className={"w-4 h-4 mr-2"} />
 刷新 </Button></div></div>
<Card className={"mb-6"}><CardHeader className={"pb-2"}><div className={"flex justify-between items-center"}><div className={"flex items-center gap-2"}><TrendingUp className={"w-5 h-5 text-blue-500"} />
<CardTitle className={"text-lg"}>实时数据</CardTitle></div>
{realtimeData.value ? (<Badge className={"bg-green-50 text-green-700 border-green-200"} variant={"outline"}> 更新于 
{new Date(realtimeData.value?.lastUpdated).toLocaleTimeString()}</Badge>) : null}</div></CardHeader>
<CardContent ><div className={"grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"}><div className={"text-center p-4"}><div className={"text-sm text-gray-500 mb-2"}>当前在线用户</div>
<div className={"text-2xl font-bold text-blue-500"}>{realtimeData.value?.currentOnlineUsers || '-'}</div></div>
<div className={"text-center p-4"}><div className={"text-sm text-gray-500 mb-2"}>当前订单数</div>
<div className={"text-2xl font-bold text-blue-500"}>{realtimeData.value?.currentOrders || '-'}</div></div>
<div className={"text-center p-4"}><div className={"text-sm text-gray-500 mb-2"}>当前营收</div>
<div className={"text-2xl font-bold text-blue-500"}>¥
{realtimeData.value?.currentRevenue.toLocaleString() || '-'}</div></div>
<div className={"text-center p-4"}><div className={"text-sm text-gray-500 mb-2"}>待处理预约</div>
<div className={"text-2xl font-bold text-blue-500"}>{realtimeData.value?.pendingAppointments || '-'}</div></div></div></CardContent></Card>
<Card className={"mb-6"}><CardContent className={"pt-6"}><div className={"grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4"}>{(metricCards.value)?.map((metric) => (<div className={"flex items-center p-4 rounded-lg hover:shadow-md transition-all hover:-translate-y-0.5"} key={metric.title}><div className={"w-16 h-16 rounded-xl flex items-center justify-center mr-4 shrink-0"} style={[{ backgroundColor: metric.color + '20' }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><DynamicComponent className={"w-8 h-8"} is={metric.icon} style={[{ color: metric.color }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></div>
<div className={"flex-1"}><div className={"text-2xl font-bold text-gray-900 mb-1"}>{metric.value}</div>
<div className={"text-sm text-gray-500 mb-1"}>{metric.title}</div>
{metric.growth !== undefined ? (<div className={cn("flex items-center gap-1 text-sm font-medium", getGrowthColor(metric.growth))}>{metric.growth > 0 ? (<ArrowUpRight className={"w-4 h-4"} />) : ((metric.growth < 0 ? (<ArrowDownRight className={"w-4 h-4"} />) : null))}
{metric.growth < 0 ? (<ArrowDownRight className={"w-4 h-4"} />) : null}
 
{formatGrowth(metric.growth)}</div>) : null}</div></div>))}</div></CardContent></Card>
<div className={"grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6"}><Card ><CardHeader ><div className={"flex items-center gap-2"}><DollarSign className={"w-5 h-5 text-gray-600"} />
<CardTitle >营收趋势</CardTitle></div></CardHeader>
<CardContent ><div className={"w-full h-[350px] relative"} id={"revenue-chart"}>{!chartVisible.value.revenue ? (<div className={"absolute inset-0 bg-gradient-to-r from-gray-100 via-gray-200 to-gray-100 bg-[length:200%_100%] animate-pulse rounded"} />) : null}</div></CardContent></Card>
<Card ><CardHeader ><div className={"flex items-center gap-2"}><ShoppingCart className={"w-5 h-5 text-gray-600"} />
<CardTitle >订单趋势</CardTitle></div></CardHeader>
<CardContent ><div className={"w-full h-[350px] relative"} id={"order-chart"}>{!chartVisible.value.order ? (<div className={"absolute inset-0 bg-gradient-to-r from-gray-100 via-gray-200 to-gray-100 bg-[length:200%_100%] animate-pulse rounded"} />) : null}</div></CardContent></Card></div>
<Card className={"mb-6"}><CardHeader ><div className={"flex items-center gap-2"}><Users className={"w-5 h-5 text-gray-600"} />
<CardTitle >用户趋势</CardTitle></div></CardHeader>
<CardContent ><div className={"w-full h-[350px] relative"} id={"user-chart"}>{!chartVisible.value.user ? (<div className={"absolute inset-0 bg-gradient-to-r from-gray-100 via-gray-200 to-gray-100 bg-[length:200%_100%] animate-pulse rounded"} />) : null}</div></CardContent></Card>
<div className={"grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6"}><Card ><CardHeader ><div className={"flex items-center gap-2"}><BarChart3 className={"w-5 h-5 text-gray-600"} />
<CardTitle >服务排行榜 TOP 10</CardTitle></div></CardHeader>
<CardContent ><div className={"overflow-x-auto"}><table className={"w-full"}><thead ><tr className={"border-b"}><th className={"py-3 px-4 text-left text-sm font-medium text-gray-500 w-16"}>排名</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-gray-500"}>服务名称</th>
<th className={"py-3 px-4 text-right text-sm font-medium text-gray-500"}>数值</th>
<th className={"py-3 px-4 text-center text-sm font-medium text-gray-500 w-20"}>趋势</th></tr></thead>
<tbody >{(serviceRanking.value)?.map((item, index) => (<tr className={"border-b last:border-0"} key={index}><td className={"py-3 px-4"}><span className={cn("inline-flex items-center justify-center w-6 h-6 rounded-full text-white text-xs font-medium", getRankBadgeVariant(index))}>{index + 1}</span></td>
<td className={"py-3 px-4 text-sm text-gray-900"}>{item.name}</td>
<td className={"py-3 px-4 text-sm text-gray-900 text-right"}>{item.value?.toLocaleString()}
 
{item.unit || ''}</td>
<td className={"py-3 px-4 text-center"}>{item.trend === 'up' ? (<ArrowUpRight className={"w-5 h-5 text-green-500 inline-block"} />) : ((item.trend === 'down' ? (<ArrowDownRight className={"w-5 h-5 text-red-500 inline-block"} />) : (<span className={"text-gray-400"}>-</span>)))}
{item.trend === 'down' ? (<ArrowDownRight className={"w-5 h-5 text-red-500 inline-block"} />) : (<span className={"text-gray-400"}>-</span>)}
null</td></tr>))}</tbody></table></div></CardContent></Card>
<Card ><CardHeader ><div className={"flex items-center gap-2"}><ShoppingCart className={"w-5 h-5 text-gray-600"} />
<CardTitle >商品排行榜 TOP 10</CardTitle></div></CardHeader>
<CardContent ><div className={"overflow-x-auto"}><table className={"w-full"}><thead ><tr className={"border-b"}><th className={"py-3 px-4 text-left text-sm font-medium text-gray-500 w-16"}>排名</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-gray-500"}>商品名称</th>
<th className={"py-3 px-4 text-right text-sm font-medium text-gray-500"}>数值</th>
<th className={"py-3 px-4 text-center text-sm font-medium text-gray-500 w-20"}>趋势</th></tr></thead>
<tbody >{(productRanking.value)?.map((item, index) => (<tr className={"border-b last:border-0"} key={index}><td className={"py-3 px-4"}><span className={cn("inline-flex items-center justify-center w-6 h-6 rounded-full text-white text-xs font-medium", getRankBadgeVariant(index))}>{index + 1}</span></td>
<td className={"py-3 px-4 text-sm text-gray-900"}>{item.name}</td>
<td className={"py-3 px-4 text-sm text-gray-900 text-right"}>{item.value?.toLocaleString()}
 
{item.unit || ''}</td>
<td className={"py-3 px-4 text-center"}>{item.trend === 'up' ? (<ArrowUpRight className={"w-5 h-5 text-green-500 inline-block"} />) : ((item.trend === 'down' ? (<ArrowDownRight className={"w-5 h-5 text-red-500 inline-block"} />) : (<span className={"text-gray-400"}>-</span>)))}
{item.trend === 'down' ? (<ArrowDownRight className={"w-5 h-5 text-red-500 inline-block"} />) : (<span className={"text-gray-400"}>-</span>)}
null</td></tr>))}</tbody></table></div></CardContent></Card></div>
{alerts.value?.length > 0 ? (<Card ><CardHeader ><div className={"flex justify-between items-center"}><div className={"flex items-center gap-2"}><AlertTriangle className={"w-5 h-5 text-gray-600"} />
<CardTitle >预警信息</CardTitle></div>
<Badge className={"rounded-full px-2"} variant={"destructive"}>{alerts.value?.length}</Badge></div></CardHeader>
<CardContent ><div className={"overflow-x-auto"}><table className={"w-full"}><thead ><tr className={"border-b"}><th className={"py-3 px-4 text-left text-sm font-medium text-gray-500 w-20"}>级别</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-gray-500 w-28"}>类型</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-gray-500"}>标题</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-gray-500"}>描述</th>
<th className={"py-3 px-4 text-center text-sm font-medium text-gray-500 w-24"}>状态</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-gray-500 w-40"}>时间</th></tr></thead>
<tbody >{(alerts.value)?.map((alert, index) => (<tr className={"border-b last:border-0"} key={index}><td className={"py-3 px-4"}><span className={cn("inline-flex items-center justify-center px-2 py-1 rounded text-xs font-medium text-white", getAlertLevelColor(alert.level))}>{getAlertLevelText(alert.level)}</span></td>
<td className={"py-3 px-4 text-sm text-gray-900"}>{alert.type}</td>
<td className={"py-3 px-4 text-sm text-gray-900"}>{alert.title}</td>
<td className={"py-3 px-4 text-sm text-gray-500 truncate max-w-xs"}>{alert.message}</td>
<td className={"py-3 px-4 text-center"}><Badge variant={alert.status === 'active' ? 'destructive' : 'default'}>{alert.status === 'active' ? '活跃' : '已处理'}</Badge></td>
<td className={"py-3 px-4 text-sm text-gray-500"}>{new Date(alert.createdAt).toLocaleString()}</td></tr>))}</tbody></table></div></CardContent></Card>) : null}</div>
    ) }
  })
  return __vm.__jsx()
}

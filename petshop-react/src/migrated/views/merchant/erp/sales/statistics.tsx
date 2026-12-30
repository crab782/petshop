// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/erp/sales/statistics.vue */
import * as React from 'react'
import { __bindRef, useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, onMounted, onUnmounted } from '@/migration/compat'
import { TrendingUp, DollarSign, ShoppingCart, Users, BarChart, PieChart, LineChart } from '@/migration/compat/icons'
import type { EChartsOption } from 'echarts'
import * as echarts from 'echarts'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { CardHeader } from '@/components/ui/card'
import { CardTitle } from '@/components/ui/card'
import { CardContent } from '@/components/ui/card'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import './statistics.migrated.css'

export const Statistics = StatisticsPage
export default function StatisticsPage() {
  const __vm = useCompatSetup(() => {
interface SalesStats {
  todaySales: number
  todayOrders: number
  todayCustomers: number
  avgOrderValue: number
  salesGrowth: number
  orderGrowth: number
  customerGrowth: number
  avgOrderGrowth: number
  hourlyData: HourlyData[]
  categoryData: CategoryData[]
  topProducts: TopProduct[]
}

interface HourlyData {
  hour: string
  sales: number
  orders: number
}

interface CategoryData {
  name: string
  value: number
}

interface TopProduct {
  name: string
  sales: number
  amount: number
}

const stats = ref<SalesStats | null>(null)
const hourlyChartRef = ref<HTMLElement | null>(null)
const categoryChartRef = ref<HTMLElement | null>(null)

let hourlyChartInstance: echarts.ECharts | null = null
let categoryChartInstance: echarts.ECharts | null = null

const timeRange = ref<'today' | 'week' | 'month'>('today')

const loadStats = async () => {
  stats.value = {
    todaySales: 28560,
    todayOrders: 156,
    todayCustomers: 89,
    avgOrderValue: 183.08,
    salesGrowth: 15.2,
    orderGrowth: 12.5,
    customerGrowth: 8.3,
    avgOrderGrowth: 2.4,
    hourlyData: [
      { hour: '00:00', sales: 120, orders: 2 },
      { hour: '02:00', sales: 0, orders: 0 },
      { hour: '04:00', sales: 0, orders: 0 },
      { hour: '06:00', sales: 350, orders: 3 },
      { hour: '08:00', sales: 1280, orders: 8 },
      { hour: '10:00', sales: 2560, orders: 15 },
      { hour: '12:00', sales: 3890, orders: 22 },
      { hour: '14:00', sales: 3120, orders: 18 },
      { hour: '16:00', sales: 4580, orders: 25 },
      { hour: '18:00', sales: 5890, orders: 32 },
      { hour: '20:00', sales: 4260, orders: 23 },
      { hour: '22:00', sales: 2510, orders: 14 }
    ],
    categoryData: [
      { name: '宠物食品', value: 12560 },
      { name: '宠物用品', value: 8960 },
      { name: '宠物医疗', value: 4580 },
      { name: '宠物玩具', value: 1890 },
      { name: '宠物服装', value: 570 }
    ],
    topProducts: [
      { name: '猫粮 - 皇家成猫粮 2kg', sales: 45, amount: 6750 },
      { name: '狗粮 - 渴望鸡肉味 1kg', sales: 38, amount: 3800 },
      { name: '猫砂 - 豆腐猫砂 6L', sales: 52, amount: 1820 },
      { name: '宠物沐浴露 - 除臭杀菌', sales: 28, amount: 2380 },
      { name: '猫抓板 - 瓦楞纸', sales: 35, amount: 875 }
    ]
  }
}

const initHourlyChart = () => {
  if (!hourlyChartRef.value || !stats.value?.hourlyData) return
  
  hourlyChartInstance = echarts.init(hourlyChartRef.value)
  
  const option: EChartsOption = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'cross'
      }
    },
    legend: {
      data: ['销售额', '订单数'],
      bottom: 0
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '15%',
      top: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: stats.value.hourlyData.map(item => item.hour)
    },
    yAxis: [
      {
        type: 'value',
        name: '销售额',
        position: 'left',
        axisLabel: {
          formatter: (value) => `¥${(value / 1000).toFixed(1)}k`
        }
      },
      {
        type: 'value',
        name: '订单数',
        position: 'right',
        axisLabel: {
          formatter: (value) => `${value}单`
        }
      }
    ],
    series: [
      {
        name: '销售额',
        type: 'bar',
        data: stats.value.hourlyData.map(item => item.sales),
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: '#3b82f6' },
            { offset: 1, color: '#60a5fa' }
          ])
        },
        barWidth: '50%'
      },
      {
        name: '订单数',
        type: 'line',
        yAxisIndex: 1,
        data: stats.value.hourlyData.map(item => item.orders),
        itemStyle: {
          color: '#22c55e'
        },
        lineStyle: {
          width: 3
        },
        symbol: 'circle',
        symbolSize: 8,
        smooth: true
      }
    ]
  }
  
  hourlyChartInstance.setOption(option)
}

const initCategoryChart = () => {
  if (!categoryChartRef.value || !stats.value?.categoryData) return
  
  categoryChartInstance = echarts.init(categoryChartRef.value)
  
  const option: EChartsOption = {
    tooltip: {
      trigger: 'item',
      formatter: '{b}: ¥{c} ({d}%)'
    },
    legend: {
      orient: 'vertical',
      left: 'left',
      top: 'middle'
    },
    series: [
      {
        name: '销售分类',
        type: 'pie',
        radius: ['40%', '70%'],
        center: ['60%', '50%'],
        avoidLabelOverlap: false,
        itemStyle: {
          borderRadius: 10,
          borderColor: '#fff',
          borderWidth: 2
        },
        label: {
          show: false,
          position: 'center'
        },
        emphasis: {
          label: {
            show: true,
            fontSize: 16,
            fontWeight: 'bold'
          }
        },
        labelLine: {
          show: false
        },
        data: stats.value.categoryData.map((item, index) => ({
          name: item.name,
          value: item.value,
          itemStyle: {
            color: ['#3b82f6', '#22c55e', '#f59e0b', '#ef4444', '#8b5cf6'][index % 5]
          }
        }))
      }
    ]
  }
  
  categoryChartInstance.setOption(option)
}

const handleResize = () => {
  hourlyChartInstance?.resize()
  categoryChartInstance?.resize()
}

const handleTimeRangeChange = () => {
  loadStats().then(() => {
    setTimeout(() => {
      initHourlyChart()
      initCategoryChart()
    }, 100)
  })
}

const formatCurrency = (value: number) => {
  return `¥${value.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
}

onMounted(async () => {
  await loadStats()
  setTimeout(() => {
    initHourlyChart()
    initCategoryChart()
  }, 100)
  
    const __compatWindowListener1 = handleResize
  window.addEventListener('resize', __compatWindowListener1)
  onUnmounted(() => window.removeEventListener('resize', __compatWindowListener1))
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
  hourlyChartInstance?.dispose()
  categoryChartInstance?.dispose()
})

    return { __jsx: () => (
<div className={"vs-co1mg9 sales-statistics"}><div className={"grid grid-cols-4 gap-4 mb-4"}><Card ><CardContent className={"pt-6"}><div className={"flex items-center gap-4"}><div className={"w-14 h-14 rounded-xl bg-gradient-to-br from-blue-500 to-blue-400 flex items-center justify-center flex-shrink-0"}><DollarSign className={"w-7 h-7 text-white"} /></div>
<div className={"min-w-0 flex-1"}><div className={"text-sm text-gray-500 mb-1"}>今日销售额</div>
<div className={"text-2xl font-semibold text-gray-900"}>{formatCurrency(stats.value?.todaySales || 0)}</div>
<div className={"flex items-center gap-1 mt-1"}><TrendingUp className={cn("w-3 h-3", stats.value?.salesGrowth && stats.value?.salesGrowth >= 0 ? 'text-green-500' : 'text-red-500')} />
<span className={cn("text-xs", stats.value?.salesGrowth && stats.value?.salesGrowth >= 0 ? 'text-green-600' : 'text-red-600')}>{stats.value?.salesGrowth && stats.value?.salesGrowth >= 0 ? '+' : ''}
{stats.value?.salesGrowth || 0}
% </span>
<span className={"text-xs text-gray-400"}>较昨日</span></div></div></div></CardContent></Card>
<Card ><CardContent className={"pt-6"}><div className={"flex items-center gap-4"}><div className={"w-14 h-14 rounded-xl bg-gradient-to-br from-green-500 to-green-400 flex items-center justify-center flex-shrink-0"}><ShoppingCart className={"w-7 h-7 text-white"} /></div>
<div className={"min-w-0 flex-1"}><div className={"text-sm text-gray-500 mb-1"}>今日订单数</div>
<div className={"text-2xl font-semibold text-gray-900"}>{stats.value?.todayOrders || 0}
<span className={"text-sm font-normal text-gray-500 ml-1"}>单</span></div>
<div className={"flex items-center gap-1 mt-1"}><TrendingUp className={cn("w-3 h-3", stats.value?.orderGrowth && stats.value?.orderGrowth >= 0 ? 'text-green-500' : 'text-red-500')} />
<span className={cn("text-xs", stats.value?.orderGrowth && stats.value?.orderGrowth >= 0 ? 'text-green-600' : 'text-red-600')}>{stats.value?.orderGrowth && stats.value?.orderGrowth >= 0 ? '+' : ''}
{stats.value?.orderGrowth || 0}
% </span>
<span className={"text-xs text-gray-400"}>较昨日</span></div></div></div></CardContent></Card>
<Card ><CardContent className={"pt-6"}><div className={"flex items-center gap-4"}><div className={"w-14 h-14 rounded-xl bg-gradient-to-br from-yellow-500 to-yellow-400 flex items-center justify-center flex-shrink-0"}><Users className={"w-7 h-7 text-white"} /></div>
<div className={"min-w-0 flex-1"}><div className={"text-sm text-gray-500 mb-1"}>今日客户数</div>
<div className={"text-2xl font-semibold text-gray-900"}>{stats.value?.todayCustomers || 0}
<span className={"text-sm font-normal text-gray-500 ml-1"}>人</span></div>
<div className={"flex items-center gap-1 mt-1"}><TrendingUp className={cn("w-3 h-3", stats.value?.customerGrowth && stats.value?.customerGrowth >= 0 ? 'text-green-500' : 'text-red-500')} />
<span className={cn("text-xs", stats.value?.customerGrowth && stats.value?.customerGrowth >= 0 ? 'text-green-600' : 'text-red-600')}>{stats.value?.customerGrowth && stats.value?.customerGrowth >= 0 ? '+' : ''}
{stats.value?.customerGrowth || 0}
% </span>
<span className={"text-xs text-gray-400"}>较昨日</span></div></div></div></CardContent></Card>
<Card ><CardContent className={"pt-6"}><div className={"flex items-center gap-4"}><div className={"w-14 h-14 rounded-xl bg-gradient-to-br from-purple-500 to-purple-400 flex items-center justify-center flex-shrink-0"}><BarChart className={"w-7 h-7 text-white"} /></div>
<div className={"min-w-0 flex-1"}><div className={"text-sm text-gray-500 mb-1"}>平均客单价</div>
<div className={"text-2xl font-semibold text-gray-900"}>{formatCurrency(stats.value?.avgOrderValue || 0)}</div>
<div className={"flex items-center gap-1 mt-1"}><TrendingUp className={cn("w-3 h-3", stats.value?.avgOrderGrowth && stats.value?.avgOrderGrowth >= 0 ? 'text-green-500' : 'text-red-500')} />
<span className={cn("text-xs", stats.value?.avgOrderGrowth && stats.value?.avgOrderGrowth >= 0 ? 'text-green-600' : 'text-red-600')}>{stats.value?.avgOrderGrowth && stats.value?.avgOrderGrowth >= 0 ? '+' : ''}
{stats.value?.avgOrderGrowth || 0}
% </span>
<span className={"text-xs text-gray-400"}>较昨日</span></div></div></div></CardContent></Card></div>
<Card className={"mb-4"}><CardHeader ><div className={"flex justify-between items-center"}><CardTitle >销售统计</CardTitle>
<Select modelValue={timeRange.value} onValueChange={(v) => { timeRange.value = v as any; handleTimeRangeChange() }}><SelectTrigger className={"w-[140px]"}><SelectValue  /></SelectTrigger>
<SelectContent ><SelectItem value={"today"}>今日</SelectItem>
<SelectItem value={"week"}>本周</SelectItem>
<SelectItem value={"month"}>本月</SelectItem></SelectContent></Select></div></CardHeader>
<CardContent ><div ref={__bindRef(hourlyChartRef)} className={"h-80 w-full"} /></CardContent></Card>
<div className={"grid grid-cols-2 gap-4"}><Card ><CardHeader ><CardTitle className={"flex items-center gap-2"}><PieChart className={"w-5 h-5 text-blue-500"} />
 销售分类占比 </CardTitle></CardHeader>
<CardContent ><div ref={__bindRef(categoryChartRef)} className={"h-72 w-full"} /></CardContent></Card>
<Card ><CardHeader ><CardTitle className={"flex items-center gap-2"}><TrendingUp className={"w-5 h-5 text-blue-500"} />
 热销商品 Top 5 </CardTitle></CardHeader>
<CardContent ><div className={"space-y-4"}>{(stats.value?.topProducts || [])?.map((product, index) => (<div className={"flex items-center gap-4"} key={index}><div className={cn("w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold", index < 3 ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-800')}>{index + 1}</div>
<div className={"flex-1 min-w-0"}><div className={"text-sm font-medium text-gray-900 truncate"}>{product.name}</div>
<div className={"flex items-center gap-2 mt-1"}><div className={"flex-1 h-2 bg-gray-200 rounded-full overflow-hidden"}><div className={"h-full bg-blue-500 rounded-full transition-all"} style={[{ width: `${stats?.topProducts[0] ? (product.amount / stats.topProducts[0].amount * 100) : 0}%` }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></div>
<span className={"text-xs text-gray-500 w-16 text-right"}>{product.sales}
 件</span></div></div>
<div className={"text-sm font-semibold text-red-600"}>{formatCurrency(product.amount)}</div></div>))}</div></CardContent></Card></div></div>
    ) }
  })
  return __vm.__jsx()
}

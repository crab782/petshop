// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/crm/dashboard/index.vue */
import * as React from 'react'
import { useCompatSetup, __bindRef } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, computed, onMounted, onUnmounted, nextTick } from '@/migration/compat'
import { toast } from 'sonner'
import { User, ShoppingBag, TrendingUp, Package, ArrowUpRight, ArrowDownRight, Calendar, Clock } from '@/migration/compat/icons'
import {
  getCustomerStats, getMemberLevels, getMarketingStats,
  getRepurchaseStats, getSurveyStats, getCampaigns, getRepurchaseTrends,
  type CustomerStats, type MemberLevel, type MarketingStats,
  type RepurchaseStats, type SurveyStats
} from '@/api/crm'
import { useAsync } from '@/migration/compat/composables'
import * as echarts from 'echarts'
import type { EChartsOption } from 'echarts'
import { Card } from '@/components/ui/card'
import { CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const customerStats = ref<CustomerStats | null>(null)
const memberLevels = ref<MemberLevel[]>([])
const marketingStats = ref<MarketingStats | null>(null)
const repurchaseStats = ref<RepurchaseStats | null>(null)

const growthChartRef = ref<HTMLElement | null>(null)
const levelChartRef = ref<HTMLElement | null>(null)
const satisfactionChartRef = ref<HTMLElement | null>(null)
const repurchaseChartRef = ref<HTMLElement | null>(null)

let growthChart: echarts.ECharts | null = null
let levelChart: echarts.ECharts | null = null
let satisfactionChart: echarts.ECharts | null = null
let repurchaseChart: echarts.ECharts | null = null

const timeRange = ref('week')

const { loading: customerLoading, execute: fetchCustomerStats } = useAsync(getCustomerStats)
const { loading: levelLoading, execute: fetchLevels } = useAsync(getMemberLevels)
const { loading: marketingLoading, execute: fetchMarketingStats } = useAsync(getMarketingStats)
const { loading: repurchaseLoading, execute: fetchRepurchaseStats } = useAsync(getRepurchaseStats)

const customerGrowthData = ref<{ date: string; newCustomers: number; activeCustomers: number }[]>([])

const satisfactionData = ref<{ month: string; satisfaction: number }[]>([])

const marketingCampaigns = ref<{ id: number; name: string; type: string; participants: number; revenue: number; roi: number }[]>([])

const repurchaseTrendData = ref<{ date: string; rate: number }[]>([])

const initGrowthChart = () => {
  if (!growthChartRef.value) return
  
  if (!growthChart) {
    growthChart = echarts.init(growthChartRef.value)
  }

  const option: EChartsOption = {
    tooltip: {
      trigger: 'axis'
    },
    legend: {
      data: ['新增客户', '活跃客户'],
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
      data: customerGrowthData.value.map(item => item.date.substring(5))
    },
    yAxis: {
      type: 'value'
    },
    series: [
      {
        name: '新增客户',
        type: 'line',
        smooth: true,
        data: customerGrowthData.value.map(item => item.newCustomers),
        itemStyle: { color: '#3b82f6' },
        areaStyle: { opacity: 0.3 }
      },
      {
        name: '活跃客户',
        type: 'line',
        smooth: true,
        data: customerGrowthData.value.map(item => item.activeCustomers),
        itemStyle: { color: '#22c55e' },
        areaStyle: { opacity: 0.3 }
      }
    ]
  }

  growthChart.setOption(option)
}

const initLevelChart = () => {
  if (!levelChartRef.value) return
  
  if (!levelChart) {
    levelChart = echarts.init(levelChartRef.value)
  }

  const option: EChartsOption = {
    title: {
      text: '会员等级分布',
      left: 'center'
    },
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
        name: '会员等级',
        type: 'pie',
        radius: '60%',
        data: memberLevels.value.map((level: any, index) => ({
          value: Number(level.memberCount ?? level.userCount ?? 0),
          name: level.name,
          itemStyle: {
            color: ['#3b82f6', '#22c55e', '#f59e0b', '#ef4444'][index % 4]
          }
        })),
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

  levelChart.setOption(option)
}

const initSatisfactionChart = () => {
  if (!satisfactionChartRef.value) return
  
  if (!satisfactionChart) {
    satisfactionChart = echarts.init(satisfactionChartRef.value)
  }

  const option: EChartsOption = {
    tooltip: {
      trigger: 'axis'
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: satisfactionData.value.map(item => item.month)
    },
    yAxis: {
      type: 'value',
      min: 4,
      max: 5
    },
    series: [
      {
        name: '满意度',
        type: 'line',
        smooth: true,
        data: satisfactionData.value.map(item => item.satisfaction),
        itemStyle: { color: '#ef4444' },
        areaStyle: { opacity: 0.3 }
      }
    ]
  }

  satisfactionChart.setOption(option)
}

const initRepurchaseChart = () => {
  if (!repurchaseChartRef.value) return
  
  if (!repurchaseChart) {
    repurchaseChart = echarts.init(repurchaseChartRef.value)
  }

  const option: EChartsOption = {
    title: {
      text: '复购率趋势',
      left: 'center'
    },
    tooltip: {
      trigger: 'axis'
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: repurchaseTrendData.value.map((item) => item.date)
    },
    yAxis: {
      type: 'value',
      axisLabel: {
        formatter: '{value}%'
      }
    },
    series: [
      {
        name: '复购率',
        type: 'bar',
        data: repurchaseTrendData.value.map((item) => item.rate),
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: '#83bff6' },
            { offset: 1, color: '#188df0' }
          ])
        }
      }
    ]
  }

  repurchaseChart.setOption(option)
}

const handleResize = () => {
  growthChart?.resize()
  levelChart?.resize()
  satisfactionChart?.resize()
  repurchaseChart?.resize()
}

const fetchAllData = async () => {
  const customerStatsResult = await fetchCustomerStats()
  if (customerStatsResult) {
    customerStats.value = customerStatsResult
  }

  const levelsResult = await fetchLevels()
  if (levelsResult) {
    memberLevels.value = levelsResult
    nextTick(() => {
      initLevelChart()
    })
  }

  const marketingStatsResult = await fetchMarketingStats()
  if (marketingStatsResult) {
    marketingStats.value = marketingStatsResult
  }

  const repurchaseStatsResult = await fetchRepurchaseStats()
  if (repurchaseStatsResult) {
    repurchaseStats.value = repurchaseStatsResult
  }

  try {
    const campaignsRes: any = await getCampaigns({ page: 1, pageSize: 5 })
    const campaigns = Array.isArray(campaignsRes) ? campaignsRes : (campaignsRes?.data ?? [])
    marketingCampaigns.value = campaigns.map((c: any) => ({
      id: c.id,
      name: c.name,
      type: c.type,
      participants: c.participantCount || 0,
      revenue: c.revenue || 0,
      roi: c.roi || 0
    }))
  } catch (error) {
    console.error('获取活动数据失败:', error)
  }

  try {
    const trendsRes: any = await getRepurchaseTrends()
    const trends = Array.isArray(trendsRes) ? trendsRes : (trendsRes?.data ?? [])
    repurchaseTrendData.value = trends.map((t: any) => ({
      date: t.date || t.month || '',
      rate: Number(((t.repurchaseRate ?? t.rate ?? 0) <= 1 ? (t.repurchaseRate ?? t.rate ?? 0) * 100 : (t.repurchaseRate ?? t.rate ?? 0)).toFixed(1))
    }))
  } catch (error) {
    console.error('获取复购趋势失败:', error)
  }

  nextTick(() => {
    initGrowthChart()
    initSatisfactionChart()
    initRepurchaseChart()
  })

  if (customerLoading.error.value) {
    toast.error('获取 CRM 数据失败')
  }
}

const handleTimeRangeChange = () => {
  fetchAllData()
}

const getMarketingTypeLabel = (type: string): string => {
  const typeMap: Record<string, string> = {
    'discount': '折扣',
    'points': '积分',
    'coupon': '优惠券',
    'groupbuy': '拼团'
  }
  return typeMap[type] || type
}

const getRoiBadgeClass = (roi: number): string => {
  return roi >= 3 ? 'bg-green-100 text-green-800' : 'bg-blue-100 text-blue-800'
}

onMounted(() => {
  fetchAllData()
    const __compatWindowListener1 = handleResize
    const __compatWindowListener1 = __compatWindowListener1
  window.addEventListener('resize', __compatWindowListener1)
  onUnmounted(() => window.removeEventListener('resize', __compatWindowListener1))
  onUnmounted(() => window.removeEventListener('resize', __compatWindowListener1))
})

onUnmounted(() => {
  growthChart?.dispose()
  levelChart?.dispose()
  satisfactionChart?.dispose()
  repurchaseChart?.dispose()
  window.removeEventListener('resize', handleResize)
})

    return { __jsx: () => (
<div className={"vs-drnqpt crm-dashboard p-6"}><div className={"flex justify-between items-center mb-6"}><h2 className={"text-xl font-semibold text-gray-900"}>CRM 数据看板</h2>
<Select onValueChange={(v) => { timeRange.value = v; handleTimeRangeChange() }}><SelectTrigger className={"w-[150px]"}><SelectValue placeholder={"选择时间范围"} /></SelectTrigger>
<SelectContent ><SelectItem value={"week"}>最近 7 天</SelectItem>
<SelectItem value={"month"}>最近 30 天</SelectItem>
<SelectItem value={"quarter"}>最近 90 天</SelectItem></SelectContent></Select></div>
<div className={"grid grid-cols-4 gap-5 mb-6"}><Card ><CardContent className={"pt-6"}><div className={"relative"}><div className={"absolute top-0 right-0 w-16 h-16 rounded-full bg-blue-500 opacity-20 flex items-center justify-center"}><User className={"w-8 h-8 text-blue-500"} /></div>
<div className={"pr-20"}><div className={"text-sm text-gray-500 mb-1"}>客户总数</div>
<div className={"text-3xl font-bold text-gray-900"}>{customerStats.value?.totalCustomers || 0}</div>
<div className={"mt-2"}><Badge className={"bg-green-100 text-green-800 border-0"}><ArrowUpRight className={"w-3 h-3 mr-1"} />
 
{customerStats.value?.newCustomersThisMonth || 0}
 本月新增 </Badge></div></div></div></CardContent></Card>
<Card ><CardContent className={"pt-6"}><div className={"relative"}><div className={"absolute top-0 right-0 w-16 h-16 rounded-full bg-green-500 opacity-20 flex items-center justify-center"}><ShoppingBag className={"w-8 h-8 text-green-500"} /></div>
<div className={"pr-20"}><div className={"text-sm text-gray-500 mb-1"}>会员总数</div>
<div className={"text-3xl font-bold text-gray-900"}>{customerStats.value?.activeCustomers || 0}</div>
<div className={"text-xs text-gray-500 mt-2"}>活跃会员</div></div></div></CardContent></Card>
<Card ><CardContent className={"pt-6"}><div className={"relative"}><div className={"absolute top-0 right-0 w-16 h-16 rounded-full bg-yellow-500 opacity-20 flex items-center justify-center"}><TrendingUp className={"w-8 h-8 text-yellow-500"} /></div>
<div className={"pr-20"}><div className={"text-sm text-gray-500 mb-1"}>本月营收</div>
<div className={"text-3xl font-bold text-gray-900"}>¥
{(marketingStats.value?.totalRevenue || 0).toLocaleString()}</div>
<div className={"text-xs text-gray-500 mt-2"}>ROI: 
{(marketingStats.value?.roi || 0).toFixed(2)}</div></div></div></CardContent></Card>
<Card ><CardContent className={"pt-6"}><div className={"relative"}><div className={"absolute top-0 right-0 w-16 h-16 rounded-full bg-red-500 opacity-20 flex items-center justify-center"}><Package className={"w-8 h-8 text-red-500"} /></div>
<div className={"pr-20"}><div className={"text-sm text-gray-500 mb-1"}>复购率</div>
<div className={"text-3xl font-bold text-gray-900"}>{((repurchaseStats.value?.totalRepurchaseRate || 0) * 100).toFixed(1)}
%</div>
<div className={"text-xs text-gray-500 mt-2"}>平均复购周期：
{repurchaseStats.value?.avgRepurchaseCycle || 0}
天</div></div></div></CardContent></Card></div>
<div className={"grid grid-cols-2 gap-5 mb-6"}><Card ><CardContent className={"pt-6"}><h3 className={"text-lg font-semibold text-gray-900 mb-4"}>客户增长趋势</h3>
<div className={"h-[300px]"} ref={__bindRef(growthChartRef)} /></CardContent></Card>
<Card ><CardContent className={"pt-6"}><h3 className={"text-lg font-semibold text-gray-900 mb-4"}>会员等级分布</h3>
<div className={"h-[300px]"} ref={__bindRef(levelChartRef)} /></CardContent></Card></div>
<div className={"grid grid-cols-2 gap-5 mb-6"}><Card ><CardContent className={"pt-6"}><h3 className={"text-lg font-semibold text-gray-900 mb-4"}>客户满意度趋势</h3>
<div className={"h-[300px]"} ref={__bindRef(satisfactionChartRef)} /></CardContent></Card>
<Card ><CardContent className={"pt-6"}><h3 className={"text-lg font-semibold text-gray-900 mb-4"}>周复购率</h3>
<div className={"h-[300px]"} ref={__bindRef(repurchaseChartRef)} /></CardContent></Card></div>
<div className={"grid grid-cols-3 gap-5"}><div className={"col-span-2"}><Card ><CardContent className={"pt-6"}><h3 className={"text-lg font-semibold text-gray-900 mb-4"}>营销活动效果排行</h3>
<div className={"overflow-x-auto"}><table className={"min-w-full"}><thead ><tr className={"border-b border-gray-200"}><th className={"py-3 px-4 text-left text-sm font-medium text-gray-600"}>活动名称</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-gray-600"}>活动类型</th>
<th className={"py-3 px-4 text-center text-sm font-medium text-gray-600"}>参与人数</th>
<th className={"py-3 px-4 text-right text-sm font-medium text-gray-600"}>营收</th>
<th className={"py-3 px-4 text-center text-sm font-medium text-gray-600"}>ROI</th></tr></thead>
<tbody >{(marketingCampaigns.value)?.map((row) => (<tr className={"border-b border-gray-100 hover:bg-gray-50 transition"} key={row.id}><td className={"py-3 px-4 text-sm font-medium text-gray-900"}>{row.name}</td>
<td className={"py-3 px-4"}><Badge className={"bg-gray-100 text-gray-800 border-0"}>{getMarketingTypeLabel(row.type)}</Badge></td>
<td className={"py-3 px-4 text-sm text-gray-700 text-center"}>{row.participants}</td>
<td className={"py-3 px-4 text-sm text-red-600 font-medium text-right"}>¥
{(row.revenue / 10000).toFixed(1)}
万</td>
<td className={"py-3 px-4 text-center"}><Badge className={cn("border-0", getRoiBadgeClass(row.roi))}>{row.roi.toFixed(1)}</Badge></td></tr>))}</tbody></table></div></CardContent></Card></div>
<div ><Card ><CardContent className={"pt-6"}><h3 className={"text-lg font-semibold text-gray-900 mb-4"}>客户统计</h3>
<div className={"space-y-3"}><div className={"flex justify-between items-center py-2 border-b border-gray-100"}><span className={"text-sm text-gray-600"}>今日新增</span>
<span className={"text-sm font-medium text-gray-900"}>{customerStats.value?.newCustomersToday || 0}</span></div>
<div className={"flex justify-between items-center py-2 border-b border-gray-100"}><span className={"text-sm text-gray-600"}>本周新增</span>
<span className={"text-sm font-medium text-gray-900"}>{customerStats.value?.newCustomersThisWeek || 0}</span></div>
<div className={"flex justify-between items-center py-2 border-b border-gray-100"}><span className={"text-sm text-gray-600"}>本月新增</span>
<span className={"text-sm font-medium text-gray-900"}>{customerStats.value?.newCustomersThisMonth || 0}</span></div>
<div className={"flex justify-between items-center py-2 border-b border-gray-100"}><span className={"text-sm text-gray-600"}>活跃客户</span>
<span className={"text-sm font-medium text-gray-900"}>{customerStats.value?.activeCustomers || 0}</span></div>
<div className={"flex justify-between items-center py-2 border-b border-gray-100"}><span className={"text-sm text-gray-600"}>沉睡客户</span>
<span className={"text-sm font-medium text-gray-900"}>{customerStats.value?.inactiveCustomers || 0}</span></div>
<div className={"flex justify-between items-center py-2 border-b border-gray-100"}><span className={"text-sm text-gray-600"}>高价值客户</span>
<span className={"text-sm font-medium text-gray-900"}>{customerStats.value?.highValueCustomers || 0}</span></div>
<div className={"flex justify-between items-center py-2"}><span className={"text-sm text-gray-600"}>流失风险</span>
<Badge className={"bg-red-100 text-red-800 border-0"}>{customerStats.value?.churnRiskCustomers || 0}</Badge></div></div></CardContent></Card></div></div></div>
    ) }
  })
  return __vm.__jsx()
}

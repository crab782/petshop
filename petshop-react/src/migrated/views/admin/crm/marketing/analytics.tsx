// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/crm/marketing/analytics.vue */
import * as React from 'react'
import { useCompatSetup, __bindRef , onUnmounted } from '@/migration/compat'
import { ref, onMounted, nextTick, onBeforeUnmount } from '@/migration/compat'
import { toast } from 'sonner'
import { TrendingUp, Users, ShoppingCart, DollarSign } from '@/migration/compat/icons'
import * as echarts from 'echarts'
import type { EChartsOption } from 'echarts'
import { getMarketingAnalytics } from '@/api/admin/crm'
import type { MarketingAnalytics } from '@/api/admin/crm'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { RouterLinkCompat } from '@/migration/compat/jsx'



export const Analytics = AnalyticsPage
export default function AnalyticsPage() {
  const __vm = useCompatSetup(() => {
const loading = ref(false)
const analytics = ref<MarketingAnalytics | null>(null)
const timeRange = ref('7d')

const campaignChartRef = ref<HTMLElement | null>(null)
const couponChartRef = ref<HTMLElement | null>(null)
const conversionChartRef = ref<HTMLElement | null>(null)
let campaignChart: echarts.ECharts | null = null
let couponChart: echarts.ECharts | null = null
let conversionChart: echarts.ECharts | null = null

const timeRangeOptions = [
  { label: '最近7天', value: '7d' },
  { label: '最近30天', value: '30d' },
  { label: '最近90天', value: '90d' }
]

const loadAnalytics = async () => {
  loading.value = true
  try {
    analytics.value = await getMarketingAnalytics(timeRange.value)
    await nextTick()
    initCharts()
  } catch (error) {
    toast.error('加载营销分析数据失败')
    console.error('Error loading analytics:', error)
  } finally {
    loading.value = false
  }
}

const initCharts = () => {
  if (!analytics.value) return
  
  if (campaignChartRef.value) {
    if (campaignChart) campaignChart.dispose()
    campaignChart = echarts.init(campaignChartRef.value)
    
    const campaignOption: EChartsOption = {
      title: { text: '活动效果趋势', left: 'center' },
      tooltip: { trigger: 'axis' },
      legend: { data: ['参与人数', '转化人数'], bottom: 10 },
      grid: { left: '3%', right: '4%', bottom: '15%', containLabel: true },
      xAxis: {
        type: 'category',
        data: analytics.value.campaignTrend.map(item => item.date)
      },
      yAxis: { type: 'value', name: '人数' },
      series: [
        {
          name: '参与人数',
          type: 'line',
          data: analytics.value.campaignTrend.map(item => item.participants),
          itemStyle: { color: '#409EFF' },
          areaStyle: { opacity: 0.3 }
        },
        {
          name: '转化人数',
          type: 'line',
          data: analytics.value.campaignTrend.map(item => item.conversions),
          itemStyle: { color: '#67C23A' },
          areaStyle: { opacity: 0.3 }
        }
      ]
    }
    campaignChart.setOption(campaignOption)
  }
  
  if (couponChartRef.value) {
    if (couponChart) couponChart.dispose()
    couponChart = echarts.init(couponChartRef.value)
    
    const couponOption: EChartsOption = {
      title: { text: '优惠券使用情况', left: 'center' },
      tooltip: { trigger: 'axis' },
      legend: { data: ['领取数', '使用数'], bottom: 10 },
      grid: { left: '3%', right: '4%', bottom: '15%', containLabel: true },
      xAxis: {
        type: 'category',
        data: analytics.value.couponTrend.map(item => item.date)
      },
      yAxis: { type: 'value', name: '数量' },
      series: [
        {
          name: '领取数',
          type: 'bar',
          data: analytics.value.couponTrend.map(item => item.claimed),
          itemStyle: { color: '#E6A23C' }
        },
        {
          name: '使用数',
          type: 'bar',
          data: analytics.value.couponTrend.map(item => item.used),
          itemStyle: { color: '#F56C6C' }
        }
      ]
    }
    couponChart.setOption(couponOption)
  }
  
  if (conversionChartRef.value) {
    if (conversionChart) conversionChart.dispose()
    conversionChart = echarts.init(conversionChartRef.value)
    
    const conversionOption: EChartsOption = {
      title: { text: '转化率趋势', left: 'center' },
      tooltip: { trigger: 'axis', formatter: '{b}: {c}%' },
      grid: { left: '3%', right: '4%', bottom: '10%', containLabel: true },
      xAxis: {
        type: 'category',
        data: analytics.value.conversionTrend.map(item => item.date)
      },
      yAxis: { type: 'value', name: '转化率 (%)', max: 100 },
      series: [
        {
          name: '转化率',
          type: 'line',
          data: analytics.value.conversionTrend.map(item => item.rate),
          itemStyle: { color: '#9b59b6' },
          areaStyle: { opacity: 0.3 },
          smooth: true
        }
      ]
    }
    conversionChart.setOption(conversionOption)
  }
  
    const __compatWindowListener1 = () => {
      campaignChart?.resize()
      couponChart?.resize()
      conversionChart?.resize()
    }
    const __compatWindowListener1 = __compatWindowListener1
  window.addEventListener('resize', __compatWindowListener1)
  onUnmounted(() => window.removeEventListener('resize', __compatWindowListener1))
  onUnmounted(() => window.removeEventListener('resize', __compatWindowListener1))
}

onMounted(() => {
  loadAnalytics()
})

onBeforeUnmount(() => {
  campaignChart?.dispose()
  couponChart?.dispose()
  conversionChart?.dispose()
})

    return { __jsx: () => (
<div className={"vs-h8vxz0 marketing-analytics space-y-6"}><nav className={"flex items-center space-x-2 text-sm text-muted-foreground"}><RouterLinkCompat className={"hover:text-foreground"} to={"/admin/dashboard"}>首页</RouterLinkCompat>
<span >/</span>
<span >CRM 管理</span>
<span >/</span>
<span className={"text-foreground"}>营销分析</span></nav>
<div className={"flex items-center justify-between"}><h1 className={"text-2xl font-bold"}>营销分析</h1>
<Select onValueChange={(v) => { loadAnalytics }}><SelectTrigger className={"w-40"}><SelectValue  /></SelectTrigger>
<SelectContent >{(timeRangeOptions)?.map((opt) => (<SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"grid grid-cols-1 md:grid-cols-4 gap-4"}><Card ><CardContent className={"pt-6"}><div className={"flex items-center gap-4"}><div className={"p-3 rounded-full bg-blue-100"}><TrendingUp className={"h-6 w-6 text-blue-600"} /></div>
<div ><p className={"text-2xl font-bold"}>{analytics.value?.totalCampaigns || 0}</p>
<p className={"text-sm text-muted-foreground"}>活动总数</p></div></div></CardContent></Card>
<Card ><CardContent className={"pt-6"}><div className={"flex items-center gap-4"}><div className={"p-3 rounded-full bg-green-100"}><Users className={"h-6 w-6 text-green-600"} /></div>
<div ><p className={"text-2xl font-bold"}>{analytics.value?.totalParticipants || 0}</p>
<p className={"text-sm text-muted-foreground"}>参与人数</p></div></div></CardContent></Card>
<Card ><CardContent className={"pt-6"}><div className={"flex items-center gap-4"}><div className={"p-3 rounded-full bg-yellow-100"}><ShoppingCart className={"h-6 w-6 text-yellow-600"} /></div>
<div ><p className={"text-2xl font-bold"}>{analytics.value?.totalConversions || 0}</p>
<p className={"text-sm text-muted-foreground"}>转化人数</p></div></div></CardContent></Card>
<Card ><CardContent className={"pt-6"}><div className={"flex items-center gap-4"}><div className={"p-3 rounded-full bg-red-100"}><DollarSign className={"h-6 w-6 text-red-600"} /></div>
<div ><p className={"text-2xl font-bold"}>¥
{(analytics.value?.totalRevenue || 0).toFixed(2)}</p>
<p className={"text-sm text-muted-foreground"}>活动收入</p></div></div></CardContent></Card></div>
<div className={"grid grid-cols-1 md:grid-cols-2 gap-6"}><Card ><CardContent className={"pt-6"}><div className={"h-[300px]"} ref={__bindRef(campaignChartRef)} /></CardContent></Card>
<Card ><CardContent className={"pt-6"}><div className={"h-[300px]"} ref={__bindRef(couponChartRef)} /></CardContent></Card></div>
<Card ><CardContent className={"pt-6"}><div className={"h-[300px]"} ref={__bindRef(conversionChartRef)} /></CardContent></Card>
<Card ><CardHeader ><CardTitle className={"text-lg"}>活动效果排行</CardTitle></CardHeader>
<CardContent ><div className={"border rounded-lg overflow-hidden"}><table className={"w-full"}><thead className={"bg-muted/50"}><tr ><th className={"px-4 py-3 text-left text-sm font-medium"}>排名</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>活动名称</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>类型</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>参与人数</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>转化人数</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>转化率</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>收入</th></tr></thead>
<tbody className={"divide-y"}>{!analytics.value?.campaignRanking || analytics.value?.campaignRanking.length === 0 ? (<tr ><td className={"px-4 py-8 text-center text-muted-foreground"} colSpan={"7"}> 暂无数据 </td></tr>) : null}
{(analytics.value?.campaignRanking)?.map((campaign, index) => (<tr className={"hover:bg-muted/50"} key={campaign.id}><td className={"px-4 py-3 text-sm"}>{index + 1}</td>
<td className={"px-4 py-3 text-sm"}>{campaign.name}</td>
<td className={"px-4 py-3 text-sm"}>{campaign.type}</td>
<td className={"px-4 py-3 text-sm"}>{campaign.participants}</td>
<td className={"px-4 py-3 text-sm"}>{campaign.conversions}</td>
<td className={"px-4 py-3 text-sm"}>{campaign.conversionRate.toFixed(2)}
%</td>
<td className={"px-4 py-3 text-sm"}>¥
{campaign.revenue.toFixed(2)}</td></tr>))}</tbody></table></div></CardContent></Card></div>
    ) }
  })
  return __vm.__jsx()
}

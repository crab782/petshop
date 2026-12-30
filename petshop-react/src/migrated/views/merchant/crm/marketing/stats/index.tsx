// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/crm/marketing/stats/index.vue */
import * as React from 'react'
import { __bindRef, onUnmounted, useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, computed, onMounted, nextTick } from '@/migration/compat'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell
} from '@/components/ui/table'
import {
  TrendingUp,
  Megaphone,
  ShoppingBag,
  DollarSign,
  ArrowUp,
  ArrowDown,
  Download,
  PieChart,
  LineChart
} from '@/migration/compat/icons'
import { getMarketingStats, type MarketingStats } from '@/api/crm'
import { createAsync } from '@/migration/compat/useAsync'
import { toast } from 'sonner'
import dayjs from 'dayjs'
import * as echarts from 'echarts'
import type { EChartsOption } from 'echarts'
import { onBeforeUnmount } from '@/migration/compat'
const revenue: any = undefined



export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
type TimeType = 'today' | 'week' | 'month' | 'year' | 'custom'

const timeType = ref<TimeType>('month')
const customDateRange = ref<[Date, Date] | null>(null)
const exportLoading = ref(false)
const chartLoading = ref(false)

const timeButtons = [
  { label: '今日', value: 'today' },
  { label: '本周', value: 'week' },
  { label: '本月', value: 'month' },
  { label: '本年', value: 'year' },
  { label: '自定义', value: 'custom' }
]

const trendItems = ref([
  { date: '2024-01-01', participants: 120, revenue: 5000, coupons: 80 },
  { date: '2024-01-02', participants: 150, revenue: 6200, coupons: 95 },
  { date: '2024-01-03', participants: 180, revenue: 7500, coupons: 110 },
  { date: '2024-01-04', participants: 140, revenue: 5800, coupons: 85 },
  { date: '2024-01-05', participants: 200, revenue: 8500, coupons: 130 },
  { date: '2024-01-06', participants: 220, revenue: 9200, coupons: 145 },
  { date: '2024-01-07', participants: 190, revenue: 8000, coupons: 120 }
])

const campaignStats = ref([
  { name: '新年大促', type: 'discount', participants: 520, revenue: 25000, roi: 3.2 },
  { name: '会员专享', type: 'points', participants: 380, revenue: 18000, roi: 2.8 },
  { name: '限时秒杀', type: 'seckill', participants: 890, revenue: 35000, roi: 4.5 },
  { name: '团购优惠', type: 'groupbuy', participants: 650, revenue: 28000, roi: 3.6 }
])

const couponStats = ref([
  { name: '满 100 减 20', type: 'reduction', issued: 500, used: 380, rate: 76 },
  { name: '8 折优惠券', type: 'discount', issued: 300, used: 210, rate: 70 },
  { name: '新用户专享', type: 'reduction', issued: 800, used: 520, rate: 65 },
  { name: '运费券', type: 'shipping', issued: 1000, used: 850, rate: 85 }
])

const campaignChartRef = ref<HTMLElement | null>(null)
const couponChartRef = ref<HTMLElement | null>(null)
const roiChartRef = ref<HTMLElement | null>(null)
let campaignChart: echarts.ECharts | null = null
let couponChart: echarts.ECharts | null = null
let roiChart: echarts.ECharts | null = null

const { data: statsData, loading, error, execute: fetchStats } = createAsync<MarketingStats>(
  () => getMarketingStats()
)

const mockStatsData = computed<MarketingStats>(() => ({
  totalCampaigns: 12,
  activeCampaigns: 5,
  totalCoupons: 2800,
  issuedCoupons: 2100,
  usedCoupons: 1650,
  totalParticipants: 3580,
  totalRevenue: 156000,
  roi: 3.4
}))

const displayStats = computed(() => statsData.value || mockStatsData.value)

const couponUsageRate = computed(() => {
  if (!displayStats.value.issuedCoupons || displayStats.value.issuedCoupons === 0) return 0
  return Math.round((displayStats.value.usedCoupons / displayStats.value.issuedCoupons) * 100)
})

const campaignParticipationRate = computed(() => {
  const totalParticipants = campaignStats.value.reduce((sum, item) => sum + item.participants, 0)
  const avgParticipants = totalParticipants / campaignStats.value.length
  return Math.round(avgParticipants / 500 * 100)
})

const avgRoi = computed(() => {
  const totalRoi = campaignStats.value.reduce((sum, item) => sum + item.roi, 0)
  return (totalRoi / campaignStats.value.length).toFixed(2)
})

const initCampaignChart = () => {
  if (!campaignChartRef.value) return

  if (!campaignChart) {
    campaignChart = echarts.init(campaignChartRef.value)
  }

  const option: EChartsOption = {
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' }
    },
    legend: {
      data: ['参与人数', '收益'],
      top: 0
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      top: '15%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: trendItems.value.map(item => dayjs.format(item.date, 'MM-DD'))
    },
    yAxis: [
      {
        type: 'value',
        name: '参与人数',
        position: 'left',
        axisLine: { show: true, lineStyle: { color: '#409eff' } },
        axisLabel: { formatter: '{value}' }
      },
      {
        type: 'value',
        name: '收益',
        position: 'right',
        axisLine: { show: true, lineStyle: { color: '#67c23a' } },
        axisLabel: { formatter: '¥{value}' }
      }
    ],
    series: [
      {
        name: '参与人数',
        type: 'bar',
        data: trendItems.value.map(item => item.participants),
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: '#409eff' },
            { offset: 1, color: '#66b1ff' }
          ])
        }
      },
      {
        name: '收益',
        type: 'line',
        yAxisIndex: 1,
        data: trendItems.value.map(item => item.revenue),
        itemStyle: { color: '#67c23a' },
        lineStyle: { width: 3 },
        symbol: 'circle',
        symbolSize: 8
      }
    ]
  }

  campaignChart.setOption(option)
}

const initCouponChart = () => {
  if (!couponChartRef.value) return

  if (!couponChart) {
    couponChart = echarts.init(couponChartRef.value)
  }

  const option: EChartsOption = {
    tooltip: {
      trigger: 'item',
      formatter: '{b}: {c} ({d}%)'
    },
    legend: {
      orient: 'vertical',
      right: 10,
      top: 'center',
      data: ['已核销', '未核销']
    },
    series: [
      {
        name: '优惠券核销',
        type: 'pie',
        radius: ['40%', '70%'],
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
            fontSize: 20,
            fontWeight: 'bold'
          }
        },
        labelLine: {
          show: false
        },
        data: [
          {
            value: displayStats.value.usedCoupons,
            name: '已核销',
            itemStyle: { color: '#67c23a' }
          },
          {
            value: displayStats.value.issuedCoupons - displayStats.value.usedCoupons,
            name: '未核销',
            itemStyle: { color: '#e0e0e0' }
          }
        ]
      }
    ]
  }

  couponChart.setOption(option)
}

const initRoiChart = () => {
  if (!roiChartRef.value) return

  if (!roiChart) {
    roiChart = echarts.init(roiChartRef.value)
  }

  const option: EChartsOption = {
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' }
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      top: '10%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: campaignStats.value.map(item => item.name)
    },
    yAxis: {
      type: 'value',
      name: 'ROI',
      axisLabel: { formatter: '{value}' }
    },
    series: [
      {
        name: 'ROI',
        type: 'bar',
        data: campaignStats.value.map(item => item.roi),
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: '#f56c6c' },
            { offset: 1, color: '#f78989' }
          ])
        },
        label: {
          show: true,
          position: 'top',
          formatter: '{c}'
        }
      }
    ]
  }

  roiChart.setOption(option)
}

const initCharts = () => {
  chartLoading.value = true
  nextTick(() => {
    initCampaignChart()
    initCouponChart()
    initRoiChart()
    chartLoading.value = false
  })
}

const handleTimeTypeChange = (val: TimeType) => {
  timeType.value = val
  if (val !== 'custom') {
    fetchStats()
    initCharts()
  }
}

const handleCustomDateChange = () => {
  if (timeType.value === 'custom' && customDateRange.value) {
    fetchStats()
    initCharts()
  }
}

const handleExport = async () => {
  exportLoading.value = true
  try {
    toast.success('导出成功')
  } catch (error) {
    toast.error('导出失败，请稍后重试')
  } finally {
    exportLoading.value = false
  }
}

onMounted(() => {
  fetchStats()
  initCharts()

    const __compatWindowListener1 = () => {
      campaignChart?.resize()
      couponChart?.resize()
      roiChart?.resize()
    }
  window.addEventListener('resize', __compatWindowListener1)
  onUnmounted(() => window.removeEventListener('resize', __compatWindowListener1))
})

onBeforeUnmount(() => {
  campaignChart?.dispose()
  couponChart?.dispose()
  roiChart?.dispose()
})

    return { __jsx: () => (
<div className={"vs-y1yg7z marketing-stats-page p-6"}><Card className={"rounded-xl mb-4"}><CardHeader className={"flex flex-row items-center justify-between pb-2"}><CardTitle className={"text-xl"}>营销效果统计</CardTitle>
<Button variant={"outline"} disabled={exportLoading.value} onClick={handleExport}><Download className={"h-4 w-4 mr-1"} />
 
{exportLoading.value ? '导出中...' : '导出 Excel'}</Button></CardHeader></Card>
<Card className={"rounded-xl mb-4"}><CardContent className={"p-4"}><div className={"flex items-center gap-2 flex-wrap"}>{(timeButtons)?.map((btn) => (<Button key={btn.value} variant={timeType.value === btn.value ? 'default' : 'outline'} size={"sm"} onClick={(e) => { handleTimeTypeChange(btn.value as TimeType) }}>{btn.label}</Button>))}
<div className={"flex items-center gap-2"}><input className={"px-2 py-1 border rounded text-sm"} type={"date"} onChange={handleCustomDateChange} />
<span className={"text-sm text-gray-500"}>至</span>
<input className={"px-2 py-1 border rounded text-sm"} type={"date"} onChange={handleCustomDateChange} /></div></div></CardContent></Card>
<div className={"grid grid-cols-1 md:grid-cols-4 gap-4 mb-4 animate-pulse"}>{(4)?.map((i) => (<div className={"h-24 bg-gray-200 rounded-xl"} key={i} />))}</div>
null
<div className={"grid grid-cols-1 lg:grid-cols-4 gap-4 mb-4"}><Card className={"rounded-xl lg:col-span-3"}><CardHeader ><CardTitle className={"flex items-center gap-2 text-base"}><LineChart className={"h-4 w-4 text-blue-500"} />
 活动效果趋势 </CardTitle></CardHeader>
<CardContent ><div ref={__bindRef(campaignChartRef)} className={"w-full"} style={["height: 300px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></CardContent></Card>
<Card className={"rounded-xl"}><CardHeader ><CardTitle className={"flex items-center gap-2 text-base"}><PieChart className={"h-4 w-4 text-blue-500"} />
 优惠券核销率 </CardTitle></CardHeader>
<CardContent ><div ref={__bindRef(couponChartRef)} className={"w-full"} style={["height: 300px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></CardContent></Card></div>
<Card className={"rounded-xl mb-4"}><CardHeader ><CardTitle className={"flex items-center gap-2 text-base"}><TrendingUp className={"h-4 w-4 text-blue-500"} />
 活动效果分析 </CardTitle></CardHeader>
<CardContent ><Table ><TableHeader ><TableRow ><TableHead className={"min-w-[150px]"}>活动名称</TableHead>
<TableHead className={"w-[120px]"}>活动类型</TableHead>
<TableHead className={"w-[120px]"}>参与人数</TableHead>
<TableHead className={"w-[150px]"}>收益</TableHead>
<TableHead className={"w-[100px]"}>ROI</TableHead>
<TableHead className={"w-[120px]"}>效果评估</TableHead></TableRow></TableHeader>
<TableBody >{(campaignStats.value)?.map((row) => (<TableRow key={row.name}><TableCell >{row.name}</TableCell>
<TableCell ><Badge variant={"outline"}>{row.type}</Badge></TableCell>
<TableCell >{row.participants}</TableCell>
<TableCell ><span className={"text-green-600 font-semibold"}>¥
{row.revenue.toLocaleString()}</span></TableCell>
<TableCell ><Badge className={cn("", row.roi >= 3 ? 'bg-green-100 text-green-700' : row.roi >= 2 ? 'bg-orange-100 text-orange-700' : 'bg-red-100 text-red-700')}>{row.roi}</Badge></TableCell>
<TableCell ><div className={"w-full bg-gray-200 rounded-full h-2"}><div className={cn("h-2 rounded-full", row.roi >= 3 ? 'bg-green-500' : row.roi >= 2 ? 'bg-orange-500' : 'bg-red-500')} style={[{ width: `${Math.min(row.roi / 5 * 100, 100)}%` }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></div></TableCell></TableRow>))}</TableBody></Table></CardContent></Card>
<div className={"grid grid-cols-1 lg:grid-cols-2 gap-4"}><Card className={"rounded-xl"}><CardHeader ><CardTitle className={"flex items-center gap-2 text-base"}><Megaphone className={"h-4 w-4 text-blue-500"} />
 优惠券核销统计 </CardTitle></CardHeader>
<CardContent ><Table ><TableHeader ><TableRow ><TableHead className={"min-w-[120px]"}>优惠券名称</TableHead>
<TableHead className={"w-[80px]"}>类型</TableHead>
<TableHead className={"w-[140px]"}>发放/核销</TableHead>
<TableHead className={"w-[120px]"}>核销率</TableHead></TableRow></TableHeader>
<TableBody >{(couponStats.value)?.map((row) => (<TableRow key={row.name}><TableCell className={"truncate max-w-[120px]"} title={row.name}>{row.name}</TableCell>
<TableCell ><Badge variant={"secondary"}>{row.type}</Badge></TableCell>
<TableCell ><span className={"text-sm"}>{row.used}
/
{row.issued}</span></TableCell>
<TableCell ><Badge className={cn("", row.rate >= 80 ? 'bg-green-100 text-green-700' : row.rate >= 60 ? 'bg-orange-100 text-orange-700' : 'bg-red-100 text-red-700')}>{row.rate}
% </Badge></TableCell></TableRow>))}</TableBody></Table></CardContent></Card>
<Card className={"rounded-xl"}><CardHeader ><CardTitle className={"flex items-center gap-2 text-base"}><TrendingUp className={"h-4 w-4 text-blue-500"} />
 ROI 分布 </CardTitle></CardHeader>
<CardContent ><div ref={__bindRef(roiChartRef)} className={"w-full"} style={["height: 280px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></CardContent></Card></div></div>
    ) }
  })
  return __vm.__jsx()
}

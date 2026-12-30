// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/data-statistics/revenue.vue */
import * as React from 'react'
import { useCompatSetup, __bindRef , onUnmounted } from '@/migration/compat'
import { ref, onMounted, onBeforeUnmount } from '@/migration/compat'
import { toast } from 'sonner'
import * as echarts from 'echarts'
import type { EChartsOption } from 'echarts'
import { ArrowLeft, Search, Download } from '@/migration/compat/icons'
import {
  getRevenueTrend,
  getRevenueComposition,
  getRevenueSourceDistribution,
  getRefundStatistics,
  getRevenueDetails,
  exportRevenueData,
  type RevenueTrendData,
  type RevenueComposition,
  type RevenueSourceDistribution,
  type RefundStatistics,
  type RevenueDetail
} from '@/api/admin/dataStatistics'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Select } from '@/components/ui/select'
import { SelectItem } from '@/components/ui/select'
import { Table } from '@/components/ui/table'
import { TableHeader } from '@/components/ui/table'
import { TableBody } from '@/components/ui/table'
import { TableRow } from '@/components/ui/table'
import { TableHead } from '@/components/ui/table'
import { TableCell } from '@/components/ui/table'
import { Label } from '@/components/ui/label'
import { useRouter } from '@/migration/compat/router'


export const Revenue = RevenuePage
export default function RevenuePage() {
  const __vm = useCompatSetup(() => {
const $router = useRouter()
const startDate = ref<string>('')
const endDate = ref<string>('')
const dimension = ref<string>('day')
const trendChartRef = ref<HTMLElement>()
const compositionChartRef = ref<HTMLElement>()
const sourceChartRef = ref<HTMLElement>()
const refundChartRef = ref<HTMLElement>()

let trendChart: echarts.ECharts | null = null
let compositionChart: echarts.ECharts | null = null
let sourceChart: echarts.ECharts | null = null
let refundChart: echarts.ECharts | null = null

const trendData = ref<RevenueTrendData[]>([])
const compositionData = ref<RevenueComposition>({
  orderRevenue: 0,
  serviceRevenue: 0,
  commissionRevenue: 0,
  otherRevenue: 0
})
const sourceDistribution = ref<RevenueSourceDistribution[]>([])
const refundData = ref<RefundStatistics>({
  totalRefundAmount: 0,
  refundCount: 0,
  refundRate: 0,
  avgRefundAmount: 0
})
const revenueDetails = ref<RevenueDetail[]>([])

const revenueMetrics = ref({
  totalRevenue: 0,
  commission: 0,
  refundAmount: 0,
  netProfit: 0,
  totalChange: 0,
  commissionRate: 0,
  refundRate: 0,
  profitMargin: 0
})

const loadData = async () => {
  await loadTrendData()
  await loadCompositionData()
  await loadSourceDistribution()
  await loadRefundData()
  await loadRevenueDetails()
}

const loadTrendData = async () => {
  if (!trendChartRef.value || !startDate.value || !endDate.value) return
  
  try {
    trendData.value = await getRevenueTrend({
      startDate: startDate.value,
      endDate: endDate.value,
      dimension: dimension.value
    })
    
    revenueMetrics.value = {
      totalRevenue: trendData.value.reduce((sum, item) => sum + item.totalRevenue, 0),
      commission: trendData.value.reduce((sum, item) => sum + item.commission, 0),
      refundAmount: trendData.value.reduce((sum, item) => sum + item.refundAmount, 0),
      netProfit: trendData.value.reduce((sum, item) => sum + item.netRevenue, 0),
      totalChange: 15.6,
      commissionRate: 8.5,
      refundRate: 3.2,
      profitMargin: 12.8
    }
    
    initTrendChart()
  } catch {
    toast.error('加载收益趋势数据失败')
  }
}

const loadCompositionData = async () => {
  if (!compositionChartRef.value) return
  
  try {
    compositionData.value = await getRevenueComposition()
    initCompositionChart()
  } catch {
    toast.error('加载收益构成数据失败')
  }
}

const loadSourceDistribution = async () => {
  if (!sourceChartRef.value) return
  
  try {
    sourceDistribution.value = await getRevenueSourceDistribution()
    initSourceChart()
  } catch {
    toast.error('加载收益来源分布失败')
  }
}

const loadRefundData = async () => {
  if (!refundChartRef.value) return
  
  try {
    refundData.value = await getRefundStatistics()
    initRefundChart()
  } catch {
    toast.error('加载退款统计数据失败')
  }
}

const loadRevenueDetails = async () => {
  try {
    revenueDetails.value = await getRevenueDetails({
      startDate: startDate.value,
      endDate: endDate.value
    })
  } catch {
    toast.error('加载收益明细失败')
  }
}

const initTrendChart = () => {
  if (!trendChartRef.value) return
  
  if (!trendChart) {
    trendChart = echarts.init(trendChartRef.value)
  }
  
  const option: EChartsOption = {
    tooltip: { trigger: 'axis' },
    legend: { data: ['总收益', '净收益'] },
    grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
    xAxis: { type: 'category', data: trendData.value.map(item => item.date) },
    yAxis: { type: 'value', name: '金额(元)' },
    series: [
      {
        name: '总收益',
        type: 'bar',
        data: trendData.value.map(item => item.totalRevenue),
        itemStyle: { color: '#22c55e' }
      },
      {
        name: '净收益',
        type: 'line',
        smooth: true,
        data: trendData.value.map(item => item.netRevenue),
        itemStyle: { color: '#3b82f6' },
        lineStyle: { width: 3 }
      }
    ]
  }
  
  trendChart.setOption(option)
}

const initCompositionChart = () => {
  if (!compositionChartRef.value) return
  
  if (!compositionChart) {
    compositionChart = echarts.init(compositionChartRef.value)
  }
  
  const option: EChartsOption = {
    tooltip: { trigger: 'item', formatter: '{b}: ¥{c} ({d}%)' },
    legend: { orient: 'vertical', left: 'left' },
    series: [{
      name: '收益构成',
      type: 'pie',
      radius: '60%',
      data: [
        { value: compositionData.value.orderRevenue, name: '订单收益', itemStyle: { color: '#22c55e' } },
        { value: compositionData.value.serviceRevenue, name: '服务收益', itemStyle: { color: '#3b82f6' } },
        { value: compositionData.value.commissionRevenue, name: '佣金收益', itemStyle: { color: '#eab308' } },
        { value: compositionData.value.otherRevenue, name: '其他收益', itemStyle: { color: '#a855f7' } }
      ]
    }]
  }
  
  compositionChart.setOption(option)
}

const initSourceChart = () => {
  if (!sourceChartRef.value) return
  
  if (!sourceChart) {
    sourceChart = echarts.init(sourceChartRef.value)
  }
  
  const option: EChartsOption = {
    tooltip: { trigger: 'item', formatter: '{b}: ¥{c} ({d}%)' },
    legend: { orient: 'vertical', left: 'left' },
    series: [{
      name: '收益来源',
      type: 'pie',
      radius: ['40%', '70%'],
      avoidLabelOverlap: false,
      itemStyle: { borderRadius: 10, borderColor: '#fff', borderWidth: 2 },
      data: sourceDistribution.value.map((item, index) => ({
        value: item.amount,
        name: item.source,
        itemStyle: { color: ['#22c55e', '#3b82f6', '#eab308', '#a855f7', '#ef4444'][index % 5] }
      }))
    }]
  }
  
  sourceChart.setOption(option)
}

const initRefundChart = () => {
  if (!refundChartRef.value) return
  
  if (!refundChart) {
    refundChart = echarts.init(refundChartRef.value)
  }
  
  const option: EChartsOption = {
    tooltip: { trigger: 'item', formatter: '{b}: {c}' },
    series: [{
      name: '退款情况',
      type: 'gauge',
      progress: { show: true },
      detail: { valueAnimation: true, formatter: '{value}%' },
      data: [{ value: refundData.value.refundRate, name: '退款率' }],
      axisLine: { lineStyle: { width: 20, color: [[0.3, '#22c55e'], [0.7, '#eab308'], [1, '#ef4444']] } }
    }]
  }
  
  refundChart.setOption(option)
}

const handleExport = async () => {
  if (!startDate.value || !endDate.value) {
    toast.warning('请选择日期范围')
    return
  }
  
  try {
    const blob = await exportRevenueData({
      startDate: startDate.value,
      endDate: endDate.value
    })
    
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `收益统计报表_${startDate.value}_${endDate.value}.xlsx`
    link.click()
    window.URL.revokeObjectURL(url)
    
    toast.success('导出成功')
  } catch {
    toast.error('导出失败')
  }
}

const handleResize = () => {
  trendChart?.resize()
  compositionChart?.resize()
  sourceChart?.resize()
  refundChart?.resize()
}

onMounted(() => {
  const end = new Date()
  const start = new Date()
  start.setDate(start.getDate() - 30)
  startDate.value = start.toISOString().split('T')[0]
  endDate.value = end.toISOString().split('T')[0]
  
  loadData()
    const __compatWindowListener1 = handleResize
  window.addEventListener('resize', __compatWindowListener1)
  onUnmounted(() => window.removeEventListener('resize', __compatWindowListener1))
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', handleResize)
  trendChart?.dispose()
  compositionChart?.dispose()
  sourceChart?.dispose()
  refundChart?.dispose()
})

    return { __jsx: () => (
<div className={"vs-c9hpab p-5"}><Card className={"mb-5"}><div className={"flex items-center justify-between p-4"}><div ><h2 className={"text-2xl font-bold text-gray-900 mb-2"}>收益统计</h2>
<p className={"text-sm text-gray-500"}>平台收益数据分析与趋势</p></div>
<Button variant={"outline"} onClick={(e) => { $router.back() }}><ArrowLeft className={"w-4 h-4 mr-2"} />
 返回 </Button></div></Card>
<Card className={"mb-5"}><div className={"flex flex-wrap gap-3 p-4"}><div className={"flex items-center gap-2"}><Label className={"text-sm font-medium"}>日期范围</Label>
<input className={"border rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"} type={"date"} value={startDate.value ?? ''} onChange={(e) => { startDate.value = e.target.value }} onChange={loadData} />
<span className={"text-sm text-gray-500"}>至</span>
<input className={"border rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"} type={"date"} value={endDate.value ?? ''} onChange={(e) => { endDate.value = e.target.value }} onChange={loadData} /></div>
<div className={"flex items-center gap-2"}><Label className={"text-sm font-medium"}>统计维度</Label>
<Select className={"w-40"} value={dimension.value} onValueChange={(v) => { dimension.value = v }} placeholder={"按日统计"} onChange={loadData}><SelectItem value={"day"}>按日统计</SelectItem>
<SelectItem value={"week"}>按周统计</SelectItem>
<SelectItem value={"month"}>按月统计</SelectItem></Select></div>
<div className={"flex items-center gap-2"}><Button onClick={loadData}><Search className={"w-4 h-4 mr-2"} />
 查询 </Button>
<Button variant={"secondary"} onClick={handleExport}><Download className={"w-4 h-4 mr-2"} />
 导出报表 </Button></div></div></Card>
<div className={"mb-5"}><Card ><div className={"p-4 border-b"}><h3 className={"text-base font-semibold text-gray-900"}>收益趋势</h3></div>
<div className={"w-full"} ref={__bindRef(trendChartRef)} style={["height: 350px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></Card></div>
<div className={"grid grid-cols-1 md:grid-cols-3 gap-5 mb-5"}><Card ><div className={"p-4 border-b"}><h3 className={"text-base font-semibold text-gray-900"}>收益构成</h3></div>
<div className={"w-full"} ref={__bindRef(compositionChartRef)} style={["height: 250px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></Card>
<Card ><div className={"p-4 border-b"}><h3 className={"text-base font-semibold text-gray-900"}>收益来源分布</h3></div>
<div className={"w-full"} ref={__bindRef(sourceChartRef)} style={["height: 250px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></Card>
<Card ><div className={"p-4 border-b"}><h3 className={"text-base font-semibold text-gray-900"}>退款情况</h3></div>
<div className={"w-full"} ref={__bindRef(refundChartRef)} style={["height: 250px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></Card></div>
<div className={"mb-5"}><Card ><div className={"p-4 border-b"}><h3 className={"text-base font-semibold text-gray-900"}>收益核心指标</h3></div>
<div className={"grid grid-cols-1 md:grid-cols-4 gap-4 p-5"}><div className={"text-center p-5 bg-gray-50 rounded-lg"}><div className={"text-sm text-gray-500 mb-3"}>总收益</div>
<div className={"text-3xl font-bold text-green-500 mb-2"}>¥
{revenueMetrics.value?.totalRevenue.toFixed(2)}</div>
<div className={"text-xs text-gray-500"}>较上期 
{revenueMetrics.value?.totalChange}
%</div></div>
<div className={"text-center p-5 bg-gray-50 rounded-lg"}><div className={"text-sm text-gray-500 mb-3"}>平台佣金</div>
<div className={"text-3xl font-bold text-blue-500 mb-2"}>¥
{revenueMetrics.value?.commission.toFixed(2)}</div>
<div className={"text-xs text-gray-500"}>佣金率 
{revenueMetrics.value?.commissionRate}
%</div></div>
<div className={"text-center p-5 bg-gray-50 rounded-lg"}><div className={"text-sm text-gray-500 mb-3"}>退款金额</div>
<div className={"text-3xl font-bold text-red-500 mb-2"}>¥
{revenueMetrics.value?.refundAmount.toFixed(2)}</div>
<div className={"text-xs text-gray-500"}>退款率 
{revenueMetrics.value?.refundRate}
%</div></div>
<div className={"text-center p-5 bg-gray-50 rounded-lg"}><div className={"text-sm text-gray-500 mb-3"}>净利润</div>
<div className={"text-3xl font-bold text-purple-500 mb-2"}>¥
{revenueMetrics.value?.netProfit.toFixed(2)}</div>
<div className={"text-xs text-gray-500"}>利润率 
{revenueMetrics.value?.profitMargin}
%</div></div></div></Card></div>
<div className={"mb-5"}><Card ><div className={"p-4 border-b"}><h3 className={"text-base font-semibold text-gray-900"}>收益明细</h3></div>
<div className={"overflow-x-auto max-h-96"}><Table ><TableHeader ><TableRow ><TableHead >日期</TableHead>
<TableHead >订单收益</TableHead>
<TableHead >服务收益</TableHead>
<TableHead >佣金收益</TableHead>
<TableHead >退款金额</TableHead>
<TableHead >净收益</TableHead></TableRow></TableHeader>
<TableBody >{(revenueDetails.value)?.map((item) => (<TableRow key={item.date}><TableCell >{item.date}</TableCell>
<TableCell >¥
{item.orderRevenue.toFixed(2)}</TableCell>
<TableCell >¥
{item.serviceRevenue.toFixed(2)}</TableCell>
<TableCell >¥
{item.commission.toFixed(2)}</TableCell>
<TableCell className={"text-red-500"}>-¥
{item.refundAmount.toFixed(2)}</TableCell>
<TableCell className={"font-semibold"}>¥
{item.netRevenue.toFixed(2)}</TableCell></TableRow>))}</TableBody></Table></div></Card></div></div>
    ) }
  })
  return __vm.__jsx()
}

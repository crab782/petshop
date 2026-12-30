// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/data-statistics/shops.vue */
import * as React from 'react'
import { useCompatSetup, __bindRef , onUnmounted } from '@/migration/compat'
import { ref, onMounted, onBeforeUnmount, computed } from '@/migration/compat'
import { toast } from 'sonner'
import * as echarts from 'echarts'
import type { EChartsOption } from 'echarts'
import { ArrowLeft, Search, Download } from '@/migration/compat/icons'
import {
  getShopTrend,
  getShopStatusDistribution,
  getShopRegionDistribution,
  exportShopData,
  type ShopTrendData,
  type ShopStatusDistribution,
  type ShopRegionDistribution
} from '@/api/admin/dataStatistics'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { SelectItem } from '@/components/ui/select'
import { Table } from '@/components/ui/table'
import { TableHeader } from '@/components/ui/table'
import { TableBody } from '@/components/ui/table'
import { TableRow } from '@/components/ui/table'
import { TableHead } from '@/components/ui/table'
import { TableCell } from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Label } from '@/components/ui/label'
import { useRouter } from '@/migration/compat/router'


export const Shops = ShopsPage
export default function ShopsPage() {
  const __vm = useCompatSetup(() => {
const $router = useRouter()
const startDate = ref<string>('')
const endDate = ref<string>('')
const regionFilter = ref<string>('')
const trendChartRef = ref<HTMLElement>()
const statusChartRef = ref<HTMLElement>()
const regionChartRef = ref<HTMLElement>()

let trendChart: echarts.ECharts | null = null
let statusChart: echarts.ECharts | null = null
let regionChart: echarts.ECharts | null = null

const trendData = ref<ShopTrendData[]>([])
const statusDistribution = ref<ShopStatusDistribution>({
  operating: 0,
  resting: 0,
  closed: 0
})
const regionDistribution = ref<ShopRegionDistribution[]>([])

const tableData = ref<ShopTrendData[]>([])

const shopActivity = ref({
  operating: 0,
  resting: 0,
  newToday: 0,
  operatingRate: 0,
  restingRate: 0,
  growthRate: 0,
  avgRating: 4.5
})

const statusLegend = computed(() => [
  { name: '营业中', value: statusDistribution.value.operating, color: '#22c55e' },
  { name: '休息中', value: statusDistribution.value.resting, color: '#eab308' },
  { name: '已关闭', value: statusDistribution.value.closed, color: '#6b7280' }
])

const calculateActivityRate = (row: ShopTrendData): number => {
  if (row.newShops === 0) return 0
  return Math.round((row.activeShops / row.newShops) * 100)
}

const loadData = async () => {
  await loadTrendData()
  await loadStatusDistribution()
  await loadRegionDistribution()
}

const loadTrendData = async () => {
  if (!trendChartRef.value || !startDate.value || !endDate.value) return
  
  try {
    trendData.value = await getShopTrend({
      startDate: startDate.value,
      endDate: endDate.value
    })
    
    tableData.value = trendData.value
    
    initTrendChart()
  } catch {
    toast.error('加载店铺趋势数据失败')
  }
}

const loadStatusDistribution = async () => {
  if (!statusChartRef.value) return
  
  try {
    statusDistribution.value = await getShopStatusDistribution()
    
    const total = statusDistribution.value.operating + 
                  statusDistribution.value.resting + 
                  statusDistribution.value.closed
    
    shopActivity.value = {
      operating: statusDistribution.value.operating,
      resting: statusDistribution.value.resting,
      newToday: trendData.value[trendData.value.length - 1]?.newShops || 0,
      operatingRate: total ? ((statusDistribution.value.operating / total) * 100).toFixed(1) : 0,
      restingRate: total ? ((statusDistribution.value.resting / total) * 100).toFixed(1) : 0,
      growthRate: 5.2,
      avgRating: 4.5
    }
    
    initStatusChart()
  } catch {
    toast.error('加载店铺状态分布失败')
  }
}

const loadRegionDistribution = async () => {
  if (!regionChartRef.value) return
  
  try {
    regionDistribution.value = await getShopRegionDistribution()
    
    initRegionChart()
  } catch {
    toast.error('加载店铺地区分布失败')
  }
}

const initTrendChart = () => {
  if (!trendChartRef.value) return
  
  if (!trendChart) {
    trendChart = echarts.init(trendChartRef.value)
  }
  
  const option: EChartsOption = {
    tooltip: {
      trigger: 'axis'
    },
    legend: {
      data: ['新增店铺', '活跃店铺']
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: trendData.value.map(item => item.date)
    },
    yAxis: {
      type: 'value'
    },
    series: [
      {
        name: '新增店铺',
        type: 'bar',
        data: trendData.value.map(item => item.newShops),
        itemStyle: { color: '#3b82f6' }
      },
      {
        name: '活跃店铺',
        type: 'line',
        smooth: true,
        data: trendData.value.map(item => item.activeShops),
        itemStyle: { color: '#22c55e' },
        lineStyle: { width: 3 }
      }
    ]
  }
  
  trendChart.setOption(option)
}

const initStatusChart = () => {
  if (!statusChartRef.value) return
  
  if (!statusChart) {
    statusChart = echarts.init(statusChartRef.value)
  }
  
  const option: EChartsOption = {
    tooltip: {
      trigger: 'item',
      formatter: '{b}: {c} 家 ({d}%)'
    },
    legend: {
      orient: 'vertical',
      left: 'left'
    },
    series: [
      {
        name: '店铺状态',
        type: 'pie',
        radius: '60%',
        data: [
          {
            value: statusDistribution.value.operating,
            name: '营业中',
            itemStyle: { color: '#22c55e' }
          },
          {
            value: statusDistribution.value.resting,
            name: '休息中',
            itemStyle: { color: '#eab308' }
          },
          {
            value: statusDistribution.value.closed,
            name: '已关闭',
            itemStyle: { color: '#6b7280' }
          }
        ],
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
  
  statusChart.setOption(option)
}

const initRegionChart = () => {
  if (!regionChartRef.value) return
  
  if (!regionChart) {
    regionChart = echarts.init(regionChartRef.value)
  }
  
  const sortedRegions = [...regionDistribution.value]
    .sort((a, b) => b.count - a.count)
    .slice(0, 10)
  
  const option: EChartsOption = {
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' }
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'value'
    },
    yAxis: {
      type: 'category',
      data: sortedRegions.map(item => item.region).reverse()
    },
    series: [
      {
        name: '店铺数',
        type: 'bar',
        data: sortedRegions.map(item => item.count).reverse(),
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 1, 0, [
            { offset: 0, color: '#83bff6' },
            { offset: 0.5, color: '#188df0' },
            { offset: 1, color: '#188df0' }
          ])
        },
        label: {
          show: true,
          position: 'right',
          formatter: '{c}'
        }
      }
    ]
  }
  
  regionChart.setOption(option)
}

const handleExport = async () => {
  if (!startDate.value || !endDate.value) {
    toast.warning('请选择日期范围')
    return
  }
  
  try {
    const blob = await exportShopData({
      startDate: startDate.value,
      endDate: endDate.value
    })
    
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `店铺统计报表_${startDate.value}_${endDate.value}.xlsx`
    link.click()
    window.URL.revokeObjectURL(url)
    
    toast.success('导出成功')
  } catch {
    toast.error('导出失败')
  }
}

const handleResize = () => {
  trendChart?.resize()
  statusChart?.resize()
  regionChart?.resize()
}

onMounted(() => {
  const end = new Date()
  const start = new Date()
  start.setDate(start.getDate() - 7)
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
  statusChart?.dispose()
  regionChart?.dispose()
})

    return { __jsx: () => (
<div className={"vs-54ovh8 p-5"}><Card className={"mb-5"}><div className={"flex items-center justify-between p-4"}><div ><h2 className={"text-2xl font-bold text-gray-900 mb-2"}>店铺统计</h2>
<p className={"text-sm text-gray-500"}>平台店铺数据分析与趋势</p></div>
<Button variant={"outline"} onClick={(e) => { $router.back() }}><ArrowLeft className={"w-4 h-4 mr-2"} />
 返回 </Button></div></Card>
<Card className={"mb-5"}><div className={"flex flex-wrap gap-3 p-4"}><div className={"flex items-center gap-2"}><Label className={"text-sm font-medium"}>日期范围</Label>
<input className={"border rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"} type={"date"} value={startDate.value ?? ''} onChange={(e) => { startDate.value = e.target.value }} onChange={loadData} />
<span className={"text-sm text-gray-500"}>至</span>
<input className={"border rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"} type={"date"} value={endDate.value ?? ''} onChange={(e) => { endDate.value = e.target.value }} onChange={loadData} /></div>
<div className={"flex items-center gap-2"}><Label className={"text-sm font-medium"}>地区筛选</Label>
<Select className={"w-40"} value={regionFilter.value} onValueChange={(v) => { regionFilter.value = v }} placeholder={"全部地区"} onChange={loadData}><SelectItem value={"北京市"}>北京市</SelectItem>
<SelectItem value={"上海市"}>上海市</SelectItem>
<SelectItem value={"广东省"}>广东省</SelectItem>
<SelectItem value={"浙江省"}>浙江省</SelectItem>
<SelectItem value={"江苏省"}>江苏省</SelectItem></Select></div>
<div className={"flex items-center gap-2"}><Button onClick={loadData}><Search className={"w-4 h-4 mr-2"} />
 查询 </Button>
<Button variant={"secondary"} onClick={handleExport}><Download className={"w-4 h-4 mr-2"} />
 导出报表 </Button></div></div></Card>
<div className={"mb-5"}><Card ><div className={"p-4 border-b"}><h3 className={"text-base font-semibold text-gray-900"}>店铺增长趋势</h3></div>
<div className={"w-full"} ref={__bindRef(trendChartRef)} style={["height: 350px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></Card></div>
<div className={"grid grid-cols-1 md:grid-cols-2 gap-5 mb-5"}><Card ><div className={"p-4 border-b"}><h3 className={"text-base font-semibold text-gray-900"}>店铺状态分布</h3></div>
<div className={"w-full"} ref={__bindRef(statusChartRef)} style={["height: 350px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} />
<div className={"p-4 bg-gray-50 m-4 rounded"}>{(statusLegend.value)?.map((item) => (<div className={"flex items-center gap-3 py-2 border-b last:border-b-0"} key={item.name}><span className={"w-3 h-3 rounded-full flex-shrink-0"} style={[{ backgroundColor: item.color }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} />
<span className={"flex-1 text-sm text-gray-600"}>{item.name}</span>
<span className={"text-sm font-semibold text-gray-900"}>{item.value}
 家</span></div>))}</div></Card>
<Card ><div className={"p-4 border-b"}><h3 className={"text-base font-semibold text-gray-900"}>店铺地区分布 TOP10</h3></div>
<div className={"w-full"} ref={__bindRef(regionChartRef)} style={["height: 350px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></Card></div>
<div className={"mb-5"}><Card ><div className={"p-4 border-b"}><h3 className={"text-base font-semibold text-gray-900"}>店铺活跃度统计</h3></div>
<div className={"grid grid-cols-1 md:grid-cols-4 gap-4 p-5"}><div className={"text-center p-5 bg-gray-50 rounded-lg"}><div className={"text-sm text-gray-500 mb-3"}>营业中店铺</div>
<div className={"text-3xl font-bold text-green-500 mb-2"}>{shopActivity.value?.operating}</div>
<div className={"text-xs text-gray-500"}>占比 
{shopActivity.value?.operatingRate}
%</div></div>
<div className={"text-center p-5 bg-gray-50 rounded-lg"}><div className={"text-sm text-gray-500 mb-3"}>休息中店铺</div>
<div className={"text-3xl font-bold text-yellow-500 mb-2"}>{shopActivity.value?.resting}</div>
<div className={"text-xs text-gray-500"}>占比 
{shopActivity.value?.restingRate}
%</div></div>
<div className={"text-center p-5 bg-gray-50 rounded-lg"}><div className={"text-sm text-gray-500 mb-3"}>今日新增</div>
<div className={"text-3xl font-bold text-blue-500 mb-2"}>{shopActivity.value?.newToday}</div>
<div className={"text-xs text-gray-500"}>较昨日 
{shopActivity.value?.growthRate}
%</div></div>
<div className={"text-center p-5 bg-gray-50 rounded-lg"}><div className={"text-sm text-gray-500 mb-3"}>平均评分</div>
<div className={"text-2xl mb-2"}><span className={"text-yellow-500"}>★</span>
<span className={"text-3xl font-bold"}>{shopActivity.value?.avgRating.toFixed(1)}</span></div>
<div className={"text-xs text-gray-500"}>{shopActivity.value?.avgRating.toFixed(1)}
 分</div></div></div></Card></div>
<div className={"mb-5"}><Card ><div className={"p-4 border-b"}><h3 className={"text-base font-semibold text-gray-900"}>店铺数据表格</h3></div>
<div className={"overflow-x-auto max-h-96"}><Table ><TableHeader ><TableRow ><TableHead className={"w-28"}>日期</TableHead>
<TableHead className={"w-24"}>新增店铺</TableHead>
<TableHead className={"w-24"}>活跃店铺</TableHead>
<TableHead >活跃率</TableHead></TableRow></TableHeader>
<TableBody >{(tableData.value)?.map((row) => (<TableRow key={row.date}><TableCell >{row.date}</TableCell>
<TableCell >{row.newShops}</TableCell>
<TableCell >{row.activeShops}</TableCell>
<TableCell ><div className={"flex items-center gap-2"}><Progress className={"w-full"} modelValue={calculateActivityRate(row)} />
<span className={"text-xs text-gray-600"}>{calculateActivityRate(row)}
%</span></div></TableCell></TableRow>))}</TableBody></Table></div></Card></div></div>
    ) }
  })
  return __vm.__jsx()
}

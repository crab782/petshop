// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/erp/inventory/report.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, onMounted } from '@/migration/compat'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardContent, CardTitle } from '@/components/ui/card'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { DatePicker } from '@/components/ui/date-picker'
import {
  TrendingUp,
  Package,
  DollarSign,
  AlertTriangle,
  Download,
  Clock,
  PieChart,
  BarChart3,
  LineChart,
} from '@/migration/compat/icons'
import { createAsync } from '@/migration/compat/useAsync'
import * as echarts from 'echarts'
import { onUnmounted, nextTick } from '@/migration/compat'
import './report.migrated.css'

export const Report = ReportPage
export default function ReportPage() {
  const __vm = useCompatSetup(() => {
interface InventoryStats {
  totalSkus: number
  totalInventoryValue: number
  warningCount: number
  totalInCount: number
  totalOutCount: number
}

interface TurnoverData {
  productId: number
  productName: string
  inventoryValue: number
  salesValue: number
  turnoverRate: number
}

interface SlowMovingProduct {
  productId: number
  productName: string
  currentStock: number
  inventoryValue: number
  daysWithoutSale: number
  slowMovingLevel: string
}

const stats = ref<InventoryStats | null>(null)
const turnoverData = ref<TurnoverData[]>([])
const slowMovingProducts = ref<SlowMovingProduct[]>([])

const dateRange = ref<[Date, Date]>([
  new Date(new Date().getTime() - 30 * 24 * 60 * 60 * 1000),
  new Date()
])

const slowMovingDays = ref(90)
const activeTab = ref('summary')

const chartRefs = {
  turnover: ref<HTMLElement | null>(null),
  abc: ref<HTMLElement | null>(null),
  age: ref<HTMLElement | null>(null),
  structure: ref<HTMLElement | null>(null)
}

const charts: { [key: string]: echarts.ECharts | null } = {
  turnover: null,
  abc: null,
  age: null,
  structure: null
}

const merchantId = 1

const { loading: statsLoading, execute: fetchStats } = createAsync<InventoryStats>(
  async () => {
    const response = await fetch(`/api/merchant/erp/inventory/stats/summary-report?merchantId=${merchantId}`)
    const data = await response.json()
    return data.data
  }
)

const { loading: turnoverLoading, execute: fetchTurnover } = createAsync<any>(
  async () => {
    const startDate = dateRange.value[0].toISOString()
    const endDate = dateRange.value[1].toISOString()
    const response = await fetch(
      `/api/merchant/erp/inventory/stats/turnover-rate?merchantId=${merchantId}&startDate=${startDate}&endDate=${endDate}`
    )
    const data = await response.json()
    return data.data
  }
)

const { loading: slowMovingLoading, execute: fetchSlowMoving } = createAsync<any>(
  async () => {
    const response = await fetch(
      `/api/merchant/erp/inventory/stats/slow-moving?merchantId=${merchantId}&days=${slowMovingDays.value}`
    )
    const data = await response.json()
    return data.data
  }
)

const { loading: abcLoading, execute: fetchAbc } = createAsync<any>(
  async () => {
    const response = await fetch(
      `/api/merchant/erp/inventory/stats/abc-analysis?merchantId=${merchantId}`
    )
    const data = await response.json()
    return data.data
  }
)

const { loading: ageLoading, execute: fetchAge } = createAsync<any>(
  async () => {
    const response = await fetch(
      `/api/merchant/erp/inventory/stats/age-analysis?merchantId=${merchantId}`
    )
    const data = await response.json()
    return data.data
  }
)

const { loading: structureLoading, execute: fetchStructure } = createAsync<any>(
  async () => {
    const response = await fetch(
      `/api/merchant/erp/inventory/stats/structure-analysis?merchantId=${merchantId}`
    )
    const data = await response.json()
    return data.data
  }
)

const formatCurrency = (value: number) => {
  return `¥${value.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
}

const getSlowMovingLevelVariant = (level: string): 'default' | 'secondary' | 'destructive' => {
  const map: Record<string, 'default' | 'secondary' | 'destructive'> = {
    '严重滞销': 'destructive',
    '重度滞销': 'destructive',
    '中度滞销': 'secondary',
    '轻度滞销': 'default'
  }
  return map[level] || 'default'
}

const initTurnoverChart = (data: any) => {
  if (!chartRefs.turnover.value) return
  
  charts.turnover = echarts.init(chartRefs.turnover.value)
  
  const option: echarts.EChartsOption = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      }
    },
    legend: {
      data: ['库存价值', '销售金额'],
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
      data: data.productTurnover.slice(0, 10).map((item: any) => item.productName),
      axisLabel: {
        rotate: 45,
        interval: 0
      }
    },
    yAxis: {
      type: 'value',
      name: '金额'
    },
    series: [
      {
        name: '库存价值',
        type: 'bar',
        data: data.productTurnover.slice(0, 10).map((item: any) => item.inventoryValue),
        itemStyle: {
          color: '#3b82f6'
        }
      },
      {
        name: '销售金额',
        type: 'bar',
        data: data.productTurnover.slice(0, 10).map((item: any) => item.salesValue),
        itemStyle: {
          color: '#22c55e'
        }
      }
    ]
  }
  
  charts.turnover.setOption(option)
}

const initAbcChart = (data: any) => {
  if (!chartRefs.abc.value) return
  
  charts.abc = echarts.init(chartRefs.abc.value)
  
  const abcCount = [
    { name: 'A 类', value: data.abcCount.A || 0 },
    { name: 'B 类', value: data.abcCount.B || 0 },
    { name: 'C 类', value: data.abcCount.C || 0 }
  ]
  
  const option: echarts.EChartsOption = {
    tooltip: {
      trigger: 'item'
    },
    legend: {
      orient: 'vertical',
      left: 'left'
    },
    series: [
      {
        name: 'ABC 分类',
        type: 'pie',
        radius: '50%',
        data: abcCount,
        emphasis: {
          itemStyle: {
            shadowBlur: 10,
            shadowOffsetX: 0,
            shadowColor: 'rgba(0, 0, 0, 0.5)'
          }
        },
        label: {
          formatter: '{b}: {c} ({d}%)'
        }
      }
    ]
  }
  
  charts.abc.setOption(option)
}

const initAgeChart = (data: any) => {
  if (!chartRefs.age.value) return
  
  charts.age = echarts.init(chartRefs.age.value)
  
  const ageData = Object.values(data.ageDistribution).map((item: any) => ({
    name: item.ageGroup,
    value: item.percentage
  }))
  
  const option: echarts.EChartsOption = {
    tooltip: {
      trigger: 'item'
    },
    legend: {
      orient: 'vertical',
      left: 'left'
    },
    series: [
      {
        name: '库龄分布',
        type: 'pie',
        radius: '50%',
        data: ageData,
        emphasis: {
          itemStyle: {
            shadowBlur: 10,
            shadowOffsetX: 0,
            shadowColor: 'rgba(0, 0, 0, 0.5)'
          }
        },
        label: {
          formatter: '{b}: {d}%'
        }
      }
    ]
  }
  
  charts.age.setOption(option)
}

const initStructureChart = (data: any) => {
  if (!chartRefs.structure.value) return
  
  charts.structure = echarts.init(chartRefs.structure.value)
  
  const structureData = Object.values(data.structureData).map((item: any) => ({
    name: item.category,
    value: item.percentage
  }))
  
  const option: echarts.EChartsOption = {
    tooltip: {
      trigger: 'item'
    },
    legend: {
      orient: 'vertical',
      left: 'left'
    },
    series: [
      {
        name: '库存结构',
        type: 'pie',
        radius: '50%',
        data: structureData,
        emphasis: {
          itemStyle: {
            shadowBlur: 10,
            shadowOffsetX: 0,
            shadowColor: 'rgba(0, 0, 0, 0.5)'
          }
        },
        label: {
          formatter: '{b}: {d}%'
        }
      }
    ]
  }
  
  charts.structure.setOption(option)
}

const handleExport = () => {
  console.log('Export report')
}

const handleDateRangeChange = async () => {
  await fetchTurnover()
}

const handleSlowMovingDaysChange = async () => {
  await fetchSlowMoving()
}

onMounted(async () => {
  const statsResult = await fetchStats()
  if (statsResult) {
    stats.value = statsResult
  }
  
  const turnoverResult = await fetchTurnover()
  if (turnoverResult) {
    turnoverData.value = turnoverResult.productTurnover || []
    await nextTick()
    initTurnoverChart(turnoverResult)
  }
  
  const slowMovingResult = await fetchSlowMoving()
  if (slowMovingResult) {
    slowMovingProducts.value = slowMovingResult.slowMovingProducts || []
  }
  
  const abcResult = await fetchAbc()
  if (abcResult) {
    await nextTick()
    initAbcChart(abcResult)
  }
  
  const ageResult = await fetchAge()
  if (ageResult) {
    await nextTick()
    initAgeChart(ageResult)
  }
  
  const structureResult = await fetchStructure()
  if (structureResult) {
    await nextTick()
    initStructureChart(structureResult)
  }
})

onUnmounted(() => {
  Object.values(charts).forEach(chart => {
    chart?.dispose()
  })
})

    return { __jsx: () => (
<div className={"vs-wpcka2 inventory-report"}><Tabs className={"space-y-6"}><TabsList className={"grid w-full grid-cols-6"}><TabsTrigger value={"summary"}>库存概览</TabsTrigger>
<TabsTrigger value={"turnover"}>库存周转率</TabsTrigger>
<TabsTrigger value={"slow-moving"}>滞销品分析</TabsTrigger>
<TabsTrigger value={"abc"}>ABC 分析</TabsTrigger>
<TabsTrigger value={"age"}>库龄分析</TabsTrigger>
<TabsTrigger value={"structure"}>库存结构</TabsTrigger></TabsList>
<TabsContent value={"summary"}><div className={"grid gap-4 md:grid-cols-2 lg:grid-cols-5"}><Card className={"rounded-xl"}><CardContent className={"p-4 flex items-center gap-4"}><div className={"w-16 h-16 rounded-xl bg-gradient-to-br from-blue-500 to-blue-400 flex items-center justify-center flex-shrink-0"}><Package className={"w-8 h-8 text-white"} /></div>
<div className={"flex-1 min-w-0"}><div className={"text-sm text-muted-foreground mb-2"}>总库存 SKU 数</div>
<div className={"text-2xl font-semibold"}>{stats.value?.totalSkus || 0}</div></div></CardContent></Card>
<Card className={"rounded-xl"}><CardContent className={"p-4 flex items-center gap-4"}><div className={"w-16 h-16 rounded-xl bg-gradient-to-br from-green-500 to-green-400 flex items-center justify-center flex-shrink-0"}><DollarSign className={"w-8 h-8 text-white"} /></div>
<div className={"flex-1 min-w-0"}><div className={"text-sm text-muted-foreground mb-2"}>库存总金额</div>
<div className={"text-2xl font-semibold"}>{formatCurrency(stats.value?.totalInventoryValue || 0)}</div></div></CardContent></Card>
<Card className={"rounded-xl"}><CardContent className={"p-4 flex items-center gap-4"}><div className={"w-16 h-16 rounded-xl bg-gradient-to-br from-yellow-500 to-yellow-400 flex items-center justify-center flex-shrink-0"}><AlertTriangle className={"w-8 h-8 text-white"} /></div>
<div className={"flex-1 min-w-0"}><div className={"text-sm text-muted-foreground mb-2"}>预警商品数</div>
<div className={"text-2xl font-semibold text-yellow-500"}>{stats.value?.warningCount || 0}</div></div></CardContent></Card>
<Card className={"rounded-xl"}><CardContent className={"p-4 flex items-center gap-4"}><div className={"w-16 h-16 rounded-xl bg-gradient-to-br from-gray-500 to-gray-400 flex items-center justify-center flex-shrink-0"}><Download className={"w-8 h-8 text-white"} /></div>
<div className={"flex-1 min-w-0"}><div className={"text-sm text-muted-foreground mb-2"}>期间入库数</div>
<div className={"text-2xl font-semibold"}>{stats.value?.totalInCount || 0}</div></div></CardContent></Card>
<Card className={"rounded-xl"}><CardContent className={"p-4 flex items-center gap-4"}><div className={"w-16 h-16 rounded-xl bg-gradient-to-br from-red-500 to-red-400 flex items-center justify-center flex-shrink-0"}><TrendingUp className={"w-8 h-8 text-white"} /></div>
<div className={"flex-1 min-w-0"}><div className={"text-sm text-muted-foreground mb-2"}>期间出库数</div>
<div className={"text-2xl font-semibold"}>{stats.value?.totalOutCount || 0}</div></div></CardContent></Card></div></TabsContent>
<TabsContent value={"turnover"}><Card ><CardHeader ><div className={"flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4"}><CardTitle className={"flex items-center gap-2 text-lg font-semibold"}><LineChart className={"w-5 h-5"} />
 库存周转率分析 </CardTitle>
<div className={"flex items-center gap-2"}><label className={"text-sm font-medium"}>日期范围</label>
<DatePicker className={"w-auto"} modelValue={dateRange.value} onUpdate={(v) => { dateRange.value = v as [Date, Date] }} onChange={handleDateRangeChange} /></div></div></CardHeader>
<CardContent ><div className={"flex justify-center py-8"}><div className={"animate-spin rounded-full h-8 w-8 border-b-2 border-primary"} /></div>
null</CardContent></Card></TabsContent>
<TabsContent value={"slow-moving"}><Card ><CardHeader ><div className={"flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4"}><CardTitle className={"flex items-center gap-2 text-lg font-semibold"}><BarChart3 className={"w-5 h-5"} />
 滞销品分析 </CardTitle>
<div className={"flex items-center gap-2"}><label className={"text-sm font-medium"}>滞销天数</label>
<select className={"h-10 rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"} onChange={handleSlowMovingDaysChange}><option value={30}>30 天</option>
<option value={60}>60 天</option>
<option value={90}>90 天</option>
<option value={180}>180 天</option></select></div></div></CardHeader>
<CardContent ><div className={"flex justify-center py-8"}><div className={"animate-spin rounded-full h-8 w-8 border-b-2 border-primary"} /></div>
null</CardContent></Card></TabsContent>
<TabsContent value={"abc"}><div className={"grid gap-4 md:grid-cols-2"}><Card ><CardHeader ><CardTitle className={"text-lg font-semibold"}>ABC 分类占比</CardTitle></CardHeader>
<CardContent ><div className={"flex justify-center py-8"}><div className={"animate-spin rounded-full h-8 w-8 border-b-2 border-primary"} /></div>
null</CardContent></Card>
<Card ><CardHeader ><CardTitle className={"text-lg font-semibold"}>ABC 分析说明</CardTitle></CardHeader>
<CardContent ><div className={"space-y-4"}><div className={"rounded-lg border p-4"}><div className={"font-medium"}>A 类商品</div>
<div className={"text-sm text-muted-foreground mt-1"}>占库存总金额 70% 的商品，需要重点管理</div></div>
<div className={"rounded-lg border p-4"}><div className={"font-medium"}>B 类商品</div>
<div className={"text-sm text-muted-foreground mt-1"}>占库存总金额 20% 的商品，需要常规管理</div></div>
<div className={"rounded-lg border p-4"}><div className={"font-medium"}>C 类商品</div>
<div className={"text-sm text-muted-foreground mt-1"}>占库存总金额 10% 的商品，可以简化管理</div></div></div></CardContent></Card></div></TabsContent>
<TabsContent value={"age"}><div className={"grid gap-4 md:grid-cols-2"}><Card ><CardHeader ><CardTitle className={"text-lg font-semibold"}>库龄分布</CardTitle></CardHeader>
<CardContent ><div className={"flex justify-center py-8"}><div className={"animate-spin rounded-full h-8 w-8 border-b-2 border-primary"} /></div>
null</CardContent></Card>
<Card ><CardHeader ><CardTitle className={"text-lg font-semibold"}>库龄说明</CardTitle></CardHeader>
<CardContent ><div className={"space-y-4"}><div className={"rounded-lg border p-4"}><div className={"font-medium"}>0-30 天</div>
<div className={"text-sm text-muted-foreground mt-1"}>新鲜库存，周转良好</div></div>
<div className={"rounded-lg border p-4"}><div className={"font-medium"}>31-60 天</div>
<div className={"text-sm text-muted-foreground mt-1"}>正常库存，需关注周转</div></div>
<div className={"rounded-lg border p-4"}><div className={"font-medium"}>61-90 天</div>
<div className={"text-sm text-muted-foreground mt-1"}>较长库存，需促销处理</div></div>
<div className={"rounded-lg border p-4"}><div className={"font-medium"}>91-180 天</div>
<div className={"text-sm text-muted-foreground mt-1"}>积压库存，需重点处理</div></div>
<div className={"rounded-lg border p-4"}><div className={"font-medium"}>180 天以上</div>
<div className={"text-sm text-muted-foreground mt-1"}>严重积压，考虑清仓</div></div></div></CardContent></Card></div></TabsContent>
<TabsContent value={"structure"}><div className={"grid gap-4 md:grid-cols-2"}><Card ><CardHeader ><CardTitle className={"text-lg font-semibold"}>库存分类结构</CardTitle></CardHeader>
<CardContent ><div className={"flex justify-center py-8"}><div className={"animate-spin rounded-full h-8 w-8 border-b-2 border-primary"} /></div>
null</CardContent></Card>
<Card ><CardHeader ><CardTitle className={"text-lg font-semibold"}>结构分析</CardTitle></CardHeader>
<CardContent ><div className={"space-y-3"}><p >库存结构分析帮助您了解各类商品在总库存中的占比情况。</p>
<p >合理的库存结构可以：</p>
<ul className={"list-disc list-inside space-y-2 ml-2"}><li >优化资金占用</li>
<li >提高周转效率</li>
<li >降低库存风险</li>
<li >满足客户需求</li></ul></div></CardContent></Card></div></TabsContent></Tabs>
<div className={"flex justify-end mt-6"}><Button className={"flex items-center gap-2"} onClick={handleExport}><Download className={"w-4 h-4"} />
 导出报表 </Button></div></div>
    ) }
  })
  return __vm.__jsx()
}

<script setup lang="ts">
import { ref, onMounted } from 'vue'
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
} from 'lucide-vue-next'
import { useAsync } from '@/composables/useAsync'
import * as echarts from 'echarts'
import { onUnmounted, nextTick } from 'vue'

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

const { loading: statsLoading, execute: fetchStats } = useAsync<InventoryStats>(
  async () => {
    const response = await fetch(`/api/merchant/erp/inventory/stats/summary-report?merchantId=${merchantId}`)
    const data = await response.json()
    return data.data
  }
)

const { loading: turnoverLoading, execute: fetchTurnover } = useAsync<any>(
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

const { loading: slowMovingLoading, execute: fetchSlowMoving } = useAsync<any>(
  async () => {
    const response = await fetch(
      `/api/merchant/erp/inventory/stats/slow-moving?merchantId=${merchantId}&days=${slowMovingDays.value}`
    )
    const data = await response.json()
    return data.data
  }
)

const { loading: abcLoading, execute: fetchAbc } = useAsync<any>(
  async () => {
    const response = await fetch(
      `/api/merchant/erp/inventory/stats/abc-analysis?merchantId=${merchantId}`
    )
    const data = await response.json()
    return data.data
  }
)

const { loading: ageLoading, execute: fetchAge } = useAsync<any>(
  async () => {
    const response = await fetch(
      `/api/merchant/erp/inventory/stats/age-analysis?merchantId=${merchantId}`
    )
    const data = await response.json()
    return data.data
  }
)

const { loading: structureLoading, execute: fetchStructure } = useAsync<any>(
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
</script>

<template>
  <div class="inventory-report">
    <Tabs v-model="activeTab" class="space-y-6">
      <TabsList class="grid w-full grid-cols-6">
        <TabsTrigger value="summary">库存概览</TabsTrigger>
        <TabsTrigger value="turnover">库存周转率</TabsTrigger>
        <TabsTrigger value="slow-moving">滞销品分析</TabsTrigger>
        <TabsTrigger value="abc">ABC 分析</TabsTrigger>
        <TabsTrigger value="age">库龄分析</TabsTrigger>
        <TabsTrigger value="structure">库存结构</TabsTrigger>
      </TabsList>

      <TabsContent value="summary">
        <div class="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
          <Card class="rounded-xl">
            <CardContent class="p-4 flex items-center gap-4">
              <div class="w-16 h-16 rounded-xl bg-gradient-to-br from-blue-500 to-blue-400 flex items-center justify-center flex-shrink-0">
                <Package class="w-8 h-8 text-white" />
              </div>
              <div class="flex-1 min-w-0">
                <div class="text-sm text-muted-foreground mb-2">总库存 SKU 数</div>
                <div class="text-2xl font-semibold">{{ stats?.totalSkus || 0 }}</div>
              </div>
            </CardContent>
          </Card>

          <Card class="rounded-xl">
            <CardContent class="p-4 flex items-center gap-4">
              <div class="w-16 h-16 rounded-xl bg-gradient-to-br from-green-500 to-green-400 flex items-center justify-center flex-shrink-0">
                <DollarSign class="w-8 h-8 text-white" />
              </div>
              <div class="flex-1 min-w-0">
                <div class="text-sm text-muted-foreground mb-2">库存总金额</div>
                <div class="text-2xl font-semibold">{{ formatCurrency(stats?.totalInventoryValue || 0) }}</div>
              </div>
            </CardContent>
          </Card>

          <Card class="rounded-xl">
            <CardContent class="p-4 flex items-center gap-4">
              <div class="w-16 h-16 rounded-xl bg-gradient-to-br from-yellow-500 to-yellow-400 flex items-center justify-center flex-shrink-0">
                <AlertTriangle class="w-8 h-8 text-white" />
              </div>
              <div class="flex-1 min-w-0">
                <div class="text-sm text-muted-foreground mb-2">预警商品数</div>
                <div class="text-2xl font-semibold text-yellow-500">{{ stats?.warningCount || 0 }}</div>
              </div>
            </CardContent>
          </Card>

          <Card class="rounded-xl">
            <CardContent class="p-4 flex items-center gap-4">
              <div class="w-16 h-16 rounded-xl bg-gradient-to-br from-gray-500 to-gray-400 flex items-center justify-center flex-shrink-0">
                <Download class="w-8 h-8 text-white" />
              </div>
              <div class="flex-1 min-w-0">
                <div class="text-sm text-muted-foreground mb-2">期间入库数</div>
                <div class="text-2xl font-semibold">{{ stats?.totalInCount || 0 }}</div>
              </div>
            </CardContent>
          </Card>

          <Card class="rounded-xl">
            <CardContent class="p-4 flex items-center gap-4">
              <div class="w-16 h-16 rounded-xl bg-gradient-to-br from-red-500 to-red-400 flex items-center justify-center flex-shrink-0">
                <TrendingUp class="w-8 h-8 text-white" />
              </div>
              <div class="flex-1 min-w-0">
                <div class="text-sm text-muted-foreground mb-2">期间出库数</div>
                <div class="text-2xl font-semibold">{{ stats?.totalOutCount || 0 }}</div>
              </div>
            </CardContent>
          </Card>
        </div>
      </TabsContent>

      <TabsContent value="turnover">
        <Card>
          <CardHeader>
            <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <CardTitle class="flex items-center gap-2 text-lg font-semibold">
                <LineChart class="w-5 h-5" />
                库存周转率分析
              </CardTitle>
              <div class="flex items-center gap-2">
                <label class="text-sm font-medium">日期范围</label>
                <DatePicker
                  :model-value="dateRange"
                  @update:model-value="dateRange = $event as [Date, Date]"
                  @change="handleDateRangeChange"
                  class="w-auto"
                />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div v-if="turnoverLoading" class="flex justify-center py-8">
              <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
            <div v-else>
              <div ref="chartRefs.turnover" class="h-[400px] w-full"></div>

              <Table class="mt-5">
                <TableHeader>
                  <TableRow>
                    <TableHead>商品名称</TableHead>
                    <TableHead class="w-[120px]">库存价值</TableHead>
                    <TableHead class="w-[120px]">销售金额</TableHead>
                    <TableHead class="w-[100px]">周转率</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <TableRow v-for="row in turnoverData" :key="row.productId">
                    <TableCell class="font-medium">{{ row.productName }}</TableCell>
                    <TableCell>{{ formatCurrency(row.inventoryValue) }}</TableCell>
                    <TableCell>{{ formatCurrency(row.salesValue) }}</TableCell>
                    <TableCell>{{ (row.turnoverRate * 100).toFixed(2) }}%</TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="slow-moving">
        <Card>
          <CardHeader>
            <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <CardTitle class="flex items-center gap-2 text-lg font-semibold">
                <BarChart3 class="w-5 h-5" />
                滞销品分析
              </CardTitle>
              <div class="flex items-center gap-2">
                <label class="text-sm font-medium">滞销天数</label>
                <select
                  v-model="slowMovingDays"
                  @change="handleSlowMovingDaysChange"
                  class="h-10 rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                >
                  <option :value="30">30 天</option>
                  <option :value="60">60 天</option>
                  <option :value="90">90 天</option>
                  <option :value="180">180 天</option>
                </select>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div v-if="slowMovingLoading" class="flex justify-center py-8">
              <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
            <Table v-else>
              <TableHeader>
                <TableRow>
                  <TableHead class="min-w-[180px]">商品名称</TableHead>
                  <TableHead class="w-[100px]">当前库存</TableHead>
                  <TableHead class="w-[120px]">库存价值</TableHead>
                  <TableHead class="w-[120px]">未销售天数</TableHead>
                  <TableHead class="w-[100px]">滞销等级</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow v-for="row in slowMovingProducts" :key="row.productId">
                  <TableCell class="font-medium" :title="row.productName">{{ row.productName }}</TableCell>
                  <TableCell>{{ row.currentStock }}</TableCell>
                  <TableCell>{{ formatCurrency(row.inventoryValue) }}</TableCell>
                  <TableCell>{{ row.daysWithoutSale }} 天</TableCell>
                  <TableCell>
                    <Badge :variant="getSlowMovingLevelVariant(row.slowMovingLevel)" class="text-xs">
                      {{ row.slowMovingLevel }}
                    </Badge>
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="abc">
        <div class="grid gap-4 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle class="text-lg font-semibold">ABC 分类占比</CardTitle>
            </CardHeader>
            <CardContent>
              <div v-if="abcLoading" class="flex justify-center py-8">
                <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
              </div>
              <div v-else ref="chartRefs.abc" class="h-[400px] w-full"></div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle class="text-lg font-semibold">ABC 分析说明</CardTitle>
            </CardHeader>
            <CardContent>
              <div class="space-y-4">
                <div class="rounded-lg border p-4">
                  <div class="font-medium">A 类商品</div>
                  <div class="text-sm text-muted-foreground mt-1">占库存总金额 70% 的商品，需要重点管理</div>
                </div>
                <div class="rounded-lg border p-4">
                  <div class="font-medium">B 类商品</div>
                  <div class="text-sm text-muted-foreground mt-1">占库存总金额 20% 的商品，需要常规管理</div>
                </div>
                <div class="rounded-lg border p-4">
                  <div class="font-medium">C 类商品</div>
                  <div class="text-sm text-muted-foreground mt-1">占库存总金额 10% 的商品，可以简化管理</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </TabsContent>

      <TabsContent value="age">
        <div class="grid gap-4 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle class="text-lg font-semibold">库龄分布</CardTitle>
            </CardHeader>
            <CardContent>
              <div v-if="ageLoading" class="flex justify-center py-8">
                <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
              </div>
              <div v-else ref="chartRefs.age" class="h-[400px] w-full"></div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle class="text-lg font-semibold">库龄说明</CardTitle>
            </CardHeader>
            <CardContent>
              <div class="space-y-4">
                <div class="rounded-lg border p-4">
                  <div class="font-medium">0-30 天</div>
                  <div class="text-sm text-muted-foreground mt-1">新鲜库存，周转良好</div>
                </div>
                <div class="rounded-lg border p-4">
                  <div class="font-medium">31-60 天</div>
                  <div class="text-sm text-muted-foreground mt-1">正常库存，需关注周转</div>
                </div>
                <div class="rounded-lg border p-4">
                  <div class="font-medium">61-90 天</div>
                  <div class="text-sm text-muted-foreground mt-1">较长库存，需促销处理</div>
                </div>
                <div class="rounded-lg border p-4">
                  <div class="font-medium">91-180 天</div>
                  <div class="text-sm text-muted-foreground mt-1">积压库存，需重点处理</div>
                </div>
                <div class="rounded-lg border p-4">
                  <div class="font-medium">180 天以上</div>
                  <div class="text-sm text-muted-foreground mt-1">严重积压，考虑清仓</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </TabsContent>

      <TabsContent value="structure">
        <div class="grid gap-4 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle class="text-lg font-semibold">库存分类结构</CardTitle>
            </CardHeader>
            <CardContent>
              <div v-if="structureLoading" class="flex justify-center py-8">
                <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
              </div>
              <div v-else ref="chartRefs.structure" class="h-[400px] w-full"></div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle class="text-lg font-semibold">结构分析</CardTitle>
            </CardHeader>
            <CardContent>
              <div class="space-y-3">
                <p>库存结构分析帮助您了解各类商品在总库存中的占比情况。</p>
                <p>合理的库存结构可以：</p>
                <ul class="list-disc list-inside space-y-2 ml-2">
                  <li>优化资金占用</li>
                  <li>提高周转效率</li>
                  <li>降低库存风险</li>
                  <li>满足客户需求</li>
                </ul>
              </div>
            </CardContent>
          </Card>
        </div>
      </TabsContent>
    </Tabs>

    <div class="flex justify-end mt-6">
      <Button @click="handleExport" class="flex items-center gap-2">
        <Download class="w-4 h-4" />
        导出报表
      </Button>
    </div>
  </div>
</template>

<style scoped>
.inventory-report {
  padding: 0;
}
</style>

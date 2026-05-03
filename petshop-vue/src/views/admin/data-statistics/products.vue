<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, computed } from 'vue'
import { toast } from 'sonner'
import * as echarts from 'echarts'
import type { EChartsOption } from 'echarts'
import {
  getProductTrend,
  getProductCategoryDistribution,
  getProductStatusDistribution,
  getProductSalesRank,
  exportProductData,
  type ProductTrendData,
  type ProductCategoryDistribution,
  type ProductStatusDistribution,
  type ProductSalesRank
} from '@/api/admin/dataStatistics'
import { ArrowLeft, Search, Download } from 'lucide-vue-next'
import Button from '@/components/ui/button/Button.vue'
import Input from '@/components/ui/input/Input.vue'
import Card from '@/components/ui/card/Card.vue'
import CardContent from '@/components/ui/card/CardContent.vue'
import CardHeader from '@/components/ui/card/CardHeader.vue'
import CardTitle from '@/components/ui/card/CardTitle.vue'
import Label from '@/components/ui/label/Label.vue'
import DatePicker from '@/components/ui/date-picker/DatePicker.vue'
import Progress from '@/components/ui/progress/Progress.vue'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

const startDate = ref<Date | null>(null)
const endDate = ref<Date | null>(null)
const categoryFilter = ref<string>('')
const trendChartRef = ref<HTMLElement>()
const categoryChartRef = ref<HTMLElement>()
const statusChartRef = ref<HTMLElement>()
const salesRankChartRef = ref<HTMLElement>()

let trendChart: echarts.ECharts | null = null
let categoryChart: echarts.ECharts | null = null
let statusChart: echarts.ECharts | null = null
let salesRankChart: echarts.ECharts | null = null

const trendData = ref<ProductTrendData[]>([])
const categoryDistribution = ref<ProductCategoryDistribution[]>([])
const statusDistribution = ref<ProductStatusDistribution>({
  active: 0,
  inactive: 0,
  outOfStock: 0
})
const salesRankData = ref<ProductSalesRank[]>([])

const tableData = ref<ProductTrendData[]>([])

const statusLegend = computed(() => [
  { name: '上架中', value: statusDistribution.value.active, color: '#22c55e' },
  { name: '已下架', value: statusDistribution.value.inactive, color: '#6b7280' },
  { name: '缺货', value: statusDistribution.value.outOfStock, color: '#ef4444' }
])

const calculateActiveRate = (row: ProductTrendData): number => {
  if (row.newProducts === 0) return 0
  return Math.round((row.activeProducts / row.newProducts) * 100)
}

const loadData = async () => {
  if (!startDate.value || !endDate.value) {
    const end = new Date()
    const start = new Date()
    start.setDate(start.getDate() - 7)
    startDate.value = start
    endDate.value = end
  }
  
  await loadTrendData()
  await loadCategoryDistribution()
  await loadStatusDistribution()
  await loadSalesRank()
}

const loadTrendData = async () => {
  if (!trendChartRef.value || !startDate.value || !endDate.value) return
  
  try {
    const formatDate = (date: Date) => date.toISOString().split('T')[0]
    
    trendData.value = await getProductTrend({
      startDate: formatDate(startDate.value),
      endDate: formatDate(endDate.value)
    })
    
    tableData.value = trendData.value
    
    initTrendChart()
  } catch {
    toast.error('加载商品趋势数据失败')
  }
}

const loadCategoryDistribution = async () => {
  if (!categoryChartRef.value) return
  
  try {
    categoryDistribution.value = await getProductCategoryDistribution()
    
    initCategoryChart()
  } catch {
    toast.error('加载商品类目分布失败')
  }
}

const loadStatusDistribution = async () => {
  if (!statusChartRef.value) return
  
  try {
    statusDistribution.value = await getProductStatusDistribution()
    
    initStatusChart()
  } catch {
    toast.error('加载商品状态分布失败')
  }
}

const loadSalesRank = async () => {
  if (!salesRankChartRef.value) return
  
  try {
    salesRankData.value = await getProductSalesRank({ limit: 10, type: 'sales' })
    
    initSalesRankChart()
  } catch {
    toast.error('加载商品销量排行失败')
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
      data: ['新增商品', '上架商品']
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
        name: '新增商品',
        type: 'bar',
        data: trendData.value.map(item => item.newProducts),
        itemStyle: { color: '#3b82f6' }
      },
      {
        name: '上架商品',
        type: 'line',
        smooth: true,
        data: trendData.value.map(item => item.activeProducts),
        itemStyle: { color: '#22c55e' },
        lineStyle: { width: 3 }
      }
    ]
  }
  
  trendChart.setOption(option)
}

const initCategoryChart = () => {
  if (!categoryChartRef.value) return
  
  if (!categoryChart) {
    categoryChart = echarts.init(categoryChartRef.value)
  }
  
  const colors = ['#3b82f6', '#22c55e', '#f59e0b', '#ef4444', '#6b7280']
  
  const option: EChartsOption = {
    tooltip: {
      trigger: 'item',
      formatter: '{b}: {c} 个 ({d}%)'
    },
    legend: {
      orient: 'vertical',
      left: 'left'
    },
    series: [
      {
        name: '商品类目',
        type: 'pie',
        radius: '60%',
        data: categoryDistribution.value.map((item, index) => ({
          value: item.count,
          name: item.category,
          itemStyle: { color: colors[index % colors.length] }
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
  
  categoryChart.setOption(option)
}

const initStatusChart = () => {
  if (!statusChartRef.value) return
  
  if (!statusChart) {
    statusChart = echarts.init(statusChartRef.value)
  }
  
  const option: EChartsOption = {
    tooltip: {
      trigger: 'item',
      formatter: '{b}: {c} 个 ({d}%)'
    },
    legend: {
      orient: 'vertical',
      left: 'left'
    },
    series: [
      {
        name: '商品状态',
        type: 'pie',
        radius: '60%',
        data: [
          {
            value: statusDistribution.value.active,
            name: '上架中',
            itemStyle: { color: '#22c55e' }
          },
          {
            value: statusDistribution.value.inactive,
            name: '已下架',
            itemStyle: { color: '#6b7280' }
          },
          {
            value: statusDistribution.value.outOfStock,
            name: '缺货',
            itemStyle: { color: '#ef4444' }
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

const initSalesRankChart = () => {
  if (!salesRankChartRef.value) return
  
  if (!salesRankChart) {
    salesRankChart = echarts.init(salesRankChartRef.value)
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
      containLabel: true
    },
    xAxis: {
      type: 'value',
      name: '销量'
    },
    yAxis: {
      type: 'category',
      data: salesRankData.value.map(item => item.name).reverse()
    },
    series: [
      {
        name: '销量',
        type: 'bar',
        data: salesRankData.value.map(item => item.sales).reverse(),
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
  
  salesRankChart.setOption(option)
}

const handleExport = async () => {
  if (!startDate.value || !endDate.value) {
    toast.warning('请选择日期范围')
    return
  }
  
  try {
    const formatDate = (date: Date) => date.toISOString().split('T')[0]
    
    const blob = await exportProductData({
      startDate: formatDate(startDate.value),
      endDate: formatDate(endDate.value)
    })
    
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `商品统计报表_${formatDate(startDate.value)}_${formatDate(endDate.value)}.xlsx`
    link.click()
    window.URL.revokeObjectURL(url)
    
    toast.success('导出成功')
  } catch {
    toast.error('导出失败')
  }
}

const handleResize = () => {
  trendChart?.resize()
  categoryChart?.resize()
  statusChart?.resize()
  salesRankChart?.resize()
}

onMounted(() => {
  const end = new Date()
  const start = new Date()
  start.setDate(start.getDate() - 7)
  startDate.value = start
  endDate.value = end
  
  loadData()
  window.addEventListener('resize', handleResize)
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', handleResize)
  trendChart?.dispose()
  categoryChart?.dispose()
  statusChart?.dispose()
  salesRankChart?.dispose()
})
</script>

<template>
  <div class="product-statistics-container p-6 space-y-6">
    <Card>
      <CardContent class="pt-6">
        <div class="flex items-center justify-between">
          <div>
            <h2 class="text-2xl font-bold text-foreground">商品统计</h2>
            <p class="text-sm text-muted-foreground mt-1">平台商品数据分析与趋势</p>
          </div>
          <Button variant="outline" @click="$router.back()">
            <ArrowLeft class="h-4 w-4 mr-2" />
            返回
          </Button>
        </div>
      </CardContent>
    </Card>

    <Card>
      <CardContent class="pt-6">
        <div class="flex flex-wrap items-end gap-4">
          <div class="space-y-2">
            <Label>开始日期</Label>
            <DatePicker
              v-model="startDate"
              placeholder="开始日期"
              class="w-[180px]"
            />
          </div>
          <div class="space-y-2">
            <Label>结束日期</Label>
            <DatePicker
              v-model="endDate"
              placeholder="结束日期"
              class="w-[180px]"
            />
          </div>
          <div class="space-y-2">
            <Label>商品类目</Label>
            <Select v-model="categoryFilter" @update:model-value="loadData">
              <SelectTrigger class="w-[150px]">
                <SelectValue placeholder="全部类目" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="食品粮草">食品粮草</SelectItem>
                <SelectItem value="清洁用品">清洁用品</SelectItem>
                <SelectItem value="玩具用品">玩具用品</SelectItem>
                <SelectItem value="服饰用品">服饰用品</SelectItem>
                <SelectItem value="医疗用品">医疗用品</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="flex gap-2">
            <Button @click="loadData">
              <Search class="h-4 w-4 mr-2" />
              查询
            </Button>
            <Button variant="outline" class="bg-green-600 hover:bg-green-700 text-white" @click="handleExport">
              <Download class="h-4 w-4 mr-2" />
              导出报表
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>

    <Card>
      <CardHeader>
        <CardTitle>商品增长趋势</CardTitle>
      </CardHeader>
      <CardContent>
        <div ref="trendChartRef" class="h-[350px] w-full"></div>
      </CardContent>
    </Card>

    <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
      <Card>
        <CardHeader>
          <CardTitle>商品类目分布</CardTitle>
        </CardHeader>
        <CardContent>
          <div ref="categoryChartRef" class="h-[350px] w-full"></div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>商品状态分布</CardTitle>
        </CardHeader>
        <CardContent>
          <div ref="statusChartRef" class="h-[350px] w-full"></div>
          <div class="mt-5 p-4 bg-muted/50 rounded-md">
            <div
              v-for="item in statusLegend"
              :key="item.name"
              class="flex items-center gap-3 py-2 border-b border-border last:border-0"
            >
              <span
                class="w-3 h-3 rounded-full flex-shrink-0"
                :style="{ backgroundColor: item.color }"
              />
              <span class="flex-1 text-sm text-muted-foreground">{{ item.name }}</span>
              <span class="text-sm font-semibold text-foreground">{{ item.value }} 个</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>

    <Card>
      <CardHeader>
        <CardTitle>商品销量 TOP10</CardTitle>
      </CardHeader>
      <CardContent>
        <div ref="salesRankChartRef" class="h-[350px] w-full"></div>
      </CardContent>
    </Card>

    <Card>
      <CardHeader>
        <CardTitle>商品数据表格</CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead class="w-[120px]">日期</TableHead>
              <TableHead class="w-[100px]">新增商品</TableHead>
              <TableHead class="w-[100px]">上架商品</TableHead>
              <TableHead>上架率</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow v-for="row in tableData" :key="row.date">
              <TableCell class="font-mono">{{ row.date }}</TableCell>
              <TableCell>{{ row.newProducts }}</TableCell>
              <TableCell>{{ row.activeProducts }}</TableCell>
              <TableCell>
                <div class="flex items-center gap-3">
                  <Progress
                    :model-value="calculateActiveRate(row)"
                    variant="success"
                    class="w-[200px]"
                  />
                  <span class="text-sm text-muted-foreground w-12">
                    {{ calculateActiveRate(row) }}%
                  </span>
                </div>
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  </div>
</template>

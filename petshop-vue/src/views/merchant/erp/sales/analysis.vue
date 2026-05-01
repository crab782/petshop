<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { TrendingUp, BarChart, PieChart, LineChart, Users, ShoppingCart } from 'lucide-vue-next'
import type { EChartsOption } from 'echarts'
import * as echarts from 'echarts'
import Card from '@/components/ui/card/Card.vue'
import CardHeader from '@/components/ui/card/CardHeader.vue'
import CardTitle from '@/components/ui/card/CardTitle.vue'
import CardContent from '@/components/ui/card/CardContent.vue'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

interface AnalysisData {
  salesTrend: TrendData[]
  categoryComparison: CategoryData[]
  customerAnalysis: CustomerData[]
  productAnalysis: ProductData[]
}

interface TrendData {
  date: string
  sales: number
  orders: number
  customers: number
}

interface CategoryData {
  name: string
  current: number
  previous: number
}

interface CustomerData {
  type: string
  value: number
}

interface ProductData {
  name: string
  sales: number
  inventory: number
  turnover: number
}

const analysisData = ref<AnalysisData | null>(null)
const trendChartRef = ref<HTMLElement | null>(null)
const categoryChartRef = ref<HTMLElement | null>(null)
const customerChartRef = ref<HTMLElement | null>(null)
const productChartRef = ref<HTMLElement | null>(null)

let trendChartInstance: echarts.ECharts | null = null
let categoryChartInstance: echarts.ECharts | null = null
let customerChartInstance: echarts.ECharts | null = null
let productChartInstance: echarts.ECharts | null = null

const timeRange = ref<'week' | 'month' | 'quarter'>('month')

const loadAnalysisData = async () => {
  analysisData.value = {
    salesTrend: [
      { date: '2024-01-01', sales: 12500, orders: 68, customers: 45 },
      { date: '2024-01-05', sales: 15800, orders: 82, customers: 56 },
      { date: '2024-01-10', sales: 18200, orders: 95, customers: 68 },
      { date: '2024-01-15', sales: 22100, orders: 112, customers: 78 },
      { date: '2024-01-20', sales: 25600, orders: 128, customers: 89 },
      { date: '2024-01-25', sales: 28560, orders: 156, customers: 102 }
    ],
    categoryComparison: [
      { name: '宠物食品', current: 125600, previous: 108000 },
      { name: '宠物用品', current: 56300, previous: 48500 },
      { name: '宠物医疗', current: 45800, previous: 52000 },
      { name: '宠物玩具', current: 32500, previous: 28900 },
      { name: '宠物服装', current: 24100, previous: 19600 }
    ],
    customerAnalysis: [
      { type: '新客户', value: 35 },
      { type: '回头客', value: 45 },
      { type: '忠诚客户', value: 20 }
    ],
    productAnalysis: [
      { name: '猫粮 - 皇家成猫粮 2kg', sales: 458, inventory: 120, turnover: 3.8 },
      { name: '狗粮 - 渴望鸡肉味 1kg', sales: 389, inventory: 85, turnover: 4.6 },
      { name: '猫砂 - 豆腐猫砂 6L', sales: 520, inventory: 200, turnover: 2.6 },
      { name: '宠物沐浴露 - 除臭杀菌', sales: 286, inventory: 65, turnover: 4.4 },
      { name: '猫抓板 - 瓦楞纸', sales: 358, inventory: 150, turnover: 2.4 }
    ]
  }
}

const initTrendChart = () => {
  if (!trendChartRef.value || !analysisData.value?.salesTrend) return
  
  trendChartInstance = echarts.init(trendChartRef.value)
  
  const option: EChartsOption = {
    tooltip: {
      trigger: 'axis'
    },
    legend: {
      data: ['销售额', '订单数', '客户数'],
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
      boundaryGap: false,
      data: analysisData.value.salesTrend.map(item => item.date)
    },
    yAxis: [
      {
        type: 'value',
        name: '销售额',
        position: 'left',
        axisLabel: {
          formatter: (value) => `¥${(value / 1000).toFixed(0)}k`
        }
      },
      {
        type: 'value',
        name: '数量',
        position: 'right'
      }
    ],
    series: [
      {
        name: '销售额',
        type: 'line',
        data: analysisData.value.salesTrend.map(item => item.sales),
        itemStyle: { color: '#3b82f6' },
        lineStyle: { width: 3 },
        smooth: true,
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(59, 130, 246, 0.3)' },
            { offset: 1, color: 'rgba(59, 130, 246, 0)' }
          ])
        }
      },
      {
        name: '订单数',
        type: 'line',
        yAxisIndex: 1,
        data: analysisData.value.salesTrend.map(item => item.orders),
        itemStyle: { color: '#22c55e' },
        lineStyle: { width: 2 },
        smooth: true
      },
      {
        name: '客户数',
        type: 'line',
        yAxisIndex: 1,
        data: analysisData.value.salesTrend.map(item => item.customers),
        itemStyle: { color: '#f59e0b' },
        lineStyle: { width: 2 },
        smooth: true
      }
    ]
  }
  
  trendChartInstance.setOption(option)
}

const initCategoryChart = () => {
  if (!categoryChartRef.value || !analysisData.value?.categoryComparison) return
  
  categoryChartInstance = echarts.init(categoryChartRef.value)
  
  const option: EChartsOption = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      }
    },
    legend: {
      data: ['本期', '上期'],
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
      data: analysisData.value.categoryComparison.map(item => item.name)
    },
    yAxis: {
      type: 'value',
      axisLabel: {
        formatter: (value) => `¥${(value / 1000).toFixed(0)}k`
      }
    },
    series: [
      {
        name: '本期',
        type: 'bar',
        data: analysisData.value.categoryComparison.map(item => item.current),
        itemStyle: { color: '#3b82f6' },
        barWidth: '30%'
      },
      {
        name: '上期',
        type: 'bar',
        data: analysisData.value.categoryComparison.map(item => item.previous),
        itemStyle: { color: '#94a3b8' },
        barWidth: '30%'
      }
    ]
  }
  
  categoryChartInstance.setOption(option)
}

const initCustomerChart = () => {
  if (!customerChartRef.value || !analysisData.value?.customerAnalysis) return
  
  customerChartInstance = echarts.init(customerChartRef.value)
  
  const option: EChartsOption = {
    tooltip: {
      trigger: 'item',
      formatter: '{b}: {c}%'
    },
    legend: {
      orient: 'vertical',
      left: 'left',
      top: 'middle'
    },
    series: [
      {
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
          show: true,
          formatter: '{b}\n{c}%'
        },
        data: analysisData.value.customerAnalysis.map((item, index) => ({
          name: item.type,
          value: item.value,
          itemStyle: {
            color: ['#3b82f6', '#22c55e', '#f59e0b'][index]
          }
        }))
      }
    ]
  }
  
  customerChartInstance.setOption(option)
}

const initProductChart = () => {
  if (!productChartRef.value || !analysisData.value?.productAnalysis) return
  
  productChartInstance = echarts.init(productChartRef.value)
  
  const option: EChartsOption = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      }
    },
    legend: {
      data: ['销量', '库存', '周转率'],
      bottom: 0
    },
    grid: {
      left: '3%',
      right: '8%',
      bottom: '15%',
      top: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'value'
    },
    yAxis: {
      type: 'category',
      data: analysisData.value.productAnalysis.map(item => item.name.substring(0, 10) + '...')
    },
    series: [
      {
        name: '销量',
        type: 'bar',
        data: analysisData.value.productAnalysis.map(item => item.sales),
        itemStyle: { color: '#3b82f6' }
      },
      {
        name: '库存',
        type: 'bar',
        data: analysisData.value.productAnalysis.map(item => item.inventory),
        itemStyle: { color: '#22c55e' }
      },
      {
        name: '周转率',
        type: 'bar',
        data: analysisData.value.productAnalysis.map(item => item.turnover),
        itemStyle: { color: '#f59e0b' }
      }
    ]
  }
  
  productChartInstance.setOption(option)
}

const handleResize = () => {
  trendChartInstance?.resize()
  categoryChartInstance?.resize()
  customerChartInstance?.resize()
  productChartInstance?.resize()
}

const handleTimeRangeChange = () => {
  loadAnalysisData().then(() => {
    setTimeout(() => {
      initTrendChart()
      initCategoryChart()
      initCustomerChart()
      initProductChart()
    }, 100)
  })
}

const formatCurrency = (value: number) => {
  return `¥${value.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
}

const getGrowthRate = (current: number, previous: number) => {
  if (previous === 0) return 0
  return ((current - previous) / previous * 100).toFixed(1)
}

onMounted(async () => {
  await loadAnalysisData()
  setTimeout(() => {
    initTrendChart()
    initCategoryChart()
    initCustomerChart()
    initProductChart()
  }, 100)
  
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
  trendChartInstance?.dispose()
  categoryChartInstance?.dispose()
  customerChartInstance?.dispose()
  productChartInstance?.dispose()
})
</script>

<template>
  <div class="sales-analysis">
    <Card class="mb-4">
      <CardHeader>
        <div class="flex justify-between items-center">
          <CardTitle class="flex items-center gap-2">
            <BarChart class="w-5 h-5 text-blue-500" />
            销售分析
          </CardTitle>
          <Select :model-value="timeRange" @update:model-value="(v) => { timeRange = v as any; handleTimeRangeChange() }">
            <SelectTrigger class="w-[140px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="week">本周</SelectItem>
              <SelectItem value="month">本月</SelectItem>
              <SelectItem value="quarter">本季度</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </CardHeader>
    </Card>

    <Card class="mb-4">
      <CardHeader>
        <CardTitle class="flex items-center gap-2">
          <LineChart class="w-5 h-5 text-blue-500" />
          销售趋势分析
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div ref="trendChartRef" class="h-80 w-full"></div>
      </CardContent>
    </Card>

    <div class="grid grid-cols-2 gap-4 mb-4">
      <Card>
        <CardHeader>
          <CardTitle class="flex items-center gap-2">
            <BarChart class="w-5 h-5 text-green-500" />
            分类销售对比
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div ref="categoryChartRef" class="h-72 w-full"></div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle class="flex items-center gap-2">
            <Users class="w-5 h-5 text-yellow-500" />
            客户结构分析
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div ref="customerChartRef" class="h-72 w-full"></div>
        </CardContent>
      </Card>
    </div>

    <Card class="mb-4">
      <CardHeader>
        <CardTitle class="flex items-center gap-2">
          <ShoppingCart class="w-5 h-5 text-purple-500" />
          商品销售分析
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div ref="productChartRef" class="h-72 w-full"></div>
      </CardContent>
    </Card>

    <Card>
      <CardHeader>
        <CardTitle class="flex items-center gap-2">
          <TrendingUp class="w-5 h-5 text-blue-500" />
          分类增长分析
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div class="overflow-x-auto">
          <table class="min-w-full">
            <thead>
              <tr class="border-b border-gray-200">
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">分类名称</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600 w-32">本期销售额</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600 w-32">上期销售额</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600 w-24">增长率</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600 w-44">增长趋势</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="category in analysisData?.categoryComparison || []" :key="category.name" class="border-b border-gray-100 hover:bg-gray-50 transition">
                <td class="py-3 px-4 text-sm font-medium text-gray-900">{{ category.name }}</td>
                <td class="py-3 px-4 text-sm font-medium text-red-600">{{ formatCurrency(category.current) }}</td>
                <td class="py-3 px-4 text-sm text-gray-700">{{ formatCurrency(category.previous) }}</td>
                <td class="py-3 px-4">
                  <span class="text-sm font-medium" :class="category.current >= category.previous ? 'text-green-600' : 'text-red-600'">
                    {{ category.current >= category.previous ? '+' : '' }}{{ getGrowthRate(category.current, category.previous) }}%
                  </span>
                </td>
                <td class="py-3 px-4">
                  <div class="flex items-center gap-2">
                    <div class="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                      <div 
                        class="h-full rounded-full transition-all" 
                        :class="category.current >= category.previous ? 'bg-green-500' : 'bg-red-500'"
                        :style="{ width: `${Math.min(Math.abs(Number(getGrowthRate(category.current, category.previous))), 100)}%` }"
                      ></div>
                    </div>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  </div>
</template>

<style scoped>
.sales-analysis {
  padding: 0;
}
</style>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed } from 'vue'
import { Download, TrendingUp, PieChart, LineChart, BarChart } from 'lucide-vue-next'
import type { EChartsOption } from 'echarts'
import * as echarts from 'echarts'
import { useAsync } from '@/composables/useAsync'
import Button from '@/components/ui/button/Button.vue'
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
import Badge from '@/components/ui/badge/Badge.vue'

interface PurchaseStats {
  monthPurchaseAmount: number
  orderCount: number
  avgOrderValue: number
  supplierCount: number
  monthGrowthRate: number
  monthlyData: MonthlyData[]
  supplierData: SupplierData[]
  priceTrendData: PriceTrendData[]
  topProducts: TopProduct[]
}

interface MonthlyData {
  month: string
  amount: number
  orderCount: number
}

interface SupplierData {
  name: string
  amount: number
  orderCount: number
}

interface PriceTrendData {
  date: string
  productName: string
  price: number
}

interface TopProduct {
  name: string
  purchaseCount: number
  amount: number
}

const stats = ref<PurchaseStats | null>(null)
const purchaseChartRef = ref<HTMLElement | null>(null)
const supplierChartRef = ref<HTMLElement | null>(null)
const priceTrendChartRef = ref<HTMLElement | null>(null)

let purchaseChartInstance: echarts.ECharts | null = null
let supplierChartInstance: echarts.ECharts | null = null
let priceTrendChartInstance: echarts.ECharts | null = null

const timeRange = ref<'month' | 'quarter' | 'year'>('month')
const selectedMonth = ref<Date>(new Date())

const { loading, error, execute } = useAsync<PurchaseStats>(
  () => Promise.resolve({
    monthPurchaseAmount: 125600,
    orderCount: 28,
    avgOrderValue: 4485.71,
    supplierCount: 24,
    monthGrowthRate: 12.5,
    monthlyData: [
      { month: '2023-08', amount: 85600, orderCount: 22 },
      { month: '2023-09', amount: 92300, orderCount: 25 },
      { month: '2023-10', amount: 78900, orderCount: 20 },
      { month: '2023-11', amount: 105000, orderCount: 26 },
      { month: '2023-12', amount: 118000, orderCount: 30 },
      { month: '2024-01', amount: 125600, orderCount: 28 }
    ],
    supplierData: [
      { name: '宠物食品有限公司', amount: 45800, orderCount: 8 },
      { name: '宠物用品批发商', amount: 38600, orderCount: 10 },
      { name: '宠物医疗器材公司', amount: 34500, orderCount: 6 },
      { name: '宠物玩具供应商', amount: 28900, orderCount: 7 },
      { name: '宠物服装供应商', amount: 18700, orderCount: 5 },
      { name: '其他供应商', amount: 24100, orderCount: 8 }
    ],
    priceTrendData: [
      { date: '2024-01-01', productName: '猫粮 - 皇家成猫粮 2kg', price: 145 },
      { date: '2024-01-08', productName: '猫粮 - 皇家成猫粮 2kg', price: 148 },
      { date: '2024-01-15', productName: '猫粮 - 皇家成猫粮 2kg', price: 150 },
      { date: '2024-01-22', productName: '猫粮 - 皇家成猫粮 2kg', price: 150 },
      { date: '2024-01-29', productName: '猫粮 - 皇家成猫粮 2kg', price: 152 },
      { date: '2024-01-01', productName: '狗粮 - 渴望鸡肉味 1kg', price: 98 },
      { date: '2024-01-08', productName: '狗粮 - 渴望鸡肉味 1kg', price: 98 },
      { date: '2024-01-15', productName: '狗粮 - 渴望鸡肉味 1kg', price: 100 },
      { date: '2024-01-22', productName: '狗粮 - 渴望鸡肉味 1kg', price: 100 },
      { date: '2024-01-29', productName: '狗粮 - 渴望鸡肉味 1kg', price: 102 }
    ],
    topProducts: [
      { name: '猫粮 - 皇家成猫粮 2kg', purchaseCount: 450, amount: 67500 },
      { name: '狗粮 - 渴望鸡肉味 1kg', purchaseCount: 380, amount: 38000 },
      { name: '猫砂 - 豆腐猫砂 6L', purchaseCount: 520, amount: 18200 },
      { name: '宠物沐浴露 - 除臭杀菌', purchaseCount: 280, amount: 23800 },
      { name: '猫抓板 - 瓦楞纸', purchaseCount: 350, amount: 8750 },
      { name: '宠物牵引绳 - 中型犬', purchaseCount: 200, amount: 9000 },
      { name: '宠物项圈 - 可调节', purchaseCount: 300, amount: 6000 },
      { name: '体温计 - 电子', purchaseCount: 150, amount: 12000 },
      { name: '注射器 - 一次性', purchaseCount: 1500, amount: 3000 },
      { name: '宠物 T 恤 - 中号', purchaseCount: 180, amount: 9000 }
    ]
  })
)

const formatCurrency = (value: number) => {
  return `¥${value.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
}

const initPurchaseChart = () => {
  if (!purchaseChartRef.value || !stats.value?.monthlyData) return
  
  purchaseChartInstance = echarts.init(purchaseChartRef.value)
  
  const option: EChartsOption = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      }
    },
    legend: {
      data: ['采购金额', '订单数'],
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
      data: stats.value.monthlyData.map(item => item.month)
    },
    yAxis: [
      {
        type: 'value',
        name: '金额',
        position: 'left',
        axisLabel: {
          formatter: (value) => `¥${(value / 1000).toFixed(0)}k`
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
        name: '采购金额',
        type: 'bar',
        data: stats.value.monthlyData.map(item => item.amount),
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: '#3b82f6' },
            { offset: 1, color: '#60a5fa' }
          ])
        },
        barWidth: '40%'
      },
      {
        name: '订单数',
        type: 'line',
        yAxisIndex: 1,
        data: stats.value.monthlyData.map(item => item.orderCount),
        itemStyle: {
          color: '#22c55e'
        },
        lineStyle: {
          width: 3
        },
        symbol: 'circle',
        symbolSize: 8
      }
    ]
  }
  
  purchaseChartInstance.setOption(option)
}

const initSupplierChart = () => {
  if (!supplierChartRef.value || !stats.value?.supplierData) return
  
  supplierChartInstance = echarts.init(supplierChartRef.value)
  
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
        name: '采购金额',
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
        data: stats.value.supplierData.map(item => ({
          name: item.name,
          value: item.amount
        }))
      }
    ]
  }
  
  supplierChartInstance.setOption(option)
}

const initPriceTrendChart = () => {
  if (!priceTrendChartRef.value || !stats.value?.priceTrendData) return
  
  priceTrendChartInstance = echarts.init(priceTrendChartRef.value)
  
  const products = Array.from(new Set(stats.value.priceTrendData.map(item => item.productName)))
  
  const option: EChartsOption = {
    tooltip: {
      trigger: 'axis'
    },
    legend: {
      data: products,
      bottom: 0,
      type: 'scroll'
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
      data: ['2024-01-01', '2024-01-08', '2024-01-15', '2024-01-22', '2024-01-29']
    },
    yAxis: {
      type: 'value',
      name: '价格',
      axisLabel: {
        formatter: '¥{value}'
      }
    },
    series: products.map((productName, index) => {
      const productData = stats.value!.priceTrendData
        .filter(item => item.productName === productName)
        .map(item => item.price)
      
      const colors = ['#5470c6', '#91cc75', '#fac858', '#ee6666', '#73c0de']
      
      return {
        name: productName,
        type: 'line',
        smooth: true,
        data: productData,
        itemStyle: {
          color: colors[index % colors.length]
        },
        lineStyle: {
          width: 2
        },
        symbol: 'circle',
        symbolSize: 8
      }
    })
  }
  
  priceTrendChartInstance.setOption(option)
}

const handleResize = () => {
  purchaseChartInstance?.resize()
  supplierChartInstance?.resize()
  priceTrendChartInstance?.resize()
}

const handleTimeRangeChange = () => {
  execute().then(() => {
    setTimeout(() => {
      initPurchaseChart()
      initSupplierChart()
      initPriceTrendChart()
    }, 100)
  })
}

const handleExport = () => {
  console.log('报表导出功能开发中...')
}

const handleExportExcel = () => {
  console.log('Excel 导出功能开发中...')
}

onMounted(async () => {
  const result = await execute()
  if (result) {
    stats.value = result
    setTimeout(() => {
      initPurchaseChart()
      initSupplierChart()
      initPriceTrendChart()
    }, 100)
  }
  
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
  purchaseChartInstance?.dispose()
  supplierChartInstance?.dispose()
  priceTrendChartInstance?.dispose()
})
</script>

<template>
  <div class="purchase-report">
    <div class="grid grid-cols-4 gap-4 mb-4">
      <Card>
        <CardContent class="pt-6">
          <div class="flex items-center gap-4">
            <div class="w-16 h-16 rounded-xl bg-gradient-to-br from-blue-500 to-blue-400 flex items-center justify-center flex-shrink-0">
              <BarChart class="w-8 h-8 text-white" />
            </div>
            <div class="min-w-0 flex-1">
              <div class="text-sm text-gray-500 mb-2">本月采购金额</div>
              <div class="text-2xl font-semibold text-gray-900">{{ formatCurrency(stats?.monthPurchaseAmount || 0) }}</div>
            </div>
          </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardContent class="pt-6">
          <div class="flex items-center gap-4">
            <div class="w-16 h-16 rounded-xl bg-gradient-to-br from-green-500 to-green-400 flex items-center justify-center flex-shrink-0">
              <TrendingUp class="w-8 h-8 text-white" />
            </div>
            <div class="min-w-0 flex-1">
              <div class="text-sm text-gray-500 mb-2">本月订单数</div>
              <div class="text-2xl font-semibold text-gray-900">{{ stats?.orderCount || 0 }}<span class="text-sm font-normal text-gray-500 ml-1">单</span></div>
            </div>
          </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardContent class="pt-6">
          <div class="flex items-center gap-4">
            <div class="w-16 h-16 rounded-xl bg-gradient-to-br from-yellow-500 to-yellow-400 flex items-center justify-center flex-shrink-0">
              <PieChart class="w-8 h-8 text-white" />
            </div>
            <div class="min-w-0 flex-1">
              <div class="text-sm text-gray-500 mb-2">平均订单金额</div>
              <div class="text-2xl font-semibold text-gray-900">{{ formatCurrency(stats?.avgOrderValue || 0) }}</div>
            </div>
          </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardContent class="pt-6">
          <div class="flex items-center gap-4">
            <div class="w-16 h-16 rounded-xl bg-gradient-to-br from-gray-500 to-gray-400 flex items-center justify-center flex-shrink-0">
              <TrendingUp class="w-8 h-8 text-white" />
            </div>
            <div class="min-w-0 flex-1">
              <div class="text-sm text-gray-500 mb-2">环比增长率</div>
              <div class="text-2xl font-semibold" :class="stats?.monthGrowthRate && stats.monthGrowthRate >= 0 ? 'text-green-600' : 'text-red-600'">
                {{ stats?.monthGrowthRate && stats.monthGrowthRate >= 0 ? '+' : '' }}{{ stats?.monthGrowthRate || 0 }}%
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>

    <Card class="mb-4">
      <CardHeader>
        <div class="flex justify-between items-center">
          <CardTitle>报表筛选</CardTitle>
          <div class="flex gap-3">
            <Button @click="handleExport">
              <Download class="w-4 h-4 mr-2" />
              导出 PDF
            </Button>
            <Button variant="secondary" @click="handleExportExcel">
              <Download class="w-4 h-4 mr-2" />
              导出 Excel
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div class="flex items-center gap-6">
          <div class="flex items-center gap-2">
            <span class="text-sm text-gray-600">时间范围</span>
            <Select :model-value="timeRange" @update:model-value="(v) => { timeRange = v as any; handleTimeRangeChange() }">
              <SelectTrigger class="w-[140px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="month">近 1 个月</SelectItem>
                <SelectItem value="quarter">近 3 个月</SelectItem>
                <SelectItem value="year">近 1 年</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </CardContent>
    </Card>

    <div class="grid grid-cols-3 gap-4 mb-4">
      <Card class="col-span-2">
        <CardHeader>
          <CardTitle class="flex items-center gap-2">
            <BarChart class="w-5 h-5 text-blue-500" />
            月度采购金额统计
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div ref="purchaseChartRef" class="h-80 w-full"></div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle class="flex items-center gap-2">
            <PieChart class="w-5 h-5 text-blue-500" />
            供应商采购金额占比
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div ref="supplierChartRef" class="h-80 w-full"></div>
        </CardContent>
      </Card>
    </div>

    <Card class="mb-4">
      <CardHeader>
        <CardTitle class="flex items-center gap-2">
          <LineChart class="w-5 h-5 text-blue-500" />
          主要商品价格趋势
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div ref="priceTrendChartRef" class="h-96 w-full"></div>
      </CardContent>
    </Card>

    <Card>
      <CardHeader>
        <CardTitle class="flex items-center gap-2">
          <TrendingUp class="w-5 h-5 text-blue-500" />
          采购商品 Top 10
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div class="overflow-x-auto">
          <table class="min-w-full">
            <thead>
              <tr class="border-b border-gray-200">
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600 w-16">排名</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">商品名称</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600 w-28">采购数量</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600 w-32">采购金额</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600 w-32">占比</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(product, index) in stats?.topProducts || []" :key="index" class="border-b border-gray-100 hover:bg-gray-50 transition">
                <td class="py-3 px-4">
                  <Badge :class="index < 3 ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-800'">
                    {{ index + 1 }}
                  </Badge>
                </td>
                <td class="py-3 px-4 text-sm text-gray-700">{{ product.name }}</td>
                <td class="py-3 px-4 text-sm text-gray-700">{{ product.purchaseCount }}</td>
                <td class="py-3 px-4 text-sm font-medium text-red-600">{{ formatCurrency(product.amount) }}</td>
                <td class="py-3 px-4">
                  <div class="flex items-center gap-2">
                    <div class="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                      <div 
                        class="h-full bg-blue-500 rounded-full transition-all" 
                        :style="{ width: `${stats?.monthPurchaseAmount ? (product.amount / stats.monthPurchaseAmount * 100) : 0}%` }"
                      ></div>
                    </div>
                    <span class="text-xs text-gray-500 w-12 text-right">
                      {{ stats?.monthPurchaseAmount ? (product.amount / stats.monthPurchaseAmount * 100).toFixed(1) : 0 }}%
                    </span>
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
.purchase-report {
  padding: 0;
}
</style>

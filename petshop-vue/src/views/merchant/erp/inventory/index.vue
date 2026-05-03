<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { toast } from 'sonner'
import { Package, ArrowDownToLine, ArrowUpToLine, AlertTriangle, TrendingUp, DollarSign, ShoppingCart, ClipboardList, ArrowLeftRight } from 'lucide-vue-next'
import Card from '@/components/ui/card/Card.vue'
import CardContent from '@/components/ui/card/CardContent.vue'
import CardHeader from '@/components/ui/card/CardHeader.vue'
import CardTitle from '@/components/ui/card/CardTitle.vue'
import CardDescription from '@/components/ui/card/CardDescription.vue'
import Button from '@/components/ui/button/Button.vue'
import Badge from '@/components/ui/badge/Badge.vue'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import type { EChartsOption } from 'echarts'
import * as echarts from 'echarts'
import { onUnmounted } from 'vue'

const router = useRouter()

interface InventoryStats {
  totalSkuCount: number
  totalInventoryValue: number
  warningCount: number
  todayInCount: number
  todayOutCount: number
  trendData: {
    date: string
    inCount: number
    outCount: number
  }[]
  warningProducts: WarningProduct[]
}

interface WarningProduct {
  id: number
  name: string
  currentStock: number
  warningThreshold: number
  warehouse: string
  warningType: 'low_stock' | 'near_expiry'
}

const stats = ref<InventoryStats | null>(null)
const chartRef = ref<HTMLElement | null>(null)
let chartInstance: echarts.ECharts | null = null
const loading = ref(false)

const formatCurrency = (value: number) => {
  return `¥${value.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
}

const getWarningTypeLabel = (type: string) => {
  return type === 'low_stock' ? '低库存' : '近效期'
}

const getWarningTypeVariant = (type: string): 'warning' | 'destructive' => {
  return type === 'low_stock' ? 'warning' : 'destructive'
}

const initChart = () => {
  if (!chartRef.value || !stats.value?.trendData) return
  
  chartInstance = echarts.init(chartRef.value)
  
  const option: EChartsOption = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      }
    },
    legend: {
      data: ['入库数量', '出库数量'],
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
      data: stats.value.trendData.map(item => {
        const date = new Date(item.date)
        return `${date.getMonth() + 1}/${date.getDate()}`
      }),
      axisTick: {
        alignWithLabel: true
      }
    },
    yAxis: {
      type: 'value',
      name: '数量'
    },
    series: [
      {
        name: '入库数量',
        type: 'bar',
        data: stats.value.trendData.map(item => item.inCount),
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: '#3b82f6' },
            { offset: 1, color: '#60a5fa' }
          ])
        },
        barWidth: '35%'
      },
      {
        name: '出库数量',
        type: 'bar',
        data: stats.value.trendData.map(item => item.outCount),
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: '#22c55e' },
            { offset: 1, color: '#4ade80' }
          ])
        },
        barWidth: '35%'
      }
    ]
  }
  
  chartInstance.setOption(option)
  
  window.addEventListener('resize', handleResize)
}

const handleResize = () => {
  chartInstance?.resize()
}

const handleInventoryCheck = () => {
  router.push('/merchant/erp/inventory/check')
}

const handleTransfer = () => {
  router.push('/merchant/erp/inventory/transfer')
}

const handleWarningProcess = () => {
  router.push('/merchant/erp/inventory/warning')
}

const handleProductList = () => {
  router.push('/merchant/erp/inventory/product-list')
}

const fetchStats = async () => {
  loading.value = true
  try {
    stats.value = {
      totalSkuCount: 156,
      totalInventoryValue: 285600,
      warningCount: 12,
      todayInCount: 45,
      todayOutCount: 32,
      trendData: [
        { date: '2024-01-01', inCount: 50, outCount: 30 },
        { date: '2024-01-02', inCount: 65, outCount: 45 },
        { date: '2024-01-03', inCount: 40, outCount: 55 },
        { date: '2024-01-04', inCount: 75, outCount: 40 },
        { date: '2024-01-05', inCount: 55, outCount: 60 },
        { date: '2024-01-06', inCount: 45, outCount: 35 },
        { date: '2024-01-07', inCount: 60, outCount: 50 }
      ],
      warningProducts: [
        { id: 1, name: '猫粮 - 皇家成猫粮 2kg', currentStock: 5, warningThreshold: 10, warehouse: '主仓库', warningType: 'low_stock' },
        { id: 2, name: '狗粮 - 渴望鸡肉味 1kg', currentStock: 3, warningThreshold: 8, warehouse: '主仓库', warningType: 'low_stock' },
        { id: 3, name: '猫砂 - 豆腐猫砂 6L', currentStock: 8, warningThreshold: 15, warehouse: '分仓库 A', warningType: 'low_stock' },
        { id: 4, name: '宠物零食 - 鸡胸肉干', currentStock: 2, warningThreshold: 10, warehouse: '主仓库', warningType: 'low_stock' },
        { id: 5, name: '宠物玩具 - 猫抓板', currentStock: 6, warningThreshold: 12, warehouse: '分仓库 B', warningType: 'low_stock' },
        { id: 6, name: '宠物沐浴露 - 除臭杀菌', currentStock: 4, warningThreshold: 8, warehouse: '主仓库', warningType: 'low_stock' },
        { id: 7, name: '宠物窝垫 - 冬季保暖', currentStock: 3, warningThreshold: 6, warehouse: '分仓库 A', warningType: 'low_stock' },
        { id: 8, name: '宠物牵引绳 - 中型犬', currentStock: 5, warningThreshold: 10, warehouse: '主仓库', warningType: 'low_stock' },
        { id: 9, name: '宠物食盆 - 不锈钢', currentStock: 7, warningThreshold: 15, warehouse: '分仓库 B', warningType: 'low_stock' },
        { id: 10, name: '宠物尿垫 - 加厚型', currentStock: 4, warningThreshold: 20, warehouse: '主仓库', warningType: 'low_stock' }
      ]
    }
    setTimeout(() => {
      initChart()
    }, 100)
  } catch (error) {
    toast.error('获取库存统计数据失败')
  } finally {
    loading.value = false
  }
}

onMounted(async () => {
  await fetchStats()
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
  chartInstance?.dispose()
})
</script>

<template>
  <div class="p-6 space-y-6">
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
      <Card>
        <CardContent class="flex items-center gap-4 p-6">
          <div class="w-16 h-16 rounded-xl flex items-center justify-center flex-shrink-0 bg-gradient-to-br from-blue-500 to-blue-400">
            <Package class="w-8 h-8 text-white" />
          </div>
          <div class="flex-1">
            <p class="text-sm text-muted-foreground mb-1">总库存 SKU 数</p>
            <p class="text-2xl font-semibold">{{ stats?.totalSkuCount || 0 }}</p>
          </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardContent class="flex items-center gap-4 p-6">
          <div class="w-16 h-16 rounded-xl flex items-center justify-center flex-shrink-0 bg-gradient-to-br from-green-500 to-green-400">
            <DollarSign class="w-8 h-8 text-white" />
          </div>
          <div class="flex-1">
            <p class="text-sm text-muted-foreground mb-1">库存总金额</p>
            <p class="text-2xl font-semibold">{{ stats ? formatCurrency(stats.totalInventoryValue) : '¥0.00' }}</p>
          </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardContent class="flex items-center gap-4 p-6">
          <div class="w-16 h-16 rounded-xl flex items-center justify-center flex-shrink-0 bg-gradient-to-br from-yellow-500 to-yellow-400">
            <AlertTriangle class="w-8 h-8 text-white" />
          </div>
          <div class="flex-1">
            <p class="text-sm text-muted-foreground mb-1">预警商品数</p>
            <p class="text-2xl font-semibold text-yellow-600">{{ stats?.warningCount || 0 }}<span class="text-sm text-muted-foreground ml-1">个</span></p>
          </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardContent class="flex items-center gap-4 p-6">
          <div class="w-16 h-16 rounded-xl flex items-center justify-center flex-shrink-0 bg-gradient-to-br from-gray-500 to-gray-400">
            <ArrowDownToLine class="w-8 h-8 text-white" />
          </div>
          <div class="flex-1">
            <p class="text-sm text-muted-foreground mb-1">今日入库数</p>
            <p class="text-2xl font-semibold">{{ stats?.todayInCount || 0 }}<span class="text-sm text-muted-foreground ml-1">件</span></p>
          </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardContent class="flex items-center gap-4 p-6">
          <div class="w-16 h-16 rounded-xl flex items-center justify-center flex-shrink-0 bg-gradient-to-br from-red-500 to-red-400">
            <ArrowUpToLine class="w-8 h-8 text-white" />
          </div>
          <div class="flex-1">
            <p class="text-sm text-muted-foreground mb-1">今日出库数</p>
            <p class="text-2xl font-semibold">{{ stats?.todayOutCount || 0 }}<span class="text-sm text-muted-foreground ml-1">件</span></p>
          </div>
        </CardContent>
      </Card>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-4 gap-6">
      <div class="lg:col-span-3">
        <Card>
          <CardHeader>
            <CardTitle class="flex items-center gap-2">
              <TrendingUp class="w-5 h-5 text-blue-500" />
              近 7 天库存趋势
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div ref="chartRef" class="h-[320px] w-full" v-show="!loading && stats?.trendData?.length"></div>
            <div v-if="loading" class="h-[320px] flex items-center justify-center">
              <p class="text-muted-foreground">加载中...</p>
            </div>
            <div v-if="!loading && !stats?.trendData?.length" class="h-[320px] flex items-center justify-center">
              <p class="text-muted-foreground">暂无趋势数据</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <div class="lg:col-span-1">
        <Card>
          <CardHeader>
            <CardTitle class="flex items-center gap-2">
              <ShoppingCart class="w-5 h-5 text-blue-500" />
              快捷入口
            </CardTitle>
          </CardHeader>
          <CardContent class="space-y-3">
            <Button class="w-full h-11" @click="handleInventoryCheck">
              <ClipboardList class="w-4 h-4 mr-2" />
              库存盘点
            </Button>
            <Button class="w-full h-11" variant="success" @click="handleTransfer">
              <ArrowLeftRight class="w-4 h-4 mr-2" />
              库存调拨
            </Button>
            <Button class="w-full h-11" variant="warning" @click="handleWarningProcess">
              <AlertTriangle class="w-4 h-4 mr-2" />
              预警处理
            </Button>
            <Button class="w-full h-11" variant="outline" @click="handleProductList">
              <Package class="w-4 h-4 mr-2" />
              商品库存
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>

    <Card>
      <CardHeader>
        <div class="flex items-center justify-between">
          <CardTitle class="flex items-center gap-2">
            <AlertTriangle class="w-5 h-5 text-yellow-500" />
            预警商品 Top 10
          </CardTitle>
          <Button variant="link" @click="handleWarningProcess">查看全部</Button>
        </div>
      </CardHeader>
      <CardContent>
        <Table v-if="stats?.warningProducts?.length">
          <TableHeader>
            <TableRow>
              <TableHead class="min-w-[200px]">商品名称</TableHead>
              <TableHead class="w-[120px]">预警类型</TableHead>
              <TableHead class="w-[100px]">当前库存</TableHead>
              <TableHead class="w-[100px]">预警阈值</TableHead>
              <TableHead class="w-[120px]">仓库</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow v-for="row in stats.warningProducts" :key="row.id">
              <TableCell>{{ row.name }}</TableCell>
              <TableCell>
                <Badge :variant="getWarningTypeVariant(row.warningType)" size="sm">
                  {{ getWarningTypeLabel(row.warningType) }}
                </Badge>
              </TableCell>
              <TableCell>
                <span :class="row.currentStock <= row.warningThreshold * 0.5 ? 'text-red-500 font-semibold' : 'text-yellow-600 font-semibold'">
                  {{ row.currentStock }}
                </span>
              </TableCell>
              <TableCell>{{ row.warningThreshold }}</TableCell>
              <TableCell>{{ row.warehouse }}</TableCell>
            </TableRow>
          </TableBody>
        </Table>
        <div v-if="!loading && !stats?.warningProducts?.length" class="flex items-center justify-center py-8">
          <p class="text-muted-foreground">暂无预警商品</p>
        </div>
      </CardContent>
    </Card>
  </div>
</template>

<template>
  <div class="p-5">
    <Card class="mb-5">
      <div class="flex items-center justify-between p-4">
        <div>
          <h2 class="text-2xl font-bold text-gray-900 mb-2">订单统计</h2>
          <p class="text-sm text-gray-500">平台订单数据分析与趋势</p>
        </div>
        <Button variant="outline" @click="$router.back()">
          <ArrowLeft class="w-4 h-4 mr-2" />
          返回
        </Button>
      </div>
    </Card>

    <Card class="mb-5">
      <div class="flex flex-wrap gap-3 p-4">
        <div class="flex items-center gap-2">
          <Label class="text-sm font-medium">日期范围</Label>
          <input
            type="date"
            v-model="startDate"
            class="border rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            @change="loadData"
          />
          <span class="text-sm text-gray-500">至</span>
          <input
            type="date"
            v-model="endDate"
            class="border rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            @change="loadData"
          />
        </div>
        <div class="flex items-center gap-2">
          <Label class="text-sm font-medium">订单状态</Label>
          <Select v-model="statusFilter" placeholder="全部状态" class="w-40" @change="loadData">
            <SelectItem value="全部">全部</SelectItem>
            <SelectItem value="待支付">待支付</SelectItem>
            <SelectItem value="进行中">进行中</SelectItem>
            <SelectItem value="已完成">已完成</SelectItem>
            <SelectItem value="已取消">已取消</SelectItem>
          </Select>
        </div>
        <div class="flex items-center gap-2">
          <Button @click="loadData">
            <Search class="w-4 h-4 mr-2" />
            查询
          </Button>
          <Button variant="secondary" @click="handleExport">
            <Download class="w-4 h-4 mr-2" />
            导出报表
          </Button>
        </div>
      </div>
    </Card>

    <div class="mb-5">
      <Card>
        <div class="p-4 border-b">
          <h3 class="text-base font-semibold text-gray-900">订单数量趋势</h3>
        </div>
        <div ref="trendChartRef" class="w-full" style="height: 350px"></div>
      </Card>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-3 gap-5 mb-5">
      <Card>
        <div class="p-4 border-b">
          <h3 class="text-base font-semibold text-gray-900">订单状态分布</h3>
        </div>
        <div ref="statusChartRef" class="w-full" style="height: 250px"></div>
      </Card>
      <Card>
        <div class="p-4 border-b">
          <h3 class="text-base font-semibold text-gray-900">订单类型分布</h3>
        </div>
        <div ref="typeChartRef" class="w-full" style="height: 250px"></div>
      </Card>
      <Card>
        <div class="p-4 border-b">
          <h3 class="text-base font-semibold text-gray-900">支付方式分布</h3>
        </div>
        <div ref="paymentChartRef" class="w-full" style="height: 250px"></div>
      </Card>
    </div>

    <div class="mb-5">
      <Card>
        <div class="p-4 border-b">
          <h3 class="text-base font-semibold text-gray-900">订单核心指标</h3>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-4 gap-4 p-5">
          <div class="text-center p-5 bg-gray-50 rounded-lg">
            <div class="text-sm text-gray-500 mb-3">总订单数</div>
            <div class="text-3xl font-bold text-blue-500 mb-2">{{ orderMetrics.totalOrders }}</div>
            <div class="text-xs text-gray-500">较昨日 {{ orderMetrics.totalChange }}%</div>
          </div>
          <div class="text-center p-5 bg-gray-50 rounded-lg">
            <div class="text-sm text-gray-500 mb-3">已完成订单</div>
            <div class="text-3xl font-bold text-green-500 mb-2">{{ orderMetrics.completedOrders }}</div>
            <div class="text-xs text-gray-500">完成率 {{ orderMetrics.completionRate }}%</div>
          </div>
          <div class="text-center p-5 bg-gray-50 rounded-lg">
            <div class="text-sm text-gray-500 mb-3">取消订单</div>
            <div class="text-3xl font-bold text-red-500 mb-2">{{ orderMetrics.cancelledOrders }}</div>
            <div class="text-xs text-gray-500">取消率 {{ orderMetrics.cancellationRate }}%</div>
          </div>
          <div class="text-center p-5 bg-gray-50 rounded-lg">
            <div class="text-sm text-gray-500 mb-3">平均客单价</div>
            <div class="text-3xl font-bold text-purple-500 mb-2">¥{{ orderMetrics.avgOrderValue.toFixed(2) }}</div>
            <div class="text-xs text-gray-500">较昨日 {{ orderMetrics.avgChange }}%</div>
          </div>
        </div>
      </Card>
    </div>

    <div class="mb-5">
      <Card>
        <div class="p-4 border-b">
          <h3 class="text-base font-semibold text-gray-900">订单详情</h3>
        </div>
        <div class="overflow-x-auto max-h-96">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead class="w-24">订单号</TableHead>
                <TableHead class="w-24">订单类型</TableHead>
                <TableHead class="w-20">金额</TableHead>
                <TableHead class="w-20">状态</TableHead>
                <TableHead class="w-24">支付方式</TableHead>
                <TableHead>创建时间</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow v-for="order in recentOrders" :key="order.id">
                <TableCell>{{ order.orderNo }}</TableCell>
                <TableCell>{{ order.type }}</TableCell>
                <TableCell>¥{{ order.amount.toFixed(2) }}</TableCell>
                <TableCell>
                  <Badge :variant="getStatusVariant(order.status)">
                    {{ order.status }}
                  </Badge>
                </TableCell>
                <TableCell>{{ order.paymentMethod }}</TableCell>
                <TableCell>{{ order.createdAt }}</TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </div>
      </Card>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { toast } from 'sonner'
import * as echarts from 'echarts'
import type { EChartsOption } from 'echarts'
import { ArrowLeft, Search, Download } from 'lucide-vue-next'
import {
  getOrderTrend,
  getOrderStatusDistribution,
  getOrderTypeDistribution,
  getPaymentMethodDistribution,
  getRecentOrders,
  exportOrderData,
  type OrderTrendData,
  type OrderStatusDistribution,
  type OrderTypeDistribution,
  type PaymentMethodDistribution,
  type OrderInfo
} from '@/api/admin/dataStatistics'
import Card from '@/components/ui/card/Card.vue'
import Button from '@/components/ui/button/Button.vue'
import Select from '@/components/ui/select/Select.vue'
import SelectItem from '@/components/ui/select/SelectItem.vue'
import Table from '@/components/ui/table/Table.vue'
import TableHeader from '@/components/ui/table/TableHeader.vue'
import TableBody from '@/components/ui/table/TableBody.vue'
import TableRow from '@/components/ui/table/TableRow.vue'
import TableHead from '@/components/ui/table/TableHead.vue'
import TableCell from '@/components/ui/table/TableCell.vue'
import Badge from '@/components/ui/badge/Badge.vue'
import Label from '@/components/ui/label/Label.vue'

const startDate = ref<string>('')
const endDate = ref<string>('')
const statusFilter = ref<string>('')
const trendChartRef = ref<HTMLElement>()
const statusChartRef = ref<HTMLElement>()
const typeChartRef = ref<HTMLElement>()
const paymentChartRef = ref<HTMLElement>()

let trendChart: echarts.ECharts | null = null
let statusChart: echarts.ECharts | null = null
let typeChart: echarts.ECharts | null = null
let paymentChart: echarts.ECharts | null = null

const trendData = ref<OrderTrendData[]>([])
const statusDistribution = ref<OrderStatusDistribution>({
  pending: 0,
  inProgress: 0,
  completed: 0,
  cancelled: 0
})
const typeDistribution = ref<OrderTypeDistribution[]>([])
const paymentDistribution = ref<PaymentMethodDistribution[]>([])
const recentOrders = ref<OrderInfo[]>([])

const orderMetrics = ref({
  totalOrders: 0,
  completedOrders: 0,
  cancelledOrders: 0,
  completionRate: 0,
  cancellationRate: 0,
  avgOrderValue: 0,
  totalChange: 0,
  avgChange: 0
})

const getStatusVariant = (status: string): 'default' | 'secondary' | 'destructive' | 'outline' => {
  const variants = {
    '待支付': 'outline' as const,
    '进行中': 'secondary' as const,
    '已完成': 'default' as const,
    '已取消': 'destructive' as const
  }
  return variants[status as keyof typeof variants] || 'default'
}

const loadData = async () => {
  await loadTrendData()
  await loadStatusDistribution()
  await loadTypeDistribution()
  await loadPaymentDistribution()
  await loadRecentOrdersData()
}

const loadTrendData = async () => {
  if (!trendChartRef.value || !startDate.value || !endDate.value) return
  
  try {
    trendData.value = await getOrderTrend({
      startDate: startDate.value,
      endDate: endDate.value
    })
    
    initTrendChart()
  } catch {
    toast.error('加载订单趋势数据失败')
  }
}

const loadStatusDistribution = async () => {
  if (!statusChartRef.value) return
  
  try {
    statusDistribution.value = await getOrderStatusDistribution()
    
    const total = statusDistribution.value.pending + 
                  statusDistribution.value.inProgress + 
                  statusDistribution.value.completed + 
                  statusDistribution.value.cancelled
    
    orderMetrics.value = {
      totalOrders: total,
      completedOrders: statusDistribution.value.completed,
      cancelledOrders: statusDistribution.value.cancelled,
      completionRate: total ? ((statusDistribution.value.completed / total) * 100).toFixed(1) : 0,
      cancellationRate: total ? ((statusDistribution.value.cancelled / total) * 100).toFixed(1) : 0,
      avgOrderValue: 128.5,
      totalChange: 12.3,
      avgChange: 5.8
    }
    
    initStatusChart()
  } catch {
    toast.error('加载订单状态分布失败')
  }
}

const loadTypeDistribution = async () => {
  if (!typeChartRef.value) return
  
  try {
    typeDistribution.value = await getOrderTypeDistribution()
    initTypeChart()
  } catch {
    toast.error('加载订单类型分布失败')
  }
}

const loadPaymentDistribution = async () => {
  if (!paymentChartRef.value) return
  
  try {
    paymentDistribution.value = await getPaymentMethodDistribution()
    initPaymentChart()
  } catch {
    toast.error('加载支付方式分布失败')
  }
}

const loadRecentOrdersData = async () => {
  try {
    recentOrders.value = await getRecentOrders(15)
  } catch {
    toast.error('加载近期订单失败')
  }
}

const initTrendChart = () => {
  if (!trendChartRef.value) return
  
  if (!trendChart) {
    trendChart = echarts.init(trendChartRef.value)
  }
  
  const option: EChartsOption = {
    tooltip: { trigger: 'axis' },
    legend: { data: ['订单数量', '订单金额'] },
    grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
    xAxis: { type: 'category', data: trendData.value.map(item => item.date) },
    yAxis: [
      { type: 'value', name: '订单数' },
      { type: 'value', name: '金额(元)', position: 'right' }
    ],
    series: [
      {
        name: '订单数量',
        type: 'bar',
        data: trendData.value.map(item => item.orderCount),
        itemStyle: { color: '#3b82f6' }
      },
      {
        name: '订单金额',
        type: 'line',
        smooth: true,
        yAxisIndex: 1,
        data: trendData.value.map(item => item.orderAmount),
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
    tooltip: { trigger: 'item', formatter: '{b}: {c}单 ({d}%)' },
    legend: { orient: 'vertical', left: 'left' },
    series: [{
      name: '订单状态',
      type: 'pie',
      radius: '60%',
      data: [
        { value: statusDistribution.value.pending, name: '待支付', itemStyle: { color: '#eab308' } },
        { value: statusDistribution.value.inProgress, name: '进行中', itemStyle: { color: '#3b82f6' } },
        { value: statusDistribution.value.completed, name: '已完成', itemStyle: { color: '#22c55e' } },
        { value: statusDistribution.value.cancelled, name: '已取消', itemStyle: { color: '#ef4444' } }
      ]
    }]
  }
  
  statusChart.setOption(option)
}

const initTypeChart = () => {
  if (!typeChartRef.value) return
  
  if (!typeChart) {
    typeChart = echarts.init(typeChartRef.value)
  }
  
  const option: EChartsOption = {
    tooltip: { trigger: 'item', formatter: '{b}: {c}单 ({d}%)' },
    legend: { orient: 'vertical', left: 'left' },
    series: [{
      name: '订单类型',
      type: 'pie',
      radius: '60%',
      data: typeDistribution.value.map((item, index) => ({
        value: item.count,
        name: item.type,
        itemStyle: { color: ['#3b82f6', '#22c55e', '#eab308', '#ef4444', '#a855f7'][index % 5] }
      }))
    }]
  }
  
  typeChart.setOption(option)
}

const initPaymentChart = () => {
  if (!paymentChartRef.value) return
  
  if (!paymentChart) {
    paymentChart = echarts.init(paymentChartRef.value)
  }
  
  const option: EChartsOption = {
    tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
    grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
    xAxis: { type: 'category', data: paymentDistribution.value.map(item => item.method) },
    yAxis: { type: 'value', name: '订单数' },
    series: [{
      name: '订单数',
      type: 'bar',
      data: paymentDistribution.value.map(item => item.count),
      itemStyle: {
        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          { offset: 0, color: '#83bff6' },
          { offset: 0.5, color: '#188df0' },
          { offset: 1, color: '#188df0' }
        ])
      },
      label: { show: true, position: 'top', formatter: '{c}' }
    }]
  }
  
  paymentChart.setOption(option)
}

const handleExport = async () => {
  if (!startDate.value || !endDate.value) {
    toast.warning('请选择日期范围')
    return
  }
  
  try {
    const blob = await exportOrderData({
      startDate: startDate.value,
      endDate: endDate.value
    })
    
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `订单统计报表_${startDate.value}_${endDate.value}.xlsx`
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
  typeChart?.resize()
  paymentChart?.resize()
}

onMounted(() => {
  const end = new Date()
  const start = new Date()
  start.setDate(start.getDate() - 30)
  startDate.value = start.toISOString().split('T')[0]
  endDate.value = end.toISOString().split('T')[0]
  
  loadData()
  window.addEventListener('resize', handleResize)
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', handleResize)
  trendChart?.dispose()
  statusChart?.dispose()
  typeChart?.dispose()
  paymentChart?.dispose()
})
</script>

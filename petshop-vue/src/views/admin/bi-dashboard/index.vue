<template>
  <div class="p-5">
    <div class="grid grid-cols-4 gap-5">
      <Card>
        <CardHeader>
          <div class="flex justify-between items-center">
            <span>今日营收</span>
            <Badge variant="success">实时</Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div class="text-3xl font-bold text-gray-800 my-2">
            ¥ {{ formatNumber(metrics.todayRevenue) }}
          </div>
          <div class="flex items-center text-sm" :class="getTrendClass(metrics.revenueTrend)">
            <ArrowUp v-if="metrics.revenueTrend > 0" class="w-4 h-4 mr-1" />
            <ArrowDown v-else class="w-4 h-4 mr-1" />
            {{ Math.abs(metrics.revenueTrend || 0) }}%
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div class="flex justify-between items-center">
            <span>今日预约</span>
            <Badge variant="warning">实时</Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div class="text-3xl font-bold text-gray-800 my-2">
            {{ metrics.todayAppointments }} 单
          </div>
          <div class="flex items-center text-sm" :class="getTrendClass(metrics.appointmentTrend)">
            <ArrowUp v-if="metrics.appointmentTrend > 0" class="w-4 h-4 mr-1" />
            <ArrowDown v-else class="w-4 h-4 mr-1" />
            {{ Math.abs(metrics.appointmentTrend || 0) }}%
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div class="flex justify-between items-center">
            <span>今日订单</span>
            <Badge>实时</Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div class="text-3xl font-bold text-gray-800 my-2">
            {{ metrics.todayOrders }} 单
          </div>
          <div class="flex items-center text-sm" :class="getTrendClass(metrics.orderTrend)">
            <ArrowUp v-if="metrics.orderTrend > 0" class="w-4 h-4 mr-1" />
            <ArrowDown v-else class="w-4 h-4 mr-1" />
            {{ Math.abs(metrics.orderTrend || 0) }}%
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div class="flex justify-between items-center">
            <span>总用户数</span>
            <Badge variant="secondary">累计</Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div class="text-3xl font-bold text-gray-800 my-2">
            {{ formatNumber(metrics.totalUsers) }}
          </div>
          <div class="text-xs text-gray-400 mt-1">
            商家数：{{ formatNumber(metrics.totalMerchants) }}
          </div>
        </CardContent>
      </Card>
    </div>

    <div v-if="alerts.length > 0" class="mt-5 space-y-2">
      <Alert v-for="alert in alerts" :key="alert.id" :variant="getAlertVariant(alert.alertLevel)">
        <AlertTitle>{{ alert.title }}</AlertTitle>
        <AlertDescription>{{ alert.message }}</AlertDescription>
      </Alert>
    </div>

    <div class="grid grid-cols-2 gap-5 mt-5">
      <Card>
        <CardHeader>
          <div class="flex justify-between items-center">
            <CardTitle>区域分布</CardTitle>
            <Badge variant="secondary" class="text-xs">每 10 秒更新</Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div ref="regionChartRef" class="h-72"></div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div class="flex justify-between items-center">
            <CardTitle>商家排行榜 TOP 10</CardTitle>
            <Badge variant="secondary" class="text-xs">每 30 秒更新</Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div class="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead class="w-12">排名</TableHead>
                  <TableHead>商家名称</TableHead>
                  <TableHead>订单数</TableHead>
                  <TableHead>营收</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow v-for="(item, index) in ranking" :key="index">
                  <TableCell class="font-medium">{{ index + 1 }}</TableCell>
                  <TableCell>{{ item.merchantName }}</TableCell>
                  <TableCell>{{ item.orderCount }}</TableCell>
                  <TableCell>¥ {{ formatNumber(item.revenue) }}</TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>

    <div class="mt-5">
      <div class="flex justify-between items-center p-3 bg-gray-50 rounded-md">
        <Badge :variant="connected ? 'success' : 'destructive'" class="flex items-center gap-1">
          <Wifi v-if="connected" class="w-3 h-3" />
          <WifiOff v-else class="w-3 h-3" />
          {{ connected ? '已连接' : '未连接' }}
        </Badge>
        <span class="text-xs text-gray-400">
          最后更新：{{ lastUpdateTime }}
        </span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, onUnmounted } from 'vue'
import { toast } from 'sonner'
import { ArrowUp, ArrowDown, Wifi, WifiOff } from 'lucide-vue-next'
import * as echarts from 'echarts'
import biWebSocketClient from '@/utils/bi-websocket'
import Card from '@/components/ui/card/Card.vue'
import CardHeader from '@/components/ui/card/CardHeader.vue'
import CardTitle from '@/components/ui/card/CardTitle.vue'
import CardContent from '@/components/ui/card/CardContent.vue'
import Badge from '@/components/ui/badge/Badge.vue'
import Table from '@/components/ui/table/Table.vue'
import TableHeader from '@/components/ui/table/TableHeader.vue'
import TableBody from '@/components/ui/table/TableBody.vue'
import TableRow from '@/components/ui/table/TableRow.vue'
import TableHead from '@/components/ui/table/TableHead.vue'
import TableCell from '@/components/ui/table/TableCell.vue'
import Alert from '@/components/ui/alert/Alert.vue'
import AlertTitle from '@/components/ui/alert/AlertTitle.vue'
import AlertDescription from '@/components/ui/alert/AlertDescription.vue'

const connected = ref(false)
const lastUpdateTime = ref('-')
const metrics = reactive({
  timestamp: '-',
  totalUsers: 0,
  totalMerchants: 0,
  todayAppointments: 0,
  todayOrders: 0,
  todayRevenue: 0,
  appointmentRevenue: 0,
  productRevenue: 0,
  revenueTrend: 0,
  appointmentTrend: 0,
  orderTrend: 0
})

interface BiAlert {
  id: number
  alertLevel: string
  title: string
  message: string
}

interface BiRankingItem {
  merchantName: string
  orderCount: number
  revenue: number
}

interface RegionDataPayload {
  regionDistribution?: Record<string, number>
}

const alerts = reactive<BiAlert[]>([])
const regionData = ref<RegionDataPayload>({})
const ranking = ref<BiRankingItem[]>([])
const regionChartRef = ref<HTMLDivElement | null>(null)
let regionChart: echarts.ECharts | null = null

const subscriptions: Record<string, (() => void) | null> = {
  metrics: null,
  alerts: null,
  regionData: null,
  ranking: null
}

const formatNumber = (num: number) => {
  return new Intl.NumberFormat('zh-CN').format(num)
}

const getTrendClass = (trend: number) => {
  if (trend > 0) return 'text-red-500'
  if (trend < 0) return 'text-green-500'
  return 'text-gray-400'
}

const getAlertVariant = (level: string): 'default' | 'destructive' => {
  switch (level) {
    case 'CRITICAL': return 'destructive'
    case 'WARNING': return 'default'
    case 'INFO': return 'default'
    default: return 'default'
  }
}

const initRegionChart = () => {
  if (!regionChartRef.value) return
  
  regionChart = echarts.init(regionChartRef.value)
  
  const option = {
    tooltip: {
      trigger: 'item',
      formatter: '{b}: {c} ({d}%)'
    },
    legend: {
      orient: 'vertical',
      left: 'left'
    },
    series: [
      {
        name: '区域分布',
        type: 'pie',
        radius: '50%',
        data: [],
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
  
  regionChart.setOption(option)
}

const updateRegionChart = (data: RegionDataPayload) => {
  if (!regionChart) return
  
  const chartData = Object.entries(data.regionDistribution || {}).map(([name, value]) => ({
    name,
    value
  }))
  
  regionChart.setOption({
    series: [{
      data: chartData
    }]
  })
}

const connectWebSocket = async () => {
  try {
    const token = localStorage.getItem('token')
    if (!token) {
      toast.warning('请先登录')
      return
    }

    await biWebSocketClient.connect(token)
    connected.value = true
    
    subscribeMessages()
    
    toast.success('已连接到实时数据推送')
  } catch (error) {
    console.error('连接 WebSocket 失败:', error)
    toast.error('连接实时数据推送失败')
  }
}

const subscribeMessages = () => {
  subscriptions.metrics = biWebSocketClient.subscribeMetrics((data) => {
    Object.assign(metrics, data.data)
    lastUpdateTime.value = new Date().toLocaleTimeString()
  })

  subscriptions.alerts = biWebSocketClient.subscribeAlerts((data) => {
    alerts.unshift(data.data as BiAlert)
    if (alerts.length > 5) {
      alerts.pop()
    }
    
    if (data.data.alertLevel === 'CRITICAL') {
      toast.error(data.data.title, { description: data.data.message })
    }
  })

  subscriptions.regionData = biWebSocketClient.subscribeRegionData((data) => {
    regionData.value = data.data
    updateRegionChart(data.data)
  })

  subscriptions.ranking = biWebSocketClient.subscribeRanking((data) => {
    ranking.value = data.data || []
  })
}

const disconnectWebSocket = () => {
  biWebSocketClient.unsubscribeAll()
  biWebSocketClient.disconnect()
  connected.value = false
}

onMounted(() => {
  connectWebSocket()
  initRegionChart()
  
  window.addEventListener('resize', () => {
    regionChart?.resize()
  })
})

onUnmounted(() => {
  disconnectWebSocket()
  regionChart?.dispose()
})
</script>

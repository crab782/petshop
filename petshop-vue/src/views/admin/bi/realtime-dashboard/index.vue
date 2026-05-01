<template>
  <div class="realtime-dashboard">
    <Card class="header-card">
      <CardContent class="p-6">
        <div class="header-content">
          <div class="title-section">
            <h2>实时数据监控</h2>
            <Badge :variant="connectionStatus === 'connected' ? 'default' : 'destructive'">
              {{ connectionStatus === 'connected' ? '实时连接中' : '连接断开' }}
            </Badge>
          </div>
          <div class="action-section">
            <Button variant="outline" @click="toggleAutoRefresh">
              <RefreshCw :class="['h-4 w-4 mr-2', isAutoRefresh && 'animate-spin']" />
              {{ isAutoRefresh ? '自动刷新中' : '自动刷新已暂停' }}
            </Button>
            <Button @click="refreshData" :disabled="refreshing">
              <Loader2 v-if="refreshing" class="h-4 w-4 mr-2 animate-spin" />
              立即刷新
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>

    <div class="metrics-row">
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card class="metric-card hover:shadow-lg transition-shadow">
          <CardContent class="pt-6">
            <div class="metric-content">
              <div class="metric-icon gmv">
                <Coins class="h-8 w-8" />
              </div>
              <div class="metric-info">
                <div class="metric-label">今日 GMV</div>
                <div class="metric-value">¥{{ formatNumber(metrics.gmv) }}</div>
                <div class="metric-trend" :class="metrics.gmvTrend === 'up' ? 'trend-up' : 'trend-down'">
                  <TrendingUp v-if="metrics.gmvTrend === 'up'" class="h-4 w-4" />
                  <TrendingDown v-else class="h-4 w-4" />
                  <span>{{ metrics.gmvGrowthRate }}%</span>
                  <span class="trend-label">较昨日</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card class="metric-card hover:shadow-lg transition-shadow">
          <CardContent class="pt-6">
            <div class="metric-content">
              <div class="metric-icon orders">
                <ShoppingCart class="h-8 w-8" />
              </div>
              <div class="metric-info">
                <div class="metric-label">今日订单</div>
                <div class="metric-value">{{ formatNumber(metrics.orders) }}</div>
                <div class="metric-trend" :class="metrics.ordersTrend === 'up' ? 'trend-up' : 'trend-down'">
                  <TrendingUp v-if="metrics.ordersTrend === 'up'" class="h-4 w-4" />
                  <TrendingDown v-else class="h-4 w-4" />
                  <span>{{ metrics.ordersGrowthRate }}%</span>
                  <span class="trend-label">较昨日</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card class="metric-card hover:shadow-lg transition-shadow">
          <CardContent class="pt-6">
            <div class="metric-content">
              <div class="metric-icon merchants">
                <Store class="h-8 w-8" />
              </div>
              <div class="metric-info">
                <div class="metric-label">活跃商家</div>
                <div class="metric-value">{{ formatNumber(metrics.activeMerchants) }}</div>
                <div class="metric-trend" :class="metrics.merchantsTrend === 'up' ? 'trend-up' : 'trend-down'">
                  <TrendingUp v-if="metrics.merchantsTrend === 'up'" class="h-4 w-4" />
                  <TrendingDown v-else class="h-4 w-4" />
                  <span>{{ metrics.merchantsGrowthRate }}%</span>
                  <span class="trend-label">较上周</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card class="metric-card hover:shadow-lg transition-shadow">
          <CardContent class="pt-6">
            <div class="metric-content">
              <div class="metric-icon retention">
                <User class="h-8 w-8" />
              </div>
              <div class="metric-info">
                <div class="metric-label">用户留存率</div>
                <div class="metric-value">{{ metrics.retentionRate }}%</div>
                <div class="metric-trend" :class="metrics.retentionTrend === 'up' ? 'trend-up' : 'trend-down'">
                  <TrendingUp v-if="metrics.retentionTrend === 'up'" class="h-4 w-4" />
                  <TrendingDown v-else class="h-4 w-4" />
                  <span>{{ metrics.retentionGrowthRate }}%</span>
                  <span class="trend-label">较上周</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>

    <div class="charts-row">
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div class="lg:col-span-2">
          <Card class="chart-card">
            <CardHeader>
              <div class="card-header">
                <CardTitle>实时趋势</CardTitle>
                <div class="flex items-center gap-1 border rounded-md p-1">
                  <button
                    v-for="opt in trendOptions"
                    :key="opt.value"
                    @click="trendTimeUnit = opt.value"
                    :class="[
                      'px-3 py-1.5 text-sm font-medium rounded-sm transition-colors',
                      trendTimeUnit === opt.value
                        ? 'bg-primary text-primary-foreground'
                        : 'hover:bg-muted'
                    ]"
                  >
                    {{ opt.label }}
                  </button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div ref="trendChartRef" class="chart-container"></div>
            </CardContent>
          </Card>
        </div>

        <div>
          <Card class="ranking-card">
            <CardHeader>
              <CardTitle>活跃商家 TOP10</CardTitle>
            </CardHeader>
            <CardContent>
              <div class="border rounded-lg overflow-hidden">
                <table class="w-full">
                  <thead class="bg-muted/50">
                    <tr>
                      <th class="px-4 py-3 text-center text-sm font-medium text-muted-foreground w-[60px]">排名</th>
                      <th class="px-4 py-3 text-left text-sm font-medium text-muted-foreground">商家名称</th>
                      <th class="px-4 py-3 text-right text-sm font-medium text-muted-foreground">订单数</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y">
                    <tr v-for="(row, idx) in merchantRanking" :key="idx">
                      <td class="px-4 py-3 text-center">
                        <Badge :variant="idx < 3 ? 'default' : 'secondary'">
                          {{ idx + 1 }}
                        </Badge>
                      </td>
                      <td class="px-4 py-3 text-sm">{{ row.name }}</td>
                      <td class="px-4 py-3 text-right text-sm font-medium">{{ row.value }}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>

    <div class="orders-row">
      <Card class="orders-card">
        <CardHeader>
          <CardTitle>实时订单列表</CardTitle>
        </CardHeader>
        <CardContent>
          <div class="orders-table-container border rounded-lg overflow-hidden">
            <table class="w-full">
              <thead class="bg-muted/50">
                <tr>
                  <th class="px-4 py-3 text-left text-sm font-medium text-muted-foreground">订单号</th>
                  <th class="px-4 py-3 text-left text-sm font-medium text-muted-foreground">用户</th>
                  <th class="px-4 py-3 text-left text-sm font-medium text-muted-foreground">商家</th>
                  <th class="px-4 py-3 text-left text-sm font-medium text-muted-foreground">服务/商品</th>
                  <th class="px-4 py-3 text-right text-sm font-medium text-muted-foreground">金额</th>
                  <th class="px-4 py-3 text-center text-sm font-medium text-muted-foreground">状态</th>
                  <th class="px-4 py-3 text-left text-sm font-medium text-muted-foreground">时间</th>
                </tr>
              </thead>
              <tbody class="divide-y">
                <tr v-for="row in realtimeOrders" :key="row.id" class="hover:bg-muted/50">
                  <td class="px-4 py-3 text-sm">{{ row.orderNo }}</td>
                  <td class="px-4 py-3 text-sm">{{ row.userName }}</td>
                  <td class="px-4 py-3 text-sm">{{ row.merchantName }}</td>
                  <td class="px-4 py-3 text-sm">{{ row.serviceName }}</td>
                  <td class="px-4 py-3 text-right amount">¥{{ row.amount }}</td>
                  <td class="px-4 py-3 text-center">
                    <Badge :variant="getStatusVariant(row.status)">
                      {{ getStatusText(row.status) }}
                    </Badge>
                  </td>
                  <td class="px-4 py-3 text-sm text-muted-foreground">{{ formatTime(row.createdAt) }}</td>
                </tr>
              </tbody>
            </table>
            <div v-if="realtimeOrders.length === 0" class="py-12 text-center text-muted-foreground">
              暂无数据
            </div>
          </div>
        </CardContent>
      </Card>
    </div>

    <Dialog v-model:open="alertDialogVisible">
      <DialogContent class="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>预警信息</DialogTitle>
        </DialogHeader>
        <div class="space-y-3 max-h-[400px] overflow-y-auto">
          <Alert v-for="alert in alerts" :key="alert.id" :variant="getAlertVariant(alert.level)">
            <AlertDescription>
              <strong>{{ alert.title }}</strong>
              <p class="text-sm mt-1">{{ alert.message }}</p>
            </AlertDescription>
          </Alert>
          <div v-if="alerts.length === 0" class="py-8 text-center text-muted-foreground">
            暂无预警信息
          </div>
        </div>
      </DialogContent>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, onUnmounted, watch } from 'vue'
import { toast } from 'sonner'
import {
  Coins,
  ShoppingCart,
  Store,
  User,
  TrendingUp,
  TrendingDown,
  RefreshCw,
  Loader2
} from 'lucide-vue-next'
import * as echarts from 'echarts'
import type { ECharts } from 'echarts'
import { getRealtimeData, getAlerts } from '@/api/bi/dashboard'
import type { AlertInfo } from '@/api/bi/dashboard'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Alert, AlertDescription } from '@/components/ui/alert'

interface Metrics {
  gmv: number
  gmvGrowthRate: number
  gmvTrend: 'up' | 'down'
  orders: number
  ordersGrowthRate: number
  ordersTrend: 'up' | 'down'
  activeMerchants: number
  merchantsGrowthRate: number
  merchantsTrend: 'up' | 'down'
  retentionRate: number
  retentionGrowthRate: number
  retentionTrend: 'up' | 'down'
}

interface RealtimeOrder {
  id: number
  orderNo: string
  userName: string
  merchantName: string
  serviceName: string
  amount: number
  status: string
  createdAt: string
}

interface MerchantRanking {
  name: string
  value: number
}

const metrics = reactive<Metrics>({
  gmv: 0,
  gmvGrowthRate: 0,
  gmvTrend: 'up',
  orders: 0,
  ordersGrowthRate: 0,
  ordersTrend: 'up',
  activeMerchants: 0,
  merchantsGrowthRate: 0,
  merchantsTrend: 'up',
  retentionRate: 0,
  retentionGrowthRate: 0,
  retentionTrend: 'up'
})

const realtimeOrders = ref<RealtimeOrder[]>([])
const merchantRanking = ref<MerchantRanking[]>([])
const alerts = ref<AlertInfo[]>([])
const alertDialogVisible = ref(false)
const trendChartRef = ref<HTMLElement>()
let trendChart: ECharts | null = null
const trendTimeUnit = ref('hour')
const isAutoRefresh = ref(true)
const refreshing = ref(false)
const connectionStatus = ref<'connected' | 'disconnected'>('disconnected')

const trendOptions = [
  { label: '小时', value: 'hour' },
  { label: '今日', value: 'day' },
  { label: '本周', value: 'week' }
]

let ws: WebSocket | null = null
let refreshTimer: number | null = null

const formatNumber = (num: number) => {
  return num.toLocaleString('zh-CN', { maximumFractionDigits: 2 })
}

const formatTime = (time: string) => {
  const date = new Date(time)
  const now = new Date()
  const diff = now.getTime() - date.getTime()
  
  if (diff < 60000) {
    return '刚刚'
  } else if (diff < 3600000) {
    return `${Math.floor(diff / 60000)}分钟前`
  } else if (diff < 86400000) {
    return `${Math.floor(diff / 3600000)}小时前`
  } else {
    return date.toLocaleString('zh-CN', { 
      month: '2-digit', 
      day: '2-digit', 
      hour: '2-digit', 
      minute: '2-digit' 
    })
  }
}

const getStatusVariant = (status: string) => {
  const variantMap: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
    pending: 'secondary',
    paid: 'outline',
    shipped: 'secondary',
    completed: 'default',
    cancelled: 'destructive'
  }
  return variantMap[status] || 'secondary'
}

const getStatusText = (status: string) => {
  const textMap: Record<string, string> = {
    pending: '待处理',
    paid: '已支付',
    shipped: '已发货',
    completed: '已完成',
    cancelled: '已取消'
  }
  return textMap[status] || status
}

const getAlertVariant = (level: string) => {
  const variantMap: Record<string, 'default' | 'destructive'> = {
    low: 'default',
    medium: 'default',
    high: 'destructive',
    critical: 'destructive'
  }
  return variantMap[level] || 'default'
}

const initWebSocket = () => {
  const wsUrl = `ws://localhost:8080/ws/bi`
  
  try {
    ws = new WebSocket(wsUrl)
    
    ws.onopen = () => {
      connectionStatus.value = 'connected'
      console.log('WebSocket 连接成功')
    }
    
    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data)
        
        if (data.topic === '/topic/metrics') {
          updateMetrics(data.data)
        } else if (data.topic === '/topic/alerts') {
          alerts.value = data.data
          if (data.data.length > 0) {
            alertDialogVisible.value = true
          }
        } else if (data.topic === '/topic/orders') {
          realtimeOrders.value = data.data
        }
      } catch (error) {
        console.error('解析 WebSocket 消息失败:', error)
      }
    }
    
    ws.onerror = (error) => {
      console.error('WebSocket 错误:', error)
      connectionStatus.value = 'disconnected'
    }
    
    ws.onclose = () => {
      connectionStatus.value = 'disconnected'
      setTimeout(() => {
        initWebSocket()
      }, 5000)
    }
  } catch (error) {
    console.error('创建 WebSocket 连接失败:', error)
    connectionStatus.value = 'disconnected'
  }
}

const initTrendChart = () => {
  if (!trendChartRef.value) return
  
  trendChart = echarts.init(trendChartRef.value)
  
  const option = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'cross'
      }
    },
    legend: {
      data: ['GMV', '订单数'],
      top: 0
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      top: '15%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: [] as string[]
    },
    yAxis: [
      {
        type: 'value',
        name: 'GMV',
        position: 'left',
        axisLabel: {
          formatter: (value: number) => `¥${value.toLocaleString()}`
        }
      },
      {
        type: 'value',
        name: '订单数',
        position: 'right',
        axisLabel: {
          formatter: (value: number) => `${value.toLocaleString()}`
        }
      }
    ],
    series: [
      {
        name: 'GMV',
        type: 'line',
        smooth: true,
        areaStyle: {
          opacity: 0.3
        },
        data: [] as number[]
      },
      {
        name: '订单数',
        type: 'line',
        smooth: true,
        yAxisIndex: 1,
        data: [] as number[]
      }
    ]
  }
  
  trendChart.setOption(option)
  
  window.addEventListener('resize', () => {
    trendChart?.resize()
  })
}

const updateTrendChart = (data: { gmv: number[]; orders: number[]; labels: string[] }) => {
  if (!trendChart) return
  
  trendChart.setOption({
    xAxis: {
      data: data.labels
    },
    series: [
      {
        data: data.gmv
      },
      {
        data: data.orders
      }
    ]
  })
}

const updateMetrics = (data: any) => {
  if (data.gmv !== undefined) {
    metrics.gmv = data.gmv
    metrics.gmvGrowthRate = data.gmvGrowthRate || 0
    metrics.gmvTrend = (data.gmvGrowthRate || 0) >= 0 ? 'up' : 'down'
  }
  
  if (data.orders !== undefined) {
    metrics.orders = data.orders
    metrics.ordersGrowthRate = data.ordersGrowthRate || 0
    metrics.ordersTrend = (data.ordersGrowthRate || 0) >= 0 ? 'up' : 'down'
  }
  
  if (data.activeMerchants !== undefined) {
    metrics.activeMerchants = data.activeMerchants
    metrics.merchantsGrowthRate = data.merchantsGrowthRate || 0
    metrics.merchantsTrend = (data.merchantsGrowthRate || 0) >= 0 ? 'up' : 'down'
  }
  
  if (data.retentionRate !== undefined) {
    metrics.retentionRate = data.retentionRate
    metrics.retentionGrowthRate = data.retentionGrowthRate || 0
    metrics.retentionTrend = (data.retentionGrowthRate || 0) >= 0 ? 'up' : 'down'
  }
}

const fetchRealtimeData = async () => {
  try {
    const data = await getRealtimeData()
    
    updateMetrics({
      gmv: data.currentRevenue,
      gmvGrowthRate: 5.2,
      orders: data.currentOrders,
      ordersGrowthRate: 3.8,
      activeMerchants: Math.floor(data.currentOrders / 10),
      merchantsGrowthRate: 2.1,
      retentionRate: 75.5,
      retentionGrowthRate: 1.5
    })
    
    if (data.currentOnlineUsers !== undefined) {
      merchantRanking.value = Array.from({ length: 10 }, (_, i) => ({
        name: `商家${i + 1}`,
        value: Math.floor(Math.random() * 100) + 1
      })).sort((a, b) => b.value - a.value)
    }
  } catch (error) {
    console.error('获取实时数据失败:', error)
  }
}

const fetchAlerts = async () => {
  try {
    const data = await getAlerts({
      status: 'active',
      limit: 5
    })
    alerts.value = data
  } catch (error) {
    console.error('获取预警信息失败:', error)
  }
}

const refreshData = async () => {
  refreshing.value = true
  try {
    await Promise.all([
      fetchRealtimeData(),
      fetchAlerts()
    ])
  } finally {
    refreshing.value = false
  }
}

const toggleAutoRefresh = () => {
  isAutoRefresh.value = !isAutoRefresh.value
  if (isAutoRefresh.value) {
    startAutoRefresh()
  } else {
    stopAutoRefresh()
  }
}

const startAutoRefresh = () => {
  stopAutoRefresh()
  refreshTimer = window.setInterval(() => {
    refreshData()
  }, 5000)
}

const stopAutoRefresh = () => {
  if (refreshTimer) {
    window.clearInterval(refreshTimer)
    refreshTimer = null
  }
}

watch(trendTimeUnit, () => {
  const mockData = {
    hour: {
      gmv: Array.from({ length: 12 }, () => Math.random() * 10000),
      orders: Array.from({ length: 12 }, () => Math.floor(Math.random() * 100)),
      labels: Array.from({ length: 12 }, (_, i) => `${i * 2}:00`)
    },
    day: {
      gmv: Array.from({ length: 24 }, () => Math.random() * 50000),
      orders: Array.from({ length: 24 }, () => Math.floor(Math.random() * 500)),
      labels: Array.from({ length: 24 }, (_, i) => `${i}:00`)
    },
    week: {
      gmv: Array.from({ length: 7 }, () => Math.random() * 200000),
      orders: Array.from({ length: 7 }, () => Math.floor(Math.random() * 2000)),
      labels: ['周一', '周二', '周三', '周四', '周五', '周六', '周日']
    }
  }
  
  updateTrendChart(mockData[trendTimeUnit.value as keyof typeof mockData])
})

onMounted(() => {
  initTrendChart()
  initWebSocket()
  refreshData()
  startAutoRefresh()
})

onUnmounted(() => {
  stopAutoRefresh()
  if (ws) {
    ws.close()
  }
  if (trendChart) {
    trendChart.dispose()
  }
})
</script>

<style scoped lang="scss">
.realtime-dashboard {
  padding: 20px;
  
  .header-card {
    margin-bottom: 20px;
    
    .header-content {
      display: flex;
      justify-content: space-between;
      align-items: center;
      
      .title-section {
        display: flex;
        align-items: center;
        gap: 16px;
        
        h2 {
          margin: 0;
          font-size: 24px;
          font-weight: 600;
        }
      }
      
      .action-section {
        display: flex;
        gap: 12px;
      }
    }
  }
  
  .metrics-row {
    margin-bottom: 20px;
  }
  
  .metric-card {
    .metric-content {
      display: flex;
      align-items: center;
      gap: 16px;
      
      .metric-icon {
        width: 64px;
        height: 64px;
        border-radius: 12px;
        display: flex;
        align-items: center;
        justify-content: center;
        color: white;
        
        &.gmv {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        }
        
        &.orders {
          background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
        }
        
        &.merchants {
          background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
        }
        
        &.retention {
          background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);
        }
      }
      
      .metric-info {
        flex: 1;
        
        .metric-label {
          font-size: 14px;
          color: #666;
          margin-bottom: 8px;
        }
        
        .metric-value {
          font-size: 28px;
          font-weight: bold;
          color: #333;
          margin-bottom: 8px;
        }
        
        .metric-trend {
          display: flex;
          align-items: center;
          gap: 4px;
          font-size: 12px;
          
          &.trend-up {
            color: #f56c6c;
          }
          
          &.trend-down {
            color: #67c23a;
          }
          
          .trend-label {
            color: #999;
          }
        }
      }
    }
  }
  
  .charts-row {
    margin-bottom: 20px;
    
    .chart-card,
    .ranking-card {
      .card-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
      }
      
      .chart-container {
        height: 400px;
        width: 100%;
      }
    }
  }
  
  .orders-card {
    margin-bottom: 20px;
    
    .orders-table-container {
      .amount {
        color: #f56c6c;
        font-weight: 500;
      }
    }
  }
}
</style>

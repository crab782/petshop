<template>
  <div class="realtime-dashboard">
    <el-card class="header-card">
      <div class="header-content">
        <div class="title-section">
          <h2>实时数据监控</h2>
          <el-tag :type="connectionStatus === 'connected' ? 'success' : 'danger'" size="small">
            {{ connectionStatus === 'connected' ? '实时连接中' : '连接断开' }}
          </el-tag>
        </div>
        <div class="action-section">
          <el-button :icon="isAutoRefresh ? 'RefreshRight' : 'RefreshLeft'" @click="toggleAutoRefresh">
            {{ isAutoRefresh ? '自动刷新中' : '自动刷新已暂停' }}
          </el-button>
          <el-button @click="refreshData" :loading="refreshing">
            立即刷新
          </el-button>
        </div>
      </div>
    </el-card>

    <el-row :gutter="16" class="metrics-row">
      <el-col :xs="24" :sm="12" :lg="6">
        <el-card class="metric-card" shadow="hover">
          <div class="metric-content">
            <div class="metric-icon gmv">
              <el-icon><Money /></el-icon>
            </div>
            <div class="metric-info">
              <div class="metric-label">今日 GMV</div>
              <div class="metric-value">¥{{ formatNumber(metrics.gmv) }}</div>
              <div class="metric-trend" :class="metrics.gmvTrend">
                <el-icon><Top /></el-icon>
                <span>{{ metrics.gmvGrowthRate }}%</span>
                <span class="trend-label">较昨日</span>
              </div>
            </div>
          </div>
        </el-card>
      </el-col>

      <el-col :xs="24" :sm="12" :lg="6">
        <el-card class="metric-card" shadow="hover">
          <div class="metric-content">
            <div class="metric-icon orders">
              <el-icon><ShoppingCart /></el-icon>
            </div>
            <div class="metric-info">
              <div class="metric-label">今日订单</div>
              <div class="metric-value">{{ formatNumber(metrics.orders) }}</div>
              <div class="metric-trend" :class="metrics.ordersTrend">
                <el-icon><Top /></el-icon>
                <span>{{ metrics.ordersGrowthRate }}%</span>
                <span class="trend-label">较昨日</span>
              </div>
            </div>
          </div>
        </el-card>
      </el-col>

      <el-col :xs="24" :sm="12" :lg="6">
        <el-card class="metric-card" shadow="hover">
          <div class="metric-content">
            <div class="metric-icon merchants">
              <el-icon><Shop /></el-icon>
            </div>
            <div class="metric-info">
              <div class="metric-label">活跃商家</div>
              <div class="metric-value">{{ formatNumber(metrics.activeMerchants) }}</div>
              <div class="metric-trend" :class="metrics.merchantsTrend">
                <el-icon><Top /></el-icon>
                <span>{{ metrics.merchantsGrowthRate }}%</span>
                <span class="trend-label">较上周</span>
              </div>
            </div>
          </div>
        </el-card>
      </el-col>

      <el-col :xs="24" :sm="12" :lg="6">
        <el-card class="metric-card" shadow="hover">
          <div class="metric-content">
            <div class="metric-icon retention">
              <el-icon><User /></el-icon>
            </div>
            <div class="metric-info">
              <div class="metric-label">用户留存率</div>
              <div class="metric-value">{{ metrics.retentionRate }}%</div>
              <div class="metric-trend" :class="metrics.retentionTrend">
                <el-icon><Top /></el-icon>
                <span>{{ metrics.retentionGrowthRate }}%</span>
                <span class="trend-label">较上周</span>
              </div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="16" class="charts-row">
      <el-col :xs="24" :lg="16">
        <el-card class="chart-card">
          <template #header>
            <div class="card-header">
              <span>实时趋势</span>
              <el-radio-group v-model="trendTimeUnit" size="small">
                <el-radio-button label="hour">小时</el-radio-button>
                <el-radio-button label="day">今日</el-radio-button>
                <el-radio-button label="week">本周</el-radio-button>
              </el-radio-group>
            </div>
          </template>
          <div ref="trendChartRef" class="chart-container"></div>
        </el-card>
      </el-col>

      <el-col :xs="24" :lg="8">
        <el-card class="ranking-card">
          <template #header>
            <span>活跃商家 TOP10</span>
          </template>
          <el-table :data="merchantRanking" size="small" :show-header="true">
            <el-table-column type="index" label="排名" width="60" align="center">
              <template #default="{ $index }">
                <el-tag :type="$index < 3 ? 'warning' : 'info'" size="small" effect="dark">
                  {{ $index + 1 }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="name" label="商家名称" />
            <el-table-column prop="value" label="订单数" align="right">
              <template #default="{ row }">
                <strong>{{ row.value }}</strong>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="16" class="orders-row">
      <el-col :xs="24" :lg="24">
        <el-card class="orders-card">
          <template #header>
            <span>实时订单列表</span>
          </template>
          <div class="orders-table-container">
            <el-table :data="realtimeOrders" size="small" stripe height="400">
              <el-table-column prop="orderNo" label="订单号" width="180" />
              <el-table-column prop="userName" label="用户" width="120" />
              <el-table-column prop="merchantName" label="商家" width="150" />
              <el-table-column prop="serviceName" label="服务/商品" />
              <el-table-column prop="amount" label="金额" align="right" width="100">
                <template #default="{ row }">
                  <span class="amount">¥{{ row.amount }}</span>
                </template>
              </el-table-column>
              <el-table-column prop="status" label="状态" width="100" align="center">
                <template #default="{ row }">
                  <el-tag :type="getStatusType(row.status)" size="small">
                    {{ getStatusText(row.status) }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="createdAt" label="时间" width="160">
                <template #default="{ row }">
                  {{ formatTime(row.createdAt) }}
                </template>
              </el-table-column>
            </el-table>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-dialog v-model="alertDialogVisible" title="预警信息" width="500px">
      <el-alert
        v-for="alert in alerts"
        :key="alert.id"
        :title="alert.title"
        :type="getAlertType(alert.level)"
        :description="alert.message"
        show-icon
        closable
        style="margin-bottom: 12px"
      />
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, onUnmounted, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { Money, ShoppingCart, Shop, User, Top } from 'element-plus/es/components'
import * as echarts from 'echarts'
import type { ECharts } from 'echarts'
import { getRealtimeData, getAlerts } from '@/api/bi/dashboard'
import type { AlertInfo } from '@/api/bi/dashboard'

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

const getStatusType = (status: string) => {
  const typeMap: Record<string, any> = {
    pending: 'warning',
    paid: 'info',
    shipped: 'primary',
    completed: 'success',
    cancelled: 'danger'
  }
  return typeMap[status] || 'info'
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

const getAlertType = (level: string) => {
  const typeMap: Record<string, any> = {
    low: 'info',
    medium: 'warning',
    high: 'error',
    critical: 'error'
  }
  return typeMap[level] || 'info'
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
        font-size: 32px;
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
          
          &.up {
            color: #f56c6c;
          }
          
          &.down {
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
    .orders-table-container {
      .amount {
        color: #f56c6c;
        font-weight: 500;
      }
    }
  }
}
</style>

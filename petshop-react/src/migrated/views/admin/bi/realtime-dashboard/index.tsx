// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/bi/realtime-dashboard/index.vue */
import * as React from 'react'
import { useCompatSetup, __bindRef } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, reactive, onMounted, onUnmounted, watch } from '@/migration/compat'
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
} from '@/migration/compat/icons'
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
import './index.migrated.css'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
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
  
    const __compatWindowListener1 = () => {
      trendChart?.resize()
    }
    const __compatWindowListener1 = __compatWindowListener1
  window.addEventListener('resize', __compatWindowListener1)
  onUnmounted(() => window.removeEventListener('resize', __compatWindowListener1))
  onUnmounted(() => window.removeEventListener('resize', __compatWindowListener1))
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

    return { __jsx: () => (
<div className={"vs-rhznd9 realtime-dashboard"}><Card className={"header-card"}><CardContent className={"p-6"}><div className={"header-content"}><div className={"title-section"}><h2 >实时数据监控</h2>
<Badge variant={connectionStatus.value === 'connected' ? 'default' : 'destructive'}>{connectionStatus.value === 'connected' ? '实时连接中' : '连接断开'}</Badge></div>
<div className={"action-section"}><Button variant={"outline"} onClick={toggleAutoRefresh}><RefreshCw className={cn("", ['h-4 w-4 mr-2', isAutoRefresh.value && 'animate-spin'])} />
 
{isAutoRefresh.value ? '自动刷新中' : '自动刷新已暂停'}</Button>
<Button onClick={refreshData} disabled={refreshing.value}>{refreshing.value ? (<Loader2 className={"h-4 w-4 mr-2 animate-spin"} />) : null}
 立即刷新 </Button></div></div></CardContent></Card>
<div className={"metrics-row"}><div className={"grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"}><Card className={"metric-card hover:shadow-lg transition-shadow"}><CardContent className={"pt-6"}><div className={"metric-content"}><div className={"metric-icon gmv"}><Coins className={"h-8 w-8"} /></div>
<div className={"metric-info"}><div className={"metric-label"}>今日 GMV</div>
<div className={"metric-value"}>¥
{formatNumber(metrics.gmv)}</div>
<div className={cn("metric-trend", metrics.gmvTrend === 'up' ? 'trend-up' : 'trend-down')}>{metrics.gmvTrend === 'up' ? (<TrendingUp className={"h-4 w-4"} />) : (<TrendingDown className={"h-4 w-4"} />)}
null
<span >{metrics.gmvGrowthRate}
%</span>
<span className={"trend-label"}>较昨日</span></div></div></div></CardContent></Card>
<Card className={"metric-card hover:shadow-lg transition-shadow"}><CardContent className={"pt-6"}><div className={"metric-content"}><div className={"metric-icon orders"}><ShoppingCart className={"h-8 w-8"} /></div>
<div className={"metric-info"}><div className={"metric-label"}>今日订单</div>
<div className={"metric-value"}>{formatNumber(metrics.orders)}</div>
<div className={cn("metric-trend", metrics.ordersTrend === 'up' ? 'trend-up' : 'trend-down')}>{metrics.ordersTrend === 'up' ? (<TrendingUp className={"h-4 w-4"} />) : (<TrendingDown className={"h-4 w-4"} />)}
null
<span >{metrics.ordersGrowthRate}
%</span>
<span className={"trend-label"}>较昨日</span></div></div></div></CardContent></Card>
<Card className={"metric-card hover:shadow-lg transition-shadow"}><CardContent className={"pt-6"}><div className={"metric-content"}><div className={"metric-icon merchants"}><Store className={"h-8 w-8"} /></div>
<div className={"metric-info"}><div className={"metric-label"}>活跃商家</div>
<div className={"metric-value"}>{formatNumber(metrics.activeMerchants)}</div>
<div className={cn("metric-trend", metrics.merchantsTrend === 'up' ? 'trend-up' : 'trend-down')}>{metrics.merchantsTrend === 'up' ? (<TrendingUp className={"h-4 w-4"} />) : (<TrendingDown className={"h-4 w-4"} />)}
null
<span >{metrics.merchantsGrowthRate}
%</span>
<span className={"trend-label"}>较上周</span></div></div></div></CardContent></Card>
<Card className={"metric-card hover:shadow-lg transition-shadow"}><CardContent className={"pt-6"}><div className={"metric-content"}><div className={"metric-icon retention"}><User className={"h-8 w-8"} /></div>
<div className={"metric-info"}><div className={"metric-label"}>用户留存率</div>
<div className={"metric-value"}>{metrics.retentionRate}
%</div>
<div className={cn("metric-trend", metrics.retentionTrend === 'up' ? 'trend-up' : 'trend-down')}>{metrics.retentionTrend === 'up' ? (<TrendingUp className={"h-4 w-4"} />) : (<TrendingDown className={"h-4 w-4"} />)}
null
<span >{metrics.retentionGrowthRate}
%</span>
<span className={"trend-label"}>较上周</span></div></div></div></CardContent></Card></div></div>
<div className={"charts-row"}><div className={"grid grid-cols-1 lg:grid-cols-3 gap-4"}><div className={"lg:col-span-2"}><Card className={"chart-card"}><CardHeader ><div className={"card-header"}><CardTitle >实时趋势</CardTitle>
<div className={"flex items-center gap-1 border rounded-md p-1"}>{(trendOptions)?.map((opt) => (<button key={opt.value} onClick={(e) => { trendTimeUnit.value = opt.value }} className={cn("", [
                      'px-3 py-1.5 text-sm font-medium rounded-sm transition-colors',
                      trendTimeUnit.value === opt.value
                        ? 'bg-primary text-primary-foreground'
                        : 'hover:bg-muted'
                    ])}>{opt.label}</button>))}</div></div></CardHeader>
<CardContent ><div className={"chart-container"} ref={__bindRef(trendChartRef)} /></CardContent></Card></div>
<div ><Card className={"ranking-card"}><CardHeader ><CardTitle >活跃商家 TOP10</CardTitle></CardHeader>
<CardContent ><div className={"border rounded-lg overflow-hidden"}><table className={"w-full"}><thead className={"bg-muted/50"}><tr ><th className={"px-4 py-3 text-center text-sm font-medium text-muted-foreground w-[60px]"}>排名</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-muted-foreground"}>商家名称</th>
<th className={"px-4 py-3 text-right text-sm font-medium text-muted-foreground"}>订单数</th></tr></thead>
<tbody className={"divide-y"}>{(merchantRanking.value)?.map((row, idx) => (<tr key={idx}><td className={"px-4 py-3 text-center"}><Badge variant={idx < 3 ? 'default' : 'secondary'}>{idx + 1}</Badge></td>
<td className={"px-4 py-3 text-sm"}>{row.name}</td>
<td className={"px-4 py-3 text-right text-sm font-medium"}>{row.value}</td></tr>))}</tbody></table></div></CardContent></Card></div></div></div>
<div className={"orders-row"}><Card className={"orders-card"}><CardHeader ><CardTitle >实时订单列表</CardTitle></CardHeader>
<CardContent ><div className={"orders-table-container border rounded-lg overflow-hidden"}><table className={"w-full"}><thead className={"bg-muted/50"}><tr ><th className={"px-4 py-3 text-left text-sm font-medium text-muted-foreground"}>订单号</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-muted-foreground"}>用户</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-muted-foreground"}>商家</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-muted-foreground"}>服务/商品</th>
<th className={"px-4 py-3 text-right text-sm font-medium text-muted-foreground"}>金额</th>
<th className={"px-4 py-3 text-center text-sm font-medium text-muted-foreground"}>状态</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-muted-foreground"}>时间</th></tr></thead>
<tbody className={"divide-y"}>{(realtimeOrders.value)?.map((row) => (<tr className={"hover:bg-muted/50"} key={row.id}><td className={"px-4 py-3 text-sm"}>{row.orderNo}</td>
<td className={"px-4 py-3 text-sm"}>{row.userName}</td>
<td className={"px-4 py-3 text-sm"}>{row.merchantName}</td>
<td className={"px-4 py-3 text-sm"}>{row.serviceName}</td>
<td className={"px-4 py-3 text-right amount"}>¥
{row.amount}</td>
<td className={"px-4 py-3 text-center"}><Badge variant={getStatusVariant(row.status)}>{getStatusText(row.status)}</Badge></td>
<td className={"px-4 py-3 text-sm text-muted-foreground"}>{formatTime(row.createdAt)}</td></tr>))}</tbody></table>
{realtimeOrders.value?.length === 0 ? (<div className={"py-12 text-center text-muted-foreground"}> 暂无数据 </div>) : null}</div></CardContent></Card></div>
<Dialog ><DialogContent className={"sm:max-w-[500px]"}><DialogHeader ><DialogTitle >预警信息</DialogTitle></DialogHeader>
<div className={"space-y-3 max-h-[400px] overflow-y-auto"}>{(alerts.value)?.map((alert) => (<Alert key={alert.id} variant={getAlertVariant(alert.level)}><AlertDescription ><strong >{alert.title}</strong>
<p className={"text-sm mt-1"}>{alert.message}</p></AlertDescription></Alert>))}
{alerts.value?.length === 0 ? (<div className={"py-8 text-center text-muted-foreground"}> 暂无预警信息 </div>) : null}</div></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}

// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/bi-dashboard/index.vue */
import * as React from 'react'
import { useCompatSetup, __bindRef } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, reactive, onMounted, onUnmounted } from '@/migration/compat'
import { toast } from 'sonner'
import { ArrowUp, ArrowDown, Wifi, WifiOff } from '@/migration/compat/icons'
import * as echarts from 'echarts'
import biWebSocketClient from '@/utils/bi-websocket'
import { Card } from '@/components/ui/card'
import { CardHeader } from '@/components/ui/card'
import { CardTitle } from '@/components/ui/card'
import { CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Table } from '@/components/ui/table'
import { TableHeader } from '@/components/ui/table'
import { TableBody } from '@/components/ui/table'
import { TableRow } from '@/components/ui/table'
import { TableHead } from '@/components/ui/table'
import { TableCell } from '@/components/ui/table'
import { Alert } from '@/components/ui/alert'
import { AlertTitle } from '@/components/ui/alert'
import { AlertDescription } from '@/components/ui/alert'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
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
  
    const __compatWindowListener1 = () => {
      regionChart?.resize()
    }
    const __compatWindowListener1 = __compatWindowListener1
  window.addEventListener('resize', __compatWindowListener1)
  onUnmounted(() => window.removeEventListener('resize', __compatWindowListener1))
  onUnmounted(() => window.removeEventListener('resize', __compatWindowListener1))
})

onUnmounted(() => {
  disconnectWebSocket()
  regionChart?.dispose()
})

    return { __jsx: () => (
<div className={"vs-ygaw27 p-5"}><div className={"grid grid-cols-4 gap-5"}><Card ><CardHeader ><div className={"flex justify-between items-center"}><span >今日营收</span>
<Badge variant={"success"}>实时</Badge></div></CardHeader>
<CardContent ><div className={"text-3xl font-bold text-gray-800 my-2"}> ¥ 
{formatNumber(metrics.todayRevenue)}</div>
<div className={cn("flex items-center text-sm", getTrendClass(metrics.revenueTrend))}>{metrics.revenueTrend > 0 ? (<ArrowUp className={"w-4 h-4 mr-1"} />) : (<ArrowDown className={"w-4 h-4 mr-1"} />)}
null
 
{Math.abs(metrics.revenueTrend || 0)}
% </div></CardContent></Card>
<Card ><CardHeader ><div className={"flex justify-between items-center"}><span >今日预约</span>
<Badge variant={"warning"}>实时</Badge></div></CardHeader>
<CardContent ><div className={"text-3xl font-bold text-gray-800 my-2"}>{metrics.todayAppointments}
 单 </div>
<div className={cn("flex items-center text-sm", getTrendClass(metrics.appointmentTrend))}>{metrics.appointmentTrend > 0 ? (<ArrowUp className={"w-4 h-4 mr-1"} />) : (<ArrowDown className={"w-4 h-4 mr-1"} />)}
null
 
{Math.abs(metrics.appointmentTrend || 0)}
% </div></CardContent></Card>
<Card ><CardHeader ><div className={"flex justify-between items-center"}><span >今日订单</span>
<Badge >实时</Badge></div></CardHeader>
<CardContent ><div className={"text-3xl font-bold text-gray-800 my-2"}>{metrics.todayOrders}
 单 </div>
<div className={cn("flex items-center text-sm", getTrendClass(metrics.orderTrend))}>{metrics.orderTrend > 0 ? (<ArrowUp className={"w-4 h-4 mr-1"} />) : (<ArrowDown className={"w-4 h-4 mr-1"} />)}
null
 
{Math.abs(metrics.orderTrend || 0)}
% </div></CardContent></Card>
<Card ><CardHeader ><div className={"flex justify-between items-center"}><span >总用户数</span>
<Badge variant={"secondary"}>累计</Badge></div></CardHeader>
<CardContent ><div className={"text-3xl font-bold text-gray-800 my-2"}>{formatNumber(metrics.totalUsers)}</div>
<div className={"text-xs text-gray-400 mt-1"}> 商家数：
{formatNumber(metrics.totalMerchants)}</div></CardContent></Card></div>
{alerts.length > 0 ? (<div className={"mt-5 space-y-2"}>{(alerts)?.map((alert) => (<Alert key={alert.id} variant={getAlertVariant(alert.alertLevel)}><AlertTitle >{alert.title}</AlertTitle>
<AlertDescription >{alert.message}</AlertDescription></Alert>))}</div>) : null}
<div className={"grid grid-cols-2 gap-5 mt-5"}><Card ><CardHeader ><div className={"flex justify-between items-center"}><CardTitle >区域分布</CardTitle>
<Badge className={"text-xs"} variant={"secondary"}>每 10 秒更新</Badge></div></CardHeader>
<CardContent ><div className={"h-72"} ref={__bindRef(regionChartRef)} /></CardContent></Card>
<Card ><CardHeader ><div className={"flex justify-between items-center"}><CardTitle >商家排行榜 TOP 10</CardTitle>
<Badge className={"text-xs"} variant={"secondary"}>每 30 秒更新</Badge></div></CardHeader>
<CardContent ><div className={"rounded-md border"}><Table ><TableHeader ><TableRow ><TableHead className={"w-12"}>排名</TableHead>
<TableHead >商家名称</TableHead>
<TableHead >订单数</TableHead>
<TableHead >营收</TableHead></TableRow></TableHeader>
<TableBody >{(ranking.value)?.map((item, index) => (<TableRow key={index}><TableCell className={"font-medium"}>{index + 1}</TableCell>
<TableCell >{item.merchantName}</TableCell>
<TableCell >{item.orderCount}</TableCell>
<TableCell >¥ 
{formatNumber(item.revenue)}</TableCell></TableRow>))}</TableBody></Table></div></CardContent></Card></div>
<div className={"mt-5"}><div className={"flex justify-between items-center p-3 bg-gray-50 rounded-md"}><Badge className={"flex items-center gap-1"} variant={connected.value ? 'success' : 'destructive'}>{connected.value ? (<Wifi className={"w-3 h-3"} />) : (<WifiOff className={"w-3 h-3"} />)}
null
 
{connected.value ? '已连接' : '未连接'}</Badge>
<span className={"text-xs text-gray-400"}> 最后更新：
{lastUpdateTime.value}</span></div></div></div>
    ) }
  })
  return __vm.__jsx()
}

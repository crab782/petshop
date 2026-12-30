// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/risk/dashboard/index.vue */
import * as React from 'react'
import { useCompatSetup, __bindRef } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, onMounted, onUnmounted, nextTick } from '@/migration/compat'
import { toast } from 'sonner'
import { AlertTriangle, TrendingUp, FileCheck, Shield, Lock, ArrowUp, ArrowDown, Minus } from '@/migration/compat/icons'
import * as echarts from 'echarts'
import type { EChartsOption } from 'echarts'
import { getRiskDashboardData, getPendingRisks, type RiskDashboardData, type PendingRiskItem } from '@/api/risk/dashboard'
import { Card } from '@/components/ui/card'
import { CardContent } from '@/components/ui/card'
import { CardHeader } from '@/components/ui/card'
import { CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import './index.migrated.css'
import { DynamicComponent } from '@/migration/compat/jsx'



export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
interface RiskCard {
  title: string
  value: number
  subtitle: string
  icon: any
  iconColor: string
  trend?: 'up' | 'down' | 'stable'
  trendValue?: number
}

const loading = ref(false)
const timeRange = ref('week')
const dashboardData = ref<RiskDashboardData | null>(null)
const pendingRisks = ref<PendingRiskItem[]>([])
const trendChartRef = ref<HTMLElement | null>(null)
const pieChartRef = ref<HTMLElement | null>(null)
let trendChart: echarts.ECharts | null = null
let pieChart: echarts.ECharts | null = null
let refreshTimer: NodeJS.Timeout | null = null

const riskCards = ref<RiskCard[]>([
  {
    title: '交易风险',
    value: 0,
    subtitle: '待处理风险',
    icon: TrendingUp,
    iconColor: 'text-blue-500'
  },
  {
    title: '内容风险',
    value: 0,
    subtitle: '待处理风险',
    icon: FileCheck,
    iconColor: 'text-green-500'
  },
  {
    title: '资质风险',
    value: 0,
    subtitle: '待处理风险',
    icon: Shield,
    iconColor: 'text-orange-500'
  },
  {
    title: '数据风险',
    value: 0,
    subtitle: '待处理风险',
    icon: AlertTriangle,
    iconColor: 'text-red-500'
  },
  {
    title: '安全风险',
    value: 0,
    subtitle: '待处理风险',
    icon: Lock,
    iconColor: 'text-purple-500'
  }
])

const quickActions = [
  {
    title: '交易风控',
    icon: 'fa fa-line-chart',
    iconColor: 'text-blue-500',
    path: '/admin/risk/transaction/false-trade',
    description: '虚假交易检测'
  },
  {
    title: '恶意订单',
    icon: 'fa fa-exclamation-triangle',
    iconColor: 'text-red-500',
    path: '/admin/risk/transaction/malicious-order',
    description: '恶意下单识别'
  },
  {
    title: '刷单检测',
    icon: 'fa fa-shopping-cart',
    iconColor: 'text-orange-500',
    path: '/admin/risk/transaction/brush-order',
    description: '刷单行为分析'
  },
  {
    title: '异常预警',
    icon: 'fa fa-bell',
    iconColor: 'text-yellow-500',
    path: '/admin/risk/transaction/abnormal-warning',
    description: '交易异常预警'
  },
  {
    title: '规则管理',
    icon: 'fa fa-cog',
    iconColor: 'text-gray-500',
    path: '/admin/risk/rules',
    description: '风控规则配置'
  }
]

const getRiskLevelColor = (level: string): 'default' | 'secondary' | 'destructive' | 'outline' => {
  const colors: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
    low: 'default',
    medium: 'secondary',
    high: 'destructive',
    critical: 'destructive'
  }
  return colors[level] || 'outline'
}

const getRiskLevelText = (level: string) => {
  const texts: Record<string, string> = {
    low: '低风险',
    medium: '中风险',
    high: '高风险',
    critical: '严重'
  }
  return texts[level] || '未知'
}

const fetchDashboardData = async () => {
  try {
    loading.value = true
    const response = await getRiskDashboardData({ timeRange: timeRange.value as any })
    dashboardData.value = response.data
    
    riskCards.value = [
      {
        title: '交易风险',
        value: response.data.overview.todayRisks || 0,
        subtitle: '今日新增',
        icon: TrendingUp,
        iconColor: 'text-blue-500',
        trend: response.data.overview.环比增长率 > 0 ? 'up' : 'down',
        trendValue: Math.abs(response.data.overview.环比增长率 || 0)
      },
      {
        title: '内容风险',
        value: Math.floor((response.data.overview.todayRisks || 0) * 0.3),
        subtitle: '今日新增',
        icon: FileCheck,
        iconColor: 'text-green-500',
        trend: 'stable',
        trendValue: 0
      },
      {
        title: '资质风险',
        value: Math.floor((response.data.overview.todayRisks || 0) * 0.2),
        subtitle: '今日新增',
        icon: Shield,
        iconColor: 'text-orange-500',
        trend: 'down',
        trendValue: 5
      },
      {
        title: '数据风险',
        value: Math.floor((response.data.overview.todayRisks || 0) * 0.25),
        subtitle: '今日新增',
        icon: AlertTriangle,
        iconColor: 'text-red-500',
        trend: 'up',
        trendValue: 8
      },
      {
        title: '安全风险',
        value: Math.floor((response.data.overview.todayRisks || 0) * 0.25),
        subtitle: '今日新增',
        icon: Lock,
        iconColor: 'text-purple-500',
        trend: 'stable',
        trendValue: 0
      }
    ]

    initTrendChart()
    initPieChart()
  } catch (error) {
    toast.error('获取风控数据失败')
    console.error('Error fetching dashboard data:', error)
  } finally {
    loading.value = false
  }
}

const fetchPendingRisksData = async () => {
  try {
    const response = await getPendingRisks({ page: 0, pageSize: 10, riskLevel: 'high,critical' })
    pendingRisks.value = response.data
  } catch (error) {
    console.error('Error fetching pending risks:', error)
  }
}

const initTrendChart = () => {
  if (!trendChartRef.value) return
  
  if (!trendChart) {
    trendChart = echarts.init(trendChartRef.value)
  }

  const mockTrendData = Array.from({ length: 7 }, (_, i) => {
    const date = new Date()
    date.setDate(date.getDate() - (6 - i))
    return {
      date: date.toISOString().split('T')[0],
      totalRisks: Math.floor(Math.random() * 100) + 50,
      handledRisks: Math.floor(Math.random() * 80) + 30
    }
  })

  const option: EChartsOption = {
    tooltip: {
      trigger: 'axis'
    },
    legend: {
      data: ['总风险数', '已处理'],
      top: 0
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: mockTrendData.map(item => item.date.substring(5))
    },
    yAxis: {
      type: 'value'
    },
    series: [
      {
        name: '总风险数',
        type: 'line',
        smooth: true,
        data: mockTrendData.map(item => item.totalRisks),
        itemStyle: { color: '#F56C6C' },
        areaStyle: { opacity: 0.3 }
      },
      {
        name: '已处理',
        type: 'line',
        smooth: true,
        data: mockTrendData.map(item => item.handledRisks),
        itemStyle: { color: '#67C23A' },
        areaStyle: { opacity: 0.3 }
      }
    ]
  }

  trendChart.setOption(option)
}

const initPieChart = () => {
  if (!pieChartRef.value) return
  
  if (!pieChart) {
    pieChart = echarts.init(pieChartRef.value)
  }

  const option: EChartsOption = {
    tooltip: {
      trigger: 'item'
    },
    legend: {
      orient: 'vertical',
      left: 'left',
      top: 'middle'
    },
    series: [
      {
        name: '风险类型',
        type: 'pie',
        radius: '60%',
        data: [
          { value: 35, name: '交易风险', itemStyle: { color: '#409EFF' } },
          { value: 25, name: '内容风险', itemStyle: { color: '#67C23A' } },
          { value: 15, name: '资质风险', itemStyle: { color: '#E6A23C' } },
          { value: 15, name: '数据风险', itemStyle: { color: '#F56C6C' } },
          { value: 10, name: '安全风险', itemStyle: { color: '#909399' } }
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

  pieChart.setOption(option)
}

const handleTimeRangeChange = (value: string) => {
  timeRange.value = value
  fetchDashboardData()
}

const handlePendingRiskClick = (risk: PendingRiskItem) => {
  console.log('处理风险:', risk)
  toast.info('跳转到风险处理页面')
}

const handleQuickAction = (action: any) => {
  console.log('快捷操作:', action)
}

const startAutoRefresh = () => {
  refreshTimer = setInterval(() => {
    fetchDashboardData()
    fetchPendingRisksData()
  }, 60000)
}

const handleWindowResize = () => {
  trendChart?.resize()
  pieChart?.resize()
}

onMounted(async () => {
  await fetchDashboardData()
  await fetchPendingRisksData()
  startAutoRefresh()
  
  nextTick(() => {
        const __compatWindowListener1 = handleWindowResize
        const __compatWindowListener1 = __compatWindowListener1
    window.addEventListener('resize', __compatWindowListener1)
    onUnmounted(() => window.removeEventListener('resize', __compatWindowListener1))
    onUnmounted(() => window.removeEventListener('resize', __compatWindowListener1))
  })
})

onUnmounted(() => {
  if (refreshTimer) {
    clearInterval(refreshTimer)
  }
  trendChart?.dispose()
  pieChart?.dispose()
  window.removeEventListener('resize', handleWindowResize)
})

    return { __jsx: () => (
<div className={"vs-353349 risk-dashboard"}><div className={"header-section"}><Card className={"header-card"}><CardContent className={"p-6"}><div className={"header-content"}><h1 className={"page-title"}>风控系统首页</h1>
<div className={"header-actions"}><Select onValueChange={(v) => { handleTimeRangeChange }}><SelectTrigger className={"w-[150px]"}><SelectValue placeholder={"选择时间范围"} /></SelectTrigger>
<SelectContent ><SelectItem value={"today"}>今日</SelectItem>
<SelectItem value={"week"}>近 7 天</SelectItem>
<SelectItem value={"month"}>近 30 天</SelectItem>
<SelectItem value={"quarter"}>近 90 天</SelectItem></SelectContent></Select>
<Button onClick={fetchDashboardData} disabled={loading.value}>{loading.value ? '刷新中...' : '刷新数据'}</Button></div></div></CardContent></Card></div>
<div className={"stats-section"} loading={loading.value}><div className={"stats-grid"}>{(riskCards.value)?.map((card, index) => (<div className={"stat-card"} key={index}><Card className={"risk-card"}><CardContent className={"p-6"}><div className={"card-header"}><div className={cn("icon-wrapper", `bg-${card.iconColor.replace('text-', '')}/20`)}><DynamicComponent is={card.icon} size={24} className={cn("", card.iconColor)} /></div>
<div className={"card-info"}><h3 className={"card-title"}>{card.title}</h3>
<p className={"card-value"}>{card.value}</p>
<p className={"card-subtitle"}>{card.subtitle}</p></div></div>
{card.trend ? (<div className={"card-footer"}><span className={cn("trend-text", {
                  'trend-up': card.trend === 'up',
                  'trend-down': card.trend === 'down'
                })}>{card.trend === 'up' ? (<ArrowUp size={16} />) : ((card.trend === 'down' ? (<ArrowDown size={16} />) : (<Minus size={16} />)))}
{card.trend === 'down' ? (<ArrowDown size={16} />) : (<Minus size={16} />)}
null
 
{card.trendValue}
% </span>
<span className={"trend-label"}>较昨日</span></div>) : null}</CardContent></Card></div>))}</div></div>
<div className={"main-content"}><div className={"left-content"}><div className={"chart-section"}><Card className={"chart-card"}><CardHeader ><CardTitle >风险趋势分析</CardTitle></CardHeader>
<CardContent ><div className={"chart-container"} ref={__bindRef(trendChartRef)} style={["height: 350px;"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></CardContent></Card></div>
<div className={"pending-risks-section"}><Card className={"risks-card"}><CardHeader ><div className={"section-header"}><CardTitle >待处理风险</CardTitle>
<Button variant={"link"} onClick={(e) => { handleQuickAction({ path: '/admin/risk/pending' }) }}> 查看全部 </Button></div></CardHeader>
<CardContent ><div className={"risks-table"}><div className={"table-wrapper"}><table className={"w-full"}><thead ><tr className={"border-b bg-muted/50"}><th className={"h-12 px-4 text-left align-middle font-medium text-muted-foreground"}>风险标题</th>
<th className={"h-12 px-4 text-left align-middle font-medium text-muted-foreground"}>风险类型</th>
<th className={"h-12 px-4 text-left align-middle font-medium text-muted-foreground"}>风险级别</th>
<th className={"h-12 px-4 text-left align-middle font-medium text-muted-foreground"}>发现时间</th>
<th className={"h-12 px-4 text-right align-middle font-medium text-muted-foreground"}>操作</th></tr></thead>
<tbody >{(pendingRisks.value)?.map((risk) => (<tr className={"border-b transition-colors hover:bg-muted/50"} key={risk.id}><td className={"p-4 align-middle"}>{risk.riskTitle}</td>
<td className={"p-4 align-middle"}><Badge variant={"outline"}>{risk.riskTypeName}</Badge></td>
<td className={"p-4 align-middle"}><Badge variant={getRiskLevelColor(risk.riskLevel)}>{getRiskLevelText(risk.riskLevel)}</Badge></td>
<td className={"p-4 align-middle"}>{new Date(risk.createTime).toLocaleString('zh-CN')}</td>
<td className={"p-4 align-middle text-right"}><Button variant={"link"} size={"sm"} onClick={(e) => { handlePendingRiskClick(risk) }}> 处理 </Button></td></tr>))}</tbody></table></div>
{!loading.value && pendingRisks.value?.length === 0 ? (<div className={"flex items-center justify-center py-8"}><p className={"text-muted-foreground"}>暂无待处理风险</p></div>) : null}</div></CardContent></Card></div></div>
<div className={"right-content"}><div className={"pie-chart-section"}><Card className={"chart-card"}><CardHeader ><CardTitle >风险类型分布</CardTitle></CardHeader>
<CardContent ><div className={"chart-container"} ref={__bindRef(pieChartRef)} style={["height: 300px;"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></CardContent></Card></div>
<div className={"quick-actions-section"}><Card className={"quick-card"}><CardHeader ><CardTitle >快捷操作</CardTitle></CardHeader>
<CardContent ><div className={"quick-actions"}>{(quickActions)?.map((action, index) => (<div className={"quick-action-item"} key={index} onClick={(e) => { handleQuickAction(action) }}><div className={cn("action-icon", `bg-${action.iconColor.replace('text-', '')}/20`)}><i className={cn("", `${action.icon} ${action.iconColor} text-xl`)} /></div>
<div className={"action-info"}><h3 className={"action-title"}>{action.title}</h3>
<p className={"action-desc"}>{action.description}</p></div></div>))}</div></CardContent></Card></div></div></div></div>
    ) }
  })
  return __vm.__jsx()
}

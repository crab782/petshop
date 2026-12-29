// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/crm/repurchase/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, computed, onMounted, nextTick } from '@/migration/compat'
import { getRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
import { TrendingUp, ShoppingBag, User, ArrowUp, ArrowDown, DollarSign } from '@/migration/compat/icons'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { getRepurchaseStats, getRepurchaseTrends, getRepurchaseCustomers, type RepurchaseStats, type RepurchaseTrend, type RepurchaseCustomer } from '@/api/crm'
import * as echarts from 'echarts'
import { onUnmounted } from '@/migration/compat'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const router = getRouter()
const statsData = ref<RepurchaseStats | null>(null)
const trendData = ref<RepurchaseTrend[]>([])
const highValueCustomers = ref<RepurchaseCustomer[]>([])
const churnRiskCustomers = ref<RepurchaseCustomer[]>([])
const statsLoading = ref(false)
const trendLoading = ref(false)
const customersLoading = ref(false)

const chartRef = ref<HTMLElement | null>(null)
let trendChart: echarts.ECharts | null = null

const initChart = () => {
  if (!chartRef.value || !trendData.value.length) return
  if (!trendChart) trendChart = echarts.init(chartRef.value)
  const option = {
    title: { text: '复购趋势分析', left: 'center' },
    tooltip: { trigger: 'axis', axisPointer: { type: 'cross' } },
    legend: { data: ['复购数量', '复购率'], top: 30 },
    grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
    xAxis: { type: 'category', boundaryGap: false, data: trendData.value.map(i => i.date) },
    yAxis: [{ type: 'value', name: '复购数量', position: 'left' }, { type: 'value', name: '复购率 (%)', position: 'right', axisLabel: { formatter: '{value}%' } }],
    series: [{ name: '复购数量', type: 'line', smooth: true, areaStyle: { opacity: 0.3 }, data: trendData.value.map(i => i.repurchaseCount), itemStyle: { color: '#3b82f6' } }, { name: '复购率', type: 'line', smooth: true, yAxisIndex: 1, data: trendData.value.map(i => i.repurchaseRate), itemStyle: { color: '#22c55e' } }]
  }
  trendChart.setOption(option)
}

const fetchAllData = async () => {
  statsLoading.value = true
  try {
    statsData.value = await getRepurchaseStats()
  } catch { toast.error('获取复购数据失败') } finally { statsLoading.value = false }

  trendLoading.value = true
  try {
    const trends = await getRepurchaseTrends({})
    trendData.value = trends
    await nextTick()
    initChart()
  } catch { toast.error('获取趋势数据失败') } finally { trendLoading.value = false }

  customersLoading.value = true
  try {
    const customers = await getRepurchaseCustomers({ limit: 10 })
    highValueCustomers.value = customers.slice(0, 5)
  } catch { toast.error('获取客户数据失败') } finally { customersLoading.value = false }
}

const repurchaseRateDisplay = computed(() => statsData.value ? (statsData.value.totalRepurchaseRate * 100).toFixed(1) : '0')
const avgCycleDisplay = computed(() => statsData.value ? statsData.value.avgRepurchaseCycle.toFixed(1) : '0')

const handleViewMore = (path: string) => router.push(path)
const handleResize = () => trendChart?.resize()

onMounted(() => { fetchAllData(); const __compatWindowListener1 = handleResize
window.addEventListener('resize', __compatWindowListener1)
onUnmounted(() => window.removeEventListener('resize', __compatWindowListener1)) })
onUnmounted(() => { trendChart?.dispose(); window.removeEventListener('resize', handleResize) })

    return { __jsx: () => (
<div className={"vs-hbor9b repurchase-page max-w-7xl mx-auto space-y-4"}><Card ><CardHeader ><h2 className={"text-xl font-semibold"}>复购管理</h2>
<p className={"text-sm text-muted-foreground mt-1"}>提升客户复购率，增加客户生命周期价值</p></CardHeader></Card>
<div className={"grid gap-4 md:grid-cols-2 lg:grid-cols-4"}><Card className={"rounded-xl"}><CardContent className={"p-5 flex items-center gap-4"}><div className={"w-14 h-14 rounded-xl bg-blue-500 flex items-center justify-center"}><TrendingUp className={"w-8 h-8 text-white"} /></div>
<div className={"flex-1"}><div className={"text-2xl font-bold"}>{repurchaseRateDisplay.value}
%</div>
<div className={"text-sm text-muted-foreground"}>总复购率</div></div></CardContent></Card>
<Card className={"rounded-xl"}><CardContent className={"p-5 flex items-center gap-4"}><div className={"w-14 h-14 rounded-xl bg-green-500 flex items-center justify-center"}><ShoppingBag className={"w-8 h-8 text-white"} /></div>
<div className={"flex-1"}><div className={"text-2xl font-bold"}>{avgCycleDisplay.value}</div>
<div className={"text-sm text-muted-foreground"}>平均复购周期（天）</div></div></CardContent></Card>
<Card className={"rounded-xl"}><CardContent className={"p-5 flex items-center gap-4"}><div className={"w-14 h-14 rounded-xl bg-yellow-500 flex items-center justify-center"}><DollarSign className={"w-8 h-8 text-white"} /></div>
<div className={"flex-1"}><div className={"text-2xl font-bold"}>¥0.00</div>
<div className={"text-sm text-muted-foreground"}>本月复购收入</div></div></CardContent></Card>
<Card className={"rounded-xl"}><CardContent className={"p-5 flex items-center gap-4"}><div className={"w-14 h-14 rounded-xl bg-red-500 flex items-center justify-center"}><User className={"w-8 h-8 text-white"} /></div>
<div className={"flex-1"}><div className={"text-2xl font-bold"}>{highValueCustomers.value?.length}</div>
<div className={"text-sm text-muted-foreground"}>高复购客户</div></div></CardContent></Card></div>
<div className={"grid gap-4 lg:grid-cols-3"}><Card className={"lg:col-span-2"}><CardHeader ><div className={"flex justify-between items-center"}><h3 className={"text-base font-semibold"}>复购趋势分析</h3>
<Button size={"sm"} onClick={(e) => { handleViewMore('/merchant/crm/repurchase') }}>查看详情</Button></div></CardHeader>
<CardContent ><div className={"flex justify-center py-8"}><div className={"animate-spin rounded-full h-8 w-8 border-b-2 border-primary"} /></div>
null</CardContent></Card>
<Card ><CardHeader ><div className={"flex justify-between items-center"}><h3 className={"text-base font-semibold"}>高复购客户 TOP5</h3>
<Button size={"sm"} onClick={(e) => { handleViewMore('/merchant/crm/repurchase') }}>查看更多</Button></div></CardHeader>
<CardContent ><div className={"flex justify-center py-8"}><div className={"animate-spin rounded-full h-8 w-8 border-b-2 border-primary"} /></div>
null</CardContent></Card></div>
<Card ><CardHeader ><div className={"flex justify-between items-center"}><h3 className={"text-base font-semibold"}>流失客户预警</h3>
<Button size={"sm"} variant={"outline"} onClick={(e) => { handleViewMore('/merchant/crm/repurchase/reminders') }}>发送提醒</Button></div></CardHeader>
<CardContent ><div className={"text-center text-muted-foreground py-8"}>暂无流失风险客户</div>
null</CardContent></Card></div>
    ) }
  })
  return __vm.__jsx()
}

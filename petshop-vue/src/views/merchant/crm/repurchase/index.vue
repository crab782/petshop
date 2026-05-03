<script setup lang="ts">
import { ref, computed, onMounted, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import { toast } from 'sonner'
import { TrendingUp, ShoppingBag, User, ArrowUp, ArrowDown, DollarSign } from 'lucide-vue-next'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { getRepurchaseStats, getRepurchaseTrends, getRepurchaseCustomers, type RepurchaseStats, type RepurchaseTrend, type RepurchaseCustomer } from '@/api/crm'
import * as echarts from 'echarts'
import { onUnmounted } from 'vue'

const router = useRouter()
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

onMounted(() => { fetchAllData(); window.addEventListener('resize', handleResize) })
onUnmounted(() => { trendChart?.dispose(); window.removeEventListener('resize', handleResize) })
</script>

<template>
  <div class="repurchase-page max-w-7xl mx-auto space-y-4">
    <Card><CardHeader><h2 class="text-xl font-semibold">复购管理</h2><p class="text-sm text-muted-foreground mt-1">提升客户复购率，增加客户生命周期价值</p></CardHeader></Card>

    <div class="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <Card class="rounded-xl"><CardContent class="p-5 flex items-center gap-4"><div class="w-14 h-14 rounded-xl bg-blue-500 flex items-center justify-center"><TrendingUp class="w-8 h-8 text-white" /></div><div class="flex-1"><div class="text-2xl font-bold">{{ repurchaseRateDisplay }}%</div><div class="text-sm text-muted-foreground">总复购率</div></div></CardContent></Card>
      <Card class="rounded-xl"><CardContent class="p-5 flex items-center gap-4"><div class="w-14 h-14 rounded-xl bg-green-500 flex items-center justify-center"><ShoppingBag class="w-8 h-8 text-white" /></div><div class="flex-1"><div class="text-2xl font-bold">{{ avgCycleDisplay }}</div><div class="text-sm text-muted-foreground">平均复购周期（天）</div></div></CardContent></Card>
      <Card class="rounded-xl"><CardContent class="p-5 flex items-center gap-4"><div class="w-14 h-14 rounded-xl bg-yellow-500 flex items-center justify-center"><DollarSign class="w-8 h-8 text-white" /></div><div class="flex-1"><div class="text-2xl font-bold">¥0.00</div><div class="text-sm text-muted-foreground">本月复购收入</div></div></CardContent></Card>
      <Card class="rounded-xl"><CardContent class="p-5 flex items-center gap-4"><div class="w-14 h-14 rounded-xl bg-red-500 flex items-center justify-center"><User class="w-8 h-8 text-white" /></div><div class="flex-1"><div class="text-2xl font-bold">{{ highValueCustomers.length }}</div><div class="text-sm text-muted-foreground">高复购客户</div></div></CardContent></Card>
    </div>

    <div class="grid gap-4 lg:grid-cols-3">
      <Card class="lg:col-span-2"><CardHeader><div class="flex justify-between items-center"><h3 class="text-base font-semibold">复购趋势分析</h3><Button size="sm" @click="handleViewMore('/merchant/crm/repurchase')">查看详情</Button></div></CardHeader><CardContent><div v-if="trendLoading" class="flex justify-center py-8"><div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div></div><div v-else ref="chartRef" class="h-[350px] w-full"></div></CardContent></Card>

      <Card><CardHeader><div class="flex justify-between items-center"><h3 class="text-base font-semibold">高复购客户 TOP5</h3><Button size="sm" @click="handleViewMore('/merchant/crm/repurchase')">查看更多</Button></div></CardHeader><CardContent>
        <div v-if="customersLoading" class="flex justify-center py-8"><div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div></div>
        <div v-else class="space-y-3">
          <div v-for="(customer, index) in highValueCustomers" :key="customer.customerId" class="flex justify-between items-center p-3 rounded-lg border"><div class="flex items-center gap-3"><div class="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-sm">{{ index + 1 }}</div><div><div class="font-medium">{{ customer.customerName }}</div><div class="text-xs text-muted-foreground">{{ customer.orderCount }} 单</div></div></div><Badge variant="secondary" class="text-xs">{{ (customer.repurchaseRate * 100).toFixed(0) }}%</Badge></div>
        </div>
      </CardContent></Card>
    </div>

    <Card><CardHeader><div class="flex justify-between items-center"><h3 class="text-base font-semibold">流失客户预警</h3><Button size="sm" variant="outline" @click="handleViewMore('/merchant/crm/repurchase/reminders')">发送提醒</Button></div></CardHeader><CardContent>
      <div v-if="churnRiskCustomers.length === 0" class="text-center text-muted-foreground py-8">暂无流失风险客户</div>
      <div v-else class="rounded-md border overflow-hidden">
        <table class="w-full text-sm"><thead><tr class="border-b bg-muted/50"><th class="p-3 text-left">客户</th><th class="p-3 text-left">联系方式</th><th class="p-3 text-left">最后消费时间</th><th class="p-3 text-left">历史订单</th><th class="p-3 text-left">累计消费</th><th class="p-3 text-left">风险等级</th><th class="p-3 text-right">操作</th></tr></thead>
        <tbody><tr v-for="row in churnRiskCustomers" :key="row.customerId" class="border-b hover:bg-muted/30"><td class="p-3">{{ row.customerName }}</td><td class="p-3">{{ row.phone }}</td><td class="p-3">{{ row.lastOrderTime }}</td><td class="p-3">{{ row.orderCount }}</td><td class="p-3">¥{{ row.totalConsumption.toFixed(2) }}</td><td class="p-3"><Badge variant="destructive" class="text-xs">高风险</Badge></td><td class="p-3 text-right"><Button size="sm">发送优惠券</Button></td></tr></tbody></table>
      </div>
    </CardContent></Card>
  </div>
</template>

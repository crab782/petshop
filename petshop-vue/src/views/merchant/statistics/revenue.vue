<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { toast } from 'sonner'
import { Download, TrendingUp, DollarSign, ShoppingCart, Package, ArrowUpRight, ArrowDownRight, Trophy, Star } from 'lucide-vue-next'
import { getMerchantRevenueStats, exportRevenueStats, type RevenueStats, type RevenueQuery, type RevenueOrderItem, type TopServiceItem, type TopProductItem } from '@/api/merchant/stats'
import { useAsync } from '@/composables'
import dayjs from 'dayjs'
import Button from '@/components/ui/button/Button.vue'
import Card from '@/components/ui/card/Card.vue'
import CardHeader from '@/components/ui/card/CardHeader.vue'
import CardContent from '@/components/ui/card/CardContent.vue'
import CardTitle from '@/components/ui/card/CardTitle.vue'
import Badge from '@/components/ui/badge/Badge.vue'
import Tabs from '@/components/ui/tabs/Tabs.vue'
import TabsList from '@/components/ui/tabs/TabsList.vue'
import TabsTrigger from '@/components/ui/tabs/TabsTrigger.vue'
import TabsContent from '@/components/ui/tabs/TabsContent.vue'

type TimeType = 'today' | 'week' | 'month' | 'year' | 'custom'

const timeType = ref<TimeType>('month')
const customDateRange = ref<[Date, Date] | null>(null)
const exportLoading = ref(false)

const timeButtons = [
  { label: '今日', value: 'today' },
  { label: '本周', value: 'week' },
  { label: '本月', value: 'month' },
  { label: '本年', value: 'year' },
  { label: '自定义', value: 'custom' }
]

const query = computed<RevenueQuery>(() => {
  if (timeType.value === 'custom' && customDateRange.value) {
    return {
      type: 'custom',
      startDate: dayjs(customDateRange.value[0]).format('YYYY-MM-DD'),
      endDate: dayjs(customDateRange.value[1]).format('YYYY-MM-DD')
    }
  }
  return { type: timeType.value }
})

const { data: statsData, loading, error, execute: fetchStats } = useAsync<RevenueStats>(
  () => getMerchantRevenueStats(query.value)
)

watch(error, (newError) => {
  if (newError) {
    toast.error('获取营业额统计数据失败')
  }
})

const handleTimeTypeChange = (val: TimeType) => {
  timeType.value = val
  if (val !== 'custom') {
    fetchStats()
  }
}

const handleCustomDateChange = () => {
  if (timeType.value === 'custom' && customDateRange.value) {
    fetchStats()
  }
}

const trendItems = computed(() => {
  if (!statsData.value?.orderList) return []
  return statsData.value.orderList.slice(-7).map((item: RevenueOrderItem) => ({
    label: dayjs(item.date).format('MM-DD'),
    serviceValue: item.serviceAmount,
    productValue: item.productAmount,
    totalValue: item.totalAmount
  }))
})

const maxTrendValue = computed(() => {
  if (!trendItems.value.length) return 1
  return Math.max(...trendItems.value.map(item => item.totalValue), 1)
})

const compositionData = computed(() => {
  if (!statsData.value) return []
  const data = []
  if (statsData.value.serviceRevenue > 0) {
    data.push({
      name: '服务收入',
      value: statsData.value.serviceRevenue,
      color: '#3b82f6'
    })
  }
  if (statsData.value.productRevenue > 0) {
    data.push({
      name: '商品收入',
      value: statsData.value.productRevenue,
      color: '#22c55e'
    })
  }
  return data
})

const compositionPercentages = computed(() => {
  if (!statsData.value || statsData.value.totalRevenue === 0) return { service: 0, product: 0 }
  return {
    service: Math.round((statsData.value.serviceRevenue / statsData.value.totalRevenue) * 100),
    product: Math.round((statsData.value.productRevenue / statsData.value.totalRevenue) * 100)
  }
})

const growthRateDisplay = computed(() => {
  if (!statsData.value) return { value: 0, isPositive: true }
  const rate = statsData.value.growthRate || 0
  return {
    value: Math.abs(rate),
    isPositive: rate >= 0
  }
})

const handleExport = async () => {
  if (!statsData.value?.orderList?.length) {
    toast.warning('没有可导出的数据')
    return
  }
  exportLoading.value = true
  try {
    const blob = await exportRevenueStats(query.value)
    const url = window.URL.createObjectURL(new Blob([blob]))
    const link = document.createElement('a')
    link.href = url
    link.download = `营收统计_${dayjs().format('YYYY-MM-DD')}.xlsx`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    window.URL.revokeObjectURL(url)
    toast.success('导出成功')
  } catch (error) {
    toast.error('导出失败，请稍后重试')
  } finally {
    exportLoading.value = false
  }
}

onMounted(() => {
  fetchStats()
})
</script>

<template>
  <div class="stats-revenue p-6 space-y-6">
    <Card>
      <CardHeader class="flex flex-row items-center justify-between space-y-0 pb-6">
        <CardTitle class="text-2xl font-bold">营业额统计</CardTitle>
        <Button variant="outline" :disabled="!statsData?.orderList?.length" @click="handleExport">
          <Download class="mr-2 h-4 w-4" />
          {{ exportLoading ? '导出中...' : '导出 Excel' }}
        </Button>
      </CardHeader>
    </Card>

    <Card>
      <CardContent class="p-4">
        <div class="flex flex-wrap items-center gap-3">
          <Button
            v-for="btn in timeButtons"
            :key="btn.value"
            :variant="timeType === btn.value ? 'default' : 'outline'"
            size="sm"
            @click="handleTimeTypeChange(btn.value as TimeType)"
          >
            {{ btn.label }}
          </Button>
          <div v-if="timeType === 'custom'" class="flex items-center gap-2">
            <input
              type="date"
              v-model="customDateRange"
              class="flex h-9 rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              @change="handleCustomDateChange"
            />
            <span class="text-sm text-muted-foreground">至</span>
            <input
              type="date"
              v-model="customDateRange"
              class="flex h-9 rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              @change="handleCustomDateChange"
            />
          </div>
        </div>
      </CardContent>
    </Card>

    <div v-if="loading" class="flex items-center justify-center py-12">
      <svg class="h-8 w-8 animate-spin text-primary" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
        <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
        <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
      </svg>
      <span class="ml-3 text-muted-foreground">加载中...</span>
    </div>

    <div v-else class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <Card>
        <CardHeader class="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle class="text-sm font-medium">本月总收入</CardTitle>
          <DollarSign class="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div class="text-2xl font-bold">¥{{ (statsData?.totalRevenue || 0).toFixed(2) }}</div>
          <div v-if="statsData?.lastPeriodRevenue" class="flex items-center gap-1 mt-1">
            <ArrowUpRight v-if="growthRateDisplay.isPositive" class="h-4 w-4 text-green-600" />
            <ArrowDownRight v-else class="h-4 w-4 text-red-600" />
            <span :class="growthRateDisplay.isPositive ? 'text-green-600' : 'text-red-600'" class="text-xs font-medium">
              {{ growthRateDisplay.isPositive ? '+' : '-' }}{{ growthRateDisplay.value }}%
            </span>
            <span class="text-xs text-muted-foreground">较上期</span>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader class="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle class="text-sm font-medium">本月订单数</CardTitle>
          <ShoppingCart class="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div class="text-2xl font-bold">{{ statsData?.orderCount || 0 }}</div>
          <div class="flex gap-2 mt-1 text-xs text-muted-foreground">
            <span>服务订单 {{ statsData?.serviceOrderCount || 0 }}</span>
            <span>商品订单 {{ statsData?.productOrderCount || 0 }}</span>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader class="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle class="text-sm font-medium">平均客单价</CardTitle>
          <TrendingUp class="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div class="text-2xl font-bold">¥{{ (statsData?.avgOrderValue || 0).toFixed(2) }}</div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader class="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle class="text-sm font-medium">环比增长率</CardTitle>
          <TrendingUp class="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div :class="growthRateDisplay.isPositive ? 'text-green-600' : 'text-red-600'" class="text-2xl font-bold">
            {{ growthRateDisplay.isPositive ? '+' : '-' }}{{ growthRateDisplay.value }}%
          </div>
        </CardContent>
      </Card>
    </div>

    <div class="grid gap-4 lg:grid-cols-3">
      <Card class="lg:col-span-2">
        <CardHeader>
          <CardTitle class="flex items-center gap-2">
            <TrendingUp class="h-5 w-5" />
            营收趋势
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div v-if="trendItems.length > 0" class="space-y-4">
            <div class="flex gap-4 justify-center mb-6">
              <div class="flex items-center gap-2">
                <div class="w-3 h-3 rounded-sm bg-blue-500"></div>
                <span class="text-sm text-muted-foreground">服务收入</span>
              </div>
              <div class="flex items-center gap-2">
                <div class="w-3 h-3 rounded-sm bg-green-500"></div>
                <span class="text-sm text-muted-foreground">商品收入</span>
              </div>
            </div>
            <div class="flex items-end justify-around h-[160px] gap-2">
              <div v-for="item in trendItems" :key="item.label" class="flex flex-col items-center flex-1">
                <div class="flex gap-1 items-end">
                  <div
                    class="w-4 bg-blue-500 rounded-t transition-all"
                    :style="{ height: `${(item.serviceValue / maxTrendValue) * 120}px`, minHeight: '4px' }"
                  ></div>
                  <div
                    class="w-4 bg-green-500 rounded-t transition-all"
                    :style="{ height: `${(item.productValue / maxTrendValue) * 120}px`, minHeight: '4px' }"
                  ></div>
                </div>
                <div class="text-xs text-muted-foreground mt-2">{{ item.label }}</div>
                <div class="text-xs font-medium mt-1">¥{{ item.totalValue.toFixed(0) }}</div>
              </div>
            </div>
          </div>
          <div v-else class="flex flex-col items-center justify-center py-12 text-muted-foreground">
            <Package class="h-12 w-12 mb-3" />
            <p>暂无趋势数据</p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle class="flex items-center gap-2">
            <DollarSign class="h-5 w-5" />
            营收构成
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div v-if="compositionData.length > 0" class="space-y-4">
            <div class="flex items-center gap-6">
              <div class="relative w-32 h-32">
                <div
                  class="w-full h-full rounded-full"
                  :style="{
                    background: `conic-gradient(#3b82f6 0deg ${compositionPercentages.service * 3.6}deg, #22c55e ${compositionPercentages.service * 3.6}deg 360deg)`
                  }"
                ></div>
                <div class="absolute inset-0 flex items-center justify-center">
                  <div class="w-20 h-20 bg-background rounded-full"></div>
                </div>
              </div>
              <div class="flex-1 space-y-3">
                <div v-for="item in compositionData" :key="item.name" class="flex items-center gap-3">
                  <div class="w-3 h-3 rounded-sm" :style="{ backgroundColor: item.color }"></div>
                  <span class="text-sm text-muted-foreground flex-1">{{ item.name }}</span>
                  <span class="text-sm font-bold">{{ compositionPercentages[item.name === '服务收入' ? 'service' : 'product'] }}%</span>
                </div>
              </div>
            </div>
            <div class="space-y-3 pt-4 border-t">
              <div class="flex items-center gap-3">
                <span class="text-sm text-muted-foreground w-20">服务收入</span>
                <div class="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                  <div class="h-full bg-blue-500 rounded-full" :style="{ width: `${compositionPercentages.service}%` }"></div>
                </div>
                <span class="text-sm font-bold w-24 text-right">¥{{ (statsData?.serviceRevenue || 0).toFixed(2) }}</span>
              </div>
              <div class="flex items-center gap-3">
                <span class="text-sm text-muted-foreground w-20">商品收入</span>
                <div class="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                  <div class="h-full bg-green-500 rounded-full" :style="{ width: `${compositionPercentages.product}%` }"></div>
                </div>
                <span class="text-sm font-bold w-24 text-right">¥{{ (statsData?.productRevenue || 0).toFixed(2) }}</span>
              </div>
            </div>
          </div>
          <div v-else class="flex flex-col items-center justify-center py-12 text-muted-foreground">
            <Package class="h-12 w-12 mb-3" />
            <p>暂无营收构成数据</p>
          </div>
        </CardContent>
      </Card>
    </div>

    <Card>
      <CardHeader>
        <CardTitle class="flex items-center gap-2">
          <ShoppingCart class="h-5 w-5" />
          营收统计明细
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div v-if="statsData?.orderList?.length" class="relative overflow-x-auto">
          <table class="w-full text-sm">
            <thead class="bg-muted">
              <tr>
                <th class="px-4 py-3 text-left font-medium">日期</th>
                <th class="px-4 py-3 text-left font-medium">服务收入</th>
                <th class="px-4 py-3 text-left font-medium">商品收入</th>
                <th class="px-4 py-3 text-right font-medium">总收入</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in statsData.orderList" :key="row.date" class="border-t hover:bg-muted/50">
                <td class="px-4 py-3">{{ dayjs(row.date).format('YYYY-MM-DD') }}</td>
                <td class="px-4 py-3">
                  <span class="text-blue-600 font-medium">¥{{ (row as RevenueOrderItem).serviceAmount.toFixed(2) }}</span>
                </td>
                <td class="px-4 py-3">
                  <span class="text-green-600 font-medium">¥{{ (row as RevenueOrderItem).productAmount.toFixed(2) }}</span>
                </td>
                <td class="px-4 py-3 text-right font-bold">
                  <span>¥{{ (row as RevenueOrderItem).totalAmount.toFixed(2) }}</span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <div v-else class="flex flex-col items-center justify-center py-12 text-muted-foreground">
          <Package class="h-12 w-12 mb-3" />
          <p>暂无营收明细数据</p>
        </div>
      </CardContent>
    </Card>

    <div class="grid gap-4 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle class="flex items-center gap-2">
            <Star class="h-5 w-5" />
            Top 服务排行
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div v-if="statsData?.topServices?.length" class="relative overflow-x-auto">
            <table class="w-full text-sm">
              <thead class="bg-muted">
                <tr>
                  <th class="px-4 py-3 text-left font-medium">排名</th>
                  <th class="px-4 py-3 text-left font-medium">服务名称</th>
                  <th class="px-4 py-3 text-left font-medium">订单数</th>
                  <th class="px-4 py-3 text-right font-medium">收入</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(row, index) in statsData.topServices" :key="row.name" class="border-t hover:bg-muted/50">
                  <td class="px-4 py-3">
                    <Badge :variant="index < 3 ? 'destructive' : 'secondary'" class="text-xs px-2 py-1">
                      {{ index + 1 }}
                    </Badge>
                  </td>
                  <td class="px-4 py-3">{{ row.name }}</td>
                  <td class="px-4 py-3">{{ row.orderCount }}</td>
                  <td class="px-4 py-3 text-right font-bold">¥{{ (row as TopServiceItem).revenue.toFixed(2) }}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <div v-else class="flex flex-col items-center justify-center py-12 text-muted-foreground">
            <Package class="h-12 w-12 mb-3" />
            <p>暂无服务数据</p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle class="flex items-center gap-2">
            <Trophy class="h-5 w-5" />
            Top 商品排行
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div v-if="statsData?.topProducts?.length" class="relative overflow-x-auto">
            <table class="w-full text-sm">
              <thead class="bg-muted">
                <tr>
                  <th class="px-4 py-3 text-left font-medium">排名</th>
                  <th class="px-4 py-3 text-left font-medium">商品名称</th>
                  <th class="px-4 py-3 text-left font-medium">订单数</th>
                  <th class="px-4 py-3 text-right font-medium">收入</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(row, index) in statsData.topProducts" :key="row.name" class="border-t hover:bg-muted/50">
                  <td class="px-4 py-3">
                    <Badge :variant="index < 3 ? 'destructive' : 'secondary'" class="text-xs px-2 py-1">
                      {{ index + 1 }}
                    </Badge>
                  </td>
                  <td class="px-4 py-3">{{ row.name }}</td>
                  <td class="px-4 py-3">{{ row.orderCount }}</td>
                  <td class="px-4 py-3 text-right font-bold">¥{{ (row as TopProductItem).revenue.toFixed(2) }}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <div v-else class="flex flex-col items-center justify-center py-12 text-muted-foreground">
            <Package class="h-12 w-12 mb-3" />
            <p>暂无商品数据</p>
          </div>
        </CardContent>
      </Card>
    </div>
  </div>
</template>


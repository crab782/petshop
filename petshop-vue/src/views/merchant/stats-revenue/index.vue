<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { Download, TrendingUp, Banknote, ShoppingCart, Package, ArrowUp, ArrowDown, Trophy, Star } from 'lucide-vue-next'
import { getMerchantRevenueStats, exportRevenueStats, type RevenueStats, type RevenueQuery, type RevenueOrderItem, type TopServiceItem, type TopProductItem } from '@/api/merchant'
import { useAsync } from '@/composables'
import dayjs from 'dayjs'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { toast } from 'sonner'

type TimeType = 'today' | 'week' | 'month' | 'year' | 'custom'

const timeType = ref<TimeType>('month')
const customDateRange = ref<{ start: string; end: string } | null>(null)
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
      startDate: customDateRange.value.start,
      endDate: customDateRange.value.end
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
      color: '#409eff'
    })
  }
  if (statsData.value.productRevenue > 0) {
    data.push({
      name: '商品收入',
      value: statsData.value.productRevenue,
      color: '#67c23a'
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
  <div class="stats-revenue p-0">
    <Card class="title-card mb-4">
      <CardHeader>
        <div class="flex justify-between items-center">
          <span class="text-xl font-semibold">营业额统计</span>
          <Button variant="default" class="bg-green-500 hover:bg-green-600 text-white" :disabled="exportLoading" @click="handleExport">
            <Download class="w-4 h-4 mr-2" />
            {{ exportLoading ? '导出中...' : '导出Excel' }}
          </Button>
        </div>
      </CardHeader>
    </Card>

    <Card class="filter-card mb-4">
      <CardContent class="p-4">
        <div class="flex items-center gap-4 flex-wrap">
          <div class="flex">
            <button
              v-for="btn in timeButtons"
              :key="btn.value"
              :class="[
                'px-4 py-2 text-sm border transition-colors',
                timeType === btn.value 
                  ? 'bg-blue-500 text-white border-blue-500' 
                  : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
              ]"
              @click="handleTimeTypeChange(btn.value as TimeType)"
            >
              {{ btn.label }}
            </button>
          </div>
          <div v-if="timeType === 'custom'" class="flex gap-2">
            <input
              type="date"
              v-model="customDateRange.start"
              class="px-3 py-2 border rounded-md text-sm"
              @change="handleCustomDateChange"
            />
            <span class="text-sm text-gray-500">至</span>
            <input
              type="date"
              v-model="customDateRange.end"
              class="px-3 py-2 border rounded-md text-sm"
              @change="handleCustomDateChange"
            />
          </div>
        </div>
      </CardContent>
    </Card>

    <div v-if="loading" class="flex justify-center items-center py-8">
      <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
    </div>
    
    <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
      <Card class="stat-card">
        <CardContent class="p-4 flex items-start gap-4">
          <div class="stat-icon-wrapper revenue-icon">
            <Banknote class="stat-icon" />
          </div>
          <div class="flex-1">
            <div class="stat-label">本月总收入</div>
            <div class="stat-value">¥{{ (statsData?.totalRevenue || 0).toFixed(2) }}</div>
            <div class="stat-compare flex items-center gap-1.5 mt-1.5 text-xs" v-if="statsData?.lastPeriodRevenue">
              <span :class="growthRateDisplay.isPositive ? 'text-green-500' : 'text-red-500'" class="flex items-center gap-0.5">
                <ArrowUp v-if="growthRateDisplay.isPositive" class="w-3 h-3" />
                <ArrowDown v-else class="w-3 h-3" />
                {{ growthRateDisplay.value }}%
              </span>
              <span class="text-gray-500">较上期</span>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card class="stat-card">
        <CardContent class="p-4 flex items-start gap-4">
          <div class="stat-icon-wrapper order-icon">
            <ShoppingCart class="stat-icon" />
          </div>
          <div class="flex-1">
            <div class="stat-label">本月订单数</div>
            <div class="stat-value">{{ statsData?.orderCount || 0 }}</div>
            <div class="flex gap-3 mt-1.5 text-xs text-gray-600">
              <span>服务订单 {{ statsData?.serviceOrderCount || 0 }}</span>
              <span>商品订单 {{ statsData?.productOrderCount || 0 }}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card class="stat-card">
        <CardContent class="p-4 flex items-start gap-4">
          <div class="stat-icon-wrapper avg-icon">
            <TrendCharts class="stat-icon" />
          </div>
          <div class="flex-1">
            <div class="stat-label">平均客单价</div>
            <div class="stat-value">¥{{ (statsData?.avgOrderValue || 0).toFixed(2) }}</div>
          </div>
        </CardContent>
      </Card>

      <Card class="stat-card">
        <CardContent class="p-4 flex items-start gap-4">
          <div class="stat-icon-wrapper growth-icon">
            <Trophy class="stat-icon" />
          </div>
          <div class="flex-1">
            <div class="stat-label">环比增长率</div>
            <div class="stat-value" :class="growthRateDisplay.isPositive ? 'positive' : 'negative'">
              {{ growthRateDisplay.isPositive ? '+' : '-' }}{{ growthRateDisplay.value }}%
            </div>
          </div>
        </CardContent>
      </Card>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-5 gap-4 mb-4">
      <Card class="chart-card lg:col-span-3">
        <CardHeader>
          <div class="flex items-center gap-2 text-base font-semibold">
            <TrendCharts class="w-5 h-5 text-blue-500" />
            营收趋势
          </div>
        </CardHeader>
        <CardContent class="p-4">
          <div class="min-h-[200px]">
            <div v-if="trendItems.length > 0" class="pt-2.5">
              <div class="flex gap-5 mb-4 justify-center">
                <span class="flex items-center gap-1.5 text-sm text-gray-600 before:content-[''] before:w-3 before:h-3 before:rounded-sm before:bg-gradient-to-b before:from-blue-500 before:to-blue-400">服务收入</span>
                <span class="flex items-center gap-1.5 text-sm text-gray-600 before:content-[''] before:w-3 before:h-3 before:rounded-sm before:bg-gradient-to-b before:from-green-500 before:to-green-400">商品收入</span>
              </div>
              <div class="flex items-end justify-around h-40 pt-5">
                <div v-for="item in trendItems" :key="item.label" class="flex flex-col items-center flex-1 max-w-[80px]">
                  <div class="flex gap-1 items-end">
                    <div
                      class="w-5 rounded-t transition-all duration-300 min-h-1 bg-gradient-to-t from-blue-500 to-blue-400"
                      :style="{ height: `${(item.serviceValue / maxTrendValue) * 120}px` }"
                    />
                    <div
                      class="w-5 rounded-t transition-all duration-300 min-h-1 bg-gradient-to-t from-green-500 to-green-400"
                      :style="{ height: `${(item.productValue / maxTrendValue) * 120}px` }"
                    />
                  </div>
                  <div class="mt-2 text-xs text-gray-500">{{ item.label }}</div>
                  <div class="text-[11px] text-gray-600 mt-1 text-center">¥{{ item.totalValue.toFixed(0) }}</div>
                </div>
              </div>
            </div>
            <div v-else class="flex justify-center items-center h-40 text-gray-500">暂无趋势数据</div>
          </div>
        </CardContent>
      </Card>

      <Card class="chart-card lg:col-span-2">
        <CardHeader>
          <div class="flex items-center gap-2 text-base font-semibold">
            <Banknote class="w-5 h-5 text-blue-500" />
            营收构成
          </div>
        </CardHeader>
        <CardContent class="p-4">
          <div class="min-h-[240px]" v-if="compositionData.length > 0">
            <div class="flex items-center gap-6 mb-5">
              <div class="relative w-[120px] h-[120px] rounded-full"
                :style="{
                  background: `conic-gradient(#409eff 0deg, #409eff ${compositionPercentages.service * 3.6}deg, #67c23a ${compositionPercentages.service * 3.6}deg, #67c23a 360deg)`
                }"
              >
                <div class="absolute inset-0 flex items-center justify-center">
                  <div class="w-20 h-20 bg-white rounded-full"></div>
                </div>
              </div>
              <div class="flex-1">
                <div v-for="item in compositionData" :key="item.name" class="flex items-center gap-2.5 py-2">
                  <span class="w-3 h-3 rounded-sm" :style="{ backgroundColor: item.color }"></span>
                  <span class="flex-1 text-sm text-gray-600">{{ item.name }}</span>
                  <span class="text-sm font-semibold">
                    {{ compositionPercentages[item.name === '服务收入' ? 'service' : 'product'] }}%
                  </span>
                </div>
              </div>
            </div>
            <div class="flex flex-col gap-3">
              <div class="flex items-center gap-3">
                <span class="w-[70px] text-sm text-gray-600">服务收入</span>
                <div class="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                  <div class="h-full bg-blue-500 rounded-full transition-all" :style="{ width: `${compositionPercentages.service}%` }"></div>
                </div>
                <span class="w-[100px] text-right text-sm font-semibold">¥{{ (statsData?.serviceRevenue || 0).toFixed(2) }}</span>
              </div>
              <div class="flex items-center gap-3">
                <span class="w-[70px] text-sm text-gray-600">商品收入</span>
                <div class="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                  <div class="h-full bg-green-500 rounded-full transition-all" :style="{ width: `${compositionPercentages.product}%` }"></div>
                </div>
                <span class="w-[100px] text-right text-sm font-semibold">¥{{ (statsData?.productRevenue || 0).toFixed(2) }}</span>
              </div>
            </div>
          </div>
          <div v-else class="flex justify-center items-center h-60 text-gray-500">暂无营收构成数据</div>
        </CardContent>
      </Card>
    </div>

    <Card class="table-card mb-4">
      <CardHeader>
        <div class="flex items-center gap-2 text-base font-semibold">
          <ShoppingCart class="w-5 h-5 text-blue-500" />
          营收统计明细
        </div>
      </CardHeader>
      <CardContent class="p-0">
        <div class="overflow-x-auto">
          <table class="w-full">
            <thead class="bg-gray-50">
              <tr>
                <th class="px-4 py-3 text-left text-sm font-medium text-gray-600">日期</th>
                <th class="px-4 py-3 text-left text-sm font-medium text-gray-600">服务订单数</th>
                <th class="px-4 py-3 text-left text-sm font-medium text-gray-600">服务收入</th>
                <th class="px-4 py-3 text-left text-sm font-medium text-gray-600">商品订单数</th>
                <th class="px-4 py-3 text-left text-sm font-medium text-gray-600">商品收入</th>
                <th class="px-4 py-3 text-left text-sm font-medium text-gray-600">总收入</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(row, index) in (statsData?.orderList || [])" :key="index" class="border-b hover:bg-gray-50">
                <td class="px-4 py-3 text-sm">{{ dayjs(row.date).format('YYYY-MM-DD') }}</td>
                <td class="px-4 py-3 text-sm">{{ (row as RevenueOrderItem).serviceAmount > 0 ? '是' : '-' }}</td>
                <td class="px-4 py-3 text-sm font-semibold text-blue-500">
                  ¥{{ (row as RevenueOrderItem).serviceAmount.toFixed(2) }}
                </td>
                <td class="px-4 py-3 text-sm">{{ (row as RevenueOrderItem).productAmount > 0 ? '是' : '-' }}</td>
                <td class="px-4 py-3 text-sm font-semibold text-green-500">
                  ¥{{ (row as RevenueOrderItem).productAmount.toFixed(2) }}
                </td>
                <td class="px-4 py-3 text-sm font-semibold">
                  ¥{{ (row as RevenueOrderItem).totalAmount.toFixed(2) }}
                </td>
              </tr>
              <tr v-if="!statsData?.orderList?.length">
                <td colspan="6" class="px-4 py-8 text-center text-gray-500">暂无数据</td>
              </tr>
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>

    <div class="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
      <Card class="rank-card min-h-[280px]">
        <CardHeader>
          <div class="flex items-center gap-2 text-base font-semibold">
            <Star class="w-5 h-5 text-blue-500" />
            Top服务排行
          </div>
        </CardHeader>
        <CardContent class="pb-2.5">
          <div class="overflow-x-auto">
            <table class="w-full">
              <thead class="bg-gray-50">
                <tr>
                  <th class="px-4 py-3 text-left text-sm font-medium text-gray-600 w-20">排名</th>
                  <th class="px-4 py-3 text-left text-sm font-medium text-gray-600">服务名称</th>
                  <th class="px-4 py-3 text-left text-sm font-medium text-gray-600 w-24">订单数</th>
                  <th class="px-4 py-3 text-left text-sm font-medium text-gray-600 w-28">收入</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(row, index) in (statsData?.topServices || [])" :key="index" class="border-b hover:bg-gray-50">
                  <td class="px-4 py-3">
                    <Badge :variant="index < 3 ? 'destructive' : 'secondary'" class="text-xs">
                      {{ index + 1 }}
                    </Badge>
                  </td>
                  <td class="px-4 py-3 text-sm">{{ row.name }}</td>
                  <td class="px-4 py-3 text-sm">{{ row.orderCount }}</td>
                  <td class="px-4 py-3 text-sm font-semibold">¥{{ (row as TopServiceItem).revenue.toFixed(2) }}</td>
                </tr>
                <tr v-if="!statsData?.topServices?.length">
                  <td colspan="4" class="px-4 py-8 text-center text-gray-500">暂无服务数据</td>
                </tr>
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <Card class="rank-card min-h-[280px]">
        <CardHeader>
          <div class="flex items-center gap-2 text-base font-semibold">
            <Package class="w-5 h-5 text-blue-500" />
            Top商品排行
          </div>
        </CardHeader>
        <CardContent class="pb-2.5">
          <div class="overflow-x-auto">
            <table class="w-full">
              <thead class="bg-gray-50">
                <tr>
                  <th class="px-4 py-3 text-left text-sm font-medium text-gray-600 w-20">排名</th>
                  <th class="px-4 py-3 text-left text-sm font-medium text-gray-600">商品名称</th>
                  <th class="px-4 py-3 text-left text-sm font-medium text-gray-600 w-24">订单数</th>
                  <th class="px-4 py-3 text-left text-sm font-medium text-gray-600 w-28">收入</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(row, index) in (statsData?.topProducts || [])" :key="index" class="border-b hover:bg-gray-50">
                  <td class="px-4 py-3">
                    <Badge :variant="index < 3 ? 'destructive' : 'secondary'" class="text-xs">
                      {{ index + 1 }}
                    </Badge>
                  </td>
                  <td class="px-4 py-3 text-sm">{{ row.name }}</td>
                  <td class="px-4 py-3 text-sm">{{ row.orderCount }}</td>
                  <td class="px-4 py-3 text-sm font-semibold">¥{{ (row as TopProductItem).revenue.toFixed(2) }}</td>
                </tr>
                <tr v-if="!statsData?.topProducts?.length">
                  <td colspan="4" class="px-4 py-8 text-center text-gray-500">暂无商品数据</td>
                </tr>
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  </div>
</template>

<style scoped>
.stat-icon-wrapper {
  width: 56px;
  height: 56px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.stat-icon {
  font-size: 28px;
  color: #fff;
  width: 28px;
  height: 28px;
}

.revenue-icon {
  background: linear-gradient(135deg, #409eff 0%, #66b1ff 100%);
}

.order-icon {
  background: linear-gradient(135deg, #67c23a 0%, #85ce61 100%);
}

.avg-icon {
  background: linear-gradient(135deg, #e6a23c 0%, #ebb563 100%);
}

.growth-icon {
  background: linear-gradient(135deg, #f56c6c 0%, #f78989 100%);
}

.stat-label {
  font-size: 13px;
  color: #909399;
  margin-bottom: 8px;
}

.stat-value {
  font-size: 24px;
  font-weight: 600;
  color: #303133;
  line-height: 1.2;
}

.stat-value.positive {
  color: #67c23a;
}

.stat-value.negative {
  color: #f56c6c;
}
</style>

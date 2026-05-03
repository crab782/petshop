<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { Download, TrendCharts, PieChart, Money, ShoppingCart, Calendar, ArrowUp, ArrowDown } from 'lucide-vue-next'
import { getRevenueAnalysis, exportAnalysisReport } from '@/api/pms/pmsAnalysis'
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

const query = computed(() => {
  if (timeType.value === 'custom' && customDateRange.value) {
    return {
      startDate: customDateRange.value.start,
      endDate: customDateRange.value.end
    }
  }
  
  let startDate
  const endDate = dayjs()
  
  switch (timeType.value) {
    case 'today':
      startDate = endDate
      break
    case 'week':
      startDate = endDate.subtract(7, 'day')
      break
    case 'year':
      startDate = endDate.subtract(1, 'year')
      break
    default:
      startDate = endDate.subtract(30, 'day')
  }
  
  return {
    startDate: startDate.format('YYYY-MM-DD'),
    endDate: endDate.format('YYYY-MM-DD')
  }
})

const { 
  data: revenueData, 
  loading, 
  error, 
  execute: fetchRevenue 
} = useAsync(() => getRevenueAnalysis(query.value))

watch(error, (newError) => {
  if (newError) {
    toast.error('获取营收分析失败')
  }
})

const handleTimeTypeChange = (val: TimeType) => {
  timeType.value = val
  if (val !== 'custom') {
    fetchRevenue()
  }
}

const handleCustomDateChange = () => {
  if (timeType.value === 'custom' && customDateRange.value) {
    fetchRevenue()
  }
}

const handleExport = async () => {
  if (!revenueData.value) {
    toast.warning('没有可导出的数据')
    return
  }
  exportLoading.value = true
  try {
    const blob = await exportAnalysisReport({
      startDate: query.value.startDate,
      endDate: query.value.endDate,
      exportType: 'revenue',
      includeServiceBreakdown: true,
      includeTechnicianBreakdown: true,
      includeTrendAnalysis: true
    })
    const url = window.URL.createObjectURL(new Blob([blob]))
    const link = document.createElement('a')
    link.href = url
    link.download = `营收分析_${dayjs().format('YYYY-MM-DD')}.txt`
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

const revenueTrendData = computed(() => {
  if (!revenueData.value?.dailyRevenue) return []
  const items = Object.entries(revenueData.value.dailyRevenue).slice(-7)
  return items.map(([date, amount]) => ({
    date,
    amount: Number(amount),
    label: dayjs(date).format('MM-DD')
  }))
})

const maxRevenueValue = computed(() => {
  if (!revenueTrendData.value.length) return 1
  return Math.max(...revenueTrendData.value.map(item => item.amount), 1)
})

const growthRate = computed(() => {
  if (!revenueData.value || !revenueData.value.dailyRevenue) return { value: 0, isPositive: true }
  const values = Object.values(revenueData.value.dailyRevenue)
  if (values.length < 2) return { value: 0, isPositive: true }
  
  const last = Number(values[values.length - 1])
  const prev = Number(values[values.length - 2])
  
  if (prev === 0) return { value: 0, isPositive: true }
  
  const rate = ((last - prev) / prev) * 100
  return {
    value: Math.abs(rate).toFixed(1),
    isPositive: rate >= 0
  }
})

const compositionData = computed(() => {
  if (!revenueData.value?.serviceBreakdown) return []
  return revenueData.value.serviceBreakdown.slice(0, 6)
})

const compositionTotal = computed(() => {
  return compositionData.value.reduce((sum, item) => sum + Number(item.revenue), 0)
})

onMounted(() => {
  fetchRevenue()
})
</script>

<template>
  <div class="revenue-analysis p-0">
    <Card class="title-card mb-4">
      <CardHeader>
        <div class="flex justify-between items-center">
          <div class="flex items-center gap-3">
            <Money class="w-6 h-6 text-green-500" />
            <span class="text-xl font-semibold">营收分析</span>
          </div>
          <Button variant="default" class="bg-green-500 hover:bg-green-600 text-white" :disabled="exportLoading" @click="handleExport">
            <Download class="w-4 h-4 mr-2" />
            {{ exportLoading ? '导出中...' : '导出 Excel' }}
          </Button>
        </div>
      </CardHeader>
    </Card>

    <Card class="filter-card mb-4">
      <CardContent class="p-4">
        <div class="flex items-center gap-6 flex-wrap">
          <div class="flex items-center gap-2">
            <span class="text-sm text-gray-600 font-medium">时间筛选：</span>
            <div class="flex">
              <button
                v-for="btn in timeButtons"
                :key="btn.value"
                :class="[
                  'px-3 py-1.5 text-xs border transition-colors',
                  timeType === btn.value 
                    ? 'bg-green-500 text-white border-green-500' 
                    : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                ]"
                @click="handleTimeTypeChange(btn.value as TimeType)"
              >
                {{ btn.label }}
              </button>
            </div>
            <div v-if="timeType === 'custom'" class="flex gap-2 ml-2">
              <input
                type="date"
                v-model="customDateRange.start"
                class="px-2 py-1.5 border rounded text-xs"
                @change="handleCustomDateChange"
              />
              <span class="text-xs text-gray-500">至</span>
              <input
                type="date"
                v-model="customDateRange.end"
                class="px-2 py-1.5 border rounded text-xs"
                @change="handleCustomDateChange"
              />
            </div>
          </div>
        </div>
      </CardContent>
    </Card>

    <div v-if="loading" class="flex justify-center items-center py-8">
      <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-green-500"></div>
    </div>

    <div v-else class="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
      <Card class="stat-card">
        <CardContent class="p-5 flex items-center gap-4">
          <div class="w-[64px] h-[64px] rounded-xl bg-gradient-to-br from-green-500 to-green-400 flex items-center justify-center flex-shrink-0">
            <Money class="w-8 h-8 text-white" />
          </div>
          <div class="flex-1">
            <div class="text-sm text-gray-500 mb-2">总收入</div>
            <div class="text-2xl font-semibold">¥{{ (revenueData?.totalRevenue || 0).toFixed(2) }}</div>
            <div class="text-xs text-gray-600 mt-2">服务收入 ¥{{ (revenueData?.serviceRevenue || 0).toFixed(2) }}</div>
          </div>
        </CardContent>
      </Card>

      <Card class="stat-card">
        <CardContent class="p-5 flex items-center gap-4">
          <div class="w-[64px] h-[64px] rounded-xl bg-gradient-to-br from-blue-500 to-blue-400 flex items-center justify-center flex-shrink-0">
            <ShoppingCart class="w-8 h-8 text-white" />
          </div>
          <div class="flex-1">
            <div class="text-sm text-gray-500 mb-2">订单数</div>
            <div class="text-2xl font-semibold">{{ revenueData?.totalOrders || 0 }}</div>
          </div>
        </CardContent>
      </Card>

      <Card class="stat-card">
        <CardContent class="p-5 flex items-center gap-4">
          <div class="w-[64px] h-[64px] rounded-xl bg-gradient-to-br from-yellow-500 to-yellow-400 flex items-center justify-center flex-shrink-0">
            <TrendCharts class="w-8 h-8 text-white" />
          </div>
          <div class="flex-1">
            <div class="text-sm text-gray-500 mb-2">平均客单价</div>
            <div class="text-2xl font-semibold">¥{{ (revenueData?.averageOrderValue || 0).toFixed(2) }}</div>
          </div>
        </CardContent>
      </Card>

      <Card class="stat-card">
        <CardContent class="p-5 flex items-center gap-4">
          <div class="w-[64px] h-[64px] rounded-xl flex items-center justify-center flex-shrink-0"
            :class="growthRate.isPositive ? 'bg-gradient-to-br from-red-500 to-red-400' : 'bg-gradient-to-br from-red-600 to-red-500'">
            <ArrowUp v-if="growthRate.isPositive" class="w-8 h-8 text-white" />
            <ArrowDown v-else class="w-8 h-8 text-white" />
          </div>
          <div class="flex-1">
            <div class="text-sm text-gray-500 mb-2">日环比</div>
            <div class="text-2xl font-semibold" :class="growthRate.isPositive ? 'text-green-500' : 'text-red-500'">
              {{ growthRate.isPositive ? '+' : '-' }}{{ growthRate.value }}%
            </div>
          </div>
        </CardContent>
      </Card>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-5 gap-4 mb-4">
      <Card class="chart-card lg:col-span-3">
        <CardHeader>
          <div class="flex items-center gap-2 text-base font-semibold">
            <TrendCharts class="w-5 h-5 text-green-500" />
            <span>营收趋势</span>
          </div>
        </CardHeader>
        <CardContent class="p-4">
          <div v-if="revenueTrendData.length > 0" class="flex items-end justify-around h-[200px] gap-4 py-5">
            <div v-for="item in revenueTrendData" :key="item.date" class="flex flex-col items-center flex-1">
              <div class="w-10 h-[150px] bg-gray-100 rounded flex items-end justify-center">
                <div
                  class="w-full bg-gradient-to-t from-green-500 to-green-400 rounded-t transition-all duration-300 min-h-1"
                  :style="{ height: `${(item.amount / maxRevenueValue) * 150}px` }"
                />
              </div>
              <div class="mt-2 text-xs text-gray-500">{{ item.label }}</div>
              <div class="text-sm font-semibold mt-1">¥{{ item.amount.toFixed(0) }}</div>
            </div>
          </div>
          <div v-else class="flex justify-center items-center h-[200px] text-gray-500">暂无营收数据</div>
        </CardContent>
      </Card>

      <Card class="chart-card lg:col-span-2">
        <CardHeader>
          <div class="flex items-center gap-2 text-base font-semibold">
            <PieChart class="w-5 h-5 text-green-500" />
            <span>收入构成</span>
          </div>
        </CardHeader>
        <CardContent class="p-4">
          <div v-if="compositionData.length" class="space-y-3">
            <div v-for="(item, index) in compositionData" :key="index" class="flex items-center gap-3">
              <span class="w-3 h-3 rounded-full" :style="{ backgroundColor: ['#409eff', '#67c23a', '#e6a23c', '#f56c6c', '#909399', '#a8a2a2'][index] }"></span>
              <span class="flex-1 text-sm">{{ item.name }}</span>
              <span class="text-sm font-semibold">¥{{ Number(item.revenue).toFixed(2) }}</span>
              <span class="text-sm text-gray-500 w-[60px] text-right">{{ item.percentage.toFixed(1) }}%</span>
            </div>
          </div>
          <div v-else class="flex justify-center items-center h-[200px] text-gray-500">暂无构成数据</div>
        </CardContent>
      </Card>
    </div>

    <Card class="table-card mb-4">
      <CardHeader>
        <div class="flex items-center gap-2 text-base font-semibold">
          <Money class="w-5 h-5 text-green-500" />
          <span>服务项目收入明细</span>
        </div>
      </CardHeader>
      <CardContent class="p-0">
        <div class="overflow-x-auto">
          <table class="w-full">
            <thead class="bg-gray-50">
              <tr>
                <th class="px-4 py-3 text-left text-sm font-medium text-gray-600 w-20">排名</th>
                <th class="px-4 py-3 text-left text-sm font-medium text-gray-600 min-w-[150px]">服务名称</th>
                <th class="px-4 py-3 text-left text-sm font-medium text-gray-600 w-[100px]">订单数</th>
                <th class="px-4 py-3 text-left text-sm font-medium text-gray-600 w-[150px]">收入</th>
                <th class="px-4 py-3 text-left text-sm font-medium text-gray-600 w-[100px]">占比</th>
                <th class="px-4 py-3 text-left text-sm font-medium text-gray-600">收入进度</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(row, index) in revenueData?.serviceBreakdown" :key="index" class="border-b hover:bg-gray-50">
                <td class="px-4 py-3">
                  <Badge :variant="index < 3 ? 'destructive' : 'secondary'" class="text-xs">
                    {{ index + 1 }}
                  </Badge>
                </td>
                <td class="px-4 py-3 text-sm">{{ row.name }}</td>
                <td class="px-4 py-3 text-sm">{{ row.orderCount }}</td>
                <td class="px-4 py-3 text-sm font-semibold text-green-500">¥{{ (Number(row.revenue) || 0).toFixed(2) }}</td>
                <td class="px-4 py-3 text-sm">{{ (row.percentage || 0).toFixed(1) }}%</td>
                <td class="px-4 py-3">
                  <div class="w-full h-3 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      class="h-full rounded-full transition-all bg-green-500"
                      :style="{ width: `${row.percentage || 0}%` }"
                    ></div>
                  </div>
                </td>
              </tr>
              <tr v-if="!revenueData?.serviceBreakdown?.length">
                <td colspan="6" class="px-4 py-8 text-center text-gray-500">暂无数据</td>
              </tr>
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>

    <Card class="update-card">
      <CardContent class="p-4">
        <div class="flex items-center gap-2 text-sm text-gray-600">
          <Calendar class="w-4 h-4 text-green-500" />
          <span>数据更新时间：{{ dayjs().format('YYYY-MM-DD HH:mm:ss') }}</span>
        </div>
      </CardContent>
    </Card>
  </div>
</template>

<style scoped>
.stat-card {
  border-radius: 12px;
}
</style>

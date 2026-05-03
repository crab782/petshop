<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { Calendar, Clock, Check, X, TrendCharts, PieChart, Star, Download, ArrowUp, ArrowDown } from 'lucide-vue-next'
import { useAsync } from '@/composables'
import { getMerchantAppointmentStats, exportAppointmentStats, type AppointmentStats } from '@/api/merchant'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { toast } from 'sonner'

type TimeType = 'today' | 'week' | 'month' | 'year' | 'custom'

const timeType = ref<TimeType>('today')
const customDateRange = ref<{ start: string; end: string } | null>(null)
const exporting = ref(false)

const timeButtons = [
  { label: '今日', value: 'today' },
  { label: '本周', value: 'week' },
  { label: '本月', value: 'month' },
  { label: '本年', value: 'year' },
  { label: '自定义', value: 'custom' }
]

const sourceColors = ['#409eff', '#67c23a', '#e6a23c', '#f56c6c', '#909399']

const {
  data: statsData,
  loading,
  error,
  execute: fetchStats
} = useAsync<AppointmentStats>(async () => {
  const params: { timeRange: string; startDate?: string; endDate?: string } = { timeRange: timeType.value }
  if (timeType.value === 'custom' && customDateRange.value) {
    params.startDate = customDateRange.value.start
    params.endDate = customDateRange.value.end
  }
  return getMerchantAppointmentStats(params.timeRange, params.startDate, params.endDate)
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

watch(error, (newError) => {
  if (newError) {
    toast.error('获取统计数据失败，请稍后重试')
  }
})

const totalAppointments = computed(() => statsData.value?.totalCount ?? 0)
const pendingAppointments = computed(() => statsData.value?.pendingCount ?? 0)
const completedAppointments = computed(() => statsData.value?.completedCount ?? 0)
const cancelledAppointments = computed(() => statsData.value?.cancelledCount ?? 0)

const completionRate = computed(() => {
  if (!statsData.value || statsData.value.totalCount === 0) return 0
  return Math.round((statsData.value.completedCount / statsData.value.totalCount) * 100)
})

const cancellationRate = computed(() => {
  if (!statsData.value || statsData.value.totalCount === 0) return 0
  return Math.round((statsData.value.cancelledCount / statsData.value.totalCount) * 100)
})

const growthRate = computed(() => statsData.value?.growthRate ?? 0)

const hourDistribution = computed(() => {
  if (!statsData.value?.hourData) return []
  return statsData.value.hourData.map(item => ({
    hour: item.hour,
    count: item.count,
    percentage: statsData.value!.totalCount > 0
      ? Math.round((item.count / statsData.value!.totalCount) * 100)
      : 0
  }))
})

const peakHour = computed(() => {
  if (!hourDistribution.value.length) return null
  return hourDistribution.value.reduce((max, item) => item.count > max.count ? item : max)
})

const getSourceColor = (index: number) => sourceColors[index % sourceColors.length]

const getSourcePercent = (value: number) => {
  if (!statsData.value || statsData.value.totalCount === 0) return 0
  return Math.round((value / statsData.value.totalCount) * 100)
}

const getBarHeight = (count: number) => {
  if (!hourDistribution.value.length) return 0
  const maxCount = Math.max(...hourDistribution.value.map(h => h.count))
  return maxCount > 0 ? Math.round((count / maxCount) * 100) : 0
}

const handleExport = async () => {
  if (!statsData.value) {
    toast.warning('暂无数据可导出')
    return
  }

  exporting.value = true
  try {
    const params: { timeRange: string; startDate?: string; endDate?: string } = { timeRange: timeType.value }
    if (timeType.value === 'custom' && customDateRange.value) {
      params.startDate = customDateRange.value.start
      params.endDate = customDateRange.value.end
    }

    const blob = await exportAppointmentStats(params.timeRange, params.startDate, params.endDate)
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `预约统计_${new Date().toISOString().split('T')[0]}.xlsx`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    window.URL.revokeObjectURL(url)
    toast.success('导出成功')
  } catch {
    toast.error('导出失败，请稍后重试')
  } finally {
    exporting.value = false
  }
}

fetchStats()
</script>

<template>
  <div class="stats-appointments p-0">
    <Card class="filter-card mb-5">
      <CardContent class="p-4">
        <div class="flex justify-between items-center flex-wrap gap-4">
          <h2 class="text-xl font-semibold m-0">预约统计</h2>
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
            <Button variant="default" class="bg-green-500 hover:bg-green-600 text-white" :disabled="exporting" @click="handleExport">
              <Download class="w-4 h-4 mr-2" />
              {{ exporting ? '导出中...' : '导出数据' }}
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>

    <div v-if="loading" class="flex justify-center items-center py-8">
      <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
    </div>

    <div v-else>
      <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-5 mb-5">
        <Card class="stat-card hover:-translate-y-1 transition-all">
          <CardContent class="p-4">
            <div class="flex items-center gap-2">
              <Calendar class="w-7 h-7 text-blue-500" />
              <div>
                <div class="text-xs text-gray-500">总预约数</div>
                <div class="text-2xl font-bold">{{ totalAppointments }}</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card class="stat-card hover:-translate-y-1 transition-all">
          <CardContent class="p-4">
            <div class="flex items-center gap-2">
              <Clock class="w-7 h-7 text-yellow-500" />
              <div>
                <div class="text-xs text-gray-500">待处理数</div>
                <div class="text-2xl font-bold">{{ pendingAppointments }}</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card class="stat-card hover:-translate-y-1 transition-all">
          <CardContent class="p-4">
            <div class="flex items-center gap-2">
              <Check class="w-7 h-7 text-green-500" />
              <div>
                <div class="text-xs text-gray-500">已完成数</div>
                <div class="text-2xl font-bold">{{ completedAppointments }}</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card class="stat-card hover:-translate-y-1 transition-all">
          <CardContent class="p-4">
            <div class="flex items-center gap-2">
              <X class="w-7 h-7 text-gray-500" />
              <div>
                <div class="text-xs text-gray-500">取消数</div>
                <div class="text-2xl font-bold">{{ cancelledAppointments }}</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card class="stat-card hover:-translate-y-1 transition-all">
          <CardContent class="p-4">
            <div class="flex items-center gap-2">
              <Check class="w-7 h-7 text-green-500" />
              <div>
                <div class="text-xs text-gray-500">完成率</div>
                <div class="text-2xl font-bold">{{ completionRate }}%</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card class="stat-card hover:-translate-y-1 transition-all">
          <CardContent class="p-4">
            <div class="flex items-center gap-2">
              <X class="w-7 h-7 text-red-500" />
              <div>
                <div class="text-xs text-gray-500">取消率</div>
                <div class="text-2xl font-bold">{{ cancellationRate }}%</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-7 gap-5 mb-5">
        <Card class="stat-card md:col-span-1 hover:-translate-y-1 transition-all">
          <CardContent class="p-4">
            <div class="flex items-center gap-2">
              <ArrowUp v-if="growthRate >= 0" class="w-7 h-7" :style="{ color: '#67c23a' }" />
              <ArrowDown v-else class="w-7 h-7" :style="{ color: '#f56c6c' }" />
              <div>
                <div class="text-xs text-gray-500">环比增长率</div>
                <div class="text-2xl font-bold" :style="{ color: growthRate >= 0 ? '#67c23a' : '#f56c6c' }">{{ growthRate }}%</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-5 gap-5 mb-5">
        <Card class="chart-card lg:col-span-3">
          <CardHeader>
            <div class="flex justify-between items-center">
              <span class="text-base font-semibold">预约趋势</span>
              <TrendCharts class="w-5 h-5 text-blue-500" />
            </div>
          </CardHeader>
          <CardContent class="p-0">
            <div class="overflow-x-auto">
              <table class="w-full">
                <thead class="bg-gray-50">
                  <tr>
                    <th class="px-4 py-3 text-left text-sm font-medium text-gray-600 w-[150px]">日期</th>
                    <th class="px-4 py-3 text-left text-sm font-medium text-gray-600">预约数量</th>
                    <th class="px-4 py-3 text-left text-sm font-medium text-gray-600 w-[100px]">完成数</th>
                    <th class="px-4 py-3 text-left text-sm font-medium text-gray-600 w-[100px]">取消数</th>
                    <th class="px-4 py-3 text-left text-sm font-medium text-gray-600 w-[120px]">完成率</th>
                    <th class="px-4 py-3 text-left text-sm font-medium text-gray-600 w-[120px]">总金额</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="row in (statsData?.trendData || [])" :key="row.date" class="border-b hover:bg-gray-50">
                    <td class="px-4 py-3 text-sm">{{ row.date }}</td>
                    <td class="px-4 py-3 text-sm">{{ row.count }}</td>
                    <td class="px-4 py-3 text-sm">{{ statsData?.dailyStats?.[row.date]?.completedCount || 0 }}</td>
                    <td class="px-4 py-3 text-sm">{{ statsData?.dailyStats?.[row.date]?.cancelledCount || 0 }}</td>
                    <td class="px-4 py-3">
                      <div class="flex items-center gap-2">
                        <div class="flex-1 h-2.5 bg-gray-200 rounded-full overflow-hidden">
                          <div 
                            class="h-full bg-blue-500 rounded-full transition-all" 
                            :style="{ width: `${row.count > 0 ? Math.round(((statsData?.dailyStats?.[row.date]?.completedCount || 0) / row.count) * 100) : 0}%` }"
                          ></div>
                        </div>
                        <span class="text-xs">{{ row.count > 0 ? Math.round(((statsData?.dailyStats?.[row.date]?.completedCount || 0) / row.count) * 100) : 0 }}%</span>
                      </div>
                    </td>
                    <td class="px-4 py-3 text-sm">¥{{ (statsData?.dailyStats?.[row.date]?.totalRevenue || 0).toFixed(2) }}</td>
                  </tr>
                  <tr v-if="!statsData?.trendData?.length">
                    <td colspan="6" class="px-4 py-8 text-center text-gray-500">暂无趋势数据</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        <Card class="chart-card lg:col-span-2">
          <CardHeader>
            <div class="flex justify-between items-center">
              <span class="text-base font-semibold">预约来源分析</span>
              <PieChart class="w-5 h-5 text-blue-500" />
            </div>
          </CardHeader>
          <CardContent class="p-4">
            <div v-if="statsData?.sourceData?.length">
              <div
                v-for="(item, index) in statsData.sourceData"
                :key="item.name"
                class="flex justify-between items-center py-3 border-b border-gray-100 last:border-b-0"
              >
                <div class="flex items-center gap-2.5">
                  <span class="w-3 h-3 rounded-full" :style="{ backgroundColor: getSourceColor(index) }"></span>
                  <span class="text-sm text-gray-600">{{ item.name }}</span>
                </div>
                <div class="flex items-center gap-3">
                  <span class="text-base font-semibold">{{ item.value }}</span>
                  <span class="text-sm text-gray-500 min-w-[40px] text-right">{{ getSourcePercent(item.value) }}%</span>
                </div>
              </div>
            </div>
            <div v-else class="flex justify-center items-center h-40 text-gray-500">暂无来源数据</div>
          </CardContent>
        </Card>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-5">
        <Card class="chart-card">
          <CardHeader>
            <div class="flex justify-between items-center">
              <span class="text-base font-semibold">时段统计（预约高峰分析）</span>
              <Clock class="w-5 h-5 text-blue-500" />
            </div>
          </CardHeader>
          <CardContent class="p-4">
            <template v-if="hourDistribution.length">
              <div v-if="peakHour" class="text-center p-3 bg-green-50 rounded-lg mb-4">
                <span class="text-sm text-gray-600">预约高峰时段：</span>
                <span class="text-base font-semibold text-green-500 mx-2">{{ peakHour.hour }}:00 - {{ peakHour.hour + 1 }}:00</span>
                <span class="text-sm text-gray-500">（{{ peakHour.count }}笔预约）</span>
              </div>
              <div class="flex items-end justify-around h-40 py-2.5">
                <div v-for="item in hourDistribution" :key="item.hour" class="flex flex-col items-center flex-1">
                  <div class="w-6 h-[120px] bg-gray-100 rounded flex items-end overflow-hidden">
                    <div
                      class="w-full bg-gradient-to-t from-blue-500 to-blue-400 rounded transition-all duration-300 min-h-1"
                      :style="{ height: `${getBarHeight(item.count)}%` }"
                    />
                  </div>
                  <div class="mt-2 text-[11px] text-gray-500">{{ item.hour }}时</div>
                  <div class="text-xs text-gray-600 font-medium">{{ item.count }}</div>
                </div>
              </div>
            </template>
            <div v-else class="flex justify-center items-center h-40 text-gray-500">暂无时段数据</div>
          </CardContent>
        </Card>

        <Card class="chart-card">
          <CardHeader>
            <div class="flex justify-between items-center">
              <span class="text-base font-semibold">服务类型统计</span>
              <Star class="w-5 h-5 text-blue-500" />
            </div>
          </CardHeader>
          <CardContent class="p-4">
            <template v-if="statsData?.sourceData?.length">
              <div
                v-for="(item, index) in statsData.sourceData"
                :key="item.name"
                class="flex items-center py-2.5 gap-3"
              >
                <div class="flex items-center gap-2 min-w-[120px]">
                  <span class="w-2.5 h-2.5 rounded-full" :style="{ backgroundColor: getSourceColor(index) }"></span>
                  <span class="text-sm">{{ item.name }}</span>
                </div>
                <div class="flex-1 h-4 bg-gray-100 rounded overflow-hidden">
                  <div
                    class="h-full rounded transition-all duration-300 min-w-1"
                    :style="{ width: `${getSourcePercent(item.value)}%`, backgroundColor: getSourceColor(index) }"
                  />
                </div>
                <div class="text-sm text-gray-600 min-w-[60px] text-right">{{ item.value }}次</div>
              </div>
            </template>
            <div v-else class="flex justify-center items-center h-40 text-gray-500">暂无服务数据</div>
          </CardContent>
        </Card>
      </div>

      <Card class="hot-services-card mb-5">
        <CardHeader>
          <div class="flex justify-between items-center">
            <span class="text-base font-semibold">热门服务统计</span>
            <Star class="w-5 h-5 text-blue-500" />
          </div>
        </CardHeader>
        <CardContent class="p-0">
          <div class="overflow-x-auto">
            <table class="w-full">
              <thead class="bg-gray-50">
                <tr>
                  <th class="px-4 py-3 text-left text-sm font-medium text-gray-600">服务名称</th>
                  <th class="px-4 py-3 text-left text-sm font-medium text-gray-600 w-[150px]">预约次数</th>
                  <th class="px-4 py-3 text-left text-sm font-medium text-gray-600 w-[300px]">占比</th>
                  <th class="px-4 py-3 text-left text-sm font-medium text-gray-600 w-[120px]">热度</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="row in (statsData?.hotServices || [])" :key="row.name" class="border-b hover:bg-gray-50">
                  <td class="px-4 py-3 text-sm">{{ row.name }}</td>
                  <td class="px-4 py-3 text-sm">{{ row.count }}</td>
                  <td class="px-4 py-3">
                    <div class="flex items-center gap-2">
                      <div class="flex-1 h-3 bg-gray-200 rounded-full overflow-hidden">
                        <div 
                          class="h-full rounded-full transition-all" 
                          :style="{ width: `${Math.min((row.count / (statsData?.totalCount || 1)) * 100, 100)}%`, backgroundColor: sourceColors[Math.floor(Math.random() * sourceColors.length)] }"
                        ></div>
                      </div>
                      <span class="text-xs">{{ Math.min((row.count / (statsData?.totalCount || 1)) * 100, 100).toFixed(1) }}%</span>
                    </div>
                  </td>
                  <td class="px-4 py-3">
                    <Badge 
                      :variant="row.count > 50 ? 'destructive' : row.count > 20 ? 'warning' : 'secondary'"
                      class="text-xs"
                    >
                      {{ row.count > 50 ? '热门' : row.count > 20 ? '一般' : '冷门' }}
                    </Badge>
                  </td>
                </tr>
                <tr v-if="!statsData?.hotServices?.length">
                  <td colspan="4" class="px-4 py-8 text-center text-gray-500">暂无热门服务数据</td>
                </tr>
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <Card class="summary-card">
        <CardHeader>
          <div class="flex justify-between items-center">
            <span class="text-base font-semibold">数据摘要</span>
          </div>
        </CardHeader>
        <CardContent class="p-4">
          <div class="flex justify-around items-center py-5 flex-wrap gap-4">
            <div class="flex flex-col items-center gap-3">
              <span class="text-sm text-gray-600 font-medium">完成率</span>
              <div class="relative w-[100px] h-[100px]">
                <svg class="w-full h-full" viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="45" fill="none" stroke="#e5e7eb" stroke-width="12" />
                  <circle cx="50" cy="50" r="45" fill="none" stroke="#67c23a" stroke-width="12" 
                    :stroke-dasharray="`${completionRate * 2.83} 283`" 
                    stroke-linecap="round"
                    transform="rotate(-90 50 50)" />
                </svg>
                <div class="absolute inset-0 flex items-center justify-center text-xl font-bold">{{ completionRate }}%</div>
              </div>
            </div>
            <div class="flex flex-col items-center gap-3">
              <span class="text-sm text-gray-600 font-medium">本周趋势</span>
              <div class="text-2xl font-bold text-blue-500">{{ statsData?.trendData?.length || 0 }} 天有预约</div>
            </div>
            <div class="flex flex-col items-center gap-3">
              <span class="text-sm text-gray-600 font-medium">最热服务</span>
              <span class="text-xl font-bold text-red-500">
                {{ statsData?.hotServices?.[0]?.name || '暂无' }}
              </span>
            </div>
            <div class="flex flex-col items-center gap-3">
              <span class="text-sm text-gray-600 font-medium">高峰时段</span>
              <span class="text-xl font-bold text-blue-500" v-if="peakHour">
                {{ peakHour.hour }}:00 - {{ peakHour.hour + 1 }}:00
              </span>
              <span class="text-xl font-bold text-blue-500" v-else>暂无</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  </div>
</template>

<style scoped>
.stat-card {
  border-radius: 12px;
}
</style>

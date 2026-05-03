<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { Download, TrendCharts, Fire, Calendar, Ranking, Money } from 'lucide-vue-next'
import { getPopularityAnalysis, exportAnalysisReport } from '@/api/pms/pmsAnalysis'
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
  return { startDate: startDate.format('YYYY-MM-DD'), endDate: endDate.format('YYYY-MM-DD') }
})

const { data: popularityData, loading, error, execute: fetchPopularity } = useAsync(() => getPopularityAnalysis(query.value))

watch(error, (newError) => {
  if (newError) {
    toast.error('获取项目热度分析失败')
  }
})

const handleTimeTypeChange = (val: TimeType) => {
  timeType.value = val
  if (val !== 'custom') fetchPopularity()
}

const handleCustomDateChange = () => {
  if (timeType.value === 'custom' && customDateRange.value) fetchPopularity()
}

const handleExport = async () => {
  exportLoading.value = true
  try {
    const blob = await exportAnalysisReport({
      startDate: query.value.startDate, endDate: query.value.endDate,
      exportType: 'popularity', includeServiceBreakdown: true,
      includeTechnicianBreakdown: false, includeTrendAnalysis: false
    })
    const url = window.URL.createObjectURL(new Blob([blob]))
    const link = document.createElement('a')
    link.href = url
    link.download = `项目热度_${dayjs().format('YYYY-MM-DD')}.txt`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    window.URL.revokeObjectURL(url)
    toast.success('导出成功')
  } catch (error) {
    toast.error('导出失败')
  } finally {
    exportLoading.value = false
  }
}

const getBarColor = (ranking: number) => {
  if (ranking <= 3) return 'bg-red-500'
  if (ranking <= 5) return 'bg-yellow-500'
  return 'bg-blue-500'
}

onMounted(() => { fetchPopularity() })
</script>

<template>
  <div class="popularity-analysis p-0">
    <Card class="title-card mb-4">
      <CardHeader>
        <div class="flex justify-between items-center">
          <div class="flex items-center gap-3">
            <Fire class="w-6 h-6 text-red-500" />
            <span class="text-xl font-semibold">项目热度分析</span>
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
                    ? 'bg-red-500 text-white border-red-500' 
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
      <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-red-500"></div>
    </div>

    <div v-else-if="popularityData?.services?.length">
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
        <Card class="chart-card">
          <CardHeader>
            <div class="flex items-center gap-2 text-base font-semibold">
              <Fire class="w-5 h-5 text-red-500" />
              <span>服务项目热度排行</span>
            </div>
          </CardHeader>
          <CardContent class="p-4">
            <div class="space-y-4">
              <div v-for="service in popularityData.services.slice(0, 8)" :key="service.serviceName" class="flex items-center gap-4">
                <span class="w-[60px] text-sm text-gray-600">{{ service.serviceName.slice(0, 8) }}</span>
                <div class="flex-1 h-5 bg-gray-200 rounded-full overflow-hidden">
                  <div
                    class="h-full rounded-full transition-all bg-gradient-to-r from-red-500 via-yellow-500 to-blue-500"
                    :style="{ width: `${(service.popularityScore / 10) * 100}%` }"
                  ></div>
                </div>
                <span class="text-sm font-semibold w-[60px] text-right">{{ service.popularityScore.toFixed(1) }}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card class="chart-card">
          <CardHeader>
            <div class="flex items-center gap-2 text-base font-semibold">
              <Ranking class="w-5 h-5 text-red-500" />
              <span>预约量统计</span>
            </div>
          </CardHeader>
          <CardContent class="p-4">
            <div v-if="popularityData.services.length" class="flex items-end justify-around h-[200px] gap-4 py-5">
              <div v-for="service in popularityData.services.slice(0, 8)" :key="service.serviceName" class="flex flex-col items-center flex-1">
                <div class="w-10 h-[150px] bg-gray-100 rounded flex items-end justify-center">
                  <div
                    class="w-full bg-gradient-to-t from-blue-500 to-blue-400 rounded-t transition-all duration-300 min-h-1"
                    :style="{ height: `${Math.min((service.appointmentCount / (popularityData.services[0]?.appointmentCount || 1)) * 150, 150)}px` }"
                  />
                </div>
                <div class="mt-2 text-xs text-gray-500 text-center">{{ service.serviceName.slice(0, 6) }}</div>
                <div class="text-sm font-semibold mt-1">{{ service.appointmentCount }}</div>
              </div>
            </div>
            <div v-else class="flex justify-center items-center h-[200px] text-gray-500">暂无数据</div>
          </CardContent>
        </Card>
      </div>
    </div>

    <Card class="table-card mb-4">
      <CardHeader>
        <div class="flex items-center gap-2 text-base font-semibold">
          <TrendCharts class="w-5 h-5 text-red-500" />
          <span>项目热度明细</span>
        </div>
      </CardHeader>
      <CardContent class="p-0">
        <div class="overflow-x-auto">
          <table class="w-full">
            <thead class="bg-gray-50">
              <tr>
                <th class="px-4 py-3 text-left text-sm font-medium text-gray-600 w-[120px]">热度排名</th>
                <th class="px-4 py-3 text-left text-sm font-medium text-gray-600 min-w-[150px]">服务名称</th>
                <th class="px-4 py-3 text-left text-sm font-medium text-gray-600 w-[100px]">预约量</th>
                <th class="px-4 py-3 text-left text-sm font-medium text-gray-600 w-[150px]">收入</th>
                <th class="px-4 py-3 text-left text-sm font-medium text-gray-600 w-[100px]">复购率</th>
                <th class="px-4 py-3 text-left text-sm font-medium text-gray-600 w-[100px]">热度评分</th>
                <th class="px-4 py-3 text-left text-sm font-medium text-gray-600">热度进度</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="service in popularityData?.services" :key="service.serviceName" class="border-b hover:bg-gray-50">
                <td class="px-4 py-3">
                  <Badge :variant="service.ranking <= 3 ? 'destructive' : 'secondary'" class="text-xs">
                    NO.{{ service.ranking }}
                  </Badge>
                </td>
                <td class="px-4 py-3 text-sm">{{ service.serviceName }}</td>
                <td class="px-4 py-3 text-sm">{{ service.appointmentCount }}</td>
                <td class="px-4 py-3 text-sm font-semibold text-green-500">¥{{ (Number(service.revenue) || 0).toFixed(2) }}</td>
                <td class="px-4 py-3 text-sm">{{ (service.repeatRate || 0).toFixed(1) }}%</td>
                <td class="px-4 py-3 text-sm font-semibold text-red-500">{{ (service.popularityScore || 0).toFixed(1) }}</td>
                <td class="px-4 py-3">
                  <div class="w-full h-3 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      class="h-full rounded-full transition-all"
                      :class="getBarColor(service.ranking)"
                      :style="{ width: `${(service.popularityScore || 0) * 10}%` }"
                    ></div>
                  </div>
                </td>
              </tr>
              <tr v-if="!popularityData?.services?.length">
                <td colspan="7" class="px-4 py-8 text-center text-gray-500">暂无数据</td>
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
.title-card, .filter-card, .chart-card, .table-card, .update-card {
  border-radius: 12px;
}
</style>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { Download, TrendCharts, Ranking, Money, Calendar, User, Star } from 'lucide-vue-next'
import { getTechnicianPerformance, exportAnalysisReport } from '@/api/pms/pmsAnalysis'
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
    case 'today': startDate = endDate; break
    case 'week': startDate = endDate.subtract(7, 'day'); break
    case 'year': startDate = endDate.subtract(1, 'year'); break
    default: startDate = endDate.subtract(30, 'day')
  }
  return { startDate: startDate.format('YYYY-MM-DD'), endDate: endDate.format('YYYY-MM-DD') }
})

const { data: performanceData, loading, error, execute: fetchPerformance } = useAsync(() => getTechnicianPerformance(query.value))

watch(error, (newError) => {
  if (newError) {
    toast.error('获取技师绩效分析失败')
  }
})

const handleTimeTypeChange = (val: TimeType) => {
  timeType.value = val
  if (val !== 'custom') fetchPerformance()
}

const handleCustomDateChange = () => {
  if (timeType.value === 'custom' && customDateRange.value) fetchPerformance()
}

const handleExport = async () => {
  exportLoading.value = true
  try {
    const blob = await exportAnalysisReport({
      startDate: query.value.startDate, endDate: query.value.endDate,
      exportType: 'performance', includeServiceBreakdown: false,
      includeTechnicianBreakdown: true, includeTrendAnalysis: false
    })
    const url = window.URL.createObjectURL(new Blob([blob]))
    const link = document.createElement('a')
    link.href = url
    link.download = `技师绩效_${dayjs().format('YYYY-MM-DD')}.txt`
    document.body.appendChild(link); link.click(); document.body.removeChild(link)
    window.URL.revokeObjectURL(url)
    toast.success('导出成功')
  } catch (error) {
    toast.error('导出失败')
  } finally {
    exportLoading.value = false
  }
}

const getStars = (rating: number) => {
  return Array.from({ length: 5 }, (_, i) => i < Math.round(rating))
}

const getProgressColor = (rating: number) => {
  if (rating >= 4.5) return 'bg-green-500'
  if (rating >= 4) return 'bg-blue-500'
  return 'bg-yellow-500'
}

onMounted(() => { fetchPerformance() })
</script>

<template>
  <div class="performance-analysis p-0">
    <Card class="title-card mb-4">
      <CardHeader>
        <div class="flex justify-between items-center">
          <div class="flex items-center gap-3">
            <User class="w-6 h-6 text-blue-500" />
            <span class="text-xl font-semibold">技师绩效分析</span>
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
                    ? 'bg-blue-500 text-white border-blue-500' 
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
      <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
    </div>

    <div v-else-if="performanceData?.technicians?.length" class="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
      <Card class="chart-card">
        <CardHeader>
          <div class="flex items-center gap-2 text-base font-semibold">
            <Ranking class="w-5 h-5 text-blue-500" />
            <span>技师服务量排行</span>
          </div>
        </CardHeader>
        <CardContent class="p-4">
          <div class="flex items-end justify-around h-[200px] gap-4 py-5">
            <div v-for="tech in performanceData.technicians.slice(0, 8)" :key="tech.technicianName" class="flex flex-col items-center flex-1">
              <div class="w-10 h-[150px] bg-gray-100 rounded flex items-end justify-center">
                <div
                  class="w-full bg-gradient-to-t from-blue-500 to-blue-400 rounded-t transition-all duration-300 min-h-1"
                  :style="{ height: `${Math.min((tech.serviceCount / (performanceData.technicians[0]?.serviceCount || 1)) * 150, 150)}px` }"
                />
              </div>
              <div class="mt-2 text-xs text-gray-500 text-center">{{ tech.technicianName.slice(0, 4) }}</div>
              <div class="text-sm font-semibold mt-1">{{ tech.serviceCount }}</div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card class="chart-card">
        <CardHeader>
          <div class="flex items-center gap-2 text-base font-semibold">
            <Money class="w-5 h-5 text-blue-500" />
            <span>技师收入贡献</span>
          </div>
        </CardHeader>
        <CardContent class="p-4">
          <div class="flex items-end justify-around h-[200px] gap-4 py-5">
            <div v-for="tech in performanceData.technicians.slice(0, 8)" :key="tech.technicianName" class="flex flex-col items-center flex-1">
              <div class="w-10 h-[150px] bg-gray-100 rounded flex items-end justify-center">
                <div
                  class="w-full bg-gradient-to-t from-green-500 to-green-400 rounded-t transition-all duration-300 min-h-1"
                  :style="{ height: `${Math.min((Number(tech.revenueContribution) / (Number(performanceData.technicians[0]?.revenueContribution) || 1)) * 150, 150)}px` }"
                />
              </div>
              <div class="mt-2 text-xs text-gray-500 text-center">{{ tech.technicianName.slice(0, 4) }}</div>
              <div class="text-sm font-semibold mt-1">¥{{ Number(tech.revenueContribution).toFixed(0) }}</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>

    <Card class="table-card mb-4">
      <CardHeader>
        <div class="flex items-center gap-2 text-base font-semibold">
          <TrendCharts class="w-5 h-5 text-blue-500" />
          <span>技师绩效明细</span>
        </div>
      </CardHeader>
      <CardContent class="p-0">
        <div class="overflow-x-auto">
          <table class="w-full">
            <thead class="bg-gray-50">
              <tr>
                <th class="px-4 py-3 text-left text-sm font-medium text-gray-600 w-20">排名</th>
                <th class="px-4 py-3 text-left text-sm font-medium text-gray-600 min-w-[120px]">技师</th>
                <th class="px-4 py-3 text-left text-sm font-medium text-gray-600 w-[100px]">服务量</th>
                <th class="px-4 py-3 text-left text-sm font-medium text-gray-600 w-[150px]">收入贡献</th>
                <th class="px-4 py-3 text-left text-sm font-medium text-gray-600 w-[120px]">平均评分</th>
                <th class="px-4 py-3 text-left text-sm font-medium text-gray-600 w-[100px]">完成率</th>
                <th class="px-4 py-3 text-left text-sm font-medium text-gray-600">绩效进度</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(tech, index) in performanceData?.technicians" :key="index" class="border-b hover:bg-gray-50">
                <td class="px-4 py-3">
                  <Badge :variant="index < 3 ? 'destructive' : 'secondary'" class="text-xs">
                    {{ index + 1 }}
                  </Badge>
                </td>
                <td class="px-4 py-3 text-sm">{{ tech.technicianName }}</td>
                <td class="px-4 py-3 text-sm">{{ tech.serviceCount }}</td>
                <td class="px-4 py-3 text-sm font-semibold text-green-500">¥{{ (Number(tech.revenueContribution) || 0).toFixed(2) }}</td>
                <td class="px-4 py-3">
                  <div class="flex items-center gap-1">
                    <Star v-for="(star, i) in getStars(tech.averageRating)" :key="i" class="w-4 h-4" :class="star ? 'text-yellow-500 fill-current' : 'text-gray-300'" />
                    <span class="ml-1 text-xs text-gray-500">{{ tech.averageRating.toFixed(1) }}</span>
                  </div>
                </td>
                <td class="px-4 py-3 text-sm">{{ (tech.completionRate || 0).toFixed(1) }}%</td>
                <td class="px-4 py-3">
                  <div class="w-full h-3 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      class="h-full rounded-full transition-all"
                      :class="getProgressColor(tech.averageRating)"
                      :style="{ width: `${tech.completionRate || 0}%` }"
                    ></div>
                  </div>
                </td>
              </tr>
              <tr v-if="!performanceData?.technicians?.length">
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

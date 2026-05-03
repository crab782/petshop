<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { Download, TrendCharts, PieChart, Trophy, Calendar } from 'lucide-vue-next'
import { getServiceVolume, exportAnalysisReport } from '@/api/pms/pmsAnalysis'
import { useAsync } from '@/composables'
import dayjs from 'dayjs'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { toast } from 'sonner'

type TimeType = 'today' | 'week' | 'month' | 'year' | 'custom'
type GroupByType = 'service' | 'technician'

const timeType = ref<TimeType>('month')
const groupBy = ref<GroupByType>('service')
const customDateRange = ref<{ start: string; end: string } | null>(null)
const exportLoading = ref(false)

const timeButtons = [
  { label: '今日', value: 'today' },
  { label: '本周', value: 'week' },
  { label: '本月', value: 'month' },
  { label: '本年', value: 'year' },
  { label: '自定义', value: 'custom' }
]

const groupButtons = [
  { label: '按服务', value: 'service' },
  { label: '按技师', value: 'technician' }
]

const query = computed(() => {
  const baseQuery: any = {
    groupBy: groupBy.value
  }
  
  if (timeType.value === 'custom' && customDateRange.value) {
    baseQuery.startDate = customDateRange.value.start
    baseQuery.endDate = customDateRange.value.end
  } else {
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
    
    baseQuery.startDate = startDate.format('YYYY-MM-DD')
    baseQuery.endDate = endDate.format('YYYY-MM-DD')
  }
  
  return baseQuery
})

const { 
  data: statsData, 
  loading, 
  error, 
  execute: fetchStats 
} = useAsync(() => getServiceVolume(query.value))

watch(error, (newError) => {
  if (newError) {
    toast.error('获取服务量分析失败')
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

const handleGroupChange = (val: GroupByType) => {
  groupBy.value = val
  fetchStats()
}

const handleExport = async () => {
  if (!statsData.value) {
    toast.warning('没有可导出的数据')
    return
  }
  exportLoading.value = true
  try {
    const blob = await exportAnalysisReport({
      startDate: query.value.startDate,
      endDate: query.value.endDate,
      exportType: 'service-volume',
      includeServiceBreakdown: groupBy.value === 'service',
      includeTechnicianBreakdown: groupBy.value === 'technician',
      includeTrendAnalysis: false
    })
    const url = window.URL.createObjectURL(new Blob([blob]))
    const link = document.createElement('a')
    link.href = url
    link.download = `服务量分析_${dayjs().format('YYYY-MM-DD')}.txt`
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

const trendData = computed(() => {
  if (!statsData.value?.dailyVolume) return []
  const items = Object.entries(statsData.value.dailyVolume).slice(-7)
  return items.map(([date, count]) => ({
    date,
    count,
    label: dayjs(date).format('MM-DD')
  }))
})

const maxTrendValue = computed(() => {
  if (!trendData.value.length) return 1
  return Math.max(...trendData.value.map(item => item.count), 1)
})

onMounted(() => {
  fetchStats()
})
</script>

<template>
  <div class="service-volume-analysis p-0">
    <Card class="title-card mb-4">
      <CardHeader>
        <div class="flex justify-between items-center">
          <div class="flex items-center gap-3">
            <TrendCharts class="w-6 h-6 text-blue-500" />
            <span class="text-xl font-semibold">服务量分析</span>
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
          <div class="flex items-center gap-2">
            <span class="text-sm text-gray-600 font-medium">分组方式：</span>
            <div class="flex">
              <button
                v-for="btn in groupButtons"
                :key="btn.value"
                :class="[
                  'px-3 py-1.5 text-xs border transition-colors',
                  groupBy === btn.value 
                    ? 'bg-blue-500 text-white border-blue-500' 
                    : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                ]"
                @click="handleGroupChange(btn.value as GroupByType)"
              >
                {{ btn.label }}
              </button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>

    <div v-if="loading" class="flex justify-center items-center py-8">
      <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
    </div>

    <div v-else class="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
      <Card class="stat-card">
        <CardContent class="p-5 text-center">
          <div class="text-sm text-gray-500 mb-3">总服务量</div>
          <div class="text-2xl font-semibold">{{ statsData?.totalVolume || 0 }}</div>
        </CardContent>
      </Card>

      <Card class="stat-card">
        <CardContent class="p-5 text-center">
          <div class="text-sm text-gray-500 mb-3">已完成</div>
          <div class="text-2xl font-semibold text-green-500">{{ statsData?.completedVolume || 0 }}</div>
        </CardContent>
      </Card>

      <Card class="stat-card">
        <CardContent class="p-5 text-center">
          <div class="text-sm text-gray-500 mb-3">已取消</div>
          <div class="text-2xl font-semibold text-red-500">{{ statsData?.cancelledVolume || 0 }}</div>
        </CardContent>
      </Card>

      <Card class="stat-card">
        <CardContent class="p-5 text-center">
          <div class="text-sm text-gray-500 mb-3">完成率</div>
          <div class="text-2xl font-semibold text-yellow-500">{{ (statsData?.completionRate || 0).toFixed(1) }}%</div>
        </CardContent>
      </Card>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
      <Card class="chart-card">
        <CardHeader>
          <div class="flex items-center gap-2 text-base font-semibold">
            <PieChart class="w-5 h-5 text-blue-500" />
            <span>{{ groupBy === 'service' ? '服务项目占比' : '技师服务量占比' }}</span>
          </div>
        </CardHeader>
        <CardContent class="p-4">
          <div class="h-[300px] flex items-center justify-center">
            <div v-if="groupBy === 'service' && statsData?.serviceBreakdown?.length" class="w-full">
              <div v-for="(item, index) in statsData.serviceBreakdown.slice(0, 5)" :key="item.serviceName" class="flex items-center py-2.5 gap-3">
                <span class="w-3 h-3 rounded-full" :style="{ backgroundColor: ['#409eff', '#67c23a', '#e6a23c', '#f56c6c', '#909399'][index] }"></span>
                <span class="flex-1 text-sm">{{ item.serviceName }}</span>
                <span class="text-sm font-semibold">{{ item.volume }}</span>
              </div>
            </div>
            <div v-else-if="groupBy === 'technician' && statsData?.technicianBreakdown?.length" class="w-full">
              <div v-for="(item, index) in statsData.technicianBreakdown.slice(0, 5)" :key="item.technicianName" class="flex items-center py-2.5 gap-3">
                <span class="w-3 h-3 rounded-full" :style="{ backgroundColor: ['#409eff', '#67c23a', '#e6a23c', '#f56c6c', '#909399'][index] }"></span>
                <span class="flex-1 text-sm">{{ item.technicianName }}</span>
                <span class="text-sm font-semibold">{{ item.volume }}</span>
              </div>
            </div>
            <div v-else class="text-gray-500">暂无数据</div>
          </div>
        </CardContent>
      </Card>

      <Card class="chart-card">
        <CardHeader>
          <div class="flex items-center gap-2 text-base font-semibold">
            <TrendCharts class="w-5 h-5 text-blue-500" />
            <span>服务量趋势</span>
          </div>
        </CardHeader>
        <CardContent class="p-4">
          <div v-if="trendData.length > 0" class="flex items-end justify-around h-[200px] gap-4 py-5">
            <div v-for="item in trendData" :key="item.date" class="flex flex-col items-center flex-1">
              <div class="w-10 h-[150px] bg-gray-100 rounded flex items-end justify-center">
                <div
                  class="w-full bg-gradient-to-t from-blue-500 to-blue-400 rounded-t transition-all duration-300 min-h-1"
                  :style="{ height: `${(item.count / maxTrendValue) * 150}px` }"
                />
              </div>
              <div class="mt-2 text-xs text-gray-500">{{ item.label }}</div>
              <div class="text-sm font-semibold mt-1">{{ item.count }}</div>
            </div>
          </div>
          <div v-else class="flex justify-center items-center h-[200px] text-gray-500">暂无趋势数据</div>
        </CardContent>
      </Card>
    </div>

    <Card class="table-card mb-4">
      <CardHeader>
        <div class="flex items-center gap-2 text-base font-semibold">
          <Trophy class="w-5 h-5 text-blue-500" />
          <span>{{ groupBy === 'service' ? '服务项目明细' : '技师服务明细' }}</span>
        </div>
      </CardHeader>
      <CardContent class="p-0">
        <div class="overflow-x-auto">
          <table class="w-full">
            <thead class="bg-gray-50">
              <tr>
                <th class="px-4 py-3 text-left text-sm font-medium text-gray-600 w-20">排名</th>
                <th class="px-4 py-3 text-left text-sm font-medium text-gray-600" :class="{ 'min-w-[150px]': true }">{{ groupBy === 'service' ? '服务名称' : '技师' }}</th>
                <th class="px-4 py-3 text-left text-sm font-medium text-gray-600 w-[120px]">服务量</th>
                <th class="px-4 py-3 text-left text-sm font-medium text-gray-600 w-[120px]">占比</th>
                <th class="px-4 py-3 text-left text-sm font-medium text-gray-600">进度条</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(row, index) in (groupBy === 'service' ? statsData?.serviceBreakdown : statsData?.technicianBreakdown) || []" :key="index" class="border-b hover:bg-gray-50">
                <td class="px-4 py-3">
                  <Badge :variant="index < 3 ? 'destructive' : 'secondary'" class="text-xs">
                    {{ index + 1 }}
                  </Badge>
                </td>
                <td class="px-4 py-3 text-sm">{{ groupBy === 'service' ? row.serviceName : row.technicianName }}</td>
                <td class="px-4 py-3 text-sm">{{ row.volume }}</td>
                <td class="px-4 py-3 text-sm">{{ (row.percentage || 0).toFixed(1) }}%</td>
                <td class="px-4 py-3">
                  <div class="w-full h-3 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      class="h-full rounded-full transition-all"
                      :style="{ width: `${row.percentage || 0}%`, backgroundColor: groupBy === 'service' ? '#409eff' : '#67c23a' }"
                    ></div>
                  </div>
                </td>
              </tr>
              <tr v-if="!(groupBy === 'service' ? statsData?.serviceBreakdown?.length : statsData?.technicianBreakdown?.length)">
                <td colspan="5" class="px-4 py-8 text-center text-gray-500">暂无数据</td>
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

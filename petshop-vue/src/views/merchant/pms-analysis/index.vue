<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { TrendCharts, Money, Calendar, Star, ArrowRight, Download, BarChart3, Clock, ChevronRight } from 'lucide-vue-next'
import { getPmsOverview, getTrendAnalysis, exportAnalysisReport } from '@/api/pms/pmsAnalysis'
import { useAsync } from '@/composables'
import dayjs from 'dayjs'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { toast } from 'sonner'

type TimeType = 'week' | 'month' | 'quarter' | 'year'

const router = useRouter()
const timeType = ref<TimeType>('month')
const exportLoading = ref(false)

const timeButtons = [
  { label: '近 7 天', value: 'week' },
  { label: '近 30 天', value: 'month' },
  { label: '近 90 天', value: 'quarter' },
  { label: '近 1 年', value: 'year' }
]

const getDateRange = (type: TimeType) => {
  const endDate = dayjs()
  let startDate
  switch (type) {
    case 'week':
      startDate = endDate.subtract(7, 'day')
      break
    case 'quarter':
      startDate = endDate.subtract(90, 'day')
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
}

const query = computed(() => getDateRange(timeType.value))

const { 
  data: overviewData, 
  loading: overviewLoading, 
  error: overviewError,
  execute: fetchOverview 
} = useAsync(() => getPmsOverview(query.value))

const { 
  data: trendData, 
  loading: trendLoading,
  execute: fetchTrend 
} = useAsync(() => getTrendAnalysis({ period: 'day' }))

const handleTimeTypeChange = (val: TimeType) => {
  timeType.value = val
  fetchOverview()
  fetchTrend()
}

const handleExport = async () => {
  exportLoading.value = true
  try {
    const blob = await exportAnalysisReport({
      startDate: query.value.startDate,
      endDate: query.value.endDate,
      exportType: 'overview',
      includeServiceBreakdown: true,
      includeTechnicianBreakdown: true,
      includeTrendAnalysis: true
    })
    const url = window.URL.createObjectURL(new Blob([blob]))
    const link = document.createElement('a')
    link.href = url
    link.download = `PMS 数据分析_${dayjs().format('YYYY-MM-DD')}.txt`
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

const quickActions = [
  {
    title: '服务量分析',
    icon: BarChart3,
    route: '/merchant/pms-analysis/service-volume',
    color: '#409eff'
  },
  {
    title: '营收分析',
    icon: Money,
    route: '/merchant/pms-analysis/revenue',
    color: '#67c23a'
  },
  {
    title: '满意度分析',
    icon: Star,
    route: '/merchant/pms-analysis/satisfaction',
    color: '#e6a23c'
  },
  {
    title: '技师绩效',
    icon: TrendCharts,
    route: '/merchant/pms-analysis/performance',
    color: '#f56c6c'
  },
  {
    title: '项目热度',
    icon: Calendar,
    route: '/merchant/pms-analysis/popularity',
    color: '#909399'
  }
]

const trendDataItems = computed(() => {
  if (!trendData.value?.appointmentTrends?.length) return []
  return trendData.value.appointmentTrends.slice(-7)
})

const maxTrendValue = computed(() => {
  if (!trendDataItems.value.length) return 1
  return Math.max(...trendDataItems.value.map(item => item.appointmentCount), 1)
})

onMounted(() => {
  fetchOverview()
  fetchTrend()
})
</script>

<template>
  <div class="pms-analysis p-0">
    <Card class="title-card mb-4">
      <CardHeader>
        <div class="flex justify-between items-center flex-wrap gap-4">
          <div class="flex items-center gap-3">
            <BarChart3 class="w-6 h-6 text-blue-500" />
            <span class="text-xl font-semibold">PMS 数据分析</span>
          </div>
          <div class="flex items-center gap-3 flex-wrap">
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
            <Button variant="default" class="bg-green-500 hover:bg-green-600 text-white text-xs" :disabled="exportLoading" @click="handleExport">
              <Download class="w-4 h-4 mr-2" />
              {{ exportLoading ? '导出中...' : '导出报表' }}
            </Button>
          </div>
        </div>
      </CardHeader>
    </Card>

    <div v-if="overviewLoading" class="flex justify-center items-center py-8">
      <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
    </div>

    <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
      <Card class="stat-card">
        <CardContent class="p-5 flex items-center gap-4">
          <div class="w-[64px] h-[64px] rounded-xl bg-gradient-to-br from-blue-500 to-blue-400 flex items-center justify-center flex-shrink-0">
            <Calendar class="w-8 h-8 text-white" />
          </div>
          <div class="flex-1">
            <div class="text-sm text-gray-500 mb-2">总预约数</div>
            <div class="text-2xl font-semibold">{{ overviewData?.totalAppointments || 0 }}</div>
            <div class="flex gap-3 mt-2 text-xs text-gray-600">
              <span>待处理 {{ overviewData?.pendingAppointments || 0 }}</span>
              <span>已完成 {{ overviewData?.completedAppointments || 0 }}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card class="stat-card">
        <CardContent class="p-5 flex items-center gap-4">
          <div class="w-[64px] h-[64px] rounded-xl bg-gradient-to-br from-green-500 to-green-400 flex items-center justify-center flex-shrink-0">
            <Money class="w-8 h-8 text-white" />
          </div>
          <div class="flex-1">
            <div class="text-sm text-gray-500 mb-2">总营收</div>
            <div class="text-2xl font-semibold">¥{{ (overviewData?.totalRevenue || 0).toFixed(2) }}</div>
            <div class="text-xs text-gray-600 mt-2">今日 ¥{{ (overviewData?.todayRevenue || 0).toFixed(2) }}</div>
          </div>
        </CardContent>
      </Card>

      <Card class="stat-card">
        <CardContent class="p-5 flex items-center gap-4">
          <div class="w-[64px] h-[64px] rounded-xl bg-gradient-to-br from-yellow-500 to-yellow-400 flex items-center justify-center flex-shrink-0">
            <Star class="w-8 h-8 text-white" />
          </div>
          <div class="flex-1">
            <div class="text-sm text-gray-500 mb-2">平均评分</div>
            <div class="text-2xl font-semibold">{{ (overviewData?.averageRating || 0).toFixed(1) }}</div>
            <div class="text-xs text-gray-600 mt-2">总评价 {{ overviewData?.totalReviews || 0 }} 条</div>
          </div>
        </CardContent>
      </Card>

      <Card class="stat-card">
        <CardContent class="p-5 flex items-center gap-4">
          <div class="w-[64px] h-[64px] rounded-xl bg-gradient-to-br from-red-500 to-red-400 flex items-center justify-center flex-shrink-0">
            <Clock class="w-8 h-8 text-white" />
          </div>
          <div class="flex-1">
            <div class="text-sm text-gray-500 mb-2">完成率</div>
            <div class="text-2xl font-semibold">{{ (overviewData?.appointmentCompletionRate || 0).toFixed(1) }}%</div>
            <div class="text-xs text-gray-600 mt-2">服务项目 {{ overviewData?.totalServices || 0 }} 个</div>
          </div>
        </CardContent>
      </Card>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4">
      <Card class="chart-card lg:col-span-2">
        <CardHeader>
          <div class="flex items-center gap-2 text-base font-semibold">
            <TrendCharts class="w-5 h-5 text-blue-500" />
            <span>业务趋势</span>
          </div>
        </CardHeader>
        <CardContent class="p-4">
          <div v-if="trendDataItems.length > 0" class="flex items-end justify-around h-[200px] gap-4 py-5">
            <div v-for="item in trendDataItems" :key="item.period" class="flex flex-col items-center flex-1">
              <div class="w-10 h-[150px] bg-gray-100 rounded flex items-end justify-center">
                <div
                  class="w-full bg-gradient-to-t from-blue-500 to-blue-400 rounded-t transition-all duration-300 min-h-1"
                  :style="{ height: `${(item.appointmentCount / maxTrendValue) * 150}px` }"
                />
              </div>
              <div class="mt-2 text-xs text-gray-500">{{ dayjs(item.period).format('MM-DD') }}</div>
              <div class="text-sm font-semibold mt-1">{{ item.appointmentCount }}</div>
            </div>
          </div>
          <div v-else class="flex justify-center items-center h-[200px] text-gray-500">暂无趋势数据</div>
        </CardContent>
      </Card>

      <Card class="actions-card">
        <CardHeader>
          <div class="flex items-center gap-2 text-base font-semibold">
            <BarChart3 class="w-5 h-5 text-blue-500" />
            <span>快捷入口</span>
          </div>
        </CardHeader>
        <CardContent class="p-4">
          <div class="space-y-3">
            <div
              v-for="action in quickActions"
              :key="action.route"
              class="flex items-center gap-3 p-3 rounded-lg bg-gray-50 cursor-pointer transition-all hover:bg-blue-50 hover:translate-x-1"
              @click="router.push(action.route)"
            >
              <div class="w-[48px] h-[48px] rounded-lg flex items-center justify-center flex-shrink-0"
                :style="{ backgroundColor: action.color }">
                <component :is="action.icon" class="w-6 h-6 text-white" />
              </div>
              <div class="flex-1">
                <div class="text-sm font-semibold text-gray-800">{{ action.title }}</div>
                <div class="text-xs text-gray-500">查看详细分析</div>
              </div>
              <ChevronRight class="w-5 h-5 text-gray-400" />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>

    <Card class="update-card">
      <CardContent class="p-4">
        <div class="flex items-center gap-2 text-sm text-gray-600">
          <Clock class="w-4 h-4 text-green-500" />
          <span>数据更新时间：{{ dayjs().format('YYYY-MM-DD HH:mm:ss') }}</span>
          <Badge variant="secondary" class="text-xs bg-green-500 text-white">实时数据</Badge>
        </div>
      </CardContent>
    </Card>
  </div>
</template>

<style scoped>
.stat-card, .chart-card, .actions-card, .update-card {
  border-radius: 12px;
}
</style>

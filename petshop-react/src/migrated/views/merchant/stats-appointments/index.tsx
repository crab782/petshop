// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/stats-appointments/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ElCompat } from '@/migration/compat/element'
import { cn } from '@/lib/utils'
import { ref, computed, watch } from '@/migration/compat'
import { Calendar, Clock, Check, X, TrendingUp, PieChart, Star, Download, ArrowUp, ArrowDown } from '@/migration/compat/icons'
import { createAsync } from '@/migration/compat/useAsync'
import { getMerchantAppointmentStats, exportAppointmentStats, type AppointmentStats } from '@/api/merchant'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { toast } from 'sonner'
import './index.migrated.css'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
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
} = createAsync<AppointmentStats>(async () => {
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

    return { __jsx: () => (
<div className={"vs-cg9k84 stats-appointments p-0"}><Card className={"filter-card mb-5"}><CardContent className={"p-4"}><div className={"flex justify-between items-center flex-wrap gap-4"}><h2 className={"text-xl font-semibold m-0"}>预约统计</h2>
<div className={"flex items-center gap-4 flex-wrap"}><div className={"flex"}>{(timeButtons)?.map((btn) => (<button key={btn.value} onClick={(e) => { handleTimeTypeChange(btn.value as TimeType) }} className={cn("", [
                  'px-4 py-2 text-sm border transition-colors',
                  timeType.value === btn.value 
                    ? 'bg-blue-500 text-white border-blue-500' 
                    : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                ])}>{btn.label}</button>))}</div>
<div className={"flex gap-2"}><input className={"px-3 py-2 border rounded-md text-sm"} type={"date"} onChange={handleCustomDateChange} />
<span className={"text-sm text-gray-500"}>至</span>
<input className={"px-3 py-2 border rounded-md text-sm"} type={"date"} onChange={handleCustomDateChange} /></div>
<Button className={"bg-green-500 hover:bg-green-600 text-white"} variant={"default"} disabled={exporting.value} onClick={handleExport}><Download className={"w-4 h-4 mr-2"} />
 
{exporting.value ? '导出中...' : '导出数据'}</Button></div></div></CardContent></Card>
<div className={"flex justify-center items-center py-8"}><div className={"animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"} /></div>
null</div>
    ) }
  })
  return __vm.__jsx()
}

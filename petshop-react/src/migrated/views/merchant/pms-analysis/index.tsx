// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/pms-analysis/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, computed, onMounted } from '@/migration/compat'
import { useRouter } from '@/migration/compat/router'
import { TrendCharts, Money, Calendar, Star, ArrowRight, Download, BarChart3, Clock, ChevronRight } from '@/migration/compat/icons'
import { getPmsOverview, getTrendAnalysis, exportAnalysisReport } from '@/api/pms/pmsAnalysis'
import { useAsync } from '@/migration/compat/composables'
import dayjs from 'dayjs'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { toast } from 'sonner'
import './index.migrated.css'
import { DynamicComponent } from '@/migration/compat/jsx'



export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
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

    return { __jsx: () => (
<div className={"vs-gwtij7 pms-analysis p-0"}><Card className={"title-card mb-4"}><CardHeader ><div className={"flex justify-between items-center flex-wrap gap-4"}><div className={"flex items-center gap-3"}><BarChart3 className={"w-6 h-6 text-blue-500"} />
<span className={"text-xl font-semibold"}>PMS 数据分析</span></div>
<div className={"flex items-center gap-3 flex-wrap"}><div className={"flex"}>{(timeButtons)?.map((btn) => (<button key={btn.value} onClick={(e) => { handleTimeTypeChange(btn.value as TimeType) }} className={cn("", [
                  'px-3 py-1.5 text-xs border transition-colors',
                  timeType.value === btn.value 
                    ? 'bg-blue-500 text-white border-blue-500' 
                    : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                ])}>{btn.label}</button>))}</div>
<Button className={"bg-green-500 hover:bg-green-600 text-white text-xs"} variant={"default"} disabled={exportLoading.value} onClick={handleExport}><Download className={"w-4 h-4 mr-2"} />
 
{exportLoading.value ? '导出中...' : '导出报表'}</Button></div></div></CardHeader></Card>
{overviewLoading.value ? (<div className={"flex justify-center items-center py-8"}><div className={"animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"} /></div>) : (<div className={"grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4"}><Card className={"stat-card"}><CardContent className={"p-5 flex items-center gap-4"}><div className={"w-[64px] h-[64px] rounded-xl bg-gradient-to-br from-blue-500 to-blue-400 flex items-center justify-center flex-shrink-0"}><Calendar className={"w-8 h-8 text-white"} /></div>
<div className={"flex-1"}><div className={"text-sm text-gray-500 mb-2"}>总预约数</div>
<div className={"text-2xl font-semibold"}>{overviewData.value?.totalAppointments || 0}</div>
<div className={"flex gap-3 mt-2 text-xs text-gray-600"}><span >待处理 
{overviewData.value?.pendingAppointments || 0}</span>
<span >已完成 
{overviewData.value?.completedAppointments || 0}</span></div></div></CardContent></Card>
<Card className={"stat-card"}><CardContent className={"p-5 flex items-center gap-4"}><div className={"w-[64px] h-[64px] rounded-xl bg-gradient-to-br from-green-500 to-green-400 flex items-center justify-center flex-shrink-0"}><Money className={"w-8 h-8 text-white"} /></div>
<div className={"flex-1"}><div className={"text-sm text-gray-500 mb-2"}>总营收</div>
<div className={"text-2xl font-semibold"}>¥
{(overviewData.value?.totalRevenue || 0).toFixed(2)}</div>
<div className={"text-xs text-gray-600 mt-2"}>今日 ¥
{(overviewData.value?.todayRevenue || 0).toFixed(2)}</div></div></CardContent></Card>
<Card className={"stat-card"}><CardContent className={"p-5 flex items-center gap-4"}><div className={"w-[64px] h-[64px] rounded-xl bg-gradient-to-br from-yellow-500 to-yellow-400 flex items-center justify-center flex-shrink-0"}><Star className={"w-8 h-8 text-white"} /></div>
<div className={"flex-1"}><div className={"text-sm text-gray-500 mb-2"}>平均评分</div>
<div className={"text-2xl font-semibold"}>{(overviewData.value?.averageRating || 0).toFixed(1)}</div>
<div className={"text-xs text-gray-600 mt-2"}>总评价 
{overviewData.value?.totalReviews || 0}
 条</div></div></CardContent></Card>
<Card className={"stat-card"}><CardContent className={"p-5 flex items-center gap-4"}><div className={"w-[64px] h-[64px] rounded-xl bg-gradient-to-br from-red-500 to-red-400 flex items-center justify-center flex-shrink-0"}><Clock className={"w-8 h-8 text-white"} /></div>
<div className={"flex-1"}><div className={"text-sm text-gray-500 mb-2"}>完成率</div>
<div className={"text-2xl font-semibold"}>{(overviewData.value?.appointmentCompletionRate || 0).toFixed(1)}
%</div>
<div className={"text-xs text-gray-600 mt-2"}>服务项目 
{overviewData.value?.totalServices || 0}
 个</div></div></CardContent></Card></div>)}
null
<div className={"grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4"}><Card className={"chart-card lg:col-span-2"}><CardHeader ><div className={"flex items-center gap-2 text-base font-semibold"}><TrendCharts className={"w-5 h-5 text-blue-500"} />
<span >业务趋势</span></div></CardHeader>
<CardContent className={"p-4"}>{trendDataItems.value?.length > 0 ? (<div className={"flex items-end justify-around h-[200px] gap-4 py-5"}>{(trendDataItems.value)?.map((item) => (<div className={"flex flex-col items-center flex-1"} key={item.period}><div className={"w-10 h-[150px] bg-gray-100 rounded flex items-end justify-center"}><div className={"w-full bg-gradient-to-t from-blue-500 to-blue-400 rounded-t transition-all duration-300 min-h-1"} style={[{ height: `${(item.appointmentCount / maxTrendValue) * 150}px` }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></div>
<div className={"mt-2 text-xs text-gray-500"}>{dayjs(item.period).format('MM-DD')}</div>
<div className={"text-sm font-semibold mt-1"}>{item.appointmentCount}</div></div>))}</div>) : (<div className={"flex justify-center items-center h-[200px] text-gray-500"}>暂无趋势数据</div>)}
null</CardContent></Card>
<Card className={"actions-card"}><CardHeader ><div className={"flex items-center gap-2 text-base font-semibold"}><BarChart3 className={"w-5 h-5 text-blue-500"} />
<span >快捷入口</span></div></CardHeader>
<CardContent className={"p-4"}><div className={"space-y-3"}>{(quickActions)?.map((action) => (<div className={"flex items-center gap-3 p-3 rounded-lg bg-gray-50 cursor-pointer transition-all hover:bg-blue-50 hover:translate-x-1"} key={action.route} onClick={(e) => { router.push(action.route) }}><div className={"w-[48px] h-[48px] rounded-lg flex items-center justify-center flex-shrink-0"} style={[{ backgroundColor: action.color }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><DynamicComponent className={"w-6 h-6 text-white"} is={action.icon} /></div>
<div className={"flex-1"}><div className={"text-sm font-semibold text-gray-800"}>{action.title}</div>
<div className={"text-xs text-gray-500"}>查看详细分析</div></div>
<ChevronRight className={"w-5 h-5 text-gray-400"} /></div>))}</div></CardContent></Card></div>
<Card className={"update-card"}><CardContent className={"p-4"}><div className={"flex items-center gap-2 text-sm text-gray-600"}><Clock className={"w-4 h-4 text-green-500"} />
<span >数据更新时间：
{dayjs().format('YYYY-MM-DD HH:mm:ss')}</span>
<Badge className={"text-xs bg-green-500 text-white"} variant={"secondary"}>实时数据</Badge></div></CardContent></Card></div>
    ) }
  })
  return __vm.__jsx()
}

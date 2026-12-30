// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/pms-analysis/satisfaction.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, computed, onMounted, watch } from '@/migration/compat'
import { Download, Star, TrendCharts, Calendar, CheckCircle } from '@/migration/compat/icons'
import { getSatisfactionAnalysis, exportAnalysisReport } from '@/api/pms/pmsAnalysis'
import { useAsync } from '@/migration/compat/composables'
import dayjs from 'dayjs'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { toast } from 'sonner'
import './satisfaction.migrated.css'

export const Satisfaction = SatisfactionPage
export default function SatisfactionPage() {
  const __vm = useCompatSetup(() => {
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
  data: statsData, 
  loading, 
  error, 
  execute: fetchStats 
} = useAsync(() => getSatisfactionAnalysis(query.value))

watch(error, (newError) => {
  if (newError) {
    toast.error('获取满意度分析失败')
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
      exportType: 'satisfaction',
      includeFeedbackBreakdown: true,
      includeTechnicianBreakdown: true
    })
    const url = window.URL.createObjectURL(new Blob([blob]))
    const link = document.createElement('a')
    link.href = url
    link.download = `满意度分析_${dayjs().format('YYYY-MM-DD')}.txt`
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

const getStarClass = (stars: number) => {
  if (stars === 5) return 'bg-yellow-500 text-white'
  if (stars === 4) return 'bg-blue-500 text-white'
  if (stars === 3) return 'bg-gray-500 text-white'
  if (stars === 2) return 'bg-orange-500 text-white'
  return 'bg-red-500 text-white'
}

const getFeedbackStatusColor = (status: string) => {
  switch (status) {
    case 'pending': return 'bg-yellow-500'
    case 'processing': return 'bg-blue-500'
    case 'resolved': return 'bg-green-500'
    default: return 'bg-gray-500'
  }
}

const getFeedbackStatusLabel = (status: string) => {
  switch (status) {
    case 'pending': return '待处理'
    case 'processing': return '处理中'
    case 'resolved': return '已解决'
    default: return status || '未知'
  }
}

const getStars = (rating: number) => {
  return Array.from({ length: rating }, (_, i) => i)
}

onMounted(() => {
  fetchStats()
})

    return { __jsx: () => (
<div className={"vs-3pkdkv satisfaction-analysis p-0"}><Card className={"title-card mb-4"}><CardHeader ><div className={"flex justify-between items-center"}><div className={"flex items-center gap-3"}><Star className={"w-6 h-6 text-yellow-500"} />
<span className={"text-xl font-semibold"}>满意度分析</span></div>
<Button className={"bg-green-500 hover:bg-green-600 text-white"} variant={"default"} disabled={exportLoading.value} onClick={handleExport}><Download className={"w-4 h-4 mr-2"} />
 
{exportLoading.value ? '导出中...' : '导出报告'}</Button></div></CardHeader></Card>
<Card className={"filter-card mb-4"}><CardContent className={"p-4"}><div className={"flex items-center gap-6 flex-wrap"}><div className={"flex items-center gap-2"}><span className={"text-sm text-gray-600 font-medium"}>时间筛选：</span>
<div className={"flex"}>{(timeButtons)?.map((btn) => (<button key={btn.value} onClick={(e) => { handleTimeTypeChange(btn.value as TimeType) }} className={cn("", [
                  'px-3 py-1.5 text-xs border transition-colors',
                  timeType.value === btn.value 
                    ? 'bg-yellow-500 text-white border-yellow-500' 
                    : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                ])}>{btn.label}</button>))}</div>
{timeType.value === 'custom' ? (<div className={"flex gap-2 ml-2"}><input className={"px-2 py-1.5 border rounded text-xs"} type={"date"} value={customDateRange.value?.start ?? ''} onChange={(e) => { customDateRange.value.start = e.target.value }} onChange={handleCustomDateChange} />
<span className={"text-xs text-gray-500"}>至</span>
<input className={"px-2 py-1.5 border rounded text-xs"} type={"date"} value={customDateRange.value?.end ?? ''} onChange={(e) => { customDateRange.value.end = e.target.value }} onChange={handleCustomDateChange} /></div>) : null}</div></div></CardContent></Card>
{loading.value ? (<div className={"flex justify-center items-center py-8"}><div className={"animate-spin rounded-full h-8 w-8 border-b-2 border-yellow-500"} /></div>) : (<div className={"grid grid-cols-1 md:grid-cols-4 gap-4 mb-4"}><Card className={"stat-card"}><CardContent className={"p-5 text-center"}><div className={"text-sm text-gray-500 mb-3"}>平均评分</div>
<div className={"text-3xl font-semibold text-yellow-500"}>{(statsData.value?.avgRating || 0).toFixed(1)}</div></CardContent></Card>
<Card className={"stat-card"}><CardContent className={"p-5 text-center"}><div className={"text-sm text-gray-500 mb-3"}>总评价数</div>
<div className={"text-2xl font-semibold"}>{statsData.value?.totalReviews || 0}</div></CardContent></Card>
<Card className={"stat-card"}><CardContent className={"p-5 text-center"}><div className={"text-sm text-gray-500 mb-3"}>满意度</div>
<div className={"text-2xl font-semibold text-green-500"}>{(statsData.value?.satisfactionRate || 0).toFixed(1)}
%</div></CardContent></Card>
<Card className={"stat-card"}><CardContent className={"p-5 text-center"}><div className={"text-sm text-gray-500 mb-3"}>差评数</div>
<div className={"text-2xl font-semibold text-red-500"}>{statsData.value?.negativeReviewCount || 0}</div></CardContent></Card></div>)}
null
<div className={"grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4"}><Card className={"chart-card"}><CardHeader ><div className={"flex items-center gap-2 text-base font-semibold"}><Star className={"w-5 h-5 text-yellow-500"} />
<span >评分分布</span></div></CardHeader>
<CardContent className={"p-4"}><div className={"space-y-4"}>{(([
              { stars: 5, label: '5星', color: 'bg-yellow-500' },
              { stars: 4, label: '4星', color: 'bg-blue-500' },
              { stars: 3, label: '3星', color: 'bg-gray-500' },
              { stars: 2, label: '2星', color: 'bg-orange-500' },
              { stars: 1, label: '1星', color: 'bg-red-500' }
            ]))?.map((item, index) => (<div className={"flex items-center gap-4"} key={index}><span className={"w-[60px] text-sm text-gray-600"}>{item.label}</span>
<div className={"flex-1 h-5 bg-gray-200 rounded-full overflow-hidden"}><div className={cn("h-full rounded-full transition-all", item.color)} style={[{ width: `${statsData?.ratingDistribution?.[item.stars]?.percentage || 0}%` }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></div>
<span className={"w-[80px] text-sm text-right"}>{statsData.value?.ratingDistribution?.[item.stars]?.count || 0}
 (
{statsData.value?.ratingDistribution?.[item.stars]?.percentage || 0}
%) </span></div>))}</div></CardContent></Card>
<Card className={"chart-card"}><CardHeader ><div className={"flex items-center gap-2 text-base font-semibold"}><TrendCharts className={"w-5 h-5 text-yellow-500"} />
<span >满意度趋势</span></div></CardHeader>
<CardContent className={"p-4"}>{statsData.value?.ratingTrend?.length > 0 ? (<div className={"flex items-end justify-around h-[200px] gap-4 py-5"}>{(statsData.value?.ratingTrend)?.map((item) => (<div className={"flex flex-col items-center flex-1"} key={item.date}><div className={"w-10 h-[150px] bg-gray-100 rounded flex items-end justify-center"}><div className={"w-full bg-gradient-to-t from-yellow-500 to-yellow-400 rounded-t transition-all duration-300 min-h-1"} style={[{ height: `${(item.avgRating / 5) * 150}px` }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></div>
<div className={"mt-2 text-xs text-gray-500"}>{dayjs(item.date).format('MM-DD')}</div>
<div className={"text-sm font-semibold mt-1"}>{item.avgRating.toFixed(1)}</div></div>))}</div>) : (<div className={"flex justify-center items-center h-[200px] text-gray-500"}>暂无趋势数据</div>)}
null</CardContent></Card></div>
<Card className={"table-card mb-4"}><CardHeader ><div className={"flex items-center gap-2 text-base font-semibold"}><Star className={"w-5 h-5 text-yellow-500"} />
<span >技师满意度排行</span></div></CardHeader>
<CardContent className={"p-0"}><div className={"overflow-x-auto"}><table className={"w-full"}><thead className={"bg-gray-50"}><tr ><th className={"px-4 py-3 text-left text-sm font-medium text-gray-600"}>排名</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-600 min-w-[120px]"}>技师</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-600"}>平均评分</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-600"}>评价数</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-600"}>满意度</th></tr></thead>
<tbody >{((statsData.value?.technicianBreakdown || []))?.map((row, index) => (<tr className={"border-b hover:bg-gray-50"} key={index}><td className={"px-4 py-3"}><span className={cn("inline-block w-6 h-6 rounded-full text-xs text-white font-semibold text-center leading-6", index < 3 ? 'bg-yellow-500' : 'bg-gray-400')}>{index + 1}</span></td>
<td className={"px-4 py-3 text-sm"}>{row.technicianName}</td>
<td className={"px-4 py-3"}><div className={"flex items-center gap-1"}><span className={"text-lg font-semibold text-yellow-500"}>{row.avgRating.toFixed(1)}</span>
<Star className={"w-4 h-4 text-yellow-500"} /></div></td>
<td className={"px-4 py-3 text-sm"}>{row.reviewCount}</td>
<td className={"px-4 py-3"}><span className={cn("inline-block px-2 py-1 rounded text-xs text-white", row.satisfactionRate >= 90 ? 'bg-green-500' : row.satisfactionRate >= 80 ? 'bg-yellow-500' : 'bg-red-500')}>{row.satisfactionRate.toFixed(1)}
% </span></td></tr>))}
{!statsData.value?.technicianBreakdown?.length ? (<tr ><td className={"px-4 py-8 text-center text-gray-500"} colSpan={"5"}>暂无数据</td></tr>) : null}</tbody></table></div></CardContent></Card>
<Card className={"feedback-card mb-4"}><CardHeader ><div className={"flex items-center gap-2 text-base font-semibold"}><CheckCircle className={"w-5 h-5 text-green-500"} />
<span >客户反馈</span></div></CardHeader>
<CardContent className={"p-0"}><div className={"overflow-x-auto"}><table className={"w-full"}><thead className={"bg-gray-50"}><tr ><th className={"px-4 py-3 text-left text-sm font-medium text-gray-600"}>客户</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-600"}>评分</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-600"}>反馈内容</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-600"}>状态</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-600"}>时间</th></tr></thead>
<tbody >{((statsData.value?.recentFeedback || []))?.map((row, index) => (<tr className={"border-b hover:bg-gray-50"} key={index}><td className={"px-4 py-3 text-sm"}>{row.customerName}</td>
<td className={"px-4 py-3"}><div className={"flex items-center gap-1"}>{(getStars(row.rating))?.map((star) => (<Star className={"w-4 h-4 text-yellow-500 fill-current"} key={star} />))}</div></td>
<td className={"px-4 py-3 text-sm max-w-[200px]"}>{row.content}</td>
<td className={"px-4 py-3"}><span className={cn("inline-block px-2 py-1 rounded text-xs text-white", getFeedbackStatusColor(row.status))}>{getFeedbackStatusLabel(row.status)}</span></td>
<td className={"px-4 py-3 text-sm"}>{dayjs(row.createdAt).format('YYYY-MM-DD HH:mm')}</td></tr>))}
{!statsData.value?.recentFeedback?.length ? (<tr ><td className={"px-4 py-8 text-center text-gray-500"} colSpan={"5"}>暂无反馈数据</td></tr>) : null}</tbody></table></div></CardContent></Card>
<Card className={"update-card"}><CardContent className={"p-4"}><div className={"flex items-center gap-2 text-sm text-gray-600"}><Calendar className={"w-4 h-4 text-green-500"} />
<span >数据更新时间：
{dayjs().format('YYYY-MM-DD HH:mm:ss')}</span></div></CardContent></Card></div>
    ) }
  })
  return __vm.__jsx()
}

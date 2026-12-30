// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/pms-analysis/performance.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, computed, onMounted, watch } from '@/migration/compat'
import { Download, TrendCharts, Ranking, Money, Calendar, User, Star } from '@/migration/compat/icons'
import { getTechnicianPerformance, exportAnalysisReport } from '@/api/pms/pmsAnalysis'
import { useAsync } from '@/migration/compat/composables'
import dayjs from 'dayjs'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { toast } from 'sonner'
import './performance.migrated.css'

export const Performance = PerformancePage
export default function PerformancePage() {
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

    return { __jsx: () => (
<div className={"vs-191mvf performance-analysis p-0"}><Card className={"title-card mb-4"}><CardHeader ><div className={"flex justify-between items-center"}><div className={"flex items-center gap-3"}><User className={"w-6 h-6 text-blue-500"} />
<span className={"text-xl font-semibold"}>技师绩效分析</span></div>
<Button className={"bg-green-500 hover:bg-green-600 text-white"} variant={"default"} disabled={exportLoading.value} onClick={handleExport}><Download className={"w-4 h-4 mr-2"} />
 
{exportLoading.value ? '导出中...' : '导出 Excel'}</Button></div></CardHeader></Card>
<Card className={"filter-card mb-4"}><CardContent className={"p-4"}><div className={"flex items-center gap-6 flex-wrap"}><div className={"flex items-center gap-2"}><span className={"text-sm text-gray-600 font-medium"}>时间筛选：</span>
<div className={"flex"}>{(timeButtons)?.map((btn) => (<button key={btn.value} onClick={(e) => { handleTimeTypeChange(btn.value as TimeType) }} className={cn("", [
                  'px-3 py-1.5 text-xs border transition-colors',
                  timeType.value === btn.value 
                    ? 'bg-blue-500 text-white border-blue-500' 
                    : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                ])}>{btn.label}</button>))}</div>
{timeType.value === 'custom' ? (<div className={"flex gap-2 ml-2"}><input className={"px-2 py-1.5 border rounded text-xs"} type={"date"} value={customDateRange.value?.start ?? ''} onChange={(e) => { customDateRange.value.start = e.target.value }} onChange={handleCustomDateChange} />
<span className={"text-xs text-gray-500"}>至</span>
<input className={"px-2 py-1.5 border rounded text-xs"} type={"date"} value={customDateRange.value?.end ?? ''} onChange={(e) => { customDateRange.value.end = e.target.value }} onChange={handleCustomDateChange} /></div>) : null}</div></div></CardContent></Card>
{loading.value ? (<div className={"flex justify-center items-center py-8"}><div className={"animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"} /></div>) : ((performanceData.value?.technicians?.length ? (<div className={"grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4"}><Card className={"chart-card"}><CardHeader ><div className={"flex items-center gap-2 text-base font-semibold"}><Ranking className={"w-5 h-5 text-blue-500"} />
<span >技师服务量排行</span></div></CardHeader>
<CardContent className={"p-4"}><div className={"flex items-end justify-around h-[200px] gap-4 py-5"}>{(performanceData.value?.technicians.slice(0, 8))?.map((tech) => (<div className={"flex flex-col items-center flex-1"} key={tech.technicianName}><div className={"w-10 h-[150px] bg-gray-100 rounded flex items-end justify-center"}><div className={"w-full bg-gradient-to-t from-blue-500 to-blue-400 rounded-t transition-all duration-300 min-h-1"} style={[{ height: `${Math.min((tech.serviceCount / (performanceData.technicians[0]?.serviceCount || 1)) * 150, 150)}px` }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></div>
<div className={"mt-2 text-xs text-gray-500 text-center"}>{tech.technicianName.slice(0, 4)}</div>
<div className={"text-sm font-semibold mt-1"}>{tech.serviceCount}</div></div>))}</div></CardContent></Card>
<Card className={"chart-card"}><CardHeader ><div className={"flex items-center gap-2 text-base font-semibold"}><Money className={"w-5 h-5 text-blue-500"} />
<span >技师收入贡献</span></div></CardHeader>
<CardContent className={"p-4"}><div className={"flex items-end justify-around h-[200px] gap-4 py-5"}>{(performanceData.value?.technicians.slice(0, 8))?.map((tech) => (<div className={"flex flex-col items-center flex-1"} key={tech.technicianName}><div className={"w-10 h-[150px] bg-gray-100 rounded flex items-end justify-center"}><div className={"w-full bg-gradient-to-t from-green-500 to-green-400 rounded-t transition-all duration-300 min-h-1"} style={[{ height: `${Math.min((Number(tech.revenueContribution) / (Number(performanceData.technicians[0]?.revenueContribution) || 1)) * 150, 150)}px` }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></div>
<div className={"mt-2 text-xs text-gray-500 text-center"}>{tech.technicianName.slice(0, 4)}</div>
<div className={"text-sm font-semibold mt-1"}>¥
{Number(tech.revenueContribution).toFixed(0)}</div></div>))}</div></CardContent></Card></div>) : null))}
{performanceData.value?.technicians?.length ? (<div className={"grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4"}><Card className={"chart-card"}><CardHeader ><div className={"flex items-center gap-2 text-base font-semibold"}><Ranking className={"w-5 h-5 text-blue-500"} />
<span >技师服务量排行</span></div></CardHeader>
<CardContent className={"p-4"}><div className={"flex items-end justify-around h-[200px] gap-4 py-5"}>{(performanceData.value?.technicians.slice(0, 8))?.map((tech) => (<div className={"flex flex-col items-center flex-1"} key={tech.technicianName}><div className={"w-10 h-[150px] bg-gray-100 rounded flex items-end justify-center"}><div className={"w-full bg-gradient-to-t from-blue-500 to-blue-400 rounded-t transition-all duration-300 min-h-1"} style={[{ height: `${Math.min((tech.serviceCount / (performanceData.technicians[0]?.serviceCount || 1)) * 150, 150)}px` }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></div>
<div className={"mt-2 text-xs text-gray-500 text-center"}>{tech.technicianName.slice(0, 4)}</div>
<div className={"text-sm font-semibold mt-1"}>{tech.serviceCount}</div></div>))}</div></CardContent></Card>
<Card className={"chart-card"}><CardHeader ><div className={"flex items-center gap-2 text-base font-semibold"}><Money className={"w-5 h-5 text-blue-500"} />
<span >技师收入贡献</span></div></CardHeader>
<CardContent className={"p-4"}><div className={"flex items-end justify-around h-[200px] gap-4 py-5"}>{(performanceData.value?.technicians.slice(0, 8))?.map((tech) => (<div className={"flex flex-col items-center flex-1"} key={tech.technicianName}><div className={"w-10 h-[150px] bg-gray-100 rounded flex items-end justify-center"}><div className={"w-full bg-gradient-to-t from-green-500 to-green-400 rounded-t transition-all duration-300 min-h-1"} style={[{ height: `${Math.min((Number(tech.revenueContribution) / (Number(performanceData.technicians[0]?.revenueContribution) || 1)) * 150, 150)}px` }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></div>
<div className={"mt-2 text-xs text-gray-500 text-center"}>{tech.technicianName.slice(0, 4)}</div>
<div className={"text-sm font-semibold mt-1"}>¥
{Number(tech.revenueContribution).toFixed(0)}</div></div>))}</div></CardContent></Card></div>) : null}
<Card className={"table-card mb-4"}><CardHeader ><div className={"flex items-center gap-2 text-base font-semibold"}><TrendCharts className={"w-5 h-5 text-blue-500"} />
<span >技师绩效明细</span></div></CardHeader>
<CardContent className={"p-0"}><div className={"overflow-x-auto"}><table className={"w-full"}><thead className={"bg-gray-50"}><tr ><th className={"px-4 py-3 text-left text-sm font-medium text-gray-600 w-20"}>排名</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-600 min-w-[120px]"}>技师</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-600 w-[100px]"}>服务量</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-600 w-[150px]"}>收入贡献</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-600 w-[120px]"}>平均评分</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-600 w-[100px]"}>完成率</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-600"}>绩效进度</th></tr></thead>
<tbody >{(performanceData.value?.technicians)?.map((tech, index) => (<tr className={"border-b hover:bg-gray-50"} key={index}><td className={"px-4 py-3"}><Badge className={"text-xs"} variant={index < 3 ? 'destructive' : 'secondary'}>{index + 1}</Badge></td>
<td className={"px-4 py-3 text-sm"}>{tech.technicianName}</td>
<td className={"px-4 py-3 text-sm"}>{tech.serviceCount}</td>
<td className={"px-4 py-3 text-sm font-semibold text-green-500"}>¥
{(Number(tech.revenueContribution) || 0).toFixed(2)}</td>
<td className={"px-4 py-3"}><div className={"flex items-center gap-1"}>{(getStars(tech.averageRating))?.map((star, i) => (<Star key={i} className={cn("w-4 h-4", star ? 'text-yellow-500 fill-current' : 'text-gray-300')} />))}
<span className={"ml-1 text-xs text-gray-500"}>{tech.averageRating.toFixed(1)}</span></div></td>
<td className={"px-4 py-3 text-sm"}>{(tech.completionRate || 0).toFixed(1)}
%</td>
<td className={"px-4 py-3"}><div className={"w-full h-3 bg-gray-200 rounded-full overflow-hidden"}><div className={cn("h-full rounded-full transition-all", getProgressColor(tech.averageRating))} style={[{ width: `${tech.completionRate || 0}%` }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></div></td></tr>))}
{!performanceData.value?.technicians?.length ? (<tr ><td className={"px-4 py-8 text-center text-gray-500"} colSpan={"7"}>暂无数据</td></tr>) : null}</tbody></table></div></CardContent></Card>
<Card className={"update-card"}><CardContent className={"p-4"}><div className={"flex items-center gap-2 text-sm text-gray-600"}><Calendar className={"w-4 h-4 text-green-500"} />
<span >数据更新时间：
{dayjs().format('YYYY-MM-DD HH:mm:ss')}</span></div></CardContent></Card></div>
    ) }
  })
  return __vm.__jsx()
}

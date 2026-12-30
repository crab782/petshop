// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/pms-analysis/popularity.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, computed, onMounted, watch } from '@/migration/compat'
import { Download, TrendCharts, Fire, Calendar, Ranking, Money } from '@/migration/compat/icons'
import { getPopularityAnalysis, exportAnalysisReport } from '@/api/pms/pmsAnalysis'
import { useAsync } from '@/migration/compat/composables'
import dayjs from 'dayjs'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { toast } from 'sonner'
import './popularity.migrated.css'

export const Popularity = PopularityPage
export default function PopularityPage() {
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

    return { __jsx: () => (
<div className={"vs-4mrwwm popularity-analysis p-0"}><Card className={"title-card mb-4"}><CardHeader ><div className={"flex justify-between items-center"}><div className={"flex items-center gap-3"}><Fire className={"w-6 h-6 text-red-500"} />
<span className={"text-xl font-semibold"}>项目热度分析</span></div>
<Button className={"bg-green-500 hover:bg-green-600 text-white"} variant={"default"} disabled={exportLoading.value} onClick={handleExport}><Download className={"w-4 h-4 mr-2"} />
 
{exportLoading.value ? '导出中...' : '导出 Excel'}</Button></div></CardHeader></Card>
<Card className={"filter-card mb-4"}><CardContent className={"p-4"}><div className={"flex items-center gap-6 flex-wrap"}><div className={"flex items-center gap-2"}><span className={"text-sm text-gray-600 font-medium"}>时间筛选：</span>
<div className={"flex"}>{(timeButtons)?.map((btn) => (<button key={btn.value} onClick={(e) => { handleTimeTypeChange(btn.value as TimeType) }} className={cn("", [
                  'px-3 py-1.5 text-xs border transition-colors',
                  timeType.value === btn.value 
                    ? 'bg-red-500 text-white border-red-500' 
                    : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                ])}>{btn.label}</button>))}</div>
{timeType.value === 'custom' ? (<div className={"flex gap-2 ml-2"}><input className={"px-2 py-1.5 border rounded text-xs"} type={"date"} value={customDateRange.value?.start ?? ''} onChange={(e) => { customDateRange.value.start = e.target.value }} onChange={handleCustomDateChange} />
<span className={"text-xs text-gray-500"}>至</span>
<input className={"px-2 py-1.5 border rounded text-xs"} type={"date"} value={customDateRange.value?.end ?? ''} onChange={(e) => { customDateRange.value.end = e.target.value }} onChange={handleCustomDateChange} /></div>) : null}</div></div></CardContent></Card>
{loading.value ? (<div className={"flex justify-center items-center py-8"}><div className={"animate-spin rounded-full h-8 w-8 border-b-2 border-red-500"} /></div>) : ((popularityData.value?.services?.length ? (<div ><div className={"grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4"}><Card className={"chart-card"}><CardHeader ><div className={"flex items-center gap-2 text-base font-semibold"}><Fire className={"w-5 h-5 text-red-500"} />
<span >服务项目热度排行</span></div></CardHeader>
<CardContent className={"p-4"}><div className={"space-y-4"}>{(popularityData.value?.services.slice(0, 8))?.map((service) => (<div className={"flex items-center gap-4"} key={service.serviceName}><span className={"w-[60px] text-sm text-gray-600"}>{service.serviceName.slice(0, 8)}</span>
<div className={"flex-1 h-5 bg-gray-200 rounded-full overflow-hidden"}><div className={"h-full rounded-full transition-all bg-gradient-to-r from-red-500 via-yellow-500 to-blue-500"} style={[{ width: `${(service.popularityScore / 10) * 100}%` }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></div>
<span className={"text-sm font-semibold w-[60px] text-right"}>{service.popularityScore.toFixed(1)}</span></div>))}</div></CardContent></Card>
<Card className={"chart-card"}><CardHeader ><div className={"flex items-center gap-2 text-base font-semibold"}><Ranking className={"w-5 h-5 text-red-500"} />
<span >预约量统计</span></div></CardHeader>
<CardContent className={"p-4"}>{popularityData.value?.services.length ? (<div className={"flex items-end justify-around h-[200px] gap-4 py-5"}>{(popularityData.value?.services.slice(0, 8))?.map((service) => (<div className={"flex flex-col items-center flex-1"} key={service.serviceName}><div className={"w-10 h-[150px] bg-gray-100 rounded flex items-end justify-center"}><div className={"w-full bg-gradient-to-t from-blue-500 to-blue-400 rounded-t transition-all duration-300 min-h-1"} style={[{ height: `${Math.min((service.appointmentCount / (popularityData.services[0]?.appointmentCount || 1)) * 150, 150)}px` }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></div>
<div className={"mt-2 text-xs text-gray-500 text-center"}>{service.serviceName.slice(0, 6)}</div>
<div className={"text-sm font-semibold mt-1"}>{service.appointmentCount}</div></div>))}</div>) : (<div className={"flex justify-center items-center h-[200px] text-gray-500"}>暂无数据</div>)}
null</CardContent></Card></div></div>) : null))}
{popularityData.value?.services?.length ? (<div ><div className={"grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4"}><Card className={"chart-card"}><CardHeader ><div className={"flex items-center gap-2 text-base font-semibold"}><Fire className={"w-5 h-5 text-red-500"} />
<span >服务项目热度排行</span></div></CardHeader>
<CardContent className={"p-4"}><div className={"space-y-4"}>{(popularityData.value?.services.slice(0, 8))?.map((service) => (<div className={"flex items-center gap-4"} key={service.serviceName}><span className={"w-[60px] text-sm text-gray-600"}>{service.serviceName.slice(0, 8)}</span>
<div className={"flex-1 h-5 bg-gray-200 rounded-full overflow-hidden"}><div className={"h-full rounded-full transition-all bg-gradient-to-r from-red-500 via-yellow-500 to-blue-500"} style={[{ width: `${(service.popularityScore / 10) * 100}%` }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></div>
<span className={"text-sm font-semibold w-[60px] text-right"}>{service.popularityScore.toFixed(1)}</span></div>))}</div></CardContent></Card>
<Card className={"chart-card"}><CardHeader ><div className={"flex items-center gap-2 text-base font-semibold"}><Ranking className={"w-5 h-5 text-red-500"} />
<span >预约量统计</span></div></CardHeader>
<CardContent className={"p-4"}>{popularityData.value?.services.length ? (<div className={"flex items-end justify-around h-[200px] gap-4 py-5"}>{(popularityData.value?.services.slice(0, 8))?.map((service) => (<div className={"flex flex-col items-center flex-1"} key={service.serviceName}><div className={"w-10 h-[150px] bg-gray-100 rounded flex items-end justify-center"}><div className={"w-full bg-gradient-to-t from-blue-500 to-blue-400 rounded-t transition-all duration-300 min-h-1"} style={[{ height: `${Math.min((service.appointmentCount / (popularityData.services[0]?.appointmentCount || 1)) * 150, 150)}px` }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></div>
<div className={"mt-2 text-xs text-gray-500 text-center"}>{service.serviceName.slice(0, 6)}</div>
<div className={"text-sm font-semibold mt-1"}>{service.appointmentCount}</div></div>))}</div>) : (<div className={"flex justify-center items-center h-[200px] text-gray-500"}>暂无数据</div>)}
null</CardContent></Card></div></div>) : null}
<Card className={"table-card mb-4"}><CardHeader ><div className={"flex items-center gap-2 text-base font-semibold"}><TrendCharts className={"w-5 h-5 text-red-500"} />
<span >项目热度明细</span></div></CardHeader>
<CardContent className={"p-0"}><div className={"overflow-x-auto"}><table className={"w-full"}><thead className={"bg-gray-50"}><tr ><th className={"px-4 py-3 text-left text-sm font-medium text-gray-600 w-[120px]"}>热度排名</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-600 min-w-[150px]"}>服务名称</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-600 w-[100px]"}>预约量</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-600 w-[150px]"}>收入</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-600 w-[100px]"}>复购率</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-600 w-[100px]"}>热度评分</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-600"}>热度进度</th></tr></thead>
<tbody >{(popularityData.value?.services)?.map((service) => (<tr className={"border-b hover:bg-gray-50"} key={service.serviceName}><td className={"px-4 py-3"}><Badge className={"text-xs"} variant={service.ranking <= 3 ? 'destructive' : 'secondary'}> NO.
{service.ranking}</Badge></td>
<td className={"px-4 py-3 text-sm"}>{service.serviceName}</td>
<td className={"px-4 py-3 text-sm"}>{service.appointmentCount}</td>
<td className={"px-4 py-3 text-sm font-semibold text-green-500"}>¥
{(Number(service.revenue) || 0).toFixed(2)}</td>
<td className={"px-4 py-3 text-sm"}>{(service.repeatRate || 0).toFixed(1)}
%</td>
<td className={"px-4 py-3 text-sm font-semibold text-red-500"}>{(service.popularityScore || 0).toFixed(1)}</td>
<td className={"px-4 py-3"}><div className={"w-full h-3 bg-gray-200 rounded-full overflow-hidden"}><div className={cn("h-full rounded-full transition-all", getBarColor(service.ranking))} style={[{ width: `${(service.popularityScore || 0) * 10}%` }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></div></td></tr>))}
{!popularityData.value?.services?.length ? (<tr ><td className={"px-4 py-8 text-center text-gray-500"} colSpan={"7"}>暂无数据</td></tr>) : null}</tbody></table></div></CardContent></Card>
<Card className={"update-card"}><CardContent className={"p-4"}><div className={"flex items-center gap-2 text-sm text-gray-600"}><Calendar className={"w-4 h-4 text-green-500"} />
<span >数据更新时间：
{dayjs().format('YYYY-MM-DD HH:mm:ss')}</span></div></CardContent></Card></div>
    ) }
  })
  return __vm.__jsx()
}

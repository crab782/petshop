// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/pms-analysis/service-volume.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, computed, onMounted, watch } from '@/migration/compat'
import { Download, TrendCharts, PieChart, Trophy, Calendar } from '@/migration/compat/icons'
import { getServiceVolume, exportAnalysisReport } from '@/api/pms/pmsAnalysis'
import { useAsync } from '@/migration/compat/composables'
import dayjs from 'dayjs'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { toast } from 'sonner'
import './service-volume.migrated.css'

export const ServiceVolume = ServiceVolumePage
export default function ServiceVolumePage() {
  const __vm = useCompatSetup(() => {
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

    return { __jsx: () => (
<div className={"vs-t5bvd service-volume-analysis p-0"}><Card className={"title-card mb-4"}><CardHeader ><div className={"flex justify-between items-center"}><div className={"flex items-center gap-3"}><TrendCharts className={"w-6 h-6 text-blue-500"} />
<span className={"text-xl font-semibold"}>服务量分析</span></div>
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
<input className={"px-2 py-1.5 border rounded text-xs"} type={"date"} value={customDateRange.value?.end ?? ''} onChange={(e) => { customDateRange.value.end = e.target.value }} onChange={handleCustomDateChange} /></div>) : null}</div>
<div className={"flex items-center gap-2"}><span className={"text-sm text-gray-600 font-medium"}>分组方式：</span>
<div className={"flex"}>{(groupButtons)?.map((btn) => (<button key={btn.value} onClick={(e) => { handleGroupChange(btn.value as GroupByType) }} className={cn("", [
                  'px-3 py-1.5 text-xs border transition-colors',
                  groupBy.value === btn.value 
                    ? 'bg-blue-500 text-white border-blue-500' 
                    : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                ])}>{btn.label}</button>))}</div></div></div></CardContent></Card>
{loading.value ? (<div className={"flex justify-center items-center py-8"}><div className={"animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"} /></div>) : (<div className={"grid grid-cols-1 md:grid-cols-4 gap-4 mb-4"}><Card className={"stat-card"}><CardContent className={"p-5 text-center"}><div className={"text-sm text-gray-500 mb-3"}>总服务量</div>
<div className={"text-2xl font-semibold"}>{statsData.value?.totalVolume || 0}</div></CardContent></Card>
<Card className={"stat-card"}><CardContent className={"p-5 text-center"}><div className={"text-sm text-gray-500 mb-3"}>已完成</div>
<div className={"text-2xl font-semibold text-green-500"}>{statsData.value?.completedVolume || 0}</div></CardContent></Card>
<Card className={"stat-card"}><CardContent className={"p-5 text-center"}><div className={"text-sm text-gray-500 mb-3"}>已取消</div>
<div className={"text-2xl font-semibold text-red-500"}>{statsData.value?.cancelledVolume || 0}</div></CardContent></Card>
<Card className={"stat-card"}><CardContent className={"p-5 text-center"}><div className={"text-sm text-gray-500 mb-3"}>完成率</div>
<div className={"text-2xl font-semibold text-yellow-500"}>{(statsData.value?.completionRate || 0).toFixed(1)}
%</div></CardContent></Card></div>)}
null
<div className={"grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4"}><Card className={"chart-card"}><CardHeader ><div className={"flex items-center gap-2 text-base font-semibold"}><PieChart className={"w-5 h-5 text-blue-500"} />
<span >{groupBy.value === 'service' ? '服务项目占比' : '技师服务量占比'}</span></div></CardHeader>
<CardContent className={"p-4"}><div className={"h-[300px] flex items-center justify-center"}>{groupBy.value === 'service' && statsData.value?.serviceBreakdown?.length ? (<div className={"w-full"}>{(statsData.value?.serviceBreakdown.slice(0, 5))?.map((item, index) => (<div className={"flex items-center py-2.5 gap-3"} key={item.serviceName}><span className={"w-3 h-3 rounded-full"} style={[{ backgroundColor: ['#409eff', '#67c23a', '#e6a23c', '#f56c6c', '#909399'][index] }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} />
<span className={"flex-1 text-sm"}>{item.serviceName}</span>
<span className={"text-sm font-semibold"}>{item.volume}</span></div>))}</div>) : ((groupBy.value === 'technician' && statsData.value?.technicianBreakdown?.length ? (<div className={"w-full"}>{(statsData.value?.technicianBreakdown.slice(0, 5))?.map((item, index) => (<div className={"flex items-center py-2.5 gap-3"} key={item.technicianName}><span className={"w-3 h-3 rounded-full"} style={[{ backgroundColor: ['#409eff', '#67c23a', '#e6a23c', '#f56c6c', '#909399'][index] }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} />
<span className={"flex-1 text-sm"}>{item.technicianName}</span>
<span className={"text-sm font-semibold"}>{item.volume}</span></div>))}</div>) : (<div className={"text-gray-500"}>暂无数据</div>)))}
{groupBy.value === 'technician' && statsData.value?.technicianBreakdown?.length ? (<div className={"w-full"}>{(statsData.value?.technicianBreakdown.slice(0, 5))?.map((item, index) => (<div className={"flex items-center py-2.5 gap-3"} key={item.technicianName}><span className={"w-3 h-3 rounded-full"} style={[{ backgroundColor: ['#409eff', '#67c23a', '#e6a23c', '#f56c6c', '#909399'][index] }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} />
<span className={"flex-1 text-sm"}>{item.technicianName}</span>
<span className={"text-sm font-semibold"}>{item.volume}</span></div>))}</div>) : (<div className={"text-gray-500"}>暂无数据</div>)}
null</div></CardContent></Card>
<Card className={"chart-card"}><CardHeader ><div className={"flex items-center gap-2 text-base font-semibold"}><TrendCharts className={"w-5 h-5 text-blue-500"} />
<span >服务量趋势</span></div></CardHeader>
<CardContent className={"p-4"}>{trendData.value?.length > 0 ? (<div className={"flex items-end justify-around h-[200px] gap-4 py-5"}>{(trendData.value)?.map((item) => (<div className={"flex flex-col items-center flex-1"} key={item.date}><div className={"w-10 h-[150px] bg-gray-100 rounded flex items-end justify-center"}><div className={"w-full bg-gradient-to-t from-blue-500 to-blue-400 rounded-t transition-all duration-300 min-h-1"} style={[{ height: `${(item.count / maxTrendValue) * 150}px` }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></div>
<div className={"mt-2 text-xs text-gray-500"}>{item.label}</div>
<div className={"text-sm font-semibold mt-1"}>{item.count}</div></div>))}</div>) : (<div className={"flex justify-center items-center h-[200px] text-gray-500"}>暂无趋势数据</div>)}
null</CardContent></Card></div>
<Card className={"table-card mb-4"}><CardHeader ><div className={"flex items-center gap-2 text-base font-semibold"}><Trophy className={"w-5 h-5 text-blue-500"} />
<span >{groupBy.value === 'service' ? '服务项目明细' : '技师服务明细'}</span></div></CardHeader>
<CardContent className={"p-0"}><div className={"overflow-x-auto"}><table className={"w-full"}><thead className={"bg-gray-50"}><tr ><th className={"px-4 py-3 text-left text-sm font-medium text-gray-600 w-20"}>排名</th>
<th className={cn("px-4 py-3 text-left text-sm font-medium text-gray-600", { 'min-w-[150px]': true })}>{groupBy.value === 'service' ? '服务名称' : '技师'}</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-600 w-[120px]"}>服务量</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-600 w-[120px]"}>占比</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-600"}>进度条</th></tr></thead>
<tbody >{((groupBy.value === 'service' ? statsData.value?.serviceBreakdown : statsData.value?.technicianBreakdown) || [])?.map((row, index) => (<tr className={"border-b hover:bg-gray-50"} key={index}><td className={"px-4 py-3"}><Badge className={"text-xs"} variant={index < 3 ? 'destructive' : 'secondary'}>{index + 1}</Badge></td>
<td className={"px-4 py-3 text-sm"}>{groupBy.value === 'service' ? row.serviceName : row.technicianName}</td>
<td className={"px-4 py-3 text-sm"}>{row.volume}</td>
<td className={"px-4 py-3 text-sm"}>{(row.percentage || 0).toFixed(1)}
%</td>
<td className={"px-4 py-3"}><div className={"w-full h-3 bg-gray-200 rounded-full overflow-hidden"}><div className={"h-full rounded-full transition-all"} style={[{ width: `${row.percentage || 0}%`, backgroundColor: groupBy.value === 'service' ? '#409eff' : '#67c23a' }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></div></td></tr>))}
{!(groupBy.value === 'service' ? statsData.value?.serviceBreakdown?.length : statsData.value?.technicianBreakdown?.length) ? (<tr ><td className={"px-4 py-8 text-center text-gray-500"} colSpan={"5"}>暂无数据</td></tr>) : null}</tbody></table></div></CardContent></Card>
<Card className={"update-card"}><CardContent className={"p-4"}><div className={"flex items-center gap-2 text-sm text-gray-600"}><Calendar className={"w-4 h-4 text-green-500"} />
<span >数据更新时间：
{dayjs().format('YYYY-MM-DD HH:mm:ss')}</span></div></CardContent></Card></div>
    ) }
  })
  return __vm.__jsx()
}

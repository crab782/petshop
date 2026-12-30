// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/pms-analysis/revenue.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, computed, onMounted, watch } from '@/migration/compat'
import { Download, TrendCharts, PieChart, Money, ShoppingCart, Calendar, ArrowUp, ArrowDown } from '@/migration/compat/icons'
import { getRevenueAnalysis, exportAnalysisReport } from '@/api/pms/pmsAnalysis'
import { useAsync } from '@/migration/compat/composables'
import dayjs from 'dayjs'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { toast } from 'sonner'
import './revenue.migrated.css'

export const Revenue = RevenuePage
export default function RevenuePage() {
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
  data: revenueData, 
  loading, 
  error, 
  execute: fetchRevenue 
} = useAsync(() => getRevenueAnalysis(query.value))

watch(error, (newError) => {
  if (newError) {
    toast.error('获取营收分析失败')
  }
})

const handleTimeTypeChange = (val: TimeType) => {
  timeType.value = val
  if (val !== 'custom') {
    fetchRevenue()
  }
}

const handleCustomDateChange = () => {
  if (timeType.value === 'custom' && customDateRange.value) {
    fetchRevenue()
  }
}

const handleExport = async () => {
  if (!revenueData.value) {
    toast.warning('没有可导出的数据')
    return
  }
  exportLoading.value = true
  try {
    const blob = await exportAnalysisReport({
      startDate: query.value.startDate,
      endDate: query.value.endDate,
      exportType: 'revenue',
      includeServiceBreakdown: true,
      includeTechnicianBreakdown: true,
      includeTrendAnalysis: true
    })
    const url = window.URL.createObjectURL(new Blob([blob]))
    const link = document.createElement('a')
    link.href = url
    link.download = `营收分析_${dayjs().format('YYYY-MM-DD')}.txt`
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

const revenueTrendData = computed(() => {
  if (!revenueData.value?.dailyRevenue) return []
  const items = Object.entries(revenueData.value.dailyRevenue).slice(-7)
  return items.map(([date, amount]) => ({
    date,
    amount: Number(amount),
    label: dayjs(date).format('MM-DD')
  }))
})

const maxRevenueValue = computed(() => {
  if (!revenueTrendData.value.length) return 1
  return Math.max(...revenueTrendData.value.map(item => item.amount), 1)
})

const growthRate = computed(() => {
  if (!revenueData.value || !revenueData.value.dailyRevenue) return { value: 0, isPositive: true }
  const values = Object.values(revenueData.value.dailyRevenue)
  if (values.length < 2) return { value: 0, isPositive: true }
  
  const last = Number(values[values.length - 1])
  const prev = Number(values[values.length - 2])
  
  if (prev === 0) return { value: 0, isPositive: true }
  
  const rate = ((last - prev) / prev) * 100
  return {
    value: Math.abs(rate).toFixed(1),
    isPositive: rate >= 0
  }
})

const compositionData = computed(() => {
  if (!revenueData.value?.serviceBreakdown) return []
  return revenueData.value.serviceBreakdown.slice(0, 6)
})

const compositionTotal = computed(() => {
  return compositionData.value.reduce((sum, item) => sum + Number(item.revenue), 0)
})

onMounted(() => {
  fetchRevenue()
})

    return { __jsx: () => (
<div className={"vs-nduf7t revenue-analysis p-0"}><Card className={"title-card mb-4"}><CardHeader ><div className={"flex justify-between items-center"}><div className={"flex items-center gap-3"}><Money className={"w-6 h-6 text-green-500"} />
<span className={"text-xl font-semibold"}>营收分析</span></div>
<Button className={"bg-green-500 hover:bg-green-600 text-white"} variant={"default"} disabled={exportLoading.value} onClick={handleExport}><Download className={"w-4 h-4 mr-2"} />
 
{exportLoading.value ? '导出中...' : '导出 Excel'}</Button></div></CardHeader></Card>
<Card className={"filter-card mb-4"}><CardContent className={"p-4"}><div className={"flex items-center gap-6 flex-wrap"}><div className={"flex items-center gap-2"}><span className={"text-sm text-gray-600 font-medium"}>时间筛选：</span>
<div className={"flex"}>{(timeButtons)?.map((btn) => (<button key={btn.value} onClick={(e) => { handleTimeTypeChange(btn.value as TimeType) }} className={cn("", [
                  'px-3 py-1.5 text-xs border transition-colors',
                  timeType.value === btn.value 
                    ? 'bg-green-500 text-white border-green-500' 
                    : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                ])}>{btn.label}</button>))}</div>
{timeType.value === 'custom' ? (<div className={"flex gap-2 ml-2"}><input className={"px-2 py-1.5 border rounded text-xs"} type={"date"} value={customDateRange.value?.start ?? ''} onChange={(e) => { customDateRange.value.start = e.target.value }} onChange={handleCustomDateChange} />
<span className={"text-xs text-gray-500"}>至</span>
<input className={"px-2 py-1.5 border rounded text-xs"} type={"date"} value={customDateRange.value?.end ?? ''} onChange={(e) => { customDateRange.value.end = e.target.value }} onChange={handleCustomDateChange} /></div>) : null}</div></div></CardContent></Card>
{loading.value ? (<div className={"flex justify-center items-center py-8"}><div className={"animate-spin rounded-full h-8 w-8 border-b-2 border-green-500"} /></div>) : (<div className={"grid grid-cols-1 md:grid-cols-4 gap-4 mb-4"}><Card className={"stat-card"}><CardContent className={"p-5 flex items-center gap-4"}><div className={"w-[64px] h-[64px] rounded-xl bg-gradient-to-br from-green-500 to-green-400 flex items-center justify-center flex-shrink-0"}><Money className={"w-8 h-8 text-white"} /></div>
<div className={"flex-1"}><div className={"text-sm text-gray-500 mb-2"}>总收入</div>
<div className={"text-2xl font-semibold"}>¥
{(revenueData.value?.totalRevenue || 0).toFixed(2)}</div>
<div className={"text-xs text-gray-600 mt-2"}>服务收入 ¥
{(revenueData.value?.serviceRevenue || 0).toFixed(2)}</div></div></CardContent></Card>
<Card className={"stat-card"}><CardContent className={"p-5 flex items-center gap-4"}><div className={"w-[64px] h-[64px] rounded-xl bg-gradient-to-br from-blue-500 to-blue-400 flex items-center justify-center flex-shrink-0"}><ShoppingCart className={"w-8 h-8 text-white"} /></div>
<div className={"flex-1"}><div className={"text-sm text-gray-500 mb-2"}>订单数</div>
<div className={"text-2xl font-semibold"}>{revenueData.value?.totalOrders || 0}</div></div></CardContent></Card>
<Card className={"stat-card"}><CardContent className={"p-5 flex items-center gap-4"}><div className={"w-[64px] h-[64px] rounded-xl bg-gradient-to-br from-yellow-500 to-yellow-400 flex items-center justify-center flex-shrink-0"}><TrendCharts className={"w-8 h-8 text-white"} /></div>
<div className={"flex-1"}><div className={"text-sm text-gray-500 mb-2"}>平均客单价</div>
<div className={"text-2xl font-semibold"}>¥
{(revenueData.value?.averageOrderValue || 0).toFixed(2)}</div></div></CardContent></Card>
<Card className={"stat-card"}><CardContent className={"p-5 flex items-center gap-4"}><div className={cn("w-[64px] h-[64px] rounded-xl flex items-center justify-center flex-shrink-0", growthRate.value?.isPositive ? 'bg-gradient-to-br from-red-500 to-red-400' : 'bg-gradient-to-br from-red-600 to-red-500')}>{growthRate.value?.isPositive ? (<ArrowUp className={"w-8 h-8 text-white"} />) : (<ArrowDown className={"w-8 h-8 text-white"} />)}
null</div>
<div className={"flex-1"}><div className={"text-sm text-gray-500 mb-2"}>日环比</div>
<div className={cn("text-2xl font-semibold", growthRate.value?.isPositive ? 'text-green-500' : 'text-red-500')}>{growthRate.value?.isPositive ? '+' : '-'}
{growthRate.value?.value}
% </div></div></CardContent></Card></div>)}
null
<div className={"grid grid-cols-1 lg:grid-cols-5 gap-4 mb-4"}><Card className={"chart-card lg:col-span-3"}><CardHeader ><div className={"flex items-center gap-2 text-base font-semibold"}><TrendCharts className={"w-5 h-5 text-green-500"} />
<span >营收趋势</span></div></CardHeader>
<CardContent className={"p-4"}>{revenueTrendData.value?.length > 0 ? (<div className={"flex items-end justify-around h-[200px] gap-4 py-5"}>{(revenueTrendData.value)?.map((item) => (<div className={"flex flex-col items-center flex-1"} key={item.date}><div className={"w-10 h-[150px] bg-gray-100 rounded flex items-end justify-center"}><div className={"w-full bg-gradient-to-t from-green-500 to-green-400 rounded-t transition-all duration-300 min-h-1"} style={[{ height: `${(item.amount / maxRevenueValue) * 150}px` }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></div>
<div className={"mt-2 text-xs text-gray-500"}>{item.label}</div>
<div className={"text-sm font-semibold mt-1"}>¥
{item.amount.toFixed(0)}</div></div>))}</div>) : (<div className={"flex justify-center items-center h-[200px] text-gray-500"}>暂无营收数据</div>)}
null</CardContent></Card>
<Card className={"chart-card lg:col-span-2"}><CardHeader ><div className={"flex items-center gap-2 text-base font-semibold"}><PieChart className={"w-5 h-5 text-green-500"} />
<span >收入构成</span></div></CardHeader>
<CardContent className={"p-4"}>{compositionData.value?.length ? (<div className={"space-y-3"}>{(compositionData.value)?.map((item, index) => (<div className={"flex items-center gap-3"} key={index}><span className={"w-3 h-3 rounded-full"} style={[{ backgroundColor: ['#409eff', '#67c23a', '#e6a23c', '#f56c6c', '#909399', '#a8a2a2'][index] }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} />
<span className={"flex-1 text-sm"}>{item.name}</span>
<span className={"text-sm font-semibold"}>¥
{Number(item.revenue).toFixed(2)}</span>
<span className={"text-sm text-gray-500 w-[60px] text-right"}>{item.percentage.toFixed(1)}
%</span></div>))}</div>) : (<div className={"flex justify-center items-center h-[200px] text-gray-500"}>暂无构成数据</div>)}
null</CardContent></Card></div>
<Card className={"table-card mb-4"}><CardHeader ><div className={"flex items-center gap-2 text-base font-semibold"}><Money className={"w-5 h-5 text-green-500"} />
<span >服务项目收入明细</span></div></CardHeader>
<CardContent className={"p-0"}><div className={"overflow-x-auto"}><table className={"w-full"}><thead className={"bg-gray-50"}><tr ><th className={"px-4 py-3 text-left text-sm font-medium text-gray-600 w-20"}>排名</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-600 min-w-[150px]"}>服务名称</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-600 w-[100px]"}>订单数</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-600 w-[150px]"}>收入</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-600 w-[100px]"}>占比</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-600"}>收入进度</th></tr></thead>
<tbody >{(revenueData.value?.serviceBreakdown)?.map((row, index) => (<tr className={"border-b hover:bg-gray-50"} key={index}><td className={"px-4 py-3"}><Badge className={"text-xs"} variant={index < 3 ? 'destructive' : 'secondary'}>{index + 1}</Badge></td>
<td className={"px-4 py-3 text-sm"}>{row.name}</td>
<td className={"px-4 py-3 text-sm"}>{row.orderCount}</td>
<td className={"px-4 py-3 text-sm font-semibold text-green-500"}>¥
{(Number(row.revenue) || 0).toFixed(2)}</td>
<td className={"px-4 py-3 text-sm"}>{(row.percentage || 0).toFixed(1)}
%</td>
<td className={"px-4 py-3"}><div className={"w-full h-3 bg-gray-200 rounded-full overflow-hidden"}><div className={"h-full rounded-full transition-all bg-green-500"} style={[{ width: `${row.percentage || 0}%` }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></div></td></tr>))}
{!revenueData.value?.serviceBreakdown?.length ? (<tr ><td className={"px-4 py-8 text-center text-gray-500"} colSpan={"6"}>暂无数据</td></tr>) : null}</tbody></table></div></CardContent></Card>
<Card className={"update-card"}><CardContent className={"p-4"}><div className={"flex items-center gap-2 text-sm text-gray-600"}><Calendar className={"w-4 h-4 text-green-500"} />
<span >数据更新时间：
{dayjs().format('YYYY-MM-DD HH:mm:ss')}</span></div></CardContent></Card></div>
    ) }
  })
  return __vm.__jsx()
}

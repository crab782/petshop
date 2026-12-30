// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/stats-appointments/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ElCompat } from '@/migration/compat/element'
import { cn } from '@/lib/utils'
import { ref, computed, watch } from '@/migration/compat'
import { Calendar, Clock, Check, X, TrendingUp, PieChart, Star, Download, ArrowUp, ArrowDown } from '@/migration/compat/icons'
import { useAsync } from '@/migration/compat/composables'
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
} = useAsync<AppointmentStats>(async () => {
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
{timeType.value === 'custom' ? (<div className={"flex gap-2"}><input className={"px-3 py-2 border rounded-md text-sm"} type={"date"} value={customDateRange.value?.start ?? ''} onChange={(e) => { customDateRange.value.start = e.target.value }} onChange={handleCustomDateChange} />
<span className={"text-sm text-gray-500"}>至</span>
<input className={"px-3 py-2 border rounded-md text-sm"} type={"date"} value={customDateRange.value?.end ?? ''} onChange={(e) => { customDateRange.value.end = e.target.value }} onChange={handleCustomDateChange} /></div>) : null}
<Button className={"bg-green-500 hover:bg-green-600 text-white"} variant={"default"} disabled={exporting.value} onClick={handleExport}><Download className={"w-4 h-4 mr-2"} />
 
{exporting.value ? '导出中...' : '导出数据'}</Button></div></div></CardContent></Card>
{loading.value ? (<div className={"flex justify-center items-center py-8"}><div className={"animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"} /></div>) : (<div ><div className={"grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-5 mb-5"}><Card className={"stat-card hover:-translate-y-1 transition-all"}><CardContent className={"p-4"}><div className={"flex items-center gap-2"}><Calendar className={"w-7 h-7 text-blue-500"} />
<div ><div className={"text-xs text-gray-500"}>总预约数</div>
<div className={"text-2xl font-bold"}>{totalAppointments.value}</div></div></div></CardContent></Card>
<Card className={"stat-card hover:-translate-y-1 transition-all"}><CardContent className={"p-4"}><div className={"flex items-center gap-2"}><Clock className={"w-7 h-7 text-yellow-500"} />
<div ><div className={"text-xs text-gray-500"}>待处理数</div>
<div className={"text-2xl font-bold"}>{pendingAppointments.value}</div></div></div></CardContent></Card>
<Card className={"stat-card hover:-translate-y-1 transition-all"}><CardContent className={"p-4"}><div className={"flex items-center gap-2"}><Check className={"w-7 h-7 text-green-500"} />
<div ><div className={"text-xs text-gray-500"}>已完成数</div>
<div className={"text-2xl font-bold"}>{completedAppointments.value}</div></div></div></CardContent></Card>
<Card className={"stat-card hover:-translate-y-1 transition-all"}><CardContent className={"p-4"}><div className={"flex items-center gap-2"}><X className={"w-7 h-7 text-gray-500"} />
<div ><div className={"text-xs text-gray-500"}>取消数</div>
<div className={"text-2xl font-bold"}>{cancelledAppointments.value}</div></div></div></CardContent></Card>
<Card className={"stat-card hover:-translate-y-1 transition-all"}><CardContent className={"p-4"}><div className={"flex items-center gap-2"}><Check className={"w-7 h-7 text-green-500"} />
<div ><div className={"text-xs text-gray-500"}>完成率</div>
<div className={"text-2xl font-bold"}>{completionRate.value}
%</div></div></div></CardContent></Card>
<Card className={"stat-card hover:-translate-y-1 transition-all"}><CardContent className={"p-4"}><div className={"flex items-center gap-2"}><X className={"w-7 h-7 text-red-500"} />
<div ><div className={"text-xs text-gray-500"}>取消率</div>
<div className={"text-2xl font-bold"}>{cancellationRate.value}
%</div></div></div></CardContent></Card></div>
<div className={"grid grid-cols-1 md:grid-cols-7 gap-5 mb-5"}><Card className={"stat-card md:col-span-1 hover:-translate-y-1 transition-all"}><CardContent className={"p-4"}><div className={"flex items-center gap-2"}>{growthRate.value >= 0 ? (<ArrowUp className={"w-7 h-7"} style={[{ color: '#67c23a' }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} />) : (<ArrowDown className={"w-7 h-7"} style={[{ color: '#f56c6c' }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} />)}
null
<div ><div className={"text-xs text-gray-500"}>环比增长率</div>
<div className={"text-2xl font-bold"} style={[{ color: growthRate.value >= 0 ? '#67c23a' : '#f56c6c' }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}>{growthRate.value}
%</div></div></div></CardContent></Card></div>
<div className={"grid grid-cols-1 lg:grid-cols-5 gap-5 mb-5"}><Card className={"chart-card lg:col-span-3"}><CardHeader ><div className={"flex justify-between items-center"}><span className={"text-base font-semibold"}>预约趋势</span>
<ElCompat __tag="TrendCharts"></ElCompat></div></CardHeader>
<CardContent className={"p-0"}><div className={"overflow-x-auto"}><table className={"w-full"}><thead className={"bg-gray-50"}><tr ><th className={"px-4 py-3 text-left text-sm font-medium text-gray-600 w-[150px]"}>日期</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-600"}>预约数量</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-600 w-[100px]"}>完成数</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-600 w-[100px]"}>取消数</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-600 w-[120px]"}>完成率</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-600 w-[120px]"}>总金额</th></tr></thead>
<tbody >{((statsData.value?.trendData || []))?.map((row) => (<tr className={"border-b hover:bg-gray-50"} key={row.date}><td className={"px-4 py-3 text-sm"}>{row.date}</td>
<td className={"px-4 py-3 text-sm"}>{row.count}</td>
<td className={"px-4 py-3 text-sm"}>{statsData.value?.dailyStats?.[row.date]?.completedCount || 0}</td>
<td className={"px-4 py-3 text-sm"}>{statsData.value?.dailyStats?.[row.date]?.cancelledCount || 0}</td>
<td className={"px-4 py-3"}><div className={"flex items-center gap-2"}><div className={"flex-1 h-2.5 bg-gray-200 rounded-full overflow-hidden"}><div className={"h-full bg-blue-500 rounded-full transition-all"} style={[{ width: `${row.count > 0 ? Math.round(((statsData?.dailyStats?.[row.date]?.completedCount || 0) / row.count) * 100) : 0}%` }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></div>
<span className={"text-xs"}>{row.count > 0 ? Math.round(((statsData.value?.dailyStats?.[row.date]?.completedCount || 0) / row.count) * 100) : 0}
%</span></div></td>
<td className={"px-4 py-3 text-sm"}>¥
{(statsData.value?.dailyStats?.[row.date]?.totalRevenue || 0).toFixed(2)}</td></tr>))}
{!statsData.value?.trendData?.length ? (<tr ><td className={"px-4 py-8 text-center text-gray-500"} colSpan={"6"}>暂无趋势数据</td></tr>) : null}</tbody></table></div></CardContent></Card>
<Card className={"chart-card lg:col-span-2"}><CardHeader ><div className={"flex justify-between items-center"}><span className={"text-base font-semibold"}>预约来源分析</span>
<PieChart className={"w-5 h-5 text-blue-500"} /></div></CardHeader>
<CardContent className={"p-4"}>{statsData.value?.sourceData?.length ? (<div >{(statsData.value?.sourceData)?.map((item, index) => (<div className={"flex justify-between items-center py-3 border-b border-gray-100 last:border-b-0"} key={item.name}><div className={"flex items-center gap-2.5"}><span className={"w-3 h-3 rounded-full"} style={[{ backgroundColor: getSourceColor(index) }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} />
<span className={"text-sm text-gray-600"}>{item.name}</span></div>
<div className={"flex items-center gap-3"}><span className={"text-base font-semibold"}>{item.value}</span>
<span className={"text-sm text-gray-500 min-w-[40px] text-right"}>{getSourcePercent(item.value)}
%</span></div></div>))}</div>) : (<div className={"flex justify-center items-center h-40 text-gray-500"}>暂无来源数据</div>)}
null</CardContent></Card></div>
<div className={"grid grid-cols-1 lg:grid-cols-2 gap-5 mb-5"}><Card className={"chart-card"}><CardHeader ><div className={"flex justify-between items-center"}><span className={"text-base font-semibold"}>时段统计（预约高峰分析）</span>
<Clock className={"w-5 h-5 text-blue-500"} /></div></CardHeader>
<CardContent className={"p-4"}><>{peakHour.value ? (<div className={"text-center p-3 bg-green-50 rounded-lg mb-4"}><span className={"text-sm text-gray-600"}>预约高峰时段：</span>
<span className={"text-base font-semibold text-green-500 mx-2"}>{peakHour.value?.hour}
:00 - 
{peakHour.value?.hour + 1}
:00</span>
<span className={"text-sm text-gray-500"}>（
{peakHour.value?.count}
笔预约）</span></div>) : null}
<div className={"flex items-end justify-around h-40 py-2.5"}>{(hourDistribution.value)?.map((item) => (<div className={"flex flex-col items-center flex-1"} key={item.hour}><div className={"w-6 h-[120px] bg-gray-100 rounded flex items-end overflow-hidden"}><div className={"w-full bg-gradient-to-t from-blue-500 to-blue-400 rounded transition-all duration-300 min-h-1"} style={[{ height: `${getBarHeight(item.count)}%` }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></div>
<div className={"mt-2 text-[11px] text-gray-500"}>{item.hour}
时</div>
<div className={"text-xs text-gray-600 font-medium"}>{item.count}</div></div>))}</div></>
null</CardContent></Card>
<Card className={"chart-card"}><CardHeader ><div className={"flex justify-between items-center"}><span className={"text-base font-semibold"}>服务类型统计</span>
<Star className={"w-5 h-5 text-blue-500"} /></div></CardHeader>
<CardContent className={"p-4"}><>{(statsData.value?.sourceData)?.map((item, index) => (<div className={"flex items-center py-2.5 gap-3"} key={item.name}><div className={"flex items-center gap-2 min-w-[120px]"}><span className={"w-2.5 h-2.5 rounded-full"} style={[{ backgroundColor: getSourceColor(index) }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} />
<span className={"text-sm"}>{item.name}</span></div>
<div className={"flex-1 h-4 bg-gray-100 rounded overflow-hidden"}><div className={"h-full rounded transition-all duration-300 min-w-1"} style={[{ width: `${getSourcePercent(item.value)}%`, backgroundColor: getSourceColor(index) }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></div>
<div className={"text-sm text-gray-600 min-w-[60px] text-right"}>{item.value}
次</div></div>))}</>
null</CardContent></Card></div>
<Card className={"hot-services-card mb-5"}><CardHeader ><div className={"flex justify-between items-center"}><span className={"text-base font-semibold"}>热门服务统计</span>
<Star className={"w-5 h-5 text-blue-500"} /></div></CardHeader>
<CardContent className={"p-0"}><div className={"overflow-x-auto"}><table className={"w-full"}><thead className={"bg-gray-50"}><tr ><th className={"px-4 py-3 text-left text-sm font-medium text-gray-600"}>服务名称</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-600 w-[150px]"}>预约次数</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-600 w-[300px]"}>占比</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-600 w-[120px]"}>热度</th></tr></thead>
<tbody >{((statsData.value?.hotServices || []))?.map((row) => (<tr className={"border-b hover:bg-gray-50"} key={row.name}><td className={"px-4 py-3 text-sm"}>{row.name}</td>
<td className={"px-4 py-3 text-sm"}>{row.count}</td>
<td className={"px-4 py-3"}><div className={"flex items-center gap-2"}><div className={"flex-1 h-3 bg-gray-200 rounded-full overflow-hidden"}><div className={"h-full rounded-full transition-all"} style={[{ width: `${Math.min((row.count / (statsData?.totalCount || 1)) * 100, 100)}%`, backgroundColor: sourceColors[Math.floor(Math.random() * sourceColors.length)] }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></div>
<span className={"text-xs"}>{Math.min((row.count / (statsData.value?.totalCount || 1)) * 100, 100).toFixed(1)}
%</span></div></td>
<td className={"px-4 py-3"}><Badge className={"text-xs"} variant={row.count > 50 ? 'destructive' : row.count > 20 ? 'warning' : 'secondary'}>{row.count > 50 ? '热门' : row.count > 20 ? '一般' : '冷门'}</Badge></td></tr>))}
{!statsData.value?.hotServices?.length ? (<tr ><td className={"px-4 py-8 text-center text-gray-500"} colSpan={"4"}>暂无热门服务数据</td></tr>) : null}</tbody></table></div></CardContent></Card>
<Card className={"summary-card"}><CardHeader ><div className={"flex justify-between items-center"}><span className={"text-base font-semibold"}>数据摘要</span></div></CardHeader>
<CardContent className={"p-4"}><div className={"flex justify-around items-center py-5 flex-wrap gap-4"}><div className={"flex flex-col items-center gap-3"}><span className={"text-sm text-gray-600 font-medium"}>完成率</span>
<div className={"relative w-[100px] h-[100px]"}><svg className={"w-full h-full"} viewBox={"0 0 100 100"}><circle cx={"50"} cy={"50"} r={"45"} fill={"none"} stroke={"#e5e7eb"} strokeWidth={"12"} />
<circle cx={"50"} cy={"50"} r={"45"} fill={"none"} stroke={"#67c23a"} strokeWidth={"12"} strokeDasharray={`${completionRate * 2.83} 283`} strokeLinecap={"round"} transform={"rotate(-90 50 50)"} /></svg>
<div className={"absolute inset-0 flex items-center justify-center text-xl font-bold"}>{completionRate.value}
%</div></div></div>
<div className={"flex flex-col items-center gap-3"}><span className={"text-sm text-gray-600 font-medium"}>本周趋势</span>
<div className={"text-2xl font-bold text-blue-500"}>{statsData.value?.trendData?.length || 0}
 天有预约</div></div>
<div className={"flex flex-col items-center gap-3"}><span className={"text-sm text-gray-600 font-medium"}>最热服务</span>
<span className={"text-xl font-bold text-red-500"}>{statsData.value?.hotServices?.[0]?.name || '暂无'}</span></div>
<div className={"flex flex-col items-center gap-3"}><span className={"text-sm text-gray-600 font-medium"}>高峰时段</span>
{peakHour.value ? (<span className={"text-xl font-bold text-blue-500"}>{peakHour.value?.hour}
:00 - 
{peakHour.value?.hour + 1}
:00 </span>) : (<span className={"text-xl font-bold text-blue-500"}>暂无</span>)}
null</div></div></CardContent></Card></div>)}
null</div>
    ) }
  })
  return __vm.__jsx()
}

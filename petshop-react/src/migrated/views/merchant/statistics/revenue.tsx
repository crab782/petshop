// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/statistics/revenue.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, computed, onMounted, watch } from '@/migration/compat'
import { toast } from 'sonner'
import { Download, TrendingUp, DollarSign, ShoppingCart, Package, ArrowUpRight, ArrowDownRight, Trophy, Star } from '@/migration/compat/icons'
import { getMerchantRevenueStats, exportRevenueStats, type RevenueStats, type RevenueQuery, type RevenueOrderItem, type TopServiceItem, type TopProductItem } from '@/api/merchant/stats'
import { useAsync } from '@/migration/compat/composables'
import dayjs from 'dayjs'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { CardHeader } from '@/components/ui/card'
import { CardContent } from '@/components/ui/card'
import { CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Tabs } from '@/components/ui/tabs'
import { TabsList } from '@/components/ui/tabs'
import { TabsTrigger } from '@/components/ui/tabs'
import { TabsContent } from '@/components/ui/tabs'

export const Revenue = RevenuePage
export default function RevenuePage() {
  const __vm = useCompatSetup(() => {
type TimeType = 'today' | 'week' | 'month' | 'year' | 'custom'

const timeType = ref<TimeType>('month')
const customDateRange = ref<[Date, Date] | null>(null)
const exportLoading = ref(false)

const timeButtons = [
  { label: '今日', value: 'today' },
  { label: '本周', value: 'week' },
  { label: '本月', value: 'month' },
  { label: '本年', value: 'year' },
  { label: '自定义', value: 'custom' }
]

const query = computed<RevenueQuery>(() => {
  if (timeType.value === 'custom' && customDateRange.value) {
    return {
      type: 'custom',
      startDate: dayjs(customDateRange.value[0]).format('YYYY-MM-DD'),
      endDate: dayjs(customDateRange.value[1]).format('YYYY-MM-DD')
    }
  }
  return { type: timeType.value }
})

const { data: statsData, loading, error, execute: fetchStats } = useAsync<RevenueStats>(
  () => getMerchantRevenueStats(query.value)
)

watch(error, (newError) => {
  if (newError) {
    toast.error('获取营业额统计数据失败')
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

const trendItems = computed(() => {
  if (!statsData.value?.orderList) return []
  return statsData.value.orderList.slice(-7).map((item: RevenueOrderItem) => ({
    label: dayjs(item.date).format('MM-DD'),
    serviceValue: item.serviceAmount,
    productValue: item.productAmount,
    totalValue: item.totalAmount
  }))
})

const maxTrendValue = computed(() => {
  if (!trendItems.value.length) return 1
  return Math.max(...trendItems.value.map(item => item.totalValue), 1)
})

const compositionData = computed(() => {
  if (!statsData.value) return []
  const data = []
  if (statsData.value.serviceRevenue > 0) {
    data.push({
      name: '服务收入',
      value: statsData.value.serviceRevenue,
      color: '#3b82f6'
    })
  }
  if (statsData.value.productRevenue > 0) {
    data.push({
      name: '商品收入',
      value: statsData.value.productRevenue,
      color: '#22c55e'
    })
  }
  return data
})

const compositionPercentages = computed(() => {
  if (!statsData.value || statsData.value.totalRevenue === 0) return { service: 0, product: 0 }
  return {
    service: Math.round((statsData.value.serviceRevenue / statsData.value.totalRevenue) * 100),
    product: Math.round((statsData.value.productRevenue / statsData.value.totalRevenue) * 100)
  }
})

const growthRateDisplay = computed(() => {
  if (!statsData.value) return { value: 0, isPositive: true }
  const rate = statsData.value.growthRate || 0
  return {
    value: Math.abs(rate),
    isPositive: rate >= 0
  }
})

const handleExport = async () => {
  if (!statsData.value?.orderList?.length) {
    toast.warning('没有可导出的数据')
    return
  }
  exportLoading.value = true
  try {
    const blob = await exportRevenueStats(query.value)
    const url = window.URL.createObjectURL(new Blob([blob]))
    const link = document.createElement('a')
    link.href = url
    link.download = `营收统计_${dayjs().format('YYYY-MM-DD')}.xlsx`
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

onMounted(() => {
  fetchStats()
})

    return { __jsx: () => (
<div className={"vs-mi1849 stats-revenue p-6 space-y-6"}><Card ><CardHeader className={"flex flex-row items-center justify-between space-y-0 pb-6"}><CardTitle className={"text-2xl font-bold"}>营业额统计</CardTitle>
<Button variant={"outline"} disabled={!statsData.value?.orderList?.length} onClick={handleExport}><Download className={"mr-2 h-4 w-4"} />
 
{exportLoading.value ? '导出中...' : '导出 Excel'}</Button></CardHeader></Card>
<Card ><CardContent className={"p-4"}><div className={"flex flex-wrap items-center gap-3"}>{(timeButtons)?.map((btn) => (<Button key={btn.value} variant={timeType.value === btn.value ? 'default' : 'outline'} size={"sm"} onClick={(e) => { handleTimeTypeChange(btn.value as TimeType) }}>{btn.label}</Button>))}
{timeType.value === 'custom' ? (<div className={"flex items-center gap-2"}><input className={"flex h-9 rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"} type={"date"} value={customDateRange.value ?? ''} onChange={(e) => { customDateRange.value = e.target.value }} onChange={handleCustomDateChange} />
<span className={"text-sm text-muted-foreground"}>至</span>
<input className={"flex h-9 rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"} type={"date"} value={customDateRange.value ?? ''} onChange={(e) => { customDateRange.value = e.target.value }} onChange={handleCustomDateChange} /></div>) : null}</div></CardContent></Card>
{loading.value ? (<div className={"flex items-center justify-center py-12"}><svg className={"h-8 w-8 animate-spin text-primary"} xmlns={"http://www.w3.org/2000/svg"} fill={"none"} viewBox={"0 0 24 24"}><circle className={"opacity-25"} cx={"12"} cy={"12"} r={"10"} stroke={"currentColor"} strokeWidth={"4"} />
<path className={"opacity-75"} fill={"currentColor"} d={"M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"} /></svg>
<span className={"ml-3 text-muted-foreground"}>加载中...</span></div>) : (<div className={"grid gap-4 sm:grid-cols-2 lg:grid-cols-4"}><Card ><CardHeader className={"flex flex-row items-center justify-between space-y-0 pb-2"}><CardTitle className={"text-sm font-medium"}>本月总收入</CardTitle>
<DollarSign className={"h-4 w-4 text-muted-foreground"} /></CardHeader>
<CardContent ><div className={"text-2xl font-bold"}>¥
{(statsData.value?.totalRevenue || 0).toFixed(2)}</div>
{statsData.value?.lastPeriodRevenue ? (<div className={"flex items-center gap-1 mt-1"}>{growthRateDisplay.value?.isPositive ? (<ArrowUpRight className={"h-4 w-4 text-green-600"} />) : (<ArrowDownRight className={"h-4 w-4 text-red-600"} />)}
null
<span className={cn("text-xs font-medium", growthRateDisplay.value?.isPositive ? 'text-green-600' : 'text-red-600')}>{growthRateDisplay.value?.isPositive ? '+' : '-'}
{growthRateDisplay.value?.value}
% </span>
<span className={"text-xs text-muted-foreground"}>较上期</span></div>) : null}</CardContent></Card>
<Card ><CardHeader className={"flex flex-row items-center justify-between space-y-0 pb-2"}><CardTitle className={"text-sm font-medium"}>本月订单数</CardTitle>
<ShoppingCart className={"h-4 w-4 text-muted-foreground"} /></CardHeader>
<CardContent ><div className={"text-2xl font-bold"}>{statsData.value?.orderCount || 0}</div>
<div className={"flex gap-2 mt-1 text-xs text-muted-foreground"}><span >服务订单 
{statsData.value?.serviceOrderCount || 0}</span>
<span >商品订单 
{statsData.value?.productOrderCount || 0}</span></div></CardContent></Card>
<Card ><CardHeader className={"flex flex-row items-center justify-between space-y-0 pb-2"}><CardTitle className={"text-sm font-medium"}>平均客单价</CardTitle>
<TrendingUp className={"h-4 w-4 text-muted-foreground"} /></CardHeader>
<CardContent ><div className={"text-2xl font-bold"}>¥
{(statsData.value?.avgOrderValue || 0).toFixed(2)}</div></CardContent></Card>
<Card ><CardHeader className={"flex flex-row items-center justify-between space-y-0 pb-2"}><CardTitle className={"text-sm font-medium"}>环比增长率</CardTitle>
<TrendingUp className={"h-4 w-4 text-muted-foreground"} /></CardHeader>
<CardContent ><div className={cn("text-2xl font-bold", growthRateDisplay.value?.isPositive ? 'text-green-600' : 'text-red-600')}>{growthRateDisplay.value?.isPositive ? '+' : '-'}
{growthRateDisplay.value?.value}
% </div></CardContent></Card></div>)}
null
<div className={"grid gap-4 lg:grid-cols-3"}><Card className={"lg:col-span-2"}><CardHeader ><CardTitle className={"flex items-center gap-2"}><TrendingUp className={"h-5 w-5"} />
 营收趋势 </CardTitle></CardHeader>
<CardContent >{trendItems.value?.length > 0 ? (<div className={"space-y-4"}><div className={"flex gap-4 justify-center mb-6"}><div className={"flex items-center gap-2"}><div className={"w-3 h-3 rounded-sm bg-blue-500"} />
<span className={"text-sm text-muted-foreground"}>服务收入</span></div>
<div className={"flex items-center gap-2"}><div className={"w-3 h-3 rounded-sm bg-green-500"} />
<span className={"text-sm text-muted-foreground"}>商品收入</span></div></div>
<div className={"flex items-end justify-around h-[160px] gap-2"}>{(trendItems.value)?.map((item) => (<div className={"flex flex-col items-center flex-1"} key={item.label}><div className={"flex gap-1 items-end"}><div className={"w-4 bg-blue-500 rounded-t transition-all"} style={[{ height: `${(item.serviceValue / maxTrendValue) * 120}px`, minHeight: '4px' }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} />
<div className={"w-4 bg-green-500 rounded-t transition-all"} style={[{ height: `${(item.productValue / maxTrendValue) * 120}px`, minHeight: '4px' }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></div>
<div className={"text-xs text-muted-foreground mt-2"}>{item.label}</div>
<div className={"text-xs font-medium mt-1"}>¥
{item.totalValue.toFixed(0)}</div></div>))}</div></div>) : (<div className={"flex flex-col items-center justify-center py-12 text-muted-foreground"}><Package className={"h-12 w-12 mb-3"} />
<p >暂无趋势数据</p></div>)}
null</CardContent></Card>
<Card ><CardHeader ><CardTitle className={"flex items-center gap-2"}><DollarSign className={"h-5 w-5"} />
 营收构成 </CardTitle></CardHeader>
<CardContent >{compositionData.value?.length > 0 ? (<div className={"space-y-4"}><div className={"flex items-center gap-6"}><div className={"relative w-32 h-32"}><div className={"w-full h-full rounded-full"} style={[{
                    background: `conic-gradient(#3b82f6 0deg ${compositionPercentages.service * 3.6}deg, #22c55e ${compositionPercentages.service * 3.6}deg 360deg)`
                  }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} />
<div className={"absolute inset-0 flex items-center justify-center"}><div className={"w-20 h-20 bg-background rounded-full"} /></div></div>
<div className={"flex-1 space-y-3"}>{(compositionData.value)?.map((item) => (<div className={"flex items-center gap-3"} key={item.name}><div className={"w-3 h-3 rounded-sm"} style={[{ backgroundColor: item.color }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} />
<span className={"text-sm text-muted-foreground flex-1"}>{item.name}</span>
<span className={"text-sm font-bold"}>{compositionPercentages.value[item.name === '服务收入' ? 'service' : 'product']}
%</span></div>))}</div></div>
<div className={"space-y-3 pt-4 border-t"}><div className={"flex items-center gap-3"}><span className={"text-sm text-muted-foreground w-20"}>服务收入</span>
<div className={"flex-1 h-2 bg-muted rounded-full overflow-hidden"}><div className={"h-full bg-blue-500 rounded-full"} style={[{ width: `${compositionPercentages.service}%` }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></div>
<span className={"text-sm font-bold w-24 text-right"}>¥
{(statsData.value?.serviceRevenue || 0).toFixed(2)}</span></div>
<div className={"flex items-center gap-3"}><span className={"text-sm text-muted-foreground w-20"}>商品收入</span>
<div className={"flex-1 h-2 bg-muted rounded-full overflow-hidden"}><div className={"h-full bg-green-500 rounded-full"} style={[{ width: `${compositionPercentages.product}%` }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></div>
<span className={"text-sm font-bold w-24 text-right"}>¥
{(statsData.value?.productRevenue || 0).toFixed(2)}</span></div></div></div>) : (<div className={"flex flex-col items-center justify-center py-12 text-muted-foreground"}><Package className={"h-12 w-12 mb-3"} />
<p >暂无营收构成数据</p></div>)}
null</CardContent></Card></div>
<Card ><CardHeader ><CardTitle className={"flex items-center gap-2"}><ShoppingCart className={"h-5 w-5"} />
 营收统计明细 </CardTitle></CardHeader>
<CardContent >{statsData.value?.orderList?.length ? (<div className={"relative overflow-x-auto"}><table className={"w-full text-sm"}><thead className={"bg-muted"}><tr ><th className={"px-4 py-3 text-left font-medium"}>日期</th>
<th className={"px-4 py-3 text-left font-medium"}>服务收入</th>
<th className={"px-4 py-3 text-left font-medium"}>商品收入</th>
<th className={"px-4 py-3 text-right font-medium"}>总收入</th></tr></thead>
<tbody >{(statsData.value?.orderList)?.map((row) => (<tr className={"border-t hover:bg-muted/50"} key={row.date}><td className={"px-4 py-3"}>{dayjs(row.date).format('YYYY-MM-DD')}</td>
<td className={"px-4 py-3"}><span className={"text-blue-600 font-medium"}>¥
{(row as RevenueOrderItem).serviceAmount.toFixed(2)}</span></td>
<td className={"px-4 py-3"}><span className={"text-green-600 font-medium"}>¥
{(row as RevenueOrderItem).productAmount.toFixed(2)}</span></td>
<td className={"px-4 py-3 text-right font-bold"}><span >¥
{(row as RevenueOrderItem).totalAmount.toFixed(2)}</span></td></tr>))}</tbody></table></div>) : (<div className={"flex flex-col items-center justify-center py-12 text-muted-foreground"}><Package className={"h-12 w-12 mb-3"} />
<p >暂无营收明细数据</p></div>)}
null</CardContent></Card>
<div className={"grid gap-4 lg:grid-cols-2"}><Card ><CardHeader ><CardTitle className={"flex items-center gap-2"}><Star className={"h-5 w-5"} />
 Top 服务排行 </CardTitle></CardHeader>
<CardContent >{statsData.value?.topServices?.length ? (<div className={"relative overflow-x-auto"}><table className={"w-full text-sm"}><thead className={"bg-muted"}><tr ><th className={"px-4 py-3 text-left font-medium"}>排名</th>
<th className={"px-4 py-3 text-left font-medium"}>服务名称</th>
<th className={"px-4 py-3 text-left font-medium"}>订单数</th>
<th className={"px-4 py-3 text-right font-medium"}>收入</th></tr></thead>
<tbody >{(statsData.value?.topServices)?.map((row, index) => (<tr className={"border-t hover:bg-muted/50"} key={row.name}><td className={"px-4 py-3"}><Badge className={"text-xs px-2 py-1"} variant={index < 3 ? 'destructive' : 'secondary'}>{index + 1}</Badge></td>
<td className={"px-4 py-3"}>{row.name}</td>
<td className={"px-4 py-3"}>{row.orderCount}</td>
<td className={"px-4 py-3 text-right font-bold"}>¥
{(row as TopServiceItem).revenue.toFixed(2)}</td></tr>))}</tbody></table></div>) : (<div className={"flex flex-col items-center justify-center py-12 text-muted-foreground"}><Package className={"h-12 w-12 mb-3"} />
<p >暂无服务数据</p></div>)}
null</CardContent></Card>
<Card ><CardHeader ><CardTitle className={"flex items-center gap-2"}><Trophy className={"h-5 w-5"} />
 Top 商品排行 </CardTitle></CardHeader>
<CardContent >{statsData.value?.topProducts?.length ? (<div className={"relative overflow-x-auto"}><table className={"w-full text-sm"}><thead className={"bg-muted"}><tr ><th className={"px-4 py-3 text-left font-medium"}>排名</th>
<th className={"px-4 py-3 text-left font-medium"}>商品名称</th>
<th className={"px-4 py-3 text-left font-medium"}>订单数</th>
<th className={"px-4 py-3 text-right font-medium"}>收入</th></tr></thead>
<tbody >{(statsData.value?.topProducts)?.map((row, index) => (<tr className={"border-t hover:bg-muted/50"} key={row.name}><td className={"px-4 py-3"}><Badge className={"text-xs px-2 py-1"} variant={index < 3 ? 'destructive' : 'secondary'}>{index + 1}</Badge></td>
<td className={"px-4 py-3"}>{row.name}</td>
<td className={"px-4 py-3"}>{row.orderCount}</td>
<td className={"px-4 py-3 text-right font-bold"}>¥
{(row as TopProductItem).revenue.toFixed(2)}</td></tr>))}</tbody></table></div>) : (<div className={"flex flex-col items-center justify-center py-12 text-muted-foreground"}><Package className={"h-12 w-12 mb-3"} />
<p >暂无商品数据</p></div>)}
null</CardContent></Card></div></div>
    ) }
  })
  return __vm.__jsx()
}

// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/stats-revenue/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ElCompat } from '@/migration/compat/element'
import { cn } from '@/lib/utils'
import { ref, computed, onMounted, watch } from '@/migration/compat'
import { Download, TrendingUp, Banknote, ShoppingCart, Package, ArrowUp, ArrowDown, Trophy, Star } from '@/migration/compat/icons'
import { getMerchantRevenueStats, exportRevenueStats, type RevenueStats, type RevenueQuery, type RevenueOrderItem, type TopServiceItem, type TopProductItem } from '@/api/merchant'
import { useAsync } from '@/migration/compat/composables'
import dayjs from 'dayjs'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { toast } from 'sonner'
import './index.migrated.css'

export const Index = IndexPage
export default function IndexPage() {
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

const query = computed<RevenueQuery>(() => {
  if (timeType.value === 'custom' && customDateRange.value) {
    return {
      type: 'custom',
      startDate: customDateRange.value.start,
      endDate: customDateRange.value.end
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
      color: '#409eff'
    })
  }
  if (statsData.value.productRevenue > 0) {
    data.push({
      name: '商品收入',
      value: statsData.value.productRevenue,
      color: '#67c23a'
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
<div className={"vs-y56vey stats-revenue p-0"}><Card className={"title-card mb-4"}><CardHeader ><div className={"flex justify-between items-center"}><span className={"text-xl font-semibold"}>营业额统计</span>
<Button className={"bg-green-500 hover:bg-green-600 text-white"} variant={"default"} disabled={exportLoading.value} onClick={handleExport}><Download className={"w-4 h-4 mr-2"} />
 
{exportLoading.value ? '导出中...' : '导出Excel'}</Button></div></CardHeader></Card>
<Card className={"filter-card mb-4"}><CardContent className={"p-4"}><div className={"flex items-center gap-4 flex-wrap"}><div className={"flex"}>{(timeButtons)?.map((btn) => (<button key={btn.value} onClick={(e) => { handleTimeTypeChange(btn.value as TimeType) }} className={cn("", [
                'px-4 py-2 text-sm border transition-colors',
                timeType.value === btn.value 
                  ? 'bg-blue-500 text-white border-blue-500' 
                  : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
              ])}>{btn.label}</button>))}</div>
{timeType.value === 'custom' ? (<div className={"flex gap-2"}><input className={"px-3 py-2 border rounded-md text-sm"} type={"date"} value={customDateRange.value?.start ?? ''} onChange={(e) => { customDateRange.value.start = e.target.value }} onChange={handleCustomDateChange} />
<span className={"text-sm text-gray-500"}>至</span>
<input className={"px-3 py-2 border rounded-md text-sm"} type={"date"} value={customDateRange.value?.end ?? ''} onChange={(e) => { customDateRange.value.end = e.target.value }} onChange={handleCustomDateChange} /></div>) : null}</div></CardContent></Card>
{loading.value ? (<div className={"flex justify-center items-center py-8"}><div className={"animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"} /></div>) : (<div className={"grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4"}><Card className={"stat-card"}><CardContent className={"p-4 flex items-start gap-4"}><div className={"stat-icon-wrapper revenue-icon"}><Banknote className={"stat-icon"} /></div>
<div className={"flex-1"}><div className={"stat-label"}>本月总收入</div>
<div className={"stat-value"}>¥
{(statsData.value?.totalRevenue || 0).toFixed(2)}</div>
{statsData.value?.lastPeriodRevenue ? (<div className={"stat-compare flex items-center gap-1.5 mt-1.5 text-xs"}><span className={cn("flex items-center gap-0.5", growthRateDisplay.value?.isPositive ? 'text-green-500' : 'text-red-500')}>{growthRateDisplay.value?.isPositive ? (<ArrowUp className={"w-3 h-3"} />) : (<ArrowDown className={"w-3 h-3"} />)}
null
 
{growthRateDisplay.value?.value}
% </span>
<span className={"text-gray-500"}>较上期</span></div>) : null}</div></CardContent></Card>
<Card className={"stat-card"}><CardContent className={"p-4 flex items-start gap-4"}><div className={"stat-icon-wrapper order-icon"}><ShoppingCart className={"stat-icon"} /></div>
<div className={"flex-1"}><div className={"stat-label"}>本月订单数</div>
<div className={"stat-value"}>{statsData.value?.orderCount || 0}</div>
<div className={"flex gap-3 mt-1.5 text-xs text-gray-600"}><span >服务订单 
{statsData.value?.serviceOrderCount || 0}</span>
<span >商品订单 
{statsData.value?.productOrderCount || 0}</span></div></div></CardContent></Card>
<Card className={"stat-card"}><CardContent className={"p-4 flex items-start gap-4"}><div className={"stat-icon-wrapper avg-icon"}><ElCompat __tag="TrendCharts"></ElCompat></div>
<div className={"flex-1"}><div className={"stat-label"}>平均客单价</div>
<div className={"stat-value"}>¥
{(statsData.value?.avgOrderValue || 0).toFixed(2)}</div></div></CardContent></Card>
<Card className={"stat-card"}><CardContent className={"p-4 flex items-start gap-4"}><div className={"stat-icon-wrapper growth-icon"}><Trophy className={"stat-icon"} /></div>
<div className={"flex-1"}><div className={"stat-label"}>环比增长率</div>
<div className={cn("stat-value", growthRateDisplay.value?.isPositive ? 'positive' : 'negative')}>{growthRateDisplay.value?.isPositive ? '+' : '-'}
{growthRateDisplay.value?.value}
% </div></div></CardContent></Card></div>)}
null
<div className={"grid grid-cols-1 lg:grid-cols-5 gap-4 mb-4"}><Card className={"chart-card lg:col-span-3"}><CardHeader ><div className={"flex items-center gap-2 text-base font-semibold"}><ElCompat __tag="TrendCharts"></ElCompat>
 营收趋势 </div></CardHeader>
<CardContent className={"p-4"}><div className={"min-h-[200px]"}>{trendItems.value?.length > 0 ? (<div className={"pt-2.5"}><div className={"flex gap-5 mb-4 justify-center"}><span className={"flex items-center gap-1.5 text-sm text-gray-600 before:content-[''] before:w-3 before:h-3 before:rounded-sm before:bg-gradient-to-b before:from-blue-500 before:to-blue-400"}>服务收入</span>
<span className={"flex items-center gap-1.5 text-sm text-gray-600 before:content-[''] before:w-3 before:h-3 before:rounded-sm before:bg-gradient-to-b before:from-green-500 before:to-green-400"}>商品收入</span></div>
<div className={"flex items-end justify-around h-40 pt-5"}>{(trendItems.value)?.map((item) => (<div className={"flex flex-col items-center flex-1 max-w-[80px]"} key={item.label}><div className={"flex gap-1 items-end"}><div className={"w-5 rounded-t transition-all duration-300 min-h-1 bg-gradient-to-t from-blue-500 to-blue-400"} style={[{ height: `${(item.serviceValue / maxTrendValue) * 120}px` }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} />
<div className={"w-5 rounded-t transition-all duration-300 min-h-1 bg-gradient-to-t from-green-500 to-green-400"} style={[{ height: `${(item.productValue / maxTrendValue) * 120}px` }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></div>
<div className={"mt-2 text-xs text-gray-500"}>{item.label}</div>
<div className={"text-[11px] text-gray-600 mt-1 text-center"}>¥
{item.totalValue.toFixed(0)}</div></div>))}</div></div>) : (<div className={"flex justify-center items-center h-40 text-gray-500"}>暂无趋势数据</div>)}
null</div></CardContent></Card>
<Card className={"chart-card lg:col-span-2"}><CardHeader ><div className={"flex items-center gap-2 text-base font-semibold"}><Banknote className={"w-5 h-5 text-blue-500"} />
 营收构成 </div></CardHeader>
<CardContent className={"p-4"}>{compositionData.value?.length > 0 ? (<div className={"min-h-[240px]"}><div className={"flex items-center gap-6 mb-5"}><div className={"relative w-[120px] h-[120px] rounded-full"} style={[{
                  background: `conic-gradient(#409eff 0deg, #409eff ${compositionPercentages.service * 3.6}deg, #67c23a ${compositionPercentages.service * 3.6}deg, #67c23a 360deg)`
                }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><div className={"absolute inset-0 flex items-center justify-center"}><div className={"w-20 h-20 bg-white rounded-full"} /></div></div>
<div className={"flex-1"}>{(compositionData.value)?.map((item) => (<div className={"flex items-center gap-2.5 py-2"} key={item.name}><span className={"w-3 h-3 rounded-sm"} style={[{ backgroundColor: item.color }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} />
<span className={"flex-1 text-sm text-gray-600"}>{item.name}</span>
<span className={"text-sm font-semibold"}>{compositionPercentages.value[item.name === '服务收入' ? 'service' : 'product']}
% </span></div>))}</div></div>
<div className={"flex flex-col gap-3"}><div className={"flex items-center gap-3"}><span className={"w-[70px] text-sm text-gray-600"}>服务收入</span>
<div className={"flex-1 h-2 bg-gray-200 rounded-full overflow-hidden"}><div className={"h-full bg-blue-500 rounded-full transition-all"} style={[{ width: `${compositionPercentages.service}%` }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></div>
<span className={"w-[100px] text-right text-sm font-semibold"}>¥
{(statsData.value?.serviceRevenue || 0).toFixed(2)}</span></div>
<div className={"flex items-center gap-3"}><span className={"w-[70px] text-sm text-gray-600"}>商品收入</span>
<div className={"flex-1 h-2 bg-gray-200 rounded-full overflow-hidden"}><div className={"h-full bg-green-500 rounded-full transition-all"} style={[{ width: `${compositionPercentages.product}%` }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></div>
<span className={"w-[100px] text-right text-sm font-semibold"}>¥
{(statsData.value?.productRevenue || 0).toFixed(2)}</span></div></div></div>) : (<div className={"flex justify-center items-center h-60 text-gray-500"}>暂无营收构成数据</div>)}
null</CardContent></Card></div>
<Card className={"table-card mb-4"}><CardHeader ><div className={"flex items-center gap-2 text-base font-semibold"}><ShoppingCart className={"w-5 h-5 text-blue-500"} />
 营收统计明细 </div></CardHeader>
<CardContent className={"p-0"}><div className={"overflow-x-auto"}><table className={"w-full"}><thead className={"bg-gray-50"}><tr ><th className={"px-4 py-3 text-left text-sm font-medium text-gray-600"}>日期</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-600"}>服务订单数</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-600"}>服务收入</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-600"}>商品订单数</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-600"}>商品收入</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-600"}>总收入</th></tr></thead>
<tbody >{((statsData.value?.orderList || []))?.map((row, index) => (<tr className={"border-b hover:bg-gray-50"} key={index}><td className={"px-4 py-3 text-sm"}>{dayjs(row.date).format('YYYY-MM-DD')}</td>
<td className={"px-4 py-3 text-sm"}>{(row as RevenueOrderItem).serviceAmount > 0 ? '是' : '-'}</td>
<td className={"px-4 py-3 text-sm font-semibold text-blue-500"}> ¥
{(row as RevenueOrderItem).serviceAmount.toFixed(2)}</td>
<td className={"px-4 py-3 text-sm"}>{(row as RevenueOrderItem).productAmount > 0 ? '是' : '-'}</td>
<td className={"px-4 py-3 text-sm font-semibold text-green-500"}> ¥
{(row as RevenueOrderItem).productAmount.toFixed(2)}</td>
<td className={"px-4 py-3 text-sm font-semibold"}> ¥
{(row as RevenueOrderItem).totalAmount.toFixed(2)}</td></tr>))}
{!statsData.value?.orderList?.length ? (<tr ><td className={"px-4 py-8 text-center text-gray-500"} colSpan={"6"}>暂无数据</td></tr>) : null}</tbody></table></div></CardContent></Card>
<div className={"grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4"}><Card className={"rank-card min-h-[280px]"}><CardHeader ><div className={"flex items-center gap-2 text-base font-semibold"}><Star className={"w-5 h-5 text-blue-500"} />
 Top服务排行 </div></CardHeader>
<CardContent className={"pb-2.5"}><div className={"overflow-x-auto"}><table className={"w-full"}><thead className={"bg-gray-50"}><tr ><th className={"px-4 py-3 text-left text-sm font-medium text-gray-600 w-20"}>排名</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-600"}>服务名称</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-600 w-24"}>订单数</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-600 w-28"}>收入</th></tr></thead>
<tbody >{((statsData.value?.topServices || []))?.map((row, index) => (<tr className={"border-b hover:bg-gray-50"} key={index}><td className={"px-4 py-3"}><Badge className={"text-xs"} variant={index < 3 ? 'destructive' : 'secondary'}>{index + 1}</Badge></td>
<td className={"px-4 py-3 text-sm"}>{row.name}</td>
<td className={"px-4 py-3 text-sm"}>{row.orderCount}</td>
<td className={"px-4 py-3 text-sm font-semibold"}>¥
{(row as TopServiceItem).revenue.toFixed(2)}</td></tr>))}
{!statsData.value?.topServices?.length ? (<tr ><td className={"px-4 py-8 text-center text-gray-500"} colSpan={"4"}>暂无服务数据</td></tr>) : null}</tbody></table></div></CardContent></Card>
<Card className={"rank-card min-h-[280px]"}><CardHeader ><div className={"flex items-center gap-2 text-base font-semibold"}><Package className={"w-5 h-5 text-blue-500"} />
 Top商品排行 </div></CardHeader>
<CardContent className={"pb-2.5"}><div className={"overflow-x-auto"}><table className={"w-full"}><thead className={"bg-gray-50"}><tr ><th className={"px-4 py-3 text-left text-sm font-medium text-gray-600 w-20"}>排名</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-600"}>商品名称</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-600 w-24"}>订单数</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-600 w-28"}>收入</th></tr></thead>
<tbody >{((statsData.value?.topProducts || []))?.map((row, index) => (<tr className={"border-b hover:bg-gray-50"} key={index}><td className={"px-4 py-3"}><Badge className={"text-xs"} variant={index < 3 ? 'destructive' : 'secondary'}>{index + 1}</Badge></td>
<td className={"px-4 py-3 text-sm"}>{row.name}</td>
<td className={"px-4 py-3 text-sm"}>{row.orderCount}</td>
<td className={"px-4 py-3 text-sm font-semibold"}>¥
{(row as TopProductItem).revenue.toFixed(2)}</td></tr>))}
{!statsData.value?.topProducts?.length ? (<tr ><td className={"px-4 py-8 text-center text-gray-500"} colSpan={"4"}>暂无商品数据</td></tr>) : null}</tbody></table></div></CardContent></Card></div></div>
    ) }
  })
  return __vm.__jsx()
}

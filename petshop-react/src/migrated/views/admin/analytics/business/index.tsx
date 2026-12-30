// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/analytics/business/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, computed, onMounted } from '@/migration/compat'
import { Star } from '@/migration/compat/icons'
import { BaseChart } from '@/components/charts/BaseChart'
import { StatCard } from '@/components/StatCard'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select'
import { getBusinessStats, exportReportToExcel, downloadFile, type BusinessStats } from '@/api/analytics'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const loading = ref(false)
const startDate = ref(new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0])
const endDate = ref(new Date().toISOString().split('T')[0])
const metricType = ref('')
const stats = ref<BusinessStats>()

const dailyTrendData = computed(() => {
  if (!stats.value?.dailyStats) return { xAxis: [], series: [] }
  return {
    xAxis: stats.value.dailyStats.map(s => s.date),
    series: stats.value.dailyStats.map(s => s.revenue)
  }
})

const categoryData = computed(() => {
  if (!stats.value?.categoryStats) return []
  return stats.value.categoryStats.map(c => ({
    name: c.categoryName,
    value: c.revenue
  }))
})

function formatMoney(value: number | string): string {
  const num = typeof value === 'string' ? parseFloat(value) : value
  if (num >= 10000) {
    return (num / 10000).toFixed(1) + '万'
  }
  return num.toLocaleString()
}

function formatPercent(value: number | string): string {
  const num = typeof value === 'string' ? parseFloat(value) : value
  return num.toFixed(2)
}

async function fetchData() {
  loading.value = true
  try {
    const response = await getBusinessStats(
      startDate.value,
      endDate.value,
      metricType.value
    )
    stats.value = response.data
  } catch (error) {
    console.error('Failed to fetch business stats:', error)
  } finally {
    loading.value = false
  }
}

async function exportReport() {
  try {
    const blob = await exportReportToExcel(1, {
      startDate: startDate.value,
      endDate: endDate.value
    })
    downloadFile(blob.data, 'business_stats_report.xlsx')
  } catch (error) {
    console.error('Failed to export report:', error)
  }
}

onMounted(() => {
  fetchData()
})

    return { __jsx: () => (
<div className={"vs-fwp6vg p-5"}><div className={"flex justify-between items-center mb-5"}><h2 className={"m-0 text-xl text-gray-800"}>业务统计分析</h2>
<div className={"flex gap-3 items-center"}><div className={"flex gap-2 items-center"}><input className={"flex h-10 rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"} value={startDate.value ?? ''} onChange={(e) => { startDate.value = e.target.value }} type={"date"} />
<span className={"text-gray-500"}>至</span>
<input className={"flex h-10 rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"} value={endDate.value ?? ''} onChange={(e) => { endDate.value = e.target.value }} type={"date"} /></div>
<Select value={metricType.value} onValueChange={(v) => { metricType.value = v }} onValueChange={(v) => { fetchData }}><SelectTrigger className={"w-[140px]"}><SelectValue placeholder={"指标类型"} /></SelectTrigger>
<SelectContent ><SelectItem value={true}>全部</SelectItem>
<SelectItem value={"order"}>订单</SelectItem>
<SelectItem value={"revenue"}>收入</SelectItem>
<SelectItem value={"service"}>服务</SelectItem></SelectContent></Select>
<Button variant={"default"} onClick={exportReport}>导出报表</Button></div></div>
{loading.value ? (<div className={"flex justify-center items-center py-20"}><div className={"animate-spin rounded-full h-8 w-8 border-b-2 border-primary"} /></div>) : (<div className={"page-content"}><div className={"grid grid-cols-4 gap-4 mb-5 max-[1200px]:grid-cols-2"}><StatCard title={"总订单数"} value={stats.value?.summary?.totalOrders || 0} unit={"单"} />
<StatCard title={"总收入"} value={stats.value?.summary?.totalRevenue || 0} unit={"元"} formatter={formatMoney} />
<StatCard title={"完成订单"} value={stats.value?.summary?.completedOrders || 0} unit={"单"} />
<StatCard title={"取消订单"} value={stats.value?.summary?.cancelledOrders || 0} unit={"单"} />
<StatCard title={"新增用户"} value={stats.value?.summary?.newUsers || 0} unit={"人"} />
<StatCard title={"活跃用户"} value={stats.value?.summary?.activeUsers || 0} unit={"人"} />
<StatCard title={"转化率"} value={(stats.value?.summary?.conversionRate || 0) * 100} unit={"%"} formatter={formatPercent} />
<StatCard title={"客单价"} value={stats.value?.summary?.avgOrderValue || 0} unit={"元"} formatter={formatMoney} /></div>
<div className={"grid grid-cols-12 gap-5"}><div className={"col-span-8 max-[1200px]:col-span-12"}><Card ><CardHeader ><CardTitle className={"text-lg"}>每日趋势</CardTitle></CardHeader>
<CardContent ><BaseChart chart-type={"line"} data={dailyTrendData.value} height={"350px"} /></CardContent></Card></div>
<div className={"col-span-4 max-[1200px]:col-span-12"}><Card ><CardHeader ><CardTitle className={"text-lg"}>分类占比</CardTitle></CardHeader>
<CardContent ><BaseChart chart-type={"pie"} data={categoryData.value} height={"350px"} /></CardContent></Card></div></div>
<Card className={"mt-5"}><CardHeader ><CardTitle className={"text-lg"}>店铺排行</CardTitle></CardHeader>
<CardContent ><div className={"overflow-x-auto"}><table className={"w-full border-collapse"}><thead ><tr className={"bg-gray-50 border-b"}><th className={"px-4 py-3 text-left text-sm font-medium text-gray-600"}>店铺ID</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-600"}>店铺名称</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-600"}>订单数</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-600"}>收入</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-600"}>评分</th></tr></thead>
<tbody >{(stats.value?.shopStats || [])?.map((row, index) => (<tr className={"border-b hover:bg-gray-50"} key={index}><td className={"px-4 py-3 text-sm"}>{row.shopId}</td>
<td className={"px-4 py-3 text-sm"}>{row.shopName}</td>
<td className={"px-4 py-3 text-sm"}>{row.orderCount}</td>
<td className={"px-4 py-3 text-sm"}>{formatMoney(row.revenue)}
 元</td>
<td className={"px-4 py-3 text-sm"}><div className={"flex items-center gap-1"}><div className={"flex"}>{(5)?.map((i) => (<Star key={i} className={cn("w-4 h-4", i <= Math.round(row.avgRating) ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300')} />))}</div>
<span className={"ml-1"}>{row.avgRating?.toFixed(1) || '0.0'}</span></div></td></tr>))}</tbody></table></div></CardContent></Card></div>)}
null</div>
    ) }
  })
  return __vm.__jsx()
}

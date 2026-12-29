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
  return Number(num ?? 0).toLocaleString()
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
<div className={"flex gap-3 items-center"}><div className={"flex gap-2 items-center"}><input className={"flex h-10 rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"} type={"date"} />
<span className={"text-gray-500"}>至</span>
<input className={"flex h-10 rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"} type={"date"} /></div>
<Select onValueChange={(v) => { fetchData }}><SelectTrigger className={"w-[140px]"}><SelectValue placeholder={"指标类型"} /></SelectTrigger>
<SelectContent ><SelectItem value={true}>全部</SelectItem>
<SelectItem value={"order"}>订单</SelectItem>
<SelectItem value={"revenue"}>收入</SelectItem>
<SelectItem value={"service"}>服务</SelectItem></SelectContent></Select>
<Button variant={"default"} onClick={exportReport}>导出报表</Button></div></div>
<div className={"flex justify-center items-center py-20"}><div className={"animate-spin rounded-full h-8 w-8 border-b-2 border-primary"} /></div>
null</div>
    ) }
  })
  return __vm.__jsx()
}

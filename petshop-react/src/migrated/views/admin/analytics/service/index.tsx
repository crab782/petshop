// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/analytics/service/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, computed, onMounted } from '@/migration/compat'
import { Star } from '@/migration/compat/icons'
import { BaseChart } from '@/components/charts/BaseChart'
import { StatCard } from '@/components/StatCard'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { getServiceAnalysis, exportReportToExcel, downloadFile, type ServiceAnalysis } from '@/api/analytics'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const loading = ref(false)
const startDate = ref(new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0])
const endDate = ref(new Date().toISOString().split('T')[0])
const stats = ref<ServiceAnalysis>()

const satisfactionData = computed(() => {
  return {
    indicators: [
      { name: '服务态度', max: 5 },
      { name: '专业水平', max: 5 },
      { name: '响应速度', max: 5 },
      { name: '价格合理', max: 5 },
      { name: '环境整洁', max: 5 }
    ],
    values: [4.5, 4.3, 4.2, 4.4, 4.6]
  }
})

const timeSlotData = computed(() => {
  if (!stats.value?.timeSlotStats) {
    return {
      categories: ['9:00', '10:00', '11:00', '12:00', '14:00', '15:00', '16:00', '17:00', '18:00'],
      values: [15, 25, 30, 20, 35, 40, 30, 25, 20]
    }
  }
  return {
    categories: stats.value.timeSlotStats.map(t => t.timeSlot),
    values: stats.value.timeSlotStats.map(t => t.bookingCount)
  }
})

function formatMoney(value: number | string): string {
  const num = typeof value === 'string' ? parseFloat(value) : value
  if (num >= 10000) {
    return (num / 10000).toFixed(1) + '万'
  }
  return Number(num ?? 0).toLocaleString()
}

function formatRating(value: number | string): string {
  const num = typeof value === 'string' ? parseFloat(value) : value
  return num.toFixed(1)
}

function formatPercent(value: number | string): string {
  const num = typeof value === 'string' ? parseFloat(value) : value
  return num.toFixed(1)
}

async function fetchData() {
  loading.value = true
  try {
    const response = await getServiceAnalysis(
      startDate.value,
      endDate.value
    )
    stats.value = response.data
  } catch (error) {
    console.error('Failed to fetch service analysis:', error)
  } finally {
    loading.value = false
  }
}

async function exportReport() {
  try {
    const blob = await exportReportToExcel(3, {
      startDate: startDate.value,
      endDate: endDate.value
    })
    downloadFile(blob.data, 'service_analysis_report.xlsx')
  } catch (error) {
    console.error('Failed to export report:', error)
  }
}

onMounted(() => {
  fetchData()
})

    return { __jsx: () => (
<div className={"vs-6h1yo1 p-5"}><div className={"flex justify-between items-center mb-5"}><h2 className={"m-0 text-xl text-gray-800"}>服务数据分析</h2>
<div className={"flex gap-3"}><div className={"flex gap-2 items-center"}><input className={"flex h-10 rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"} type={"date"} />
<span className={"text-gray-500"}>至</span>
<input className={"flex h-10 rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"} type={"date"} /></div>
<Button onClick={fetchData}>查询</Button>
<Button variant={"default"} onClick={exportReport}>导出报表</Button></div></div>
<div className={"flex justify-center items-center py-20"}><div className={"animate-spin rounded-full h-8 w-8 border-b-2 border-primary"} /></div>
null</div>
    ) }
  })
  return __vm.__jsx()
}

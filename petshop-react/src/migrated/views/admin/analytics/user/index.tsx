// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/analytics/user/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, computed, onMounted } from '@/migration/compat'
import { BaseChart } from '@/components/charts/BaseChart'
import { StatCard } from '@/components/StatCard'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { getUserAnalysis, exportReportToExcel, downloadFile, type UserAnalysis } from '@/api/analytics'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const loading = ref(false)
const startDate = ref(new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0])
const endDate = ref(new Date().toISOString().split('T')[0])
const stats = ref<UserAnalysis>()

const heatmapData = computed(() => {
  if (!stats.value?.hourlyActivity) {
    const data: number[][] = []
    for (let i = 0; i < 24; i++) {
      for (let j = 0; j < 7; j++) {
        data.push([i, j, Math.floor(Math.random() * 100)])
      }
    }
    return data
  }
  return stats.value.hourlyActivity.map(a => [a.hour, a.dayOfWeek - 1, a.activeCount])
})

const funnelData = computed(() => {
  if (!stats.value?.funnel?.steps) {
    return [
      { name: '访问', value: 10000 },
      { name: '浏览', value: 8000 },
      { name: '加购', value: 5000 },
      { name: '下单', value: 3000 },
      { name: '支付', value: 2000 }
    ]
  }
  return stats.value.funnel.steps.map(s => ({
    name: s.stepName,
    value: s.userCount
  }))
})

const regionData = computed(() => {
  if (!stats.value?.regionStats) return []
  return stats.value.regionStats.map(r => ({
    name: r.region,
    value: r.userCount
  }))
})

const deviceData = computed(() => {
  if (!stats.value?.deviceStats) return []
  return stats.value.deviceStats.map(d => ({
    name: d.deviceType,
    value: d.userCount
  }))
})

function formatPercent(value: number | string): string {
  const num = typeof value === 'string' ? parseFloat(value) : value
  return num.toFixed(2)
}

async function fetchData() {
  loading.value = true
  try {
    const response = await getUserAnalysis(
      startDate.value,
      endDate.value
    )
    stats.value = response.data
  } catch (error) {
    console.error('Failed to fetch user analysis:', error)
  } finally {
    loading.value = false
  }
}

async function exportReport() {
  try {
    const blob = await exportReportToExcel(2, {
      startDate: startDate.value,
      endDate: endDate.value
    })
    downloadFile(blob.data, 'user_analysis_report.xlsx')
  } catch (error) {
    console.error('Failed to export report:', error)
  }
}

onMounted(() => {
  fetchData()
})

    return { __jsx: () => (
<div className={"vs-fnq78p p-5"}><div className={"flex justify-between items-center mb-5"}><h2 className={"m-0 text-xl text-gray-800"}>用户行为分析</h2>
<div className={"flex gap-3"}><div className={"flex gap-2 items-center"}><input className={"flex h-10 rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"} value={startDate.value ?? ''} onChange={(e) => { startDate.value = e.target.value }} type={"date"} />
<span className={"text-gray-500"}>至</span>
<input className={"flex h-10 rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"} value={endDate.value ?? ''} onChange={(e) => { endDate.value = e.target.value }} type={"date"} /></div>
<Button onClick={fetchData}>查询</Button>
<Button variant={"default"} onClick={exportReport}>导出报表</Button></div></div>
{loading.value ? (<div className={"flex justify-center items-center py-20"}><div className={"animate-spin rounded-full h-8 w-8 border-b-2 border-primary"} /></div>) : (<div className={"page-content"}><div className={"grid grid-cols-6 gap-4 mb-5 max-[1400px]:grid-cols-3 max-[768px]:grid-cols-2"}><StatCard title={"总用户数"} value={stats.value?.summary?.totalUsers || 0} unit={"人"} />
<StatCard title={"新增用户"} value={stats.value?.summary?.newUsers || 0} unit={"人"} />
<StatCard title={"活跃用户"} value={stats.value?.summary?.activeUsers || 0} unit={"人"} />
<StatCard title={"回头客"} value={stats.value?.summary?.returningUsers || 0} unit={"人"} />
<StatCard title={"平均会话时长"} value={stats.value?.summary?.avgSessionDuration || 0} unit={"秒"} />
<StatCard title={"跳出率"} value={(stats.value?.summary?.bounceRate || 0)} unit={"%"} formatter={formatPercent} /></div>
<div className={"grid grid-cols-2 gap-5"}><Card ><CardHeader ><CardTitle className={"text-lg"}>用户活跃热力图</CardTitle></CardHeader>
<CardContent ><BaseChart chart-type={"heatmap"} data={heatmapData.value} height={"350px"} /></CardContent></Card>
<Card ><CardHeader ><CardTitle className={"text-lg"}>转化漏斗</CardTitle></CardHeader>
<CardContent ><BaseChart chart-type={"funnel"} data={funnelData.value} height={"350px"} /></CardContent></Card></div>
<div className={"grid grid-cols-2 gap-5 mt-5"}><Card ><CardHeader ><CardTitle className={"text-lg"}>地区分布</CardTitle></CardHeader>
<CardContent ><BaseChart chart-type={"pie"} data={regionData.value} height={"350px"} /></CardContent></Card>
<Card ><CardHeader ><CardTitle className={"text-lg"}>设备分布</CardTitle></CardHeader>
<CardContent ><BaseChart chart-type={"pie"} data={deviceData.value} height={"350px"} /></CardContent></Card></div>
<Card className={"mt-5"}><CardHeader ><CardTitle className={"text-lg"}>每日用户统计</CardTitle></CardHeader>
<CardContent ><div className={"overflow-x-auto"}><table className={"w-full border-collapse"}><thead ><tr className={"bg-gray-50 border-b"}><th className={"px-4 py-3 text-left text-sm font-medium text-gray-600"}>日期</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-600"}>页面浏览量</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-600"}>独立访客</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-600"}>会话数</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-600"}>新用户</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-600"}>活跃用户</th></tr></thead>
<tbody >{(stats.value?.dailyStats || [])?.map((row, index) => (<tr className={"border-b hover:bg-gray-50"} key={index}><td className={"px-4 py-3 text-sm"}>{row.date}</td>
<td className={"px-4 py-3 text-sm"}>{row.pageViews}</td>
<td className={"px-4 py-3 text-sm"}>{row.uniqueVisitors}</td>
<td className={"px-4 py-3 text-sm"}>{row.sessions}</td>
<td className={"px-4 py-3 text-sm"}>{row.newUsers}</td>
<td className={"px-4 py-3 text-sm"}>{row.activeUsers}</td></tr>))}</tbody></table></div></CardContent></Card></div>)}
null</div>
    ) }
  })
  return __vm.__jsx()
}

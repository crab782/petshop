// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/crm/reputation/statistics.vue */
import * as React from 'react'
import { useCompatSetup, __bindRef , onUnmounted } from '@/migration/compat'
import { ref, onMounted, nextTick, onBeforeUnmount } from '@/migration/compat'
import { toast } from 'sonner'
import { Star, ThumbsUp, MessageSquare, TrendingUp } from '@/migration/compat/icons'
import * as echarts from 'echarts'
import type { EChartsOption } from 'echarts'
import { getReputationStats } from '@/api/admin/crm'
import type { ReputationStats } from '@/api/admin/crm'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { RouterLinkCompat } from '@/migration/compat/jsx'



export const Statistics = StatisticsPage
export default function StatisticsPage() {
  const __vm = useCompatSetup(() => {
const loading = ref(false)
const stats = ref<ReputationStats | null>(null)
const timeRange = ref('7d')

const ratingChartRef = ref<HTMLElement | null>(null)
const trendChartRef = ref<HTMLElement | null>(null)
let ratingChart: echarts.ECharts | null = null
let trendChart: echarts.ECharts | null = null

const timeRangeOptions = [
  { label: '最近7天', value: '7d' },
  { label: '最近30天', value: '30d' },
  { label: '最近90天', value: '90d' }
]

const loadStats = async () => {
  loading.value = true
  try {
    stats.value = await getReputationStats(timeRange.value)
    await nextTick()
    initCharts()
  } catch (error) {
    toast.error('加载口碑统计失败')
    console.error('Error loading stats:', error)
  } finally {
    loading.value = false
  }
}

const initCharts = () => {
  if (!stats.value) return
  
  if (ratingChartRef.value) {
    if (ratingChart) ratingChart.dispose()
    ratingChart = echarts.init(ratingChartRef.value)
    
    const ratingOption: EChartsOption = {
      title: { text: '评分分布', left: 'center' },
      tooltip: { trigger: 'item', formatter: '{b}: {c}条 ({d}%)' },
      legend: { orient: 'vertical', left: 'left', top: 'middle' },
      series: [
        {
          name: '评分',
          type: 'pie',
          radius: '60%',
          data: [
            { value: stats.value.ratingDistribution.five, name: '5星' },
            { value: stats.value.ratingDistribution.four, name: '4星' },
            { value: stats.value.ratingDistribution.three, name: '3星' },
            { value: stats.value.ratingDistribution.two, name: '2星' },
            { value: stats.value.ratingDistribution.one, name: '1星' }
          ],
          itemStyle: {
            color: (params: any) => {
              const colors = ['#67C23A', '#95d475', '#E6A23C', '#F56C6C', '#909399']
              return colors[params.dataIndex]
            }
          }
        }
      ]
    }
    ratingChart.setOption(ratingOption)
  }
  
  if (trendChartRef.value) {
    if (trendChart) trendChart.dispose()
    trendChart = echarts.init(trendChartRef.value)
    
    const trendOption: EChartsOption = {
      title: { text: '评价趋势', left: 'center' },
      tooltip: { trigger: 'axis' },
      legend: { data: ['评价数', '平均评分'], bottom: 10 },
      grid: { left: '3%', right: '4%', bottom: '15%', containLabel: true },
      xAxis: {
        type: 'category',
        data: stats.value.reviewTrend.map(item => item.date)
      },
      yAxis: [
        { type: 'value', name: '评价数', position: 'left' },
        { type: 'value', name: '评分', position: 'right', min: 0, max: 5 }
      ],
      series: [
        {
          name: '评价数',
          type: 'bar',
          data: stats.value.reviewTrend.map(item => item.count),
          itemStyle: { color: '#409EFF' }
        },
        {
          name: '平均评分',
          type: 'line',
          yAxisIndex: 1,
          data: stats.value.reviewTrend.map(item => item.avgRating),
          itemStyle: { color: '#67C23A' }
        }
      ]
    }
    trendChart.setOption(trendOption)
  }
  
    const __compatWindowListener1 = () => {
      ratingChart?.resize()
      trendChart?.resize()
    }
    const __compatWindowListener1 = __compatWindowListener1
  window.addEventListener('resize', __compatWindowListener1)
  onUnmounted(() => window.removeEventListener('resize', __compatWindowListener1))
  onUnmounted(() => window.removeEventListener('resize', __compatWindowListener1))
}

onMounted(() => {
  loadStats()
})

onBeforeUnmount(() => {
  ratingChart?.dispose()
  trendChart?.dispose()
})

    return { __jsx: () => (
<div className={"vs-65og2w reputation-statistics space-y-6"}><nav className={"flex items-center space-x-2 text-sm text-muted-foreground"}><RouterLinkCompat className={"hover:text-foreground"} to={"/admin/dashboard"}>首页</RouterLinkCompat>
<span >/</span>
<span >CRM 管理</span>
<span >/</span>
<span className={"text-foreground"}>口碑统计</span></nav>
<div className={"flex items-center justify-between"}><h1 className={"text-2xl font-bold"}>口碑统计</h1>
<Select onValueChange={(v) => { loadStats }}><SelectTrigger className={"w-40"}><SelectValue  /></SelectTrigger>
<SelectContent >{(timeRangeOptions)?.map((opt) => (<SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"grid grid-cols-1 md:grid-cols-4 gap-4"}><Card ><CardContent className={"pt-6"}><div className={"flex items-center gap-4"}><div className={"p-3 rounded-full bg-yellow-100"}><Star className={"h-6 w-6 text-yellow-600"} /></div>
<div ><p className={"text-2xl font-bold"}>{(stats.value?.avgRating || 0).toFixed(1)}</p>
<p className={"text-sm text-muted-foreground"}>平均评分</p></div></div></CardContent></Card>
<Card ><CardContent className={"pt-6"}><div className={"flex items-center gap-4"}><div className={"p-3 rounded-full bg-blue-100"}><MessageSquare className={"h-6 w-6 text-blue-600"} /></div>
<div ><p className={"text-2xl font-bold"}>{stats.value?.totalReviews || 0}</p>
<p className={"text-sm text-muted-foreground"}>评价总数</p></div></div></CardContent></Card>
<Card ><CardContent className={"pt-6"}><div className={"flex items-center gap-4"}><div className={"p-3 rounded-full bg-green-100"}><ThumbsUp className={"h-6 w-6 text-green-600"} /></div>
<div ><p className={"text-2xl font-bold"}>{stats.value?.positiveRate || 0}
%</p>
<p className={"text-sm text-muted-foreground"}>好评率</p></div></div></CardContent></Card>
<Card ><CardContent className={"pt-6"}><div className={"flex items-center gap-4"}><div className={"p-3 rounded-full bg-purple-100"}><TrendingUp className={"h-6 w-6 text-purple-600"} /></div>
<div ><p className={"text-2xl font-bold"}>{stats.value?.responseRate || 0}
%</p>
<p className={"text-sm text-muted-foreground"}>回复率</p></div></div></CardContent></Card></div>
<div className={"grid grid-cols-1 md:grid-cols-2 gap-6"}><Card ><CardContent className={"pt-6"}><div className={"h-[300px]"} ref={__bindRef(ratingChartRef)} /></CardContent></Card>
<Card ><CardContent className={"pt-6"}><div className={"h-[300px]"} ref={__bindRef(trendChartRef)} /></CardContent></Card></div>
<Card ><CardHeader ><CardTitle className={"text-lg"}>商家口碑排行</CardTitle></CardHeader>
<CardContent ><div className={"border rounded-lg overflow-hidden"}><table className={"w-full"}><thead className={"bg-muted/50"}><tr ><th className={"px-4 py-3 text-left text-sm font-medium"}>排名</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>商家名称</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>平均评分</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>评价数</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>好评率</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>回复率</th></tr></thead>
<tbody className={"divide-y"}>{!stats.value?.merchantRanking || stats.value?.merchantRanking.length === 0 ? (<tr ><td className={"px-4 py-8 text-center text-muted-foreground"} colSpan={"6"}> 暂无数据 </td></tr>) : null}
{(stats.value?.merchantRanking)?.map((merchant, index) => (<tr className={"hover:bg-muted/50"} key={merchant.id}><td className={"px-4 py-3 text-sm"}>{index + 1}</td>
<td className={"px-4 py-3 text-sm"}>{merchant.name}</td>
<td className={"px-4 py-3 text-sm"}>{merchant.avgRating.toFixed(1)}</td>
<td className={"px-4 py-3 text-sm"}>{merchant.reviewCount}</td>
<td className={"px-4 py-3 text-sm"}>{merchant.positiveRate}
%</td>
<td className={"px-4 py-3 text-sm"}>{merchant.responseRate}
%</td></tr>))}</tbody></table></div></CardContent></Card></div>
    ) }
  })
  return __vm.__jsx()
}

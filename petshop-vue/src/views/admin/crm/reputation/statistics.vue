<script setup lang="ts">
import { ref, onMounted, nextTick, onBeforeUnmount } from 'vue'
import { toast } from 'sonner'
import { Star, ThumbsUp, MessageSquare, TrendingUp } from 'lucide-vue-next'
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
  
  window.addEventListener('resize', () => {
    ratingChart?.resize()
    trendChart?.resize()
  })
}

onMounted(() => {
  loadStats()
})

onBeforeUnmount(() => {
  ratingChart?.dispose()
  trendChart?.dispose()
})
</script>

<template>
  <div class="reputation-statistics space-y-6">
    <nav class="flex items-center space-x-2 text-sm text-muted-foreground">
      <router-link to="/admin/dashboard" class="hover:text-foreground">首页</router-link>
      <span>/</span>
      <span>CRM 管理</span>
      <span>/</span>
      <span class="text-foreground">口碑统计</span>
    </nav>

    <div class="flex items-center justify-between">
      <h1 class="text-2xl font-bold">口碑统计</h1>
      <Select v-model="timeRange" @update:model-value="loadStats">
        <SelectTrigger class="w-40">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem v-for="opt in timeRangeOptions" :key="opt.value" :value="opt.value">
            {{ opt.label }}
          </SelectItem>
        </SelectContent>
      </Select>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
      <Card>
        <CardContent class="pt-6">
          <div class="flex items-center gap-4">
            <div class="p-3 rounded-full bg-yellow-100">
              <Star class="h-6 w-6 text-yellow-600" />
            </div>
            <div>
              <p class="text-2xl font-bold">{{ (stats?.avgRating || 0).toFixed(1) }}</p>
              <p class="text-sm text-muted-foreground">平均评分</p>
            </div>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardContent class="pt-6">
          <div class="flex items-center gap-4">
            <div class="p-3 rounded-full bg-blue-100">
              <MessageSquare class="h-6 w-6 text-blue-600" />
            </div>
            <div>
              <p class="text-2xl font-bold">{{ stats?.totalReviews || 0 }}</p>
              <p class="text-sm text-muted-foreground">评价总数</p>
            </div>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardContent class="pt-6">
          <div class="flex items-center gap-4">
            <div class="p-3 rounded-full bg-green-100">
              <ThumbsUp class="h-6 w-6 text-green-600" />
            </div>
            <div>
              <p class="text-2xl font-bold">{{ stats?.positiveRate || 0 }}%</p>
              <p class="text-sm text-muted-foreground">好评率</p>
            </div>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardContent class="pt-6">
          <div class="flex items-center gap-4">
            <div class="p-3 rounded-full bg-purple-100">
              <TrendingUp class="h-6 w-6 text-purple-600" />
            </div>
            <div>
              <p class="text-2xl font-bold">{{ stats?.responseRate || 0 }}%</p>
              <p class="text-sm text-muted-foreground">回复率</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
      <Card>
        <CardContent class="pt-6">
          <div ref="ratingChartRef" class="h-[300px]"></div>
        </CardContent>
      </Card>
      <Card>
        <CardContent class="pt-6">
          <div ref="trendChartRef" class="h-[300px]"></div>
        </CardContent>
      </Card>
    </div>

    <Card>
      <CardHeader>
        <CardTitle class="text-lg">商家口碑排行</CardTitle>
      </CardHeader>
      <CardContent>
        <div class="border rounded-lg overflow-hidden">
          <table class="w-full">
            <thead class="bg-muted/50">
              <tr>
                <th class="px-4 py-3 text-left text-sm font-medium">排名</th>
                <th class="px-4 py-3 text-left text-sm font-medium">商家名称</th>
                <th class="px-4 py-3 text-left text-sm font-medium">平均评分</th>
                <th class="px-4 py-3 text-left text-sm font-medium">评价数</th>
                <th class="px-4 py-3 text-left text-sm font-medium">好评率</th>
                <th class="px-4 py-3 text-left text-sm font-medium">回复率</th>
              </tr>
            </thead>
            <tbody class="divide-y">
              <tr v-if="!stats?.merchantRanking || stats.merchantRanking.length === 0">
                <td colspan="6" class="px-4 py-8 text-center text-muted-foreground">
                  暂无数据
                </td>
              </tr>
              <tr v-for="(merchant, index) in stats?.merchantRanking" :key="merchant.id" class="hover:bg-muted/50">
                <td class="px-4 py-3 text-sm">{{ index + 1 }}</td>
                <td class="px-4 py-3 text-sm">{{ merchant.name }}</td>
                <td class="px-4 py-3 text-sm">{{ merchant.avgRating.toFixed(1) }}</td>
                <td class="px-4 py-3 text-sm">{{ merchant.reviewCount }}</td>
                <td class="px-4 py-3 text-sm">{{ merchant.positiveRate }}%</td>
                <td class="px-4 py-3 text-sm">{{ merchant.responseRate }}%</td>
              </tr>
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  </div>
</template>

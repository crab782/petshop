<script setup lang="ts">
import { ref, onMounted, nextTick, onBeforeUnmount } from 'vue'
import { toast } from 'sonner'
import { TrendingUp, Users, ShoppingCart, DollarSign } from 'lucide-vue-next'
import * as echarts from 'echarts'
import type { EChartsOption } from 'echarts'
import { getMarketingAnalytics } from '@/api/admin/crm'
import type { MarketingAnalytics } from '@/api/admin/crm'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

const loading = ref(false)
const analytics = ref<MarketingAnalytics | null>(null)
const timeRange = ref('7d')

const campaignChartRef = ref<HTMLElement | null>(null)
const couponChartRef = ref<HTMLElement | null>(null)
const conversionChartRef = ref<HTMLElement | null>(null)
let campaignChart: echarts.ECharts | null = null
let couponChart: echarts.ECharts | null = null
let conversionChart: echarts.ECharts | null = null

const timeRangeOptions = [
  { label: '最近7天', value: '7d' },
  { label: '最近30天', value: '30d' },
  { label: '最近90天', value: '90d' }
]

const loadAnalytics = async () => {
  loading.value = true
  try {
    analytics.value = await getMarketingAnalytics(timeRange.value)
    await nextTick()
    initCharts()
  } catch (error) {
    toast.error('加载营销分析数据失败')
    console.error('Error loading analytics:', error)
  } finally {
    loading.value = false
  }
}

const initCharts = () => {
  if (!analytics.value) return
  
  if (campaignChartRef.value) {
    if (campaignChart) campaignChart.dispose()
    campaignChart = echarts.init(campaignChartRef.value)
    
    const campaignOption: EChartsOption = {
      title: { text: '活动效果趋势', left: 'center' },
      tooltip: { trigger: 'axis' },
      legend: { data: ['参与人数', '转化人数'], bottom: 10 },
      grid: { left: '3%', right: '4%', bottom: '15%', containLabel: true },
      xAxis: {
        type: 'category',
        data: analytics.value.campaignTrend.map(item => item.date)
      },
      yAxis: { type: 'value', name: '人数' },
      series: [
        {
          name: '参与人数',
          type: 'line',
          data: analytics.value.campaignTrend.map(item => item.participants),
          itemStyle: { color: '#409EFF' },
          areaStyle: { opacity: 0.3 }
        },
        {
          name: '转化人数',
          type: 'line',
          data: analytics.value.campaignTrend.map(item => item.conversions),
          itemStyle: { color: '#67C23A' },
          areaStyle: { opacity: 0.3 }
        }
      ]
    }
    campaignChart.setOption(campaignOption)
  }
  
  if (couponChartRef.value) {
    if (couponChart) couponChart.dispose()
    couponChart = echarts.init(couponChartRef.value)
    
    const couponOption: EChartsOption = {
      title: { text: '优惠券使用情况', left: 'center' },
      tooltip: { trigger: 'axis' },
      legend: { data: ['领取数', '使用数'], bottom: 10 },
      grid: { left: '3%', right: '4%', bottom: '15%', containLabel: true },
      xAxis: {
        type: 'category',
        data: analytics.value.couponTrend.map(item => item.date)
      },
      yAxis: { type: 'value', name: '数量' },
      series: [
        {
          name: '领取数',
          type: 'bar',
          data: analytics.value.couponTrend.map(item => item.claimed),
          itemStyle: { color: '#E6A23C' }
        },
        {
          name: '使用数',
          type: 'bar',
          data: analytics.value.couponTrend.map(item => item.used),
          itemStyle: { color: '#F56C6C' }
        }
      ]
    }
    couponChart.setOption(couponOption)
  }
  
  if (conversionChartRef.value) {
    if (conversionChart) conversionChart.dispose()
    conversionChart = echarts.init(conversionChartRef.value)
    
    const conversionOption: EChartsOption = {
      title: { text: '转化率趋势', left: 'center' },
      tooltip: { trigger: 'axis', formatter: '{b}: {c}%' },
      grid: { left: '3%', right: '4%', bottom: '10%', containLabel: true },
      xAxis: {
        type: 'category',
        data: analytics.value.conversionTrend.map(item => item.date)
      },
      yAxis: { type: 'value', name: '转化率 (%)', max: 100 },
      series: [
        {
          name: '转化率',
          type: 'line',
          data: analytics.value.conversionTrend.map(item => item.rate),
          itemStyle: { color: '#9b59b6' },
          areaStyle: { opacity: 0.3 },
          smooth: true
        }
      ]
    }
    conversionChart.setOption(conversionOption)
  }
  
  window.addEventListener('resize', () => {
    campaignChart?.resize()
    couponChart?.resize()
    conversionChart?.resize()
  })
}

onMounted(() => {
  loadAnalytics()
})

onBeforeUnmount(() => {
  campaignChart?.dispose()
  couponChart?.dispose()
  conversionChart?.dispose()
})
</script>

<template>
  <div class="marketing-analytics space-y-6">
    <nav class="flex items-center space-x-2 text-sm text-muted-foreground">
      <router-link to="/admin/dashboard" class="hover:text-foreground">首页</router-link>
      <span>/</span>
      <span>CRM 管理</span>
      <span>/</span>
      <span class="text-foreground">营销分析</span>
    </nav>

    <div class="flex items-center justify-between">
      <h1 class="text-2xl font-bold">营销分析</h1>
      <Select v-model="timeRange" @update:model-value="loadAnalytics">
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
            <div class="p-3 rounded-full bg-blue-100">
              <TrendingUp class="h-6 w-6 text-blue-600" />
            </div>
            <div>
              <p class="text-2xl font-bold">{{ analytics?.totalCampaigns || 0 }}</p>
              <p class="text-sm text-muted-foreground">活动总数</p>
            </div>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardContent class="pt-6">
          <div class="flex items-center gap-4">
            <div class="p-3 rounded-full bg-green-100">
              <Users class="h-6 w-6 text-green-600" />
            </div>
            <div>
              <p class="text-2xl font-bold">{{ analytics?.totalParticipants || 0 }}</p>
              <p class="text-sm text-muted-foreground">参与人数</p>
            </div>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardContent class="pt-6">
          <div class="flex items-center gap-4">
            <div class="p-3 rounded-full bg-yellow-100">
              <ShoppingCart class="h-6 w-6 text-yellow-600" />
            </div>
            <div>
              <p class="text-2xl font-bold">{{ analytics?.totalConversions || 0 }}</p>
              <p class="text-sm text-muted-foreground">转化人数</p>
            </div>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardContent class="pt-6">
          <div class="flex items-center gap-4">
            <div class="p-3 rounded-full bg-red-100">
              <DollarSign class="h-6 w-6 text-red-600" />
            </div>
            <div>
              <p class="text-2xl font-bold">¥{{ (analytics?.totalRevenue || 0).toFixed(2) }}</p>
              <p class="text-sm text-muted-foreground">活动收入</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
      <Card>
        <CardContent class="pt-6">
          <div ref="campaignChartRef" class="h-[300px]"></div>
        </CardContent>
      </Card>
      <Card>
        <CardContent class="pt-6">
          <div ref="couponChartRef" class="h-[300px]"></div>
        </CardContent>
      </Card>
    </div>

    <Card>
      <CardContent class="pt-6">
        <div ref="conversionChartRef" class="h-[300px]"></div>
      </CardContent>
    </Card>

    <Card>
      <CardHeader>
        <CardTitle class="text-lg">活动效果排行</CardTitle>
      </CardHeader>
      <CardContent>
        <div class="border rounded-lg overflow-hidden">
          <table class="w-full">
            <thead class="bg-muted/50">
              <tr>
                <th class="px-4 py-3 text-left text-sm font-medium">排名</th>
                <th class="px-4 py-3 text-left text-sm font-medium">活动名称</th>
                <th class="px-4 py-3 text-left text-sm font-medium">类型</th>
                <th class="px-4 py-3 text-left text-sm font-medium">参与人数</th>
                <th class="px-4 py-3 text-left text-sm font-medium">转化人数</th>
                <th class="px-4 py-3 text-left text-sm font-medium">转化率</th>
                <th class="px-4 py-3 text-left text-sm font-medium">收入</th>
              </tr>
            </thead>
            <tbody class="divide-y">
              <tr v-if="!analytics?.campaignRanking || analytics.campaignRanking.length === 0">
                <td colspan="7" class="px-4 py-8 text-center text-muted-foreground">
                  暂无数据
                </td>
              </tr>
              <tr v-for="(campaign, index) in analytics?.campaignRanking" :key="campaign.id" class="hover:bg-muted/50">
                <td class="px-4 py-3 text-sm">{{ index + 1 }}</td>
                <td class="px-4 py-3 text-sm">{{ campaign.name }}</td>
                <td class="px-4 py-3 text-sm">{{ campaign.type }}</td>
                <td class="px-4 py-3 text-sm">{{ campaign.participants }}</td>
                <td class="px-4 py-3 text-sm">{{ campaign.conversions }}</td>
                <td class="px-4 py-3 text-sm">{{ campaign.conversionRate.toFixed(2) }}%</td>
                <td class="px-4 py-3 text-sm">¥{{ campaign.revenue.toFixed(2) }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  </div>
</template>

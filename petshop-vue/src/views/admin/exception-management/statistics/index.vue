﻿﻿﻿<script setup lang="ts">
import { ref, reactive, onMounted, computed, onUnmounted } from 'vue'
import { toast } from 'sonner'
import * as echarts from 'echarts'
import type { EChartsOption } from 'echarts'
import {
  getExceptionStatistics,
  getExceptionTrend,
  getExceptionTypeDistribution,
  getExceptionModuleDistribution,
  type ExceptionStatistics,
  type ExceptionTrendData,
  type ExceptionTypeDistribution,
  type ExceptionModuleDistribution
} from '@/api/admin/exception-management'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Search, RefreshCw, AlertTriangle, Clock, Loader2, CheckCircle, TrendingUp, Hourglass, AlertCircle, PieChart, BarChart3, Calendar, CalendarDays, CalendarRange } from 'lucide-vue-next'

const loading = ref(false)
const statistics = ref<ExceptionStatistics | null>(null)
const trendData = ref<ExceptionTrendData[]>([])
const typeDistribution = ref<ExceptionTypeDistribution[]>([])
const moduleDistribution = ref<ExceptionModuleDistribution[]>([])

const dateRange = reactive({
  startDate: new Date(new Date().setMonth(new Date().getMonth() - 1)).toISOString().split('T')[0],
  endDate: new Date().toISOString().split('T')[0]
})

const timeDimension = ref<'day' | 'week' | 'month'>('day')

let trendChart: echarts.ECharts | null = null
let typeChart: echarts.ECharts | null = null
let moduleChart: echarts.ECharts | null = null

const statCards = computed(() => {
  if (!statistics.value) return []
  
  return [
    {
      title: '异常总数',
      value: statistics.value.totalCount,
      suffix: '个',
      icon: AlertTriangle,
      color: 'text-blue-600',
      bgColor: 'bg-blue-100'
    },
    {
      title: '待处理',
      value: statistics.value.pendingCount,
      suffix: '个',
      icon: Clock,
      color: 'text-yellow-600',
      bgColor: 'bg-yellow-100'
    },
    {
      title: '处理中',
      value: statistics.value.processingCount,
      suffix: '个',
      icon: Loader2,
      color: 'text-blue-600',
      bgColor: 'bg-blue-100'
    },
    {
      title: '已解决',
      value: statistics.value.resolvedCount,
      suffix: '个',
      icon: CheckCircle,
      color: 'text-green-600',
      bgColor: 'bg-green-100'
    },
    {
      title: '解决率',
      value: statistics.value.resolutionRate,
      suffix: '%',
      icon: TrendingUp,
      color: 'text-gray-600',
      bgColor: 'bg-gray-100'
    },
    {
      title: '平均解决时长',
      value: statistics.value.avgResolutionTime,
      suffix: '小时',
      icon: Hourglass,
      color: 'text-red-600',
      bgColor: 'bg-red-100'
    }
  ]
})

const levelCards = computed(() => {
  if (!statistics.value) return []
  
  return [
    {
      title: '严重',
      value: statistics.value.criticalCount,
      color: 'text-red-600',
      bgColor: 'bg-red-100'
    },
    {
      title: '主要',
      value: statistics.value.majorCount,
      color: 'text-yellow-600',
      bgColor: 'bg-yellow-100'
    },
    {
      title: '次要',
      value: statistics.value.minorCount,
      color: 'text-blue-600',
      bgColor: 'bg-blue-100'
    },
    {
      title: '警告',
      value: statistics.value.warningCount,
      color: 'text-gray-600',
      bgColor: 'bg-gray-100'
    },
    {
      title: '提示',
      value: statistics.value.infoCount,
      color: 'text-green-600',
      bgColor: 'bg-green-100'
    }
  ]
})

const fetchStatistics = async () => {
  loading.value = true
  try {
    statistics.value = await getExceptionStatistics({
      startDate: dateRange.startDate,
      endDate: dateRange.endDate
    })
  } catch (error) {
    toast.error('获取统计数据失败')
    console.error('Error fetching statistics:', error)
  } finally {
    loading.value = false
  }
}

const fetchTrendData = async () => {
  try {
    trendData.value = await getExceptionTrend({
      startDate: dateRange.startDate,
      endDate: dateRange.endDate,
      type: timeDimension.value
    })
    renderTrendChart()
  } catch (error) {
    console.error('Error fetching trend data:', error)
  }
}

const fetchTypeDistribution = async () => {
  try {
    typeDistribution.value = await getExceptionTypeDistribution({
      startDate: dateRange.startDate,
      endDate: dateRange.endDate
    })
    renderTypeChart()
  } catch (error) {
    console.error('Error fetching type distribution:', error)
  }
}

const fetchModuleDistribution = async () => {
  try {
    moduleDistribution.value = await getExceptionModuleDistribution({
      startDate: dateRange.startDate,
      endDate: dateRange.endDate
    })
    renderModuleChart()
  } catch (error) {
    console.error('Error fetching module distribution:', error)
  }
}

const renderTrendChart = () => {
  if (!trendChart) return
  
  const dates = trendData.value.map((item) => item.date)
  const counts = trendData.value.map((item) => item.count)
  const resolvedCounts = trendData.value.map((item) => item.resolvedCount)
  
  const option: EChartsOption = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      }
    },
    legend: {
      data: ['异常数量', '解决数量']
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: dates,
      axisLabel: {
        rotate: timeDimension.value === 'day' ? 45 : 0
      }
    },
    yAxis: {
      type: 'value'
    },
    series: [
      {
        name: '异常数量',
        type: 'bar',
        data: counts,
        itemStyle: {
          color: '#3b82f6'
        }
      },
      {
        name: '解决数量',
        type: 'line',
        data: resolvedCounts,
        itemStyle: {
          color: '#22c55e'
        },
        smooth: true
      }
    ]
  }
  
  trendChart.setOption(option)
}

const renderTypeChart = () => {
  if (!typeChart) return
  
  const types = typeDistribution.value.map((item) => {
    const typeMap: Record<string, string> = {
      system: '系统异常',
      business: '业务异常',
      data: '数据异常',
      security: '安全异常',
      performance: '性能异常',
      other: '其他异常'
    }
    return typeMap[item.type] || item.type
  })
  
  const option: EChartsOption = {
    tooltip: {
      trigger: 'item',
      formatter: '{b}: {c}个 ({d}%)'
    },
    legend: {
      orient: 'vertical',
      left: 'left'
    },
    series: [
      {
        name: '异常类型',
        type: 'pie',
        radius: '50%',
        data: typeDistribution.value.map((item, index) => ({
          value: item.count,
          name: types[index]
        })),
        emphasis: {
          itemStyle: {
            shadowBlur: 10,
            shadowOffsetX: 0,
            shadowColor: 'rgba(0, 0, 0, 0.5)'
          }
        },
        label: {
          formatter: '{b}: {d}%'
        }
      }
    ]
  }
  
  typeChart.setOption(option)
}

const renderModuleChart = () => {
  if (!moduleChart) return
  
  const modules = moduleDistribution.value.map((item) => item.module)
  const counts = moduleDistribution.value.map((item) => item.count)
  
  const option: EChartsOption = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      }
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'value'
    },
    yAxis: {
      type: 'category',
      data: modules
    },
    series: [
      {
        name: '异常数量',
        type: 'bar',
        data: counts,
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 1, 0, [
            { offset: 0, color: '#83bff6' },
            { offset: 0.5, color: '#188df0' },
            { offset: 1, color: '#188df0' }
          ])
        },
        label: {
          show: true,
          position: 'right',
          formatter: '{c}个'
        }
      }
    ]
  }
  
  moduleChart.setOption(option)
}

const initCharts = () => {
  const trendChartDom = document.getElementById('trend-chart')
  const typeChartDom = document.getElementById('type-chart')
  const moduleChartDom = document.getElementById('module-chart')
  
  if (trendChartDom) {
    trendChart = echarts.init(trendChartDom)
  }
  if (typeChartDom) {
    typeChart = echarts.init(typeChartDom)
  }
  if (moduleChartDom) {
    moduleChart = echarts.init(moduleChartDom)
  }
}

const resizeCharts = () => {
  trendChart?.resize()
  typeChart?.resize()
  moduleChart?.resize()
}

const handleSearch = () => {
  fetchAllData()
}

const handleResetDate = () => {
  dateRange.startDate = new Date(new Date().setMonth(new Date().getMonth() - 1)).toISOString().split('T')[0]
  dateRange.endDate = new Date().toISOString().split('T')[0]
  fetchAllData()
}

const fetchAllData = async () => {
  await Promise.all([
    fetchStatistics(),
    fetchTrendData(),
    fetchTypeDistribution(),
    fetchModuleDistribution()
  ])
}

onMounted(() => {
  initCharts()
  fetchAllData()
  window.addEventListener('resize', resizeCharts)
})

onUnmounted(() => {
  window.removeEventListener('resize', resizeCharts)
  trendChart?.dispose()
  typeChart?.dispose()
  moduleChart?.dispose()
})
</script>

<template>
  <div class="exception-statistics-page space-y-6">
    <Card>
      <CardHeader class="pb-4">
        <CardTitle class="text-lg">数据筛选</CardTitle>
      </CardHeader>
      <CardContent>
        <div class="flex flex-wrap items-end gap-4">
          <div class="flex flex-col gap-2">
            <label class="text-sm font-medium">开始日期</label>
            <Input
              v-model="dateRange.startDate"
              type="date"
              class="w-[180px]"
            />
          </div>
          <div class="flex flex-col gap-2">
            <label class="text-sm font-medium">结束日期</label>
            <Input
              v-model="dateRange.endDate"
              type="date"
              class="w-[180px]"
            />
          </div>
          <div class="flex flex-col gap-2">
            <label class="text-sm font-medium">时间维度</label>
            <div class="flex rounded-lg border overflow-hidden">
              <button
                v-for="opt in [{ value: 'day', label: '按天', icon: Calendar }, { value: 'week', label: '按周', icon: CalendarDays }, { value: 'month', label: '按月', icon: CalendarRange }]"
                :key="opt.value"
                class="px-4 py-2 text-sm transition-colors"
                :class="timeDimension === opt.value ? 'bg-primary text-primary-foreground' : 'bg-background hover:bg-muted'"
                @click="timeDimension = opt.value as 'day' | 'week' | 'month'"
              >
                {{ opt.label }}
              </button>
            </div>
          </div>
          <div class="flex gap-2">
            <Button @click="handleSearch">
              <Search class="h-4 w-4 mr-2" />
              查询
            </Button>
            <Button variant="outline" @click="handleResetDate">
              <RefreshCw class="h-4 w-4 mr-2" />
              重置
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>

    <div class="relative">
      <div v-if="loading" class="absolute inset-0 bg-background/50 flex items-center justify-center z-10 rounded-lg">
        <div class="flex items-center gap-2">
          <Loader2 class="h-4 w-4 animate-spin" />
          <span class="text-sm text-muted-foreground">加载中...</span>
        </div>
      </div>
      
      <div class="statistics-content space-y-6">
        <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          <Card v-for="(card, index) in statCards" :key="index">
            <CardContent class="pt-6">
              <div class="flex items-center gap-4">
                <div :class="[card.bgColor, 'p-3 rounded-full']">
                  <component :is="card.icon" :class="[card.color, 'h-6 w-6']" />
                </div>
                <div>
                  <div class="text-sm text-muted-foreground">{{ card.title }}</div>
                  <div class="text-2xl font-bold">
                    {{ card.value }}
                    <span class="text-sm font-normal text-muted-foreground">{{ card.suffix }}</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <div class="flex items-center gap-2">
              <AlertCircle class="h-5 w-5 text-primary" />
              <CardTitle class="text-lg">异常级别分布</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <div class="grid grid-cols-2 md:grid-cols-5 gap-4">
              <div
                v-for="(card, index) in levelCards"
                :key="index"
                :class="[card.bgColor, 'p-5 rounded-lg text-center transition-all hover:-translate-y-1 hover:shadow-md']"
              >
                <div :class="[card.color, 'text-3xl font-bold mb-2']">{{ card.value }}</div>
                <div class="text-sm text-muted-foreground">{{ card.title }}</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div class="lg:col-span-2">
            <Card class="h-full">
              <CardHeader>
                <div class="flex items-center gap-2">
                  <TrendingUp class="h-5 w-5 text-primary" />
                  <CardTitle class="text-lg">异常趋势图</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <div id="trend-chart" class="h-[400px] w-full"></div>
              </CardContent>
            </Card>
          </div>

          <div>
            <Card class="h-full">
              <CardHeader>
                <div class="flex items-center gap-2">
                  <PieChart class="h-5 w-5 text-primary" />
                  <CardTitle class="text-lg">异常类型分布</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <div id="type-chart" class="h-[400px] w-full"></div>
              </CardContent>
            </Card>
          </div>
        </div>

        <Card>
          <CardHeader>
            <div class="flex items-center gap-2">
              <BarChart3 class="h-5 w-5 text-primary" />
              <CardTitle class="text-lg">异常模块分布</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <div id="module-chart" class="h-[500px] w-full"></div>
          </CardContent>
        </Card>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { toast } from 'sonner'
import { Download, RefreshCw, Calendar, TrendingUp, PieChart, BarChart3 } from 'lucide-vue-next'
import type { EChartsOption } from 'echarts'
import VChart from 'vue-echarts'
import {
  getAppointmentOverview,
  getAppointmentTrend,
  getAppointmentMonitors
} from '@/api/pms/appointment-control'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

// 统计数据
const overviewData = reactive({
  totalAppointments: 0,
  pendingConfirm: 0,
  completed: 0,
  cancelled: 0,
  completionRate: 0,
  cancellationRate: 0,
  revenue: 0
})

// 时间范围选择
const dateRange = ref<[Date, Date]>([
  new Date(new Date().setDate(new Date().getDate() - 30)),
  new Date()
])

// 时间单位
const timeUnit = ref<'day' | 'week' | 'month'>('day')

// 加载状态
const loading = ref(false)
const chartLoading = ref(false)

// 趋势图表数据
const trendChartData = ref<EChartsOption>({
  title: {
    text: '预约趋势分析',
    left: 'center'
  },
  tooltip: {
    trigger: 'axis',
    axisPointer: {
      type: 'shadow'
    }
  },
  legend: {
    data: ['预约总数', '已完成', '已取消', '待确认'],
    top: '10%'
  },
  grid: {
    left: '3%',
    right: '4%',
    bottom: '3%',
    top: '20%',
    containLabel: true
  },
  xAxis: {
    type: 'category',
    data: [] as string[],
    axisLabel: {
      rotate: 45
    }
  },
  yAxis: {
    type: 'value'
  },
  series: [
    {
      name: '预约总数',
      type: 'line',
      smooth: true,
      data: [] as number[],
      itemStyle: {
        color: '#409EFF'
      }
    },
    {
      name: '已完成',
      type: 'line',
      smooth: true,
      data: [] as number[],
      itemStyle: {
        color: '#67C23A'
      }
    },
    {
      name: '已取消',
      type: 'line',
      smooth: true,
      data: [] as number[],
      itemStyle: {
        color: '#F56C6C'
      }
    },
    {
      name: '待确认',
      type: 'line',
      smooth: true,
      data: [] as number[],
      itemStyle: {
        color: '#E6A23C'
      }
    }
  ]
})

// 预约类型分布饼图
const typePieChartData = ref<EChartsOption>({
  title: {
    text: '预约类型分布',
    left: 'center'
  },
  tooltip: {
    trigger: 'item',
    formatter: '{a} <br/>{b}: {c} ({d}%)'
  },
  legend: {
    orient: 'vertical',
    left: 'left',
    top: 'middle'
  },
  series: [
    {
      name: '预约类型',
      type: 'pie',
      radius: '60%',
      data: [
        { value: 0, name: '服务预约' },
        { value: 0, name: '商品预约' },
        { value: 0, name: '医疗预约' },
        { value: 0, name: '美容预约' }
      ] as Array<{ value: number; name: string }>,
      emphasis: {
        itemStyle: {
          shadowBlur: 10,
          shadowOffsetX: 0,
          shadowColor: 'rgba(0, 0, 0, 0.5)'
        }
      },
      itemStyle: {
        color: (params: any) => {
          const colors = ['#409EFF', '#67C23A', '#F56C6C', '#E6A23C']
          return colors[params.dataIndex % colors.length]
        }
      }
    }
  ]
})

// 商家预约排名柱状图
const merchantRankChartData = ref<EChartsOption>({
  title: {
    text: '商家预约排名 TOP10',
    left: 'center'
  },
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
    top: '15%',
    containLabel: true
  },
  xAxis: {
    type: 'value'
  },
  yAxis: {
    type: 'category',
    data: [] as string[],
    axisLabel: {
      interval: 0,
      rotate: 0
    }
  },
  series: [
    {
      name: '预约数量',
      type: 'bar',
      data: [] as number[],
      itemStyle: {
        color: new echarts.graphic.LinearGradient(0, 0, 1, 0, [
          { offset: 0, color: '#83bff6' },
          { offset: 0.5, color: '#188df0' },
          { offset: 1, color: '#188df0' }
        ])
      },
      label: {
        show: true,
        position: 'right'
      }
    }
  ]
})

// 格式化日期
const formatDate = (date: Date): string => {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

// 格式化数字（带千分位）
const formatNumber = (num: number): string => {
  return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')
}

// 格式化金额
const formatCurrency = (amount: number): string => {
  return `¥${amount.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`
}

// 加载概览数据
const loadOverviewData = async () => {
  loading.value = true
  try {
    const params = {
      startDate: formatDate(dateRange.value[0]),
      endDate: formatDate(dateRange.value[1])
    }
    const res = await getAppointmentOverview(params)
    if (res.code === 200 && res.data) {
      overviewData.totalAppointments = res.data.totalMonth
      overviewData.pendingConfirm = res.data.pendingMonth
      overviewData.completed = res.data.completedMonth
      overviewData.cancelled = res.data.cancelledMonth
      overviewData.completionRate = res.data.completionRate
      overviewData.cancellationRate = res.data.cancellationRate
      overviewData.revenue = res.data.revenueMonth
    }
  } catch (error) {
    toast.error('加载概览数据失败')
    console.error('加载概览数据失败:', error)
  } finally {
    loading.value = false
  }
}

// 加载趋势数据
const loadTrendData = async () => {
  chartLoading.value = true
  try {
    const params = {
      startDate: formatDate(dateRange.value[0]),
      endDate: formatDate(dateRange.value[1]),
      timeUnit: timeUnit.value
    }
    const res = await getAppointmentTrend(params)
    if (res.code === 200 && res.data) {
      const dates = res.data.map(item => item.date)
      const totals = res.data.map(item => item.total)
      const completed = res.data.map(item => item.completed)
      const cancelled = res.data.map(item => item.cancelled)
      const pending = res.data.map(item => item.pending)

      trendChartData.value.xAxis!.data = dates
      trendChartData.value.series![0].data = totals
      trendChartData.value.series![1].data = completed
      trendChartData.value.series![2].data = cancelled
      trendChartData.value.series![3].data = pending
    }
  } catch (error) {
    toast.error('加载趋势数据失败')
    console.error('加载趋势数据失败:', error)
  } finally {
    chartLoading.value = false
  }
}

// 加载商家排名数据
const loadMerchantRankData = async () => {
  try {
    const res = await getAppointmentMonitors({
      page: 1,
      pageSize: 10
    })
    if (res.code === 200 && res.data) {
      const merchants = res.data
        .sort((a, b) => b.totalAppointments - a.totalAppointments)
        .slice(0, 10)

      merchantRankChartData.value.yAxis!.data = merchants.map(m => m.merchantName)
      merchantRankChartData.value.series![0].data = merchants.map(m => m.totalAppointments)
    }
  } catch (error) {
    toast.error('加载商家排名数据失败')
    console.error('加载商家排名数据失败:', error)
  }
}

// 加载预约类型分布数据
const loadTypeDistributionData = async () => {
  try {
    // 模拟数据，实际应从 API 获取
    const typeData = [
      { value: 120, name: '服务预约' },
      { value: 80, name: '商品预约' },
      { value: 60, name: '医疗预约' },
      { value: 40, name: '美容预约' }
    ]
    typePieChartData.value.series![0].data = typeData
  } catch (error) {
    console.error('加载类型分布数据失败:', error)
  }
}

// 刷新所有数据
const refreshAllData = () => {
  loadOverviewData()
  loadTrendData()
  loadMerchantRankData()
  loadTypeDistributionData()
  toast.success('数据已刷新')
}

// 导出 Excel
const exportToExcel = () => {
  if (confirm('确定要导出当前数据为 Excel 吗？')) {
    // 模拟导出，实际应调用后端导出接口
    setTimeout(() => {
      toast.success('导出成功')
    }, 1000)
  }
}

// 时间范围变化处理
const onDateRangeChange = (value: any) => {
  if (value && value.length === 2) {
    dateRange.value = [new Date(value[0]), new Date(value[1])]
    loadOverviewData()
    loadTrendData()
  }
}

// 时间单位变化处理
const onTimeUnitChange = (value: string) => {
  timeUnit.value = value as 'day' | 'week' | 'month'
  loadTrendData()
}

onMounted(() => {
  loadOverviewData()
  loadTrendData()
  loadMerchantRankData()
  loadTypeDistributionData()
})
</script>

<template>
  <div class="appointment-overview p-6">
    <!-- 页面头部 -->
    <div class="page-header flex justify-between items-center mb-6">
      <div class="header-left">
        <h2 class="text-2xl font-bold text-gray-900 mb-1">预约数据汇总</h2>
        <p class="text-sm text-gray-500">PMS 系统 - 预约全局数据概览与分析</p>
      </div>
      <div class="header-right flex items-center gap-2">
        <input
          type="date"
          v-model="dateRange[0]"
          @change="onDateRangeChange"
          :disabled="loading"
          class="px-3 py-2 border border-gray-300 rounded-md text-sm"
        />
        <span class="text-gray-500">至</span>
        <input
          type="date"
          v-model="dateRange[1]"
          @change="onDateRangeChange"
          :disabled="loading"
          class="px-3 py-2 border border-gray-300 rounded-md text-sm"
        />
        <Select v-model="timeUnit" @update:model-value="onTimeUnitChange">
          <SelectTrigger class="w-[100px]">
            <SelectValue placeholder="时间单位" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="day">按日</SelectItem>
            <SelectItem value="week">按周</SelectItem>
            <SelectItem value="month">按月</SelectItem>
          </SelectContent>
        </Select>
        <Button
          variant="default"
          :disabled="loading"
          @click="refreshAllData"
          class="gap-2"
        >
          <RefreshCw class="w-4 h-4" />
          刷新
        </Button>
        <Button
          variant="outline"
          @click="exportToExcel"
          class="gap-2"
        >
          <Download class="w-4 h-4" />
          导出
        </Button>
      </div>
    </div>

    <!-- 数据概览卡片 -->
    <div class="stats-row grid grid-cols-4 gap-5 mb-5">
      <Card class="stat-card total-card hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
        <CardContent class="p-5 flex items-center">
          <div class="stat-icon w-20 h-20 rounded-full flex items-center justify-center mr-5 bg-gradient-to-br from-purple-500 to-purple-700 text-white">
            <Calendar class="w-10 h-10" />
          </div>
          <div class="stat-content flex-1">
            <div class="stat-title text-sm text-gray-500 mb-2">总预约数</div>
            <div class="stat-value text-3xl font-bold text-gray-900 mb-2">{{ formatNumber(overviewData.totalAppointments) }}</div>
            <div class="stat-detail flex gap-4 text-xs text-gray-500">
              <span>待确认：{{ formatNumber(overviewData.pendingConfirm) }}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card class="stat-card completed-card hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
        <CardContent class="p-5 flex items-center">
          <div class="stat-icon w-20 h-20 rounded-full flex items-center justify-center mr-5 bg-gradient-to-br from-green-400 to-cyan-500 text-white">
            <TrendingUp class="w-10 h-10" />
          </div>
          <div class="stat-content flex-1">
            <div class="stat-title text-sm text-gray-500 mb-2">已完成</div>
            <div class="stat-value text-3xl font-bold text-gray-900 mb-2">{{ formatNumber(overviewData.completed) }}</div>
            <div class="stat-detail flex gap-4 text-xs text-gray-500">
              <span>完成率：{{ overviewData.completionRate.toFixed(2) }}%</span>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card class="stat-card cancelled-card hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
        <CardContent class="p-5 flex items-center">
          <div class="stat-icon w-20 h-20 rounded-full flex items-center justify-center mr-5 bg-gradient-to-br from-pink-400 to-red-500 text-white">
            <PieChart class="w-10 h-10" />
          </div>
          <div class="stat-content flex-1">
            <div class="stat-title text-sm text-gray-500 mb-2">已取消</div>
            <div class="stat-value text-3xl font-bold text-gray-900 mb-2">{{ formatNumber(overviewData.cancelled) }}</div>
            <div class="stat-detail flex gap-4 text-xs text-gray-500">
              <span>取消率：{{ overviewData.cancellationRate.toFixed(2) }}%</span>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card class="stat-card revenue-card hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
        <CardContent class="p-5 flex items-center">
          <div class="stat-icon w-20 h-20 rounded-full flex items-center justify-center mr-5 bg-gradient-to-br from-blue-400 to-cyan-300 text-white">
            <BarChart3 class="w-10 h-10" />
          </div>
          <div class="stat-content flex-1">
            <div class="stat-title text-sm text-gray-500 mb-2">营收总额</div>
            <div class="stat-value text-3xl font-bold text-gray-900 mb-2">{{ formatCurrency(overviewData.revenue) }}</div>
            <div class="stat-detail flex gap-4 text-xs text-gray-500">
              <span>统计周期内</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>

    <!-- 图表区域 -->
    <div class="charts-row grid grid-cols-1 gap-5 mb-5">
      <!-- 预约趋势图 -->
      <Card class="shadow-md">
        <CardHeader>
          <CardTitle class="flex items-center gap-2 text-lg font-semibold">
            <TrendingUp class="w-5 h-5" />
            预约趋势分析
          </CardTitle>
        </CardHeader>
        <CardContent>
          <v-chart
            :option="trendChartData"
            :loading="chartLoading"
            autoresize
            style="height: 400px"
          />
        </CardContent>
      </Card>
    </div>

    <div class="charts-row grid grid-cols-2 gap-5 mb-5">
      <!-- 预约类型分布 -->
      <Card class="shadow-md">
        <CardHeader>
          <CardTitle class="flex items-center gap-2 text-lg font-semibold">
            <PieChart class="w-5 h-5" />
            预约类型分布
          </CardTitle>
        </CardHeader>
        <CardContent>
          <v-chart
            :option="typePieChartData"
            :loading="chartLoading"
            autoresize
            style="height: 350px"
          />
        </CardContent>
      </Card>

      <!-- 商家预约排名 -->
      <Card class="shadow-md">
        <CardHeader>
          <CardTitle class="flex items-center gap-2 text-lg font-semibold">
            <BarChart3 class="w-5 h-5" />
            商家预约排名
          </CardTitle>
        </CardHeader>
        <CardContent>
          <v-chart
            :option="merchantRankChartData"
            :loading="chartLoading"
            autoresize
            style="height: 350px"
          />
        </CardContent>
      </Card>
    </div>
  </div>
</template>

<style scoped lang="scss">
.appointment-overview {
  background-color: #f5f7fa;
  min-height: 100vh;
}
</style>

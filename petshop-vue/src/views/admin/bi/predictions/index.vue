<script setup lang="ts">
import { ref, reactive, onMounted, onUnmounted } from 'vue'
import {
  TrendingUp,
  LineChart,
  Clock,
  Download,
  RefreshCw,
  Settings,
  Play,
  Loader2
} from 'lucide-vue-next'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import type {
  RevenueForecast,
  OrderForecast,
  UserGrowthForecast,
  PredictionModel
} from '@/api/bi/predictions'
import {
  getRevenueForecast,
  getOrderForecast,
  getUserGrowthForecast,
  getPredictionModels
} from '@/api/bi/predictions'
import * as echarts from 'echarts'
import type { EChartsOption } from 'echarts'

const loading = ref(false)
const activeTab = ref('revenue')
const predictionPeriod = ref(3)
const showConfigDialog = ref(false)
const configForm = reactive({
  confidenceLevel: 95,
  includeSeasonality: true,
  algorithm: 'time_series'
})

const revenueData = ref<RevenueForecast | null>(null)
const orderData = ref<OrderForecast | null>(null)
const userData = ref<UserGrowthForecast | null>(null)
const models = ref<PredictionModel[]>([])
const modelStatus = ref<Record<string, string>>({})

const chartRefs = {
  revenueTrend: ref<HTMLElement | null>(null),
  revenueCategory: ref<HTMLElement | null>(null),
  orderTrend: ref<HTMLElement | null>(null),
  orderType: ref<HTMLElement | null>(null),
  userGrowth: ref<HTMLElement | null>(null),
  userChurn: ref<HTMLElement | null>(null)
}

const chartInstances = ref<Record<string, echarts.ECharts | null>>({})

const periodOptions = [
  { value: 1, label: '1 个月' },
  { value: 3, label: '3 个月' },
  { value: 6, label: '6 个月' },
  { value: 12, label: '12 个月' }
]

const algorithmOptions = [
  { value: 'time_series', label: '时间序列' },
  { value: 'linear_regression', label: '线性回归' },
  { value: 'random_forest', label: '随机森林' },
  { value: 'neural_network', label: '神经网络' }
]

const tabs = [
  { value: 'revenue', label: '营收预测' },
  { value: 'order', label: '订单预测' },
  { value: 'user', label: '用户增长预测' }
]

const loadPredictionData = async () => {
  loading.value = true
  try {
    if (activeTab.value === 'revenue') {
      const params = {
        horizon: predictionPeriod.value,
        horizonUnit: 'month' as const,
        includeByCategory: true,
        includeByMerchant: true,
        confidenceLevel: configForm.confidenceLevel / 100
      }
      revenueData.value = await getRevenueForecast(params)
      initRevenueCharts()
    } else if (activeTab.value === 'order') {
      const params = {
        horizon: predictionPeriod.value * 30,
        horizonUnit: 'day' as const,
        includeByType: true,
        confidenceLevel: configForm.confidenceLevel / 100
      }
      orderData.value = await getOrderForecast(params)
      initOrderCharts()
    } else if (activeTab.value === 'user') {
      const params = {
        horizon: predictionPeriod.value,
        horizonUnit: 'month' as const,
        includeChurn: true,
        includeSegments: true
      }
      userData.value = await getUserGrowthForecast(params)
      initUserCharts()
    }
  } catch (error) {
    console.error('加载预测数据失败')
  } finally {
    loading.value = false
  }
}

const loadModels = async () => {
  try {
    const res = await getPredictionModels({ pageSize: 50 })
    models.value = res.list || []
    modelStatus.value = {}
    models.value.forEach(model => {
      modelStatus.value[model.type] = model.status
    })
  } catch (error) {
    console.error('加载模型列表失败', error)
  }
}

const initChart = (refKey: keyof typeof chartRefs, option: EChartsOption) => {
  const ref = chartRefs[refKey]
  if (!ref.value) return

  if (!chartInstances.value[refKey]) {
    chartInstances.value[refKey] = echarts.init(ref.value)
  }
  
  const chart = chartInstances.value[refKey]
  chart?.setOption(option)
  
  window.addEventListener('resize', () => {
    chart?.resize()
  })
}

const initRevenueCharts = () => {
  if (!revenueData.value) return

  const trendOption: EChartsOption = {
    title: {
      text: '营收预测趋势',
      left: 'center'
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'cross'
      }
    },
    legend: {
      data: ['实际值', '预测值', '置信区间下限', '置信区间上限'],
      top: '10%'
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: revenueData.value.byMonth?.map(m => m.month) || []
    },
    yAxis: {
      type: 'value',
      name: '金额'
    },
    series: [
      {
        name: '实际值',
        type: 'line',
        data: revenueData.value.byMonth?.map(m => m.actual || null) || [],
        itemStyle: { color: '#67c23a' },
        connectNulls: true
      },
      {
        name: '预测值',
        type: 'line',
        data: revenueData.value.byMonth?.map(m => m.predicted) || [],
        itemStyle: { color: '#409eff' },
        lineStyle: { type: 'dashed' }
      },
      {
        name: '置信区间下限',
        type: 'line',
        data: revenueData.value.byMonth?.map(m => m.lower) || [],
        itemStyle: { color: '#909399' },
        lineStyle: { type: 'dotted' },
        showSymbol: false
      },
      {
        name: '置信区间上限',
        type: 'line',
        data: revenueData.value.byMonth?.map(m => m.upper) || [],
        itemStyle: { color: '#909399' },
        lineStyle: { type: 'dotted' },
        showSymbol: false
      }
    ]
  }

  const categoryOption: EChartsOption = {
    title: {
      text: '分类营收预测',
      left: 'center'
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      }
    },
    legend: {
      data: ['当前值', '预测值'],
      top: '10%'
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: revenueData.value.byCategory?.map(c => c.category) || [],
      axisLabel: {
        interval: 0,
        rotate: 30
      }
    },
    yAxis: {
      type: 'value',
      name: '金额'
    },
    series: [
      {
        name: '当前值',
        type: 'bar',
        data: revenueData.value.byCategory?.map(c => c.current) || [],
        itemStyle: { color: '#67c23a' }
      },
      {
        name: '预测值',
        type: 'bar',
        data: revenueData.value.byCategory?.map(c => c.predicted) || [],
        itemStyle: { color: '#409eff' }
      }
    ]
  }

  initChart('revenueTrend', trendOption)
  initChart('revenueCategory', categoryOption)
}

const initOrderCharts = () => {
  if (!orderData.value) return

  const trendOption: EChartsOption = {
    title: {
      text: '订单量预测趋势',
      left: 'center'
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'cross'
      }
    },
    legend: {
      data: ['实际值', '预测值', '置信区间'],
      top: '10%'
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: orderData.value.byDay?.map(d => d.date) || []
    },
    yAxis: {
      type: 'value',
      name: '订单数'
    },
    series: [
      {
        name: '实际值',
        type: 'line',
        data: orderData.value.byDay?.map(d => d.actual || null) || [],
        itemStyle: { color: '#67c23a' },
        connectNulls: true
      },
      {
        name: '预测值',
        type: 'line',
        data: orderData.value.byDay?.map(d => d.predicted) || [],
        itemStyle: { color: '#409eff' },
        lineStyle: { type: 'dashed' }
      }
    ]
  }

  const typeOption: EChartsOption = {
    title: {
      text: '服务类型订单预测',
      left: 'center'
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      }
    },
    legend: {
      data: ['当前值', '预测值'],
      top: '10%'
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: orderData.value.byServiceType?.map(s => s.serviceType) || [],
      axisLabel: {
        interval: 0,
        rotate: 30
      }
    },
    yAxis: {
      type: 'value',
      name: '订单数'
    },
    series: [
      {
        name: '当前值',
        type: 'bar',
        data: orderData.value.byServiceType?.map(s => s.current) || [],
        itemStyle: { color: '#67c23a' }
      },
      {
        name: '预测值',
        type: 'bar',
        data: orderData.value.byServiceType?.map(s => s.predicted) || [],
        itemStyle: { color: '#409eff' }
      }
    ]
  }

  initChart('orderTrend', trendOption)
  initChart('orderType', typeOption)
}

const initUserCharts = () => {
  if (!userData.value) return

  const growthOption: EChartsOption = {
    title: {
      text: '用户增长预测',
      left: 'center'
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'cross'
      }
    },
    legend: {
      data: ['总用户数', '新增用户', '流失用户'],
      top: '10%'
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: userData.value.byMonth?.map(m => m.month) || []
    },
    yAxis: {
      type: 'value',
      name: '用户数'
    },
    series: [
      {
        name: '总用户数',
        type: 'line',
        data: userData.value.byMonth?.map(m => m.total) || [],
        itemStyle: { color: '#409eff' },
        areaStyle: {
          opacity: 0.1
        }
      },
      {
        name: '新增用户',
        type: 'bar',
        data: userData.value.byMonth?.map(m => m.new) || [],
        itemStyle: { color: '#67c23a' }
      },
      {
        name: '流失用户',
        type: 'bar',
        data: userData.value.byMonth?.map(m => m.churn) || [],
        itemStyle: { color: '#f56c6c' }
      }
    ]
  }

  const churnOption: EChartsOption = {
    title: {
      text: '用户流失预测分析',
      left: 'center'
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      }
    },
    legend: {
      data: ['流失率', '风险用户数'],
      top: '10%'
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: userData.value.churnPrediction?.bySegment?.map(s => s.segment) || []
    },
    yAxis: [
      {
        type: 'value',
        name: '流失率 (%)',
        position: 'left'
      },
      {
        type: 'value',
        name: '风险用户数',
        position: 'right'
      }
    ],
    series: [
      {
        name: '流失率',
        type: 'line',
        data: userData.value.churnPrediction?.bySegment?.map(s => s.churnRate * 100) || [],
        itemStyle: { color: '#f56c6c' },
        yAxisIndex: 0
      },
      {
        name: '风险用户数',
        type: 'bar',
        data: userData.value.churnPrediction?.bySegment?.map(s => s.atRiskUsers) || [],
        itemStyle: { color: '#e6a23c' },
        yAxisIndex: 1
      }
    ]
  }

  initChart('userGrowth', growthOption)
  initChart('userChurn', churnOption)
}

const handleTabChange = (tab: string) => {
  activeTab.value = tab
  loadPredictionData()
}

const handlePeriodChange = () => {
  loadPredictionData()
}

const handleRefresh = () => {
  loadPredictionData()
  loadModels()
}

const handleExport = () => {
  console.log('导出功能开发中')
}

const handleTrainModel = async (type: string) => {
  console.log(`开始训练${type}预测模型...`)
}

const handleOpenConfig = () => {
  showConfigDialog.value = true
}

onMounted(() => {
  loadPredictionData()
  loadModels()
})

onUnmounted(() => {
  Object.values(chartInstances.value).forEach(chart => {
    chart?.dispose()
  })
})
</script>

<template>
  <div class="bi-predictions space-y-6">
    <div class="flex justify-between items-center">
      <h2 class="text-2xl font-bold text-gray-900 flex items-center gap-2">
        <TrendingUp class="w-6 h-6" />
        预测分析
      </h2>
      <div class="flex gap-3 items-center">
        <Select v-model="predictionPeriod" @update:model-value="handlePeriodChange">
          <SelectTrigger class="w-[120px]">
            <SelectValue placeholder="选择周期" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem v-for="opt in periodOptions" :key="opt.value" :value="opt.value">
              {{ opt.label }}
            </SelectItem>
          </SelectContent>
        </Select>
        <Button variant="outline" @click="handleOpenConfig">
          <Settings class="w-4 h-4 mr-2" />
          配置
        </Button>
        <Button variant="outline" @click="handleRefresh">
          <RefreshCw class="w-4 h-4 mr-2" />
          刷新
        </Button>
        <Button @click="handleExport">
          <Download class="w-4 h-4 mr-2" />
          导出
        </Button>
      </div>
    </div>

    <Card>
      <CardHeader>
        <div class="flex justify-between items-center">
          <div class="flex gap-1 border-b">
            <button
              v-for="tab in tabs"
              :key="tab.value"
              @click="handleTabChange(tab.value)"
              :class="[
                'px-4 py-2 text-sm font-medium transition-colors border-b-2 -mb-px',
                activeTab === tab.value
                  ? 'border-primary text-primary'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              ]"
            >
              {{ tab.label }}
            </button>
          </div>
          <div class="flex items-center gap-2">
            <Badge
              v-if="modelStatus[activeTab]"
              :variant="modelStatus[activeTab] === 'active' ? 'default' : 'secondary'"
            >
              <Loader2 v-if="modelStatus[activeTab] !== 'active'" class="w-3 h-3 mr-1 animate-spin" />
              {{ modelStatus[activeTab] === 'active' ? '模型正常' : '模型训练中' }}
            </Badge>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div v-if="loading" class="flex justify-center items-center py-12">
          <Loader2 class="w-6 h-6 animate-spin text-gray-400" />
        </div>
        <div v-else class="prediction-content min-h-[400px]">
          <template v-if="activeTab === 'revenue' && revenueData">
            <div class="grid grid-cols-4 gap-6 mb-6">
              <Card>
                <CardContent class="pt-6 text-center">
                  <div class="text-sm text-gray-500 mb-3">预测总营收</div>
                  <div class="text-2xl font-bold text-gray-900 mb-2">
                    ¥{{ revenueData.total?.predicted?.toLocaleString() }}
                  </div>
                  <div
                    class="text-sm font-bold"
                    :class="revenueData.total?.growth >= 0 ? 'text-green-600' : 'text-red-600'"
                  >
                    {{ revenueData.total?.growth >= 0 ? '↑' : '↓' }} {{ Math.abs(revenueData.total?.growth || 0) }}%
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent class="pt-6 text-center">
                  <div class="text-sm text-gray-500 mb-3">当前营收</div>
                  <div class="text-2xl font-bold text-gray-900">
                    ¥{{ revenueData.total?.current?.toLocaleString() }}
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent class="pt-6 text-center">
                  <div class="text-sm text-gray-500 mb-3">预测置信度</div>
                  <div class="text-2xl font-bold text-gray-900">
                    {{ (revenueData.total?.confidence || 0) * 100 }}%
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent class="pt-6 text-center">
                  <div class="text-sm text-gray-500 mb-3">增长趋势</div>
                  <div
                    class="text-2xl font-bold"
                    :class="revenueData.total?.growth >= 0 ? 'text-green-600' : 'text-red-600'"
                  >
                    {{ revenueData.total?.growth >= 0 ? '↑' : '↓' }} {{ Math.abs(revenueData.total?.growth || 0) }}%
                  </div>
                </CardContent>
              </Card>
            </div>

            <div class="space-y-6">
              <div ref="chartRefs.revenueTrend" class="w-full border border-gray-200 rounded-lg p-4 bg-white" style="height: 400px;"></div>
              <div ref="chartRefs.revenueCategory" class="w-full border border-gray-200 rounded-lg p-4 bg-white" style="height: 400px;"></div>
            </div>
          </template>

          <template v-if="activeTab === 'order' && orderData">
            <div class="grid grid-cols-4 gap-6 mb-6">
              <Card>
                <CardContent class="pt-6 text-center">
                  <div class="text-sm text-gray-500 mb-3">预测总订单</div>
                  <div class="text-2xl font-bold text-gray-900 mb-2">
                    {{ orderData.total?.predicted?.toLocaleString() }}
                  </div>
                  <div
                    class="text-sm font-bold"
                    :class="orderData.total?.growth >= 0 ? 'text-green-600' : 'text-red-600'"
                  >
                    {{ orderData.total?.growth >= 0 ? '↑' : '↓' }} {{ Math.abs(orderData.total?.growth || 0) }}%
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent class="pt-6 text-center">
                  <div class="text-sm text-gray-500 mb-3">当前订单</div>
                  <div class="text-2xl font-bold text-gray-900">
                    {{ orderData.total?.current?.toLocaleString() }}
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent class="pt-6 text-center">
                  <div class="text-sm text-gray-500 mb-3">预测置信度</div>
                  <div class="text-2xl font-bold text-gray-900">
                    {{ (orderData.total?.confidence || 0) * 100 }}%
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent class="pt-6 text-center">
                  <div class="text-sm text-gray-500 mb-3">高峰时段</div>
                  <div class="text-lg font-bold text-gray-900">
                    {{ orderData.seasonality?.peakDays?.slice(0, 2)?.join(', ') || '暂无' }}
                  </div>
                </CardContent>
              </Card>
            </div>

            <div class="space-y-6">
              <div ref="chartRefs.orderTrend" class="w-full border border-gray-200 rounded-lg p-4 bg-white" style="height: 400px;"></div>
              <div ref="chartRefs.orderType" class="w-full border border-gray-200 rounded-lg p-4 bg-white" style="height: 400px;"></div>
            </div>
          </template>

          <template v-if="activeTab === 'user' && userData">
            <div class="grid grid-cols-4 gap-6 mb-6">
              <Card>
                <CardContent class="pt-6 text-center">
                  <div class="text-sm text-gray-500 mb-3">预测总用户</div>
                  <div class="text-2xl font-bold text-gray-900 mb-2">
                    {{ userData.total?.predicted?.toLocaleString() }}
                  </div>
                  <div
                    class="text-sm font-bold"
                    :class="userData.total?.growth >= 0 ? 'text-green-600' : 'text-red-600'"
                  >
                    {{ userData.total?.growth >= 0 ? '↑' : '↓' }} {{ Math.abs(userData.total?.growth || 0) }}%
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent class="pt-6 text-center">
                  <div class="text-sm text-gray-500 mb-3">当前用户</div>
                  <div class="text-2xl font-bold text-gray-900">
                    {{ userData.total?.current?.toLocaleString() }}
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent class="pt-6 text-center">
                  <div class="text-sm text-gray-500 mb-3">预计新增</div>
                  <div class="text-2xl font-bold text-green-600">
                    +{{ userData.total?.newUsers?.toLocaleString() }}
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent class="pt-6 text-center">
                  <div class="text-sm text-gray-500 mb-3">预计流失</div>
                  <div class="text-2xl font-bold text-red-600">
                    -{{ userData.total?.churnUsers?.toLocaleString() }}
                  </div>
                </CardContent>
              </Card>
            </div>

            <div class="space-y-6">
              <div ref="chartRefs.userGrowth" class="w-full border border-gray-200 rounded-lg p-4 bg-white" style="height: 400px;"></div>
              <div ref="chartRefs.userChurn" class="w-full border border-gray-200 rounded-lg p-4 bg-white" style="height: 400px;"></div>
            </div>
          </template>

          <div
            v-if="!loading && ((!revenueData && activeTab === 'revenue') || (!orderData && activeTab === 'order') || (!userData && activeTab === 'user'))"
            class="text-center py-12 text-gray-500"
          >
            暂无预测数据
          </div>
        </div>
      </CardContent>
    </Card>

    <Dialog v-model:open="showConfigDialog">
      <DialogContent>
        <DialogHeader>
          <DialogTitle>预测配置</DialogTitle>
        </DialogHeader>
        <div class="space-y-4 py-4">
          <div class="space-y-2">
            <Label>置信水平: {{ configForm.confidenceLevel }}%</Label>
            <input
              type="range"
              v-model="configForm.confidenceLevel"
              min="80"
              max="99"
              step="1"
              class="w-full"
            />
          </div>
          <div class="flex items-center justify-between">
            <Label>季节性因素</Label>
            <input
              type="checkbox"
              v-model="configForm.includeSeasonality"
              class="h-4 w-4"
            />
          </div>
          <div class="space-y-2">
            <Label>预测算法</Label>
            <Select v-model="configForm.algorithm">
              <SelectTrigger>
                <SelectValue placeholder="请选择算法" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem v-for="opt in algorithmOptions" :key="opt.value" :value="opt.value">
                  {{ opt.label }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="showConfigDialog = false">取消</Button>
          <Button @click="showConfigDialog = false; handleRefresh()">保存并刷新</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>

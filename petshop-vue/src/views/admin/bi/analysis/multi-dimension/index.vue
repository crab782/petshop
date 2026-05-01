<script setup lang="ts">
import { ref, reactive, onMounted, onUnmounted } from 'vue'
import { Download, RefreshCw, Search, Plus, Trash2, Save, TrendingUp, ArrowUp, ArrowDown, BarChart3 } from 'lucide-vue-next'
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
import type { EChartsOption } from 'echarts'
import * as echarts from 'echarts'

const loading = ref(false)
const chartLoading = ref(false)

const dateRange = ref<[string, string]>([
  new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
  new Date().toISOString().split('T')[0]
])

let dynamicChartInstance: echarts.ECharts | null = null

const dimensionOptions = [
  { label: '时间维度', value: 'time' },
  { label: '地区维度', value: 'region' },
  { label: '商品分类', value: 'category' },
  { label: '用户群体', value: 'user' },
  { label: '商家类型', value: 'merchant' },
  { label: '价格区间', value: 'price' }
]

const metricOptions = [
  { label: '销售额', value: 'revenue' },
  { label: '订单量', value: 'orders' },
  { label: '用户数', value: 'users' },
  { label: '转化率', value: 'conversion' },
  { label: '客单价', value: 'avg_order' },
  { label: '利润率', value: 'profit' }
]

const chartTypeOptions = [
  { label: '柱状图', value: 'bar' },
  { label: '折线图', value: 'line' },
  { label: '饼图', value: 'pie' },
  { label: '面积图', value: 'area' }
]

const searchForm = reactive({
  dimensions: [] as string[],
  metrics: [] as string[],
  chartType: 'bar'
})

const savedAnalysis = ref<Array<{
  id: number
  name: string
  dimensions: string[]
  metrics: string[]
  chartType: string
  createdAt: string
}>>([])

const selectedSavedAnalysis = ref<number | null>(null)

const statisticsCards = ref([
  { title: '总销售额', value: 0, growth: 0, unit: '元' },
  { title: '总订单量', value: 0, growth: 0, unit: '单' },
  { title: '总用户数', value: 0, growth: 0, unit: '人' },
  { title: '平均转化率', value: 0, growth: 0, unit: '%' }
])

const dimensionData = reactive({
  time: ['2024-01', '2024-02', '2024-03', '2024-04', '2024-05', '2024-06'],
  region: ['华东', '华南', '华北', '西南', '西北', '东北'],
  category: ['宠物食品', '宠物用品', '宠物玩具', '宠物服饰', '清洁用品', '医疗保健'],
  user: ['新用户', '活跃用户', '沉默用户', '流失用户', 'VIP 用户', '普通用户'],
  merchant: ['品牌商家', '个人商家', '连锁店', '单店', '线上店', '线下店'],
  price: ['0-50 元', '50-100 元', '100-200 元', '200-500 元', '500-1000 元', '1000 元以上']
})

const metricData = reactive({
  revenue: [250000, 320000, 280000, 350000, 420000, 380000],
  orders: [1250, 1580, 1420, 1750, 2100, 1900],
  users: [850, 1020, 950, 1150, 1320, 1200],
  conversion: [3.2, 3.8, 3.5, 4.1, 4.5, 4.2],
  avg_order: [200, 202, 197, 200, 200, 200],
  profit: [45, 48, 46, 50, 52, 51]
})

const initDynamicChart = () => {
  const chartDom = document.getElementById('dynamic-chart')
  if (!chartDom) return
  
  dynamicChartInstance = echarts.init(chartDom)
  
  const dimensions = searchForm.dimensions.length > 0 ? searchForm.dimensions : ['time']
  const metrics = searchForm.metrics.length > 0 ? searchForm.metrics : ['revenue']
  const chartType = searchForm.chartType || 'bar'
  
  const dimensionLabels = dimensions.map(d => dimensionOptions.find(opt => opt.value === d)?.label || d)
  const dimensionDataList = dimensions.map(d => dimensionData[d as keyof typeof dimensionData] || []).flat()
  
  const series = metrics.map((metric, index) => {
    const metricLabel = metricOptions.find(opt => opt.value === metric)?.label || metric
    const colors = ['#5470c6', '#91cc75', '#fac858', '#ee6666', '#73c0de', '#3ba272']
    
    if (chartType === 'pie') {
      return {
        name: metricLabel,
        type: 'pie',
        radius: '50%',
        data: (dimensionDataList || dimensionData.time).map((label: string, i: number) => ({
          name: label,
          value: Math.floor(Math.random() * 1000) + 100
        })),
        emphasis: {
          itemStyle: {
            shadowBlur: 10,
            shadowOffsetX: 0,
            shadowColor: 'rgba(0, 0, 0, 0.5)'
          }
        }
      }
    }
    
    return {
      name: metricLabel,
      type: chartType === 'area' ? 'line' : chartType,
      stack: chartType === 'area' ? 'total' : undefined,
      areaStyle: chartType === 'area' ? { opacity: 0.3 } : undefined,
      smooth: true,
      data: Array.from({ length: 6 }, () => Math.floor(Math.random() * 1000) + 100),
      itemStyle: { color: colors[index % colors.length] }
    }
  })
  
  const option: EChartsOption = {
    tooltip: {
      trigger: chartType === 'pie' ? 'item' : 'axis',
      axisPointer: {
        type: chartType === 'pie' ? 'none' : 'shadow'
      }
    },
    legend: {
      data: metrics.map(m => metricOptions.find(opt => opt.value === m)?.label || m),
      bottom: 0
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '10%',
      top: '3%',
      containLabel: true
    },
    xAxis: chartType !== 'pie' ? {
      type: 'category',
      data: dimensionDataList.length > 0 ? dimensionDataList : dimensionData.time,
      axisLabel: {
        rotate: dimensionDataList.length > 6 ? 45 : 0
      }
    } : undefined,
    yAxis: chartType !== 'pie' ? {
      type: 'value'
    } : undefined,
    series
  }
  
  dynamicChartInstance.setOption(option)
}

const loadMultiDimensionAnalysis = async () => {
  try {
    loading.value = true
    chartLoading.value = true
    
    statisticsCards.value = [
      { title: '总销售额', value: 1850000, growth: 15.8, unit: '元' },
      { title: '总订单量', value: 9250, growth: 12.3, unit: '单' },
      { title: '总用户数', value: 6520, growth: 18.5, unit: '人' },
      { title: '平均转化率', value: 3.8, growth: 5.2, unit: '%' }
    ]
    
    setTimeout(() => {
      initDynamicChart()
      chartLoading.value = false
    }, 100)
  } catch (error) {
    console.error('加载多维度分析数据失败:', error)
  } finally {
    loading.value = false
  }
}

const handleAddDimension = () => {
  if (searchForm.dimensions.length >= 3) {
    return
  }
  searchForm.dimensions.push('time')
  initDynamicChart()
}

const handleAddMetric = () => {
  if (searchForm.metrics.length >= 5) {
    return
  }
  searchForm.metrics.push('revenue')
  initDynamicChart()
}

const handleRemoveDimension = (index: number) => {
  searchForm.dimensions.splice(index, 1)
  initDynamicChart()
}

const handleRemoveMetric = (index: number) => {
  searchForm.metrics.splice(index, 1)
  initDynamicChart()
}

const handleDimensionChange = (index: number, value: string) => {
  searchForm.dimensions[index] = value
  initDynamicChart()
}

const handleMetricChange = (index: number, value: string) => {
  searchForm.metrics[index] = value
  initDynamicChart()
}

const handleChartTypeChange = (value: string) => {
  searchForm.chartType = value
  initDynamicChart()
}

const handleSaveAnalysis = () => {
  const name = `分析方案 ${savedAnalysis.value.length + 1}`
  savedAnalysis.value.push({
    id: Date.now(),
    name,
    dimensions: [...searchForm.dimensions],
    metrics: [...searchForm.metrics],
    chartType: searchForm.chartType,
    createdAt: new Date().toISOString()
  })
}

const handleLoadAnalysis = (id: number) => {
  const analysis = savedAnalysis.value.find(a => a.id === id)
  if (analysis) {
    searchForm.dimensions = [...analysis.dimensions]
    searchForm.metrics = [...analysis.metrics]
    searchForm.chartType = analysis.chartType
    selectedSavedAnalysis.value = id
    initDynamicChart()
  }
}

const handleDeleteAnalysis = (id: number) => {
  const index = savedAnalysis.value.findIndex(a => a.id === id)
  if (index !== -1) {
    savedAnalysis.value.splice(index, 1)
    if (selectedSavedAnalysis.value === id) {
      selectedSavedAnalysis.value = null
    }
  }
}

const handleExport = () => {
  setTimeout(() => {
    console.log('导出成功')
  }, 1500)
}

const handleReset = () => {
  searchForm.dimensions = []
  searchForm.metrics = []
  searchForm.chartType = 'bar'
  selectedSavedAnalysis.value = null
  initDynamicChart()
}

const handleResize = () => {
  dynamicChartInstance?.resize()
}

onMounted(() => {
  loadMultiDimensionAnalysis()
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
  dynamicChartInstance?.dispose()
})
</script>

<template>
  <div class="multi-dimension-analysis-page p-5 space-y-6">
    <div class="flex justify-between items-center">
      <h2 class="text-2xl font-bold text-gray-900">多维度分析</h2>
      <div class="flex items-center gap-3">
        <input
          type="date"
          v-model="dateRange[0]"
          class="border rounded px-3 py-2"
        />
        <span class="text-gray-500">至</span>
        <input
          type="date"
          v-model="dateRange[1]"
          class="border rounded px-3 py-2"
        />
        <Button @click="loadMultiDimensionAnalysis" :disabled="loading">
          <RefreshCw class="w-4 h-4 mr-2" :class="{ 'animate-spin': loading }" />
          刷新
        </Button>
        <Button variant="secondary" @click="handleExport">
          <Download class="w-4 h-4 mr-2" />
          导出
        </Button>
      </div>
    </div>
    
    <div class="grid grid-cols-4 gap-5">
      <Card v-for="(stat, index) in statisticsCards" :key="index">
        <CardContent class="pt-6 text-center">
          <div class="text-sm text-gray-500 mb-3">{{ stat.title }}</div>
          <div class="text-2xl font-bold text-gray-900 mb-2">
            {{ typeof stat.value === 'number' ? stat.value.toLocaleString() : stat.value }}
            <span class="text-sm text-gray-400 ml-1">{{ stat.unit }}</span>
          </div>
          <div
            class="text-sm font-medium flex items-center justify-center gap-1"
            :class="stat.growth > 0 ? 'text-green-600' : 'text-red-600'"
          >
            <ArrowUp v-if="stat.growth > 0" class="w-4 h-4" />
            <ArrowDown v-else class="w-4 h-4" />
            {{ Math.abs(stat.growth) }}%
          </div>
        </CardContent>
      </Card>
    </div>
    
    <div class="grid grid-cols-3 gap-5">
      <Card>
        <CardHeader>
          <div class="flex justify-between items-center">
            <CardTitle>维度配置</CardTitle>
            <Button size="sm" @click="handleAddDimension" :disabled="searchForm.dimensions.length >= 3">
              <Plus class="w-4 h-4 mr-1" />
              添加维度
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div class="space-y-3 min-h-[200px]">
            <div
              v-for="(dimension, index) in searchForm.dimensions"
              :key="`dim-${index}`"
              class="flex items-center gap-2"
            >
              <Select :model-value="dimension" @update:model-value="handleDimensionChange(index, $event)">
                <SelectTrigger class="flex-1">
                  <SelectValue placeholder="选择维度" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem v-for="opt in dimensionOptions" :key="opt.value" :value="opt.value">
                    {{ opt.label }}
                  </SelectItem>
                </SelectContent>
              </Select>
              <Button size="sm" variant="ghost" @click="handleRemoveDimension(index)">
                <Trash2 class="w-4 h-4 text-red-500" />
              </Button>
            </div>
            <div v-if="searchForm.dimensions.length === 0" class="text-center py-8 text-gray-500">
              暂无维度
            </div>
          </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader>
          <div class="flex justify-between items-center">
            <CardTitle>指标配置</CardTitle>
            <Button size="sm" @click="handleAddMetric" :disabled="searchForm.metrics.length >= 5">
              <Plus class="w-4 h-4 mr-1" />
              添加指标
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div class="space-y-3 min-h-[200px]">
            <div
              v-for="(metric, index) in searchForm.metrics"
              :key="`metric-${index}`"
              class="flex items-center gap-2"
            >
              <Select :model-value="metric" @update:model-value="handleMetricChange(index, $event)">
                <SelectTrigger class="flex-1">
                  <SelectValue placeholder="选择指标" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem v-for="opt in metricOptions" :key="opt.value" :value="opt.value">
                    {{ opt.label }}
                  </SelectItem>
                </SelectContent>
              </Select>
              <Button size="sm" variant="ghost" @click="handleRemoveMetric(index)">
                <Trash2 class="w-4 h-4 text-red-500" />
              </Button>
            </div>
            <div v-if="searchForm.metrics.length === 0" class="text-center py-8 text-gray-500">
              暂无指标
            </div>
          </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader>
          <div class="flex justify-between items-center">
            <CardTitle>图表类型</CardTitle>
            <Button size="sm" variant="outline" @click="handleSaveAnalysis">
              <Save class="w-4 h-4 mr-1" />
              保存方案
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div class="flex border rounded-lg overflow-hidden">
            <button
              v-for="item in chartTypeOptions"
              :key="item.value"
              @click="handleChartTypeChange(item.value)"
              :class="[
                'flex-1 px-4 py-2 text-sm transition-colors',
                searchForm.chartType === item.value
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-white hover:bg-gray-50'
              ]"
            >
              {{ item.label }}
            </button>
          </div>
          
          <div class="mt-5 pt-4 border-t">
            <h4 class="font-medium mb-3">已保存方案</h4>
            <div v-if="savedAnalysis.length === 0" class="text-center py-4 text-gray-500 text-sm">
              暂无保存的方案
            </div>
            <div v-else class="flex flex-wrap gap-2">
              <Button
                v-for="item in savedAnalysis"
                :key="item.id"
                :variant="selectedSavedAnalysis === item.id ? 'default' : 'outline'"
                size="sm"
                @click="handleLoadAnalysis(item.id)"
              >
                {{ item.name }}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
    
    <Card>
      <CardHeader>
        <div class="flex justify-between items-center">
          <CardTitle>动态分析图表</CardTitle>
          <Badge variant="secondary">自定义维度组合</Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div v-if="chartLoading" class="flex justify-center items-center py-12">
          <RefreshCw class="w-6 h-6 animate-spin text-gray-400" />
        </div>
        <div v-else id="dynamic-chart" class="w-full" style="height: 500px;"></div>
      </CardContent>
    </Card>
    
    <Card>
      <CardHeader>
        <div class="flex justify-between items-center">
          <CardTitle>分析结果</CardTitle>
          <Button size="sm" @click="loadMultiDimensionAnalysis">
            重新分析
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div class="grid grid-cols-3 gap-4 text-sm">
          <div class="flex justify-between p-3 bg-gray-50 rounded">
            <span class="text-gray-500">维度数量</span>
            <Badge>{{ searchForm.dimensions.length }}</Badge>
          </div>
          <div class="flex justify-between p-3 bg-gray-50 rounded">
            <span class="text-gray-500">指标数量</span>
            <Badge variant="secondary">{{ searchForm.metrics.length }}</Badge>
          </div>
          <div class="flex justify-between p-3 bg-gray-50 rounded">
            <span class="text-gray-500">图表类型</span>
            <Badge variant="outline">{{ chartTypeOptions.find(t => t.value === searchForm.chartType)?.label || '-' }}</Badge>
          </div>
          <div class="col-span-3 flex justify-between p-3 bg-gray-50 rounded">
            <span class="text-gray-500">数据维度</span>
            <span>{{ searchForm.dimensions.map(d => dimensionOptions.find(opt => opt.value === d)?.label).join(' + ') || '无' }}</span>
          </div>
          <div class="col-span-3 flex justify-between p-3 bg-gray-50 rounded">
            <span class="text-gray-500">分析指标</span>
            <span>{{ searchForm.metrics.map(m => metricOptions.find(opt => opt.value === m)?.label).join(' + ') || '无' }}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  </div>
</template>

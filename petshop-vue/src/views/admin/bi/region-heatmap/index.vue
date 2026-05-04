<script setup lang="ts">
import { ref, reactive, onMounted, onUnmounted, watch } from 'vue'
import * as echarts from 'echarts'
import type { ECharts } from 'echarts'
// China map registration removed - requires separate map data package
import { Calendar, Map, AlertTriangle, BarChart3 } from 'lucide-vue-next'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'

interface Anomaly {
  region: string
  metric: string
  surgePercentage: number
  analysis: string
}

interface RegionStats {
  topRegion: string
  topValue: number
  bottomRegion: string
  bottomValue: number
  average: number
  total: number
}

interface RegionData {
  name: string
  value: number
  growth: number
  orders: number
  sales: number
  users: number
}

const mapChartRef = ref<HTMLElement>()
const regionChartRef = ref<HTMLElement>()
let mapChart: ECharts | null = null
let regionChart: ECharts | null = null

const timeDimension = ref('realtime')
const customDateRange = ref<[Date, Date] | null>(null)
const dataType = ref('orders')
const currentLevel = ref('province')
const selectedProvince = ref('')

const anomalies = ref<Anomaly[]>([])
const stats = reactive<RegionStats>({
  topRegion: '',
  topValue: 0,
  bottomRegion: '',
  bottomValue: 0,
  average: 0,
  total: 0
})

const regionDetailVisible = ref(false)
const selectedRegion = ref('')
const selectedRegionData = reactive<RegionData>({
  name: '',
  value: 0,
  growth: 0,
  orders: 0,
  sales: 0,
  users: 0
})

const timeOptions = [
  { value: 'realtime', label: '实时' },
  { value: 'today', label: '今日' },
  { value: 'week', label: '本周' },
  { value: 'custom', label: '自定义' }
]

const dataTypeOptions = [
  { value: 'orders', label: '订单量' },
  { value: 'sales', label: '销售额' },
  { value: 'users', label: '用户数' },
  { value: 'products', label: '商品数' }
]

const getMapTitle = () => {
  const typeMap: Record<string, string> = {
    orders: '订单量',
    sales: '销售额',
    users: '用户数',
    products: '商品数'
  }
  const timeMap: Record<string, string> = {
    realtime: '实时',
    today: '今日',
    week: '本周',
    custom: '自定义'
  }
  return `${timeMap[timeDimension.value]}${typeMap[dataType.value]}热力图`
}

const getAnomalyVariant = (surgePercentage: number) => {
  if (surgePercentage > 500) return 'destructive'
  if (surgePercentage > 300) return 'warning'
  return 'default'
}

const formatNumber = (num: number) => {
  return num.toLocaleString('zh-CN', { maximumFractionDigits: 2 })
}

const generateMockData = () => {
  const provinces = [
    '广东', '北京', '上海', '江苏', '浙江', '山东', '河南', '四川',
    '湖北', '湖南', '河北', '福建', '安徽', '辽宁', '陕西', '江西',
    '重庆', '云南', '广西', '山西', '天津', '贵州', '吉林', '新疆',
    '甘肃', '海南', '内蒙古', '宁夏', '青海', '西藏', '黑龙江'
  ]
  
  return provinces.map(province => {
    const baseValue = Math.random() * 10000
    return {
      name: province,
      value: Math.floor(baseValue),
      growth: (Math.random() * 100 - 30).toFixed(2),
      orders: Math.floor(baseValue * 0.8),
      sales: Math.floor(baseValue * 100),
      users: Math.floor(baseValue * 0.5)
    }
  })
}

const generateAnomalies = (data: RegionData[]) => {
  const anomalies: Anomaly[] = []
  
  data.forEach(region => {
    const surgePercentage = Math.floor(Math.random() * 600) - 100
    if (surgePercentage > 200) {
      anomalies.push({
        region: region.name,
        metric: dataType.value === 'orders' ? '订单量' : 
                dataType.value === 'sales' ? '销售额' :
                dataType.value === 'users' ? '用户数' : '商品数',
        surgePercentage: surgePercentage,
        analysis: surgePercentage > 300 
          ? '受促销活动影响，出现销售高峰'
          : '区域需求增长，建议增加库存'
      })
    }
  })
  
  return anomalies.sort((a, b) => b.surgePercentage - a.surgePercentage).slice(0, 5)
}

const calculateStats = (data: RegionData[]) => {
  const sorted = [...data].sort((a, b) => b.value - a.value)
  const total = data.reduce((sum, item) => sum + item.value, 0)
  
  stats.topRegion = sorted[0]?.name || ''
  stats.topValue = sorted[0]?.value || 0
  stats.bottomRegion = sorted[sorted.length - 1]?.name || ''
  stats.bottomValue = sorted[sorted.length - 1]?.value || 0
  stats.average = total / data.length
  stats.total = total
}

const initMapChart = () => {
  if (!mapChartRef.value) return
  
  mapChart = echarts.init(mapChartRef.value)
  
  const option = {
    tooltip: {
      trigger: 'item',
      formatter: (params: any) => {
        if (!params.value) return params.name + ': 无数据'
        return `${params.name}<br/>${dataType.value === 'sales' ? '¥' : ''}${formatNumber(params.value)}<br/>环比：${params.data.growth}%`
      }
    },
    visualMap: {
      min: 0,
      max: 10000,
      left: 'left',
      top: 'bottom',
      text: ['高', '低'],
      calculable: true,
      inRange: {
        color: ['#e0ffff', '#006edd']
      },
      textStyle: {
        color: '#333'
      }
    },
    geo: {
      map: 'china',
      roam: true,
      zoom: 1.2,
      label: {
        show: false
      },
      itemStyle: {
        areaColor: '#f3f3f3',
        borderColor: '#666',
        borderWidth: 1
      },
      emphasis: {
        itemStyle: {
          areaColor: '#2a333d'
        },
        label: {
          show: true,
          color: '#fff'
        }
      }
    },
    series: [
      {
        name: dataType.value,
        type: 'map',
        geoIndex: 0,
        data: [] as any[]
      }
    ]
  }
  
  mapChart.setOption(option)
  
  mapChart.on('click', (params: any) => {
    if (params.componentType === 'series') {
      handleRegionClick(params)
    }
  })
  
  window.addEventListener('resize', () => {
    mapChart?.resize()
  })
}

const initRegionChart = () => {
  if (!regionChartRef.value) return
  
  regionChart = echarts.init(regionChartRef.value)
  
  const option = {
    title: {
      text: '趋势分析',
      left: 'center'
    },
    tooltip: {
      trigger: 'axis'
    },
    xAxis: {
      type: 'category',
      data: ['周一', '周二', '周三', '周四', '周五', '周六', '周日']
    },
    yAxis: {
      type: 'value'
    },
    series: [
      {
        name: '数值',
        type: 'bar',
        data: [] as number[],
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: '#83bff6' },
            { offset: 1, color: '#188df0' }
          ])
        }
      }
    ]
  }
  
  regionChart.setOption(option)
}

const handleRegionClick = (params: any) => {
  selectedRegion.value = params.name
  selectedRegionData.name = params.name
  selectedRegionData.value = params.value
  selectedRegionData.growth = params.data.growth
  selectedRegionData.orders = params.data.orders
  selectedRegionData.sales = params.data.sales
  selectedRegionData.users = params.data.users
  
  regionDetailVisible.value = true
  
  if (regionChart) {
    const trendData = Array.from({ length: 7 }, () => Math.floor(Math.random() * params.value * 0.3))
    regionChart.setOption({
      series: [{
        data: trendData
      }]
    })
  }
}

const updateMapData = () => {
  const data = generateMockData()
  
  anomalies.value = generateAnomalies(data)
  calculateStats(data)
  
  if (mapChart) {
    mapChart.setOption({
      series: [{
        data: data.map(item => ({
          name: item.name,
          value: item.value,
          growth: item.growth,
          orders: item.orders,
          sales: item.sales,
          users: item.users
        }))
      }]
    })
  }
}

watch([timeDimension, dataType], () => {
  updateMapData()
})

onMounted(() => {
  initMapChart()
  initRegionChart()
  updateMapData()
})

onUnmounted(() => {
  if (mapChart) {
    mapChart.dispose()
  }
  if (regionChart) {
    regionChart.dispose()
  }
})
</script>

<template>
  <div class="region-heatmap p-5 space-y-5">
    <Card>
      <CardContent class="pt-6">
        <div class="flex justify-between items-center flex-wrap gap-3">
          <div class="flex items-center gap-2">
            <Map class="w-6 h-6 text-gray-600" />
            <h2 class="text-xl font-semibold">区域热力图</h2>
          </div>
          <div class="flex items-center gap-3 flex-wrap">
            <div class="flex border rounded-lg overflow-hidden">
              <button
                v-for="opt in timeOptions"
                :key="opt.value"
                @click="timeDimension = opt.value"
                :class="[
                  'px-4 py-2 text-sm transition-colors',
                  timeDimension === opt.value
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-white hover:bg-gray-50'
                ]"
              >
                {{ opt.label }}
              </button>
            </div>
            
            <input
              v-if="timeDimension === 'custom'"
              type="date"
              class="border rounded px-3 py-2"
            />
            
            <Select v-model="dataType" @update:model-value="updateMapData">
              <SelectTrigger class="w-[150px]">
                <SelectValue placeholder="选择数据类型" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem v-for="opt in dataTypeOptions" :key="opt.value" :value="opt.value">
                  {{ opt.label }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </CardContent>
    </Card>

    <div class="grid grid-cols-12 gap-4">
      <div class="col-span-12 lg:col-span-9">
        <Card>
          <CardHeader>
            <div class="flex justify-between items-center">
              <CardTitle>{{ getMapTitle() }}</CardTitle>
              <Badge variant="secondary">{{ currentLevel }}</Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div ref="mapChartRef" class="w-full" style="height: 600px;"></div>
          </CardContent>
        </Card>
      </div>

      <div class="col-span-12 lg:col-span-3 space-y-4">
        <Card>
          <CardHeader>
            <CardTitle class="flex items-center gap-2">
              <AlertTriangle class="w-5 h-5" />
              异常检测
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div class="space-y-3">
              <Alert
                v-for="anomaly in anomalies"
                :key="anomaly.region"
                :variant="getAnomalyVariant(anomaly.surgePercentage)"
              >
                <AlertTitle class="font-semibold">{{ anomaly.region }}</AlertTitle>
                <AlertDescription>
                  <div class="space-y-1 text-sm">
                    <div class="flex justify-between">
                      <span class="text-gray-500">指标:</span>
                      <span>{{ anomaly.metric }}</span>
                    </div>
                    <div class="flex justify-between">
                      <span class="text-gray-500">涨幅:</span>
                      <span :class="{ 'text-red-500 font-bold text-lg': anomaly.surgePercentage > 300 }">
                        +{{ anomaly.surgePercentage }}%
                      </span>
                    </div>
                    <div class="flex justify-between">
                      <span class="text-gray-500">分析:</span>
                      <span>{{ anomaly.analysis }}</span>
                    </div>
                  </div>
                </AlertDescription>
              </Alert>
            </div>
            <div v-if="anomalies.length === 0" class="text-center py-8 text-gray-500">
              暂无异常数据
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle class="flex items-center gap-2">
              <BarChart3 class="w-5 h-5" />
              区域统计
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div class="space-y-3 text-sm">
              <div class="flex justify-between py-2 border-b">
                <span class="text-gray-500">最高值区域</span>
                <span class="font-medium">{{ stats.topRegion || '-' }}</span>
              </div>
              <div class="flex justify-between py-2 border-b">
                <span class="text-gray-500">最高值</span>
                <span class="font-medium">{{ formatNumber(stats.topValue) }}</span>
              </div>
              <div class="flex justify-between py-2 border-b">
                <span class="text-gray-500">最低值区域</span>
                <span class="font-medium">{{ stats.bottomRegion || '-' }}</span>
              </div>
              <div class="flex justify-between py-2 border-b">
                <span class="text-gray-500">最低值</span>
                <span class="font-medium">{{ formatNumber(stats.bottomValue) }}</span>
              </div>
              <div class="flex justify-between py-2 border-b">
                <span class="text-gray-500">平均值</span>
                <span class="font-medium">{{ formatNumber(stats.average) }}</span>
              </div>
              <div class="flex justify-between py-2">
                <span class="text-gray-500">总计</span>
                <span class="font-medium">{{ formatNumber(stats.total) }}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>

    <Dialog v-model:open="regionDetailVisible">
      <DialogContent class="max-w-[600px]">
        <DialogHeader>
          <DialogTitle>{{ selectedRegion }}</DialogTitle>
        </DialogHeader>
        <div class="grid grid-cols-2 gap-4 text-sm">
          <div class="flex justify-between p-3 bg-gray-50 rounded">
            <span class="text-gray-500">区域名称</span>
            <span class="font-medium">{{ selectedRegion }}</span>
          </div>
          <div class="flex justify-between p-3 bg-gray-50 rounded">
            <span class="text-gray-500">数据值</span>
            <span class="font-medium">{{ formatNumber(selectedRegionData.value) }}</span>
          </div>
          <div class="flex justify-between p-3 bg-gray-50 rounded">
            <span class="text-gray-500">环比增长</span>
            <span class="font-medium">{{ selectedRegionData.growth }}%</span>
          </div>
          <div class="flex justify-between p-3 bg-gray-50 rounded">
            <span class="text-gray-500">订单量</span>
            <span class="font-medium">{{ formatNumber(selectedRegionData.orders) }}</span>
          </div>
          <div class="flex justify-between p-3 bg-gray-50 rounded">
            <span class="text-gray-500">销售额</span>
            <span class="font-medium">¥{{ formatNumber(selectedRegionData.sales) }}</span>
          </div>
          <div class="flex justify-between p-3 bg-gray-50 rounded">
            <span class="text-gray-500">用户数</span>
            <span class="font-medium">{{ formatNumber(selectedRegionData.users) }}</span>
          </div>
        </div>
        <div ref="regionChartRef" class="w-full mt-5" style="height: 300px;"></div>
      </DialogContent>
    </Dialog>
  </div>
</template>

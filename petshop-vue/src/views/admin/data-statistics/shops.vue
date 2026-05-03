<template>
  <div class="p-5">
    <Card class="mb-5">
      <div class="flex items-center justify-between p-4">
        <div>
          <h2 class="text-2xl font-bold text-gray-900 mb-2">店铺统计</h2>
          <p class="text-sm text-gray-500">平台店铺数据分析与趋势</p>
        </div>
        <Button variant="outline" @click="$router.back()">
          <ArrowLeft class="w-4 h-4 mr-2" />
          返回
        </Button>
      </div>
    </Card>

    <Card class="mb-5">
      <div class="flex flex-wrap gap-3 p-4">
        <div class="flex items-center gap-2">
          <Label class="text-sm font-medium">日期范围</Label>
          <input
            type="date"
            v-model="startDate"
            class="border rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            @change="loadData"
          />
          <span class="text-sm text-gray-500">至</span>
          <input
            type="date"
            v-model="endDate"
            class="border rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            @change="loadData"
          />
        </div>
        <div class="flex items-center gap-2">
          <Label class="text-sm font-medium">地区筛选</Label>
          <Select v-model="regionFilter" placeholder="全部地区" class="w-40" @change="loadData">
            <SelectItem value="北京市">北京市</SelectItem>
            <SelectItem value="上海市">上海市</SelectItem>
            <SelectItem value="广东省">广东省</SelectItem>
            <SelectItem value="浙江省">浙江省</SelectItem>
            <SelectItem value="江苏省">江苏省</SelectItem>
          </Select>
        </div>
        <div class="flex items-center gap-2">
          <Button @click="loadData">
            <Search class="w-4 h-4 mr-2" />
            查询
          </Button>
          <Button variant="secondary" @click="handleExport">
            <Download class="w-4 h-4 mr-2" />
            导出报表
          </Button>
        </div>
      </div>
    </Card>

    <div class="mb-5">
      <Card>
        <div class="p-4 border-b">
          <h3 class="text-base font-semibold text-gray-900">店铺增长趋势</h3>
        </div>
        <div ref="trendChartRef" class="w-full" style="height: 350px"></div>
      </Card>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
      <Card>
        <div class="p-4 border-b">
          <h3 class="text-base font-semibold text-gray-900">店铺状态分布</h3>
        </div>
        <div ref="statusChartRef" class="w-full" style="height: 350px"></div>
        <div class="p-4 bg-gray-50 m-4 rounded">
          <div
            v-for="item in statusLegend"
            :key="item.name"
            class="flex items-center gap-3 py-2 border-b last:border-b-0"
          >
            <span class="w-3 h-3 rounded-full flex-shrink-0" :style="{ backgroundColor: item.color }"></span>
            <span class="flex-1 text-sm text-gray-600">{{ item.name }}</span>
            <span class="text-sm font-semibold text-gray-900">{{ item.value }} 家</span>
          </div>
        </div>
      </Card>

      <Card>
        <div class="p-4 border-b">
          <h3 class="text-base font-semibold text-gray-900">店铺地区分布 TOP10</h3>
        </div>
        <div ref="regionChartRef" class="w-full" style="height: 350px"></div>
      </Card>
    </div>

    <div class="mb-5">
      <Card>
        <div class="p-4 border-b">
          <h3 class="text-base font-semibold text-gray-900">店铺活跃度统计</h3>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-4 gap-4 p-5">
          <div class="text-center p-5 bg-gray-50 rounded-lg">
            <div class="text-sm text-gray-500 mb-3">营业中店铺</div>
            <div class="text-3xl font-bold text-green-500 mb-2">{{ shopActivity.operating }}</div>
            <div class="text-xs text-gray-500">占比 {{ shopActivity.operatingRate }}%</div>
          </div>
          <div class="text-center p-5 bg-gray-50 rounded-lg">
            <div class="text-sm text-gray-500 mb-3">休息中店铺</div>
            <div class="text-3xl font-bold text-yellow-500 mb-2">{{ shopActivity.resting }}</div>
            <div class="text-xs text-gray-500">占比 {{ shopActivity.restingRate }}%</div>
          </div>
          <div class="text-center p-5 bg-gray-50 rounded-lg">
            <div class="text-sm text-gray-500 mb-3">今日新增</div>
            <div class="text-3xl font-bold text-blue-500 mb-2">{{ shopActivity.newToday }}</div>
            <div class="text-xs text-gray-500">较昨日 {{ shopActivity.growthRate }}%</div>
          </div>
          <div class="text-center p-5 bg-gray-50 rounded-lg">
            <div class="text-sm text-gray-500 mb-3">平均评分</div>
            <div class="text-2xl mb-2">
              <span class="text-yellow-500">★</span>
              <span class="text-3xl font-bold">{{ shopActivity.avgRating.toFixed(1) }}</span>
            </div>
            <div class="text-xs text-gray-500">{{ shopActivity.avgRating.toFixed(1) }} 分</div>
          </div>
        </div>
      </Card>
    </div>

    <div class="mb-5">
      <Card>
        <div class="p-4 border-b">
          <h3 class="text-base font-semibold text-gray-900">店铺数据表格</h3>
        </div>
        <div class="overflow-x-auto max-h-96">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead class="w-28">日期</TableHead>
                <TableHead class="w-24">新增店铺</TableHead>
                <TableHead class="w-24">活跃店铺</TableHead>
                <TableHead>活跃率</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow v-for="row in tableData" :key="row.date">
                <TableCell>{{ row.date }}</TableCell>
                <TableCell>{{ row.newShops }}</TableCell>
                <TableCell>{{ row.activeShops }}</TableCell>
                <TableCell>
                  <div class="flex items-center gap-2">
                    <Progress
                      :model-value="calculateActivityRate(row)"
                      class="w-full"
                    />
                    <span class="text-xs text-gray-600">{{ calculateActivityRate(row) }}%</span>
                  </div>
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </div>
      </Card>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, computed } from 'vue'
import { toast } from 'sonner'
import * as echarts from 'echarts'
import type { EChartsOption } from 'echarts'
import { ArrowLeft, Search, Download } from 'lucide-vue-next'
import {
  getShopTrend,
  getShopStatusDistribution,
  getShopRegionDistribution,
  exportShopData,
  type ShopTrendData,
  type ShopStatusDistribution,
  type ShopRegionDistribution
} from '@/api/admin/dataStatistics'
import Card from '@/components/ui/card/Card.vue'
import Button from '@/components/ui/button/Button.vue'
import Input from '@/components/ui/input/Input.vue'
import Select from '@/components/ui/select/Select.vue'
import SelectItem from '@/components/ui/select/SelectItem.vue'
import Table from '@/components/ui/table/Table.vue'
import TableHeader from '@/components/ui/table/TableHeader.vue'
import TableBody from '@/components/ui/table/TableBody.vue'
import TableRow from '@/components/ui/table/TableRow.vue'
import TableHead from '@/components/ui/table/TableHead.vue'
import TableCell from '@/components/ui/table/TableCell.vue'
import Badge from '@/components/ui/badge/Badge.vue'
import Progress from '@/components/ui/progress/Progress.vue'
import Label from '@/components/ui/label/Label.vue'

const startDate = ref<string>('')
const endDate = ref<string>('')
const regionFilter = ref<string>('')
const trendChartRef = ref<HTMLElement>()
const statusChartRef = ref<HTMLElement>()
const regionChartRef = ref<HTMLElement>()

let trendChart: echarts.ECharts | null = null
let statusChart: echarts.ECharts | null = null
let regionChart: echarts.ECharts | null = null

const trendData = ref<ShopTrendData[]>([])
const statusDistribution = ref<ShopStatusDistribution>({
  operating: 0,
  resting: 0,
  closed: 0
})
const regionDistribution = ref<ShopRegionDistribution[]>([])

const tableData = ref<ShopTrendData[]>([])

const shopActivity = ref({
  operating: 0,
  resting: 0,
  newToday: 0,
  operatingRate: 0,
  restingRate: 0,
  growthRate: 0,
  avgRating: 4.5
})

const statusLegend = computed(() => [
  { name: '营业中', value: statusDistribution.value.operating, color: '#22c55e' },
  { name: '休息中', value: statusDistribution.value.resting, color: '#eab308' },
  { name: '已关闭', value: statusDistribution.value.closed, color: '#6b7280' }
])

const calculateActivityRate = (row: ShopTrendData): number => {
  if (row.newShops === 0) return 0
  return Math.round((row.activeShops / row.newShops) * 100)
}

const loadData = async () => {
  await loadTrendData()
  await loadStatusDistribution()
  await loadRegionDistribution()
}

const loadTrendData = async () => {
  if (!trendChartRef.value || !startDate.value || !endDate.value) return
  
  try {
    trendData.value = await getShopTrend({
      startDate: startDate.value,
      endDate: endDate.value
    })
    
    tableData.value = trendData.value
    
    initTrendChart()
  } catch {
    toast.error('加载店铺趋势数据失败')
  }
}

const loadStatusDistribution = async () => {
  if (!statusChartRef.value) return
  
  try {
    statusDistribution.value = await getShopStatusDistribution()
    
    const total = statusDistribution.value.operating + 
                  statusDistribution.value.resting + 
                  statusDistribution.value.closed
    
    shopActivity.value = {
      operating: statusDistribution.value.operating,
      resting: statusDistribution.value.resting,
      newToday: trendData.value[trendData.value.length - 1]?.newShops || 0,
      operatingRate: total ? ((statusDistribution.value.operating / total) * 100).toFixed(1) : 0,
      restingRate: total ? ((statusDistribution.value.resting / total) * 100).toFixed(1) : 0,
      growthRate: 5.2,
      avgRating: 4.5
    }
    
    initStatusChart()
  } catch {
    toast.error('加载店铺状态分布失败')
  }
}

const loadRegionDistribution = async () => {
  if (!regionChartRef.value) return
  
  try {
    regionDistribution.value = await getShopRegionDistribution()
    
    initRegionChart()
  } catch {
    toast.error('加载店铺地区分布失败')
  }
}

const initTrendChart = () => {
  if (!trendChartRef.value) return
  
  if (!trendChart) {
    trendChart = echarts.init(trendChartRef.value)
  }
  
  const option: EChartsOption = {
    tooltip: {
      trigger: 'axis'
    },
    legend: {
      data: ['新增店铺', '活跃店铺']
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: trendData.value.map(item => item.date)
    },
    yAxis: {
      type: 'value'
    },
    series: [
      {
        name: '新增店铺',
        type: 'bar',
        data: trendData.value.map(item => item.newShops),
        itemStyle: { color: '#3b82f6' }
      },
      {
        name: '活跃店铺',
        type: 'line',
        smooth: true,
        data: trendData.value.map(item => item.activeShops),
        itemStyle: { color: '#22c55e' },
        lineStyle: { width: 3 }
      }
    ]
  }
  
  trendChart.setOption(option)
}

const initStatusChart = () => {
  if (!statusChartRef.value) return
  
  if (!statusChart) {
    statusChart = echarts.init(statusChartRef.value)
  }
  
  const option: EChartsOption = {
    tooltip: {
      trigger: 'item',
      formatter: '{b}: {c} 家 ({d}%)'
    },
    legend: {
      orient: 'vertical',
      left: 'left'
    },
    series: [
      {
        name: '店铺状态',
        type: 'pie',
        radius: '60%',
        data: [
          {
            value: statusDistribution.value.operating,
            name: '营业中',
            itemStyle: { color: '#22c55e' }
          },
          {
            value: statusDistribution.value.resting,
            name: '休息中',
            itemStyle: { color: '#eab308' }
          },
          {
            value: statusDistribution.value.closed,
            name: '已关闭',
            itemStyle: { color: '#6b7280' }
          }
        ],
        emphasis: {
          itemStyle: {
            shadowBlur: 10,
            shadowOffsetX: 0,
            shadowColor: 'rgba(0, 0, 0, 0.5)'
          }
        }
      }
    ]
  }
  
  statusChart.setOption(option)
}

const initRegionChart = () => {
  if (!regionChartRef.value) return
  
  if (!regionChart) {
    regionChart = echarts.init(regionChartRef.value)
  }
  
  const sortedRegions = [...regionDistribution.value]
    .sort((a, b) => b.count - a.count)
    .slice(0, 10)
  
  const option: EChartsOption = {
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' }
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
      data: sortedRegions.map(item => item.region).reverse()
    },
    series: [
      {
        name: '店铺数',
        type: 'bar',
        data: sortedRegions.map(item => item.count).reverse(),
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
          formatter: '{c}'
        }
      }
    ]
  }
  
  regionChart.setOption(option)
}

const handleExport = async () => {
  if (!startDate.value || !endDate.value) {
    toast.warning('请选择日期范围')
    return
  }
  
  try {
    const blob = await exportShopData({
      startDate: startDate.value,
      endDate: endDate.value
    })
    
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `店铺统计报表_${startDate.value}_${endDate.value}.xlsx`
    link.click()
    window.URL.revokeObjectURL(url)
    
    toast.success('导出成功')
  } catch {
    toast.error('导出失败')
  }
}

const handleResize = () => {
  trendChart?.resize()
  statusChart?.resize()
  regionChart?.resize()
}

onMounted(() => {
  const end = new Date()
  const start = new Date()
  start.setDate(start.getDate() - 7)
  startDate.value = start.toISOString().split('T')[0]
  endDate.value = end.toISOString().split('T')[0]
  
  loadData()
  window.addEventListener('resize', handleResize)
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', handleResize)
  trendChart?.dispose()
  statusChart?.dispose()
  regionChart?.dispose()
})
</script>

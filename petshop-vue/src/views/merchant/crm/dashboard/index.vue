<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, nextTick } from 'vue'
import { toast } from 'sonner'
import { User, ShoppingBag, TrendingUp, Package, ArrowUpRight, ArrowDownRight, Calendar, Clock } from 'lucide-vue-next'
import {
  getCustomerStats, getMemberLevels, getMarketingStats,
  getRepurchaseStats, getSurveyStats,
  type CustomerStats, type MemberLevel, type MarketingStats,
  type RepurchaseStats, type SurveyStats
} from '@/api/crm'
import { useAsync } from '@/composables/useAsync'
import * as echarts from 'echarts'
import type { EChartsOption } from 'echarts'
import Card from '@/components/ui/card/Card.vue'
import CardContent from '@/components/ui/card/CardContent.vue'
import Badge from '@/components/ui/badge/Badge.vue'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

const customerStats = ref<CustomerStats | null>(null)
const memberLevels = ref<MemberLevel[]>([])
const marketingStats = ref<MarketingStats | null>(null)
const repurchaseStats = ref<RepurchaseStats | null>(null)

const growthChartRef = ref<HTMLElement | null>(null)
const levelChartRef = ref<HTMLElement | null>(null)
const satisfactionChartRef = ref<HTMLElement | null>(null)
const repurchaseChartRef = ref<HTMLElement | null>(null)

let growthChart: echarts.ECharts | null = null
let levelChart: echarts.ECharts | null = null
let satisfactionChart: echarts.ECharts | null = null
let repurchaseChart: echarts.ECharts | null = null

const timeRange = ref('week')

const { loading: customerLoading, execute: fetchCustomerStats } = useAsync(getCustomerStats)
const { loading: levelLoading, execute: fetchLevels } = useAsync(getMemberLevels)
const { loading: marketingLoading, execute: fetchMarketingStats } = useAsync(getMarketingStats)
const { loading: repurchaseLoading, execute: fetchRepurchaseStats } = useAsync(getRepurchaseStats)

const customerGrowthData = ref([
  { date: '2024-01-01', newCustomers: 120, activeCustomers: 850 },
  { date: '2024-01-08', newCustomers: 135, activeCustomers: 890 },
  { date: '2024-01-15', newCustomers: 128, activeCustomers: 920 },
  { date: '2024-01-22', newCustomers: 145, activeCustomers: 960 },
  { date: '2024-01-29', newCustomers: 158, activeCustomers: 1020 },
  { date: '2024-02-05', newCustomers: 172, activeCustomers: 1080 },
  { date: '2024-02-12', newCustomers: 165, activeCustomers: 1150 }
])

const satisfactionData = ref([
  { month: '1 月', satisfaction: 4.5 },
  { month: '2 月', satisfaction: 4.6 },
  { month: '3 月', satisfaction: 4.4 },
  { month: '4 月', satisfaction: 4.7 },
  { month: '5 月', satisfaction: 4.8 },
  { month: '6 月', satisfaction: 4.9 }
])

const marketingCampaigns = ref([
  { id: 1, name: '新年大促', type: 'discount', participants: 1250, revenue: 45800, roi: 3.2 },
  { id: 2, name: '会员日', type: 'points', participants: 890, revenue: 32500, roi: 2.8 },
  { id: 3, name: '满减活动', type: 'coupon', participants: 2100, revenue: 68900, roi: 4.1 },
  { id: 4, name: '拼团活动', type: 'groupbuy', participants: 1580, revenue: 52300, roi: 3.5 }
])

const initGrowthChart = () => {
  if (!growthChartRef.value) return
  
  if (!growthChart) {
    growthChart = echarts.init(growthChartRef.value)
  }

  const option: EChartsOption = {
    tooltip: {
      trigger: 'axis'
    },
    legend: {
      data: ['新增客户', '活跃客户'],
      top: 0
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
      data: customerGrowthData.value.map(item => item.date.substring(5))
    },
    yAxis: {
      type: 'value'
    },
    series: [
      {
        name: '新增客户',
        type: 'line',
        smooth: true,
        data: customerGrowthData.value.map(item => item.newCustomers),
        itemStyle: { color: '#3b82f6' },
        areaStyle: { opacity: 0.3 }
      },
      {
        name: '活跃客户',
        type: 'line',
        smooth: true,
        data: customerGrowthData.value.map(item => item.activeCustomers),
        itemStyle: { color: '#22c55e' },
        areaStyle: { opacity: 0.3 }
      }
    ]
  }

  growthChart.setOption(option)
}

const initLevelChart = () => {
  if (!levelChartRef.value) return
  
  if (!levelChart) {
    levelChart = echarts.init(levelChartRef.value)
  }

  const option: EChartsOption = {
    title: {
      text: '会员等级分布',
      left: 'center'
    },
    tooltip: {
      trigger: 'item'
    },
    legend: {
      orient: 'vertical',
      left: 'left',
      top: 'middle'
    },
    series: [
      {
        name: '会员等级',
        type: 'pie',
        radius: '60%',
        data: memberLevels.value.map((level, index) => ({
          value: Math.floor(Math.random() * 500) + 100,
          name: level.name,
          itemStyle: {
            color: ['#3b82f6', '#22c55e', '#f59e0b', '#ef4444'][index % 4]
          }
        })),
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

  levelChart.setOption(option)
}

const initSatisfactionChart = () => {
  if (!satisfactionChartRef.value) return
  
  if (!satisfactionChart) {
    satisfactionChart = echarts.init(satisfactionChartRef.value)
  }

  const option: EChartsOption = {
    tooltip: {
      trigger: 'axis'
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: satisfactionData.value.map(item => item.month)
    },
    yAxis: {
      type: 'value',
      min: 4,
      max: 5
    },
    series: [
      {
        name: '满意度',
        type: 'line',
        smooth: true,
        data: satisfactionData.value.map(item => item.satisfaction),
        itemStyle: { color: '#ef4444' },
        areaStyle: { opacity: 0.3 }
      }
    ]
  }

  satisfactionChart.setOption(option)
}

const initRepurchaseChart = () => {
  if (!repurchaseChartRef.value) return
  
  if (!repurchaseChart) {
    repurchaseChart = echarts.init(repurchaseChartRef.value)
  }

  const option: EChartsOption = {
    title: {
      text: '复购率趋势',
      left: 'center'
    },
    tooltip: {
      trigger: 'axis'
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: ['周一', '周二', '周三', '周四', '周五', '周六', '周日']
    },
    yAxis: {
      type: 'value',
      axisLabel: {
        formatter: '{value}%'
      }
    },
    series: [
      {
        name: '复购率',
        type: 'bar',
        data: [35, 38, 42, 40, 45, 52, 48],
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: '#83bff6' },
            { offset: 1, color: '#188df0' }
          ])
        }
      }
    ]
  }

  repurchaseChart.setOption(option)
}

const handleResize = () => {
  growthChart?.resize()
  levelChart?.resize()
  satisfactionChart?.resize()
  repurchaseChart?.resize()
}

const fetchAllData = async () => {
  const customerStatsResult = await fetchCustomerStats()
  if (customerStatsResult) {
    customerStats.value = customerStatsResult
  }

  const levelsResult = await fetchLevels()
  if (levelsResult) {
    memberLevels.value = levelsResult
    nextTick(() => {
      initLevelChart()
    })
  }

  const marketingStatsResult = await fetchMarketingStats()
  if (marketingStatsResult) {
    marketingStats.value = marketingStatsResult
  }

  const repurchaseStatsResult = await fetchRepurchaseStats()
  if (repurchaseStatsResult) {
    repurchaseStats.value = repurchaseStatsResult
  }

  nextTick(() => {
    initGrowthChart()
    initSatisfactionChart()
    initRepurchaseChart()
  })

  if (customerLoading.error.value) {
    toast.error('获取 CRM 数据失败')
  }
}

const handleTimeRangeChange = () => {
  fetchAllData()
}

const getMarketingTypeLabel = (type: string): string => {
  const typeMap: Record<string, string> = {
    'discount': '折扣',
    'points': '积分',
    'coupon': '优惠券',
    'groupbuy': '拼团'
  }
  return typeMap[type] || type
}

const getRoiBadgeClass = (roi: number): string => {
  return roi >= 3 ? 'bg-green-100 text-green-800' : 'bg-blue-100 text-blue-800'
}

onMounted(() => {
  fetchAllData()
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  growthChart?.dispose()
  levelChart?.dispose()
  satisfactionChart?.dispose()
  repurchaseChart?.dispose()
  window.removeEventListener('resize', handleResize)
})
</script>

<template>
  <div class="crm-dashboard p-6">
    <div class="flex justify-between items-center mb-6">
      <h2 class="text-xl font-semibold text-gray-900">CRM 数据看板</h2>
      <Select v-model="timeRange" @update:model-value="handleTimeRangeChange">
        <SelectTrigger class="w-[150px]">
          <SelectValue placeholder="选择时间范围" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="week">最近 7 天</SelectItem>
          <SelectItem value="month">最近 30 天</SelectItem>
          <SelectItem value="quarter">最近 90 天</SelectItem>
        </SelectContent>
      </Select>
    </div>

    <div class="grid grid-cols-4 gap-5 mb-6">
      <Card>
        <CardContent class="pt-6">
          <div class="relative">
            <div class="absolute top-0 right-0 w-16 h-16 rounded-full bg-blue-500 opacity-20 flex items-center justify-center">
              <User class="w-8 h-8 text-blue-500" />
            </div>
            <div class="pr-20">
              <div class="text-sm text-gray-500 mb-1">客户总数</div>
              <div class="text-3xl font-bold text-gray-900">{{ customerStats?.totalCustomers || 0 }}</div>
              <div class="mt-2">
                <Badge class="bg-green-100 text-green-800 border-0">
                  <ArrowUpRight class="w-3 h-3 mr-1" />
                  {{ customerStats?.newCustomersThisMonth || 0 }} 本月新增
                </Badge>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent class="pt-6">
          <div class="relative">
            <div class="absolute top-0 right-0 w-16 h-16 rounded-full bg-green-500 opacity-20 flex items-center justify-center">
              <ShoppingBag class="w-8 h-8 text-green-500" />
            </div>
            <div class="pr-20">
              <div class="text-sm text-gray-500 mb-1">会员总数</div>
              <div class="text-3xl font-bold text-gray-900">{{ customerStats?.activeCustomers || 0 }}</div>
              <div class="text-xs text-gray-500 mt-2">活跃会员</div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent class="pt-6">
          <div class="relative">
            <div class="absolute top-0 right-0 w-16 h-16 rounded-full bg-yellow-500 opacity-20 flex items-center justify-center">
              <TrendingUp class="w-8 h-8 text-yellow-500" />
            </div>
            <div class="pr-20">
              <div class="text-sm text-gray-500 mb-1">本月营收</div>
              <div class="text-3xl font-bold text-gray-900">¥{{ (marketingStats?.totalRevenue || 0).toLocaleString() }}</div>
              <div class="text-xs text-gray-500 mt-2">ROI: {{ (marketingStats?.roi || 0).toFixed(2) }}</div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent class="pt-6">
          <div class="relative">
            <div class="absolute top-0 right-0 w-16 h-16 rounded-full bg-red-500 opacity-20 flex items-center justify-center">
              <Package class="w-8 h-8 text-red-500" />
            </div>
            <div class="pr-20">
              <div class="text-sm text-gray-500 mb-1">复购率</div>
              <div class="text-3xl font-bold text-gray-900">{{ ((repurchaseStats?.totalRepurchaseRate || 0) * 100).toFixed(1) }}%</div>
              <div class="text-xs text-gray-500 mt-2">平均复购周期：{{ repurchaseStats?.avgRepurchaseCycle || 0 }}天</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>

    <div class="grid grid-cols-2 gap-5 mb-6">
      <Card>
        <CardContent class="pt-6">
          <h3 class="text-lg font-semibold text-gray-900 mb-4">客户增长趋势</h3>
          <div ref="growthChartRef" class="h-[300px]"></div>
        </CardContent>
      </Card>

      <Card>
        <CardContent class="pt-6">
          <h3 class="text-lg font-semibold text-gray-900 mb-4">会员等级分布</h3>
          <div ref="levelChartRef" class="h-[300px]"></div>
        </CardContent>
      </Card>
    </div>

    <div class="grid grid-cols-2 gap-5 mb-6">
      <Card>
        <CardContent class="pt-6">
          <h3 class="text-lg font-semibold text-gray-900 mb-4">客户满意度趋势</h3>
          <div ref="satisfactionChartRef" class="h-[300px]"></div>
        </CardContent>
      </Card>

      <Card>
        <CardContent class="pt-6">
          <h3 class="text-lg font-semibold text-gray-900 mb-4">周复购率</h3>
          <div ref="repurchaseChartRef" class="h-[300px]"></div>
        </CardContent>
      </Card>
    </div>

    <div class="grid grid-cols-3 gap-5">
      <div class="col-span-2">
        <Card>
          <CardContent class="pt-6">
            <h3 class="text-lg font-semibold text-gray-900 mb-4">营销活动效果排行</h3>
            <div class="overflow-x-auto">
              <table class="min-w-full">
                <thead>
                  <tr class="border-b border-gray-200">
                    <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">活动名称</th>
                    <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">活动类型</th>
                    <th class="py-3 px-4 text-center text-sm font-medium text-gray-600">参与人数</th>
                    <th class="py-3 px-4 text-right text-sm font-medium text-gray-600">营收</th>
                    <th class="py-3 px-4 text-center text-sm font-medium text-gray-600">ROI</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="row in marketingCampaigns" :key="row.id" class="border-b border-gray-100 hover:bg-gray-50 transition">
                    <td class="py-3 px-4 text-sm font-medium text-gray-900">{{ row.name }}</td>
                    <td class="py-3 px-4">
                      <Badge class="bg-gray-100 text-gray-800 border-0">
                        {{ getMarketingTypeLabel(row.type) }}
                      </Badge>
                    </td>
                    <td class="py-3 px-4 text-sm text-gray-700 text-center">{{ row.participants }}</td>
                    <td class="py-3 px-4 text-sm text-red-600 font-medium text-right">¥{{ (row.revenue / 10000).toFixed(1) }}万</td>
                    <td class="py-3 px-4 text-center">
                      <Badge :class="getRoiBadgeClass(row.roi)" class="border-0">
                        {{ row.roi.toFixed(1) }}
                      </Badge>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>

      <div>
        <Card>
          <CardContent class="pt-6">
            <h3 class="text-lg font-semibold text-gray-900 mb-4">客户统计</h3>
            <div class="space-y-3">
              <div class="flex justify-between items-center py-2 border-b border-gray-100">
                <span class="text-sm text-gray-600">今日新增</span>
                <span class="text-sm font-medium text-gray-900">{{ customerStats?.newCustomersToday || 0 }}</span>
              </div>
              <div class="flex justify-between items-center py-2 border-b border-gray-100">
                <span class="text-sm text-gray-600">本周新增</span>
                <span class="text-sm font-medium text-gray-900">{{ customerStats?.newCustomersThisWeek || 0 }}</span>
              </div>
              <div class="flex justify-between items-center py-2 border-b border-gray-100">
                <span class="text-sm text-gray-600">本月新增</span>
                <span class="text-sm font-medium text-gray-900">{{ customerStats?.newCustomersThisMonth || 0 }}</span>
              </div>
              <div class="flex justify-between items-center py-2 border-b border-gray-100">
                <span class="text-sm text-gray-600">活跃客户</span>
                <span class="text-sm font-medium text-gray-900">{{ customerStats?.activeCustomers || 0 }}</span>
              </div>
              <div class="flex justify-between items-center py-2 border-b border-gray-100">
                <span class="text-sm text-gray-600">沉睡客户</span>
                <span class="text-sm font-medium text-gray-900">{{ customerStats?.inactiveCustomers || 0 }}</span>
              </div>
              <div class="flex justify-between items-center py-2 border-b border-gray-100">
                <span class="text-sm text-gray-600">高价值客户</span>
                <span class="text-sm font-medium text-gray-900">{{ customerStats?.highValueCustomers || 0 }}</span>
              </div>
              <div class="flex justify-between items-center py-2">
                <span class="text-sm text-gray-600">流失风险</span>
                <Badge class="bg-red-100 text-red-800 border-0">
                  {{ customerStats?.churnRiskCustomers || 0 }}
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  </div>
</template>

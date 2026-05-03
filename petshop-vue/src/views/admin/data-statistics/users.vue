<template>
  <div class="p-5">
    <Card class="mb-5">
      <div class="flex items-center justify-between p-4">
        <div>
          <h2 class="text-2xl font-bold text-gray-900 mb-2">用户统计</h2>
          <p class="text-sm text-gray-500">平台用户数据分析与趋势</p>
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
          <Label class="text-sm font-medium">用户类型</Label>
          <Select v-model="userTypeFilter" placeholder="全部类型" class="w-40" @change="loadData">
            <SelectItem value="全部">全部</SelectItem>
            <SelectItem value="宠物主人">宠物主人</SelectItem>
            <SelectItem value="商家">商家</SelectItem>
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
          <h3 class="text-base font-semibold text-gray-900">用户增长趋势</h3>
        </div>
        <div ref="trendChartRef" class="w-full" style="height: 350px"></div>
      </Card>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
      <Card>
        <div class="p-4 border-b">
          <h3 class="text-base font-semibold text-gray-900">用户活跃度分析</h3>
        </div>
        <div ref="activityChartRef" class="w-full" style="height: 350px"></div>
      </Card>

      <Card>
        <div class="p-4 border-b">
          <h3 class="text-base font-semibold text-gray-900">用户来源渠道</h3>
        </div>
        <div ref="sourceChartRef" class="w-full" style="height: 350px"></div>
      </Card>
    </div>

    <div class="mb-5">
      <Card>
        <div class="p-4 border-b">
          <h3 class="text-base font-semibold text-gray-900">用户留存率统计</h3>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-4 gap-4 p-5">
          <div class="text-center p-5 bg-gray-50 rounded-lg">
            <div class="text-sm text-gray-500 mb-3">次日留存率</div>
            <div class="text-3xl font-bold text-green-500 mb-2">{{ retentionData.nextDay.toFixed(1) }}%</div>
            <div class="text-xs text-gray-500">较上周 {{ retentionData.nextDayChange }}%</div>
          </div>
          <div class="text-center p-5 bg-gray-50 rounded-lg">
            <div class="text-sm text-gray-500 mb-3">7日留存率</div>
            <div class="text-3xl font-bold text-blue-500 mb-2">{{ retentionData.sevenDay.toFixed(1) }}%</div>
            <div class="text-xs text-gray-500">较上周 {{ retentionData.sevenDayChange }}%</div>
          </div>
          <div class="text-center p-5 bg-gray-50 rounded-lg">
            <div class="text-sm text-gray-500 mb-3">30日留存率</div>
            <div class="text-3xl font-bold text-purple-500 mb-2">{{ retentionData.thirtyDay.toFixed(1) }}%</div>
            <div class="text-xs text-gray-500">较上周 {{ retentionData.thirtyDayChange }}%</div>
          </div>
          <div class="text-center p-5 bg-gray-50 rounded-lg">
            <div class="text-sm text-gray-500 mb-3">总用户数</div>
            <div class="text-3xl font-bold text-orange-500 mb-2">{{ retentionData.totalUsers }}</div>
            <div class="text-xs text-gray-500">较上月 {{ retentionData.totalChange }}%</div>
          </div>
        </div>
      </Card>
    </div>

    <div class="mb-5">
      <Card>
        <div class="p-4 border-b">
          <h3 class="text-base font-semibold text-gray-900">用户画像分析</h3>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-5 p-5">
          <div>
            <h4 class="text-sm font-semibold text-gray-700 mb-3">性别分布</h4>
            <div class="space-y-3">
              <div v-for="item in genderDistribution" :key="item.gender" class="flex items-center gap-3">
                <span class="text-sm text-gray-600 w-10">{{ item.gender }}</span>
                <Progress :model-value="item.percentage" class="flex-1" />
                <span class="text-sm font-medium text-gray-900">{{ item.percentage.toFixed(1) }}%</span>
              </div>
            </div>
          </div>
          <div>
            <h4 class="text-sm font-semibold text-gray-700 mb-3">年龄分布</h4>
            <div class="space-y-3">
              <div v-for="item in ageDistribution" :key="item.ageRange" class="flex items-center gap-3">
                <span class="text-sm text-gray-600 w-16">{{ item.ageRange }}</span>
                <Progress :model-value="item.percentage" class="flex-1" />
                <span class="text-sm font-medium text-gray-900">{{ item.percentage.toFixed(1) }}%</span>
              </div>
            </div>
          </div>
          <div>
            <h4 class="text-sm font-semibold text-gray-700 mb-3">地区分布</h4>
            <div class="space-y-3">
              <div v-for="item in regionDistribution" :key="item.region" class="flex items-center gap-3">
                <span class="text-sm text-gray-600 w-16">{{ item.region }}</span>
                <Progress :model-value="item.percentage" class="flex-1" />
                <span class="text-sm font-medium text-gray-900">{{ item.percentage.toFixed(1) }}%</span>
              </div>
            </div>
          </div>
        </div>
      </Card>
    </div>

    <div class="mb-5">
      <Card>
        <div class="p-4 border-b">
          <h3 class="text-base font-semibold text-gray-900">用户活跃度排行</h3>
        </div>
        <div class="overflow-x-auto max-h-96">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead class="w-28">用户名</TableHead>
                <TableHead>手机号</TableHead>
                <TableHead class="w-24">登录次数</TableHead>
                <TableHead class="w-24">订单数</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow v-for="user in activeUsers" :key="user.id">
                <TableCell>{{ user.username }}</TableCell>
                <TableCell>{{ user.phone }}</TableCell>
                <TableCell>{{ user.loginCount }}</TableCell>
                <TableCell>{{ user.orderCount }}</TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </div>
      </Card>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { toast } from 'sonner'
import * as echarts from 'echarts'
import type { EChartsOption } from 'echarts'
import { ArrowLeft, Search, Download } from 'lucide-vue-next'
import {
  getUserTrend,
  getUserActivityAnalysis,
  getUserSourceChannels,
  getUserRetention,
  getUserDemographics,
  getActiveUsers,
  exportUserData,
  type UserTrendData,
  type UserActivityData,
  type UserChannelData,
  type UserRetentionData,
  type UserDemographicsData,
  type UserInfo,
  type UserStats
} from '@/api/admin/dataStatistics'
import Card from '@/components/ui/card/Card.vue'
import Button from '@/components/ui/button/Button.vue'
import Select from '@/components/ui/select/Select.vue'
import SelectItem from '@/components/ui/select/SelectItem.vue'
import Table from '@/components/ui/table/Table.vue'
import TableHeader from '@/components/ui/table/TableHeader.vue'
import TableBody from '@/components/ui/table/TableBody.vue'
import TableRow from '@/components/ui/table/TableRow.vue'
import TableHead from '@/components/ui/table/TableHead.vue'
import TableCell from '@/components/ui/table/TableCell.vue'
import Progress from '@/components/ui/progress/Progress.vue'
import Label from '@/components/ui/label/Label.vue'

const startDate = ref<string>('')
const endDate = ref<string>('')
const userTypeFilter = ref<string>('')
const trendChartRef = ref<HTMLElement>()
const activityChartRef = ref<HTMLElement>()
const sourceChartRef = ref<HTMLElement>()

let trendChart: echarts.ECharts | null = null
let activityChart: echarts.ECharts | null = null
let sourceChart: echarts.ECharts | null = null

const trendData = ref<UserTrendData[]>([])
const activityData = ref<UserActivityData>({
  activeUsers: 0,
  activeUsersRate: 0,
  dau: 0,
  mau: 0,
  retentionRate: 0
})
const channelData = ref<UserChannelData[]>([])
const retentionData = ref<UserRetentionData>({
  nextDay: 0,
  sevenDay: 0,
  thirtyDay: 0,
  totalUsers: 0,
  nextDayChange: 0,
  sevenDayChange: 0,
  thirtyDayChange: 0,
  totalChange: 0
})
const demographicsData = ref<UserDemographicsData>({
  gender: [],
  age: [],
  region: []
})
const activeUsers = ref<UserInfo[]>([])

const genderDistribution = ref<{ gender: string, percentage: number }[]>([])
const ageDistribution = ref<{ ageRange: string, percentage: number }[]>([])
const regionDistribution = ref<{ region: string, percentage: number }[]>([])

const loadData = async () => {
  await loadTrendData()
  await loadActivityData()
  await loadChannelData()
  await loadRetentionData()
  await loadDemographicsData()
  await loadActiveUsers()
}

const loadTrendData = async () => {
  if (!trendChartRef.value || !startDate.value || !endDate.value) return
  
  try {
    trendData.value = await getUserTrend({
      startDate: startDate.value,
      endDate: endDate.value
    })
    
    initTrendChart()
  } catch {
    toast.error('加载用户趋势数据失败')
  }
}

const loadActivityData = async () => {
  if (!activityChartRef.value) return
  
  try {
    activityData.value = await getUserActivityAnalysis()
    initActivityChart()
  } catch {
    toast.error('加载用户活跃度分析失败')
  }
}

const loadChannelData = async () => {
  if (!sourceChartRef.value) return
  
  try {
    channelData.value = await getUserSourceChannels()
    initSourceChart()
  } catch {
    toast.error('加载用户来源渠道失败')
  }
}

const loadRetentionData = async () => {
  try {
    retentionData.value = await getUserRetention()
  } catch {
    toast.error('加载用户留存率数据失败')
  }
}

const loadDemographicsData = async () => {
  try {
    demographicsData.value = await getUserDemographics()
    
    const totalGender = demographicsData.value.gender.reduce((sum, g) => sum + g.count, 0)
    genderDistribution.value = demographicsData.value.gender.map(g => ({
      gender: g.gender,
      percentage: totalGender ? (g.count / totalGender) * 100 : 0
    }))
    
    const totalAge = demographicsData.value.age.reduce((sum, a) => sum + a.count, 0)
    ageDistribution.value = demographicsData.value.age.map(a => ({
      ageRange: a.ageRange,
      percentage: totalAge ? (a.count / totalAge) * 100 : 0
    }))
    
    const totalRegion = demographicsData.value.region.reduce((sum, r) => sum + r.count, 0)
    regionDistribution.value = demographicsData.value.region.map(r => ({
      region: r.region,
      percentage: totalRegion ? (r.count / totalRegion) * 100 : 0
    }))
  } catch {
    toast.error('加载用户画像数据失败')
  }
}

const loadActiveUsers = async () => {
  try {
    activeUsers.value = await getActiveUsers(10)
  } catch {
    toast.error('加载活跃用户失败')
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
      data: ['新增用户', '活跃用户']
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
        name: '新增用户',
        type: 'bar',
        data: trendData.value.map(item => item.newUsers),
        itemStyle: { color: '#3b82f6' }
      },
      {
        name: '活跃用户',
        type: 'line',
        smooth: true,
        data: trendData.value.map(item => item.activeUsers),
        itemStyle: { color: '#22c55e' },
        lineStyle: { width: 3 }
      }
    ]
  }
  
  trendChart.setOption(option)
}

const initActivityChart = () => {
  if (!activityChartRef.value) return
  
  if (!activityChart) {
    activityChart = echarts.init(activityChartRef.value)
  }
  
  const option: EChartsOption = {
    tooltip: {
      trigger: 'item',
      formatter: '{b}: {c}人 ({d}%)'
    },
    legend: {
      orient: 'vertical',
      left: 'left'
    },
    series: [
      {
        name: '活跃度分布',
        type: 'pie',
        radius: ['40%', '70%'],
        avoidLabelOverlap: false,
        itemStyle: {
          borderRadius: 10,
          borderColor: '#fff',
          borderWidth: 2
        },
        label: {
          show: false,
          position: 'center'
        },
        emphasis: {
          label: {
            show: true,
            fontSize: 18,
            fontWeight: 'bold'
          }
        },
        labelLine: {
          show: false
        },
        data: [
          { value: activityData.value.activeUsers, name: '活跃用户', itemStyle: { color: '#22c55e' } }
        ]
      }
    ]
  }
  
  activityChart.setOption(option)
}

const initSourceChart = () => {
  if (!sourceChartRef.value) return
  
  if (!sourceChart) {
    sourceChart = echarts.init(sourceChartRef.value)
  }
  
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
      type: 'category',
      data: channelData.value.map(item => item.channel)
    },
    yAxis: {
      type: 'value',
      name: '用户数'
    },
    series: [
      {
        name: '用户数',
        type: 'bar',
        data: channelData.value.map(item => item.count),
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: '#83bff6' },
            { offset: 0.5, color: '#188df0' },
            { offset: 1, color: '#188df0' }
          ])
        },
        label: {
          show: true,
          position: 'top',
          formatter: '{c}'
        }
      }
    ]
  }
  
  sourceChart.setOption(option)
}

const handleExport = async () => {
  if (!startDate.value || !endDate.value) {
    toast.warning('请选择日期范围')
    return
  }
  
  try {
    const blob = await exportUserData({
      startDate: startDate.value,
      endDate: endDate.value
    })
    
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `用户统计报表_${startDate.value}_${endDate.value}.xlsx`
    link.click()
    window.URL.revokeObjectURL(url)
    
    toast.success('导出成功')
  } catch {
    toast.error('导出失败')
  }
}

const handleResize = () => {
  trendChart?.resize()
  activityChart?.resize()
  sourceChart?.resize()
}

onMounted(() => {
  const end = new Date()
  const start = new Date()
  start.setDate(start.getDate() - 30)
  startDate.value = start.toISOString().split('T')[0]
  endDate.value = end.toISOString().split('T')[0]
  
  loadData()
  window.addEventListener('resize', handleResize)
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', handleResize)
  trendChart?.dispose()
  activityChart?.dispose()
  sourceChart?.dispose()
})
</script>

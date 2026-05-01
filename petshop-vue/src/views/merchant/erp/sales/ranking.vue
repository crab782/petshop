<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { Trophy, TrendingUp, Medal, Crown } from 'lucide-vue-next'
import type { EChartsOption } from 'echarts'
import * as echarts from 'echarts'
import Card from '@/components/ui/card/Card.vue'
import CardHeader from '@/components/ui/card/CardHeader.vue'
import CardTitle from '@/components/ui/card/CardTitle.vue'
import CardContent from '@/components/ui/card/CardContent.vue'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import Badge from '@/components/ui/badge/Badge.vue'

interface RankingData {
  productRanking: ProductRanking[]
  categoryRanking: CategoryRanking[]
  staffRanking: StaffRanking[]
}

interface ProductRanking {
  rank: number
  name: string
  sales: number
  amount: number
  growth: number
}

interface CategoryRanking {
  name: string
  value: number
  percentage: number
}

interface StaffRanking {
  rank: number
  name: string
  avatar: string
  sales: number
  orders: number
  customers: number
}

const rankingData = ref<RankingData | null>(null)
const categoryChartRef = ref<HTMLElement | null>(null)
let categoryChartInstance: echarts.ECharts | null = null

const timeRange = ref<'week' | 'month' | 'quarter'>('week')

const loadRankingData = async () => {
  rankingData.value = {
    productRanking: [
      { rank: 1, name: '猫粮 - 皇家成猫粮 2kg', sales: 458, amount: 68700, growth: 15.2 },
      { rank: 2, name: '狗粮 - 渴望鸡肉味 1kg', sales: 389, amount: 38900, growth: 12.5 },
      { rank: 3, name: '猫砂 - 豆腐猫砂 6L', sales: 520, amount: 18200, growth: 8.3 },
      { rank: 4, name: '宠物沐浴露 - 除臭杀菌', sales: 286, amount: 24310, growth: -2.5 },
      { rank: 5, name: '猫抓板 - 瓦楞纸', sales: 358, amount: 8950, growth: 5.6 },
      { rank: 6, name: '宠物牵引绳 - 中型犬', sales: 198, amount: 8910, growth: 3.2 },
      { rank: 7, name: '宠物项圈 - 可调节', sales: 305, amount: 6100, growth: 1.8 },
      { rank: 8, name: '体温计 - 电子', sales: 156, amount: 12480, growth: -1.2 },
      { rank: 9, name: '注射器 - 一次性', sales: 1520, amount: 3040, growth: 22.5 },
      { rank: 10, name: '宠物 T 恤 - 中号', sales: 185, amount: 9250, growth: 6.8 }
    ],
    categoryRanking: [
      { name: '宠物食品', value: 125600, percentage: 44.2 },
      { name: '宠物用品', value: 56300, percentage: 19.8 },
      { name: '宠物医疗', value: 45800, percentage: 16.1 },
      { name: '宠物玩具', value: 32500, percentage: 11.4 },
      { name: '宠物服装', value: 24100, percentage: 8.5 }
    ],
    staffRanking: [
      { rank: 1, name: '张三', avatar: '', sales: 89500, orders: 48, customers: 32 },
      { rank: 2, name: '李四', avatar: '', sales: 78600, orders: 42, customers: 28 },
      { rank: 3, name: '王五', avatar: '', sales: 65200, orders: 35, customers: 25 },
      { rank: 4, name: '赵六', avatar: '', sales: 58900, orders: 32, customers: 22 },
      { rank: 5, name: '孙七', avatar: '', sales: 52300, orders: 28, customers: 20 }
    ]
  }
}

const initCategoryChart = () => {
  if (!categoryChartRef.value || !rankingData.value?.categoryRanking) return
  
  categoryChartInstance = echarts.init(categoryChartRef.value)
  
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
      top: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'value',
      axisLabel: {
        formatter: (value) => `¥${(value / 1000).toFixed(0)}k`
      }
    },
    yAxis: {
      type: 'category',
      data: rankingData.value.categoryRanking.map(item => item.name).reverse()
    },
    series: [
      {
        type: 'bar',
        data: rankingData.value.categoryRanking.map((item, index) => ({
          value: item.value,
          itemStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 1, 0, [
              { offset: 0, color: ['#3b82f6', '#22c55e', '#f59e0b', '#ef4444', '#8b5cf6'][4 - index] },
              { offset: 1, color: ['#60a5fa', '#4ade80', '#fbbf24', '#f87171', '#a78bfa'][4 - index] }
            ])
          }
        })).reverse(),
        barWidth: '50%',
        label: {
          show: true,
          position: 'right',
          formatter: (params) => `¥${(params.value as number / 1000).toFixed(1)}k`
        }
      }
    ]
  }
  
  categoryChartInstance.setOption(option)
}

const handleResize = () => {
  categoryChartInstance?.resize()
}

const handleTimeRangeChange = () => {
  loadRankingData().then(() => {
    setTimeout(() => {
      initCategoryChart()
    }, 100)
  })
}

const formatCurrency = (value: number) => {
  return `¥${value.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
}

const getRankClass = (rank: number) => {
  if (rank === 1) return 'bg-yellow-100 text-yellow-800'
  if (rank === 2) return 'bg-gray-100 text-gray-800'
  if (rank === 3) return 'bg-orange-100 text-orange-800'
  return 'bg-gray-50 text-gray-600'
}

const getRankIcon = (rank: number) => {
  if (rank === 1) return Crown
  if (rank === 2) return Medal
  if (rank === 3) return Medal
  return null
}

onMounted(async () => {
  await loadRankingData()
  setTimeout(() => {
    initCategoryChart()
  }, 100)
  
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
  categoryChartInstance?.dispose()
})
</script>

<template>
  <div class="sales-ranking">
    <Card class="mb-4">
      <CardHeader>
        <div class="flex justify-between items-center">
          <CardTitle class="flex items-center gap-2">
            <Trophy class="w-5 h-5 text-yellow-500" />
            销售排行榜
          </CardTitle>
          <Select :model-value="timeRange" @update:model-value="(v) => { timeRange = v as any; handleTimeRangeChange() }">
            <SelectTrigger class="w-[140px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="week">本周</SelectItem>
              <SelectItem value="month">本月</SelectItem>
              <SelectItem value="quarter">本季度</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </CardHeader>
    </Card>

    <div class="grid grid-cols-2 gap-4">
      <Card>
        <CardHeader>
          <CardTitle class="flex items-center gap-2">
            <TrendingUp class="w-5 h-5 text-blue-500" />
            商品销售排行
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div class="space-y-3">
            <div v-for="product in rankingData?.productRanking || []" :key="product.rank" class="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 transition">
              <div class="w-8 h-8 rounded-full flex items-center justify-center" :class="getRankClass(product.rank)">
                <component v-if="getRankIcon(product.rank)" :is="getRankIcon(product.rank)!" class="w-4 h-4" />
                <span v-else class="text-sm font-semibold">{{ product.rank }}</span>
              </div>
              <div class="flex-1 min-w-0">
                <div class="text-sm font-medium text-gray-900 truncate">{{ product.name }}</div>
                <div class="flex items-center gap-2 mt-1">
                  <span class="text-xs text-gray-500">销量: {{ product.sales }}</span>
                  <span class="text-xs" :class="product.growth >= 0 ? 'text-green-600' : 'text-red-600'">
                    {{ product.growth >= 0 ? '+' : '' }}{{ product.growth }}%
                  </span>
                </div>
              </div>
              <div class="text-sm font-semibold text-red-600">{{ formatCurrency(product.amount) }}</div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle class="flex items-center gap-2">
            <TrendingUp class="w-5 h-5 text-green-500" />
            分类销售排行
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div ref="categoryChartRef" class="h-80 w-full"></div>
        </CardContent>
      </Card>
    </div>

    <Card class="mt-4">
      <CardHeader>
        <CardTitle class="flex items-center gap-2">
          <Medal class="w-5 h-5 text-purple-500" />
          员工销售排行
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div class="overflow-x-auto">
          <table class="min-w-full">
            <thead>
              <tr class="border-b border-gray-200">
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600 w-20">排名</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">员工姓名</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600 w-32">销售额</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600 w-24">订单数</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600 w-24">客户数</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600 w-44">销售占比</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="staff in rankingData?.staffRanking || []" :key="staff.rank" class="border-b border-gray-100 hover:bg-gray-50 transition">
                <td class="py-3 px-4">
                  <div class="w-8 h-8 rounded-full flex items-center justify-center" :class="getRankClass(staff.rank)">
                    <component v-if="getRankIcon(staff.rank)" :is="getRankIcon(staff.rank)!" class="w-4 h-4" />
                    <span v-else class="text-sm font-semibold">{{ staff.rank }}</span>
                  </div>
                </td>
                <td class="py-3 px-4">
                  <div class="flex items-center gap-3">
                    <div class="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                      <span class="text-sm font-semibold text-blue-800">{{ staff.name.charAt(0) }}</span>
                    </div>
                    <span class="text-sm font-medium text-gray-900">{{ staff.name }}</span>
                  </div>
                </td>
                <td class="py-3 px-4 text-sm font-semibold text-red-600">{{ formatCurrency(staff.sales) }}</td>
                <td class="py-3 px-4 text-sm text-gray-700">{{ staff.orders }} 单</td>
                <td class="py-3 px-4 text-sm text-gray-700">{{ staff.customers }} 人</td>
                <td class="py-3 px-4">
                  <div class="flex items-center gap-2">
                    <div class="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                      <div 
                        class="h-full rounded-full transition-all" 
                        :class="staff.rank === 1 ? 'bg-yellow-500' : staff.rank === 2 ? 'bg-gray-400' : staff.rank === 3 ? 'bg-orange-400' : 'bg-blue-500'"
                        :style="{ width: `${rankingData?.staffRanking[0] ? (staff.sales / rankingData.staffRanking[0].sales * 100) : 0}%` }"
                      ></div>
                    </div>
                    <span class="text-xs text-gray-500 w-12 text-right">
                      {{ rankingData?.staffRanking[0] ? (staff.sales / rankingData.staffRanking[0].sales * 100).toFixed(0) : 0 }}%
                    </span>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  </div>
</template>

<style scoped>
.sales-ranking {
  padding: 0;
}
</style>

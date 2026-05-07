﻿﻿﻿<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { toast } from 'sonner'
import { Coins, TrendingUp, PieChart, FileText, ShoppingCart, Clock, ArrowUp, ArrowDown, Plus, RefreshCw } from 'lucide-vue-next'
import Button from '@/components/ui/button/Button.vue'
import Badge from '@/components/ui/badge/Badge.vue'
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

interface FinanceOverview {
  monthlyRevenue: number
  monthlyCost: number
  netProfit: number
  profitMargin: number
  accountsReceivable: number
  accountsPayable: number
  revenueGrowth: number
  costGrowth: number
}

interface PendingMatter {
  id: number
  type: 'reconciliation' | 'expense' | 'invoice' | 'audit'
  title: string
  amount?: number
  deadline: string
  status: 'pending' | 'processing' | 'overdue'
  priority: 'high' | 'medium' | 'low'
}

interface RevenueTrend {
  month: string
  revenue: number
  cost: number
  profit: number
}

interface CostStructure {
  name: string
  value: number
  percentage: number
  color: string
}

const loading = ref(false)
const overviewData = ref<FinanceOverview | null>(null)
const revenueTrendData = ref<RevenueTrend[]>([])
const costStructureData = ref<CostStructure[]>([])
const pendingMatters = ref<PendingMatter[]>([])

const quickActions = [
  { title: '营收对账', icon: FileText, color: '#409eff', route: '/merchant/erp/finance/reconciliation' },
  { title: '成本核算', icon: PieChart, color: '#67c23a', route: '/merchant/erp/finance/cost' },
  { title: '利润分析', icon: TrendingUp, color: '#e6a23c', route: '/merchant/erp/finance/profit' },
  { title: '财务报表', icon: Coins, color: '#f56c6c', route: '/merchant/erp/finance/reports' }
]

const statusClass = (status: string) => {
  const map: Record<string, string> = {
    pending: 'bg-yellow-100 text-yellow-800',
    processing: 'bg-blue-100 text-blue-800',
    overdue: 'bg-red-100 text-red-800'
  }
  return map[status] || 'bg-gray-100 text-gray-800'
}

const statusText = (status: string) => {
  const map: Record<string, string> = {
    pending: '待处理',
    processing: '处理中',
    overdue: '已逾期'
  }
  return map[status] || status
}

const priorityClass = (priority: string) => {
  const map: Record<string, string> = {
    high: 'bg-red-100 text-red-800',
    medium: 'bg-yellow-100 text-yellow-800',
    low: 'bg-gray-100 text-gray-800'
  }
  return map[priority] || 'bg-gray-100 text-gray-800'
}

const priorityText = (priority: string) => {
  const map: Record<string, string> = {
    high: '高',
    medium: '中',
    low: '低'
  }
  return map[priority] || priority
}

const fetchOverviewData = async () => {
  loading.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 500))
    overviewData.value = {
      monthlyRevenue: 128500.00,
      monthlyCost: 45200.00,
      netProfit: 83300.00,
      profitMargin: 64.8,
      accountsReceivable: 15600.00,
      accountsPayable: 8900.00,
      revenueGrowth: 12.5,
      costGrowth: -3.2
    }
    
    revenueTrendData.value = [
      { month: '1 月', revenue: 98500, cost: 42000, profit: 56500 },
      { month: '2 月', revenue: 105000, cost: 38500, profit: 66500 },
      { month: '3 月', revenue: 112000, cost: 41000, profit: 71000 },
      { month: '4 月', revenue: 108000, cost: 39800, profit: 68200 },
      { month: '5 月', revenue: 118000, cost: 43200, profit: 74800 },
      { month: '6 月', revenue: 125000, cost: 44500, profit: 80500 },
      { month: '7 月', revenue: 132000, cost: 46000, profit: 86000 },
      { month: '8 月', revenue: 128000, cost: 45800, profit: 82200 },
      { month: '9 月', revenue: 135000, cost: 47200, profit: 87800 },
      { month: '10 月', revenue: 142000, cost: 48500, profit: 93500 },
      { month: '11 月', revenue: 138000, cost: 46800, profit: 91200 },
      { month: '12 月', revenue: 148000, cost: 49200, profit: 98800 }
    ]
    
    costStructureData.value = [
      { name: '采购成本', value: 28500, percentage: 63.1, color: '#409eff' },
      { name: '运营成本', value: 9800, percentage: 21.7, color: '#67c23a' },
      { name: '人力成本', value: 4900, percentage: 10.8, color: '#e6a23c' },
      { name: '其他成本', value: 2000, percentage: 4.4, color: '#f56c6c' }
    ]
    
    pendingMatters.value = [
      { id: 1, type: 'reconciliation', title: '微信支付对账差异处理', amount: 256.50, deadline: '2026-04-28', status: 'pending', priority: 'high' },
      { id: 2, type: 'expense', title: '办公用品费用审批', amount: 1280.00, deadline: '2026-04-30', status: 'pending', priority: 'medium' },
      { id: 3, type: 'invoice', title: '供应商发票认证', amount: 15600.00, deadline: '2026-04-27', status: 'overdue', priority: 'high' },
      { id: 4, type: 'audit', title: '季度财务报表审核', deadline: '2026-05-05', status: 'processing', priority: 'medium' }
    ]
  } catch (error) {
    toast.error('获取财务概览数据失败')
  } finally {
    loading.value = false
  }
}

const maxRevenue = computed(() => {
  if (revenueTrendData.value.length === 0) return 1
  return Math.max(...revenueTrendData.value.map(item => item.revenue))
})

const formatMoney = (value: number) => {
  return value.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

onMounted(() => {
  fetchOverviewData()
})
</script>

<template>
  <div class="finance-home">
    <Card class="mb-4">
      <CardHeader class="pb-4">
        <div class="flex justify-between items-center">
          <CardTitle class="text-lg font-semibold">财务概览</CardTitle>
          <Button class="bg-primary">
            <Plus class="h-4 w-4 mr-1" />
            录入账单
          </Button>
        </div>
      </CardHeader>
    </Card>

    <div class="grid grid-cols-6 gap-4 mb-4">
      <Card>
        <CardContent class="pt-4">
          <div class="flex items-center gap-3">
            <div class="w-12 h-12 rounded-lg bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center">
              <Coins class="w-6 h-6 text-white" />
            </div>
            <div>
              <div class="text-xs text-gray-500">本月营收</div>
              <div class="text-lg font-bold text-gray-900">¥{{ formatMoney(overviewData?.monthlyRevenue || 0) }}</div>
              <div class="flex items-center text-xs" :class="overviewData?.revenueGrowth && overviewData.revenueGrowth > 0 ? 'text-green-600' : 'text-red-600'">
                <ArrowUp v-if="overviewData?.revenueGrowth && overviewData.revenueGrowth > 0" class="h-3 w-3" />
                <ArrowDown v-else class="h-3 w-3" />
                {{ Math.abs(overviewData?.revenueGrowth || 0) }}% 环比
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardContent class="pt-4">
          <div class="flex items-center gap-3">
            <div class="w-12 h-12 rounded-lg bg-gradient-to-br from-red-400 to-red-600 flex items-center justify-center">
              <PieChart class="w-6 h-6 text-white" />
            </div>
            <div>
              <div class="text-xs text-gray-500">本月成本</div>
              <div class="text-lg font-bold text-gray-900">¥{{ formatMoney(overviewData?.monthlyCost || 0) }}</div>
              <div class="flex items-center text-xs" :class="overviewData?.costGrowth && overviewData.costGrowth < 0 ? 'text-green-600' : 'text-red-600'">
                <ArrowUp v-if="overviewData?.costGrowth && overviewData.costGrowth > 0" class="h-3 w-3" />
                <ArrowDown v-else class="h-3 w-3" />
                {{ Math.abs(overviewData?.costGrowth || 0) }}% 环比
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardContent class="pt-4">
          <div class="flex items-center gap-3">
            <div class="w-12 h-12 rounded-lg bg-gradient-to-br from-green-400 to-green-600 flex items-center justify-center">
              <TrendingUp class="w-6 h-6 text-white" />
            </div>
            <div>
              <div class="text-xs text-gray-500">净利润</div>
              <div class="text-lg font-bold text-gray-900">¥{{ formatMoney(overviewData?.netProfit || 0) }}</div>
              <div class="text-xs text-gray-500">利润率 {{ overviewData?.profitMargin || 0 }}%</div>
            </div>
          </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardContent class="pt-4">
          <div class="flex items-center gap-3">
            <div class="w-12 h-12 rounded-lg bg-gradient-to-br from-yellow-400 to-yellow-600 flex items-center justify-center">
              <FileText class="w-6 h-6 text-white" />
            </div>
            <div>
              <div class="text-xs text-gray-500">应收账款</div>
              <div class="text-lg font-bold text-gray-900">¥{{ formatMoney(overviewData?.accountsReceivable || 0) }}</div>
            </div>
          </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardContent class="pt-4">
          <div class="flex items-center gap-3">
            <div class="w-12 h-12 rounded-lg bg-gradient-to-br from-gray-400 to-gray-600 flex items-center justify-center">
              <ShoppingCart class="w-6 h-6 text-white" />
            </div>
            <div>
              <div class="text-xs text-gray-500">应付账款</div>
              <div class="text-lg font-bold text-gray-900">¥{{ formatMoney(overviewData?.accountsPayable || 0) }}</div>
            </div>
          </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardContent class="pt-4">
          <div class="flex items-center gap-3">
            <div class="w-12 h-12 rounded-lg bg-gradient-to-br from-purple-400 to-purple-600 flex items-center justify-center">
              <TrendingUp class="w-6 h-6 text-white" />
            </div>
            <div>
              <div class="text-xs text-gray-500">利润率</div>
              <div class="text-lg font-bold text-gray-900">{{ overviewData?.profitMargin || 0 }}%</div>
              <div class="text-xs text-gray-500">目标 70%</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>

    <div class="grid grid-cols-12 gap-4 mb-4">
      <Card class="col-span-8">
        <CardHeader class="pb-4">
          <div class="flex items-center gap-2">
            <TrendingUp class="h-5 w-5 text-primary" />
            <CardTitle class="text-base font-semibold">营收趋势（近 12 个月）</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div v-if="loading" class="flex justify-center py-8">
            <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
          <div v-else-if="revenueTrendData.length > 0">
            <div class="flex justify-center gap-6 mb-4">
              <div class="flex items-center gap-2">
                <div class="w-3 h-3 rounded bg-blue-500"></div>
                <span class="text-sm text-gray-600">营收</span>
              </div>
              <div class="flex items-center gap-2">
                <div class="w-3 h-3 rounded bg-red-500"></div>
                <span class="text-sm text-gray-600">成本</span>
              </div>
              <div class="flex items-center gap-2">
                <div class="w-3 h-3 rounded bg-green-500"></div>
                <span class="text-sm text-gray-600">利润</span>
              </div>
            </div>
            <div class="flex items-end justify-around h-48 pt-4">
              <div v-for="(item, index) in revenueTrendData" :key="index" class="flex flex-col items-center gap-1">
                <div class="flex gap-1 items-end">
                  <div class="w-4 bg-gradient-to-t from-blue-400 to-blue-600 rounded-t transition-all" :style="{ height: `${(item.revenue / maxRevenue) * 150}px` }" :title="`营收：¥${item.revenue.toLocaleString()}`"></div>
                  <div class="w-4 bg-gradient-to-t from-red-400 to-red-600 rounded-t transition-all" :style="{ height: `${(item.cost / maxRevenue) * 150}px` }" :title="`成本：¥${item.cost.toLocaleString()}`"></div>
                  <div class="w-4 bg-gradient-to-t from-green-400 to-green-600 rounded-t transition-all" :style="{ height: `${(item.profit / maxRevenue) * 150}px` }" :title="`利润：¥${item.profit.toLocaleString()}`"></div>
                </div>
                <span class="text-xs text-gray-500">{{ item.month }}</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card class="col-span-4">
        <CardHeader class="pb-4">
          <div class="flex items-center gap-2">
            <PieChart class="h-5 w-5 text-primary" />
            <CardTitle class="text-base font-semibold">成本结构</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div v-if="loading" class="flex justify-center py-8">
            <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
          <div v-else-if="costStructureData.length > 0" class="space-y-3">
            <div v-for="item in costStructureData" :key="item.name" class="flex items-center gap-3">
              <div class="w-3 h-3 rounded" :style="{ backgroundColor: item.color }"></div>
              <span class="flex-1 text-sm text-gray-700">{{ item.name }}</span>
              <span class="text-sm font-medium text-gray-900">¥{{ item.value.toLocaleString() }}</span>
              <span class="text-sm text-gray-500 w-12 text-right">{{ item.percentage }}%</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>

    <div class="grid grid-cols-12 gap-4">
      <Card class="col-span-6">
        <CardHeader class="pb-4">
          <div class="flex items-center gap-2">
            <Clock class="h-5 w-5 text-primary" />
            <CardTitle class="text-base font-semibold">待处理财务事项</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div v-if="loading" class="flex justify-center py-8">
            <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
          <div v-else-if="pendingMatters.length > 0" class="overflow-x-auto">
            <table class="min-w-full">
              <thead>
                <tr class="border-b border-gray-200">
                  <th class="py-2 px-2 text-left text-xs font-medium text-gray-600">事项</th>
                  <th class="py-2 px-2 text-left text-xs font-medium text-gray-600">金额</th>
                  <th class="py-2 px-2 text-left text-xs font-medium text-gray-600">截止</th>
                  <th class="py-2 px-2 text-left text-xs font-medium text-gray-600">状态</th>
                  <th class="py-2 px-2 text-left text-xs font-medium text-gray-600">优先级</th>
                  <th class="py-2 px-2 text-left text-xs font-medium text-gray-600">操作</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="row in pendingMatters" :key="row.id" class="border-b border-gray-100">
                  <td class="py-2 px-2 text-sm text-gray-700">{{ row.title }}</td>
                  <td class="py-2 px-2 text-sm text-gray-700">{{ row.amount ? `¥${row.amount.toLocaleString()}` : '-' }}</td>
                  <td class="py-2 px-2 text-sm text-gray-700">{{ row.deadline }}</td>
                  <td class="py-2 px-2">
                    <Badge :class="statusClass(row.status)">{{ statusText(row.status) }}</Badge>
                  </td>
                  <td class="py-2 px-2">
                    <Badge :class="priorityClass(row.priority)">{{ priorityText(row.priority) }}</Badge>
                  </td>
                  <td class="py-2 px-2">
                    <Button variant="link" size="sm" class="h-auto p-0 text-primary">处理</Button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <Card class="col-span-6">
        <CardHeader class="pb-4">
          <div class="flex items-center gap-2">
            <FileText class="h-5 w-5 text-primary" />
            <CardTitle class="text-base font-semibold">快捷入口</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div class="grid grid-cols-2 gap-4">
            <div
              v-for="action in quickActions"
              :key="action.title"
              class="flex flex-col items-center gap-3 p-4 rounded-lg bg-gray-50 hover:bg-blue-50 cursor-pointer transition"
            >
              <div class="w-12 h-12 rounded-lg flex items-center justify-center" :style="{ backgroundColor: action.color }">
                <component :is="action.icon" class="w-6 h-6 text-white" />
              </div>
              <span class="text-sm font-medium text-gray-700">{{ action.title }}</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  </div>
</template>

<style scoped>
.finance-home {
  padding: 0;
}
</style>

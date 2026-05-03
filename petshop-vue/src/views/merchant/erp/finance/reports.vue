<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { toast } from 'sonner'
import { Calendar, TrendingUp, TrendingDown, DollarSign, ShoppingCart, Users, Download, RefreshCw } from 'lucide-vue-next'
import { getFinanceReports, type FinanceReport } from '@/api/finance'
import Button from '@/components/ui/button/Button.vue'
import Input from '@/components/ui/input/Input.vue'
import Badge from '@/components/ui/badge/Badge.vue'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

const loading = ref(false)
const reportData = ref<FinanceReport | null>(null)
const dateRange = ref<'today' | 'week' | 'month' | 'year' | 'custom'>('month')
const startDate = ref('')
const endDate = ref('')

const periodOptions = [
  { value: 'today', label: '今日' },
  { value: 'week', label: '本周' },
  { value: 'month', label: '本月' },
  { value: 'year', label: '本年' },
  { value: 'custom', label: '自定义' }
]

const formatMoney = (amount: number) => {
  if (amount >= 10000) {
    return (amount / 10000).toFixed(2) + '万'
  }
  return amount.toLocaleString()
}

const formatPercent = (value: number) => {
  const sign = value >= 0 ? '+' : ''
  return sign + value.toFixed(1) + '%'
}

const loadReport = async () => {
  loading.value = true
  try {
    const params: any = { period: dateRange.value }
    if (dateRange.value === 'custom') {
      params.startDate = startDate.value
      params.endDate = endDate.value
    }
    reportData.value = await getFinanceReports(params)
  } catch (error) {
    toast.error('加载财务报表失败')
    console.error('加载财务报表失败:', error)
  } finally {
    loading.value = false
  }
}

const handleExport = () => {
  toast.success('导出功能开发中')
}

const handleRefresh = () => {
  loadReport()
}

onMounted(() => {
  loadReport()
})
</script>

<template>
  <div class="finance-reports p-6">
    <div class="page-header mb-6">
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-2xl font-semibold">财务报表</h1>
          <p class="text-muted-foreground mt-1">查看财务数据和经营分析</p>
        </div>
        <div class="flex gap-2">
          <Button variant="outline" @click="handleRefresh">
            <RefreshCw class="w-4 h-4 mr-1" />
            刷新
          </Button>
          <Button variant="outline" @click="handleExport">
            <Download class="w-4 h-4 mr-1" />
            导出
          </Button>
        </div>
      </div>
    </div>

    <div class="p-4 rounded-lg border bg-card mb-6">
      <div class="flex flex-wrap gap-4 items-end">
        <div class="w-[160px]">
          <label class="text-sm font-medium mb-2 block">时间范围</label>
          <Select v-model="dateRange" @update:model-value="loadReport">
            <SelectTrigger>
              <SelectValue placeholder="选择时间范围" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem v-for="option in periodOptions" :key="option.value" :value="option.value">
                {{ option.label }}
              </SelectItem>
            </SelectContent>
          </Select>
        </div>
        <template v-if="dateRange === 'custom'">
          <div class="w-[160px]">
            <label class="text-sm font-medium mb-2 block">开始日期</label>
            <Input v-model="startDate" type="date" />
          </div>
          <div class="w-[160px]">
            <label class="text-sm font-medium mb-2 block">结束日期</label>
            <Input v-model="endDate" type="date" />
          </div>
          <Button @click="loadReport">查询</Button>
        </template>
      </div>
    </div>

    <div v-if="loading" class="flex justify-center py-12">
      <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
    </div>

    <div v-else-if="reportData" class="space-y-6">
      <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div class="p-6 rounded-lg border bg-card">
          <div class="flex items-center justify-between mb-4">
            <DollarSign class="w-8 h-8 text-green-500" />
            <Badge v-if="reportData.revenueGrowth >= 0" variant="success" class="flex items-center gap-1">
              <TrendingUp class="w-3 h-3" />
              {{ formatPercent(reportData.revenueGrowth) }}
            </Badge>
            <Badge v-else variant="destructive" class="flex items-center gap-1">
              <TrendingDown class="w-3 h-3" />
              {{ formatPercent(reportData.revenueGrowth) }}
            </Badge>
          </div>
          <div class="text-2xl font-bold">¥{{ formatMoney(reportData.totalRevenue) }}</div>
          <div class="text-sm text-muted-foreground mt-1">总营收</div>
        </div>

        <div class="p-6 rounded-lg border bg-card">
          <div class="flex items-center justify-between mb-4">
            <ShoppingCart class="w-8 h-8 text-blue-500" />
            <Badge v-if="reportData.orderGrowth >= 0" variant="success" class="flex items-center gap-1">
              <TrendingUp class="w-3 h-3" />
              {{ formatPercent(reportData.orderGrowth) }}
            </Badge>
            <Badge v-else variant="destructive" class="flex items-center gap-1">
              <TrendingDown class="w-3 h-3" />
              {{ formatPercent(reportData.orderGrowth) }}
            </Badge>
          </div>
          <div class="text-2xl font-bold">{{ reportData.totalOrders }}</div>
          <div class="text-sm text-muted-foreground mt-1">订单数</div>
        </div>

        <div class="p-6 rounded-lg border bg-card">
          <div class="flex items-center justify-between mb-4">
            <Users class="w-8 h-8 text-purple-500" />
            <Badge v-if="reportData.customerGrowth >= 0" variant="success" class="flex items-center gap-1">
              <TrendingUp class="w-3 h-3" />
              {{ formatPercent(reportData.customerGrowth) }}
            </Badge>
            <Badge v-else variant="destructive" class="flex items-center gap-1">
              <TrendingDown class="w-3 h-3" />
              {{ formatPercent(reportData.customerGrowth) }}
            </Badge>
          </div>
          <div class="text-2xl font-bold">{{ reportData.newCustomers }}</div>
          <div class="text-sm text-muted-foreground mt-1">新增客户</div>
        </div>

        <div class="p-6 rounded-lg border bg-card">
          <div class="flex items-center justify-between mb-4">
            <DollarSign class="w-8 h-8 text-orange-500" />
            <Badge v-if="reportData.profitGrowth >= 0" variant="success" class="flex items-center gap-1">
              <TrendingUp class="w-3 h-3" />
              {{ formatPercent(reportData.profitGrowth) }}
            </Badge>
            <Badge v-else variant="destructive" class="flex items-center gap-1">
              <TrendingDown class="w-3 h-3" />
              {{ formatPercent(reportData.profitGrowth) }}
            </Badge>
          </div>
          <div class="text-2xl font-bold">¥{{ formatMoney(reportData.totalProfit) }}</div>
          <div class="text-sm text-muted-foreground mt-1">净利润</div>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div class="p-6 rounded-lg border bg-card">
          <h3 class="text-base font-semibold mb-4">收入构成</h3>
          <div class="space-y-4">
            <div v-for="item in reportData.revenueBreakdown" :key="item.category" class="space-y-2">
              <div class="flex justify-between text-sm">
                <span>{{ item.category }}</span>
                <span class="font-medium">¥{{ formatMoney(item.amount) }}</span>
              </div>
              <div class="h-2 bg-gray-100 rounded-full overflow-hidden">
                <div
                  class="h-full bg-primary rounded-full transition-all"
                  :style="{ width: item.percentage + '%' }"
                ></div>
              </div>
              <div class="text-xs text-muted-foreground text-right">{{ item.percentage.toFixed(1) }}%</div>
            </div>
          </div>
        </div>

        <div class="p-6 rounded-lg border bg-card">
          <h3 class="text-base font-semibold mb-4">支出构成</h3>
          <div class="space-y-4">
            <div v-for="item in reportData.expenseBreakdown" :key="item.category" class="space-y-2">
              <div class="flex justify-between text-sm">
                <span>{{ item.category }}</span>
                <span class="font-medium">¥{{ formatMoney(item.amount) }}</span>
              </div>
              <div class="h-2 bg-gray-100 rounded-full overflow-hidden">
                <div
                  class="h-full bg-red-500 rounded-full transition-all"
                  :style="{ width: item.percentage + '%' }"
                ></div>
              </div>
              <div class="text-xs text-muted-foreground text-right">{{ item.percentage.toFixed(1) }}%</div>
            </div>
          </div>
        </div>
      </div>

      <div class="p-6 rounded-lg border bg-card">
        <h3 class="text-base font-semibold mb-4">近期交易记录</h3>
        <div class="overflow-x-auto">
          <table class="w-full text-sm">
            <thead>
              <tr class="border-b bg-gray-50/50">
                <th class="h-10 px-4 text-left font-medium text-gray-500">交易时间</th>
                <th class="h-10 px-4 text-left font-medium text-gray-500">交易类型</th>
                <th class="h-10 px-4 text-left font-medium text-gray-500">描述</th>
                <th class="h-10 px-4 text-left font-medium text-gray-500">金额</th>
                <th class="h-10 px-4 text-left font-medium text-gray-500">状态</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="transaction in reportData.recentTransactions" :key="transaction.id" class="border-b transition-colors hover:bg-gray-50/30">
                <td class="px-4 py-3">
                  <div class="flex items-center gap-1 text-muted-foreground">
                    <Calendar class="w-4 h-4" />
                    {{ transaction.time }}
                  </div>
                </td>
                <td class="px-4 py-3">{{ transaction.type }}</td>
                <td class="px-4 py-3">{{ transaction.description }}</td>
                <td class="px-4 py-3">
                  <span :class="transaction.amount >= 0 ? 'text-green-600' : 'text-red-600'">
                    {{ transaction.amount >= 0 ? '+' : '' }}¥{{ formatMoney(Math.abs(transaction.amount)) }}
                  </span>
                </td>
                <td class="px-4 py-3">
                  <Badge :variant="transaction.status === 'completed' ? 'success' : 'warning'">
                    {{ transaction.status === 'completed' ? '已完成' : '处理中' }}
                  </Badge>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <div v-else class="text-center py-12 text-muted-foreground">
      暂无数据
    </div>
  </div>
</template>

<style scoped>
.finance-reports {
  max-width: 1400px;
  margin: 0 auto;
}
</style>

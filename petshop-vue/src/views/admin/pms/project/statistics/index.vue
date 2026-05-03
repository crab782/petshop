<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { toast } from 'sonner'
import {
  getProjectStatistics,
  getProjectStatisticsDetail,
  getProjectStatisticsSummary,
  type ProjectStatistics
} from '@/api/pms/project-control'
import { usePagination } from '@/composables/usePagination'
import {
  Search,
  RefreshCw,
  Eye,
  BarChart3,
  TrendingUp,
  TrendingDown,
  DollarSign,
  Users,
  Calendar
} from 'lucide-vue-next'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Label } from '@/components/ui/label'

const loading = ref(false)
const statisticsList = ref<ProjectStatistics[]>([])
const searchQuery = ref('')

const { page, pageSize, total, setPage, setPageSize, setTotal } = usePagination(1, 10)

const statusFilter = ref('')
const periodFilter = ref('')

const dialogVisible = ref(false)
const currentStatistics = ref<ProjectStatistics | null>(null)

const summary = ref({
  totalProjects: 0,
  totalRevenue: 0,
  totalOrders: 0,
  avgCompletionRate: 0,
  growthRate: 0
})

const filteredList = computed(() => {
  let result = statisticsList.value

  if (statusFilter.value) {
    result = result.filter(item => item.status === statusFilter.value)
  }

  if (periodFilter.value) {
    result = result.filter(item => item.period === periodFilter.value)
  }

  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    result = result.filter(
      item =>
        item.projectName?.toLowerCase().includes(query) ||
        item.merchantName?.toLowerCase().includes(query)
    )
  }

  return result
})

const paginatedList = computed(() => {
  const start = (page.value - 1) * pageSize.value
  const end = start + pageSize.value
  return filteredList.value.slice(start, end)
})

const handleSearch = () => {
  setPage(1)
  setTotal(filteredList.value.length)
}

const handleReset = () => {
  searchQuery.value = ''
  statusFilter.value = ''
  periodFilter.value = ''
  loadStatistics()
}

const handleViewDetail = async (statistics: ProjectStatistics) => {
  try {
    const res = await getProjectStatisticsDetail(statistics.id)
    if (res.code === 200 && res.data) {
      currentStatistics.value = res.data
      dialogVisible.value = true
    }
  } catch (error) {
    toast.error('获取统计详情失败')
    console.error('Error getting statistics detail:', error)
  }
}

const loadStatistics = async () => {
  loading.value = true
  try {
    const params: any = {
      status: statusFilter.value || undefined,
      period: periodFilter.value || undefined,
      page: page.value,
      pageSize: pageSize.value
    }

    const res = await getProjectStatistics(params)
    if (res.code === 200 && res.data) {
      statisticsList.value = res.data
      setTotal(res.data.length)
    }

    loadSummary()
  } catch (error) {
    toast.error('加载项目统计失败')
    console.error('Error loading statistics:', error)
  } finally {
    loading.value = false
  }
}

const loadSummary = async () => {
  try {
    const res = await getProjectStatisticsSummary({})
    if (res.code === 200 && res.data) {
      summary.value = res.data
    }
  } catch (error) {
    console.error('Error loading summary:', error)
  }
}

const getStatusBadgeVariant = (status: string) => {
  const variants: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
    active: 'default',
    completed: 'secondary',
    cancelled: 'destructive'
  }
  return variants[status] || 'outline'
}

const getStatusText = (status: string) => {
  const texts: Record<string, string> = {
    active: '进行中',
    completed: '已完成',
    cancelled: '已取消'
  }
  return texts[status] || status
}

const getProgressColor = (rate: number) => {
  if (rate >= 80) return 'bg-green-500'
  if (rate >= 50) return 'bg-amber-500'
  return 'bg-red-500'
}

const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('zh-CN', {
    style: 'currency',
    currency: 'CNY'
  }).format(value)
}

onMounted(() => {
  loadStatistics()
})
</script>

<template>
  <div class="project-statistics p-5">
    <nav class="flex items-center space-x-2 text-sm text-muted-foreground mb-5">
      <a href="#/pms/dashboard" class="hover:text-foreground">PMS 首页</a>
      <span>/</span>
      <span>项目管理</span>
      <span>/</span>
      <span class="text-foreground font-medium">项目统计</span>
    </nav>

    <div class="grid grid-cols-5 gap-4 mb-5">
      <Card class="stat-card hover:shadow-lg transition-shadow">
        <CardContent class="p-4 flex items-center gap-4">
          <div class="w-14 h-14 rounded-full bg-gradient-to-br from-purple-500 to-purple-700 flex items-center justify-center text-white shrink-0">
            <BarChart3 :size="28" />
          </div>
          <div>
            <div class="text-sm text-muted-foreground">项目总数</div>
            <div class="text-2xl font-bold">{{ summary.totalProjects }}</div>
          </div>
        </CardContent>
      </Card>

      <Card class="stat-card hover:shadow-lg transition-shadow">
        <CardContent class="p-4 flex items-center gap-4">
          <div class="w-14 h-14 rounded-full bg-gradient-to-br from-green-400 to-emerald-500 flex items-center justify-center text-white shrink-0">
            <DollarSign :size="28" />
          </div>
          <div>
            <div class="text-sm text-muted-foreground">总收入</div>
            <div class="text-xl font-bold text-green-500">{{ formatCurrency(summary.totalRevenue) }}</div>
          </div>
        </CardContent>
      </Card>

      <Card class="stat-card hover:shadow-lg transition-shadow">
        <CardContent class="p-4 flex items-center gap-4">
          <div class="w-14 h-14 rounded-full bg-gradient-to-br from-cyan-400 to-cyan-600 flex items-center justify-center text-white shrink-0">
            <Users :size="28" />
          </div>
          <div>
            <div class="text-sm text-muted-foreground">总订单</div>
            <div class="text-2xl font-bold">{{ summary.totalOrders }}</div>
          </div>
        </CardContent>
      </Card>

      <Card class="stat-card hover:shadow-lg transition-shadow">
        <CardContent class="p-4 flex items-center gap-4">
          <div class="w-14 h-14 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-white shrink-0">
            <Calendar :size="28" />
          </div>
          <div>
            <div class="text-sm text-muted-foreground">平均完成率</div>
            <div class="text-2xl font-bold">{{ summary.avgCompletionRate }}%</div>
          </div>
        </CardContent>
      </Card>

      <Card class="stat-card hover:shadow-lg transition-shadow">
        <CardContent class="p-4 flex items-center gap-4">
          <div class="w-14 h-14 rounded-full bg-gradient-to-br from-indigo-400 to-indigo-600 flex items-center justify-center text-white shrink-0">
            <TrendingUp :size="28" />
          </div>
          <div>
            <div class="text-sm text-muted-foreground">增长率</div>
            <div class="text-2xl font-bold">{{ summary.growthRate }}%</div>
          </div>
        </CardContent>
      </Card>
    </div>

    <Card class="search-card mb-5">
      <CardContent class="p-4">
        <div class="flex flex-wrap items-center gap-4">
          <div class="flex items-center gap-2">
            <Label class="whitespace-nowrap">关键词搜索</Label>
            <div class="relative">
              <Search class="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                v-model="searchQuery"
                placeholder="请输入项目或商家名称"
                class="w-64 pl-9"
                @keyup.enter="handleSearch"
              />
            </div>
          </div>

          <div class="flex items-center gap-2">
            <Label class="whitespace-nowrap">统计周期</Label>
            <Select v-model="periodFilter">
              <SelectTrigger class="w-28">
                <SelectValue placeholder="全部" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">全部</SelectItem>
                <SelectItem value="daily">日</SelectItem>
                <SelectItem value="weekly">周</SelectItem>
                <SelectItem value="monthly">月</SelectItem>
                <SelectItem value="yearly">年</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div class="flex items-center gap-2">
            <Label class="whitespace-nowrap">状态</Label>
            <Select v-model="statusFilter">
              <SelectTrigger class="w-28">
                <SelectValue placeholder="全部" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">全部</SelectItem>
                <SelectItem value="active">进行中</SelectItem>
                <SelectItem value="completed">已完成</SelectItem>
                <SelectItem value="cancelled">已取消</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div class="flex gap-2">
            <Button @click="handleSearch">
              <Search class="h-4 w-4 mr-2" />
              搜索
            </Button>
            <Button variant="outline" @click="handleReset">
              <RefreshCw class="h-4 w-4 mr-2" />
              重置
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>

    <Card class="table-card">
      <CardContent class="p-0">
        <div class="overflow-x-auto">
          <table class="w-full text-sm">
            <thead class="bg-muted/50 border-b">
              <tr>
                <th class="px-4 py-3 text-left font-medium">统计 ID</th>
                <th class="px-4 py-3 text-left font-medium">项目名称</th>
                <th class="px-4 py-3 text-left font-medium">商家名称</th>
                <th class="px-4 py-3 text-left font-medium">收入</th>
                <th class="px-4 py-3 text-left font-medium">订单数</th>
                <th class="px-4 py-3 text-left font-medium">完成率</th>
                <th class="px-4 py-3 text-left font-medium">状态</th>
                <th class="px-4 py-3 text-left font-medium">统计时间</th>
                <th class="px-4 py-3 text-left font-medium">操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="loading">
                <td colspan="9" class="px-4 py-8 text-center text-muted-foreground">
                  加载中...
                </td>
              </tr>
              <tr v-else-if="paginatedList.length === 0">
                <td colspan="9" class="px-4 py-8 text-center text-muted-foreground">
                  暂无数据
                </td>
              </tr>
              <tr v-else v-for="item in paginatedList" :key="item.id" class="border-b hover:bg-muted/30 transition-colors">
                <td class="px-4 py-3">{{ item.id }}</td>
                <td class="px-4 py-3 font-medium">{{ item.projectName }}</td>
                <td class="px-4 py-3">{{ item.merchantName }}</td>
                <td class="px-4 py-3 text-green-500 font-bold">{{ formatCurrency(item.revenue) }}</td>
                <td class="px-4 py-3">{{ item.orderCount }}</td>
                <td class="px-4 py-3">
                  <div class="flex items-center gap-2">
                    <Progress :model-value="item.completionRate" class="w-16 h-2" />
                    <span class="text-sm">{{ item.completionRate }}%</span>
                  </div>
                </td>
                <td class="px-4 py-3">
                  <Badge :variant="getStatusBadgeVariant(item.status)">
                    {{ getStatusText(item.status) }}
                  </Badge>
                </td>
                <td class="px-4 py-3">{{ item.statisticsTime }}</td>
                <td class="px-4 py-3">
                  <Button size="sm" variant="outline" @click="handleViewDetail(item)">
                    <Eye class="h-4 w-4 mr-1" />
                    详情
                  </Button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="flex items-center justify-between px-4 py-3 border-t">
          <div class="text-sm text-muted-foreground">
            共 {{ total }} 条记录
          </div>
          <div class="flex items-center gap-2">
            <Select :model-value="String(pageSize)" @update:model-value="(v: string) => setPageSize(Number(v))">
              <SelectTrigger class="w-20">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="10">10</SelectItem>
                <SelectItem value="20">20</SelectItem>
                <SelectItem value="50">50</SelectItem>
                <SelectItem value="100">100</SelectItem>
              </SelectContent>
            </Select>
            <span class="text-sm text-muted-foreground">条/页</span>
            <div class="flex gap-1">
              <Button 
                size="sm" 
                variant="outline" 
                :disabled="page <= 1"
                @click="setPage(page - 1)"
              >
                上一页
              </Button>
              <Button 
                size="sm" 
                variant="outline"
                :disabled="page >= Math.ceil(total / pageSize)"
                @click="setPage(page + 1)"
              >
                下一页
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>

    <Dialog v-model:open="dialogVisible">
      <DialogContent class="max-w-2xl">
        <DialogHeader>
          <DialogTitle>统计详情</DialogTitle>
        </DialogHeader>
        <div v-if="currentStatistics" class="grid grid-cols-2 gap-4 py-4">
          <div class="space-y-1">
            <Label class="text-muted-foreground">统计 ID</Label>
            <div>{{ currentStatistics.id }}</div>
          </div>
          <div class="space-y-1">
            <Label class="text-muted-foreground">项目名称</Label>
            <div>{{ currentStatistics.projectName }}</div>
          </div>
          <div class="space-y-1">
            <Label class="text-muted-foreground">商家名称</Label>
            <div>{{ currentStatistics.merchantName }}</div>
          </div>
          <div class="space-y-1">
            <Label class="text-muted-foreground">收入</Label>
            <div class="text-green-500 font-bold text-lg">{{ formatCurrency(currentStatistics.revenue) }}</div>
          </div>
          <div class="space-y-1">
            <Label class="text-muted-foreground">订单数</Label>
            <div>{{ currentStatistics.orderCount }}</div>
          </div>
          <div class="space-y-1">
            <Label class="text-muted-foreground">完成率</Label>
            <div class="flex items-center gap-2">
              <Progress :model-value="currentStatistics.completionRate" class="w-24 h-2" />
              <span>{{ currentStatistics.completionRate }}%</span>
            </div>
          </div>
          <div class="space-y-1">
            <Label class="text-muted-foreground">状态</Label>
            <div>
              <Badge :variant="getStatusBadgeVariant(currentStatistics.status)">
                {{ getStatusText(currentStatistics.status) }}
              </Badge>
            </div>
          </div>
          <div class="space-y-1">
            <Label class="text-muted-foreground">统计时间</Label>
            <div>{{ currentStatistics.statisticsTime }}</div>
          </div>
          <div class="space-y-1">
            <Label class="text-muted-foreground">统计周期</Label>
            <div>{{ currentStatistics.period }}</div>
          </div>
          <div class="space-y-1">
            <Label class="text-muted-foreground">同比变化</Label>
            <div class="flex items-center gap-1">
              <TrendingUp v-if="currentStatistics.yearOverYear > 0" :size="16" class="text-green-500" />
              <TrendingDown v-else-if="currentStatistics.yearOverYear < 0" :size="16" class="text-red-500" />
              <span :class="currentStatistics.yearOverYear >= 0 ? 'text-green-500' : 'text-red-500'">
                {{ currentStatistics.yearOverYear }}%
              </span>
            </div>
          </div>
          <div v-if="currentStatistics.details" class="space-y-1 col-span-2">
            <Label class="text-muted-foreground">详细数据</Label>
            <div class="whitespace-pre-wrap">{{ currentStatistics.details }}</div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  </div>
</template>

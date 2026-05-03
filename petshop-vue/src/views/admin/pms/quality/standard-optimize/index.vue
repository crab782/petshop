<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { toast } from 'sonner'
import {
  getStandardOptimizations,
  getStandardOptimizationDetail,
  getStandardOptimizationStatistics,
  type StandardOptimization
} from '@/api/pms/quality-control'
import { usePagination } from '@/composables/usePagination'
import {
  Search,
  RefreshCw,
  Eye,
  FileEdit,
  CheckCircle,
  Clock,
  TrendingUp,
  AlertCircle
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
const optimizationList = ref<StandardOptimization[]>([])
const searchQuery = ref('')

const { page, pageSize, total, setPage, setPageSize, setTotal } = usePagination(1, 10)

const statusFilter = ref('')
const priorityFilter = ref('')

const dialogVisible = ref(false)
const currentOptimization = ref<StandardOptimization | null>(null)

const statistics = ref({
  totalCount: 0,
  pendingCount: 0,
  inProgressCount: 0,
  completedCount: 0,
  improvementRate: 0
})

const filteredList = computed(() => {
  let result = optimizationList.value

  if (statusFilter.value) {
    result = result.filter(item => item.status === statusFilter.value)
  }

  if (priorityFilter.value) {
    result = result.filter(item => item.priority === priorityFilter.value)
  }

  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    result = result.filter(
      item =>
        item.title?.toLowerCase().includes(query) ||
        item.description?.toLowerCase().includes(query)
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
  priorityFilter.value = ''
  loadOptimizations()
}

const handleViewDetail = async (optimization: StandardOptimization) => {
  try {
    const res = await getStandardOptimizationDetail(optimization.id)
    if (res.code === 200 && res.data) {
      currentOptimization.value = res.data
      dialogVisible.value = true
    }
  } catch (error) {
    toast.error('获取优化详情失败')
    console.error('Error getting optimization detail:', error)
  }
}

const loadOptimizations = async () => {
  loading.value = true
  try {
    const params: any = {
      status: statusFilter.value || undefined,
      priority: priorityFilter.value || undefined,
      page: page.value,
      pageSize: pageSize.value
    }

    const res = await getStandardOptimizations(params)
    if (res.code === 200 && res.data) {
      optimizationList.value = res.data
      setTotal(res.data.length)
    }

    loadStatistics()
  } catch (error) {
    toast.error('加载标准优化记录失败')
    console.error('Error loading optimizations:', error)
  } finally {
    loading.value = false
  }
}

const loadStatistics = async () => {
  try {
    const res = await getStandardOptimizationStatistics({})
    if (res.code === 200 && res.data) {
      statistics.value = res.data
    }
  } catch (error) {
    console.error('Error loading statistics:', error)
  }
}

const getStatusBadgeVariant = (status: string) => {
  const variants: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
    completed: 'default',
    in_progress: 'secondary',
    pending: 'outline'
  }
  return variants[status] || 'outline'
}

const getStatusText = (status: string) => {
  const texts: Record<string, string> = {
    completed: '已完成',
    in_progress: '进行中',
    pending: '待处理'
  }
  return texts[status] || status
}

const getPriorityBadgeVariant = (priority: string) => {
  const variants: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
    low: 'outline',
    medium: 'secondary',
    high: 'destructive'
  }
  return variants[priority] || 'outline'
}

const getPriorityText = (priority: string) => {
  const texts: Record<string, string> = {
    low: '低优先级',
    medium: '中优先级',
    high: '高优先级'
  }
  return texts[priority] || priority
}

onMounted(() => {
  loadOptimizations()
})
</script>

<template>
  <div class="standard-optimize p-5">
    <nav class="flex items-center space-x-2 text-sm text-muted-foreground mb-5">
      <a href="#/pms/dashboard" class="hover:text-foreground">PMS 首页</a>
      <span>/</span>
      <span>服务质量管控</span>
      <span>/</span>
      <span class="text-foreground font-medium">标准优化</span>
    </nav>

    <div class="grid grid-cols-5 gap-4 mb-5">
      <Card class="stat-card hover:shadow-lg transition-shadow">
        <CardContent class="p-4 flex items-center gap-4">
          <div class="w-14 h-14 rounded-full bg-gradient-to-br from-purple-500 to-purple-700 flex items-center justify-center text-white shrink-0">
            <FileEdit :size="28" />
          </div>
          <div>
            <div class="text-sm text-muted-foreground">优化总数</div>
            <div class="text-2xl font-bold">{{ statistics.totalCount }}</div>
          </div>
        </CardContent>
      </Card>

      <Card class="stat-card hover:shadow-lg transition-shadow">
        <CardContent class="p-4 flex items-center gap-4">
          <div class="w-14 h-14 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-white shrink-0">
            <Clock :size="28" />
          </div>
          <div>
            <div class="text-sm text-muted-foreground">待处理</div>
            <div class="text-2xl font-bold text-amber-500">{{ statistics.pendingCount }}</div>
          </div>
        </CardContent>
      </Card>

      <Card class="stat-card hover:shadow-lg transition-shadow">
        <CardContent class="p-4 flex items-center gap-4">
          <div class="w-14 h-14 rounded-full bg-gradient-to-br from-cyan-400 to-cyan-600 flex items-center justify-center text-white shrink-0">
            <AlertCircle :size="28" />
          </div>
          <div>
            <div class="text-sm text-muted-foreground">进行中</div>
            <div class="text-2xl font-bold">{{ statistics.inProgressCount }}</div>
          </div>
        </CardContent>
      </Card>

      <Card class="stat-card hover:shadow-lg transition-shadow">
        <CardContent class="p-4 flex items-center gap-4">
          <div class="w-14 h-14 rounded-full bg-gradient-to-br from-green-400 to-emerald-500 flex items-center justify-center text-white shrink-0">
            <CheckCircle :size="28" />
          </div>
          <div>
            <div class="text-sm text-muted-foreground">已完成</div>
            <div class="text-2xl font-bold text-green-500">{{ statistics.completedCount }}</div>
          </div>
        </CardContent>
      </Card>

      <Card class="stat-card hover:shadow-lg transition-shadow">
        <CardContent class="p-4 flex items-center gap-4">
          <div class="w-14 h-14 rounded-full bg-gradient-to-br from-indigo-400 to-indigo-600 flex items-center justify-center text-white shrink-0">
            <TrendingUp :size="28" />
          </div>
          <div>
            <div class="text-sm text-muted-foreground">改进率</div>
            <div class="text-2xl font-bold">{{ statistics.improvementRate }}%</div>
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
                placeholder="请输入优化标题或描述"
                class="w-64 pl-9"
                @keyup.enter="handleSearch"
              />
            </div>
          </div>

          <div class="flex items-center gap-2">
            <Label class="whitespace-nowrap">优先级</Label>
            <Select v-model="priorityFilter">
              <SelectTrigger class="w-28">
                <SelectValue placeholder="全部" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">全部</SelectItem>
                <SelectItem value="high">高优先级</SelectItem>
                <SelectItem value="medium">中优先级</SelectItem>
                <SelectItem value="low">低优先级</SelectItem>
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
                <SelectItem value="pending">待处理</SelectItem>
                <SelectItem value="in_progress">进行中</SelectItem>
                <SelectItem value="completed">已完成</SelectItem>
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
                <th class="px-4 py-3 text-left font-medium">优化 ID</th>
                <th class="px-4 py-3 text-left font-medium">优化标题</th>
                <th class="px-4 py-3 text-left font-medium">涉及标准</th>
                <th class="px-4 py-3 text-left font-medium">优先级</th>
                <th class="px-4 py-3 text-left font-medium">状态</th>
                <th class="px-4 py-3 text-left font-medium">负责人</th>
                <th class="px-4 py-3 text-left font-medium">创建时间</th>
                <th class="px-4 py-3 text-left font-medium">操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="loading">
                <td colspan="8" class="px-4 py-8 text-center text-muted-foreground">
                  加载中...
                </td>
              </tr>
              <tr v-else-if="paginatedList.length === 0">
                <td colspan="8" class="px-4 py-8 text-center text-muted-foreground">
                  暂无数据
                </td>
              </tr>
              <tr v-else v-for="item in paginatedList" :key="item.id" class="border-b hover:bg-muted/30 transition-colors">
                <td class="px-4 py-3">{{ item.id }}</td>
                <td class="px-4 py-3 font-medium">{{ item.title }}</td>
                <td class="px-4 py-3">{{ item.standardName }}</td>
                <td class="px-4 py-3">
                  <Badge :variant="getPriorityBadgeVariant(item.priority)">
                    {{ getPriorityText(item.priority) }}
                  </Badge>
                </td>
                <td class="px-4 py-3">
                  <Badge :variant="getStatusBadgeVariant(item.status)">
                    {{ getStatusText(item.status) }}
                  </Badge>
                </td>
                <td class="px-4 py-3">{{ item.assigneeName || '-' }}</td>
                <td class="px-4 py-3">{{ item.createdAt }}</td>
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
          <DialogTitle>优化详情</DialogTitle>
        </DialogHeader>
        <div v-if="currentOptimization" class="grid grid-cols-2 gap-4 py-4">
          <div class="space-y-1">
            <Label class="text-muted-foreground">优化 ID</Label>
            <div>{{ currentOptimization.id }}</div>
          </div>
          <div class="space-y-1">
            <Label class="text-muted-foreground">优化标题</Label>
            <div>{{ currentOptimization.title }}</div>
          </div>
          <div class="space-y-1">
            <Label class="text-muted-foreground">涉及标准</Label>
            <div>{{ currentOptimization.standardName }}</div>
          </div>
          <div class="space-y-1">
            <Label class="text-muted-foreground">优先级</Label>
            <div>
              <Badge :variant="getPriorityBadgeVariant(currentOptimization.priority)">
                {{ getPriorityText(currentOptimization.priority) }}
              </Badge>
            </div>
          </div>
          <div class="space-y-1">
            <Label class="text-muted-foreground">状态</Label>
            <div>
              <Badge :variant="getStatusBadgeVariant(currentOptimization.status)">
                {{ getStatusText(currentOptimization.status) }}
              </Badge>
            </div>
          </div>
          <div class="space-y-1">
            <Label class="text-muted-foreground">负责人</Label>
            <div>{{ currentOptimization.assigneeName || '-' }}</div>
          </div>
          <div class="space-y-1">
            <Label class="text-muted-foreground">创建时间</Label>
            <div>{{ currentOptimization.createdAt }}</div>
          </div>
          <div class="space-y-1">
            <Label class="text-muted-foreground">完成时间</Label>
            <div>{{ currentOptimization.completedAt || '-' }}</div>
          </div>
          <div class="space-y-1 col-span-2">
            <Label class="text-muted-foreground">问题描述</Label>
            <div class="whitespace-pre-wrap">{{ currentOptimization.description }}</div>
          </div>
          <div class="space-y-1 col-span-2">
            <Label class="text-muted-foreground">优化方案</Label>
            <div class="whitespace-pre-wrap">{{ currentOptimization.solution }}</div>
          </div>
          <div v-if="currentOptimization.result" class="space-y-1 col-span-2">
            <Label class="text-muted-foreground">优化结果</Label>
            <div class="whitespace-pre-wrap">{{ currentOptimization.result }}</div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  </div>
</template>

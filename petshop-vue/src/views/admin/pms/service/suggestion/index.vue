﻿<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { toast } from 'sonner'
import {
  getImprovementSuggestions,
  getImprovementSuggestionDetail,
  handleImprovementSuggestion,
  getImprovementSuggestionStatistics,
  type ImprovementSuggestion,
  type SuggestionHandleRequest
} from '@/api/pms/service-control'
import { usePagination } from '@/composables/usePagination'
import {
  Search,
  RefreshCw,
  Eye,
  Star,
  Check,
  X,
  Edit3,
  PieChart,
  TrendingUp,
  Clock
} from 'lucide-vue-next'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogDialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Alert, AlertDescription } from '@/components/ui/alert'

const loading = ref(false)
const suggestionList = ref<ImprovementSuggestion[]>([])
const searchQuery = ref('')

const { page, pageSize, total, setPage, setPageSize, setTotal } = usePagination(1, 10)

const statusFilter = ref('')
const priorityFilter = ref('')
const typeFilter = ref('')

const dialogVisible = ref(false)
const handleDialogVisible = ref(false)
const currentSuggestion = ref<ImprovementSuggestion | null>(null)
const submitting = ref(false)

const handleForm = ref<SuggestionHandleRequest>({
  status: 'reviewing',
  handleResult: ''
})

const statistics = ref({
  totalCount: 0,
  pendingCount: 0,
  reviewingCount: 0,
  adoptedCount: 0,
  rejectedCount: 0,
  adoptionRate: 0
})

const filteredList = computed(() => {
  let result = suggestionList.value

  if (statusFilter.value) {
    result = result.filter(item => item.status === statusFilter.value)
  }

  if (priorityFilter.value) {
    result = result.filter(item => item.priority === priorityFilter.value)
  }

  if (typeFilter.value) {
    result = result.filter(item => item.suggestionType === typeFilter.value)
  }

  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    result = result.filter(
      item =>
        item.title?.toLowerCase().includes(query) ||
        item.content?.toLowerCase().includes(query) ||
        item.sourceName?.toLowerCase().includes(query)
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
  typeFilter.value = ''
  loadSuggestions()
}

const handleViewDetail = async (suggestion: ImprovementSuggestion) => {
  try {
    const res = await getImprovementSuggestionDetail(suggestion.id)
    if (res.code === 200 && res.data) {
      currentSuggestion.value = res.data
      dialogVisible.value = true
    }
  } catch (error) {
    toast.error('获取建议详情失败')
    console.error('Error getting suggestion detail:', error)
  }
}

const handleProcess = (suggestion: ImprovementSuggestion) => {
  currentSuggestion.value = suggestion
  handleForm.value = {
    status: 'reviewing',
    handleResult: ''
  }
  handleDialogVisible.value = true
}

const handleSubmitHandle = async () => {
  if (!currentSuggestion.value) return

  if (!handleForm.value.handleResult) {
    toast.warning('请输入处理反馈说明')
    return
  }

  submitting.value = true
  try {
    const res = await handleImprovementSuggestion(currentSuggestion.value.id, handleForm.value)
    
    if (res.code === 200) {
      toast.success('处理成功')
      handleDialogVisible.value = false
      loadSuggestions()
    }
  } catch (error: any) {
    toast.error('处理失败')
    console.error('Error handling suggestion:', error)
  } finally {
    submitting.value = false
  }
}

const loadSuggestions = async () => {
  loading.value = true
  try {
    const params: any = {
      status: statusFilter.value || undefined,
      priority: priorityFilter.value || undefined,
      suggestionType: typeFilter.value || undefined,
      page: page.value,
      pageSize: pageSize.value
    }

    const res = await getImprovementSuggestions(params)
    if (res.code === 200 && res.data) {
      suggestionList.value = res.data
      setTotal(res.data.length)
    }

    loadStatistics()
  } catch (error) {
    toast.error('加载优化建议失败')
    console.error('Error loading suggestions:', error)
  } finally {
    loading.value = false
  }
}

const loadStatistics = async () => {
  try {
    const res = await getImprovementSuggestionStatistics({})
    if (res.code === 200 && res.data) {
      statistics.value = res.data
    }
  } catch (error) {
    console.error('Error loading statistics:', error)
  }
}

const getStatusBadgeVariant = (status: string) => {
  const variants: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
    pending: 'outline',
    reviewing: 'secondary',
    adopted: 'default',
    rejected: 'destructive'
  }
  return variants[status] || 'outline'
}

const getStatusText = (status: string) => {
  const texts: Record<string, string> = {
    pending: '待审核',
    reviewing: '审核中',
    adopted: '已采纳',
    rejected: '已拒绝'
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

const getTypeText = (type: string) => {
  const texts: Record<string, string> = {
    service: '服务优化',
    process: '流程优化',
    product: '产品优化',
    other: '其他'
  }
  return texts[type] || type
}

const getSourceText = (source: string) => {
  const texts: Record<string, string> = {
    system: '系统自动',
    user: '用户提交',
    merchant: '商家提交',
    admin: '管理员提交'
  }
  return texts[source] || source
}

onMounted(() => {
  loadSuggestions()
})
</script>

<template>
  <div class="suggestion-management p-5">
    <nav class="flex items-center space-x-2 text-sm text-muted-foreground mb-5">
      <a href="#/pms/dashboard" class="hover:text-foreground">PMS 首页</a>
      <span>/</span>
      <span>服务项目管控</span>
      <span>/</span>
      <span class="text-foreground font-medium">优化建议管理</span>
    </nav>

    <div class="grid grid-cols-5 gap-4 mb-5">
      <Card class="stat-card hover:shadow-lg transition-shadow">
        <CardContent class="p-4 flex items-center gap-4">
          <div class="w-14 h-14 rounded-full bg-gradient-to-br from-purple-500 to-purple-700 flex items-center justify-center text-white shrink-0">
            <Edit3 :size="28" />
          </div>
          <div>
            <div class="text-sm text-muted-foreground">建议总数</div>
            <div class="text-2xl font-bold">{{ statistics.totalCount }}</div>
          </div>
        </CardContent>
      </Card>

      <Card class="stat-card hover:shadow-lg transition-shadow">
        <CardContent class="p-4 flex items-center gap-4">
          <div class="w-14 h-14 rounded-full bg-gradient-to-br from-pink-400 to-red-500 flex items-center justify-center text-white shrink-0">
            <Clock :size="28" />
          </div>
          <div>
            <div class="text-sm text-muted-foreground">待审核</div>
            <div class="text-2xl font-bold text-amber-500">{{ statistics.pendingCount }}</div>
          </div>
        </CardContent>
      </Card>

      <Card class="stat-card hover:shadow-lg transition-shadow">
        <CardContent class="p-4 flex items-center gap-4">
          <div class="w-14 h-14 rounded-full bg-gradient-to-br from-cyan-400 to-cyan-600 flex items-center justify-center text-white shrink-0">
            <Search :size="28" />
          </div>
          <div>
            <div class="text-sm text-muted-foreground">审核中</div>
            <div class="text-2xl font-bold">{{ statistics.reviewingCount }}</div>
          </div>
        </CardContent>
      </Card>

      <Card class="stat-card hover:shadow-lg transition-shadow">
        <CardContent class="p-4 flex items-center gap-4">
          <div class="w-14 h-14 rounded-full bg-gradient-to-br from-green-400 to-emerald-500 flex items-center justify-center text-white shrink-0">
            <Check :size="28" />
          </div>
          <div>
            <div class="text-sm text-muted-foreground">已采纳</div>
            <div class="text-2xl font-bold text-green-500">{{ statistics.adoptedCount }}</div>
          </div>
        </CardContent>
      </Card>

      <Card class="stat-card hover:shadow-lg transition-shadow">
        <CardContent class="p-4 flex items-center gap-4">
          <div class="w-14 h-14 rounded-full bg-gradient-to-br from-orange-400 to-amber-500 flex items-center justify-center text-white shrink-0">
            <PieChart :size="28" />
          </div>
          <div>
            <div class="text-sm text-muted-foreground">采纳率</div>
            <div class="text-2xl font-bold">{{ statistics.adoptionRate }}%</div>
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
                placeholder="请输入建议标题、内容或来源"
                class="w-72 pl-9"
                @keyup.enter="handleSearch"
              />
            </div>
          </div>

          <div class="flex items-center gap-2">
            <Label class="whitespace-nowrap">建议类型</Label>
            <Select v-model="typeFilter">
              <SelectTrigger class="w-32">
                <SelectValue placeholder="全部" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">全部</SelectItem>
                <SelectItem value="service">服务优化</SelectItem>
                <SelectItem value="process">流程优化</SelectItem>
                <SelectItem value="product">产品优化</SelectItem>
                <SelectItem value="other">其他</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div class="flex items-center gap-2">
            <Label class="whitespace-nowrap">处理状态</Label>
            <Select v-model="statusFilter">
              <SelectTrigger class="w-28">
                <SelectValue placeholder="全部" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">全部</SelectItem>
                <SelectItem value="pending">待审核</SelectItem>
                <SelectItem value="reviewing">审核中</SelectItem>
                <SelectItem value="adopted">已采纳</SelectItem>
                <SelectItem value="rejected">已拒绝</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div class="flex items-center gap-2">
            <Label class="whitespace-nowrap">优先级</Label>
            <Select v-model="priorityFilter">
              <SelectTrigger class="w-28">
                <SelectValue placeholder="全部" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">全部</SelectItem>
                <SelectItem value="low">低优先级</SelectItem>
                <SelectItem value="medium">中优先级</SelectItem>
                <SelectItem value="high">高优先级</SelectItem>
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
                <th class="px-4 py-3 text-left font-medium">建议 ID</th>
                <th class="px-4 py-3 text-left font-medium">建议标题</th>
                <th class="px-4 py-3 text-left font-medium">类型</th>
                <th class="px-4 py-3 text-left font-medium">优先级</th>
                <th class="px-4 py-3 text-left font-medium">来源</th>
                <th class="px-4 py-3 text-left font-medium">来源人</th>
                <th class="px-4 py-3 text-left font-medium">状态</th>
                <th class="px-4 py-3 text-left font-medium">处理人</th>
                <th class="px-4 py-3 text-left font-medium">提交时间</th>
                <th class="px-4 py-3 text-left font-medium">操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="loading">
                <td colspan="10" class="px-4 py-8 text-center text-muted-foreground">
                  加载中...
                </td>
              </tr>
              <tr v-else-if="paginatedList.length === 0">
                <td colspan="10" class="px-4 py-8 text-center text-muted-foreground">
                  暂无数据
                </td>
              </tr>
              <tr v-else v-for="item in paginatedList" :key="item.id" class="border-b hover:bg-muted/30 transition-colors">
                <td class="px-4 py-3">{{ item.id }}</td>
                <td class="px-4 py-3 max-w-xs truncate">{{ item.title }}</td>
                <td class="px-4 py-3">
                  <Badge variant="outline">{{ getTypeText(item.suggestionType) }}</Badge>
                </td>
                <td class="px-4 py-3">
                  <Badge :variant="getPriorityBadgeVariant(item.priority)">
                    {{ getPriorityText(item.priority) }}
                  </Badge>
                </td>
                <td class="px-4 py-3">
                  <Badge variant="secondary">{{ getSourceText(item.source) }}</Badge>
                </td>
                <td class="px-4 py-3">{{ item.sourceName }}</td>
                <td class="px-4 py-3">
                  <Badge :variant="getStatusBadgeVariant(item.status)">
                    {{ getStatusText(item.status) }}
                  </Badge>
                </td>
                <td class="px-4 py-3">{{ item.handlerName || '-' }}</td>
                <td class="px-4 py-3">{{ item.createdAt }}</td>
                <td class="px-4 py-3">
                  <div class="flex gap-2">
                    <Button size="sm" variant="outline" @click="handleViewDetail(item)">
                      <Eye class="h-4 w-4 mr-1" />
                      详情
                    </Button>
                    <Button 
                      v-if="item.status !== 'adopted' && item.status !== 'rejected'" 
                      size="sm" 
                      @click="handleProcess(item)"
                    >
                      处理
                    </Button>
                  </div>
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
          <h2 class="text-lg font-semibold">建议详情</h2>
        </DialogHeader>
        <div v-if="currentSuggestion" class="grid grid-cols-2 gap-4 py-4">
          <div class="space-y-1">
            <Label class="text-muted-foreground">建议 ID</Label>
            <div>{{ currentSuggestion.id }}</div>
          </div>
          <div class="space-y-1">
            <Label class="text-muted-foreground">建议标题</Label>
            <div>{{ currentSuggestion.title }}</div>
          </div>
          <div class="space-y-1">
            <Label class="text-muted-foreground">建议类型</Label>
            <div>
              <Badge variant="outline">{{ getTypeText(currentSuggestion.suggestionType) }}</Badge>
            </div>
          </div>
          <div class="space-y-1">
            <Label class="text-muted-foreground">优先级</Label>
            <div>
              <Badge :variant="getPriorityBadgeVariant(currentSuggestion.priority)">
                {{ getPriorityText(currentSuggestion.priority) }}
              </Badge>
            </div>
          </div>
          <div class="space-y-1">
            <Label class="text-muted-foreground">来源</Label>
            <div>{{ getSourceText(currentSuggestion.source) }}</div>
          </div>
          <div class="space-y-1">
            <Label class="text-muted-foreground">来源人</Label>
            <div>{{ currentSuggestion.sourceName || '匿名' }}</div>
          </div>
          <div class="space-y-1">
            <Label class="text-muted-foreground">处理状态</Label>
            <div>
              <Badge :variant="getStatusBadgeVariant(currentSuggestion.status)">
                {{ getStatusText(currentSuggestion.status) }}
              </Badge>
            </div>
          </div>
          <div class="space-y-1">
            <Label class="text-muted-foreground">处理人</Label>
            <div>{{ currentSuggestion.handlerName || '-' }}</div>
          </div>
          <div class="space-y-1">
            <Label class="text-muted-foreground">提交时间</Label>
            <div>{{ currentSuggestion.createdAt }}</div>
          </div>
          <div class="space-y-1 col-span-2">
            <Label class="text-muted-foreground">建议内容</Label>
            <div class="whitespace-pre-wrap">{{ currentSuggestion.content }}</div>
          </div>
          <div v-if="currentSuggestion.handleResult" class="space-y-1 col-span-2">
            <Label class="text-muted-foreground">处理结果</Label>
            <div class="whitespace-pre-wrap text-muted-foreground">{{ currentSuggestion.handleResult }}</div>
          </div>
        </div>
      </DialogContent>
    </Dialog>

    <Dialog v-model:open="handleDialogVisible">
      <DialogContent class="max-w-lg">
        <DialogHeader>
          <h2 class="text-lg font-semibold">处理建议</h2>
        </DialogHeader>
        <div class="space-y-4 py-4">
          <div class="flex items-center gap-2">
            <Label>当前状态</Label>
            <Badge :variant="getStatusBadgeVariant(currentSuggestion?.status || 'pending')">
              {{ getStatusText(currentSuggestion?.status || 'pending') }}
            </Badge>
          </div>

          <div class="space-y-2">
            <Label>处理结果 <span class="text-red-500">*</span></Label>
            <div class="flex gap-4">
              <label class="flex items-center gap-2 cursor-pointer">
                <input type="radio" v-model="handleForm.status" value="reviewing" class="h-4 w-4" />
                <span>审核中</span>
              </label>
              <label class="flex items-center gap-2 cursor-pointer">
                <input type="radio" v-model="handleForm.status" value="adopted" class="h-4 w-4" />
                <span>已采纳</span>
              </label>
              <label class="flex items-center gap-2 cursor-pointer">
                <input type="radio" v-model="handleForm.status" value="rejected" class="h-4 w-4" />
                <span>已拒绝</span>
              </label>
            </div>
          </div>

          <div v-if="handleForm.status === 'adopted'" class="space-y-2">
            <Alert class="bg-green-50 border-green-200">
              <Check class="h-4 w-4 text-green-600" />
              <AlertDescription class="text-green-700">
                恭喜！该建议已被采纳
              </AlertDescription>
            </Alert>
          </div>

          <div v-if="handleForm.status === 'rejected'" class="space-y-2">
            <Alert variant="destructive">
              <X class="h-4 w-4" />
              <AlertDescription>
                该建议未被采纳
              </AlertDescription>
            </Alert>
          </div>

          <div class="space-y-2">
            <Label>处理反馈 <span class="text-red-500">*</span></Label>
            <Textarea
              v-model="handleForm.handleResult"
              :rows="4"
              placeholder="请输入处理反馈说明"
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="handleDialogVisible = false">取消</Button>
          <Button :loading="submitting" @click="handleSubmitHandle">
            提交处理
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>

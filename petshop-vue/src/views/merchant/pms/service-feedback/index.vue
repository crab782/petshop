﻿<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { toast } from 'sonner'
import {
  Search, RefreshCw,
  Star,
  MessageSquare,
  Check,
  X,
  Flag,
  ChevronsLeft,
  ChevronLeft,
  ChevronRight,
  ChevronsRight
} from 'lucide-vue-next'
import { getServiceRecords, addServiceFeedback } from '@/api/pms/serviceRecord'
import Button from '@/components/ui/button/Button.vue'
import Card from '@/components/ui/card/Card.vue'
import CardContent from '@/components/ui/card/CardContent.vue'
import Badge from '@/components/ui/badge/Badge.vue'
import Input from '@/components/ui/input/Input.vue'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

interface FeedbackItem {
  id: number
  recordId: number
  userId: number
  userName: string
  serviceName: string
  rating: number
  content: string
  type: 'positive' | 'neutral' | 'negative'
  isImportant: boolean
  responded: boolean
  responseContent?: string
  createdAt: string
}

const feedbacks = ref<FeedbackItem[]>([])
const loading = ref(false)
const replyDialogVisible = ref(false)
const currentFeedback = ref<FeedbackItem | null>(null)
const replyContent = ref('')

const searchKeyword = ref('')
const filterType = ref('all')

const page = ref(1)
const pageSize = ref(10)

const typeOptions = [
  { value: 'all', label: '全部' },
  { value: 'positive', label: '好评' },
  { value: 'neutral', label: '中评' },
  { value: 'negative', label: '差评' }
]

const filteredFeedbacks = computed(() => {
  let result = feedbacks.value

  if (searchKeyword.value) {
    const keyword = searchKeyword.value.toLowerCase()
    result = result.filter(item =>
      item.userName.toLowerCase().includes(keyword) ||
      item.serviceName.toLowerCase().includes(keyword) ||
      item.content.toLowerCase().includes(keyword)
    )
  }

  if (filterType.value !== 'all') {
    result = result.filter(item => item.type === filterType.value)
  }

  return result
})

const paginatedFeedbacks = computed(() => {
  const start = (page.value - 1) * pageSize.value
  const end = start + pageSize.value
  return filteredFeedbacks.value.slice(start, end)
})

const totalCount = computed(() => filteredFeedbacks.value.length)

const totalPages = computed(() => Math.ceil(totalCount.value / pageSize.value))

const stats = computed(() => {
  const total = feedbacks.value.length
  const positive = feedbacks.value.filter(f => f.type === 'positive').length
  const neutral = feedbacks.value.filter(f => f.type === 'neutral').length
  const negative = feedbacks.value.filter(f => f.type === 'negative').length
  const avgRating = total > 0
    ? feedbacks.value.reduce((sum, f) => sum + f.rating, 0) / total
    : 0
  const responded = feedbacks.value.filter(f => f.responded).length

  return {
    total,
    positive,
    neutral,
    negative,
    avgRating: avgRating.toFixed(1),
    responded,
    responseRate: total > 0 ? ((responded / total) * 100).toFixed(1) : '0'
  }
})

const getTypeTag = (type: string) => {
  const map: Record<string, { class: string; text: string }> = {
    positive: { class: 'bg-green-100 text-green-800', text: '好评' },
    neutral: { class: 'bg-yellow-100 text-yellow-800', text: '中评' },
    negative: { class: 'bg-red-100 text-red-800', text: '差评' }
  }
  return map[type] || { class: 'bg-gray-100 text-gray-800', text: '未知' }
}

const getRatingType = (rating: number): 'positive' | 'neutral' | 'negative' => {
  if (rating >= 4) return 'positive'
  if (rating >= 3) return 'neutral'
  return 'negative'
}

const fetchFeedbacks = async () => {
  loading.value = true
  try {
    const res = await getServiceRecords({
      page: 0,
      size: 1000,
      sortBy: 'createdAt',
      sortDir: 'desc'
    })

    if (res && res.list) {
      feedbacks.value = res.list
        .filter((r: any) => r.customerSatisfaction || r.serviceResult)
        .map((r: any) => ({
          id: r.id,
          recordId: r.id,
          userId: r.userId || 0,
          userName: r.userName || '匿名用户',
          serviceName: r.serviceItemName || '-',
          rating: r.customerSatisfaction || 5,
          content: r.serviceResult || '暂无评价内容',
          type: getRatingType(r.customerSatisfaction || 5),
          isImportant: (r.customerSatisfaction || 5) < 3,
          responded: false,
          createdAt: r.createdAt
        }))
    } else {
      feedbacks.value = []
    }
  } catch (error) {
    console.error('获取服务反馈失败:', error)
    toast.error('获取服务反馈失败，请稍后重试')
    feedbacks.value = []
  } finally {
    loading.value = false
  }
}

const handleReply = (row: FeedbackItem) => {
  currentFeedback.value = row
  replyContent.value = ''
  replyDialogVisible.value = true
}

const submitReply = async () => {
  if (!currentFeedback.value) return
  if (!replyContent.value.trim()) {
    toast.warning('请填写回复内容')
    return
  }

  try {
    await addServiceFeedback(currentFeedback.value.recordId, {
      content: replyContent.value,
      feedbackType: 'response'
    })

    const feedback = feedbacks.value.find(f => f.id === currentFeedback.value?.id)
    if (feedback) {
      feedback.responded = true
      feedback.responseContent = replyContent.value
    }

    toast.success('回复成功')
    replyDialogVisible.value = false
    currentFeedback.value = null
    replyContent.value = ''
  } catch (error) {
    console.error('回复失败:', error)
    toast.error('回复失败，请稍后重试')
  }
}

const toggleImportant = (row: FeedbackItem) => {
  row.isImportant = !row.isImportant
  toast.success(row.isImportant ? '已标记为重要' : '已取消重要标记')
}

const handlePageChange = (newPage: number) => {
  page.value = newPage
}

const handleSizeChange = (newSize: number) => {
  pageSize.value = newSize
  page.value = 1
}

const resetFilters = () => {
  searchKeyword.value = ''
  filterType.value = 'all'
  page.value = 1
}

const formatDate = (date: string) => {
  return new Date(date).toLocaleString('zh-CN')
}

const renderStars = (rating: number) => {
  return Array.from({ length: 5 }, (_, i) => i < rating)
}

onMounted(() => {
  fetchFeedbacks()
})
</script>

<template>
  <div class="service-feedback p-6">
    <!-- Stats -->
    <Card class="mb-5">
      <CardContent class="pt-6">
        <div class="grid grid-cols-6 gap-4">
          <div class="text-center p-3 bg-gray-50 rounded-lg">
            <div class="flex items-center justify-center gap-1 text-gray-500 mb-1">
              <MessageSquare class="h-4 w-4" />
              <span class="text-sm">反馈总数</span>
            </div>
            <div class="text-2xl font-semibold text-gray-900">{{ stats.total }}</div>
          </div>
          <div class="text-center p-3 bg-green-50 rounded-lg">
            <div class="flex items-center justify-center gap-1 text-green-600 mb-1">
              <Star class="h-4 w-4" />
              <span class="text-sm">好评数</span>
            </div>
            <div class="text-2xl font-semibold text-green-600">{{ stats.positive }}</div>
          </div>
          <div class="text-center p-3 bg-yellow-50 rounded-lg">
            <div class="flex items-center justify-center gap-1 text-yellow-600 mb-1">
              <Star class="h-4 w-4" />
              <span class="text-sm">中评数</span>
            </div>
            <div class="text-2xl font-semibold text-yellow-600">{{ stats.neutral }}</div>
          </div>
          <div class="text-center p-3 bg-red-50 rounded-lg">
            <div class="flex items-center justify-center gap-1 text-red-600 mb-1">
              <Star class="h-4 w-4" />
              <span class="text-sm">差评数</span>
            </div>
            <div class="text-2xl font-semibold text-red-600">{{ stats.negative }}</div>
          </div>
          <div class="text-center p-3 bg-blue-50 rounded-lg">
            <div class="flex items-center justify-center gap-1 text-blue-600 mb-1">
              <Check class="h-4 w-4" />
              <span class="text-sm">好评率</span>
            </div>
            <div class="text-2xl font-semibold text-blue-600">{{ stats.positive > 0 ? ((stats.positive / stats.total) * 100).toFixed(1) : 0 }}%</div>
          </div>
          <div class="text-center p-3 bg-purple-50 rounded-lg">
            <div class="flex items-center justify-center gap-1 text-purple-600 mb-1">
              <Star class="h-4 w-4" />
              <span class="text-sm">平均分</span>
            </div>
            <div class="text-2xl font-semibold text-purple-600">{{ stats.avgRating }}</div>
          </div>
        </div>
      </CardContent>
    </Card>

    <!-- Feedback Table -->
    <Card>
      <CardContent class="pt-6">
        <div class="flex justify-between items-center mb-5">
          <h2 class="text-xl font-semibold text-gray-900">服务反馈管理</h2>
          <Button variant="outline" @click="fetchFeedbacks">
            <RefreshCw class="h-4 w-4 mr-1" />
            刷新
          </Button>
        </div>

        <!-- Filter tabs -->
        <div class="flex gap-2 mb-4 border-b">
          <button
            v-for="tab in typeOptions"
            :key="tab.value"
            :class="['px-3 py-2 text-sm font-medium border-b-2 transition', filterType === tab.value ? 'border-blue-500 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700']"
            @click="filterType = tab.value"
          >
            {{ tab.label }}
          </button>
        </div>

        <!-- Search bar -->
        <div class="flex gap-3 items-end mb-4">
          <div class="space-y-2">
            <label class="text-sm font-medium text-gray-700">搜索</label>
            <div class="relative">
              <Search class="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                v-model="searchKeyword"
                placeholder="搜索用户/服务/反馈内容"
                class="pl-9 w-[250px]"
                @keyup.enter="page = 1"
              />
            </div>
          </div>
          <Button variant="outline" @click="resetFilters">重置</Button>
        </div>

        <!-- Loading -->
        <div v-if="loading" class="flex justify-center py-8">
          <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>

        <!-- Empty -->
        <div v-else-if="feedbacks.length === 0" class="text-center py-8">
          <div class="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
            <MessageSquare class="w-8 h-8 text-gray-400" />
          </div>
          <p class="text-gray-500">暂无服务反馈数据</p>
        </div>

        <!-- Table -->
        <div v-else class="overflow-x-auto">
          <table class="min-w-full">
            <thead>
              <tr class="border-b border-gray-200">
                <th class="py-3 px-4 text-center text-sm font-medium text-gray-600 w-[60px]">重要</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600 w-[120px]">用户名称</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">服务名称</th>
                <th class="py-3 px-4 text-center text-sm font-medium text-gray-600 w-[120px]">评分</th>
                <th class="py-3 px-4 text-center text-sm font-medium text-gray-600 w-[80px]">类型</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">反馈内容</th>
                <th class="py-3 px-4 text-center text-sm font-medium text-gray-600 w-[100px]">回复状态</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600 w-[160px]">反馈时间</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600 w-[120px]">操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in paginatedFeedbacks" :key="row.id" class="border-b border-gray-100 hover:bg-gray-50 transition">
                <td class="py-3 px-4 text-center">
                  <button @click="toggleImportant(row)">
                    <Star :class="['h-4 w-4', row.isImportant ? 'text-red-500 fill-red-500' : 'text-gray-300']" />
                  </button>
                </td>
                <td class="py-3 px-4 text-sm text-gray-700">{{ row.userName }}</td>
                <td class="py-3 px-4 text-sm text-gray-700 max-w-[150px] truncate">{{ row.serviceName }}</td>
                <td class="py-3 px-4">
                  <div class="flex justify-center gap-0.5">
                    <span v-for="(filled, i) in renderStars(row.rating)" :key="i">
                      <Star :class="['h-4 w-4', filled ? 'text-amber-400 fill-amber-400' : 'text-gray-200']" />
                    </span>
                  </div>
                </td>
                <td class="py-3 px-4 text-center">
                  <Badge :class="getTypeTag(row.type).class">
                    {{ getTypeTag(row.type).text }}
                  </Badge>
                </td>
                <td class="py-3 px-4 text-sm text-gray-700 max-w-[300px] truncate">{{ row.content }}</td>
                <td class="py-3 px-4 text-center">
                  <Badge v-if="row.responded" class="bg-green-100 text-green-800">已回复</Badge>
                  <Badge v-else class="bg-gray-100 text-gray-800">待回复</Badge>
                </td>
                <td class="py-3 px-4 text-sm text-gray-700">{{ formatDate(row.createdAt) }}</td>
                <td class="py-3 px-4">
                  <Button variant="link" size="sm" class="h-auto p-0 text-primary" @click="handleReply(row)">
                    {{ row.responded ? '追加回复' : '回复' }}
                  </Button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Pagination -->
        <div v-if="totalCount > 0" class="flex items-center justify-between mt-4 pt-4 border-t">
          <div class="flex items-center gap-2 text-sm text-gray-600">
            <span>共 {{ totalCount }} 条</span>
            <span>每页</span>
            <Select :model-value="pageSize.toString()" @update:model-value="(v) => handleSizeChange(Number(v))">
              <SelectTrigger class="w-[70px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="10">10</SelectItem>
                <SelectItem value="20">20</SelectItem>
                <SelectItem value="50">50</SelectItem>
              </SelectContent>
            </Select>
            <span>条</span>
          </div>
          <div class="flex items-center gap-1">
            <Button variant="outline" size="icon" class="h-8 w-8" :disabled="page === 1" @click="handlePageChange(1)">
              <ChevronsLeft class="h-4 w-4" />
            </Button>
            <Button variant="outline" size="icon" class="h-8 w-8" :disabled="page === 1" @click="handlePageChange(page - 1)">
              <ChevronLeft class="h-4 w-4" />
            </Button>
            <span class="px-3 text-sm">{{ page }} / {{ totalPages }}</span>
            <Button variant="outline" size="icon" class="h-8 w-8" :disabled="page === totalPages" @click="handlePageChange(page + 1)">
              <ChevronRight class="h-4 w-4" />
            </Button>
            <Button variant="outline" size="icon" class="h-8 w-8" :disabled="page === totalPages" @click="handlePageChange(totalPages)">
              <ChevronsRight class="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>

    <!-- Reply Dialog -->
    <Dialog v-model:open="replyDialogVisible">
      <DialogContent class="max-w-xl">
        <DialogHeader>
          <DialogTitle>{{ currentFeedback?.responded ? '追加回复' : '回复反馈' }}</DialogTitle>
        </DialogHeader>

        <div v-if="currentFeedback" class="space-y-4 py-4">
          <div class="bg-gray-50 p-4 rounded-lg space-y-2 text-sm text-gray-600">
            <p><strong>用户:</strong> {{ currentFeedback.userName }}</p>
            <p><strong>服务:</strong> {{ currentFeedback.serviceName }}</p>
            <p><strong>评分:</strong></p>
            <div class="flex gap-0.5">
              <span v-for="(filled, i) in renderStars(currentFeedback.rating)" :key="i">
                <Star :class="['h-4 w-4', filled ? 'text-amber-400 fill-amber-400' : 'text-gray-200']" />
              </span>
            </div>
            <p><strong>反馈内容:</strong></p>
            <p class="bg-white p-3 rounded border-l-4 border-blue-500">{{ currentFeedback.content }}</p>
            <div v-if="currentFeedback.responseContent" class="mt-4 pt-4 border-t">
              <p><strong>已回复:</strong></p>
              <p class="bg-white p-3 rounded border-l-4 border-green-500">{{ currentFeedback.responseContent }}</p>
            </div>
          </div>

          <div class="space-y-2">
            <label class="text-sm font-medium text-gray-700">回复内容 <span class="text-red-500">*</span></label>
            <textarea
              v-model="replyContent"
              rows="4"
              placeholder="请输入回复内容"
              class="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            ></textarea>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" @click="replyDialogVisible = false">取消</Button>
          <Button class="bg-primary" @click="submitReply">提交回复</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>

﻿<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { toast } from 'sonner'
import { Search, RefreshCw, Eye, MessageSquare, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-vue-next'
import {
  getReviews,
  replyReview
} from '@/api/admin/crm'
import type { Review, ReviewListParams } from '@/api/admin/crm'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'

const loading = ref(false)
const reviewList = ref<Review[]>([])

const searchForm = reactive({
  keyword: '',
  rating: '',
  status: ''
})

const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 0
})

const replyDialogVisible = ref(false)
const currentReview = ref<Review | null>(null)
const replyContent = ref('')

const ratingOptions = [
  { label: '5星', value: '5' },
  { label: '4星', value: '4' },
  { label: '3星', value: '3' },
  { label: '2星', value: '2' },
  { label: '1星', value: '1' }
]

const statusOptions = [
  { label: '待回复', value: 'pending' },
  { label: '已回复', value: 'replied' }
]

const handleSearch = async () => {
  pagination.value.current = 1
  await loadReviews()
}

const handleReset = () => {
  searchForm.keyword = ''
  searchForm.rating = ''
  searchForm.status = ''
  handleSearch()
}

const handlePageChange = (page: number) => {
  pagination.value.current = page
  loadReviews()
}

const handlePageSizeChange = (size: number) => {
  pagination.value.pageSize = size
  pagination.value.current = 1
  loadReviews()
}

const loadReviews = async () => {
  loading.value = true
  try {
    const params: ReviewListParams = {
      page: pagination.value.current,
      pageSize: pagination.value.pageSize,
      keyword: searchForm.keyword || undefined,
      rating: searchForm.rating ? Number(searchForm.rating) : undefined,
      status: searchForm.status || undefined
    }
    
    const response = await getReviews(params)
    reviewList.value = response.data
    pagination.value.total = response.total
  } catch (error) {
    toast.error('加载评价列表失败')
    console.error('Error loading reviews:', error)
  } finally {
    loading.value = false
  }
}

const handleOpenReply = (review: Review) => {
  currentReview.value = review
  replyContent.value = review.reply || ''
  replyDialogVisible.value = true
}

const handleReply = async () => {
  if (!currentReview.value) return
  if (!replyContent.value.trim()) {
    toast.warning('请输入回复内容')
    return
  }
  
  try {
    await replyReview(currentReview.value.id, replyContent.value)
    toast.success('回复成功')
    replyDialogVisible.value = false
    await loadReviews()
  } catch (error) {
    toast.error('回复失败')
    console.error('Error replying review:', error)
  }
}

const getRatingStars = (rating: number) => {
  return '★'.repeat(rating) + '☆'.repeat(5 - rating)
}

const getStatusBadge = (status: string) => {
  const map: Record<string, { variant: 'default' | 'secondary' | 'destructive' | 'outline'; label: string }> = {
    pending: { variant: 'destructive', label: '待回复' },
    replied: { variant: 'default', label: '已回复' }
  }
  return map[status] || { variant: 'secondary', label: status }
}

const totalPages = () => Math.ceil(pagination.value.total / pagination.value.pageSize)

onMounted(() => {
  loadReviews()
})
</script>

<template>
  <div class="review-management space-y-6">
    <nav class="flex items-center space-x-2 text-sm text-muted-foreground">
      <router-link to="/admin/dashboard" class="hover:text-foreground">首页</router-link>
      <span>/</span>
      <span>CRM 管理</span>
      <span>/</span>
      <span class="text-foreground">评价管理</span>
    </nav>

    <Card>
      <CardHeader>
        <CardTitle class="text-lg">搜索筛选</CardTitle>
      </CardHeader>
      <CardContent>
        <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div class="space-y-2">
            <Label>关键词</Label>
            <div class="relative">
              <Search class="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                v-model="searchForm.keyword"
                placeholder="用户名/商家名"
                class="pl-9"
                @keyup.enter="handleSearch"
              />
            </div>
          </div>
          
          <div class="space-y-2">
            <Label>评分</Label>
            <Select v-model="searchForm.rating">
              <SelectTrigger>
                <SelectValue placeholder="全部" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem v-for="opt in ratingOptions" :key="opt.value" :value="opt.value">
                  {{ opt.label }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div class="space-y-2">
            <Label>状态</Label>
            <Select v-model="searchForm.status">
              <SelectTrigger>
                <SelectValue placeholder="全部" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem v-for="opt in statusOptions" :key="opt.value" :value="opt.value">
                  {{ opt.label }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div class="flex items-end gap-2">
            <Button @click="handleSearch">
              <Search class="h-4 w-4 mr-2" /> 搜索
            </Button>
            <Button variant="outline" @click="handleReset">
              <RefreshCw class="h-4 w-4 mr-2" /> 重置
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>

    <Card>
      <CardContent class="pt-6">
        <div class="border rounded-lg overflow-hidden">
          <table class="w-full">
            <thead class="bg-muted/50">
              <tr>
                <th class="px-4 py-3 text-left text-sm font-medium">ID</th>
                <th class="px-4 py-3 text-left text-sm font-medium">用户</th>
                <th class="px-4 py-3 text-left text-sm font-medium">商家</th>
                <th class="px-4 py-3 text-left text-sm font-medium">评分</th>
                <th class="px-4 py-3 text-left text-sm font-medium">内容</th>
                <th class="px-4 py-3 text-left text-sm font-medium">状态</th>
                <th class="px-4 py-3 text-left text-sm font-medium">时间</th>
                <th class="px-4 py-3 text-left text-sm font-medium">操作</th>
              </tr>
            </thead>
            <tbody class="divide-y">
              <tr v-if="loading">
                <td colspan="8" class="px-4 py-8 text-center text-muted-foreground">
                  加载中...
                </td>
              </tr>
              <tr v-else-if="reviewList.length === 0">
                <td colspan="8" class="px-4 py-8 text-center text-muted-foreground">
                  暂无数据
                </td>
              </tr>
              <tr v-for="review in reviewList" :key="review.id" class="hover:bg-muted/50">
                <td class="px-4 py-3 text-sm">{{ review.id }}</td>
                <td class="px-4 py-3 text-sm">{{ review.username }}</td>
                <td class="px-4 py-3 text-sm">{{ review.merchantName }}</td>
                <td class="px-4 py-3 text-sm text-yellow-500">{{ getRatingStars(review.rating) }}</td>
                <td class="px-4 py-3 text-sm max-w-[200px] truncate">{{ review.content }}</td>
                <td class="px-4 py-3">
                  <Badge :variant="getStatusBadge(review.status).variant">
                    {{ getStatusBadge(review.status).label }}
                  </Badge>
                </td>
                <td class="px-4 py-3 text-sm">{{ review.createTime }}</td>
                <td class="px-4 py-3">
                  <div class="flex items-center gap-2">
                    <Button size="sm" variant="outline" @click="handleOpenReply(review)">
                      <MessageSquare class="h-4 w-4 mr-1" /> 回复
                    </Button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="flex items-center justify-between mt-4">
          <div class="text-sm text-muted-foreground">
            共 {{ pagination.total }} 条记录
          </div>
          <div class="flex items-center gap-2">
            <Select v-model="pagination.pageSize" @update:model-value="handlePageSizeChange">
              <SelectTrigger class="w-20">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem :value="10">10</SelectItem>
                <SelectItem :value="20">20</SelectItem>
                <SelectItem :value="50">50</SelectItem>
                <SelectItem :value="100">100</SelectItem>
              </SelectContent>
            </Select>
            <div class="flex items-center gap-1">
              <Button
                variant="outline"
                size="icon"
                :disabled="pagination.current === 1"
                @click="handlePageChange(1)"
              >
                <ChevronsLeft class="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                :disabled="pagination.current === 1"
                @click="handlePageChange(pagination.current - 1)"
              >
                <ChevronLeft class="h-4 w-4" />
              </Button>
              <span class="px-4 text-sm">
                {{ pagination.current }} / {{ totalPages() }}
              </span>
              <Button
                variant="outline"
                size="icon"
                :disabled="pagination.current >= totalPages()"
                @click="handlePageChange(pagination.current + 1)"
              >
                <ChevronRight class="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                :disabled="pagination.current >= totalPages()"
                @click="handlePageChange(totalPages())"
              >
                <ChevronsRight class="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>

    <Dialog v-model:open="replyDialogVisible">
      <DialogContent class="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>回复评价</DialogTitle>
        </DialogHeader>
        <div v-if="currentReview" class="space-y-4">
          <div class="p-3 bg-muted/50 rounded-md">
            <div class="flex items-center gap-2 mb-2">
              <span class="font-medium">{{ currentReview.username }}</span>
              <span class="text-yellow-500 text-sm">{{ getRatingStars(currentReview.rating) }}</span>
            </div>
            <p class="text-sm">{{ currentReview.content }}</p>
          </div>
          <div class="space-y-2">
            <Label>回复内容</Label>
            <textarea
              v-model="replyContent"
              class="w-full min-h-[100px] p-2 border rounded-md"
              placeholder="请输入回复内容"
            ></textarea>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="replyDialogVisible = false">取消</Button>
          <Button @click="handleReply">确定</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>

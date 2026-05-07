﻿<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { Star, MessageSquare, User, FileText, Trash2, Search, RefreshCw, Reply } from 'lucide-vue-next'
import {
  getMerchantReviews,
  replyReview,
  deleteReview,
  type Review,
  type ReviewQuery,
  type ReviewListResponse
} from '@/api/merchant'
import request from '@/api/request'
import { usePagination } from '@/composables/usePagination'
import { toast } from 'sonner'
import { Card, CardHeader, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import dayjs from 'dayjs'

const reviews = ref<Review[]>([])
const loading = ref(false)
const dialogVisible = ref(false)
const currentReview = ref<Review | null>(null)
const replyContent = ref('')
const submitting = ref(false)

const { page, pageSize, total, setTotal, setPage, setPageSize } = usePagination(1, 10)

const queryParams = ref<ReviewQuery>({
  page: 1,
  pageSize: 10,
  rating: undefined,
  startDate: '',
  endDate: '',
  keyword: ''
})

const ratingDistribution = ref({
  five: 0,
  four: 0,
  three: 0,
  two: 0,
  one: 0
})

const averageRating = computed(() => {
  if (reviews.value.length === 0) return 0
  const sum = reviews.value.reduce((acc, r) => acc + r.rating, 0)
  return Number((sum / reviews.value.length).toFixed(1))
})

const totalReviews = computed(() => total.value)

const positiveRate = computed(() => {
  if (total.value === 0) return 0
  const positive = ratingDistribution.value.five + ratingDistribution.value.four
  return Number(((positive / total.value) * 100).toFixed(1))
})

const fetchReviews = async () => {
  loading.value = true
  try {
    const res = await getMerchantReviews(queryParams.value)
    const data = res
    reviews.value = (data.content || []).map(item => ({
      id: item.id,
      userId: item.userId,
      userName: `用户${item.userId}`,
      userAvatar: '',
      serviceId: item.serviceId,
      serviceName: `服务${item.serviceId}`,
      orderId: item.appointmentId,
      rating: item.rating,
      content: item.comment,
      reviewTime: item.createdAt,
      replyStatus: item.status,
      replyContent: item.replyContent,
      replyTime: item.replyTime
    }))
    setTotal(data.totalElements || 0)

    const statsRes = await request.get('/api/merchant/reviews/statistics')
    const statsData = statsRes
    ratingDistribution.value = {
      five: statsData.fiveStarCount || 0,
      four: statsData.fourStarCount || 0,
      three: statsData.threeStarCount || 0,
      two: statsData.twoStarCount || 0,
      one: statsData.oneStarCount || 0
    }
  } catch (error) {
    console.error('获取评价列表失败:', error)
    toast.error('获取评价列表失败，请稍后重试')
    reviews.value = []
    ratingDistribution.value = {
      five: 0,
      four: 0,
      three: 0,
      two: 0,
      one: 0
    }
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  queryParams.value.page = 1
  setPage(1)
  fetchReviews()
}

const handleReset = () => {
  queryParams.value = {
    page: 1,
    pageSize: 10,
    rating: undefined,
    startDate: '',
    endDate: '',
    keyword: ''
  }
  setPage(1)
  fetchReviews()
}

const handlePageChange = (newPage: number) => {
  queryParams.value.page = newPage
  setPage(newPage)
  fetchReviews()
}

const handleSizeChange = (newSize: number) => {
  queryParams.value.pageSize = newSize
  setPageSize(newSize)
  queryParams.value.page = 1
  setPage(1)
  fetchReviews()
}

const openReplyDialog = (review: Review) => {
  currentReview.value = review
  replyContent.value = ''
  dialogVisible.value = true
}

const handleReply = async () => {
  if (!currentReview.value || !replyContent.value.trim()) {
    toast.warning('请输入回复内容')
    return
  }
  submitting.value = true
  try {
    await replyReview(currentReview.value.id, replyContent.value)
    toast.success('回复成功')
    dialogVisible.value = false
    fetchReviews()
  } catch (error) {
    console.error('回复失败:', error)
    toast.error('回复失败，请稍后重试')
  } finally {
    submitting.value = false
  }
}

const handleDelete = async (id: number) => {
  if (!confirm('确定要删除这条评价吗？')) return
  try {
    await deleteReview(id)
    toast.success('删除成功')
    fetchReviews()
  } catch (error) {
    console.error('删除失败:', error)
    toast.error('删除失败，请稍后重试')
  }
}

const formatDate = (date: string) => {
  return dayjs(date).format('YYYY-MM-DD HH:mm')
}

const getRatingLabel = (rating: number) => {
  return `${rating}星`
}

const getRatingVariant = (rating: number) => {
  if (rating >= 4) return 'success' as const
  if (rating >= 3) return 'warning' as const
  return 'destructive' as const
}

onMounted(() => {
  fetchReviews()
})
</script>

<template>
  <div class="space-y-6">
    <!-- Statistics Cards -->
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      <!-- Average Rating -->
      <Card class="hover:shadow-lg transition-all">
        <CardContent class="p-6">
          <div class="flex items-center gap-3">
            <div class="p-2 rounded-lg bg-amber-100 dark:bg-amber-900/30">
              <Star class="w-6 h-6 text-amber-600" />
            </div>
            <div>
              <p class="text-sm text-muted-foreground">平均评分</p>
              <p class="text-2xl font-bold">{{ averageRating }}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <!-- Total Reviews -->
      <Card class="hover:shadow-lg transition-all">
        <CardContent class="p-6">
          <div class="flex items-center gap-3">
            <div class="p-2 rounded-lg bg-blue-100 dark:bg-blue-900/30">
              <MessageSquare class="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <p class="text-sm text-muted-foreground">总评价数</p>
              <p class="text-2xl font-bold">{{ totalReviews }}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <!-- Positive Rate -->
      <Card class="hover:shadow-lg transition-all">
        <CardContent class="p-6">
          <div class="flex items-center gap-3">
            <div class="p-2 rounded-lg bg-green-100 dark:bg-green-900/30">
              <Star class="w-6 h-6 text-green-600" />
            </div>
            <div>
              <p class="text-sm text-muted-foreground">好评率</p>
              <p class="text-2xl font-bold">{{ positiveRate }}%</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <!-- Rating Distribution -->
      <Card class="hover:shadow-lg transition-all">
        <CardHeader class="p-4 pb-2">
          <h3 class="text-sm font-medium text-muted-foreground">评分分布</h3>
        </CardHeader>
        <CardContent class="p-4 pt-0 space-y-2">
          <div v-for="star in [5, 4, 3, 2, 1]" :key="star" class="flex items-center gap-2">
            <span class="text-xs text-amber-600 flex items-center gap-1">
              <Star class="w-3 h-3" /> {{ star }}星
            </span>
            <div class="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
              <div 
                class="h-full bg-amber-500 rounded-full transition-all"
                :style="{ width: `${total > 0 ? (ratingDistribution[`${['five', 'four', 'three', 'two', 'one'][5 - star]}` as keyof typeof ratingDistribution] / total) * 100 : 0}%` }"
              />
            </div>
            <span class="text-xs text-muted-foreground w-8 text-right">
              {{ ratingDistribution[`${['five', 'four', 'three', 'two', 'one'][5 - star]}` as keyof typeof ratingDistribution] }}
            </span>
          </div>
        </CardContent>
      </Card>
    </div>

    <!-- Reviews Table Card -->
    <Card>
      <CardHeader class="p-6">
        <div class="flex items-center justify-between">
          <h2 class="text-lg font-semibold">评价列表</h2>
          <Button variant="outline" @click="fetchReviews">
            <RefreshCw class="w-4 h-4 mr-2" />
            刷新
          </Button>
        </div>
      </CardHeader>
      <CardContent class="p-6 pt-0 space-y-4">
        <!-- Search Form -->
        <div class="flex flex-wrap gap-3 p-4 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
          <Input
            v-model="queryParams.keyword"
            placeholder="搜索评价内容"
            class="flex-1 min-w-[200px]"
            @keyup.enter="handleSearch"
          >
            <template #prefix>
              <Search class="w-4 h-4" />
            </template>
          </Input>
          
          <Select v-model="queryParams.rating">
            <SelectTrigger class="w-[150px]">
              <SelectValue placeholder="选择评分" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem v-for="star in [5, 4, 3, 2, 1]" :key="star" :value="star">
                {{ getRatingLabel(star) }}
              </SelectItem>
            </SelectContent>
          </Select>

          <Input
            type="date"
            v-model="queryParams.startDate"
            class="w-[150px]"
            placeholder="开始日期"
          />
          <Input
            type="date"
            v-model="queryParams.endDate"
            class="w-[150px]"
            placeholder="结束日期"
          />

          <div class="flex gap-2">
            <Button @click="handleSearch">
              <Search class="w-4 h-4 mr-2" />
              搜索
            </Button>
            <Button variant="outline" @click="handleReset">
              重置
            </Button>
          </div>
        </div>

        <!-- Table -->
        <div class="overflow-x-auto">
          <table class="w-full">
            <thead>
              <tr class="border-b bg-gray-50 dark:bg-gray-800/50">
                <th class="text-left p-3 text-sm font-medium">评价ID</th>
                <th class="text-left p-3 text-sm font-medium">用户信息</th>
                <th class="text-left p-3 text-sm font-medium">服务名称</th>
                <th class="text-left p-3 text-sm font-medium">订单编号</th>
                <th class="text-left p-3 text-sm font-medium">评分</th>
                <th class="text-left p-3 text-sm font-medium">评价内容</th>
                <th class="text-left p-3 text-sm font-medium">评价时间</th>
                <th class="text-left p-3 text-sm font-medium">回复状态</th>
                <th class="text-left p-3 text-sm font-medium">操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in reviews" :key="row.id" class="border-b hover:bg-gray-50 dark:hover:bg-gray-800/50">
                <td class="p-3 text-sm">{{ row.id }}</td>
                <td class="p-3">
                  <div class="flex items-center gap-2">
                    <Avatar class="w-8 h-8">
                      <AvatarFallback>
                        <User class="w-4 h-4" />
                      </AvatarFallback>
                    </Avatar>
                    <span class="text-sm">{{ row.userName }}</span>
                  </div>
                </td>
                <td class="p-3 text-sm">{{ row.serviceName }}</td>
                <td class="p-3 text-sm">
                  <div class="flex items-center gap-1">
                    <FileText class="w-3 h-3" />
                    <span>#{{ row.orderId }}</span>
                  </div>
                </td>
                <td class="p-3">
                  <Badge :variant="getRatingVariant(row.rating)">
                    {{ row.rating }}星
                  </Badge>
                </td>
                <td class="p-3 text-sm max-w-[200px] truncate">{{ row.content }}</td>
                <td class="p-3 text-sm text-muted-foreground">{{ formatDate(row.reviewTime) }}</td>
                <td class="p-3">
                  <Badge :variant="row.replyStatus === 'replied' ? 'success' : 'secondary'">
                    {{ row.replyStatus === 'replied' ? '已回复' : '待回复' }}
                  </Badge>
                </td>
                <td class="p-3">
                  <div class="flex gap-2">
                    <Button variant="ghost" size="sm" @click="openReplyDialog(row)">
                      <Reply class="w-4 h-4 mr-1" />
                      {{ row.replyStatus === 'replied' ? '查看' : '回复' }}
                    </Button>
                    <Button variant="ghost" size="sm" @click="handleDelete(row.id)">
                      <Trash2 class="w-4 h-4 mr-1 text-destructive" />
                    </Button>
                  </div>
                </td>
              </tr>
              <tr v-if="reviews.length === 0 && !loading">
                <td colspan="9" class="p-8 text-center text-muted-foreground">
                  <MessageSquare class="w-8 h-8 mx-auto mb-2" />
                  暂无评价数据
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Pagination -->
        <div v-if="total > 0" class="flex items-center justify-between">
          <p class="text-sm text-muted-foreground">共 {{ total }} 条</p>
          <div class="flex items-center gap-2">
            <Select :model-value="pageSize.toString()" @update:model-value="handleSizeChange(Number($event))">
              <SelectTrigger class="w-[100px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="10">10/页</SelectItem>
                <SelectItem value="20">20/页</SelectItem>
                <SelectItem value="50">50/页</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" size="sm" :disabled="page <= 1" @click="handlePageChange(page - 1)">
              上一页
            </Button>
            <span class="text-sm">{{ page }} / {{ Math.ceil(total / pageSize) }}</span>
            <Button variant="outline" size="sm" :disabled="page >= Math.ceil(total / pageSize)" @click="handlePageChange(page + 1)">
              下一页
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>

    <!-- Reply Dialog -->
    <Dialog v-model:open="dialogVisible">
      <DialogContent class="max-w-2xl">
        <DialogHeader>
          <DialogTitle>回复评价</DialogTitle>
        </DialogHeader>
        <div v-if="currentReview" class="space-y-4">
          <!-- Original Review -->
          <div class="p-4 bg-gray-50 dark:bg-gray-800/50 rounded-lg space-y-3">
            <h4 class="text-sm font-medium">原始评价</h4>
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-2">
                <Avatar class="w-10 h-10">
                  <AvatarFallback>
                    <User class="w-5 h-5" />
                  </AvatarFallback>
                </Avatar>
                <span class="font-medium">{{ currentReview.userName }}</span>
              </div>
              <Badge :variant="getRatingVariant(currentReview.rating)">
                {{ currentReview.rating }}星
              </Badge>
            </div>
            <p class="text-sm text-muted-foreground">{{ formatDate(currentReview.reviewTime) }}</p>
            <p class="text-sm">{{ currentReview.content }}</p>
            <div class="flex gap-4 text-xs text-muted-foreground">
              <span>服务：{{ currentReview.serviceName }}</span>
              <span>订单号：#{{ currentReview.orderId }}</span>
            </div>
          </div>

          <!-- Existing Reply -->
          <div v-if="currentReview.replyStatus === 'replied' && currentReview.replyContent" class="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg border-l-4 border-green-500 space-y-2">
            <h4 class="text-sm font-medium">商家回复</h4>
            <p class="text-sm">{{ currentReview.replyContent }}</p>
            <p class="text-xs text-muted-foreground" v-if="currentReview.replyTime">{{ formatDate(currentReview.replyTime) }}</p>
          </div>

          <!-- Reply Form -->
          <div v-else class="space-y-2">
            <h4 class="text-sm font-medium">回复内容</h4>
            <textarea
              v-model="replyContent"
              class="w-full min-h-[120px] p-3 border rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-primary"
              placeholder="请输入回复内容..."
              maxlength="200"
            />
            <p class="text-xs text-muted-foreground text-right">{{ replyContent.length }}/200</p>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="dialogVisible = false">取消</Button>
          <Button 
            @click="handleReply" 
            :disabled="submitting" 
            v-if="currentReview?.replyStatus === 'pending'"
          >
            提交回复
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>

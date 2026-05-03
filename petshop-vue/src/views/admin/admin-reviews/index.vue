<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { toast } from 'sonner'
import { getAllReviews, deleteReview, type Review } from '@/api/admin'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Search,
  RefreshCw,
  Eye,
  Trash2,
  Loader2,
  Star,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Home,
  MessageSquare
} from 'lucide-vue-next'

const loading = ref(false)
const reviewList = ref<Review[]>([])
const searchQuery = ref('')

const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)

const detailDialogVisible = ref(false)
const currentReview = ref<Review | null>(null)
const confirmDialog = ref({
  visible: false,
  title: '',
  message: '',
  onConfirm: () => {}
})

const filteredList = computed(() => {
  if (!searchQuery.value) return reviewList.value
  const query = searchQuery.value.toLowerCase()
  return reviewList.value.filter(item =>
    item.serviceName.toLowerCase().includes(query) ||
    item.merchantName.toLowerCase().includes(query) ||
    item.userName.toLowerCase().includes(query)
  )
})

const paginatedList = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value
  return filteredList.value.slice(start, end)
})

const totalPages = computed(() => {
  return Math.ceil(filteredList.value.length / pageSize.value)
})

const stats = computed(() => {
  const totalReviews = reviewList.value.length
  const avgRating = totalReviews > 0
    ? (reviewList.value.reduce((sum, item) => sum + item.rating, 0) / totalReviews).toFixed(1)
    : '0.0'
  const goodRatingCount = reviewList.value.filter(item => item.rating >= 4).length
  const goodRatingRate = totalReviews > 0
    ? ((goodRatingCount / totalReviews) * 100).toFixed(1)
    : '0.0'
  return {
    totalReviews,
    avgRating,
    goodRatingRate
  }
})

const loadReviews = async () => {
  loading.value = true
  try {
    const data = await getAllReviews()
    reviewList.value = data.map((review: any) => ({
      id: review.id,
      serviceName: review.service?.name || '',
      merchantName: review.merchant?.name || '',
      userName: review.user?.username || '',
      rating: review.rating,
      comment: review.comment,
      createdAt: review.createdAt ? new Date(review.createdAt).toLocaleString('zh-CN') : '',
      orderNo: review.appointment?.id || ''
    }))
    total.value = filteredList.value.length
  } catch (error) {
    toast.error('加载评价列表失败')
    console.error('Error loading reviews:', error)
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  currentPage.value = 1
  total.value = filteredList.value.length
}

const handleReset = () => {
  searchQuery.value = ''
  handleSearch()
}

const handlePageChange = (page: number) => {
  currentPage.value = page
}

const handleSizeChange = (size: number) => {
  pageSize.value = size
  currentPage.value = 1
}

const handleView = (row: Review) => {
  currentReview.value = row
  detailDialogVisible.value = true
}

const showConfirm = (title: string, message: string, onConfirm: () => void) => {
  confirmDialog.value = {
    visible: true,
    title,
    message,
    onConfirm
  }
}

const handleConfirm = () => {
  confirmDialog.value.onConfirm()
  confirmDialog.value.visible = false
}

const handleDelete = (row: Review) => {
  showConfirm(
    '删除确认',
    `确定要删除该评价吗？删除后将无法恢复。`,
    async () => {
      try {
        await deleteReview(row.id)
        toast.success('删除成功')
        loadReviews()
      } catch (error) {
        toast.error('删除失败，请重试')
        console.error('Error deleting review:', error)
      }
    }
  )
}

const getRatingVariant = (rating: number) => {
  if (rating >= 4) return 'success'
  if (rating >= 3) return 'warning'
  return 'destructive'
}

const formatDate = (dateStr: string) => {
  if (!dateStr) return '-'
  return dateStr
}

const renderStars = (rating: number) => {
  return Array.from({ length: 5 }, (_, i) => i < rating)
}

onMounted(() => {
  loadReviews()
})
</script>

<template>
  <div class="reviews-container space-y-6">
    <nav class="flex items-center space-x-2 text-sm text-muted-foreground">
      <router-link to="/admin/dashboard" class="flex items-center hover:text-foreground transition-colors">
        <Home class="h-4 w-4" />
      </router-link>
      <span>/</span>
      <span class="flex items-center text-foreground font-medium">
        <MessageSquare class="h-4 w-4 mr-1" />
        评价管理
      </span>
    </nav>

    <Card>
      <CardContent class="pt-6">
        <div class="grid grid-cols-3 gap-6">
          <div class="text-center">
            <div class="text-3xl font-bold text-primary mb-2">{{ stats.totalReviews }}</div>
            <div class="text-sm text-muted-foreground">总评价数</div>
          </div>
          <div class="text-center">
            <div class="text-3xl font-bold text-primary mb-2">{{ stats.avgRating }}</div>
            <div class="text-sm text-muted-foreground">平均评分</div>
          </div>
          <div class="text-center">
            <div class="text-3xl font-bold text-primary mb-2">{{ stats.goodRatingRate }}%</div>
            <div class="text-sm text-muted-foreground">好评率</div>
          </div>
        </div>
      </CardContent>
    </Card>

    <Card>
      <CardHeader class="pb-4">
        <CardTitle class="text-lg">搜索筛选</CardTitle>
      </CardHeader>
      <CardContent>
        <div class="flex flex-wrap items-end gap-4">
          <div class="flex-1 min-w-[280px]">
            <label class="text-sm font-medium mb-2 block">关键词搜索</label>
            <div class="relative">
              <Search class="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                v-model="searchQuery"
                placeholder="服务名称/商家名称/用户名称"
                class="pl-10"
                @keyup.enter="handleSearch"
              />
            </div>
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

    <Card>
      <CardContent class="pt-6">
        <div class="rounded-md border">
          <div class="relative">
            <div v-if="loading" class="absolute inset-0 bg-background/50 flex items-center justify-center z-10">
              <div class="flex items-center gap-2">
                <Loader2 class="h-4 w-4 animate-spin" />
                <span class="text-sm text-muted-foreground">加载中...</span>
              </div>
            </div>
            <table class="w-full text-sm">
              <thead>
                <tr class="border-b bg-muted/50">
                  <th class="h-12 px-4 text-left align-middle font-medium w-[80px]">评价ID</th>
                  <th class="h-12 px-4 text-left align-middle font-medium min-w-[150px]">服务名称</th>
                  <th class="h-12 px-4 text-left align-middle font-medium min-w-[150px]">商家名称</th>
                  <th class="h-12 px-4 text-left align-middle font-medium min-w-[120px]">用户名称</th>
                  <th class="h-12 px-4 text-left align-middle font-medium w-[150px]">评分</th>
                  <th class="h-12 px-4 text-left align-middle font-medium min-w-[200px]">评价内容</th>
                  <th class="h-12 px-4 text-left align-middle font-medium w-[180px]">评价时间</th>
                  <th class="h-12 px-4 text-left align-middle font-medium w-[150px]">操作</th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="row in paginatedList"
                  :key="row.id"
                  class="border-b transition-colors hover:bg-muted/50"
                >
                  <td class="p-4">{{ row.id }}</td>
                  <td class="p-4 font-medium">{{ row.serviceName }}</td>
                  <td class="p-4">{{ row.merchantName }}</td>
                  <td class="p-4">{{ row.userName }}</td>
                  <td class="p-4">
                    <div class="flex items-center gap-1">
                      <Star
                        v-for="(filled, index) in renderStars(row.rating)"
                        :key="index"
                        class="h-4 w-4"
                        :class="filled ? 'text-yellow-500 fill-yellow-500' : 'text-gray-300'"
                      />
                    </div>
                  </td>
                  <td class="p-4 text-muted-foreground truncate max-w-[200px]" :title="row.comment">{{ row.comment || '-' }}</td>
                  <td class="p-4 text-muted-foreground">{{ row.createdAt }}</td>
                  <td class="p-4">
                    <div class="flex items-center gap-2">
                      <Button variant="outline" size="sm" @click="handleView(row)">
                        <Eye class="h-4 w-4 mr-1" />
                        查看
                      </Button>
                      <Button variant="destructive" size="sm" @click="handleDelete(row)">
                        <Trash2 class="h-4 w-4 mr-1" />
                        删除
                      </Button>
                    </div>
                  </td>
                </tr>
                <tr v-if="paginatedList.length === 0 && !loading">
                  <td colspan="8" class="p-8 text-center text-muted-foreground">
                    暂无数据
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div class="flex items-center justify-between mt-4">
          <div class="flex items-center gap-2 text-sm text-muted-foreground">
            <span>共 {{ filteredList.length }} 条</span>
            <span>每页</span>
            <select
              v-model="pageSize"
              class="h-8 w-16 rounded-md border border-input bg-background px-2 text-sm"
              @change="handleSizeChange(pageSize)"
            >
              <option :value="10">10</option>
              <option :value="20">20</option>
              <option :value="50">50</option>
              <option :value="100">100</option>
            </select>
            <span>条</span>
          </div>
          <div class="flex items-center gap-1">
            <Button
              variant="outline"
              size="icon"
              class="h-8 w-8"
              :disabled="currentPage === 1"
              @click="handlePageChange(1)"
            >
              <ChevronsLeft class="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              class="h-8 w-8"
              :disabled="currentPage === 1"
              @click="handlePageChange(currentPage - 1)"
            >
              <ChevronLeft class="h-4 w-4" />
            </Button>
            <div class="flex items-center gap-1 mx-2">
              <span class="text-sm">{{ currentPage }}</span>
              <span class="text-sm text-muted-foreground">/</span>
              <span class="text-sm text-muted-foreground">{{ totalPages }}</span>
            </div>
            <Button
              variant="outline"
              size="icon"
              class="h-8 w-8"
              :disabled="currentPage >= totalPages"
              @click="handlePageChange(currentPage + 1)"
            >
              <ChevronRight class="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              class="h-8 w-8"
              :disabled="currentPage >= totalPages"
              @click="handlePageChange(totalPages)"
            >
              <ChevronsRight class="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>

    <Dialog v-model:open="detailDialogVisible">
      <DialogContent class="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>评价详情</DialogTitle>
        </DialogHeader>
        <div v-if="currentReview" class="py-4">
          <dl class="grid grid-cols-2 gap-4">
            <div class="space-y-1">
              <dt class="text-sm text-muted-foreground">评价ID</dt>
              <dd class="font-medium">{{ currentReview.id }}</dd>
            </div>
            <div class="space-y-1">
              <dt class="text-sm text-muted-foreground">评分</dt>
              <dd>
                <div class="flex items-center gap-1">
                  <Star
                    v-for="(filled, index) in renderStars(currentReview.rating)"
                    :key="index"
                    class="h-4 w-4"
                    :class="filled ? 'text-yellow-500 fill-yellow-500' : 'text-gray-300'"
                  />
                </div>
              </dd>
            </div>
            <div class="col-span-2 space-y-1">
              <dt class="text-sm text-muted-foreground">服务名称</dt>
              <dd class="font-medium">{{ currentReview.serviceName }}</dd>
            </div>
            <div class="col-span-2 space-y-1">
              <dt class="text-sm text-muted-foreground">商家名称</dt>
              <dd class="font-medium">{{ currentReview.merchantName }}</dd>
            </div>
            <div class="col-span-2 space-y-1">
              <dt class="text-sm text-muted-foreground">用户名称</dt>
              <dd class="font-medium">{{ currentReview.userName }}</dd>
            </div>
            <div class="col-span-2 space-y-1">
              <dt class="text-sm text-muted-foreground">评价时间</dt>
              <dd class="font-medium">{{ formatDate(currentReview.createdAt) }}</dd>
            </div>
            <div class="col-span-2 space-y-1">
              <dt class="text-sm text-muted-foreground">订单编号</dt>
              <dd class="font-medium">{{ currentReview.orderNo || '-' }}</dd>
            </div>
            <div class="col-span-2 space-y-1">
              <dt class="text-sm text-muted-foreground">评价内容</dt>
              <dd class="bg-muted/50 p-3 rounded-lg whitespace-pre-wrap break-words">{{ currentReview.comment || '暂无评价内容' }}</dd>
            </div>
          </dl>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="detailDialogVisible = false">关闭</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <Dialog v-model:open="confirmDialog.visible">
      <DialogContent class="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{{ confirmDialog.title }}</DialogTitle>
          <DialogDescription>{{ confirmDialog.message }}</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" @click="confirmDialog.visible = false">
            取消
          </Button>
          <Button variant="destructive" @click="handleConfirm">
            确定删除
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, watch, computed } from 'vue'
import { toast } from 'sonner'
import { Star, MessageSquare, Trash2, Send, FileText, Clock, CheckCircle, AlertCircle } from 'lucide-vue-next'
import { 
  getMerchantReviews, 
  replyReview, 
  deleteReview,
  getReviewStatistics,
  type Review,
  type ReviewQuery,
  type ReviewListResponse,
  type ReviewStatistics
} from '@/api/merchant'
import { useAsync } from '@/composables/useAsync'
import { usePagination } from '@/composables/usePagination'
import { useSearch } from '@/composables/useSearch'
import Button from '@/components/ui/button/Button.vue'
import Card from '@/components/ui/card/Card.vue'
import CardHeader from '@/components/ui/card/CardHeader.vue'
import CardContent from '@/components/ui/card/CardContent.vue'
import CardTitle from '@/components/ui/card/CardTitle.vue'
import Badge from '@/components/ui/badge/Badge.vue'
import Input from '@/components/ui/input/Input.vue'
import Dialog from '@/components/ui/dialog/Dialog.vue'
import DialogContent from '@/components/ui/dialog/DialogContent.vue'
import DialogHeader from '@/components/ui/dialog/DialogHeader.vue'
import DialogTitle from '@/components/ui/dialog/DialogTitle.vue'
import DialogFooter from '@/components/ui/dialog/DialogFooter.vue'
import Avatar from '@/components/ui/avatar/Avatar.vue'
import Tabs from '@/components/ui/tabs/Tabs.vue'
import TabsList from '@/components/ui/tabs/TabsList.vue'
import TabsTrigger from '@/components/ui/tabs/TabsTrigger.vue'
import TabsContent from '@/components/ui/tabs/TabsContent.vue'

const { data: reviewsData, loading, error, execute: fetchReviews } = useAsync<ReviewListResponse>()
const { page, pageSize, total, setTotal, setPage, setPageSize } = usePagination(1, 10)
const { keyword, filters, debouncedKeyword, setKeyword, setFilter, clearFilters } = useSearch(300)

const reviews = ref<Review[]>([])
const ratingDistribution = ref({
  five: 0,
  four: 0,
  three: 0,
  two: 0,
  one: 0
})

const reviewStats = ref({
  totalReviews: 0,
  repliedCount: 0,
  pendingCount: 0,
  replyRate: 0,
  avgResponseTime: 0
})

const replyDialogVisible = ref(false)
const currentReview = ref<Review | null>(null)
const replyContent = ref('')

const replyTemplates = ref([
  { id: 1, name: '感谢好评', content: '感谢您的好评！我们会继续努力提供更优质的服务。' },
  { id: 2, name: '处理投诉', content: '非常抱歉给您带来不好的体验，我们会尽快处理您的问题，如有需要请联系我们的客服。' },
  { id: 3, name: '邀请再次光临', content: '感谢您的支持！期待您的再次光临，我们会为您提供更优质的服务。' },
  { id: 4, name: '问题解释', content: '感谢您的反馈，关于您提到的问题，我们已经进行了改进，欢迎您再次体验。' }
])

const reviewTags = computed(() => {
  if (!currentReview.value) return []
  const tags: string[] = []
  if (currentReview.value.rating >= 4) {
    tags.push('好评')
  }
  if (currentReview.value.rating <= 2) {
    tags.push('差评')
  }
  if (currentReview.value.content.includes('满意')) {
    tags.push('满意')
  }
  if (currentReview.value.content.includes('不好') || currentReview.value.content.includes('差')) {
    tags.push('不满意')
  }
  if (currentReview.value.content.includes('推荐')) {
    tags.push('推荐')
  }
  if (currentReview.value.content.length > 50) {
    tags.push('长评')
  }
  return tags
})

const dateRange = ref<[string, string] | null>(null)

const averageRating = computed(() => {
  const total = ratingDistribution.value.five + ratingDistribution.value.four + 
                ratingDistribution.value.three + ratingDistribution.value.two + 
                ratingDistribution.value.one
  if (total === 0) return 0
  const sum = ratingDistribution.value.five * 5 + ratingDistribution.value.four * 4 +
              ratingDistribution.value.three * 3 + ratingDistribution.value.two * 2 +
              ratingDistribution.value.one * 1
  return (sum / total).toFixed(1)
})

const useTemplate = (template: any) => {
  replyContent.value = template.content
}

const getReviewTags = (review: Review) => {
  const tags: string[] = []
  if (review.rating >= 4) {
    tags.push('好评')
  }
  if (review.rating <= 2) {
    tags.push('差评')
  }
  if (review.content.includes('满意')) {
    tags.push('满意')
  }
  if (review.content.includes('不好') || review.content.includes('差')) {
    tags.push('不满意')
  }
  if (review.content.includes('推荐')) {
    tags.push('推荐')
  }
  if (review.content.length > 50) {
    tags.push('长评')
  }
  return tags
}

const getTagVariant = (tag: string): 'default' | 'destructive' | 'success' | 'warning' | 'secondary' | 'outline' => {
  if (tag === '好评' || tag === '满意' || tag === '推荐') return 'success'
  if (tag === '差评' || tag === '不满意') return 'destructive'
  if (tag === '长评') return 'warning'
  return 'secondary'
}

const loadReviews = async () => {
  const query: ReviewQuery = {
    page: page.value,
    pageSize: pageSize.value,
    keyword: debouncedKeyword.value || undefined,
    rating: filters.value.rating || undefined,
    startDate: dateRange.value?.[0] || undefined,
    endDate: dateRange.value?.[1] || undefined
  }
  
  const result = await fetchReviews(() => getMerchantReviews(query))
  
  if (result) {
    reviews.value = result.list
    setTotal(result.total)
    ratingDistribution.value = result.ratingDistribution
    await loadReviewStats()
  }
}

const loadReviewStats = async () => {
  try {
    const stats = await getReviewStatistics()
    reviewStats.value.totalReviews = stats.totalCount
    reviewStats.value.repliedCount = stats.repliedCount
    reviewStats.value.pendingCount = stats.pendingCount
    reviewStats.value.replyRate = stats.replyRate
    reviewStats.value.avgResponseTime = stats.avgResponseTime
  } catch (error) {
    console.error('加载评价统计数据失败:', error)
  }
}

watch([page, pageSize, debouncedKeyword, filters, dateRange], () => {
  loadReviews()
}, { deep: true })

const handleRatingFilter = (rating: number) => {
  if (rating === 0) {
    setFilter('rating', undefined)
  } else {
    setFilter('rating', rating)
  }
  page.value = 1
}

const openReplyDialog = (review: Review) => {
  currentReview.value = review
  replyContent.value = review.replyContent || ''
  replyDialogVisible.value = true
}

const submitReply = async () => {
  if (!replyContent.value.trim()) {
    toast.warning('请输入回复内容')
    return
  }
  
  if (!currentReview.value) return
  
  try {
    await replyReview(currentReview.value.id, replyContent.value)
    toast.success('回复成功')
    replyDialogVisible.value = false
    loadReviews()
  } catch (err) {
    toast.error('回复失败，请重试')
  }
}

const handleDelete = async (review: Review) => {
  try {
    if (!confirm('确定要删除这条评价吗？删除后将无法恢复。')) return
    
    await deleteReview(review.id)
    toast.success('删除成功')
    loadReviews()
  } catch (err) {
    toast.error('删除失败，请重试')
  }
}

const formatDate = (dateStr: string) => {
  return new Date(dateStr).toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

const handleSizeChange = (size: number) => {
  setPageSize(size)
}

const handleCurrentChange = (newPage: number) => {
  setPage(newPage)
}

const handleDateRangeChange = (value: [string, string] | null) => {
  dateRange.value = value
  page.value = 1
}

const closeReplyDialog = () => {
  replyDialogVisible.value = false
  replyContent.value = ''
  currentReview.value = null
}

onMounted(() => {
  loadReviews()
})
</script>

<template>
  <div class="merchant-reviews p-6 space-y-6">
    <div>
      <h2 class="text-2xl font-semibold">服务评价列表</h2>
    </div>
    
    <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
      <Card>
        <CardHeader class="pb-3">
          <CardTitle class="text-sm font-medium text-muted-foreground">平均评分</CardTitle>
          <div class="flex items-center gap-2">
            <span class="text-3xl font-bold text-orange-500">{{ averageRating }}</span>
            <div class="flex">
              <Star v-for="i in 5" :key="i" class="h-4 w-4" :class="i <= Number(averageRating) ? 'fill-orange-500 text-orange-500' : 'text-gray-300'" />
            </div>
          </div>
        </CardHeader>
      </Card>
      
      <Card>
        <CardHeader class="pb-3">
          <CardTitle class="text-sm font-medium text-muted-foreground">总评价数</CardTitle>
          <div class="text-3xl font-bold">{{ total }}</div>
        </CardHeader>
      </Card>
      
      <Card>
        <CardHeader class="pb-3">
          <CardTitle class="text-sm font-medium text-muted-foreground">已回复</CardTitle>
          <div class="text-3xl font-bold text-green-600">{{ reviewStats.repliedCount }}</div>
        </CardHeader>
      </Card>
      
      <Card>
        <CardHeader class="pb-3">
          <CardTitle class="text-sm font-medium text-muted-foreground">待回复</CardTitle>
          <div class="text-3xl font-bold text-red-600">{{ reviewStats.pendingCount }}</div>
        </CardHeader>
      </Card>
      
      <Card>
        <CardHeader class="pb-3">
          <CardTitle class="text-sm font-medium text-muted-foreground">回复率</CardTitle>
          <div class="text-3xl font-bold text-blue-600">{{ reviewStats.replyRate }}%</div>
        </CardHeader>
      </Card>
      
      <Card>
        <CardHeader class="pb-3">
          <CardTitle class="text-sm font-medium text-muted-foreground">平均回复时间</CardTitle>
          <div class="text-3xl font-bold text-yellow-600">{{ reviewStats.avgResponseTime }}分钟</div>
        </CardHeader>
      </Card>
    </div>

    <Card>
      <CardHeader>
        <CardTitle class="flex items-center gap-2">
          <Star class="h-5 w-5" />
          评分分布
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div class="space-y-3">
          <div 
            v-for="star in [5, 4, 3, 2, 1]" 
            :key="star"
            class="flex items-center gap-3 cursor-pointer hover:bg-muted/50 p-2 rounded transition-colors"
            @click="handleRatingFilter(star)"
          >
            <span class="text-sm text-muted-foreground w-12">{{ star }}星</span>
            <div class="flex-1 h-3 bg-muted rounded-full overflow-hidden">
              <div 
                class="h-full bg-gradient-to-r from-orange-400 to-orange-500 rounded-full transition-all duration-300"
                :style="{ 
                  width: `${total > 0 ? (ratingDistribution[['one','two','three','four','five'][star-1] as keyof typeof ratingDistribution] / total * 100) : 0}%` 
                }"
              ></div>
            </div>
            <span class="text-sm text-muted-foreground w-10 text-right">{{ ratingDistribution[['one','two','three','four','five'][star-1] as keyof typeof ratingDistribution] }}</span>
          </div>
        </div>
      </CardContent>
    </Card>

    <Card>
      <CardContent class="p-4">
        <div class="flex flex-wrap gap-4 items-center">
          <div class="flex items-center gap-2">
            <span class="text-sm font-medium">评分筛选：</span>
            <div class="flex gap-1">
              <Button 
                variant="outline"
                size="sm"
                :class="!filters.rating ? 'bg-primary text-primary-foreground hover:bg-primary/90' : ''"
                @click="handleRatingFilter(0)"
              >
                全部
              </Button>
              <Button 
                v-for="rating in [5, 4, 3, 2, 1]"
                :key="rating"
                variant="outline"
                size="sm"
                :class="filters.rating === rating ? 'bg-primary text-primary-foreground hover:bg-primary/90' : ''"
                @click="handleRatingFilter(rating)"
              >
                {{ rating }}星
              </Button>
            </div>
          </div>
          
          <div class="flex items-center gap-2">
            <span class="text-sm font-medium">日期范围：</span>
            <input
              type="date"
              v-model="dateRange"
              class="flex h-9 rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              @change="handleDateRangeChange"
            />
          </div>
          
          <div class="flex items-center gap-2">
            <span class="text-sm font-medium">关键字搜索：</span>
            <Input
              v-model="keyword"
              placeholder="搜索评价内容、用户名"
              class="w-[250px]"
            />
          </div>
        </div>
      </CardContent>
    </Card>

    <div v-if="loading" class="flex items-center justify-center py-12">
      <svg class="h-8 w-8 animate-spin text-primary" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
        <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
        <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
      </svg>
      <span class="ml-3 text-muted-foreground">加载中...</span>
    </div>

    <div v-else-if="error" class="flex flex-col items-center justify-center py-12 border rounded-lg">
      <AlertCircle class="h-10 w-10 text-destructive mb-3" />
      <p class="text-muted-foreground mb-4">{{ error.message }}</p>
      <Button @click="loadReviews">重试</Button>
    </div>

    <Card v-else>
      <CardContent class="p-6">
        <div v-if="reviews.length === 0" class="flex flex-col items-center justify-center py-12">
          <FileText class="h-12 w-12 text-muted-foreground mb-3" />
          <p class="text-muted-foreground">暂无评价数据</p>
        </div>
        
        <div v-else class="space-y-4">
          <div 
            v-for="review in reviews" 
            :key="review.id" 
            class="border rounded-lg p-4 hover:shadow-md transition-shadow"
          >
            <div class="flex justify-between items-start mb-3">
              <div class="flex gap-3">
                <Avatar class="h-12 w-12">
                  {{ review.userName.charAt(0) }}
                </Avatar>
                <div>
                  <div class="font-semibold">{{ review.userName }}</div>
                  <div class="flex items-center gap-2 mt-1">
                    <div class="flex">
                      <Star v-for="i in 5" :key="i" class="h-4 w-4" :class="i <= review.rating ? 'fill-orange-500 text-orange-500' : 'text-gray-300'" />
                    </div>
                    <span class="text-sm text-muted-foreground">{{ review.serviceName }}</span>
                    <span class="text-xs text-muted-foreground">{{ formatDate(review.reviewTime) }}</span>
                  </div>
                </div>
              </div>
              <div class="flex gap-2">
                <Button 
                  variant="outline" 
                  size="sm"
                  @click="openReplyDialog(review)"
                >
                  <MessageSquare class="h-3 w-3 mr-1" />
                  回复
                </Button>
                <Button 
                  variant="destructive" 
                  size="sm"
                  @click="handleDelete(review)"
                >
                  <Trash2 class="h-3 w-3 mr-1" />
                  删除
                </Button>
              </div>
            </div>
            
            <div class="text-sm text-gray-700 mb-3">
              {{ review.content }}
            </div>
            
            <div v-if="getReviewTags(review).length > 0" class="flex flex-wrap gap-2 mb-3">
              <Badge
                v-for="tag in getReviewTags(review)"
                :key="tag"
                :variant="getTagVariant(tag)"
                class="text-xs"
              >
                {{ tag }}
              </Badge>
            </div>
            
            <div v-if="review.replyContent" class="bg-muted/50 p-3 rounded-lg border-l-4 border-primary">
              <div class="flex items-center gap-2 mb-2">
                <MessageSquare class="h-4 w-4 text-primary" />
                <span class="text-sm font-semibold text-primary">商家回复</span>
                <span class="text-xs text-muted-foreground ml-auto">{{ formatDate(review.replyTime!) }}</span>
              </div>
              <div class="text-sm text-gray-700">{{ review.replyContent }}</div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>

    <div v-if="total > 0" class="flex items-center justify-between">
      <div class="text-sm text-muted-foreground">
        共 {{ total }} 条，每页
        <select v-model.number="pageSize" @change="handleSizeChange(Number(pageSize))" class="border rounded px-2 py-1 text-sm mx-1">
          <option :value="10">10</option>
          <option :value="20">20</option>
          <option :value="50">50</option>
        </select>
        条
      </div>
      <div class="flex gap-1">
        <Button variant="outline" size="sm" :disabled="page <= 1" @click="handleCurrentChange(page - 1)">
          上一页
        </Button>
        <span class="flex items-center px-3 text-sm">第 {{ page }} 页</span>
        <Button variant="outline" size="sm" :disabled="page >= Math.ceil(total / pageSize)" @click="handleCurrentChange(page + 1)">
          下一页
        </Button>
      </div>
    </div>

    <Dialog v-model:open="replyDialogVisible" @update:open="closeReplyDialog">
      <DialogContent class="max-w-[600px]">
        <DialogHeader>
          <DialogTitle>回复评价</DialogTitle>
        </DialogHeader>
        <div class="space-y-4 py-4">
          <div v-if="currentReview" class="bg-muted/50 p-4 rounded-lg">
            <div class="font-semibold mb-2">{{ currentReview.userName }}</div>
            <div class="flex mb-2">
              <Star v-for="i in 5" :key="i" class="h-4 w-4" :class="i <= currentReview.rating ? 'fill-orange-500 text-orange-500' : 'text-gray-300'" />
            </div>
            <div class="text-sm text-gray-700">{{ currentReview.content }}</div>
            
            <div v-if="getReviewTags(currentReview).length > 0" class="flex flex-wrap gap-2 mt-3">
              <Badge
                v-for="tag in getReviewTags(currentReview)"
                :key="tag"
                :variant="getTagVariant(tag)"
                class="text-xs"
              >
                {{ tag }}
              </Badge>
            </div>
          </div>
          
          <div>
            <div class="flex items-center gap-2 mb-3 font-semibold">
              <FileText class="h-4 w-4" />
              快捷回复模板
            </div>
            <div class="flex flex-wrap gap-2">
              <Button
                v-for="template in replyTemplates"
                :key="template.id"
                variant="outline"
                size="sm"
                @click="useTemplate(template)"
              >
                {{ template.name }}
              </Button>
            </div>
          </div>
          
          <div>
            <textarea
              v-model="replyContent"
              rows="5"
              placeholder="请输入回复内容，也可选择上方快捷模板..."
              maxlength="500"
              class="flex min-h-[120px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            ></textarea>
            <div class="text-xs text-muted-foreground text-right mt-1">{{ replyContent.length }}/500</div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="closeReplyDialog">取消</Button>
          <Button @click="submitReply">
            <Send class="h-4 w-4 mr-1" />
            提交回复
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>



<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { toast } from 'sonner'
import { Search, Eye, Trash2, Star, AlertCircle } from 'lucide-vue-next'
import {
  getUserAppointments,
  addReview,
  getUserReviewsList,
  deleteReview,
  type Appointment,
  type UserReview
} from '@/api/user'
import { Card, CardHeader, CardContent, CardTitle } from '@/components/ui/card'
import Button from '@/components/ui/button/Button.vue'
import Input from '@/components/ui/input/Input.vue'
import Select from '@/components/ui/select/Select.vue'
import SelectTrigger from '@/components/ui/select/SelectTrigger.vue'
import SelectContent from '@/components/ui/select/SelectContent.vue'
import SelectItem from '@/components/ui/select/SelectItem.vue'
import SelectValue from '@/components/ui/select/SelectValue.vue'
import Dialog from '@/components/ui/dialog/Dialog.vue'
import DialogContent from '@/components/ui/dialog/DialogContent.vue'
import DialogHeader from '@/components/ui/dialog/DialogHeader.vue'
import DialogTitle from '@/components/ui/dialog/DialogTitle.vue'
import DialogFooter from '@/components/ui/dialog/DialogFooter.vue'

const router = useRouter()

const loading = ref(false)
const appointments = ref<Appointment[]>([])
const reviewList = ref<UserReview[]>([])
const reviewDialogVisible = ref(false)
const detailDialogVisible = ref(false)
const currentAppointment = ref<Appointment | null>(null)
const currentReview = ref<UserReview | null>(null)
const reviewForm = ref({
  rating: 5,
  comment: ''
})
const reviewLoading = ref(false)

const ratingFilter = ref<string>('')
const dateRange = ref<[string, string] | null>(null)
const searchKeyword = ref('')
const currentPage = ref(1)
const pageSize = ref(10)

const ratingOptions = [
  { label: '全部评分', value: '' },
  { label: '5星', value: '5' },
  { label: '4星', value: '4' },
  { label: '3星', value: '3' },
  { label: '2星', value: '2' },
  { label: '1星', value: '1' }
]

const activeTab = ref<'pending' | 'reviewed'>('pending')

const completedAppointments = computed(() => {
  const reviewedIds = new Set(reviewList.value.map(r => r.appointmentId))
  return appointments.value.filter(item => item.status === 'completed' && !reviewedIds.has(item.id))
})

const filteredReviews = computed(() => {
  let list = [...reviewList.value]

  if (ratingFilter.value !== '') {
    list = list.filter(item => item.rating === Number(ratingFilter.value))
  }

  if (searchKeyword.value) {
    const keyword = searchKeyword.value.toLowerCase()
    list = list.filter(item =>
      item.serviceName?.toLowerCase().includes(keyword) ||
      item.merchantName?.toLowerCase().includes(keyword) ||
      item.comment?.toLowerCase().includes(keyword)
    )
  }

  if (dateRange.value && dateRange.value.length === 2) {
    const startDate = new Date(dateRange.value[0])
    const endDate = new Date(dateRange.value[1])
    endDate.setHours(23, 59, 59, 999)
    list = list.filter(item => {
      const reviewDate = new Date(item.createdAt)
      return reviewDate >= startDate && reviewDate <= endDate
    })
  }

  return list
})

const statusTagType = (status: string) => {
  const map: Record<string, string> = {
    'pending': 'warning',
    'confirmed': 'primary',
    'completed': 'success',
    'cancelled': 'info'
  }
  return map[status] || 'info'
}

const statusText = (status: string) => {
  const map: Record<string, string> = {
    'pending': '待确认',
    'confirmed': '已确认',
    'completed': '已完成',
    'cancelled': '已取消'
  }
  return map[status] || status
}

const statusColor = (status: string) => {
  const map: Record<string, string> = {
    'pending': 'text-yellow-600 bg-yellow-50',
    'confirmed': 'text-blue-600 bg-blue-50',
    'completed': 'text-green-600 bg-green-50',
    'cancelled': 'text-gray-600 bg-gray-50'
  }
  return map[status] || 'text-gray-600 bg-gray-50'
}

const fetchAppointments = async () => {
  loading.value = true
  try {
    const res = await getUserAppointments()
    if (res && Array.isArray(res.data)) {
      appointments.value = res.data
    } else if (Array.isArray(res)) {
      appointments.value = res
    } else {
      appointments.value = []
    }
  } catch (error) {
    console.error('获取预约列表失败:', error)
    toast.error('获取预约列表失败，请稍后重试')
  } finally {
    loading.value = false
  }
}

const fetchReviews = async () => {
  try {
    const res = await getUserReviewsList()
    if (res && Array.isArray(res.data)) {
      reviewList.value = res.data
    } else if (Array.isArray(res)) {
      reviewList.value = res
    } else {
      reviewList.value = []
    }
  } catch (error) {
    console.error('获取评价列表失败:', error)
    toast.error('获取评价列表失败，请稍后重试')
  }
}

const handleSearch = () => {
  currentPage.value = 1
}

const handleReset = () => {
  ratingFilter.value = ''
  dateRange.value = null
  searchKeyword.value = ''
  currentPage.value = 1
}

const openReviewDialog = (row: Appointment) => {
  currentAppointment.value = row
  reviewForm.value = {
    rating: 5,
    comment: ''
  }
  reviewDialogVisible.value = true
}

const submitReview = async () => {
  if (!currentAppointment.value) return

  if (!reviewForm.value.comment.trim()) {
    toast.warning('请输入评价内容')
    return
  }

  reviewLoading.value = true
  try {
    const data = {
      appointmentId: currentAppointment.value.id,
      merchantId: currentAppointment.value.merchantId,
      serviceId: currentAppointment.value.serviceId,
      rating: reviewForm.value.rating,
      comment: reviewForm.value.comment
    }
    await addReview(data)
    toast.success('评价提交成功')
    reviewDialogVisible.value = false

    await fetchReviews()
  } catch (error) {
    console.error('评价提交失败:', error)
    toast.error('评价提交失败，请稍后重试')
  } finally {
    reviewLoading.value = false
  }
}

const handleViewDetail = (review: UserReview) => {
  currentReview.value = review
  detailDialogVisible.value = true
}

const handleDeleteReview = async (review: UserReview) => {
  if (!confirm('确定要删除该评价吗？')) return
  
  try {
    await deleteReview(review.id)
    toast.success('评价已删除')
    reviewList.value = reviewList.value.filter(item => item.id !== review.id)
  } catch (error) {
    console.error('删除评价失败:', error)
    toast.error('删除评价失败，请稍后重试')
  }
}

const handleViewMerchant = (merchantId: number) => {
  router.push(`/user/merchant/${merchantId}`)
  detailDialogVisible.value = false
}

const formatDate = (dateStr: string) => {
  if (!dateStr) return '-'
  const date = new Date(dateStr)
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

const renderStars = (rating: number) => {
  return Array(5).fill(0).map((_, i) => i < rating)
}

onMounted(() => {
  fetchAppointments()
  fetchReviews()
})
</script>

<template>
  <div class="user-reviews p-5">
    <Card>
      <CardHeader class="border-b">
        <div class="flex justify-between items-center">
          <CardTitle class="text-lg font-bold">我的评价</CardTitle>
        </div>
      </CardHeader>

      <CardContent class="pt-6">
        <div class="flex border-b border-gray-200 mb-5">
          <button
            class="px-6 py-3 text-sm font-medium transition-colors relative"
            :class="activeTab === 'pending' ? 'text-primary border-b-2 border-primary' : 'text-gray-500 hover:text-gray-700'"
            @click="activeTab = 'pending'"
          >
            待评价
          </button>
          <button
            class="px-6 py-3 text-sm font-medium transition-colors relative"
            :class="activeTab === 'reviewed' ? 'text-primary border-b-2 border-primary' : 'text-gray-500 hover:text-gray-700'"
            @click="activeTab = 'reviewed'"
          >
            已评价
          </button>
        </div>

        <div v-show="activeTab === 'pending'">
          <div class="overflow-x-auto">
            <table class="w-full border-collapse">
              <thead>
                <tr class="bg-gray-50 border-b border-gray-200">
                  <th class="px-3 py-3 text-center text-sm font-medium text-gray-600 w-[100px]">订单编号</th>
                  <th class="px-3 py-3 text-left text-sm font-medium text-gray-600 min-w-[150px]">服务名称</th>
                  <th class="px-3 py-3 text-left text-sm font-medium text-gray-600 min-w-[120px]">商家名称</th>
                  <th class="px-3 py-3 text-center text-sm font-medium text-gray-600 w-[160px]">预约时间</th>
                  <th class="px-3 py-3 text-center text-sm font-medium text-gray-600 w-[100px]">状态</th>
                  <th class="px-3 py-3 text-center text-sm font-medium text-gray-600 w-[100px]">操作</th>
                </tr>
              </thead>
              <tbody v-if="loading">
                <tr>
                  <td colspan="6" class="px-3 py-12 text-center text-gray-500">
                    <div class="flex items-center justify-center gap-2">
                      <div class="animate-spin h-5 w-5 border-2 border-primary border-t-transparent rounded-full"></div>
                      加载中...
                    </div>
                  </td>
                </tr>
              </tbody>
              <tbody v-else-if="completedAppointments.length === 0">
                <tr>
                  <td colspan="6" class="px-3 py-12 text-center text-gray-500">
                    <div class="flex flex-col items-center gap-2">
                      <AlertCircle class="h-12 w-12 text-gray-300" />
                      <span>暂无待评价订单</span>
                    </div>
                  </td>
                </tr>
              </tbody>
              <tbody v-else>
                <tr
                  v-for="row in completedAppointments"
                  :key="row.id"
                  class="border-b border-gray-100 hover:bg-gray-50 transition-colors"
                >
                  <td class="px-3 py-3 text-center text-sm">{{ row.id }}</td>
                  <td class="px-3 py-3 text-sm">{{ row.serviceName }}</td>
                  <td class="px-3 py-3 text-sm">{{ row.merchantName }}</td>
                  <td class="px-3 py-3 text-center text-sm text-gray-600">{{ formatDate(row.appointmentTime) }}</td>
                  <td class="px-3 py-3 text-center">
                    <span :class="['px-2 py-1 rounded-full text-xs font-medium', statusColor(row.status)]">
                      {{ statusText(row.status) }}
                    </span>
                  </td>
                  <td class="px-3 py-3 text-center">
                    <Button size="sm" @click="openReviewDialog(row)">
                      <Star class="h-4 w-4 mr-1" />
                      评价
                    </Button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div v-show="activeTab === 'reviewed'">
          <div class="filter-section mb-5 pb-4 border-b border-gray-200">
            <div class="flex flex-wrap gap-4 items-end">
              <div class="flex flex-col gap-1.5">
                <label class="text-sm font-medium text-gray-700">关键词</label>
                <div class="relative">
                  <Input
                    v-model="searchKeyword"
                    placeholder="搜索服务/商家/评价"
                    class="w-[200px] pl-9"
                    @keyup.enter="handleSearch"
                  />
                  <Search class="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                </div>
              </div>

              <div class="flex flex-col gap-1.5">
                <label class="text-sm font-medium text-gray-700">评分</label>
                <Select v-model="ratingFilter">
                  <SelectTrigger class="w-[120px]">
                    <SelectValue placeholder="全部评分" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem v-for="item in ratingOptions" :key="item.value" :value="item.value">
                      {{ item.label }}
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div class="flex flex-col gap-1.5">
                <label class="text-sm font-medium text-gray-700">开始日期</label>
                <Input
                  v-model="dateRange?.[0]"
                  type="date"
                  class="w-[150px]"
                />
              </div>

              <div class="flex flex-col gap-1.5">
                <label class="text-sm font-medium text-gray-700">结束日期</label>
                <Input
                  v-model="dateRange?.[1]"
                  type="date"
                  class="w-[150px]"
                />
              </div>

              <div class="flex gap-2">
                <Button @click="handleSearch">搜索</Button>
                <Button variant="outline" @click="handleReset">重置</Button>
              </div>
            </div>
          </div>

          <div class="overflow-x-auto">
            <table class="w-full border-collapse">
              <thead>
                <tr class="bg-gray-50 border-b border-gray-200">
                  <th class="px-3 py-3 text-left text-sm font-medium text-gray-600 min-w-[150px]">服务名称</th>
                  <th class="px-3 py-3 text-left text-sm font-medium text-gray-600 min-w-[120px]">商家名称</th>
                  <th class="px-3 py-3 text-center text-sm font-medium text-gray-600 w-[150px]">评分</th>
                  <th class="px-3 py-3 text-left text-sm font-medium text-gray-600 min-w-[200px]">评价内容</th>
                  <th class="px-3 py-3 text-center text-sm font-medium text-gray-600 w-[160px]">评价时间</th>
                  <th class="px-3 py-3 text-center text-sm font-medium text-gray-600 w-[160px]">操作</th>
                </tr>
              </thead>
              <tbody v-if="loading">
                <tr>
                  <td colspan="6" class="px-3 py-12 text-center text-gray-500">
                    <div class="flex items-center justify-center gap-2">
                      <div class="animate-spin h-5 w-5 border-2 border-primary border-t-transparent rounded-full"></div>
                      加载中...
                    </div>
                  </td>
                </tr>
              </tbody>
              <tbody v-else-if="filteredReviews.length === 0">
                <tr>
                  <td colspan="6" class="px-3 py-12 text-center text-gray-500">
                    <div class="flex flex-col items-center gap-2">
                      <AlertCircle class="h-12 w-12 text-gray-300" />
                      <span>暂无已评价记录</span>
                    </div>
                  </td>
                </tr>
              </tbody>
              <tbody v-else>
                <tr
                  v-for="row in filteredReviews"
                  :key="row.id"
                  class="border-b border-gray-100 hover:bg-gray-50 transition-colors"
                >
                  <td class="px-3 py-3 text-sm">{{ row.serviceName }}</td>
                  <td class="px-3 py-3 text-sm">{{ row.merchantName }}</td>
                  <td class="px-3 py-3 text-center">
                    <div class="flex justify-center gap-0.5">
                      <Star
                        v-for="(filled, i) in renderStars(row.rating)"
                        :key="i"
                        :class="['h-4 w-4', filled ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300']"
                      />
                    </div>
                  </td>
                  <td class="px-3 py-3 text-sm">
                    <div class="line-clamp-2">
                      {{ row.comment || '暂无评价内容' }}
                    </div>
                  </td>
                  <td class="px-3 py-3 text-center text-sm text-gray-600">{{ formatDate(row.createdAt) }}</td>
                  <td class="px-3 py-3 text-center">
                    <div class="flex items-center justify-center gap-1">
                      <Button variant="outline" size="sm" @click="handleViewDetail(row)">
                        <Eye class="h-4 w-4 mr-1" />
                        详情
                      </Button>
                      <Button variant="destructive" size="sm" @click="handleDeleteReview(row)">
                        <Trash2 class="h-4 w-4 mr-1" />
                        删除
                      </Button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </CardContent>
    </Card>

    <Dialog v-model:open="reviewDialogVisible">
      <DialogContent class="max-w-[500px]">
        <DialogHeader>
          <DialogTitle>评价服务</DialogTitle>
        </DialogHeader>
        
        <div v-if="currentAppointment" class="flex flex-col gap-3 py-4">
          <div class="flex items-start">
            <span class="text-sm text-gray-500 w-20 flex-shrink-0">服务名称：</span>
            <span class="text-sm text-gray-800">{{ currentAppointment.serviceName }}</span>
          </div>
          <div class="flex items-start">
            <span class="text-sm text-gray-500 w-20 flex-shrink-0">商家名称：</span>
            <span class="text-sm text-gray-800">{{ currentAppointment.merchantName }}</span>
          </div>
          <div class="flex items-start">
            <span class="text-sm text-gray-500 w-20 flex-shrink-0">预约时间：</span>
            <span class="text-sm text-gray-800">{{ formatDate(currentAppointment.appointmentTime) }}</span>
          </div>
          
          <hr class="border-gray-200" />
          
          <div class="flex items-center gap-3">
            <label class="text-sm font-medium text-gray-700">评分 <span class="text-red-500">*</span></label>
            <div class="flex gap-1">
              <button
                v-for="i in 5"
                :key="i"
                type="button"
                @click="reviewForm.rating = i"
                class="p-0.5"
              >
                <Star
                  :class="['h-6 w-6 transition-colors', i <= reviewForm.rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300']"
                />
              </button>
            </div>
            <span class="text-sm text-gray-500">
              {{ ['极差', '失望', '一般', '满意', '非常满意'][reviewForm.rating - 1] }}
            </span>
          </div>
          
          <div class="flex flex-col gap-1.5">
            <label class="text-sm font-medium text-gray-700">评价内容 <span class="text-red-500">*</span></label>
            <textarea
              v-model="reviewForm.comment"
              placeholder="请输入您的评价..."
              maxlength="500"
              rows="4"
              class="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 resize-none"
            ></textarea>
            <span class="text-xs text-gray-400 text-right">{{ reviewForm.comment.length }}/500</span>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" @click="reviewDialogVisible = false">取消</Button>
          <Button :disabled="reviewLoading" @click="submitReview">
            提交评价
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <Dialog v-model:open="detailDialogVisible">
      <DialogContent class="max-w-[500px]">
        <DialogHeader>
          <DialogTitle>评价详情</DialogTitle>
        </DialogHeader>
        
        <div v-if="currentReview" class="flex flex-col gap-4 py-4">
          <div class="flex items-start">
            <span class="text-sm text-gray-400 w-20 flex-shrink-0">服务名称：</span>
            <span class="text-sm text-gray-800">{{ currentReview.serviceName }}</span>
          </div>
          <div class="flex items-start">
            <span class="text-sm text-gray-400 w-20 flex-shrink-0">商家名称：</span>
            <span 
              class="text-sm text-blue-500 cursor-pointer hover:underline"
              @click="handleViewMerchant(currentReview.merchantId)"
            >
              {{ currentReview.merchantName }}
            </span>
          </div>
          <div class="flex items-start">
            <span class="text-sm text-gray-400 w-20 flex-shrink-0">评分：</span>
            <div class="flex gap-0.5">
              <Star
                v-for="(filled, i) in renderStars(currentReview.rating)"
                :key="i"
                :class="['h-4 w-4', filled ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300']"
              />
            </div>
          </div>
          <div class="flex items-start">
            <span class="text-sm text-gray-400 w-20 flex-shrink-0">评价内容：</span>
            <div class="flex-1 text-sm text-gray-800 bg-gray-50 p-3 rounded">
              {{ currentReview.comment || '暂无评价内容' }}
            </div>
          </div>
          <div class="flex items-start">
            <span class="text-sm text-gray-400 w-20 flex-shrink-0">评价时间：</span>
            <span class="text-sm text-gray-800">{{ formatDate(currentReview.createdAt) }}</span>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" @click="detailDialogVisible = false">关闭</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>

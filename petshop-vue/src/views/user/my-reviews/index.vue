<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { toast } from 'sonner'
import { Edit, Trash2 } from 'lucide-vue-next'
import { getUserReviews, updateReview, deleteReview } from '@/api/user'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell
} from '@/components/ui/table'

interface Review {
  id: number
  appointmentId: number
  merchantId: number
  merchantName: string
  serviceId: number
  serviceName: string
  productId?: number
  productName?: string
  type: 'service' | 'product'
  rating: number
  comment: string
  createTime: string
  replyStatus: '已回复' | '待回复'
  reply?: string
}

const loading = ref(false)
const reviews = ref<Review[]>([])
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)

const filterType = ref('')
const dateRange = ref<[string, string] | null>(null)

const editDialogVisible = ref(false)
const editForm = ref({
  id: 0,
  rating: 5,
  comment: ''
})

const paginatedReviews = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value
  return reviews.value.slice(start, end)
})

const handlePageChange = (page: number) => {
  currentPage.value = page
}

const handleSizeChange = (size: number) => {
  pageSize.value = size
  currentPage.value = 1
}

const replyTagType = (status: string): 'success' | 'warning' => {
  return status === '已回复' ? 'success' : 'warning'
}

const renderStars = (rating: number) => {
  return Array.from({ length: 5 }, (_, i) => i < rating ? '★' : '☆').join('')
}

const fetchReviews = async () => {
  loading.value = true
  try {
    const params: any = {}
    if (filterType.value) {
      params.type = filterType.value
    }
    if (dateRange.value && dateRange.value.length === 2) {
      params.startDate = dateRange.value[0]
      params.endDate = dateRange.value[1]
    }
    const res = await getUserReviews(params)
    reviews.value = (res || []).map((item: Review) => ({
      ...item,
      type: item.type || 'service',
      replyStatus: item.reply ? '已回复' : '待回复'
    }))
    total.value = reviews.value.length
  } catch {
    toast.error('获取评价列表失败')
  } finally {
    loading.value = false
  }
}

const handleFilter = () => {
  currentPage.value = 1
  fetchReviews()
}

const handleReset = () => {
  filterType.value = ''
  dateRange.value = null
  currentPage.value = 1
  fetchReviews()
}

const handleEdit = (row: Review) => {
  editForm.value = {
    id: row.id,
    rating: row.rating,
    comment: row.comment
  }
  editDialogVisible.value = true
}

const handleEditSubmit = async () => {
  try {
    await updateReview(editForm.value.id, {
      rating: editForm.value.rating,
      comment: editForm.value.comment
    })
    toast.success('修改成功')
    editDialogVisible.value = false
    fetchReviews()
  } catch {
    toast.error('修改失败')
  }
}

const handleDelete = async (row: Review) => {
  try {
    if (confirm('确定要删除这条评价吗？删除后无法恢复。')) {
      await deleteReview(row.id)
      toast.success('删除成功')
      fetchReviews()
    }
  } catch {
  }
}

onMounted(() => {
  fetchReviews()
})
</script>

<template>
  <div class="min-h-screen bg-gray-50 px-4 py-8">
    <div class="max-w-7xl mx-auto">
      <Card>
        <CardHeader>
          <CardTitle>我的评价</CardTitle>
        </CardHeader>
        <CardContent class="space-y-6">
          <div class="flex flex-col sm:flex-row gap-4">
            <div class="flex-1">
              <Select v-model="filterType">
                <SelectTrigger>
                  <SelectValue placeholder="评价类型" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">全部类型</SelectItem>
                  <SelectItem value="service">服务评价</SelectItem>
                  <SelectItem value="product">商品评价</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div class="flex-1">
              <div class="flex gap-2">
                <Input type="date" v-model="dateRange![0]" placeholder="开始日期" />
                <span class="flex items-center text-gray-500">至</span>
                <Input type="date" v-model="dateRange![1]" placeholder="结束日期" />
              </div>
            </div>
            <div class="flex gap-2">
              <Button @click="handleFilter">筛选</Button>
              <Button variant="outline" @click="handleReset">重置</Button>
            </div>
          </div>

          <div v-if="loading" class="flex justify-center py-12">
            <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>

          <Table v-else>
            <TableHeader>
              <TableRow>
                <TableHead class="w-24 text-center">评价编号</TableHead>
                <TableHead class="w-24 text-center">评价类型</TableHead>
                <TableHead>服务/商品名称</TableHead>
                <TableHead>商家名称</TableHead>
                <TableHead class="w-32 text-center">评分</TableHead>
                <TableHead>评价内容</TableHead>
                <TableHead class="w-40 text-center">评价时间</TableHead>
                <TableHead class="w-24 text-center">回复状态</TableHead>
                <TableHead class="w-32 text-center">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow v-for="row in paginatedReviews" :key="row.id">
                <TableCell class="text-center">{{ row.id }}</TableCell>
                <TableCell class="text-center">
                  <Badge :variant="row.type === 'service' ? 'default' : 'success'">
                    {{ row.type === 'service' ? '服务' : '商品' }}
                  </Badge>
                </TableCell>
                <TableCell>{{ row.type === 'service' ? row.serviceName : row.productName }}</TableCell>
                <TableCell>{{ row.merchantName }}</TableCell>
                <TableCell class="text-center">
                  <span class="text-yellow-500">{{ renderStars(row.rating) }}</span>
                </TableCell>
                <TableCell class="max-w-xs">
                  <span class="line-clamp-2 text-gray-600" :title="row.comment">{{ row.comment || '暂无评价内容' }}</span>
                </TableCell>
                <TableCell class="text-center text-sm text-gray-500">{{ row.createTime }}</TableCell>
                <TableCell class="text-center">
                  <Badge :variant="replyTagType(row.replyStatus)">
                    {{ row.replyStatus }}
                  </Badge>
                </TableCell>
                <TableCell class="text-center">
                  <div class="flex justify-center gap-2">
                    <Button variant="outline" size="sm" @click="handleEdit(row)">
                      <Edit class="w-4 h-4 mr-1" />编辑
                    </Button>
                    <Button variant="destructive" size="sm" @click="handleDelete(row)">
                      <Trash2 class="w-4 h-4 mr-1" />删除
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>

          <div v-if="reviews.length === 0 && !loading" class="flex flex-col items-center justify-center py-20">
            <p class="text-gray-500">暂无评价记录</p>
          </div>

          <div v-if="total > 0" class="flex flex-col sm:flex-row justify-between items-center gap-4 pt-4 border-t">
            <div class="text-sm text-gray-500">
              共 {{ total }} 条记录，每页
              <Select v-model="pageSize" @update:modelValue="handleSizeChange">
                <SelectTrigger class="w-20 inline-flex">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="5">5</SelectItem>
                  <SelectItem value="10">10</SelectItem>
                  <SelectItem value="20">20</SelectItem>
                  <SelectItem value="50">50</SelectItem>
                </SelectContent>
              </Select>
              条
            </div>
            <div class="flex gap-2">
              <Button variant="outline" size="sm" :disabled="currentPage === 1" @click="currentPage--">上一页</Button>
              <span class="text-sm text-gray-600 flex items-center px-3">第 {{ currentPage }} 页</span>
              <Button variant="outline" size="sm" :disabled="currentPage >= Math.ceil(total / pageSize)" @click="currentPage++">下一页</Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Dialog v-model:open="editDialogVisible">
        <DialogContent class="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>编辑评价</DialogTitle>
          </DialogHeader>
          <div class="space-y-4 py-4">
            <div class="space-y-2">
              <Label>评分</Label>
              <div class="flex gap-2">
                <button
                  v-for="star in 5"
                  :key="star"
                  @click="editForm.rating = star"
                  class="text-3xl focus:outline-none"
                  :class="star <= editForm.rating ? 'text-yellow-500' : 'text-gray-300'"
                >
                  {{ star <= editForm.rating ? '★' : '☆' }}
                </button>
              </div>
              <div class="text-sm text-gray-500">
                {{ ['极差', '失望', '一般', '满意', '惊喜'][editForm.rating - 1] }}
              </div>
            </div>
            <div class="space-y-2">
              <Label for="edit-comment">评价内容</Label>
              <Input
                id="edit-comment"
                v-model="editForm.comment"
                type="textarea"
                class="min-h-24"
                placeholder="请输入评价内容"
                maxlength="500"
              />
              <div class="text-sm text-gray-500 text-right">{{ editForm.comment.length }}/500</div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" @click="editDialogVisible = false">取消</Button>
            <Button @click="handleEditSubmit">保存</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  </div>
</template>

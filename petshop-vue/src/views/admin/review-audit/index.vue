<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { Search, Check, X, Trash2, AlertTriangle } from 'lucide-vue-next'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import type { Review } from '@/api/admin'

defineOptions({
  name: 'ReviewAudit'
})

const loading = ref(false)
const reviewList = ref<Review[]>([])
const searchQuery = ref('')
const statusFilter = ref<string>('all')

const violationDialogVisible = ref(false)
const selectedReview = ref<Review | null>(null)
const violationReason = ref('')
const violationRemark = ref('')
const showDeleteConfirm = ref(false)
const pendingDeleteRow = ref<Review | null>(null)

const violationReasons = [
  '含有敏感词汇',
  '存在广告内容',
  '恶意评价',
  '内容不实',
  '涉及隐私信息',
  '其他违规原因'
]

const statusMap: Record<string, { label: string; variant: 'default' | 'success' | 'destructive' | 'warning' | 'secondary' | 'outline' }> = {
  pending: { label: '待审核', variant: 'warning' },
  approved: { label: '通过', variant: 'success' },
  violation: { label: '违规', variant: 'destructive' }
}

const filteredList = computed(() => {
  let list = reviewList.value

  if (statusFilter.value !== 'all') {
    list = list.filter(item => item.status === statusFilter.value)
  }

  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    list = list.filter(item =>
      item.serviceName.toLowerCase().includes(query) ||
      item.merchantName.toLowerCase().includes(query) ||
      item.userName.toLowerCase().includes(query) ||
      item.comment.toLowerCase().includes(query)
    )
  }

  return list
})

const loadReviews = async () => {
  loading.value = true
  try {
    const response = await fetch('/api/admin/reviews/pending')
    if (!response.ok) throw new Error('加载评价列表失败')
    const data = await response.json()
    reviewList.value = data.map((review: any) => ({
      id: review.id,
      userName: review.user?.username || '',
      serviceName: review.service?.name || '',
      merchantName: review.merchant?.name || '',
      rating: review.rating,
      comment: review.comment,
      status: review.status || 'pending'
    }))
  } catch (error) {
    toast.error('加载评价列表失败')
    console.error('Error loading reviews for audit:', error)
  } finally {
    loading.value = false
  }
}

const handleApprove = async (row: Review) => {
  try {
    const response = await fetch(`/api/admin/reviews/${row.id}/audit`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'approved' })
    })
    if (!response.ok) throw new Error('操作失败')
    toast.success('评价已通过')
    loadReviews()
  } catch (err) {
    toast.error('操作失败')
    console.error('Error approving review:', err)
  }
}

const handleViolation = (row: Review) => {
  selectedReview.value = row
  violationReason.value = ''
  violationRemark.value = ''
  violationDialogVisible.value = true
}

const confirmViolation = async () => {
  if (!violationReason.value) {
    toast.warning('请选择违规原因')
    return
  }
  try {
    const response = await fetch(`/api/admin/reviews/${selectedReview.value!.id}/audit`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        status: 'violation',
        reason: violationReason.value,
        remark: violationRemark.value 
      })
    })
    if (!response.ok) throw new Error('操作失败')
    toast.success('已标记为违规')
    loadReviews()
    violationDialogVisible.value = false
  } catch (error) {
    toast.error('操作失败')
    console.error('Error marking review as violation:', error)
  }
}

const confirmDelete = (row: Review) => {
  pendingDeleteRow.value = row
  showDeleteConfirm.value = true
}

const handleDelete = async () => {
  if (!pendingDeleteRow.value) return
  try {
    const response = await fetch(`/api/admin/reviews/${pendingDeleteRow.value.id}`, {
      method: 'DELETE'
    })
    if (!response.ok) throw new Error('删除失败')
    toast.success('删除成功')
    showDeleteConfirm.value = false
    pendingDeleteRow.value = null
    loadReviews()
  } catch (error) {
    toast.error('删除失败，请重试')
    console.error('Error deleting review:', error)
  }
}

const renderStars = (rating: number) => {
  return Array.from({ length: 5 }, (_, i) => i < rating ? '★' : '☆').join('')
}

onMounted(() => {
  loadReviews()
})
</script>

<template>
  <div class="review-audit-container p-6 space-y-6">
    <nav class="text-sm text-muted-foreground mb-4">
      <RouterLink to="/admin/dashboard" class="hover:underline">首页</RouterLink>
      <span class="mx-2">/</span>
      <span class="text-foreground">评价审核</span>
    </nav>

    <Card>
      <CardHeader class="pb-3">
        <CardTitle class="text-lg">筛选条件</CardTitle>
      </CardHeader>
      <CardContent>
        <div class="flex flex-wrap items-center gap-4">
          <div class="relative w-[280px]">
            <Search class="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              v-model="searchQuery"
              placeholder="搜索关键词"
              class="pl-8"
            />
          </div>
          <div class="flex gap-2">
            <Button 
              :variant="statusFilter === 'all' ? 'default' : 'outline'" 
              size="sm"
              @click="statusFilter = 'all'"
            >
              全部
            </Button>
            <Button 
              :variant="statusFilter === 'pending' ? 'default' : 'outline'" 
              size="sm"
              @click="statusFilter = 'pending'"
            >
              待审核
            </Button>
            <Button 
              :variant="statusFilter === 'approved' ? 'default' : 'outline'" 
              size="sm"
              @click="statusFilter = 'approved'"
            >
              通过
            </Button>
            <Button 
              :variant="statusFilter === 'violation' ? 'default' : 'outline'" 
              size="sm"
              @click="statusFilter = 'violation'"
            >
              违规
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>

    <Card>
      <CardContent class="pt-6">
        <div v-if="loading" class="flex justify-center py-8">
          <div class="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full"></div>
        </div>

        <div v-else class="overflow-x-auto">
          <table class="w-full border-collapse">
            <thead>
              <tr class="border-b bg-muted/50">
                <th class="p-3 text-left w-20">评价ID</th>
                <th class="p-3 text-left w-28">用户名称</th>
                <th class="p-3 text-left">服务/商品</th>
                <th class="p-3 text-left">商家名称</th>
                <th class="p-3 text-left w-32">评分</th>
                <th class="p-3 text-left">内容</th>
                <th class="p-3 text-left w-24">状态</th>
                <th class="p-3 text-left w-56">操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in filteredList" :key="row.id" class="border-b hover:bg-muted/50">
                <td class="p-3 text-sm">{{ row.id }}</td>
                <td class="p-3 text-sm">{{ row.userName }}</td>
                <td class="p-3 text-sm">{{ row.serviceName }}</td>
                <td class="p-3 text-sm">{{ row.merchantName }}</td>
                <td class="p-3 text-yellow-500 text-sm">{{ renderStars(row.rating) }}</td>
                <td class="p-3 text-sm truncate max-w-[200px]">{{ row.comment }}</td>
                <td class="p-3">
                  <Badge :variant="statusMap[row.status]?.variant || 'outline'">
                    {{ statusMap[row.status]?.label || row.status }}
                  </Badge>
                </td>
                <td class="p-3">
                  <div class="flex gap-2">
                    <Button
                      v-if="row.status === 'pending'"
                      class="bg-green-600 hover:bg-green-700"
                      size="sm"
                      @click="handleApprove(row)"
                    >
                      <Check class="h-3.5 w-3.5 mr-1" />
                      通过
                    </Button>
                    <Button
                      v-if="row.status === 'pending'"
                      variant="destructive"
                      size="sm"
                      @click="handleViolation(row)"
                    >
                      <X class="h-3.5 w-3.5 mr-1" />
                      违规
                    </Button>
                    <Button variant="destructive" size="sm" @click="confirmDelete(row)">
                      <Trash2 class="h-3.5 w-3.5 mr-1" />
                      删除
                    </Button>
                  </div>
                </td>
              </tr>
              <tr v-if="filteredList.length === 0">
                <td colspan="8" class="p-8 text-center text-muted-foreground">
                  暂无数据
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>

    <Dialog v-model:open="violationDialogVisible">
      <DialogContent class="max-w-[500px]">
        <DialogHeader>
          <DialogTitle>违规处理</DialogTitle>
        </DialogHeader>
        
        <div class="space-y-4 py-4">
          <div class="space-y-2">
            <label class="text-sm font-medium">选择违规原因</label>
            <Select v-model="violationReason">
              <SelectTrigger>
                <SelectValue placeholder="请选择违规原因" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem v-for="reason in violationReasons" :key="reason" :value="reason">
                  {{ reason }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div class="space-y-2">
            <label class="text-sm font-medium">添加备注</label>
            <textarea
              v-model="violationRemark"
              placeholder="请输入备注信息（可选）"
              rows="4"
              class="w-full rounded-md border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </div>
        </div>
        
        <DialogFooter>
          <Button variant="outline" @click="violationDialogVisible = false">取消</Button>
          <Button variant="destructive" @click="confirmViolation">确认</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <Dialog v-model:open="showDeleteConfirm">
      <DialogContent class="max-w-[400px]">
        <DialogHeader>
          <DialogTitle>删除确认</DialogTitle>
        </DialogHeader>
        <p class="py-4 text-sm">
          确定要删除该评价吗？删除后将无法恢复。
        </p>
        <DialogFooter>
          <Button variant="outline" @click="showDeleteConfirm = false">取消</Button>
          <Button variant="destructive" @click="handleDelete">确定删除</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>

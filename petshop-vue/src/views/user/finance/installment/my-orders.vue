<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { Eye, Loader2, ChevronLeft, ChevronRight } from 'lucide-vue-next'
import {
  getMyOrders,
  type InstallmentOrder
} from '@/api/finance/installment'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

const router = useRouter()

const orders = ref<InstallmentOrder[]>([])
const loading = ref(false)
const statusFilter = ref('')
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)

const totalPages = computed(() => Math.ceil(total.value / pageSize.value))

const statusMap: Record<string, string> = {
  pending: '待审核',
  approved: '已批准',
  active: '还款中',
  completed: '已完成',
  rejected: '已拒绝',
  overdue: '已逾期',
  cancelled: '已取消'
}

const statusTagType = (status: string) => {
  const map: Record<string, string> = {
    pending: 'bg-yellow-100 text-yellow-800',
    approved: 'bg-blue-100 text-blue-800',
    active: 'bg-green-100 text-green-800',
    completed: 'bg-gray-100 text-gray-800',
    rejected: 'bg-red-100 text-red-800',
    overdue: 'bg-red-100 text-red-800',
    cancelled: 'bg-gray-100 text-gray-800'
  }
  return map[status] || 'bg-gray-100 text-gray-800'
}

const formatMoney = (amount: number) => {
  return new Intl.NumberFormat('zh-CN', {
    style: 'currency',
    currency: 'CNY'
  }).format(amount)
}

const formatDate = (dateStr: string) => {
  if (!dateStr) return ''
  return new Date(dateStr).toLocaleDateString('zh-CN')
}

const loadOrders = async () => {
  loading.value = true
  try {
    const res = await getMyOrders(statusFilter.value || undefined)
    orders.value = res || []
    total.value = res.length || 0
  } catch (error) {
    ElMessage.error('加载订单列表失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  currentPage.value = 1
  loadOrders()
}

const handleSizeChange = (size: number) => {
  pageSize.value = size
  currentPage.value = 1
  loadOrders()
}

const handlePageChange = (page: number) => {
  currentPage.value = page
  loadOrders()
}

const viewDetail = (orderId: number) => {
  router.push(`/user/finance/installment/order/${orderId}`)
}

onMounted(() => {
  loadOrders()
})
</script>

<template>
  <div class="installment-orders p-5">
    <Card class="mb-5">
      <CardHeader>
        <span class="font-medium">我的分期订单</span>
      </CardHeader>
      <CardContent class="p-4">
        <div class="flex items-center gap-4 mb-4">
          <div class="flex items-center gap-2">
            <span class="text-sm text-gray-600">状态筛选：</span>
            <Select v-model="statusFilter" @update:model-value="handleSearch">
              <SelectTrigger class="w-[150px]">
                <SelectValue placeholder="全部状态" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">全部状态</SelectItem>
                <SelectItem value="pending">待审核</SelectItem>
                <SelectItem value="approved">已批准</SelectItem>
                <SelectItem value="active">还款中</SelectItem>
                <SelectItem value="completed">已完成</SelectItem>
                <SelectItem value="rejected">已拒绝</SelectItem>
                <SelectItem value="overdue">已逾期</SelectItem>
                <SelectItem value="cancelled">已取消</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div v-if="loading" class="flex justify-center py-8">
          <Loader2 class="w-8 h-8 animate-spin text-green-500" />
        </div>
        
        <div v-else class="overflow-x-auto">
          <table class="w-full">
            <thead>
              <tr class="border-b border-gray-200 bg-gray-50">
                <th class="px-4 py-3 text-left text-sm font-medium text-gray-600">订单编号</th>
                <th class="px-4 py-3 text-left text-sm font-medium text-gray-600">商品名称</th>
                <th class="px-4 py-3 text-left text-sm font-medium text-gray-600">订单金额</th>
                <th class="px-4 py-3 text-left text-sm font-medium text-gray-600">分期期数</th>
                <th class="px-4 py-3 text-left text-sm font-medium text-gray-600">每期还款</th>
                <th class="px-4 py-3 text-left text-sm font-medium text-gray-600">状态</th>
                <th class="px-4 py-3 text-left text-sm font-medium text-gray-600">申请时间</th>
                <th class="px-4 py-3 text-left text-sm font-medium text-gray-600">操作</th>
              </tr>
            </thead>
            <tbody>
              <tr 
                v-for="order in orders" 
                :key="order.id"
                class="border-b border-gray-100 hover:bg-gray-50"
              >
                <td class="px-4 py-3">
                  <span class="font-medium text-blue-500">#{{ order.id }}</span>
                </td>
                <td class="px-4 py-3">
                  <span class="text-sm text-gray-800">分期订单</span>
                </td>
                <td class="px-4 py-3">
                  <span class="text-sm font-medium text-gray-800">{{ formatMoney(order.totalAmount) }}</span>
                </td>
                <td class="px-4 py-3">
                  <span class="text-sm text-gray-600">{{ order.periods }}期</span>
                </td>
                <td class="px-4 py-3">
                  <span class="text-sm font-medium text-blue-500">{{ formatMoney(order.monthlyPayment) }}</span>
                </td>
                <td class="px-4 py-3">
                  <Badge :class="statusTagType(order.status)" class="text-xs">
                    {{ statusMap[order.status] || order.status }}
                  </Badge>
                </td>
                <td class="px-4 py-3">
                  <span class="text-sm text-gray-600">{{ formatDate(order.createdAt) }}</span>
                </td>
                <td class="px-4 py-3">
                  <Button variant="ghost" size="sm" @click="viewDetail(order.id)" class="flex items-center gap-1">
                    <Eye class="w-4 h-4" />
                    查看
                  </Button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="pagination-container flex justify-end mt-5">
          <div class="flex items-center gap-4">
            <span class="text-sm text-gray-600">共 {{ total }} 条</span>
            <Select :model-value="String(pageSize)" @update:model-value="handleSizeChange(Number($event))">
              <SelectTrigger class="w-[100px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="10">10 条/页</SelectItem>
                <SelectItem value="20">20 条/页</SelectItem>
                <SelectItem value="50">50 条/页</SelectItem>
              </SelectContent>
            </Select>
            
            <div class="flex items-center gap-1">
              <Button 
                variant="outline" 
                size="icon" 
                :disabled="currentPage === 1"
                @click="handlePageChange(currentPage - 1)"
              >
                <ChevronLeft class="w-4 h-4" />
              </Button>
              
              <template v-for="page in totalPages" :key="page">
                <Button
                  v-if="page === 1 || page === totalPages || (page >= currentPage - 1 && page <= currentPage + 1)"
                  :variant="page === currentPage ? 'default' : 'outline'"
                  size="icon"
                  @click="handlePageChange(page)"
                >
                  {{ page }}
                </Button>
                <span v-else-if="page === currentPage - 2 || page === currentPage + 2" class="px-2">...</span>
              </template>
              
              <Button 
                variant="outline" 
                size="icon" 
                :disabled="currentPage === totalPages"
                @click="handlePageChange(currentPage + 1)"
              >
                <ChevronRight class="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  </div>
</template>

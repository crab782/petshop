<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue'
import { toast } from 'sonner'
import { Check, Close, Search, RefreshCw, AlertCircle, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-vue-next'
import ProductTypeTag from '@/components/ProductTypeTag.vue'
import { getMerchantOrders, updateOrderStatus, type Order } from '@/api/merchant'
import { useAsync } from '@/composables/useAsync'
import { useSearch } from '@/composables/useSearch'
import { usePagination } from '@/composables/usePagination'
import Button from '@/components/ui/button/Button.vue'
import Input from '@/components/ui/input/Input.vue'
import Badge from '@/components/ui/badge/Badge.vue'
import Card from '@/components/ui/card/Card.vue'
import CardHeader from '@/components/ui/card/CardHeader.vue'
import CardTitle from '@/components/ui/card/CardTitle.vue'
import CardContent from '@/components/ui/card/CardContent.vue'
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
import Label from '@/components/ui/label/Label.vue'

const { keyword, filters, debouncedKeyword, setKeyword, setFilter, clearFilters } = useSearch(300)
const { page, pageSize, total, setTotal, setPageSize, setPage, reset: resetPagination } = usePagination(1, 10)

const orders = ref<Order[]>([])
const dialogVisible = ref(false)
const rejectReason = ref('')
const currentOrder = ref<Order | null>(null)
const dateRange = ref<{ start: string; end: string }>({ start: '', end: '' })
const confirmDialogVisible = ref(false)
const confirmDialogConfig = ref<{
  title: string
  message: string
  type: 'info' | 'warning' | 'success' | 'error'
  onConfirm: () => Promise<void>
} | null>(null)

const { loading: fetchLoading, error: fetchError, execute: executeFetchOrders } = useAsync(async () => {
  try {
    const data = await getMerchantOrders()
    orders.value = data
    return data
  } catch (err) {
    toast.error('获取订单列表失败')
    return []
  }
})

const { loading: updateLoading, execute: executeUpdateStatus } = useAsync(async (orderId: number, status: string, rejectReason?: string) => {
  return await updateOrderStatus(orderId, status, rejectReason)
})

const statusOptions = [
  { value: 'all', label: '全部' },
  { value: 'pending', label: '待处理' },
  { value: 'confirmed', label: '已确认' },
  { value: 'completed', label: '已完成' },
  { value: 'cancelled', label: '已取消' }
]

const orderTypeOptions = [
  { value: 'all', label: '全部类型' },
  { value: 'live_pet', label: '活体宠物' },
  { value: 'regular', label: '普通商品' }
]

const filterStatus = computed({
  get: () => filters.value.status || 'all',
  set: (value: string) => setFilter('status', value === 'all' ? undefined : value)
})

const filterOrderType = computed({
  get: () => filters.value.orderType || 'all',
  set: (value: string) => setFilter('orderType', value === 'all' ? undefined : value)
})

const filteredOrders = computed(() => {
  let result = orders.value

  if (filters.value.status && filters.value.status !== 'all') {
    result = result.filter(order => order.status === filters.value.status)
  }

  if (filters.value.orderType && filters.value.orderType !== 'all') {
    result = result.filter(order => (order.orderType || 'regular') === filters.value.orderType)
  }

  if (debouncedKeyword.value) {
    const kw = debouncedKeyword.value.toLowerCase()
    result = result.filter(order =>
      order.id.toString().includes(kw) ||
      order.userName.toLowerCase().includes(kw) ||
      order.serviceName.toLowerCase().includes(kw) ||
      ((order as any).breedName || '').toLowerCase().includes(kw)
    )
  }

  if (dateRange.value.start && dateRange.value.end) {
    const startDate = new Date(dateRange.value.start)
    const endDate = new Date(dateRange.value.end)
    endDate.setHours(23, 59, 59, 999)
    result = result.filter(order => {
      const orderDate = new Date(order.appointmentTime)
      return orderDate >= startDate && orderDate <= endDate
    })
  }

  return result
})

const paginatedOrders = computed(() => {
  const start = (page.value - 1) * pageSize.value
  const end = start + pageSize.value
  return filteredOrders.value.slice(start, end)
})

const totalPages = computed(() => Math.ceil(total.value / pageSize.value))

watch(filteredOrders, (newFiltered) => {
  setTotal(newFiltered.length)
  if (page.value > Math.ceil(newFiltered.length / pageSize.value)) {
    setPage(1)
  }
}, { immediate: true })

const getStatusType = (status: string) => {
  const map: Record<string, string> = {
    pending: 'warning',
    confirmed: 'default',
    completed: 'success',
    cancelled: 'secondary'
  }
  return map[status] || 'secondary'
}

const getStatusText = (status: string) => {
  const map: Record<string, string> = {
    pending: '待处理',
    confirmed: '已确认',
    completed: '已完成',
    cancelled: '已取消'
  }
  return map[status] || status
}

const getStatusClass = (status: string) => {
  const map: Record<string, string> = {
    pending: 'bg-yellow-100 text-yellow-800 hover:bg-yellow-100',
    confirmed: 'bg-blue-100 text-blue-800 hover:bg-blue-100',
    completed: 'bg-green-100 text-green-800 hover:bg-green-100',
    cancelled: 'bg-gray-100 text-gray-800 hover:bg-gray-100'
  }
  return map[status] || 'bg-gray-100 text-gray-800'
}

const getDeliveryMethodText = (method: string) => {
  const map: Record<string, string> = {
    'logistics': '专用物流',
    'pickup': '门店自提',
    'express': '快递配送'
  }
  return map[method] || method || '-'
}

const fetchOrders = async () => {
  await executeFetchOrders()
  if (fetchError.value) {
    toast.error(fetchError.value.message || '获取订单列表失败')
  }
}

const handleViewDetail = (row: Order) => {
  currentOrder.value = row
  dialogVisible.value = true
}

const showConfirmDialog = (config: typeof confirmDialogConfig.value) => {
  confirmDialogConfig.value = config
  confirmDialogVisible.value = true
}

const handleConfirmConfirm = async () => {
  if (confirmDialogConfig.value) {
    await confirmDialogConfig.value.onConfirm()
    confirmDialogVisible.value = false
    confirmDialogConfig.value = null
  }
}

const handleConfirm = async (row: Order) => {
  showConfirmDialog({
    title: '确认订单',
    message: '确定要确认该订单吗？确认后将通知用户。',
    type: 'info',
    onConfirm: async () => {
      const result = await executeUpdateStatus(row.id, 'confirmed')
      if (result) {
        toast.success('订单确认成功')
        row.status = 'confirmed'
      } else {
        toast.error('订单确认失败')
      }
    }
  })
}

const handleComplete = async (row: Order) => {
  showConfirmDialog({
    title: '完成订单',
    message: '确定要将该订单标记为已完成吗？',
    type: 'success',
    onConfirm: async () => {
      const result = await executeUpdateStatus(row.id, 'completed')
      if (result) {
        toast.success('订单已完成')
        row.status = 'completed'
      } else {
        toast.error('操作失败')
      }
    }
  })
}

const handleCancel = async (row: Order) => {
  showConfirmDialog({
    title: '取消订单',
    message: '确定要取消该订单吗？',
    type: 'warning',
    onConfirm: async () => {
      const result = await executeUpdateStatus(row.id, 'cancelled')
      if (result) {
        toast.success('订单已取消')
        row.status = 'cancelled'
      } else {
        toast.error('操作失败')
      }
    }
  })
}

const handleProcess = (row: Order) => {
  currentOrder.value = row
  dialogVisible.value = true
}

const handleAccept = async () => {
  if (!currentOrder.value) return

  try {
    const result = await executeUpdateStatus(currentOrder.value.id, 'confirmed')
    if (result) {
      toast.success('接单成功')
      currentOrder.value.status = 'confirmed'
      dialogVisible.value = false
    } else {
      toast.error('接单失败')
    }
  } catch (error) {
    toast.error('操作失败，请重试')
  }
}

const handleReject = async () => {
  if (!currentOrder.value) return

  if (!rejectReason.value.trim()) {
    toast.warning('请填写拒单原因')
    return
  }

  showConfirmDialog({
    title: '拒单确认',
    message: `确定要拒绝该订单吗？原因：${rejectReason.value}`,
    type: 'warning',
    onConfirm: async () => {
      const result = await executeUpdateStatus(currentOrder.value!.id, 'cancelled', rejectReason.value)
      if (result) {
        toast.success('拒单成功')
        currentOrder.value!.status = 'cancelled'
        dialogVisible.value = false
        rejectReason.value = ''
      } else {
        toast.error('拒单失败')
      }
    }
  })
}

const closeDialog = () => {
  dialogVisible.value = false
  rejectReason.value = ''
  currentOrder.value = null
}

const handleSearch = () => {
  setPage(1)
}

const handleReset = () => {
  keyword.value = ''
  clearFilters()
  dateRange.value = { start: '', end: '' }
  resetPagination()
}

const handlePageChange = (newPage: number) => {
  setPage(newPage)
}

const handleSizeChange = (newSize: number) => {
  setPageSize(newSize)
}

onMounted(() => {
  fetchOrders()
})
</script>

<template>
  <div class="merchant-orders">
    <Card class="orders-card">
      <CardHeader class="pb-4">
        <div class="flex flex-wrap justify-between items-center gap-4">
          <CardTitle class="text-lg font-semibold">订单处理</CardTitle>
          <div class="flex flex-wrap items-center gap-3">
            <div class="relative">
              <Search class="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                v-model="keyword"
                placeholder="搜索订单号/用户/服务"
                class="w-[200px] pl-9"
                @keyup.enter="handleSearch"
              />
            </div>
            <div class="flex items-center gap-2">
              <Input
                v-model="dateRange.start"
                type="date"
                class="w-[140px]"
                placeholder="开始日期"
              />
              <span class="text-gray-500">至</span>
              <Input
                v-model="dateRange.end"
                type="date"
                class="w-[140px]"
                placeholder="结束日期"
                @change="handleSearch"
              />
            </div>
            <Select v-model="filterStatus" @update:model-value="handleSearch">
              <SelectTrigger class="w-[140px]">
                <SelectValue placeholder="状态" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem v-for="item in statusOptions" :key="item.value" :value="item.value">
                  {{ item.label }}
                </SelectItem>
              </SelectContent>
            </Select>
            <Select v-model="filterOrderType" @update:model-value="handleSearch">
              <SelectTrigger class="w-[140px]">
                <SelectValue placeholder="订单类型" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem v-for="item in orderTypeOptions" :key="item.value" :value="item.value">
                  {{ item.label }}
                </SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" size="icon" @click="handleReset">
              <RefreshCw class="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardHeader>

      <CardContent>
        <div v-if="fetchLoading" class="flex justify-center py-8">
          <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>

        <div v-else-if="fetchError" class="text-center py-8">
          <AlertCircle class="w-10 h-10 mx-auto mb-2 text-gray-400" />
          <p class="text-gray-500 mb-2">加载失败，请重试</p>
          <Button size="sm" @click="fetchOrders">重试</Button>
        </div>

        <div v-else-if="paginatedOrders.length === 0" class="text-center py-8">
          <div class="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
            <AlertCircle class="w-8 h-8 text-gray-400" />
          </div>
          <p class="text-gray-500">暂无订单数据</p>
        </div>

        <div v-else class="overflow-x-auto">
          <table class="min-w-full">
            <thead>
              <tr class="border-b border-gray-200">
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">订单编号</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">订单类型</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">用户名称</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">服务名称</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">宠物名称</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">品种信息</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">配送方式</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">预约时间</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">总价（元）</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">状态</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="order in paginatedOrders" :key="order.id" class="border-b border-gray-100 hover:bg-gray-50 transition">
                <td class="py-3 px-4 text-sm text-gray-700">{{ order.id }}</td>
                <td class="py-3 px-4">
                  <ProductTypeTag :type="order.orderType || 'regular'" />
                </td>
                <td class="py-3 px-4 text-sm text-gray-700">{{ order.userName }}</td>
                <td class="py-3 px-4 text-sm text-gray-700">{{ order.serviceName }}</td>
                <td class="py-3 px-4 text-sm text-gray-700">{{ (order as any).petName || '-' }}</td>
                <td class="py-3 px-4 text-sm text-gray-700">
                  <span v-if="order.orderType === 'live_pet'">{{ (order as any).breedName || '-' }}</span>
                  <span v-else>-</span>
                </td>
                <td class="py-3 px-4 text-sm text-gray-700">{{ getDeliveryMethodText((order as any).deliveryMethod) }}</td>
                <td class="py-3 px-4 text-sm text-gray-700">{{ new Date(order.appointmentTime).toLocaleString() }}</td>
                <td class="py-3 px-4 text-sm font-medium text-gray-900">¥{{ order.totalPrice.toFixed(2) }}</td>
                <td class="py-3 px-4">
                  <Badge :variant="getStatusType(order.status) as any" :class="getStatusClass(order.status)">
                    {{ getStatusText(order.status) }}
                  </Badge>
                </td>
                <td class="py-3 px-4">
                  <div class="flex items-center gap-2">
                    <Button variant="link" size="sm" class="h-auto p-0 text-primary" @click="handleViewDetail(order)">
                      查看详情
                    </Button>
                    <Button
                      v-if="order.status === 'pending'"
                      variant="link"
                      size="sm"
                      class="h-auto p-0 text-green-600"
                      :disabled="updateLoading"
                      @click="handleConfirm(order)"
                    >
                      确认
                    </Button>
                    <Button
                      v-if="order.status === 'confirmed'"
                      variant="link"
                      size="sm"
                      class="h-auto p-0 text-yellow-600"
                      :disabled="updateLoading"
                      @click="handleComplete(order)"
                    >
                      完成
                    </Button>
                    <Button
                      v-if="order.status === 'pending' || order.status === 'confirmed'"
                      variant="link"
                      size="sm"
                      class="h-auto p-0 text-red-600"
                      :disabled="updateLoading"
                      @click="handleCancel(order)"
                    >
                      取消
                    </Button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div v-if="total > 0" class="flex items-center justify-between mt-4 pt-4 border-t">
          <div class="flex items-center gap-2 text-sm text-gray-600">
            <span>共 {{ total }} 条</span>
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
            <Button
              variant="outline"
              size="icon"
              class="h-8 w-8"
              :disabled="page === 1"
              @click="handlePageChange(1)"
            >
              <ChevronsLeft class="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              class="h-8 w-8"
              :disabled="page === 1"
              @click="handlePageChange(page - 1)"
            >
              <ChevronLeft class="h-4 w-4" />
            </Button>
            <span class="px-3 text-sm">
              {{ page }} / {{ totalPages }}
            </span>
            <Button
              variant="outline"
              size="icon"
              class="h-8 w-8"
              :disabled="page === totalPages"
              @click="handlePageChange(page + 1)"
            >
              <ChevronRight class="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              class="h-8 w-8"
              :disabled="page === totalPages"
              @click="handlePageChange(totalPages)"
            >
              <ChevronsRight class="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>

    <Dialog v-model:open="dialogVisible">
      <DialogContent class="sm:max-w-[500px]" @close="closeDialog">
        <DialogHeader>
          <DialogTitle>订单详情</DialogTitle>
        </DialogHeader>

        <div v-if="currentOrder" class="space-y-4">
          <div class="grid grid-cols-[100px_1fr] gap-2 items-center">
            <Label class="text-gray-500">订单编号</Label>
            <span class="text-sm">{{ currentOrder.id }}</span>
          </div>
          <div class="grid grid-cols-[100px_1fr] gap-2 items-center">
            <Label class="text-gray-500">用户名称</Label>
            <span class="text-sm">{{ currentOrder.userName }}</span>
          </div>
          <div class="grid grid-cols-[100px_1fr] gap-2 items-center">
            <Label class="text-gray-500">服务名称</Label>
            <span class="text-sm">{{ currentOrder.serviceName }}</span>
          </div>
          <div class="grid grid-cols-[100px_1fr] gap-2 items-center">
            <Label class="text-gray-500">预约时间</Label>
            <span class="text-sm">{{ new Date(currentOrder.appointmentTime).toLocaleString() }}</span>
          </div>
          <div class="grid grid-cols-[100px_1fr] gap-2 items-center">
            <Label class="text-gray-500">总价</Label>
            <span class="text-sm font-medium">¥{{ currentOrder.totalPrice.toFixed(2) }}</span>
          </div>
          <div class="grid grid-cols-[100px_1fr] gap-2 items-center">
            <Label class="text-gray-500">状态</Label>
            <Badge :variant="getStatusType(currentOrder.status) as any" :class="getStatusClass(currentOrder.status)">
              {{ getStatusText(currentOrder.status) }}
            </Badge>
          </div>
          <div v-if="currentOrder.remark" class="grid grid-cols-[100px_1fr] gap-2 items-center">
            <Label class="text-gray-500">备注</Label>
            <span class="text-sm">{{ currentOrder.remark }}</span>
          </div>

          <div v-if="currentOrder.status === 'pending'" class="grid grid-cols-[100px_1fr] gap-2 items-start">
            <Label class="text-gray-500">拒单原因</Label>
            <textarea
              v-model="rejectReason"
              class="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              placeholder="请填写拒单原因"
              :rows="3"
            />
          </div>
        </div>

        <DialogFooter>
          <div v-if="currentOrder && currentOrder.status === 'pending'" class="flex gap-2">
            <Button variant="default" class="bg-green-600 hover:bg-green-700" :disabled="updateLoading" @click="handleAccept">
              <Check class="h-4 w-4 mr-1" />
              确认接单
            </Button>
            <Button variant="destructive" :disabled="updateLoading" @click="handleReject">
              <Close class="h-4 w-4 mr-1" />
              拒单
            </Button>
          </div>
          <Button v-else variant="outline" @click="closeDialog">关闭</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <Dialog v-model:open="confirmDialogVisible">
      <DialogContent class="sm:max-w-[400px]">
        <DialogHeader>
          <DialogTitle>{{ confirmDialogConfig?.title }}</DialogTitle>
          <DialogDescription>{{ confirmDialogConfig?.message }}</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" @click="confirmDialogVisible = false">取消</Button>
          <Button @click="handleConfirmConfirm" :disabled="updateLoading">确定</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>

<style scoped>
.merchant-orders {
  padding: 0;
}

.orders-card {
  border-radius: 12px;
}
</style>

﻿﻿﻿<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue'
import { toast } from 'sonner'
import { Eye, Check, X, Search, Truck, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, RefreshCw, AlertCircle, Van } from 'lucide-vue-next'
import ProductTypeTag from '@/components/ProductTypeTag.vue'
import ImageGallery from '@/components/ImageGallery.vue'
import VideoPlayer from '@/components/VideoPlayer.vue'
import {
  getMerchantProductOrders,
  updateProductOrderStatus,
  updateProductOrderLogistics,
  type ProductOrder
} from '@/api/merchant'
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
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'

const {
  keyword,
  filters,
  debouncedKeyword,
  setKeyword,
  setFilter,
  removeFilter,
  clearFilters
} = useSearch(300)

const {
  page,
  pageSize,
  total,
  setTotal,
  setPageSize,
  setPage
} = usePagination(1, 10)

const {
  data: orders,
  loading,
  error,
  execute: fetchOrders
} = useAsync<ProductOrder[]>(async () => {
  try {
    const data = await getMerchantProductOrders()
    return data
  } catch (err) {
    toast.error('获取商品订单列表失败')
    return []
  }
}, [])

const dialogVisible = ref(false)
const currentOrder = ref<ProductOrder | null>(null)
const logisticsCompany = ref('')
const trackingNumber = ref('')
const logisticsDialogVisible = ref(false)
const dateRange = ref<{ start: string; end: string }>({ start: '', end: '' })
const confirmDialogVisible = ref(false)
const confirmDialogConfig = ref<{
  title: string
  message: string
  type: 'info' | 'warning' | 'success' | 'error'
  onConfirm: () => Promise<void>
} | null>(null)

const isLivePetOrder = computed(() => {
  return currentOrder.value?.orderType === 'live_pet'
})

const deliveryMethodText = computed(() => {
  const map: Record<string, string> = {
    'logistics': '专用物流',
    'pickup': '门店自提',
    'express': '快递配送'
  }
  return map[currentOrder.value?.deliveryMethod || ''] || currentOrder.value?.deliveryMethod || '-'
})

const petGenderText = computed(() => {
  return currentOrder.value?.petGender === 'female' ? '母' : currentOrder.value?.petGender === 'male' ? '公' : '-'
})

const logisticsCompanies = [
  { value: '顺丰速运', label: '顺丰速运' },
  { value: '圆通快递', label: '圆通快递' },
  { value: '中通快递', label: '中通快递' },
  { value: '韵达快递', label: '韵达快递' },
  { value: '申通快递', label: '申通快递' },
  { value: 'EMS', label: 'EMS' },
  { value: '京东物流', label: '京东物流' },
  { value: '菜鸟裹裹', label: '菜鸟裹裹' },
  { value: '宠物专用物流', label: '宠物专用物流' }
]

const statusOptions = [
  { value: 'all', label: '全部' },
  { value: 'pending', label: '待支付' },
  { value: 'paid', label: '已支付' },
  { value: 'shipped', label: '已发货' },
  { value: 'completed', label: '已完成' },
  { value: 'cancelled', label: '已取消' }
]

const orderTypeOptions = [
  { value: 'all', label: '全部类型' },
  { value: 'live_pet', label: '活体宠物' },
  { value: 'regular', label: '普通商品' }
]

const filteredOrders = computed(() => {
  if (!orders.value) return []

  let result = orders.value

  const statusFilter = filters.value.status
  if (statusFilter && statusFilter !== 'all') {
    result = result.filter(order => order.status === statusFilter)
  }

  const orderTypeFilter = filters.value.orderType
  if (orderTypeFilter && orderTypeFilter !== 'all') {
    result = result.filter(order => (order.orderType || 'regular') === orderTypeFilter)
  }

  if (debouncedKeyword.value) {
    const kw = debouncedKeyword.value.toLowerCase()
    result = result.filter(order =>
      order.id.toString().includes(kw) ||
      order.userName.toLowerCase().includes(kw) ||
      order.productName.toLowerCase().includes(kw) ||
      ((order as any).breedName || '').toLowerCase().includes(kw)
    )
  }

  if (dateRange.value.start && dateRange.value.end) {
    const startDate = new Date(dateRange.value.start)
    startDate.setHours(0, 0, 0, 0)
    const endDate = new Date(dateRange.value.end)
    endDate.setHours(23, 59, 59, 999)

    result = result.filter(order => {
      const orderDate = new Date(order.createTime)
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

watch(filteredOrders, (newVal) => {
  setTotal(newVal.length)
}, { immediate: true })

watch([debouncedKeyword, filters, dateRange], () => {
  setPage(1)
}, { deep: true })

watch(error, (newError) => {
  if (newError) {
    toast.error(`获取商品订单列表失败: ${newError.message}`)
  }
})

const getStatusType = (status: string) => {
  const map: Record<string, string> = {
    pending: 'warning',
    paid: 'default',
    shipped: 'secondary',
    completed: 'success',
    cancelled: 'destructive'
  }
  return map[status] || 'secondary'
}

const getStatusText = (status: string) => {
  const map: Record<string, string> = {
    pending: '待支付',
    paid: '已支付',
    shipped: '已发货',
    completed: '已完成',
    cancelled: '已取消'
  }
  return map[status] || status
}

const getStatusClass = (status: string) => {
  const map: Record<string, string> = {
    pending: 'bg-yellow-100 text-yellow-800 hover:bg-yellow-100',
    paid: 'bg-blue-100 text-blue-800 hover:bg-blue-100',
    shipped: 'bg-cyan-100 text-cyan-800 hover:bg-cyan-100',
    completed: 'bg-green-100 text-green-800 hover:bg-green-100',
    cancelled: 'bg-red-100 text-red-800 hover:bg-red-100'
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

const handleViewDetail = (row: ProductOrder) => {
  currentOrder.value = { ...row }
  dialogVisible.value = true
}

const handleShip = (row: ProductOrder) => {
  currentOrder.value = { ...row }
  logisticsCompany.value = row.logisticsCompany || ''
  trackingNumber.value = row.trackingNumber || ''
  logisticsDialogVisible.value = true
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

const handleConfirmShip = async () => {
  if (!currentOrder.value) return

  if (!logisticsCompany.value) {
    toast.warning('请选择物流公司')
    return
  }
  if (!trackingNumber.value) {
    toast.warning('请输入物流单号')
    return
  }

  showConfirmDialog({
    title: '发货确认',
    message: `确认发货？物流公司：${logisticsCompany.value}，物流单号：${trackingNumber.value}`,
    type: 'info',
    onConfirm: async () => {
      try {
        await updateProductOrderLogistics(
          currentOrder.value!.id,
          logisticsCompany.value,
          trackingNumber.value
        )
        await updateProductOrderStatus(currentOrder.value!.id, 'shipped')
        toast.success('发货成功')
        logisticsDialogVisible.value = false
        dialogVisible.value = false
        fetchOrders()
      } catch (error) {
        toast.error('发货失败，请重试')
      }
    }
  })
}

const handleComplete = async (row: ProductOrder) => {
  showConfirmDialog({
    title: '完成确认',
    message: '确认将该订单标记为已完成？',
    type: 'success',
    onConfirm: async () => {
      try {
        await updateProductOrderStatus(row.id, 'completed')
        toast.success('订单已完成')
        fetchOrders()
      } catch (error) {
        toast.error('操作失败，请重试')
      }
    }
  })
}

const handleCancel = async (row: ProductOrder) => {
  showConfirmDialog({
    title: '取消订单',
    message: '确定要取消该订单吗？',
    type: 'warning',
    onConfirm: async () => {
      try {
        await updateProductOrderStatus(row.id, 'cancelled')
        toast.success('订单已取消')
        fetchOrders()
      } catch (error) {
        toast.error('操作失败，请重试')
      }
    }
  })
}

const closeDialog = () => {
  dialogVisible.value = false
  currentOrder.value = null
}

const handleSizeChange = (val: number) => {
  setPageSize(val)
}

const handlePageChange = (val: number) => {
  setPage(val)
}

const handleSearch = () => {
  setPage(1)
}

const handleStatusChange = (val: string) => {
  if (val === 'all') {
    removeFilter('status')
  } else {
    setFilter('status', val)
  }
}

const handleOrderTypeChange = (val: string) => {
  if (val === 'all') {
    removeFilter('orderType')
  } else {
    setFilter('orderType', val)
  }
}

const handleReset = () => {
  setKeyword('')
  clearFilters()
  dateRange.value = { start: '', end: '' }
  setPage(1)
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

const formatPrice = (price: number) => {
  return `¥${(price || 0).toFixed(2)}`
}

onMounted(() => {
  fetchOrders()
})
</script>

<template>
  <div class="merchant-product-orders">
    <Card class="orders-card">
      <CardHeader class="pb-4">
        <div class="flex flex-wrap justify-between items-center gap-4">
          <CardTitle class="text-lg font-semibold">商品订单管理</CardTitle>
          <div class="flex flex-wrap items-center gap-3">
            <div class="relative">
              <Search class="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                v-model="keyword"
                placeholder="搜索订单编号/用户名称/商品名称"
                class="w-[260px] pl-9"
                @keyup.enter="handleSearch"
              />
            </div>
            <Select :model-value="filters.status || 'all'" @update:model-value="handleStatusChange">
              <SelectTrigger class="w-[140px]">
                <SelectValue placeholder="订单状态" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem v-for="item in statusOptions" :key="item.value" :value="item.value">
                  {{ item.label }}
                </SelectItem>
              </SelectContent>
            </Select>
            <Select :model-value="filters.orderType || 'all'" @update:model-value="handleOrderTypeChange">
              <SelectTrigger class="w-[140px]">
                <SelectValue placeholder="订单类型" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem v-for="item in orderTypeOptions" :key="item.value" :value="item.value">
                  {{ item.label }}
                </SelectItem>
              </SelectContent>
            </Select>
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
            <Button variant="outline" size="icon" @click="handleReset">
              <RefreshCw class="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardHeader>

      <CardContent>
        <div v-if="loading" class="flex justify-center py-8">
          <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>

        <div v-else-if="error" class="text-center py-8">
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
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">商品名称</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">品种信息</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">数量</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">配送方式</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">总价</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">状态</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">下单时间</th>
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
                <td class="py-3 px-4 text-sm text-gray-700">{{ order.productName }}</td>
                <td class="py-3 px-4 text-sm text-gray-700">
                  <span v-if="order.orderType === 'live_pet'">{{ (order as any).breedName || '-' }}</span>
                  <span v-else>-</span>
                </td>
                <td class="py-3 px-4 text-sm text-gray-700 text-center">{{ order.quantity }}</td>
                <td class="py-3 px-4 text-sm text-gray-700">{{ getDeliveryMethodText((order as any).deliveryMethod) }}</td>
                <td class="py-3 px-4 text-sm font-medium text-red-600">{{ formatPrice(order.totalPrice) }}</td>
                <td class="py-3 px-4">
                  <Badge :variant="getStatusType(order.status) as any" :class="getStatusClass(order.status)">
                    {{ getStatusText(order.status) }}
                  </Badge>
                </td>
                <td class="py-3 px-4 text-sm text-gray-700">{{ formatDate(order.createTime) }}</td>
                <td class="py-3 px-4">
                  <div class="flex items-center gap-2">
                    <Button
                      v-if="order.status === 'paid'"
                      variant="link"
                      size="sm"
                      class="h-auto p-0 text-primary"
                      @click="handleShip(order)"
                    >
                      <Truck class="h-4 w-4 mr-1" />
                      发货
                    </Button>
                    <Button
                      v-if="order.status === 'shipped'"
                      variant="link"
                      size="sm"
                      class="h-auto p-0 text-green-600"
                      @click="handleComplete(order)"
                    >
                      <Check class="h-4 w-4 mr-1" />
                      完成
                    </Button>
                    <Button
                      v-if="order.status === 'pending' || order.status === 'paid'"
                      variant="link"
                      size="sm"
                      class="h-auto p-0 text-red-600"
                      @click="handleCancel(order)"
                    >
                      <X class="h-4 w-4 mr-1" />
                      取消
                    </Button>
                    <Button
                      variant="link"
                      size="sm"
                      class="h-auto p-0 text-gray-600"
                      @click="handleViewDetail(order)"
                    >
                      <Eye class="h-4 w-4 mr-1" />
                      详情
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
                <SelectItem value="100">100</SelectItem>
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
      <DialogContent class="sm:max-w-[750px]" @close="closeDialog">
        <DialogHeader>
          <DialogTitle>订单详情</DialogTitle>
        </DialogHeader>

        <div v-if="currentOrder" class="space-y-4">
          <div class="border-b border-gray-200 pb-4">
            <h3 class="text-sm font-semibold text-primary mb-3">基本信息</h3>
            <div class="grid grid-cols-2 gap-3">
              <div class="grid grid-cols-[100px_1fr] gap-2 items-center">
                <Label class="text-gray-500">订单编号</Label>
                <span class="text-sm">{{ currentOrder.id }}</span>
              </div>
              <div class="grid grid-cols-[100px_1fr] gap-2 items-center">
                <Label class="text-gray-500">订单类型</Label>
                <ProductTypeTag :type="currentOrder.orderType || 'regular'" />
              </div>
              <div class="grid grid-cols-[100px_1fr] gap-2 items-center">
                <Label class="text-gray-500">用户名称</Label>
                <span class="text-sm">{{ currentOrder.userName }}</span>
              </div>
              <div class="grid grid-cols-[100px_1fr] gap-2 items-center">
                <Label class="text-gray-500">商品名称</Label>
                <span class="text-sm">{{ currentOrder.productName }}</span>
              </div>
              <div class="grid grid-cols-[100px_1fr] gap-2 items-center">
                <Label class="text-gray-500">商品数量</Label>
                <span class="text-sm">{{ currentOrder.quantity }}</span>
              </div>
              <div class="grid grid-cols-[100px_1fr] gap-2 items-center">
                <Label class="text-gray-500">订单总价</Label>
                <span class="text-sm font-medium text-red-600">{{ formatPrice(currentOrder.totalPrice) }}</span>
              </div>
              <div class="grid grid-cols-[100px_1fr] gap-2 items-center">
                <Label class="text-gray-500">配送方式</Label>
                <span class="text-sm">{{ deliveryMethodText }}</span>
              </div>
              <div class="grid grid-cols-[100px_1fr] gap-2 items-center">
                <Label class="text-gray-500">订单状态</Label>
                <Badge :variant="getStatusType(currentOrder.status) as any" :class="getStatusClass(currentOrder.status)">
                  {{ getStatusText(currentOrder.status) }}
                </Badge>
              </div>
              <div class="grid grid-cols-[100px_1fr] gap-2 items-center col-span-2">
                <Label class="text-gray-500">下单时间</Label>
                <span class="text-sm">{{ formatDate(currentOrder.createTime) }}</span>
              </div>
            </div>
          </div>

          <template v-if="isLivePetOrder">
            <div class="border-b border-gray-200 pb-4">
              <h3 class="text-sm font-semibold text-primary mb-3">活体宠物信息</h3>
              <div class="grid grid-cols-2 gap-3">
                <div class="grid grid-cols-[100px_1fr] gap-2 items-center">
                  <Label class="text-gray-500">品种名称</Label>
                  <span class="text-sm">{{ (currentOrder as any).breedName || '-' }}</span>
                </div>
                <div class="grid grid-cols-[100px_1fr] gap-2 items-center">
                  <Label class="text-gray-500">宠物性别</Label>
                  <span class="text-sm">{{ petGenderText }}</span>
                </div>
                <div class="grid grid-cols-[100px_1fr] gap-2 items-center">
                  <Label class="text-gray-500">出生日期</Label>
                  <span class="text-sm">{{ (currentOrder as any).petBirthDate ? formatDate((currentOrder as any).petBirthDate) : '-' }}</span>
                </div>
                <div class="grid grid-cols-[100px_1fr] gap-2 items-center">
                  <Label class="text-gray-500">体重</Label>
                  <span class="text-sm">{{ (currentOrder as any).petWeight ? (currentOrder as any).petWeight + 'kg' : '-' }}</span>
                </div>
              </div>
            </div>

            <div v-if="(currentOrder as any).actualPhotos && (currentOrder as any).actualPhotos.length > 0" class="border-b border-gray-200 pb-4">
              <h3 class="text-sm font-semibold text-primary mb-3">宠物照片</h3>
              <ImageGallery :images="(currentOrder as any).actualPhotos" />
            </div>

            <div v-if="(currentOrder as any).petVideo" class="border-b border-gray-200 pb-4">
              <h3 class="text-sm font-semibold text-primary mb-3">宠物视频</h3>
              <VideoPlayer :video-url="(currentOrder as any).petVideo" />
            </div>

            <div v-if="(currentOrder as any).healthRecords && (currentOrder as any).healthRecords.length > 0" class="border-b border-gray-200 pb-4">
              <h3 class="text-sm font-semibold text-primary mb-3">健康档案</h3>
              <div class="space-y-2">
                <Alert v-for="(record, index) in (currentOrder as any).healthRecords" :key="index" class="bg-green-50 border-green-200">
                  <AlertTitle>{{ record.title || '健康记录' }}</AlertTitle>
                  <AlertDescription>{{ record.content }}</AlertDescription>
                </Alert>
              </div>
            </div>

            <Alert v-if="(currentOrder as any).specialNotes" class="bg-yellow-50 border-yellow-200">
              <AlertTitle>活体宠物配送注意事项</AlertTitle>
              <AlertDescription>{{ (currentOrder as any).specialNotes }}</AlertDescription>
            </Alert>
          </template>

          <div v-if="currentOrder.logisticsCompany || currentOrder.trackingNumber" class="border-b border-gray-200 pb-4">
            <h3 class="text-sm font-semibold text-primary mb-3">物流信息</h3>
            <div class="grid grid-cols-2 gap-3">
              <div v-if="currentOrder.logisticsCompany" class="grid grid-cols-[100px_1fr] gap-2 items-center">
                <Label class="text-gray-500">物流公司</Label>
                <span class="text-sm">{{ currentOrder.logisticsCompany }}</span>
              </div>
              <div v-if="currentOrder.trackingNumber" class="grid grid-cols-[100px_1fr] gap-2 items-center">
                <Label class="text-gray-500">物流单号</Label>
                <span class="text-sm">{{ currentOrder.trackingNumber }}</span>
              </div>
            </div>
          </div>

          <div v-if="currentOrder.receiverName || currentOrder.phone || currentOrder.address">
            <h3 class="text-sm font-semibold text-primary mb-3">收货信息</h3>
            <div class="grid grid-cols-2 gap-3">
              <div v-if="currentOrder.receiverName" class="grid grid-cols-[100px_1fr] gap-2 items-center">
                <Label class="text-gray-500">收货人</Label>
                <span class="text-sm">{{ currentOrder.receiverName }}</span>
              </div>
              <div v-if="currentOrder.phone" class="grid grid-cols-[100px_1fr] gap-2 items-center">
                <Label class="text-gray-500">联系电话</Label>
                <span class="text-sm">{{ currentOrder.phone }}</span>
              </div>
              <div v-if="currentOrder.address" class="grid grid-cols-[100px_1fr] gap-2 items-center col-span-2">
                <Label class="text-gray-500">收货地址</Label>
                <span class="text-sm">{{ currentOrder.address }}</span>
              </div>
            </div>
          </div>
        </div>

        <DialogFooter>
          <div class="flex gap-2">
            <Button
              v-if="currentOrder && currentOrder.status === 'paid'"
              class="bg-primary"
              @click="handleShip(currentOrder)"
            >
              <Van class="h-4 w-4 mr-1" />
              去发货
            </Button>
            <Button variant="outline" @click="closeDialog">关闭</Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <Dialog v-model:open="logisticsDialogVisible">
      <DialogContent class="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>填写物流信息</DialogTitle>
        </DialogHeader>

        <div class="space-y-4">
          <div class="grid grid-cols-[100px_1fr] gap-2 items-center">
            <Label class="text-gray-500">订单编号</Label>
            <span class="text-sm">{{ currentOrder?.id }}</span>
          </div>
          <div class="grid grid-cols-[100px_1fr] gap-2 items-center">
            <Label class="text-gray-500">商品名称</Label>
            <span class="text-sm">{{ currentOrder?.productName }}</span>
          </div>
          <div class="grid grid-cols-[100px_1fr] gap-2 items-center">
            <Label class="text-gray-500">物流公司</Label>
            <Select v-model="logisticsCompany">
              <SelectTrigger class="w-full">
                <SelectValue placeholder="请选择物流公司" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem v-for="item in logisticsCompanies" :key="item.value" :value="item.value">
                  {{ item.label }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="grid grid-cols-[100px_1fr] gap-2 items-center">
            <Label class="text-gray-500">物流单号</Label>
            <Input
              v-model="trackingNumber"
              placeholder="请输入物流单号"
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" @click="logisticsDialogVisible = false">取消</Button>
          <Button class="bg-primary" @click="handleConfirmShip">
            <Van class="h-4 w-4 mr-1" />
            确认发货
          </Button>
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
          <Button @click="handleConfirmConfirm">确定</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>

<style scoped>
.merchant-product-orders {
  padding: 0;
}

.orders-card {
  border-radius: 12px;
}
</style>

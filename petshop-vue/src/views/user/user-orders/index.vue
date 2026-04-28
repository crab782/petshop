<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { toast } from 'sonner'
import { Search, Trash2, RefreshCw, Truck, MapPin, FileText, Ticket, ChevronDown, X, AlertCircle } from 'lucide-vue-next'
import QRCode from 'qrcode.vue'
import ProductTypeTag from '@/components/ProductTypeTag.vue'
import { Card, CardHeader, CardContent } from '@/components/ui/card'
import Button from '@/components/ui/button/Button.vue'
import Badge from '@/components/ui/badge/Badge.vue'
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
import Alert from '@/components/ui/alert/Alert.vue'
import AlertTitle from '@/components/ui/alert/AlertTitle.vue'
import AlertDescription from '@/components/ui/alert/AlertDescription.vue'
import {
  getProductOrders,
  getUserAppointments,
  cancelAppointment,
  cancelOrder,
  deleteOrder,
  batchCancelOrders,
  batchDeleteOrders,
  type ProductOrder,
  type Appointment
} from '@/api/user'

const router = useRouter()

const activeTab = ref('product')
const productLoading = ref(false)
const appointmentLoading = ref(false)
const productOrders = ref<ProductOrder[]>([])
const appointments = ref<Appointment[]>([])

const productStatusFilter = ref('')
const appointmentStatusFilter = ref('')
const orderTypeFilter = ref('')
const categoryFilter = ref('')
const tradeModeFilter = ref('')
const deliveryMethodFilter = ref('')
const dateRangeStart = ref('')
const dateRangeEnd = ref('')
const searchKeyword = ref('')
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)

const selectedProductOrders = ref<number[]>([])
const selectedAppointments = ref<number[]>([])

const qrCodeDialogVisible = ref(false)
const currentQrCodeData = ref('')
const confirmDialogVisible = ref(false)
const confirmDialogAction = ref<(() => Promise<void>) | null>(null)
const confirmDialogTitle = ref('')
const confirmDialogMessage = ref('')

const productStatusOptions = [
  { label: '全部状态', value: '' },
  { label: '待支付', value: 'pending' },
  { label: '已支付', value: 'paid' },
  { label: '已发货', value: 'shipped' },
  { label: '已完成', value: 'completed' },
  { label: '已取消', value: 'cancelled' }
]

const appointmentStatusOptions = [
  { label: '全部状态', value: '' },
  { label: '待确认', value: 'pending' },
  { label: '已确认', value: 'confirmed' },
  { label: '已完成', value: 'completed' },
  { label: '已取消', value: 'cancelled' }
]

const orderTypeOptions = [
  { label: '全部类型', value: '' },
  { label: '活体宠物', value: 'live_pet' },
  { label: '普通商品', value: 'regular' }
]

const categoryOptions = [
  { label: '全部商品分类', value: '' },
  { label: '宠物食品', value: 'food' },
  { label: '宠物用品', value: 'supplies' },
  { label: '宠物医疗', value: 'medical' },
  { label: '宠物服务', value: 'service' },
  { label: '宠物玩具', value: 'toy' },
  { label: '宠物服饰', value: 'clothing' },
  { label: '宠物清洁', value: 'cleaning' }
]

const tradeModeOptions = [
  { label: '全部交易模式', value: '' },
  { label: '零售', value: 'retail' },
  { label: '批发', value: 'wholesale' },
  { label: '拍卖', value: 'auction' },
  { label: '众筹', value: 'crowdfunding' }
]

const deliveryMethodOptions = [
  { label: '全部交付方式', value: '' },
  { label: '专用物流', value: 'logistics' },
  { label: '门店自提', value: 'pickup' },
  { label: '快递配送', value: 'express' }
]

const tradeModeText = (mode: string) => {
  const map: Record<string, string> = {
    'retail': '零售',
    'wholesale': '批发',
    'auction': '拍卖',
    'crowdfunding': '众筹'
  }
  return map[mode] || '-'
}

const tradeModeBadgeVariant = (mode: string): 'default' | 'secondary' | 'destructive' | 'outline' => {
  const map: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
    'retail': 'default',
    'wholesale': 'secondary',
    'auction': 'outline',
    'crowdfunding': 'outline'
  }
  return map[mode] || 'outline'
}

const categoryText = (category: string) => {
  const map: Record<string, string> = {
    'food': '宠物食品',
    'supplies': '宠物用品',
    'medical': '宠物医疗',
    'service': '宠物服务',
    'toy': '宠物玩具',
    'clothing': '宠物服饰',
    'cleaning': '宠物清洁'
  }
  return map[category] || category || '-'
}

const deliveryMethodIcon = (method: string) => {
  if (method === 'logistics') return Truck
  if (method === 'pickup') return MapPin
  if (method === 'express') return FileText
  return Truck
}

const productStatusBadgeVariant = (status: string): 'default' | 'secondary' | 'destructive' | 'outline' => {
  const map: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
    'pending': 'outline',
    'paid': 'default',
    'shipped': 'secondary',
    'completed': 'secondary',
    'cancelled': 'destructive'
  }
  return map[status] || 'outline'
}

const productStatusText = (status: string) => {
  const map: Record<string, string> = {
    'pending': '待支付',
    'paid': '已支付',
    'shipped': '已发货',
    'completed': '已完成',
    'cancelled': '已取消'
  }
  return map[status] || status
}

const productStatusColor = (status: string) => {
  const map: Record<string, string> = {
    'pending': 'text-yellow-600 bg-yellow-50',
    'paid': 'text-blue-600 bg-blue-50',
    'shipped': 'text-gray-600 bg-gray-50',
    'completed': 'text-green-600 bg-green-50',
    'cancelled': 'text-red-600 bg-red-50'
  }
  return map[status] || 'text-gray-600 bg-gray-50'
}

const appointmentStatusBadgeVariant = (status: string): 'default' | 'secondary' | 'destructive' | 'outline' => {
  const map: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
    'pending': 'outline',
    'confirmed': 'default',
    'completed': 'secondary',
    'cancelled': 'outline'
  }
  return map[status] || 'outline'
}

const appointmentStatusText = (status: string) => {
  const map: Record<string, string> = {
    'pending': '待确认',
    'confirmed': '已确认',
    'completed': '已完成',
    'cancelled': '已取消'
  }
  return map[status] || status
}

const deliveryMethodText = (method: string) => {
  const map: Record<string, string> = {
    'logistics': '专用物流',
    'pickup': '门店自提',
    'express': '快递配送'
  }
  return map[method] || method || '-'
}

const filteredProductOrders = computed(() => {
  let list = [...productOrders.value]

  if (productStatusFilter.value) {
    list = list.filter(item => item.status === productStatusFilter.value)
  }

  if (orderTypeFilter.value) {
    list = list.filter(item => {
      const orderType = item.orderType || 'regular'
      return orderType === orderTypeFilter.value
    })
  }

  if (categoryFilter.value) {
    list = list.filter(item => item.category === categoryFilter.value)
  }

  if (tradeModeFilter.value) {
    list = list.filter(item => item.tradeMode === tradeModeFilter.value)
  }

  if (deliveryMethodFilter.value) {
    list = list.filter(item => item.deliveryMethod === deliveryMethodFilter.value)
  }

  if (searchKeyword.value) {
    const keyword = searchKeyword.value.toLowerCase()
    list = list.filter(item =>
      item.productName?.toLowerCase().includes(keyword) ||
      item.merchantName?.toLowerCase().includes(keyword) ||
      (item.breedName && item.breedName.toLowerCase().includes(keyword))
    )
  }

  if (dateRangeStart.value && dateRangeEnd.value) {
    const startDate = new Date(dateRangeStart.value)
    const endDate = new Date(dateRangeEnd.value)
    endDate.setHours(23, 59, 59, 999)
    list = list.filter(item => {
      const orderDate = new Date(item.orderTime)
      return orderDate >= startDate && orderDate <= endDate
    })
  }

  return list
})

const filteredAppointments = computed(() => {
  let list = [...appointments.value]

  if (appointmentStatusFilter.value) {
    list = list.filter(item => item.status === appointmentStatusFilter.value)
  }

  if (searchKeyword.value) {
    const keyword = searchKeyword.value.toLowerCase()
    list = list.filter(item =>
      item.serviceName?.toLowerCase().includes(keyword) ||
      item.merchantName?.toLowerCase().includes(keyword)
    )
  }

  if (dateRangeStart.value && dateRangeEnd.value) {
    const startDate = new Date(dateRangeStart.value)
    const endDate = new Date(dateRangeEnd.value)
    endDate.setHours(23, 59, 59, 999)
    list = list.filter(item => {
      const appointmentDate = new Date(item.appointmentTime)
      return appointmentDate >= startDate && appointmentDate <= endDate
    })
  }

  return list
})

const fetchProductOrders = async () => {
  productLoading.value = true
  try {
    const params: Record<string, unknown> = {}
    if (productStatusFilter.value) {
      params.status = productStatusFilter.value
    }
    if (searchKeyword.value) {
      params.keyword = searchKeyword.value
    }
    if (dateRangeStart.value) {
      params.startDate = new Date(dateRangeStart.value).toISOString()
    }
    if (dateRangeEnd.value) {
      params.endDate = new Date(dateRangeEnd.value).toISOString()
    }
    params.page = currentPage.value
    params.pageSize = pageSize.value
    const res = await getProductOrders(params)
    if (res && Array.isArray(res.data)) {
      productOrders.value = res.data
      total.value = res.total || res.data.length
    } else if (Array.isArray(res)) {
      productOrders.value = res
      total.value = res.length
    } else {
      productOrders.value = []
      total.value = 0
    }
  } catch (error) {
    console.error('获取商品订单失败:', error)
    toast.error('获取商品订单失败，请稍后重试')
  } finally {
    productLoading.value = false
  }
}

const fetchAppointments = async () => {
  appointmentLoading.value = true
  try {
    const params: Record<string, unknown> = {}
    if (appointmentStatusFilter.value) {
      params.status = appointmentStatusFilter.value
    }
    if (searchKeyword.value) {
      params.keyword = searchKeyword.value
    }
    if (dateRangeStart.value) {
      params.startDate = new Date(dateRangeStart.value).toISOString()
    }
    if (dateRangeEnd.value) {
      params.endDate = new Date(dateRangeEnd.value).toISOString()
    }
    params.page = currentPage.value
    params.pageSize = pageSize.value
    const res = await getUserAppointments(params)
    if (res && Array.isArray(res.data)) {
      appointments.value = res.data
    } else if (Array.isArray(res)) {
      appointments.value = res
    } else {
      appointments.value = []
    }
  } catch (error) {
    console.error('获取服务预约订单失败:', error)
    toast.error('获取服务预约订单失败，请稍后重试')
  } finally {
    appointmentLoading.value = false
  }
}

const handleSearch = () => {
  currentPage.value = 1
}

const handleReset = () => {
  productStatusFilter.value = ''
  appointmentStatusFilter.value = ''
  orderTypeFilter.value = ''
  categoryFilter.value = ''
  tradeModeFilter.value = ''
  deliveryMethodFilter.value = ''
  dateRangeStart.value = ''
  dateRangeEnd.value = ''
  searchKeyword.value = ''
  currentPage.value = 1
}

const toggleProductSelection = (id: number) => {
  const index = selectedProductOrders.value.indexOf(id)
  if (index > -1) {
    selectedProductOrders.value.splice(index, 1)
  } else {
    selectedProductOrders.value.push(id)
  }
}

const toggleAppointmentSelection = (id: number) => {
  const index = selectedAppointments.value.indexOf(id)
  if (index > -1) {
    selectedAppointments.value.splice(index, 1)
  } else {
    selectedAppointments.value.push(id)
  }
}

const toggleAllProductSelection = () => {
  if (selectedProductOrders.value.length === filteredProductOrders.value.length) {
    selectedProductOrders.value = []
  } else {
    selectedProductOrders.value = filteredProductOrders.value.map(item => item.id)
  }
}

const toggleAllAppointmentSelection = () => {
  if (selectedAppointments.value.length === filteredAppointments.value.length) {
    selectedAppointments.value = []
  } else {
    selectedAppointments.value = filteredAppointments.value.map(item => item.id)
  }
}

const handleViewProductOrder = (orderId: number) => {
  router.push(`/user/orders/detail/${orderId}`)
}

const handleViewQrCode = (row: ProductOrder) => {
  const qrData = JSON.stringify({
    orderId: row.id,
    orderNo: row.orderNo || `ORDER${row.id}`,
    type: 'verification',
    timestamp: new Date().getTime()
  })
  currentQrCodeData.value = qrData
  qrCodeDialogVisible.value = true
}

const handleViewAppointment = (appointmentId: number) => {
  router.push(`/user/appointments/${appointmentId}`)
}

const showConfirmDialog = (title: string, message: string, action: () => Promise<void>) => {
  confirmDialogTitle.value = title
  confirmDialogMessage.value = message
  confirmDialogAction.value = action
  confirmDialogVisible.value = true
}

const handleConfirmAction = async () => {
  if (confirmDialogAction.value) {
    await confirmDialogAction.value()
  }
  confirmDialogVisible.value = false
}

const handleCancelProductOrder = async (orderId: number) => {
  showConfirmDialog('确认取消订单', '确定要取消该订单吗？', async () => {
    try {
      await cancelOrder(orderId)
      toast.success('订单已取消')
      fetchProductOrders()
    } catch {
      toast.error('取消订单失败')
    }
  })
}

const handleCancelAppointment = async (appointmentId: number) => {
  showConfirmDialog('确认取消预约', '确定要取消该预约吗？', async () => {
    try {
      await cancelAppointment(appointmentId)
      toast.success('预约已取消')
      fetchAppointments()
    } catch {
      toast.error('取消预约失败')
    }
  })
}

const handleDeleteProductOrder = async (orderId: number) => {
  showConfirmDialog('确认删除订单', '确定要删除该订单吗？', async () => {
    try {
      await deleteOrder(orderId)
      toast.success('订单已删除')
      fetchProductOrders()
    } catch {
      toast.error('删除订单失败')
    }
  })
}

const handleBatchCancel = async () => {
  const ids = activeTab.value === 'product' ? selectedProductOrders.value : selectedAppointments.value
  if (ids.length === 0) {
    toast.warning('请选择要取消的订单')
    return
  }

  showConfirmDialog('确认批量取消', `确定要取消选中的 ${ids.length} 个订单吗？`, async () => {
    try {
      if (activeTab.value === 'product') {
        await batchCancelOrders(ids)
        selectedProductOrders.value = []
        fetchProductOrders()
      } else {
        for (const id of ids) {
          await cancelAppointment(id)
        }
        selectedAppointments.value = []
        fetchAppointments()
      }
      toast.success('批量取消成功')
    } catch {
      toast.error('批量取消失败')
    }
  })
}

const handleBatchDelete = async () => {
  const ids = activeTab.value === 'product' ? selectedProductOrders.value : selectedAppointments.value
  if (ids.length === 0) {
    toast.warning('请选择要删除的订单')
    return
  }

  showConfirmDialog('确认批量删除', `确定要删除选中的 ${ids.length} 个订单吗？`, async () => {
    try {
      if (activeTab.value === 'product') {
        await batchDeleteOrders(ids)
        selectedProductOrders.value = []
        fetchProductOrders()
        toast.success('批量删除成功')
      } else {
        toast.warning('预约订单暂不支持批量删除')
      }
    } catch {
      toast.error('批量删除失败')
    }
  })
}

const canCancelProductOrder = (status: string) => {
  return status === 'pending'
}

const canCancelAppointment = (status: string) => {
  return status === 'pending'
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

onMounted(() => {
  fetchProductOrders()
  fetchAppointments()
})
</script>

<template>
  <div class="user-orders p-5">
    <Card>
      <CardHeader class="border-b">
        <div class="flex justify-between items-center">
          <span class="text-lg font-bold">我的订单</span>
        </div>
      </CardHeader>
      <CardContent class="pt-6">
        <div class="filter-section mb-5 pb-4 border-b border-gray-200">
          <div class="flex flex-wrap gap-4 items-end">
            <div class="flex flex-col gap-1.5">
              <label class="text-sm font-medium text-gray-700">关键词</label>
              <div class="relative">
                <Input
                  v-model="searchKeyword"
                  placeholder="搜索商品/服务/商家"
                  class="w-[200px] pl-9"
                  @keyup.enter="handleSearch"
                />
                <Search class="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              </div>
            </div>

            <div class="flex flex-col gap-1.5">
              <label class="text-sm font-medium text-gray-700">开始日期</label>
              <Input
                v-model="dateRangeStart"
                type="date"
                class="w-[150px]"
              />
            </div>

            <div class="flex flex-col gap-1.5">
              <label class="text-sm font-medium text-gray-700">结束日期</label>
              <Input
                v-model="dateRangeEnd"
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

        <div class="order-tabs">
          <div class="flex border-b border-gray-200 mb-5">
            <button
              class="px-6 py-3 text-sm font-medium transition-colors relative"
              :class="activeTab === 'product' ? 'text-primary border-b-2 border-primary' : 'text-gray-500 hover:text-gray-700'"
              @click="activeTab = 'product'"
            >
              商品订单
            </button>
            <button
              class="px-6 py-3 text-sm font-medium transition-colors relative"
              :class="activeTab === 'appointment' ? 'text-primary border-b-2 border-primary' : 'text-gray-500 hover:text-gray-700'"
              @click="activeTab = 'appointment'"
            >
              服务预约
            </button>
          </div>

          <div v-show="activeTab === 'product'">
            <div v-if="selectedProductOrders.length > 0" class="batch-actions flex items-center gap-3 mb-4 p-3 bg-gray-50 rounded">
              <span class="text-sm text-gray-600">已选择 {{ selectedProductOrders.length }} 项</span>
              <Button variant="outline" size="sm" @click="handleBatchCancel">
                <RefreshCw class="h-4 w-4 mr-1" />
                批量取消
              </Button>
              <Button variant="destructive" size="sm" @click="handleBatchDelete">
                <Trash2 class="h-4 w-4 mr-1" />
                批量删除
              </Button>
            </div>

            <div class="flex flex-wrap gap-4 mb-4">
              <div class="flex flex-col gap-1.5">
                <label class="text-sm font-medium text-gray-700">订单类型</label>
                <Select v-model="orderTypeFilter">
                  <SelectTrigger class="w-[120px]">
                    <SelectValue placeholder="全部类型" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem v-for="item in orderTypeOptions" :key="item.value" :value="item.value">
                      {{ item.label }}
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div class="flex flex-col gap-1.5">
                <label class="text-sm font-medium text-gray-700">商品分类</label>
                <Select v-model="categoryFilter">
                  <SelectTrigger class="w-[140px]">
                    <SelectValue placeholder="全部商品分类" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem v-for="item in categoryOptions" :key="item.value" :value="item.value">
                      {{ item.label }}
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div class="flex flex-col gap-1.5">
                <label class="text-sm font-medium text-gray-700">交易模式</label>
                <Select v-model="tradeModeFilter">
                  <SelectTrigger class="w-[140px]">
                    <SelectValue placeholder="全部交易模式" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem v-for="item in tradeModeOptions" :key="item.value" :value="item.value">
                      {{ item.label }}
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div class="flex flex-col gap-1.5">
                <label class="text-sm font-medium text-gray-700">交付方式</label>
                <Select v-model="deliveryMethodFilter">
                  <SelectTrigger class="w-[140px]">
                    <SelectValue placeholder="全部交付方式" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem v-for="item in deliveryMethodOptions" :key="item.value" :value="item.value">
                      {{ item.label }}
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div class="flex flex-col gap-1.5">
                <label class="text-sm font-medium text-gray-700">订单状态</label>
                <Select v-model="productStatusFilter">
                  <SelectTrigger class="w-[120px]">
                    <SelectValue placeholder="全部状态" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem v-for="item in productStatusOptions" :key="item.value" :value="item.value">
                      {{ item.label }}
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div class="overflow-x-auto">
              <table class="w-full border-collapse">
                <thead>
                  <tr class="bg-gray-50 border-b border-gray-200">
                    <th class="w-12 px-3 py-3 text-center">
                      <input
                        type="checkbox"
                        :checked="selectedProductOrders.length === filteredProductOrders.length && filteredProductOrders.length > 0"
                        @change="toggleAllProductSelection"
                        class="w-4 h-4 rounded border-gray-300"
                      />
                    </th>
                    <th class="px-3 py-3 text-center text-sm font-medium text-gray-600">订单编号</th>
                    <th class="px-3 py-3 text-center text-sm font-medium text-gray-600">订单类型</th>
                    <th class="px-3 py-3 text-left text-sm font-medium text-gray-600">商品名称</th>
                    <th class="px-3 py-3 text-center text-sm font-medium text-gray-600">商家名称</th>
                    <th class="px-3 py-3 text-center text-sm font-medium text-gray-600">分类</th>
                    <th class="px-3 py-3 text-center text-sm font-medium text-gray-600">交易模式</th>
                    <th class="px-3 py-3 text-center text-sm font-medium text-gray-600">交付方式</th>
                    <th class="px-3 py-3 text-center text-sm font-medium text-gray-600">核销码</th>
                    <th class="px-3 py-3 text-center text-sm font-medium text-gray-600">总金额</th>
                    <th class="px-3 py-3 text-center text-sm font-medium text-gray-600">订单状态</th>
                    <th class="px-3 py-3 text-center text-sm font-medium text-gray-600">下单时间</th>
                    <th class="px-3 py-3 text-center text-sm font-medium text-gray-600">操作</th>
                  </tr>
                </thead>
                <tbody v-if="productLoading">
                  <tr>
                    <td colspan="13" class="px-3 py-12 text-center text-gray-500">
                      <div class="flex items-center justify-center gap-2">
                        <div class="animate-spin h-5 w-5 border-2 border-primary border-t-transparent rounded-full"></div>
                        加载中...
                      </div>
                    </td>
                  </tr>
                </tbody>
                <tbody v-else-if="filteredProductOrders.length === 0">
                  <tr>
                    <td colspan="13" class="px-3 py-12 text-center text-gray-500">
                      <div class="flex flex-col items-center gap-2">
                        <AlertCircle class="h-12 w-12 text-gray-300" />
                        <span>暂无商品订单</span>
                      </div>
                    </td>
                  </tr>
                </tbody>
                <tbody v-else>
                  <tr
                    v-for="row in filteredProductOrders"
                    :key="row.id"
                    class="border-b border-gray-100 hover:bg-gray-50 transition-colors"
                  >
                    <td class="w-12 px-3 py-3 text-center">
                      <input
                        type="checkbox"
                        :checked="selectedProductOrders.includes(row.id)"
                        @change="toggleProductSelection(row.id)"
                        class="w-4 h-4 rounded border-gray-300"
                      />
                    </td>
                    <td class="px-3 py-3 text-center text-sm">{{ row.id }}</td>
                    <td class="px-3 py-3 text-center">
                      <ProductTypeTag :type="row.orderType || 'regular'" />
                    </td>
                    <td class="px-3 py-3 text-sm max-w-[200px] truncate">{{ row.productName }}</td>
                    <td class="px-3 py-3 text-center text-sm max-w-[150px] truncate">{{ row.merchantName }}</td>
                    <td class="px-3 py-3 text-center">
                      <Badge variant="outline" class="text-xs">{{ categoryText(row.category) }}</Badge>
                    </td>
                    <td class="px-3 py-3 text-center">
                      <Badge :variant="tradeModeBadgeVariant(row.tradeMode || 'retail')" class="text-xs">
                        {{ tradeModeText(row.tradeMode || 'retail') }}
                      </Badge>
                    </td>
                    <td class="px-3 py-3 text-center">
                      <div class="flex items-center justify-center gap-1 text-sm">
                        <component :is="deliveryMethodIcon(row.deliveryMethod)" class="h-4 w-4 text-gray-400" />
                        <span>{{ deliveryMethodText(row.deliveryMethod) }}</span>
                      </div>
                    </td>
                    <td class="px-3 py-3 text-center">
                      <Button
                        v-if="row.deliveryMethod === 'pickup' && (row.status === 'paid' || row.status === 'shipped')"
                        variant="outline"
                        size="sm"
                        @click="handleViewQrCode(row)"
                      >
                        <Ticket class="h-4 w-4 mr-1" />
                        查看
                      </Button>
                      <span v-else class="text-gray-400">-</span>
                    </td>
                    <td class="px-3 py-3 text-center">
                      <span class="text-red-500 font-bold">¥{{ row.totalPrice?.toFixed(2) || '0.00' }}</span>
                    </td>
                    <td class="px-3 py-3 text-center">
                      <span :class="['px-2 py-1 rounded-full text-xs font-medium', productStatusColor(row.status)]">
                        {{ productStatusText(row.status) }}
                      </span>
                    </td>
                    <td class="px-3 py-3 text-center text-sm text-gray-600">{{ formatDate(row.orderTime) }}</td>
                    <td class="px-3 py-3 text-center">
                      <div class="flex items-center justify-center gap-1 flex-wrap">
                        <Button variant="outline" size="sm" @click="handleViewProductOrder(row.id)">详情</Button>
                        <Button
                          v-if="row.deliveryMethod === 'pickup' && (row.status === 'paid' || row.status === 'shipped')"
                          variant="outline"
                          size="sm"
                          @click="handleViewQrCode(row)"
                        >
                          核销码
                        </Button>
                        <Button
                          v-if="canCancelProductOrder(row.status)"
                          variant="outline"
                          size="sm"
                          class="text-yellow-600 border-yellow-300 hover:bg-yellow-50"
                          @click="handleCancelProductOrder(row.id)"
                        >
                          取消
                        </Button>
                        <Button
                          v-if="row.status === 'cancelled' || row.status === 'completed'"
                          variant="destructive"
                          size="sm"
                          @click="handleDeleteProductOrder(row.id)"
                        >
                          删除
                        </Button>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div v-show="activeTab === 'appointment'">
            <div v-if="selectedAppointments.length > 0" class="batch-actions flex items-center gap-3 mb-4 p-3 bg-gray-50 rounded">
              <span class="text-sm text-gray-600">已选择 {{ selectedAppointments.length }} 项</span>
              <Button variant="outline" size="sm" @click="handleBatchCancel">
                <RefreshCw class="h-4 w-4 mr-1" />
                批量取消
              </Button>
            </div>

            <div class="flex flex-wrap gap-4 mb-4">
              <div class="flex flex-col gap-1.5">
                <label class="text-sm font-medium text-gray-700">预约状态</label>
                <Select v-model="appointmentStatusFilter">
                  <SelectTrigger class="w-[120px]">
                    <SelectValue placeholder="全部状态" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem v-for="item in appointmentStatusOptions" :key="item.value" :value="item.value">
                      {{ item.label }}
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div class="overflow-x-auto">
              <table class="w-full border-collapse">
                <thead>
                  <tr class="bg-gray-50 border-b border-gray-200">
                    <th class="w-12 px-3 py-3 text-center">
                      <input
                        type="checkbox"
                        :checked="selectedAppointments.length === filteredAppointments.length && filteredAppointments.length > 0"
                        @change="toggleAllAppointmentSelection"
                        class="w-4 h-4 rounded border-gray-300"
                      />
                    </th>
                    <th class="px-3 py-3 text-center text-sm font-medium text-gray-600">预约编号</th>
                    <th class="px-3 py-3 text-left text-sm font-medium text-gray-600">服务名称</th>
                    <th class="px-3 py-3 text-center text-sm font-medium text-gray-600">商家名称</th>
                    <th class="px-3 py-3 text-center text-sm font-medium text-gray-600">预约时间</th>
                    <th class="px-3 py-3 text-center text-sm font-medium text-gray-600">总金额</th>
                    <th class="px-3 py-3 text-center text-sm font-medium text-gray-600">状态</th>
                    <th class="px-3 py-3 text-center text-sm font-medium text-gray-600">操作</th>
                  </tr>
                </thead>
                <tbody v-if="appointmentLoading">
                  <tr>
                    <td colspan="8" class="px-3 py-12 text-center text-gray-500">
                      <div class="flex items-center justify-center gap-2">
                        <div class="animate-spin h-5 w-5 border-2 border-primary border-t-transparent rounded-full"></div>
                        加载中...
                      </div>
                    </td>
                  </tr>
                </tbody>
                <tbody v-else-if="filteredAppointments.length === 0">
                  <tr>
                    <td colspan="8" class="px-3 py-12 text-center text-gray-500">
                      <div class="flex flex-col items-center gap-2">
                        <AlertCircle class="h-12 w-12 text-gray-300" />
                        <span>暂无服务预约订单</span>
                      </div>
                    </td>
                  </tr>
                </tbody>
                <tbody v-else>
                  <tr
                    v-for="row in filteredAppointments"
                    :key="row.id"
                    class="border-b border-gray-100 hover:bg-gray-50 transition-colors"
                  >
                    <td class="w-12 px-3 py-3 text-center">
                      <input
                        type="checkbox"
                        :checked="selectedAppointments.includes(row.id)"
                        @change="toggleAppointmentSelection(row.id)"
                        class="w-4 h-4 rounded border-gray-300"
                      />
                    </td>
                    <td class="px-3 py-3 text-center text-sm">{{ row.id }}</td>
                    <td class="px-3 py-3 text-sm max-w-[200px] truncate">{{ row.serviceName }}</td>
                    <td class="px-3 py-3 text-center text-sm max-w-[150px] truncate">{{ row.merchantName }}</td>
                    <td class="px-3 py-3 text-center text-sm text-gray-600">{{ formatDate(row.appointmentTime) }}</td>
                    <td class="px-3 py-3 text-center">
                      <span class="text-red-500 font-bold">¥{{ row.totalPrice?.toFixed(2) || '0.00' }}</span>
                    </td>
                    <td class="px-3 py-3 text-center">
                      <Badge :variant="appointmentStatusBadgeVariant(row.status)" class="text-xs">
                        {{ appointmentStatusText(row.status) }}
                      </Badge>
                    </td>
                    <td class="px-3 py-3 text-center">
                      <div class="flex items-center justify-center gap-1">
                        <Button variant="outline" size="sm" @click="handleViewAppointment(row.id)">详情</Button>
                        <Button
                          v-if="canCancelAppointment(row.status)"
                          variant="outline"
                          size="sm"
                          class="text-yellow-600 border-yellow-300 hover:bg-yellow-50"
                          @click="handleCancelAppointment(row.id)"
                        >
                          取消
                        </Button>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>

    <Dialog v-model:open="qrCodeDialogVisible">
      <DialogContent class="max-w-[400px]">
        <DialogHeader>
          <DialogTitle>核销码</DialogTitle>
        </DialogHeader>
        <div class="qr-code-dialog text-center">
          <div class="qr-code-container flex justify-center my-5 p-4 bg-gray-50 rounded-lg">
            <qrcode
              v-if="currentQrCodeData"
              :value="currentQrCodeData"
              :size="260"
              level="H"
              :options="{ margin: 1 }"
            />
          </div>
          <Alert class="text-left">
            <AlertTitle>使用说明</AlertTitle>
            <AlertDescription>
              <p class="my-2 text-sm leading-relaxed">请向商家出示此二维码，商家扫码后即可完成核销。</p>
              <p class="my-2 text-sm leading-relaxed">核销码仅在自提订单中有效。</p>
            </AlertDescription>
          </Alert>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="qrCodeDialogVisible = false">关闭</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <Dialog v-model:open="confirmDialogVisible">
      <DialogContent class="max-w-[400px]">
        <DialogHeader>
          <DialogTitle>{{ confirmDialogTitle }}</DialogTitle>
        </DialogHeader>
        <p class="text-gray-600">{{ confirmDialogMessage }}</p>
        <DialogFooter>
          <Button variant="outline" @click="confirmDialogVisible = false">取消</Button>
          <Button @click="handleConfirmAction">确定</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>

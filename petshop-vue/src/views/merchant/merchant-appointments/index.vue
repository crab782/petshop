<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { toast } from 'sonner'
import { RefreshCw, Download, User, Timer, Check, X, Bell, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, AlertCircle } from 'lucide-vue-next'
import { getMerchantAppointments, updateAppointmentStatus, type Appointment } from '@/api/merchant'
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
import dayjs from 'dayjs'

const router = useRouter()
const appointments = ref<Appointment[]>([])
const loading = ref(false)
const filterStatus = ref('all')
const dialogVisible = ref(false)
const rejectReason = ref('')
const currentAppointment = ref<Appointment | null>(null)
const rejectDialogVisible = ref(false)

const searchKeyword = ref('')
const searchUserName = ref('')
const selectedDate = ref<string | null>(null)

const { page, pageSize, total, setTotal, setPage, setPageSize } = usePagination(1, 10)

const statusTabs = [
  { value: 'all', label: '全部' },
  { value: 'paid', label: '待就诊' },
  { value: 'checked_in', label: '排队中' },
  { value: 'in_service', label: '服务中' },
  { value: 'completed', label: '已完成' },
  { value: 'no_show', label: '爽约' }
]

const statusOptions = [
  { value: 'all', label: '全部' },
  { value: 'pending_payment', label: '待支付' },
  { value: 'paid', label: '已支付/待就诊' },
  { value: 'checked_in', label: '已签到/排队中' },
  { value: 'in_service', label: '服务中' },
  { value: 'completed', label: '已完成' },
  { value: 'cancelled', label: '已取消' },
  { value: 'no_show', label: '爽约' }
]

const todayAppointments = computed(() => {
  const today = dayjs().format('YYYY-MM-DD')
  return appointments.value.filter(item => 
    dayjs(item.appointmentTime).format('YYYY-MM-DD') === today
  )
})

const todayStats = computed(() => {
  const today = todayAppointments.value
  return {
    total: today.length,
    waiting: today.filter(item => item.status === 'paid' || item.status === 'checked_in').length,
    completed: today.filter(item => item.status === 'completed').length,
    inService: today.filter(item => item.status === 'in_service').length
  }
})

const queueCount = computed(() => {
  return appointments.value.filter(item => item.status === 'checked_in').length
})

const filteredAppointments = computed(() => {
  let result = appointments.value

  if (filterStatus.value !== 'all') {
    result = result.filter(item => item.status === filterStatus.value)
  }

  if (searchKeyword.value) {
    const keyword = searchKeyword.value.toLowerCase()
    result = result.filter(item => item.id.toString().includes(keyword))
  }

  if (searchUserName.value) {
    const userName = searchUserName.value.toLowerCase()
    result = result.filter(item => item.userName.toLowerCase().includes(userName))
  }

  if (selectedDate.value) {
    const selectedDateStr = dayjs(selectedDate.value).format('YYYY-MM-DD')
    result = result.filter(item => {
      const appointmentDate = dayjs(item.appointmentTime).format('YYYY-MM-DD')
      return appointmentDate === selectedDateStr
    })
  }

  return result
})

const paginatedAppointments = computed(() => {
  const start = (page.value - 1) * pageSize.value
  const end = start + pageSize.value
  return filteredAppointments.value.slice(start, end)
})

const totalCount = computed(() => filteredAppointments.value.length)
const totalPages = computed(() => Math.ceil(total.value / pageSize.value))

const getStatusType = (status: string) => {
  const map: Record<string, string> = {
    pending_payment: 'warning',
    paid: 'default',
    checked_in: 'warning',
    in_service: 'default',
    completed: 'success',
    cancelled: 'secondary',
    no_show: 'destructive'
  }
  return map[status] || 'secondary'
}

const getStatusText = (status: string) => {
  const map: Record<string, string> = {
    pending_payment: '待支付',
    paid: '已支付/待就诊',
    checked_in: '已签到/排队中',
    in_service: '服务中',
    completed: '已完成',
    cancelled: '已取消',
    no_show: '爽约'
  }
  return map[status] || status
}

const getStatusClass = (status: string) => {
  const map: Record<string, string> = {
    pending_payment: 'bg-yellow-100 text-yellow-800 hover:bg-yellow-100',
    paid: 'bg-blue-100 text-blue-800 hover:bg-blue-100',
    checked_in: 'bg-orange-100 text-orange-800 hover:bg-orange-100',
    in_service: 'bg-cyan-100 text-cyan-800 hover:bg-cyan-100',
    completed: 'bg-green-100 text-green-800 hover:bg-green-100',
    cancelled: 'bg-gray-100 text-gray-800 hover:bg-gray-100',
    no_show: 'bg-red-100 text-red-800 hover:bg-red-100'
  }
  return map[status] || 'bg-gray-100 text-gray-800'
}

const getTimeSlot = (appointmentTime: string) => {
  const hour = dayjs(appointmentTime).hour()
  if (hour >= 8 && hour < 12) return '上午'
  if (hour >= 12 && hour < 14) return '中午'
  if (hour >= 14 && hour < 18) return '下午'
  if (hour >= 18 && hour < 22) return '晚间'
  return '其他时段'
}

const fetchAppointments = async () => {
  loading.value = true
  try {
    const res = await getMerchantAppointments()
    appointments.value = res || []
    setTotal(appointments.value.length)
  } catch (error) {
    console.error('获取预约列表失败:', error)
    toast.error('获取预约列表失败，请稍后重试')
    appointments.value = []
  } finally {
    loading.value = false
  }
}

const handleViewDetail = (row: Appointment) => {
  currentAppointment.value = row
  dialogVisible.value = true
}

const handleCallNumber = async (row: Appointment) => {
  try {
    await updateAppointmentStatus(row.id, 'in_service')
    toast.success('叫号成功，请开始服务')
    fetchAppointments()
  } catch (error) {
    console.error('叫号失败:', error)
    toast.error('叫号失败，请稍后重试')
  }
}

const handleComplete = async (row: Appointment) => {
  try {
    await updateAppointmentStatus(row.id, 'completed')
    toast.success('服务已完成')
    fetchAppointments()
  } catch (error) {
    console.error('操作失败:', error)
    toast.error('操作失败，请稍后重试')
  }
}

const handleNoShow = async (row: Appointment) => {
  try {
    await updateAppointmentStatus(row.id, 'no_show')
    toast.success('已标记为爽约')
    fetchAppointments()
  } catch (error) {
    console.error('操作失败:', error)
    toast.error('操作失败，请稍后重试')
  }
}

const handleCancel = async (row: Appointment) => {
  try {
    await updateAppointmentStatus(row.id, 'cancelled')
    toast.success('已取消')
    fetchAppointments()
  } catch (error) {
    console.error('操作失败:', error)
    toast.error('操作失败，请稍后重试')
  }
}

const handleReject = () => {
  rejectDialogVisible.value = true
}

const confirmReject = async () => {
  if (!currentAppointment.value) return
  if (!rejectReason.value.trim()) {
    toast.warning('请填写拒单原因')
    return
  }
  try {
    await updateAppointmentStatus(currentAppointment.value.id, 'cancelled', rejectReason.value)
    toast.success('拒单成功')
    dialogVisible.value = false
    rejectDialogVisible.value = false
    rejectReason.value = ''
    fetchAppointments()
  } catch (error) {
    console.error('拒单失败:', error)
    toast.error('拒单失败，请稍后重试')
  }
}

const closeDialog = () => {
  dialogVisible.value = false
  rejectReason.value = ''
  currentAppointment.value = null
}

const closeRejectDialog = () => {
  rejectDialogVisible.value = false
  rejectReason.value = ''
}

const handlePageChange = (newPage: number) => {
  setPage(newPage)
}

const handleSizeChange = (newSize: number) => {
  setPageSize(newSize)
}

const resetFilters = () => {
  searchKeyword.value = ''
  searchUserName.value = ''
  selectedDate.value = null
  filterStatus.value = 'all'
  setPage(1)
}

const goToQueueManagement = () => {
  router.push('/merchant/queue')
}

const handleTabChange = () => {
  setPage(1)
}

const exportAppointments = () => {
  const data = filteredAppointments.value
  if (data.length === 0) {
    toast.warning('没有可导出的数据')
    return
  }

  const headers = ['预约编号', '用户名称', '宠物名称', '服务名称', '预约时间', '时段', '排队号', '总价', '状态', '备注']
  const rows = data.map(item => [
    item.id,
    item.userName,
    item.petName,
    item.serviceName,
    dayjs(item.appointmentTime).format('YYYY-MM-DD HH:mm:ss'),
    getTimeSlot(item.appointmentTime),
    item.queueNumber || '-',
    `¥${item.totalPrice.toFixed(2)}`,
    getStatusText(item.status),
    item.remark || '-'
  ])

  const csvContent = [headers, ...rows]
    .map(row => row.map(cell => `"${cell}"`).join(','))
    .join('\n')

  const BOM = '\uFEFF'
  const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' })
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = `预约订单_${dayjs().format('YYYY-MM-DD_HH-mm')}.csv`
  link.click()
  URL.revokeObjectURL(link.href)
  toast.success('导出成功')
}

onMounted(() => {
  fetchAppointments()
})
</script>

<template>
  <div class="merchant-appointments">
    <Card class="stats-card">
      <CardContent class="pt-6">
        <div class="grid grid-cols-4 gap-4">
          <div class="flex items-center gap-4">
            <div class="w-14 h-14 rounded-lg bg-blue-500 flex items-center justify-center">
              <User class="w-7 h-7 text-white" />
            </div>
            <div>
              <div class="text-2xl font-bold text-gray-900">{{ todayStats.total }}</div>
              <div class="text-sm text-gray-500">今日预约</div>
            </div>
          </div>
          <div class="flex items-center gap-4">
            <div class="w-14 h-14 rounded-lg bg-orange-500 flex items-center justify-center">
              <Timer class="w-7 h-7 text-white" />
            </div>
            <div>
              <div class="text-2xl font-bold text-gray-900">{{ todayStats.waiting }}</div>
              <div class="text-sm text-gray-500">等待中</div>
            </div>
          </div>
          <div class="flex items-center gap-4">
            <div class="w-14 h-14 rounded-lg bg-cyan-500 flex items-center justify-center">
              <Bell class="w-7 h-7 text-white" />
            </div>
            <div>
              <div class="text-2xl font-bold text-gray-900">{{ todayStats.inService }}</div>
              <div class="text-sm text-gray-500">服务中</div>
            </div>
          </div>
          <div class="flex items-center gap-4">
            <div class="w-14 h-14 rounded-lg bg-green-500 flex items-center justify-center">
              <Check class="w-7 h-7 text-white" />
            </div>
            <div>
              <div class="text-2xl font-bold text-gray-900">{{ todayStats.completed }}</div>
              <div class="text-sm text-gray-500">已完成</div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>

    <Card class="appointments-card mt-4">
      <CardHeader class="pb-4">
        <div class="flex flex-wrap justify-between items-center gap-4">
          <CardTitle class="text-lg font-semibold">服务预约订单</CardTitle>
          <div class="flex flex-wrap items-center gap-3">
            <Button variant="warning" class="bg-orange-500 hover:bg-orange-600" @click="goToQueueManagement">
              <Bell class="h-4 w-4 mr-1" />
              前往排队管理
              <Badge v-if="queueCount > 0" variant="destructive" class="ml-2">
                {{ queueCount }}人排队
              </Badge>
            </Button>
            <Button variant="default" @click="fetchAppointments">
              <RefreshCw class="h-4 w-4 mr-1" />
              刷新
            </Button>
            <Button variant="default" class="bg-green-600 hover:bg-green-700" @click="exportAppointments">
              <Download class="h-4 w-4 mr-1" />
              导出
            </Button>
          </div>
        </div>
      </CardHeader>

      <CardContent>
        <div class="flex gap-2 mb-4 border-b border-gray-200">
          <button
            v-for="tab in statusTabs"
            :key="tab.value"
            class="px-4 py-2 text-sm font-medium transition-colors relative"
            :class="filterStatus === tab.value ? 'text-primary' : 'text-gray-500 hover:text-gray-700'"
            @click="filterStatus = tab.value; handleTabChange()"
          >
            {{ tab.label }}
            <span
              v-if="filterStatus === tab.value"
              class="absolute bottom-0 left-0 right-0 h-0.5 bg-primary"
            />
          </button>
        </div>

        <div class="flex flex-wrap gap-3 mb-4">
          <Input
            v-model="searchKeyword"
            placeholder="搜索预约编号"
            class="w-[160px]"
            @keyup.enter="setPage(1)"
          />
          <Input
            v-model="searchUserName"
            placeholder="搜索用户名称"
            class="w-[160px]"
            @keyup.enter="setPage(1)"
          />
          <Input
            v-model="selectedDate"
            type="date"
            class="w-[180px]"
            placeholder="选择预约日期"
            @change="setPage(1)"
          />
          <Button variant="outline" @click="resetFilters">重置</Button>
        </div>

        <div v-if="loading" class="flex justify-center py-8">
          <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>

        <div v-else-if="paginatedAppointments.length === 0" class="text-center py-8">
          <div class="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
            <AlertCircle class="w-8 h-8 text-gray-400" />
          </div>
          <p class="text-gray-500">暂无预约数据</p>
        </div>

        <div v-else class="overflow-x-auto">
          <table class="min-w-full">
            <thead>
              <tr class="border-b border-gray-200">
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">预约编号</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">用户名称</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">服务名称</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">宠物名称</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">预约时间</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">排队号</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">总价</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">状态</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">备注</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="item in paginatedAppointments" :key="item.id" class="border-b border-gray-100 hover:bg-gray-50 transition">
                <td class="py-3 px-4 text-sm text-gray-700">{{ item.id }}</td>
                <td class="py-3 px-4 text-sm text-gray-700">{{ item.userName }}</td>
                <td class="py-3 px-4 text-sm text-gray-700">{{ item.serviceName }}</td>
                <td class="py-3 px-4 text-sm text-gray-700">{{ item.petName }}</td>
                <td class="py-3 px-4">
                  <div class="text-sm text-gray-700">{{ dayjs(item.appointmentTime).format('YYYY-MM-DD HH:mm') }}</div>
                  <Badge variant="secondary" class="text-xs">{{ getTimeSlot(item.appointmentTime) }}</Badge>
                </td>
                <td class="py-3 px-4 text-center">
                  <Badge v-if="item.queueNumber" variant="warning" class="text-lg px-3 py-1">
                    {{ item.queueNumber }}
                  </Badge>
                  <span v-else class="text-gray-400">-</span>
                </td>
                <td class="py-3 px-4 text-sm text-gray-700">¥{{ item.totalPrice.toFixed(2) }}</td>
                <td class="py-3 px-4">
                  <Badge :variant="getStatusType(item.status) as any" :class="getStatusClass(item.status)">
                    {{ getStatusText(item.status) }}
                  </Badge>
                </td>
                <td class="py-3 px-4 text-sm text-gray-700">{{ item.remark || '-' }}</td>
                <td class="py-3 px-4">
                  <div class="flex items-center gap-2">
                    <Button
                      v-if="item.status === 'paid'"
                      variant="link"
                      size="sm"
                      class="h-auto p-0 text-primary"
                      @click="handleViewDetail(item)"
                    >
                      查看
                    </Button>
                    <template v-if="item.status === 'checked_in'">
                      <Button
                        variant="link"
                        size="sm"
                        class="h-auto p-0 text-green-600"
                        @click="handleCallNumber(item)"
                      >
                        叫号
                      </Button>
                      <Badge variant="warning" class="text-xs">
                        排队第{{ item.queueNumber || '?' }}位
                      </Badge>
                    </template>
                    <Button
                      v-if="item.status === 'in_service'"
                      variant="link"
                      size="sm"
                      class="h-auto p-0 text-green-600"
                      @click="handleComplete(item)"
                    >
                      完成
                    </Button>
                    <Button
                      v-if="item.status === 'completed'"
                      variant="link"
                      size="sm"
                      class="h-auto p-0 text-gray-600"
                      @click="handleViewDetail(item)"
                    >
                      详情
                    </Button>
                    <Button
                      v-if="item.status === 'paid'"
                      variant="link"
                      size="sm"
                      class="h-auto p-0 text-red-600"
                      @click="handleNoShow(item)"
                    >
                      爽约
                    </Button>
                    <Button
                      v-if="item.status === 'pending_payment'"
                      variant="link"
                      size="sm"
                      class="h-auto p-0 text-red-600"
                      @click="handleCancel(item)"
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
            <span>共 {{ totalCount }} 条</span>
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
          <DialogTitle>预约详情</DialogTitle>
        </DialogHeader>

        <div v-if="currentAppointment" class="space-y-3">
          <div class="grid grid-cols-[100px_1fr] gap-2 items-center">
            <Label class="text-gray-500">预约编号</Label>
            <span class="text-sm">{{ currentAppointment.id }}</span>
          </div>
          <div class="grid grid-cols-[100px_1fr] gap-2 items-center">
            <Label class="text-gray-500">用户名称</Label>
            <span class="text-sm">{{ currentAppointment.userName }}</span>
          </div>
          <div class="grid grid-cols-[100px_1fr] gap-2 items-center">
            <Label class="text-gray-500">服务名称</Label>
            <span class="text-sm">{{ currentAppointment.serviceName }}</span>
          </div>
          <div class="grid grid-cols-[100px_1fr] gap-2 items-center">
            <Label class="text-gray-500">宠物名称</Label>
            <span class="text-sm">{{ currentAppointment.petName }}</span>
          </div>
          <div class="grid grid-cols-[100px_1fr] gap-2 items-center">
            <Label class="text-gray-500">预约时间</Label>
            <div class="flex items-center gap-2">
              <span class="text-sm">{{ dayjs(currentAppointment.appointmentTime).format('YYYY-MM-DD HH:mm') }}</span>
              <Badge variant="secondary" class="text-xs">{{ getTimeSlot(currentAppointment.appointmentTime) }}</Badge>
            </div>
          </div>
          <div v-if="currentAppointment.queueNumber" class="grid grid-cols-[100px_1fr] gap-2 items-center">
            <Label class="text-gray-500">排队号</Label>
            <Badge variant="warning" class="text-lg px-3 py-1">{{ currentAppointment.queueNumber }}</Badge>
          </div>
          <div class="grid grid-cols-[100px_1fr] gap-2 items-center">
            <Label class="text-gray-500">总价</Label>
            <span class="text-sm">¥{{ currentAppointment.totalPrice.toFixed(2) }}</span>
          </div>
          <div class="grid grid-cols-[100px_1fr] gap-2 items-center">
            <Label class="text-gray-500">状态</Label>
            <Badge :variant="getStatusType(currentAppointment.status) as any" :class="getStatusClass(currentAppointment.status)">
              {{ getStatusText(currentAppointment.status) }}
            </Badge>
          </div>
          <div v-if="currentAppointment.remark" class="grid grid-cols-[100px_1fr] gap-2 items-center">
            <Label class="text-gray-500">备注</Label>
            <span class="text-sm">{{ currentAppointment.remark }}</span>
          </div>
        </div>

        <DialogFooter>
          <div v-if="currentAppointment && currentAppointment.status === 'pending_payment'">
            <Button variant="destructive" @click="handleReject">
              <X class="h-4 w-4 mr-1" />
              拒单
            </Button>
          </div>
          <Button v-else variant="outline" @click="closeDialog">关闭</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <Dialog v-model:open="rejectDialogVisible" @close="closeRejectDialog">
      <DialogContent class="sm:max-w-[400px]">
        <DialogHeader>
          <DialogTitle>拒单原因</DialogTitle>
        </DialogHeader>

        <div class="space-y-4">
          <Label class="text-gray-500">请填写拒单原因</Label>
          <textarea
            v-model="rejectReason"
            class="flex min-h-[100px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            :rows="4"
            placeholder="请输入拒单原因"
          />
        </div>

        <DialogFooter>
          <Button variant="outline" @click="closeRejectDialog">取消</Button>
          <Button variant="destructive" @click="confirmReject">确认拒单</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>

<style scoped>
.merchant-appointments {
  padding: 0;
}

.stats-card {
  border-radius: 12px;
}

.appointments-card {
  border-radius: 12px;
}
</style>

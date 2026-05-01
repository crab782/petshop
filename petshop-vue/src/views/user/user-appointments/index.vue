<script setup lang="ts">
import { ref, onMounted, computed, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { toast } from 'sonner'
import { Search, Calendar, Timer, AlertTriangle } from 'lucide-vue-next'
import { getUserAppointments, cancelAppointment, type Appointment } from '@/api/user'
import { Card, CardHeader, CardContent } from '@/components/ui/card'
import Button from '@/components/ui/button/Button.vue'
import Badge from '@/components/ui/badge/Badge.vue'
import Input from '@/components/ui/input/Input.vue'
import Dialog from '@/components/ui/dialog/Dialog.vue'
import DialogContent from '@/components/ui/dialog/DialogContent.vue'
import DialogHeader from '@/components/ui/dialog/DialogHeader.vue'
import DialogTitle from '@/components/ui/dialog/DialogTitle.vue'
import DialogFooter from '@/components/ui/dialog/DialogFooter.vue'
import Alert from '@/components/ui/alert/Alert.vue'
import AlertDescription from '@/components/ui/alert/AlertDescription.vue'

interface AppointmentWithExtra extends Appointment {
  timeSlot?: string
  queueNumber?: number
  paymentDeadline?: string
  petName?: string
}

const router = useRouter()
const loading = ref(false)
const appointments = ref<AppointmentWithExtra[]>([])
const statusFilter = ref<string>('全部')
const searchKeyword = ref('')
const dateRangeStart = ref('')
const dateRangeEnd = ref('')
const cancelDialogVisible = ref(false)
const currentCancelId = ref<number | null>(null)
const paymentCountdowns = ref<Record<number, string>>({})
let countdownTimer: ReturnType<typeof setInterval> | null = null

const statusOptions = [
  { label: '全部', value: '全部' },
  { label: '待支付', value: 'pending_payment' },
  { label: '待就诊', value: 'paid' },
  { label: '已完成', value: 'completed' },
  { label: '已取消', value: 'cancelled' }
]

const statusLabelMap: Record<string, string> = {
  'pending_payment': '待支付',
  'paid': '待就诊',
  'checked_in': '已签到',
  'in_service': '服务中',
  'completed': '已完成',
  'cancelled': '已取消',
  'no_show': '爽约'
}

const statusTagType = (_status: string) => {
  return 'info'
}

const statusTagVariant = (status: string): 'default' | 'secondary' | 'destructive' | 'outline' => {
  const map: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
    'pending_payment': 'outline',
    'paid': 'default',
    'checked_in': 'secondary',
    'in_service': 'secondary',
    'completed': 'secondary',
    'cancelled': 'destructive',
    'no_show': 'destructive'
  }
  return map[status] || 'outline'
}

const getStatusLabel = (status: string) => {
  return statusLabelMap[status] || status
}

const isToday = (dateStr: string) => {
  const date = new Date(dateStr)
  const today = new Date()
  return date.toDateString() === today.toDateString()
}

const canCheckIn = (row: AppointmentWithExtra) => {
  return row.status === 'paid' && isToday(row.appointmentTime)
}

const canCancel = (status: string) => {
  return status === 'pending_payment' || status === 'paid'
}

const canPay = (status: string) => {
  return status === 'pending_payment'
}

const canReview = (status: string) => {
  return status === 'completed'
}

const canViewQueue = (status: string) => {
  return status === 'checked_in'
}

const calculatePaymentCountdown = (deadline: string) => {
  const now = new Date().getTime()
  const end = new Date(deadline).getTime()
  const diff = end - now
  
  if (diff <= 0) {
    return '已超时'
  }
  
  const minutes = Math.floor(diff / 60000)
  const seconds = Math.floor((diff % 60000) / 1000)
  return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`
}

const updatePaymentCountdowns = () => {
  appointments.value.forEach(apt => {
    if (apt.status === 'pending_payment' && apt.paymentDeadline) {
      paymentCountdowns.value[apt.id] = calculatePaymentCountdown(apt.paymentDeadline)
    }
  })
}

const startCountdownTimer = () => {
  if (countdownTimer) {
    clearInterval(countdownTimer)
  }
  countdownTimer = setInterval(() => {
    updatePaymentCountdowns()
  }, 1000)
}

const filteredAppointments = computed(() => {
  let filtered = [...appointments.value]

  // 状态筛选
  if (statusFilter.value !== '全部') {
    filtered = filtered.filter(item => item.status === statusFilter.value)
  }

  // 搜索筛选
  if (searchKeyword.value) {
    const keyword = searchKeyword.value.toLowerCase()
    filtered = filtered.filter(item =>
      item.id.toString().includes(keyword) ||
      (item.serviceName && item.serviceName.toLowerCase().includes(keyword)) ||
      (item.merchantName && item.merchantName.toLowerCase().includes(keyword))
    )
  }

  // 日期筛选
  if (dateRangeStart.value && dateRangeEnd.value) {
    const start = new Date(dateRangeStart.value)
    const end = new Date(dateRangeEnd.value)
    end.setHours(23, 59, 59, 999)
    filtered = filtered.filter(item => {
      const appointmentDate = new Date(item.appointmentTime)
      return appointmentDate >= start && appointmentDate <= end
    })
  }

  return filtered
})

const fetchAppointments = async () => {
  loading.value = true
  try {
    const params: any = {}
    if (statusFilter.value !== '全部') {
      params.status = statusFilter.value
    }
    if (searchKeyword.value) {
      params.keyword = searchKeyword.value
    }
    if (dateRangeStart.value) {
      params.startDate = dateRangeStart.value
    }
    if (dateRangeEnd.value) {
      params.endDate = dateRangeEnd.value
    }
    const res = await getUserAppointments(params)
    // request.ts拦截器已解包，res直接是响应数据 { data: Appointment[], total: number }
    if (res && Array.isArray(res.data)) {
      appointments.value = res.data
    } else if (Array.isArray(res)) {
      appointments.value = res
    } else {
      appointments.value = []
    }
    updatePaymentCountdowns()
    startCountdownTimer()
  } catch {
    toast.error('获取预约列表失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  fetchAppointments()
}

const handleCancel = (row: AppointmentWithExtra) => {
  currentCancelId.value = row.id
  cancelDialogVisible.value = true
}

const confirmCancel = async () => {
  if (!currentCancelId.value) return
  try {
    await cancelAppointment(currentCancelId.value)
    toast.success('取消预约成功')
    cancelDialogVisible.value = false
    fetchAppointments()
  } catch {
    toast.error('取消预约失败')
  }
}

const handleDetail = (row: AppointmentWithExtra) => {
  router.push(`/user/appointments/detail/${row.id}`)
}

const handlePay = (row: AppointmentWithExtra) => {
  router.push(`/user/pay/${row.id}?type=appointment`)
}

const handleCheckIn = (row: AppointmentWithExtra) => {
  router.push(`/user/check-in/${row.id}`)
}

const handleViewQueue = (row: AppointmentWithExtra) => {
  router.push(`/user/queue/${row.id}`)
}

const handleReview = (row: AppointmentWithExtra) => {
  router.push(`/user/review/create?appointmentId=${row.id}`)
}

const getRefundPolicy = (row: AppointmentWithExtra) => {
  const appointmentTime = new Date(row.appointmentTime)
  const now = new Date()
  const hoursDiff = (appointmentTime.getTime() - now.getTime()) / (1000 * 60 * 60)
  
  if (hoursDiff >= 24) {
    return '提前24小时取消可全额退款'
  } else {
    return '24小时内取消不退款并记录爽约'
  }
}

onMounted(() => {
  fetchAppointments()
})

onUnmounted(() => {
  if (countdownTimer) {
    clearInterval(countdownTimer)
  }
})
</script>

<template>
  <div class="user-appointments p-5 max-w-6xl mx-auto">
    <div class="page-header mb-6 text-center">
      <h1 class="page-title text-2xl font-bold text-gray-800">我的预约</h1>
    </div>

    <div class="appointments-content">
      <Card class="filter-card mb-6">
        <CardContent class="pt-6">
          <div class="filter-section flex flex-wrap items-center gap-4">
            <div class="search-box flex-1 min-w-[300px]">
              <div class="relative">
                <Input
                  v-model="searchKeyword"
                  placeholder="搜索预约编号、服务名称或商家"
                  @keyup.enter="handleSearch"
                  class="pl-9"
                />
                <Search class="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              </div>
            </div>
            <div class="date-filter flex items-center gap-2">
              <Calendar class="h-4 w-4 text-gray-400" />
              <Input v-model="dateRange" type="date" class="w-[150px]" />
              <span class="text-gray-400">至</span>
              <Input v-model="dateRangeEnd" type="date" class="w-[150px]" />
            </div>
            <div class="status-filter flex items-center gap-2">
              <span class="filter-label text-sm font-medium text-gray-600">状态：</span>
              <div class="filter-buttons flex flex-wrap gap-2">
                <button
                  v-for="option in statusOptions"
                  :key="option.value"
                  :class="[
                    'px-4 py-2 text-sm rounded-full transition-all border',
                    statusFilter === option.value
                      ? 'bg-primary text-white border-primary'
                      : 'bg-white text-gray-600 border-gray-200 hover:border-primary hover:text-primary'
                  ]"
                  @click="statusFilter = option.value"
                >
                  {{ option.label }}
                </button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card class="appointments-card">
        <CardContent class="pt-0">
          <div class="overflow-x-auto">
            <table class="w-full border-collapse">
              <thead>
                <tr class="bg-gray-50 border-b border-gray-200">
                  <th class="px-4 py-3 text-center text-sm font-medium text-gray-600">预约编号</th>
                  <th class="px-4 py-3 text-left text-sm font-medium text-gray-600">服务名称</th>
                  <th class="px-4 py-3 text-center text-sm font-medium text-gray-600">商家名称</th>
                  <th class="px-4 py-3 text-center text-sm font-medium text-gray-600">预约时间</th>
                  <th class="px-4 py-3 text-center text-sm font-medium text-gray-600">排队号</th>
                  <th class="px-4 py-3 text-center text-sm font-medium text-gray-600">状态</th>
                  <th class="px-4 py-3 text-center text-sm font-medium text-gray-600">操作</th>
                </tr>
              </thead>
              <tbody v-if="loading">
                <tr>
                  <td colspan="7" class="px-4 py-12 text-center text-gray-500">
                    <div class="flex items-center justify-center gap-2">
                      <div class="animate-spin h-5 w-5 border-2 border-primary border-t-transparent rounded-full"></div>
                      加载中...
                    </div>
                  </td>
                </tr>
              </tbody>
              <tbody v-else-if="filteredAppointments.length === 0">
                <tr>
                  <td colspan="7" class="px-4 py-12 text-center text-gray-500">
                    暂无预约记录
                  </td>
                </tr>
              </tbody>
              <tbody v-else>
                <tr
                  v-for="row in filteredAppointments"
                  :key="row.id"
                  class="border-b border-gray-100 hover:bg-gray-50 transition-colors"
                >
                  <td class="px-4 py-3 text-center text-sm">{{ row.id }}</td>
                  <td class="px-4 py-3 text-sm max-w-[150px]">
                    <div class="service-name font-medium text-gray-800">{{ row.serviceName }}</div>
                    <div v-if="row.petName" class="pet-name text-xs text-gray-400 mt-1">宠物: {{ row.petName }}</div>
                  </td>
                  <td class="px-4 py-3 text-center text-sm text-gray-600 max-w-[130px] truncate">{{ row.merchantName }}</td>
                  <td class="px-4 py-3 text-center text-sm">
                    <div class="appointment-time font-medium text-gray-800">{{ row.appointmentTime }}</div>
                    <div v-if="row.timeSlot" class="time-slot text-xs text-blue-500 mt-1">{{ row.timeSlot }}</div>
                  </td>
                  <td class="px-4 py-3 text-center">
                    <div v-if="row.queueNumber && (row.status === 'checked_in' || row.status === 'in_service')" class="queue-number">
                      <Badge variant="secondary" class="text-sm">
                        {{ row.queueNumber }}号
                      </Badge>
                    </div>
                    <span v-else class="text-gray-300">-</span>
                  </td>
                  <td class="px-4 py-3 text-center">
                    <Badge
                      :class="['text-xs', statusTagVariant(row.status) === 'destructive' ? 'bg-red-500 text-white' : '', statusTagVariant(row.status) === 'default' ? 'bg-blue-500 text-white' : '', statusTagVariant(row.status) === 'secondary' ? 'bg-green-500 text-white' : '', statusTagVariant(row.status) === 'outline' ? '' : '']"
                      :variant="statusTagVariant(row.status) === 'outline' ? 'outline' : 'secondary'"
                    >
                      {{ getStatusLabel(row.status) }}
                    </Badge>
                    <div v-if="row.status === 'pending_payment'" class="countdown flex items-center justify-center mt-1.5 text-yellow-600 text-xs">
                      <Timer class="h-3 w-3 mr-1 animate-pulse" />
                      <span class="font-mono font-semibold">{{ paymentCountdowns[row.id] }}</span>
                    </div>
                  </td>
                  <td class="px-4 py-3 text-center">
                    <div class="action-buttons flex flex-wrap gap-1.5 justify-center">
                      <Button
                        v-if="canPay(row.status)"
                        size="sm"
                        class="bg-green-500 hover:bg-green-600 rounded-full"
                        @click="handlePay(row)"
                      >
                        支付
                      </Button>
                      <Button
                        v-if="canCheckIn(row)"
                        size="sm"
                        class="bg-blue-500 hover:bg-blue-600 rounded-full"
                        @click="handleCheckIn(row)"
                      >
                        签到
                      </Button>
                      <Button
                        v-if="canViewQueue(row.status)"
                        variant="outline"
                        size="sm"
                        class="rounded-full"
                        @click="handleViewQueue(row)"
                      >
                        查看排队
                      </Button>
                      <Button
                        v-if="canReview(row.status)"
                        size="sm"
                        class="bg-yellow-500 hover:bg-yellow-600 rounded-full"
                        @click="handleReview(row)"
                      >
                        评价
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        class="rounded-full"
                        @click="handleDetail(row)"
                      >
                        详情
                      </Button>
                      <Button
                        v-if="canCancel(row.status)"
                        variant="outline"
                        size="sm"
                        class="text-red-500 border-red-300 hover:bg-red-50 rounded-full"
                        @click="handleCancel(row)"
                      >
                        取消
                      </Button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>

    <Dialog v-model:open="cancelDialogVisible">
      <DialogContent class="max-w-[450px]">
        <DialogHeader>
          <DialogTitle>确认取消预约</DialogTitle>
        </DialogHeader>
        <div class="py-4">
          <p class="cancel-warning text-base text-gray-800 mb-4">确定要取消该预约吗？</p>
          <Alert variant="warning" class="mb-4">
            <AlertTriangle class="h-4 w-4" />
            <AlertDescription>
              {{ getRefundPolicy(appointments.find(a => a.id === currentCancelId)!) }}
            </AlertDescription>
          </Alert>
          <p class="cancel-note text-sm text-gray-500">此操作不可恢复，请谨慎操作。</p>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="cancelDialogVisible = false">我再想想</Button>
          <Button variant="destructive" @click="confirmCancel">确认取消</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>

<style scoped>
.user-appointments {
  min-height: 100vh;
  padding: 20px;
}

.page-header {
  margin-bottom: 30px;
  text-align: center;
}

.page-title {
  font-size: 28px;
  font-weight: bold;
  color: #333333;
  margin: 0;
}

.appointments-content {
  max-width: 1200px;
  margin: 0 auto;
}

.filter-card {
  margin-bottom: 24px;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.filter-section {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 16px;
  padding: 16px 0;
}

.search-box {
  flex: 1;
  min-width: 300px;
}

.search-input {
  border-radius: 8px;
  transition: all 0.3s ease;
}

.date-filter {
  display: flex;
  align-items: center;
}

.date-picker {
  border-radius: 8px;
  transition: all 0.3s ease;
}

.status-filter {
  display: flex;
  align-items: center;
  gap: 12px;
}

.filter-label {
  font-size: 14px;
  color: #666666;
  font-weight: medium;
}

.filter-buttons {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.filter-button {
  border-radius: 8px;
  transition: all 0.3s ease;
}

.appointments-card {
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  overflow: hidden;
}

.appointments-table {
  border-radius: 8px;
  overflow: hidden;
}

.service-name {
  font-weight: medium;
  color: #333333;
}

.pet-name {
  font-size: 12px;
  color: #999999;
  margin-top: 4px;
}

.merchant-name {
  color: #666666;
  font-size: 14px;
}

.appointment-time {
  font-weight: 500;
  color: #333333;
}

.time-slot {
  font-size: 12px;
  color: #409eff;
  margin-top: 4px;
}

.queue-number {
  display: flex;
  justify-content: center;
}

.text-muted {
  color: #c0c4cc;
}

.status-tag {
  border-radius: 12px;
  padding: 2px 12px;
}

.countdown {
  display: flex;
  align-items: center;
  justify-content: center;
  margin-top: 6px;
  color: #e6a23c;
  font-size: 12px;
}

.countdown-icon {
  margin-right: 4px;
  animation: pulse 1s infinite;
}

.countdown-text {
  font-weight: 600;
  font-family: 'Courier New', monospace;
}

@keyframes pulse {
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: 0.5;
  }
}

.action-buttons {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  justify-content: center;
}

.pay-button,
.checkin-button,
.queue-button,
.review-button,
.detail-button,
.cancel-button {
  border-radius: 9999px;
  transition: all 0.3s ease;
}

.pay-button:hover {
  transform: translateY(-1px);
  box-shadow: 0 2px 4px rgba(103, 194, 58, 0.3);
}

.checkin-button:hover {
  transform: translateY(-1px);
  box-shadow: 0 2px 4px rgba(64, 158, 255, 0.3);
}

.queue-button:hover {
  transform: translateY(-1px);
  box-shadow: 0 2px 4px rgba(144, 147, 153, 0.3);
}

.review-button:hover {
  transform: translateY(-1px);
  box-shadow: 0 2px 4px rgba(230, 162, 60, 0.3);
}

.detail-button:hover {
  transform: translateY(-1px);
  box-shadow: 0 2px 4px rgba(144, 147, 153, 0.3);
}

.cancel-button:hover {
  transform: translateY(-1px);
  box-shadow: 0 2px 4px rgba(245, 108, 108, 0.3);
}

.cancel-dialog-content {
  padding: 10px 0;
}

.cancel-warning {
  font-size: 16px;
  color: #333333;
  margin-bottom: 16px;
}

.refund-policy {
  margin-bottom: 16px;
}

.cancel-note {
  font-size: 14px;
  color: #909399;
  margin: 0;
}

@media (max-width: 768px) {
  .user-appointments {
    padding: 16px;
  }

  .page-title {
    font-size: 24px;
  }

  .filter-section {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }

  .filter-buttons {
    width: 100%;
  }

  .filter-button {
    flex: 1;
    min-width: 80px;
  }

  .el-table {
    font-size: 14px;
  }

  .el-table-column {
    min-width: 100px;
  }

  .action-buttons {
    flex-direction: column;
    align-items: stretch;
  }

  .action-buttons .el-button {
    width: 100%;
    margin: 0;
  }
}
</style>

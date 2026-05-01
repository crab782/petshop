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
const dateRange = ref<[Date, Date] | null>(null)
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

const statusTagType = (status: string) => {
  const map: Record<string, string> = {
    'pending_payment': 'warning',
    'paid': 'primary',
    'checked_in': 'info',
    'in_service': 'success',
    'completed': 'success',
    'cancelled': 'info',
    'no_show': 'danger'
  }
  return map[status] || 'info'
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
  if (dateRange.value) {
    const [start, end] = dateRange.value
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
    if (dateRange.value) {
      params.startDate = dateRange.value[0].toISOString()
      params.endDate = dateRange.value[1].toISOString()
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
  <div class="user-appointments">
    <div class="page-header">
      <h1 class="page-title">我的预约</h1>
    </div>

    <div class="appointments-content">
      <el-card class="filter-card">
        <div class="filter-section">
          <div class="search-box">
            <el-input
              v-model="searchKeyword"
              placeholder="搜索预约编号、服务名称或商家"
              clearable
              @keyup.enter="handleSearch"
              class="search-input"
            >
              <template #append>
                <el-button :icon="Search" @click="handleSearch" />
              </template>
            </el-input>
          </div>
          <div class="date-filter">
            <el-date-picker
              v-model="dateRange"
              type="daterange"
              range-separator="至"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              format="YYYY-MM-DD"
              value-format="YYYY-MM-DD"
              class="date-picker"
            >
              <template #prefix>
                <el-icon><Calendar /></el-icon>
              </template>
            </el-date-picker>
          </div>
          <div class="status-filter">
            <span class="filter-label">状态：</span>
            <el-radio-group v-model="statusFilter" size="default" class="filter-buttons">
              <el-radio-button
                v-for="option in statusOptions"
                :key="option.value"
                :value="option.value"
                class="filter-button"
              >
                {{ option.label }}
              </el-radio-button>
            </el-radio-group>
          </div>
        </div>
      </el-card>

      <el-card class="appointments-card">
        <el-table
          v-loading="loading"
          :data="filteredAppointments"
          style="width: 100%"
          class="appointments-table"
        >
          <el-table-column prop="id" label="预约编号" width="100" align="center" />
          <el-table-column label="服务名称" min-width="150">
            <template #default="{ row }">
              <div class="service-name">{{ row.serviceName }}</div>
              <div v-if="row.petName" class="pet-name">宠物: {{ row.petName }}</div>
            </template>
          </el-table-column>
          <el-table-column label="商家名称" min-width="130">
            <template #default="{ row }">
              <div class="merchant-name">{{ row.merchantName }}</div>
            </template>
          </el-table-column>
          <el-table-column label="预约时间" width="180" align="center">
            <template #default="{ row }">
              <div class="appointment-time">{{ row.appointmentTime }}</div>
              <div v-if="row.timeSlot" class="time-slot">{{ row.timeSlot }}</div>
            </template>
          </el-table-column>
          <el-table-column label="排队号" width="90" align="center">
            <template #default="{ row }">
              <div v-if="row.queueNumber && (row.status === 'checked_in' || row.status === 'in_service')" class="queue-number">
                <el-tag type="warning" size="large" effect="dark">
                  {{ row.queueNumber }}号
                </el-tag>
              </div>
              <span v-else class="text-muted">-</span>
            </template>
          </el-table-column>
          <el-table-column label="状态" width="110" align="center">
            <template #default="{ row }">
              <el-tag :type="statusTagType(row.status)" size="small" class="status-tag">
                {{ getStatusLabel(row.status) }}
              </el-tag>
              <div v-if="row.status === 'pending_payment'" class="countdown">
                <el-icon class="countdown-icon"><Timer /></el-icon>
                <span class="countdown-text">{{ paymentCountdowns[row.id] }}</span>
              </div>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="240" align="center">
            <template #default="{ row }">
              <div class="action-buttons">
                <el-button
                  v-if="canPay(row.status)"
                  type="success"
                  size="small"
                  round
                  @click="handlePay(row)"
                  class="pay-button"
                >
                  支付
                </el-button>
                <el-button
                  v-if="canCheckIn(row)"
                  type="primary"
                  size="small"
                  round
                  @click="handleCheckIn(row)"
                  class="checkin-button"
                >
                  签到
                </el-button>
                <el-button
                  v-if="canViewQueue(row.status)"
                  type="info"
                  size="small"
                  round
                  @click="handleViewQueue(row)"
                  class="queue-button"
                >
                  查看排队
                </el-button>
                <el-button
                  v-if="canReview(row.status)"
                  type="warning"
                  size="small"
                  round
                  @click="handleReview(row)"
                  class="review-button"
                >
                  评价
                </el-button>
                <el-button
                  type="default"
                  size="small"
                  round
                  @click="handleDetail(row)"
                  class="detail-button"
                >
                  详情
                </el-button>
                <el-button
                  v-if="canCancel(row.status)"
                  type="danger"
                  size="small"
                  round
                  plain
                  @click="handleCancel(row)"
                  class="cancel-button"
                >
                  取消
                </el-button>
              </div>
            </template>
          </el-table-column>
          <template #empty>
            <el-empty description="暂无预约记录" />
          </template>
        </el-table>
      </el-card>
    </div>

    <el-dialog
      v-model="cancelDialogVisible"
      title="确认取消预约"
      width="450px"
    >
      <div class="cancel-dialog-content">
        <p class="cancel-warning">确定要取消该预约吗？</p>
        <el-alert
          :title="getRefundPolicy(appointments.find(a => a.id === currentCancelId)!)"
          type="warning"
          :closable="false"
          show-icon
          class="refund-policy"
        />
        <p class="cancel-note">此操作不可恢复，请谨慎操作。</p>
      </div>
      <template #footer>
        <el-button @click="cancelDialogVisible = false">我再想想</el-button>
        <el-button type="danger" @click="confirmCancel">确认取消</el-button>
      </template>
    </el-dialog>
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

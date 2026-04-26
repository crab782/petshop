<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import {
  ElTable,
  ElTableColumn,
  ElButton,
  ElTag,
  ElDialog,
  ElForm,
  ElFormItem,
  ElInput,
  ElSelect,
  ElOption,
  ElMessage,
  ElCard,
  ElPagination,
  ElDatePicker,
  ElEmpty,
  ElTabs,
  ElTabPane,
  ElStatistic,
  ElRow,
  ElCol
} from 'element-plus'
import { Refresh, Download, User, Timer, Check, Close, Bell } from '@element-plus/icons-vue'
import { getMerchantAppointments, updateAppointmentStatus, type Appointment } from '@/api/merchant'
import { usePagination } from '@/composables/usePagination'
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

const getStatusType = (status: string): 'primary' | 'danger' | 'success' | 'warning' | 'info' => {
  const map: Record<string, 'primary' | 'danger' | 'success' | 'warning' | 'info'> = {
    pending_payment: 'warning',
    paid: 'primary',
    checked_in: 'warning',
    in_service: 'primary',
    completed: 'success',
    cancelled: 'info',
    no_show: 'danger'
  }
  return map[status] || 'info'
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
    // request.ts拦截器已解包，res直接是数据数组
    appointments.value = res || []
    setTotal(appointments.value.length)
  } catch (error) {
    console.error('获取预约列表失败:', error)
    ElMessage.error('获取预约列表失败，请稍后重试')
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
    ElMessage.success('叫号成功，请开始服务')
    fetchAppointments()
  } catch (error) {
    console.error('叫号失败:', error)
    ElMessage.error('叫号失败，请稍后重试')
  }
}

const handleComplete = async (row: Appointment) => {
  try {
    await updateAppointmentStatus(row.id, 'completed')
    ElMessage.success('服务已完成')
    fetchAppointments()
  } catch (error) {
    console.error('操作失败:', error)
    ElMessage.error('操作失败，请稍后重试')
  }
}

const handleNoShow = async (row: Appointment) => {
  try {
    await updateAppointmentStatus(row.id, 'no_show')
    ElMessage.success('已标记为爽约')
    fetchAppointments()
  } catch (error) {
    console.error('操作失败:', error)
    ElMessage.error('操作失败，请稍后重试')
  }
}

const handleCancel = async (row: Appointment) => {
  try {
    await updateAppointmentStatus(row.id, 'cancelled')
    ElMessage.success('已取消')
    fetchAppointments()
  } catch (error) {
    console.error('操作失败:', error)
    ElMessage.error('操作失败，请稍后重试')
  }
}

const handleReject = () => {
  rejectDialogVisible.value = true
}

const confirmReject = async () => {
  if (!currentAppointment.value) return
  if (!rejectReason.value.trim()) {
    ElMessage.warning('请填写拒单原因')
    return
  }
  try {
    await updateAppointmentStatus(currentAppointment.value.id, 'cancelled', rejectReason.value)
    ElMessage.success('拒单成功')
    dialogVisible.value = false
    rejectDialogVisible.value = false
    rejectReason.value = ''
    fetchAppointments()
  } catch (error) {
    console.error('拒单失败:', error)
    ElMessage.error('拒单失败，请稍后重试')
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
    ElMessage.warning('没有可导出的数据')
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
  ElMessage.success('导出成功')
}

onMounted(() => {
  fetchAppointments()
})
</script>

<template>
  <div class="merchant-appointments">
    <el-card shadow="hover" class="stats-card">
      <el-row :gutter="20">
        <el-col :span="6">
          <el-statistic title="今日预约" :value="todayStats.total">
            <template #prefix>
              <el-icon><User /></el-icon>
            </template>
          </el-statistic>
        </el-col>
        <el-col :span="6">
          <el-statistic title="等待中" :value="todayStats.waiting">
            <template #prefix>
              <el-icon><Timer /></el-icon>
            </template>
          </el-statistic>
        </el-col>
        <el-col :span="6">
          <el-statistic title="服务中" :value="todayStats.inService">
            <template #prefix>
              <el-icon><Bell /></el-icon>
            </template>
          </el-statistic>
        </el-col>
        <el-col :span="6">
          <el-statistic title="已完成" :value="todayStats.completed">
            <template #prefix>
              <el-icon><Check /></el-icon>
            </template>
          </el-statistic>
        </el-col>
      </el-row>
    </el-card>

    <el-card shadow="hover" class="appointments-card">
      <template #header>
        <div class="card-header">
          <span class="card-title">服务预约订单</span>
          <div class="header-actions">
            <el-button type="warning" @click="goToQueueManagement">
              <el-icon><Bell /></el-icon>
              前往排队管理
              <el-tag v-if="queueCount > 0" type="danger" size="small" style="margin-left: 8px;">
                {{ queueCount }}人排队
              </el-tag>
            </el-button>
            <el-button type="primary" :icon="Refresh" @click="fetchAppointments">刷新</el-button>
            <el-button type="success" :icon="Download" @click="exportAppointments">
              导出
            </el-button>
          </div>
        </div>
      </template>

      <el-tabs v-model="filterStatus" @tab-change="handleTabChange">
        <el-tab-pane
          v-for="tab in statusTabs"
          :key="tab.value"
          :label="tab.label"
          :name="tab.value"
        />
      </el-tabs>

      <div class="search-bar">
        <el-input
          v-model="searchKeyword"
          placeholder="搜索预约编号"
          style="width: 160px"
          clearable
          @keyup.enter="setPage(1)"
        />
        <el-input
          v-model="searchUserName"
          placeholder="搜索用户名称"
          style="width: 160px"
          clearable
          @keyup.enter="setPage(1)"
        />
        <el-date-picker
          v-model="selectedDate"
          type="date"
          placeholder="选择预约日期"
          value-format="YYYY-MM-DD"
          style="width: 180px"
          @change="setPage(1)"
        />
        <el-button @click="resetFilters">重置</el-button>
      </div>

      <el-table :data="paginatedAppointments" v-loading="loading" style="width: 100%">
        <el-table-column prop="id" label="预约编号" width="100" />
        <el-table-column prop="userName" label="用户名称" width="120" />
        <el-table-column prop="serviceName" label="服务名称" min-width="150" />
        <el-table-column prop="petName" label="宠物名称" width="100" />
        <el-table-column label="预约时间" width="180">
          <template #default="{ row }">
            <div>{{ dayjs(row.appointmentTime).format('YYYY-MM-DD HH:mm') }}</div>
            <el-tag size="small" type="info">{{ getTimeSlot(row.appointmentTime) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="排队号" width="80" align="center">
          <template #default="{ row }">
            <el-tag v-if="row.queueNumber" type="warning" size="large">
              {{ row.queueNumber }}
            </el-tag>
            <span v-else>-</span>
          </template>
        </el-table-column>
        <el-table-column label="总价" width="100">
          <template #default="{ row }">
            ¥{{ row.totalPrice.toFixed(2) }}
          </template>
        </el-table-column>
        <el-table-column label="状态" width="120">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)" size="small">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="备注" min-width="120" show-overflow-tooltip>
          <template #default="{ row }">
            {{ row.remark || '-' }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button
              v-if="row.status === 'paid'"
              type="primary"
              size="small"
              link
              @click="handleViewDetail(row)"
            >
              查看
            </el-button>
            <template v-if="row.status === 'checked_in'">
              <el-button
                type="success"
                size="small"
                link
                @click="handleCallNumber(row)"
              >
                叫号
              </el-button>
              <el-tag type="warning" size="small" style="margin-left: 8px;">
                排队第{{ row.queueNumber || '?' }}位
              </el-tag>
            </template>
            <el-button
              v-if="row.status === 'in_service'"
              type="success"
              size="small"
              link
              @click="handleComplete(row)"
            >
              完成
            </el-button>
            <el-button
              v-if="row.status === 'completed'"
              type="info"
              size="small"
              link
              @click="handleViewDetail(row)"
            >
              详情
            </el-button>
            <el-button
              v-if="row.status === 'paid'"
              type="danger"
              size="small"
              link
              @click="handleNoShow(row)"
            >
              爽约
            </el-button>
            <el-button
              v-if="row.status === 'pending_payment'"
              type="danger"
              size="small"
              link
              @click="handleCancel(row)"
            >
              取消
            </el-button>
          </template>
        </el-table-column>
        <template #empty>
          <el-empty description="暂无预约数据" />
        </template>
      </el-table>

      <div class="pagination-wrapper">
        <el-pagination
          v-model:current-page="page"
          v-model:page-size="pageSize"
          :page-sizes="[10, 20, 50]"
          :total="totalCount"
          layout="total, sizes, prev, pager, next, jumper"
          @current-change="handlePageChange"
          @size-change="handleSizeChange"
        />
      </div>
    </el-card>

    <el-dialog
      v-model="dialogVisible"
      title="预约详情"
      width="500px"
      @close="closeDialog"
    >
      <el-form v-if="currentAppointment" label-width="100px">
        <el-form-item label="预约编号">
          <span>{{ currentAppointment.id }}</span>
        </el-form-item>
        <el-form-item label="用户名称">
          <span>{{ currentAppointment.userName }}</span>
        </el-form-item>
        <el-form-item label="服务名称">
          <span>{{ currentAppointment.serviceName }}</span>
        </el-form-item>
        <el-form-item label="宠物名称">
          <span>{{ currentAppointment.petName }}</span>
        </el-form-item>
        <el-form-item label="预约时间">
          <span>{{ dayjs(currentAppointment.appointmentTime).format('YYYY-MM-DD HH:mm') }}</span>
          <el-tag size="small" type="info" style="margin-left: 8px;">
            {{ getTimeSlot(currentAppointment.appointmentTime) }}
          </el-tag>
        </el-form-item>
        <el-form-item v-if="currentAppointment.queueNumber" label="排队号">
          <el-tag type="warning" size="large">{{ currentAppointment.queueNumber }}</el-tag>
        </el-form-item>
        <el-form-item label="总价">
          <span>¥{{ currentAppointment.totalPrice.toFixed(2) }}</span>
        </el-form-item>
        <el-form-item label="状态">
          <el-tag :type="getStatusType(currentAppointment.status)" size="small">
            {{ getStatusText(currentAppointment.status) }}
          </el-tag>
        </el-form-item>
        <el-form-item v-if="currentAppointment.remark" label="备注">
          <span>{{ currentAppointment.remark }}</span>
        </el-form-item>
      </el-form>

      <template #footer>
        <div v-if="currentAppointment && currentAppointment.status === 'pending_payment'">
          <el-button type="danger" :icon="Close" @click="handleReject">
            拒单
          </el-button>
        </div>
        <div v-else>
          <el-button @click="closeDialog">关闭</el-button>
        </div>
      </template>
    </el-dialog>

    <el-dialog
      v-model="rejectDialogVisible"
      title="拒单原因"
      width="400px"
      @close="closeRejectDialog"
    >
      <el-form>
        <el-form-item label="请填写拒单原因">
          <el-input
            v-model="rejectReason"
            type="textarea"
            :rows="4"
            placeholder="请输入拒单原因"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="closeRejectDialog">取消</el-button>
        <el-button type="danger" @click="confirmReject">确认拒单</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.merchant-appointments {
  padding: 0;
}

.stats-card {
  border-radius: 12px;
  margin-bottom: 16px;
}

.appointments-card {
  border-radius: 12px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-title {
  font-size: 18px;
  font-weight: 600;
  color: #303133;
}

.header-actions {
  display: flex;
  gap: 8px;
}

.search-bar {
  display: flex;
  gap: 12px;
  margin-bottom: 16px;
  flex-wrap: wrap;
}

.pagination-wrapper {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
}

:deep(.el-tabs__header) {
  margin-bottom: 16px;
}

:deep(.el-statistic__head) {
  font-size: 14px;
  color: #909399;
}

:deep(.el-statistic__content) {
  font-size: 24px;
  font-weight: 600;
}
</style>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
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
  ElCol,
  ElTimePicker,
  ElRadioGroup,
  ElRadioButton,
  ElIcon
} from 'element-plus'
import {
  Refresh,
  Download,
  User,
  Timer,
  Check,
  Close,
  Bell,
  Edit,
  Delete,
  Calendar,
  List,
  VideoPlay
} from '@element-plus/icons-vue'
import {
  getAppointmentList,
  updateAppointment,
  cancelAppointment,
  confirmAppointment,
  callNumber,
  completeService,
  getAppointmentStats
} from '@/api/merchant/pms/appointment'
import { usePagination } from '@/composables/usePagination'
import dayjs from 'dayjs'

interface Appointment {
  id: number
  userId: number
  userName: string
  userPhone: string
  petId: number
  petName: string
  serviceItemId: number
  serviceItemName: string
  technicianId?: number
  technicianName?: string
  veterinarianId?: number
  veterinarianName?: string
  appointmentTime: string
  duration: number
  status: string
  source: string
  totalPrice: number
  deposit: number
  queueNumber?: number
  remark?: string
  cancelReason?: string
  createdAt: string
  updatedAt: string
}

const router = useRouter()
const appointments = ref<Appointment[]>([])
const loading = ref(false)
const filterStatus = ref('all')
const dialogVisible = ref(false)
const currentAppointment = ref<Appointment | null>(null)
const cancelReason = ref('')
const cancelDialogVisible = ref(false)

const searchKeyword = ref('')
const searchUserName = ref('')
const selectedDateRange = ref<[string, string] | null>(null)
const searchStatus = ref('')
const searchSource = ref('')

const { page, pageSize, total, setTotal, setPage, setPageSize } = usePagination(1, 10)

// 统计刷新定时器
let statsTimer: number | null = null

const statusTabs = [
  { value: 'all', label: '全部' },
  { value: 'pending', label: '待确认' },
  { value: 'confirmed', label: '已确认' },
  { value: 'checked_in', label: '排队中' },
  { value: 'in_service', label: '服务中' },
  { value: 'completed', label: '已完成' },
  { value: 'cancelled', label: '已取消' }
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
    waiting: today.filter(item => ['confirmed', 'checked_in'].includes(item.status)).length,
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
    result = result.filter(item =>
      item.id.toString().includes(keyword) ||
      item.serviceItemName.toLowerCase().includes(keyword)
    )
  }

  if (searchUserName.value) {
    const userName = searchUserName.value.toLowerCase()
    result = result.filter(item => item.userName.toLowerCase().includes(userName))
  }

  if (selectedDateRange.value && selectedDateRange.value[0] && selectedDateRange.value[1]) {
    const startDate = dayjs(selectedDateRange.value[0])
    const endDate = dayjs(selectedDateRange.value[1]).endOf('day')
    result = result.filter(item => {
      const appointmentTime = dayjs(item.appointmentTime)
      return appointmentTime.isAfter(startDate) && appointmentTime.isBefore(endDate)
    })
  }

  if (searchStatus.value) {
    result = result.filter(item => item.status === searchStatus.value)
  }

  if (searchSource.value) {
    result = result.filter(item => item.source === searchSource.value)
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
    pending: 'warning',
    confirmed: 'primary',
    checked_in: 'warning',
    in_service: 'primary',
    completed: 'success',
    cancelled: 'info'
  }
  return map[status] || 'info'
}

const getStatusText = (status: string) => {
  const map: Record<string, string> = {
    pending: '待确认',
    confirmed: '已确认',
    checked_in: '排队中',
    in_service: '服务中',
    completed: '已完成',
    cancelled: '已取消'
  }
  return map[status] || status
}

const getSourceText = (source: string) => {
  const map: Record<string, string> = {
    online: '线上预约',
    offline: '到店预约',
    phone: '电话预约'
  }
  return map[source] || source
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
    const params: any = {
      page: page.value,
      pageSize: pageSize.value
    }

    if (filterStatus.value !== 'all') {
      params.status = filterStatus.value
    }

    if (searchKeyword.value) {
      params.keyword = searchKeyword.value
    }

    if (searchUserName.value) {
      params.keyword = searchUserName.value
    }

    if (selectedDateRange.value && selectedDateRange.value[0]) {
      params.startDate = selectedDateRange.value[0]
    }

    if (selectedDateRange.value && selectedDateRange.value[1]) {
      params.endDate = selectedDateRange.value[1]
    }

    const res = await getAppointmentList(params)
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

const fetchStats = async () => {
  try {
    const startDate = dayjs().format('YYYY-MM-DD')
    const endDate = startDate
    const stats = await getAppointmentStats({ startDate, endDate })
    console.log('今日统计:', stats)
  } catch (error) {
    console.error('获取统计数据失败:', error)
  }
}

const handleViewDetail = (row: Appointment) => {
  currentAppointment.value = row
  dialogVisible.value = true
}

const handleEdit = (row: Appointment) => {
  router.push(`/merchant/appointments/edit/${row.id}`)
}

const handleCallNumber = async (row: Appointment) => {
  try {
    await callNumber(row.id)
    ElMessage.success('叫号成功，请开始服务')
    fetchAppointments()
  } catch (error) {
    console.error('叫号失败:', error)
    ElMessage.error('叫号失败，请稍后重试')
  }
}

const handleComplete = async (row: Appointment) => {
  try {
    await completeService(row.id)
    ElMessage.success('服务已完成')
    fetchAppointments()
  } catch (error) {
    console.error('完成服务失败:', error)
    ElMessage.error('操作失败，请稍后重试')
  }
}

const handleCancel = () => {
  if (!currentAppointment.value) return
  cancelDialogVisible.value = true
}

const confirmCancel = async () => {
  if (!currentAppointment.value) return
  if (!cancelReason.value.trim()) {
    ElMessage.warning('请填写取消原因')
    return
  }
  try {
    await cancelAppointment(currentAppointment.value.id, cancelReason.value)
    ElMessage.success('已取消')
    dialogVisible.value = false
    cancelDialogVisible.value = false
    cancelReason.value = ''
    fetchAppointments()
  } catch (error) {
    console.error('取消失败:', error)
    ElMessage.error('取消失败，请稍后重试')
  }
}

const handleConfirm = async (row: Appointment) => {
  try {
    await confirmAppointment(row.id)
    ElMessage.success('已确认')
    fetchAppointments()
  } catch (error) {
    console.error('确认失败:', error)
    ElMessage.error('操作失败，请稍后重试')
  }
}

const closeDialog = () => {
  dialogVisible.value = false
  cancelReason.value = ''
  currentAppointment.value = null
}

const closeCancelDialog = () => {
  cancelDialogVisible.value = false
  cancelReason.value = ''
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
  selectedDateRange.value = null
  searchStatus.value = ''
  searchSource.value = ''
  filterStatus.value = 'all'
  setPage(1)
}

const goToQueueManagement = () => {
  router.push('/merchant/appointments/queue')
}

const goToCalendar = () => {
  router.push('/merchant/appointments/calendar')
}

const goToAllocation = () => {
  router.push('/merchant/appointments/allocation')
}

const handleTabChange = () => {
  setPage(1)
  fetchAppointments()
}

const exportAppointments = () => {
  const data = filteredAppointments.value
  if (data.length === 0) {
    ElMessage.warning('没有可导出的数据')
    return
  }

  const headers = ['预约编号', '用户名称', '用户电话', '宠物名称', '服务名称', '技师', '预约时间', '时段', '排队号', '总价', '状态', '来源', '备注']
  const rows = data.map(item => [
    item.id,
    item.userName,
    item.userPhone || '-',
    item.petName,
    item.serviceItemName,
    item.technicianName || item.veterinarianName || '-',
    dayjs(item.appointmentTime).format('YYYY-MM-DD HH:mm:ss'),
    getTimeSlot(item.appointmentTime),
    item.queueNumber || '-',
    `¥${item.totalPrice.toFixed(2)}`,
    getStatusText(item.status),
    getSourceText(item.source),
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

const startAutoRefresh = () => {
  // 每 30 秒刷新一次统计数据
  statsTimer = window.setInterval(() => {
    fetchStats()
  }, 30000)
}

const stopAutoRefresh = () => {
  if (statsTimer) {
    clearInterval(statsTimer)
    statsTimer = null
  }
}

onMounted(() => {
  fetchAppointments()
  fetchStats()
  startAutoRefresh()
})

onUnmounted(() => {
  stopAutoRefresh()
})
</script>

<template>
  <div class="pms-appointments">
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
          <span class="card-title">PMS 预约管理</span>
          <div class="header-actions">
            <el-button type="warning" @click="goToQueueManagement">
              <el-icon><Bell /></el-icon>
              排队管理
              <el-tag v-if="queueCount > 0" type="danger" size="small" style="margin-left: 8px;">
                {{ queueCount }}人
              </el-tag>
            </el-button>
            <el-button type="info" @click="goToCalendar">
              <el-icon><Calendar /></el-icon>
              日历视图
            </el-button>
            <el-button type="primary" @click="goToAllocation">
              <el-icon><List /></el-icon>
              预约分配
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
          placeholder="搜索预约编号/服务名称"
          style="width: 180px"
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
          v-model="selectedDateRange"
          type="daterange"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          value-format="YYYY-MM-DD"
          style="width: 240px"
          @change="setPage(1)"
        />
        <el-select
          v-model="searchStatus"
          placeholder="预约状态"
          clearable
          style="width: 120px"
        >
          <el-option label="待确认" value="pending" />
          <el-option label="已确认" value="confirmed" />
          <el-option label="排队中" value="checked_in" />
          <el-option label="服务中" value="in_service" />
          <el-option label="已完成" value="completed" />
          <el-option label="已取消" value="cancelled" />
        </el-select>
        <el-select
          v-model="searchSource"
          placeholder="预约来源"
          clearable
          style="width: 120px"
        >
          <el-option label="线上预约" value="online" />
          <el-option label="到店预约" value="offline" />
          <el-option label="电话预约" value="phone" />
        </el-select>
        <el-button @click="resetFilters">重置</el-button>
      </div>

      <el-table :data="paginatedAppointments" v-loading="loading" style="width: 100%">
        <el-table-column prop="id" label="预约编号" width="100" />
        <el-table-column prop="userName" label="用户名称" width="120" />
        <el-table-column prop="petName" label="宠物名称" width="100" />
        <el-table-column prop="serviceItemName" label="服务项目" min-width="150" />
        <el-table-column label="技师/兽医" min-width="120">
          <template #default="{ row }">
            <span v-if="row.technicianName">{{ row.technicianName }}</span>
            <span v-else-if="row.veterinarianName">{{ row.veterinarianName }}</span>
            <span v-else>-</span>
          </template>
        </el-table-column>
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
        <el-table-column label="来源" width="100">
          <template #default="{ row }">
            <el-tag size="small" type="info">{{ getSourceText(row.source) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)" size="small">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="220" fixed="right">
          <template #default="{ row }">
            <el-button
              type="primary"
              size="small"
              link
              @click="handleViewDetail(row)"
            >
              详情
            </el-button>
            <el-button
              v-if="['pending', 'confirmed'].includes(row.status)"
              type="primary"
              size="small"
              link
              @click="handleEdit(row)"
            >
              编辑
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
              v-if="row.status === 'pending'"
              type="success"
              size="small"
              link
              @click="handleConfirm(row)"
            >
              确认
            </el-button>
            <el-button
              v-if="['pending', 'confirmed'].includes(row.status)"
              type="danger"
              size="small"
              link
              @click="handleCancel()"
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
      width="600px"
      @close="closeDialog"
    >
      <el-form v-if="currentAppointment" label-width="120px">
        <el-form-item label="预约编号">
          <span>{{ currentAppointment.id }}</span>
        </el-form-item>
        <el-form-item label="用户名称">
          <span>{{ currentAppointment.userName }}</span>
        </el-form-item>
        <el-form-item label="用户电话">
          <span>{{ currentAppointment.userPhone || '-' }}</span>
        </el-form-item>
        <el-form-item label="宠物名称">
          <span>{{ currentAppointment.petName }}</span>
        </el-form-item>
        <el-form-item label="服务项目">
          <span>{{ currentAppointment.serviceItemName }}</span>
        </el-form-item>
        <el-form-item label="技师/兽医">
          <span v-if="currentAppointment.technicianName">{{ currentAppointment.technicianName }}</span>
          <span v-else-if="currentAppointment.veterinarianName">{{ currentAppointment.veterinarianName }}</span>
          <span v-else>未分配</span>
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
        <el-form-item label="预约来源">
          <el-tag size="small" type="info">{{ getSourceText(currentAppointment.source) }}</el-tag>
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
        <el-form-item v-if="currentAppointment.cancelReason" label="取消原因">
          <span>{{ currentAppointment.cancelReason }}</span>
        </el-form-item>
      </el-form>

      <template #footer>
        <div v-if="currentAppointment && currentAppointment.status === 'pending'">
          <el-button type="success" :icon="Check" @click="handleConfirm(currentAppointment)">
            确认
          </el-button>
          <el-button type="danger" :icon="Close" @click="handleCancel">
            取消
          </el-button>
        </div>
        <div v-else>
          <el-button @click="closeDialog">关闭</el-button>
        </div>
      </template>
    </el-dialog>

    <el-dialog
      v-model="cancelDialogVisible"
      title="取消预约"
      width="400px"
      @close="closeCancelDialog"
    >
      <el-form>
        <el-form-item label="取消原因">
          <el-input
            v-model="cancelReason"
            type="textarea"
            :rows="4"
            placeholder="请输入取消原因"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="closeCancelDialog">取消</el-button>
        <el-button type="danger" @click="confirmCancel">确认取消</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.pms-appointments {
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

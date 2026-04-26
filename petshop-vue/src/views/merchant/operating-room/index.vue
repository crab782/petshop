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
  ElDescriptions,
  ElDescriptionsItem,
  ElCalendar,
  ElTabs,
  ElTabPane,
  ElBadge,
  ElAlert
} from 'element-plus'
import { Refresh, Plus, View, Calendar, Grid } from '@element-plus/icons-vue'
import {
  getMerchantOperatingRoomSchedules,
  updateOperatingRoomScheduleStatus,
  type OperatingRoomSchedule
} from '@/api/medical'
import { usePagination } from '@/composables/usePagination'
import dayjs from 'dayjs'

const router = useRouter()
const schedules = ref<OperatingRoomSchedule[]>([])
const loading = ref(false)
const viewMode = ref<'table' | 'calendar'>('table')
const detailDialogVisible = ref(false)
const currentSchedule = ref<OperatingRoomSchedule | null>(null)
const filterStatus = ref('all')
const searchKeyword = ref('')
const searchRoomName = ref('')
const searchSurgeonName = ref('')
const selectedDateRange = ref<[string, string] | null>(null)
const calendarDate = ref(new Date())

const { page, pageSize, total, setTotal, setPage, setPageSize } = usePagination(1, 10)

const statusOptions = [
  { value: 'all', label: '全部' },
  { value: 'scheduled', label: '已安排' },
  { value: 'in_progress', label: '进行中' },
  { value: 'completed', label: '已完成' },
  { value: 'cancelled', label: '已取消' }
]

const roomOptions = [
  { value: 'all', label: '全部手术室' },
  { value: '手术室 1', label: '手术室 1' },
  { value: '手术室 2', label: '手术室 2' },
  { value: '手术室 3', label: '手术室 3' }
]

const getStatusType = (status: string): 'primary' | 'danger' | 'success' | 'warning' | 'info' => {
  const map: Record<string, 'primary' | 'danger' | 'success' | 'warning' | 'info'> = {
    scheduled: 'primary',
    in_progress: 'warning',
    completed: 'success',
    cancelled: 'info'
  }
  return map[status] || 'info'
}

const getStatusText = (status: string) => {
  const map: Record<string, string> = {
    scheduled: '已安排',
    in_progress: '进行中',
    completed: '已完成',
    cancelled: '已取消'
  }
  return map[status] || status
}

const filteredSchedules = computed(() => {
  let result = schedules.value

  if (filterStatus.value !== 'all') {
    result = result.filter(item => item.status === filterStatus.value)
  }

  if (searchKeyword.value) {
    const keyword = searchKeyword.value.toLowerCase()
    result = result.filter(item =>
      item.petName.toLowerCase().includes(keyword) ||
      item.surgeryName.toLowerCase().includes(keyword)
    )
  }

  if (searchRoomName.value && searchRoomName.value !== 'all') {
    result = result.filter(item => item.roomName === searchRoomName.value)
  }

  if (searchSurgeonName.value) {
    result = result.filter(item =>
      item.surgeonName.toLowerCase().includes(searchSurgeonName.value.toLowerCase())
    )
  }

  if (selectedDateRange.value && selectedDateRange.value.length === 2) {
    const startDate = dayjs(selectedDateRange.value[0])
    const endDate = dayjs(selectedDateRange.value[1]).endOf('day')
    result = result.filter(item => {
      const surgeryDate = dayjs(item.surgeryDate)
      return surgeryDate.isAfter(startDate) && surgeryDate.isBefore(endDate)
    })
  }

  return result
})

const paginatedSchedules = computed(() => {
  const start = (page.value - 1) * pageSize.value
  const end = start + pageSize.value
  return filteredSchedules.value.slice(start, end)
})

const totalCount = computed(() => filteredSchedules.value.length)

const calendarData = computed(() => {
  const data: Record<string, OperatingRoomSchedule[]> = {}
  filteredSchedules.value.forEach(schedule => {
    const dateKey = dayjs(schedule.surgeryDate).format('YYYY-MM-DD')
    if (!data[dateKey]) {
      data[dateKey] = []
    }
    data[dateKey].push(schedule)
  })
  return data
})

const fetchSchedules = async () => {
  loading.value = true
  try {
    const res = await getMerchantOperatingRoomSchedules()
    // request.ts拦截器已解包，res直接是数据数组
    schedules.value = res || []
    setTotal(schedules.value.length)
  } catch (error) {
    console.error('获取手术室排期列表失败:', error)
    ElMessage.error('获取手术室排期列表失败，请稍后重试')
    schedules.value = []
  } finally {
    loading.value = false
  }
}

const handleViewDetail = (row: OperatingRoomSchedule) => {
  currentSchedule.value = row
  detailDialogVisible.value = true
}

const handleUpdateStatus = async (row: OperatingRoomSchedule, newStatus: string) => {
  try {
    await updateOperatingRoomScheduleStatus(row.id, newStatus)
    ElMessage.success('状态更新成功')
    fetchSchedules()
  } catch (error) {
    console.error('更新状态失败:', error)
    ElMessage.error('更新状态失败，请稍后重试')
  }
}

const handleCreate = () => {
  router.push('/merchant/operating-room/schedule')
}

const handlePageChange = (newPage: number) => {
  setPage(newPage)
}

const handleSizeChange = (newSize: number) => {
  setPageSize(newSize)
}

const resetFilters = () => {
  searchKeyword.value = ''
  searchRoomName.value = 'all'
  searchSurgeonName.value = ''
  selectedDateRange.value = null
  filterStatus.value = 'all'
  setPage(1)
}

const closeDetailDialog = () => {
  detailDialogVisible.value = false
  currentSchedule.value = null
}

const getSchedulesForDate = (date: Date) => {
  const dateKey = dayjs(date).format('YYYY-MM-DD')
  return calendarData.value[dateKey] || []
}

const hasSchedule = (date: Date) => {
  return getSchedulesForDate(date).length > 0
}

onMounted(() => {
  fetchSchedules()
})
</script>

<template>
  <div class="operating-room">
    <el-card shadow="hover" class="header-card">
      <template #header>
        <div class="card-header">
          <span class="card-title">手术室排期管理</span>
          <div class="header-actions">
            <el-button type="primary" :icon="Plus" @click="handleCreate">
              安排手术
            </el-button>
            <el-button
              :type="viewMode === 'table' ? 'primary' : 'default'"
              :icon="Grid"
              @click="viewMode = 'table'"
            >
              表格视图
            </el-button>
            <el-button
              :type="viewMode === 'calendar' ? 'primary' : 'default'"
              :icon="Calendar"
              @click="viewMode = 'calendar'"
            >
              日历视图
            </el-button>
            <el-button type="success" :icon="Refresh" @click="fetchSchedules">
              刷新
            </el-button>
          </div>
        </div>
      </template>

      <el-alert
        v-if="viewMode === 'calendar'"
        title="日历视图说明：蓝色 - 已安排，橙色 - 进行中，绿色 - 已完成"
        type="info"
        :closable="false"
        style="margin-bottom: 16px;"
      />

      <div v-if="viewMode === 'table'" class="search-bar">
        <el-input
          v-model="searchKeyword"
          placeholder="搜索宠物名称或手术名称"
          style="width: 200px"
          clearable
          @keyup.enter="setPage(1)"
        />
        <el-input
          v-model="searchSurgeonName"
          placeholder="搜索医生姓名"
          style="width: 150px"
          clearable
          @keyup.enter="setPage(1)"
        />
        <el-select
          v-model="searchRoomName"
          placeholder="选择手术室"
          style="width: 150px"
          @change="setPage(1)"
        >
          <el-option
            v-for="option in roomOptions"
            :key="option.value"
            :label="option.label"
            :value="option.value"
          />
        </el-select>
        <el-date-picker
          v-model="selectedDateRange"
          type="daterange"
          range-separator="至"
          start-placeholder="手术开始日期"
          end-placeholder="手术结束日期"
          value-format="YYYY-MM-DD"
          style="width: 240px"
          @change="setPage(1)"
        />
        <el-select
          v-model="filterStatus"
          placeholder="状态筛选"
          style="width: 120px"
          @change="setPage(1)"
        >
          <el-option
            v-for="option in statusOptions"
            :key="option.value"
            :label="option.label"
            :value="option.value"
          />
        </el-select>
        <el-button @click="resetFilters">重置</el-button>
      </div>

      <div v-if="viewMode === 'table'">
        <el-table :data="paginatedSchedules" v-loading="loading" style="width: 100%">
          <el-table-column prop="id" label="ID" width="80" />
          <el-table-column prop="recordId" label="病历编号" width="100" />
          <el-table-column prop="petName" label="宠物名称" width="120" />
          <el-table-column prop="surgeryName" label="手术名称" min-width="150" />
          <el-table-column prop="roomName" label="手术室" width="100" />
          <el-table-column prop="surgeonName" label="主刀医生" width="100" />
          <el-table-column label="手术日期" width="180">
            <template #default="{ row }">
              <div>{{ dayjs(row.surgeryDate).format('YYYY-MM-DD') }}</div>
              <el-tag size="small" type="info">
                {{ dayjs(row.surgeryDate).format('HH:mm') }}
                {{ row.endTime ? `- ${dayjs(row.endTime).format('HH:mm')}` : '' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="状态" width="100">
            <template #default="{ row }">
              <el-tag :type="getStatusType(row.status)" size="small">
                {{ getStatusText(row.status) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="200" fixed="right">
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
                v-if="row.status === 'scheduled'"
                type="warning"
                size="small"
                link
                @click="handleUpdateStatus(row, 'in_progress')"
              >
                开始
              </el-button>
              <el-button
                v-if="row.status === 'in_progress'"
                type="success"
                size="small"
                link
                @click="handleUpdateStatus(row, 'completed')"
              >
                完成
              </el-button>
              <el-button
                v-if="row.status === 'scheduled' || row.status === 'in_progress'"
                type="danger"
                size="small"
                link
                @click="handleUpdateStatus(row, 'cancelled')"
              >
                取消
              </el-button>
            </template>
          </el-table-column>
          <template #empty>
            <el-empty description="暂无手术室排期数据" />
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
      </div>

      <div v-else-if="viewMode === 'calendar'">
        <el-calendar v-model="calendarDate">
          <template #date-cell="{ data }">
            <div class="calendar-cell-content">
              <div class="day-number">{{ data.day.split('-').pop() }}</div>
              <div v-if="hasSchedule(data.date)" class="schedule-indicators">
                <el-badge
                  v-for="(count, index) in [
                    getSchedulesForDate(data.date).filter(s => s.status === 'scheduled').length,
                    getSchedulesForDate(data.date).filter(s => s.status === 'in_progress').length,
                    getSchedulesForDate(data.date).filter(s => s.status === 'completed').length
                  ]"
                  :key="index"
                  :value="count"
                  :type="index === 0 ? 'primary' : index === 1 ? 'warning' : 'success'"
                  style="margin: 2px;"
                  :hidden="count === 0"
                />
              </div>
              <div v-if="hasSchedule(data.date)" class="schedule-count">
                共{{ getSchedulesForDate(data.date).length }}台
              </div>
            </div>
          </template>
        </el-calendar>
      </div>
    </el-card>

    <el-dialog
      v-model="detailDialogVisible"
      title="手术排期详情"
      width="700px"
      @close="closeDetailDialog"
    >
      <el-descriptions v-if="currentSchedule" :column="2" border>
        <el-descriptions-item label="排期编号">{{ currentSchedule.id }}</el-descriptions-item>
        <el-descriptions-item label="病历编号">{{ currentSchedule.recordId }}</el-descriptions-item>
        <el-descriptions-item label="宠物名称">{{ currentSchedule.petName }}</el-descriptions-item>
        <el-descriptions-item label="手术名称">{{ currentSchedule.surgeryName }}</el-descriptions-item>
        <el-descriptions-item label="手术室">{{ currentSchedule.roomName }}</el-descriptions-item>
        <el-descriptions-item label="主刀医生">{{ currentSchedule.surgeonName }}</el-descriptions-item>
        <el-descriptions-item label="手术日期">
          {{ dayjs(currentSchedule.surgeryDate).format('YYYY-MM-DD') }}
        </el-descriptions-item>
        <el-descriptions-item label="手术时间">
          {{ dayjs(currentSchedule.surgeryDate).format('HH:mm') }}
          {{ currentSchedule.endTime ? `- ${dayjs(currentSchedule.endTime).format('HH:mm')}` : '' }}
        </el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="getStatusType(currentSchedule.status)" size="small">
            {{ getStatusText(currentSchedule.status) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item v-if="currentSchedule.assistantNames && currentSchedule.assistantNames.length" label="助手医生" :span="2">
          <el-tag
            v-for="(name, index) in currentSchedule.assistantNames"
            :key="index"
            size="small"
            style="margin-right: 8px;"
          >
            {{ name }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item v-if="currentSchedule.notes" label="备注" :span="2">
          {{ currentSchedule.notes }}
        </el-descriptions-item>
      </el-descriptions>
      <template #footer>
        <el-button @click="closeDetailDialog">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.operating-room {
  padding: 0;
}

.header-card {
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

.calendar-cell {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 4px;
}

.calendar-cell-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
}

.day-number {
  font-weight: 600;
  margin-bottom: 4px;
}

.schedule-indicators {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 2px;
  margin-bottom: 2px;
}

.schedule-count {
  font-size: 12px;
  color: #909399;
}

:deep(.el-calendar-table__today) {
  font-weight: bold;
}

:deep(.el-calendar-table .el-calendar-day) {
  height: 80px;
  padding: 8px;
}
</style>

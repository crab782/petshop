<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import {
  ElCard,
  ElButton,
  ElCalendar,
  ElTag,
  ElDialog,
  ElTable,
  ElTableColumn,
  ElMessage,
  ElMessageBox,
  ElEmpty,
  ElSkeleton
} from 'element-plus'
import { Plus, Edit, Delete, View } from '@element-plus/icons-vue'
import { scheduleApi, type Schedule, type TimeSlot } from '@/api/schedule'

const router = useRouter()

const loading = ref(false)
const currentDate = ref(new Date())
const schedules = ref<Schedule[]>([])
const selectedDate = ref<string | null>(null)
const detailDialogVisible = ref(false)
const selectedSchedule = ref<Schedule | null>(null)

const calendarDate = computed({
  get: () => currentDate.value,
  set: (val) => {
    currentDate.value = val
  }
})

const fetchSchedules = async () => {
  loading.value = true
  try {
    const year = currentDate.value.getFullYear()
    const month = currentDate.value.getMonth()
    const startDate = new Date(year, month, 1).toISOString().split('T')[0]
    const endDate = new Date(year, month + 1, 0).toISOString().split('T')[0]

    const res = await scheduleApi.getSchedulesByDateRange(startDate, endDate)
    // request.ts拦截器已解包，res直接是数据数组
    schedules.value = res || []
  } catch (error) {
    console.error('获取排班数据失败:', error)
    schedules.value = []
  } finally {
    loading.value = false
  }
}

const getSchedulesByDate = (date: string): Schedule[] => {
  return schedules.value.filter(s => s.scheduleDate === date)
}

const formatDate = (date: Date): string => {
  return date.toISOString().split('T')[0]
}

const handleDateClick = (date: Date) => {
  const dateStr = formatDate(date)
  selectedDate.value = dateStr
  const daySchedules = getSchedulesByDate(dateStr)
  if (daySchedules.length === 1) {
    handleViewSchedule(daySchedules[0])
  } else if (daySchedules.length > 1) {
    detailDialogVisible.value = true
  } else {
    handleAddSchedule(dateStr)
  }
}

const handleAddSchedule = (date?: string) => {
  if (date) {
    router.push({ path: '/merchant/schedule/edit', query: { date } })
  } else {
    router.push('/merchant/schedule/edit')
  }
}

const handleEditSchedule = (schedule: Schedule) => {
  router.push(`/merchant/schedule/edit/${schedule.id}`)
}

const handleViewSchedule = async (schedule: Schedule) => {
  try {
    const detail = await scheduleApi.getSchedule(schedule.id)
    selectedSchedule.value = detail
    detailDialogVisible.value = true
  } catch (error) {
    console.error('获取排班详情失败:', error)
    ElMessage.error('获取排班详情失败')
  }
}

const handleDeleteSchedule = async (schedule: Schedule) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除 ${schedule.scheduleDate} 的排班吗？此操作不可恢复！`,
      '删除确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    await scheduleApi.deleteSchedule(schedule.id)
    ElMessage.success('删除成功')
    fetchSchedules()
    if (selectedSchedule.value?.id === schedule.id) {
      selectedSchedule.value = null
      detailDialogVisible.value = false
    }
  } catch (error: any) {
    if (error !== 'cancel') {
      console.error('删除失败:', error)
      ElMessage.error('删除失败')
    }
  }
}

const getTotalSlots = (schedule: Schedule): number => {
  if (!schedule.timeSlots || schedule.timeSlots.length === 0) return 0
  return schedule.timeSlots.reduce((sum, slot) => sum + slot.totalSlots, 0)
}

const getAvailableSlots = (schedule: Schedule): number => {
  if (!schedule.timeSlots || schedule.timeSlots.length === 0) return 0
  return schedule.timeSlots.reduce((sum, slot) => sum + slot.availableSlots, 0)
}

watch(currentDate, () => {
  fetchSchedules()
}, { immediate: false })

onMounted(() => {
  fetchSchedules()
})
</script>

<template>
  <div class="schedule-page">
    <div class="page-header">
      <h2 class="page-title">排班管理</h2>
      <el-button type="primary" @click="handleAddSchedule()">
        <el-icon><Plus /></el-icon>
        创建排班
      </el-button>
    </div>

    <el-card class="calendar-card" v-loading="loading">
      <el-calendar v-model="calendarDate">
        <template #date-cell="{ data }">
          <div class="calendar-cell" @click="handleDateClick(data.date)">
            <div class="date-number">{{ data.day.split('-')[2] }}</div>
            <div class="schedule-info" v-if="getSchedulesByDate(data.day).length > 0">
              <div
                v-for="(schedule, index) in getSchedulesByDate(data.day).slice(0, 2)"
                :key="schedule.id"
                class="schedule-item"
              >
                <el-tag
                  :type="schedule.status === 'active' ? 'success' : 'info'"
                  size="small"
                  class="schedule-tag"
                >
                  {{ schedule.serviceName || `服务${schedule.serviceId}` }}
                </el-tag>
                <div class="slot-info">
                  可预约: {{ getAvailableSlots(schedule) }}/{{ getTotalSlots(schedule) }}
                </div>
              </div>
              <div v-if="getSchedulesByDate(data.day).length > 2" class="more-info">
                +{{ getSchedulesByDate(data.day).length - 2 }} 更多
              </div>
            </div>
          </div>
        </template>
      </el-calendar>
    </el-card>

    <el-dialog
      v-model="detailDialogVisible"
      :title="selectedDate ? `${selectedDate} 排班详情` : '排班详情'"
      width="800px"
      destroy-on-close
    >
      <div v-if="selectedSchedule" class="schedule-detail">
        <div class="detail-header">
          <div class="detail-info">
            <p><strong>服务:</strong> {{ selectedSchedule.serviceName || `服务${selectedSchedule.serviceId}` }}</p>
            <p><strong>日期:</strong> {{ selectedSchedule.scheduleDate }}</p>
            <p>
              <strong>状态:</strong>
              <el-tag :type="selectedSchedule.status === 'active' ? 'success' : 'info'" size="small">
                {{ selectedSchedule.status === 'active' ? '启用' : '禁用' }}
              </el-tag>
            </p>
          </div>
          <div class="detail-actions">
            <el-button type="primary" @click="handleEditSchedule(selectedSchedule)">
              <el-icon><Edit /></el-icon>
              编辑
            </el-button>
            <el-button type="danger" @click="handleDeleteSchedule(selectedSchedule)">
              <el-icon><Delete /></el-icon>
              删除
            </el-button>
          </div>
        </div>

        <div class="time-slots-section">
          <h4>时间段列表</h4>
          <el-table :data="selectedSchedule.timeSlots || []" border style="width: 100%">
            <el-table-column prop="startTime" label="开始时间" width="120" />
            <el-table-column prop="endTime" label="结束时间" width="120" />
            <el-table-column prop="totalSlots" label="总名额" width="100" />
            <el-table-column prop="availableSlots" label="可预约名额" width="120">
              <template #default="{ row }">
                <el-tag :type="row.availableSlots > 0 ? 'success' : 'danger'" size="small">
                  {{ row.availableSlots }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="bookedSlots" label="已预约" width="100" />
          </el-table>
          <el-empty v-if="!selectedSchedule.timeSlots || selectedSchedule.timeSlots.length === 0" description="暂无时间段数据" />
        </div>
      </div>

      <div v-else-if="selectedDate && getSchedulesByDate(selectedDate).length > 0" class="schedule-list">
        <el-table :data="getSchedulesByDate(selectedDate)" border style="width: 100%">
          <el-table-column prop="serviceName" label="服务名称" min-width="150">
            <template #default="{ row }">
              {{ row.serviceName || `服务${row.serviceId}` }}
            </template>
          </el-table-column>
          <el-table-column label="总名额" width="100">
            <template #default="{ row }">
              {{ getTotalSlots(row) }}
            </template>
          </el-table-column>
          <el-table-column label="可预约" width="100">
            <template #default="{ row }">
              <el-tag :type="getAvailableSlots(row) > 0 ? 'success' : 'danger'" size="small">
                {{ getAvailableSlots(row) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="status" label="状态" width="80">
            <template #default="{ row }">
              <el-tag :type="row.status === 'active' ? 'success' : 'info'" size="small">
                {{ row.status === 'active' ? '启用' : '禁用' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="180" fixed="right">
            <template #default="{ row }">
              <el-button type="primary" link @click="handleViewSchedule(row)">
                <el-icon><View /></el-icon>
                查看
              </el-button>
              <el-button type="primary" link @click="handleEditSchedule(row)">
                <el-icon><Edit /></el-icon>
                编辑
              </el-button>
              <el-button type="danger" link @click="handleDeleteSchedule(row)">
                <el-icon><Delete /></el-icon>
                删除
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>
      <el-empty v-else description="暂无排班数据" />
    </el-dialog>
  </div>
</template>

<style scoped>
.schedule-page {
  padding: 0;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.page-title {
  font-size: 20px;
  font-weight: 600;
  color: #303133;
  margin: 0;
}

.calendar-card {
  margin-bottom: 20px;
}

.calendar-cell {
  min-height: 80px;
  padding: 4px;
  cursor: pointer;
  transition: background-color 0.2s;
}

.calendar-cell:hover {
  background-color: #f5f7fa;
}

.date-number {
  font-size: 14px;
  font-weight: 500;
  color: #303133;
  margin-bottom: 4px;
}

.schedule-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.schedule-item {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.schedule-tag {
  font-size: 10px;
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.slot-info {
  font-size: 10px;
  color: #909399;
}

.more-info {
  font-size: 10px;
  color: #409eff;
  margin-top: 2px;
}

.schedule-detail {
  padding: 0;
}

.detail-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 20px;
  padding-bottom: 16px;
  border-bottom: 1px solid #ebeef5;
}

.detail-info p {
  margin: 8px 0;
  font-size: 14px;
  color: #606266;
}

.detail-actions {
  display: flex;
  gap: 8px;
}

.time-slots-section h4 {
  margin: 0 0 12px 0;
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

.schedule-list {
  padding: 0;
}
</style>

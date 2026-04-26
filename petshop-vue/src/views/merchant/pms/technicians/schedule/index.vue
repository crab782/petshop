<template>
  <div class="technician-schedule-page">
    <div class="page-header">
      <h2 class="page-title">技师排班管理</h2>
      <div class="header-actions">
        <el-radio-group v-model="viewMode" size="default" @change="handleViewModeChange">
          <el-radio-button label="day">日视图</el-radio-button>
          <el-radio-button label="week">周视图</el-radio-button>
          <el-radio-button label="month">月视图</el-radio-button>
        </el-radio-group>
        <el-button type="primary" @click="handleCreateSchedule">
          <el-icon><Plus /></el-icon>
          添加排班
        </el-button>
      </div>
    </div>

    <el-row :gutter="20" class="stats-cards">
      <el-col :span="6">
        <el-card shadow="hover">
          <div class="stat-card">
            <div class="stat-icon" style="background-color: #409EFF">
              <el-icon><Calendar /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ stats.totalSchedules }}</div>
              <div class="stat-label">总排班数</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover">
          <div class="stat-card">
            <div class="stat-icon" style="background-color: #67C23A">
              <el-icon><Clock /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ stats.totalWorkHours }}</div>
              <div class="stat-label">总工时</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover">
          <div class="stat-card">
            <div class="stat-icon" style="background-color: #E6A23C">
              <el-icon><TrendCharts /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ stats.avgWorkHours }}</div>
              <div class="stat-label">人均工时</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover">
          <div class="stat-card">
            <div class="stat-icon" style="background-color: #F56C6C">
              <el-icon><PieChart /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ stats.utilizationRate }}%</div>
              <div class="stat-label">利用率</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-card class="calendar-card" v-loading="loading">
      <template #header>
        <div class="card-header">
          <div class="date-nav">
            <el-button :icon="ArrowLeft" circle @click="handlePrev" />
            <el-button text @click="handleToday">今天</el-button>
            <el-button :icon="ArrowRight" circle @click="handleNext" />
            <span class="current-date">{{ currentDateLabel }}</span>
          </div>
          <div class="filter-section">
            <el-select
              v-model="filterTechnicianId"
              placeholder="选择技师"
              clearable
              style="width: 200px"
              @change="fetchSchedules"
            >
              <el-option
                v-for="tech in technicians"
                :key="tech.id"
                :label="tech.name"
                :value="tech.id"
              />
            </el-select>
          </div>
        </div>
      </template>

      <div v-if="viewMode === 'month'" class="month-view">
        <el-calendar v-model="currentDate">
          <template #date-cell="{ data }">
            <div class="calendar-cell" :class="{ 'is-today': data.isToday }">
              <div class="date-number">{{ data.day.split('-')[2] }}</div>
              <div class="schedules-container">
                <div
                  v-for="schedule in getSchedulesForDate(data.day)"
                  :key="schedule.id"
                  class="schedule-chip"
                  :class="getShiftTypeClass(schedule.shiftType)"
                  @click.stop="handleEditSchedule(schedule)"
                >
                  <span class="chip-text">{{ schedule.technicianName }}</span>
                  <span class="chip-time">{{ formatTime(schedule.startTime) }}</span>
                </div>
              </div>
            </div>
          </template>
        </el-calendar>
      </div>

      <div v-else-if="viewMode === 'week'" class="week-view">
        <el-table :data="weekScheduleData" border style="width: 100%">
          <el-table-column label="时间" width="100" fixed>
            <template #default="{ row }">
              <div class="time-slot">{{ row.time }}</div>
            </template>
          </el-table-column>
          <el-table-column
            v-for="day in weekDays"
            :key="day.date"
            :label="getDayLabel(day.date)"
            min-width="140"
          >
            <template #default="{ row }">
              <div class="week-cell" :class="{ 'is-today': day.isToday }">
                <div
                  v-for="schedule in getWeekSchedules(day.date, row.time)"
                  :key="schedule.id"
                  class="schedule-block"
                  :class="getShiftTypeClass(schedule.shiftType)"
                  @click="handleEditSchedule(schedule)"
                >
                  <div class="block-content">
                    <div class="block-tech">{{ schedule.technicianName }}</div>
                    <div class="block-shift">{{ getShiftTypeLabel(schedule.shiftType) }}</div>
                  </div>
                </div>
              </div>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <div v-else-if="viewMode === 'day'" class="day-view">
        <el-table :data="dayScheduleData" border style="width: 100%">
          <el-table-column label="时间段" width="150" fixed>
            <template #default="{ row }">
              <div class="time-slot">{{ row.timeSlot }}</div>
            </template>
          </el-table-column>
          <el-table-column
            v-for="tech in filteredTechnicians"
            :key="tech.id"
            :label="tech.name"
            min-width="120"
          >
            <template #default="{ row }">
              <div class="day-cell">
                <div
                  v-if="row.schedules[tech.id]"
                  class="schedule-block day-schedule"
                  :class="getShiftTypeClass(row.schedules[tech.id].shiftType)"
                  @click="handleEditSchedule(row.schedules[tech.id])"
                >
                  <div class="block-content">
                    <div class="block-shift">{{ getShiftTypeLabel(row.schedules[tech.id].shiftType) }}</div>
                    <div class="block-time">
                      {{ row.schedules[tech.id].startTime }} - {{ row.schedules[tech.id].endTime }}
                    </div>
                  </div>
                </div>
              </div>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </el-card>

    <el-dialog
      v-model="scheduleDialogVisible"
      :title="isEditing ? '编辑排班' : '添加排班'"
      width="600px"
      @close="handleDialogClose"
    >
      <el-form
        ref="formRef"
        :model="scheduleForm"
        :rules="scheduleRules"
        label-width="100px"
      >
        <el-form-item label="技师" prop="technicianId">
          <el-select
            v-model="scheduleForm.technicianId"
            placeholder="请选择技师"
            style="width: 100%"
            :disabled="isEditing"
          >
            <el-option
              v-for="tech in technicians"
              :key="tech.id"
              :label="tech.name"
              :value="tech.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="工作日期" prop="workDate">
          <el-date-picker
            v-model="scheduleForm.workDate"
            type="date"
            placeholder="选择日期"
            format="YYYY-MM-DD"
            value-format="YYYY-MM-DD"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="班次类型" prop="shiftType">
          <el-select v-model="scheduleForm.shiftType" placeholder="请选择班次" style="width: 100%">
            <el-option label="早班" value="morning" />
            <el-option label="中班" value="afternoon" />
            <el-option label="晚班" value="evening" />
            <el-option label="全天" value="full_day" />
            <el-option label="弹性" value="flexible" />
          </el-select>
        </el-form-item>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="开始时间" prop="startTime">
              <el-time-picker
                v-model="scheduleForm.startTime"
                format="HH:mm"
                value-format="HH:mm"
                placeholder="选择时间"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="结束时间" prop="endTime">
              <el-time-picker
                v-model="scheduleForm.endTime"
                format="HH:mm"
                value-format="HH:mm"
                placeholder="选择时间"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="工作时长" prop="workHours">
          <el-input-number
            v-model="scheduleForm.workHours"
            :min="0.5"
            :max="24"
            :step="0.5"
            :precision="1"
            style="width: 100%"
          />
          <span class="input-suffix">小时</span>
        </el-form-item>
        <el-form-item label="备注" prop="notes">
          <el-input
            v-model="scheduleForm.notes"
            type="textarea"
            :rows="3"
            placeholder="请输入备注"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="scheduleDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmitSchedule" :loading="submitting">
          确定
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox, type FormInstance, type FormRules } from 'element-plus'
import {
  Plus,
  Calendar,
  Clock,
  TrendCharts,
  PieChart,
  ArrowLeft,
  ArrowRight
} from '@element-plus/icons-vue'
import dayjs from 'dayjs'
import weekOfYear from 'dayjs/plugin/weekOfYear'
import isToday from 'dayjs/plugin/isToday'
import {
  getScheduleList,
  createSchedule,
  updateSchedule,
  deleteSchedule,
  checkScheduleConflict,
  type TechnicianSchedule,
  type ScheduleStats,
  type CalendarViewMode
} from '@/api/pms/technician-schedule'
import { getTechnicianList, type PmsTechnician } from '@/api/pms/technician'

dayjs.extend(weekOfYear)
dayjs.extend(isToday)

const loading = ref(false)
const submitting = ref(false)
const viewMode = ref<CalendarViewMode>('month')
const currentDate = ref(new Date())
const filterTechnicianId = ref<number | undefined>()
const technicians = ref<PmsTechnician[]>([])
const schedules = ref<TechnicianSchedule[]>([])
const stats = ref<ScheduleStats>({
  totalSchedules: 0,
  totalWorkHours: 0,
  avgWorkHours: 0,
  utilizationRate: 0,
  byTechnician: [],
  byDate: []
})

const scheduleDialogVisible = ref(false)
const isEditing = ref(false)
const formRef = ref<FormInstance>()

const scheduleForm = reactive({
  id: undefined as number | undefined,
  technicianId: undefined as number | undefined,
  workDate: dayjs().format('YYYY-MM-DD'),
  shiftType: 'morning',
  startTime: '09:00',
  endTime: '18:00',
  workHours: 8,
  notes: ''
})

const scheduleRules: FormRules = {
  technicianId: [{ required: true, message: '请选择技师', trigger: 'change' }],
  workDate: [{ required: true, message: '请选择日期', trigger: 'change' }],
  shiftType: [{ required: true, message: '请选择班次', trigger: 'change' }],
  startTime: [{ required: true, message: '请选择开始时间', trigger: 'change' }],
  endTime: [{ required: true, message: '请选择结束时间', trigger: 'change' }],
  workHours: [{ required: true, message: '请输入工作时长', trigger: 'blur' }]
}

const currentDateLabel = computed(() => {
  if (viewMode.value === 'month') {
    return dayjs(currentDate.value).format('YYYY 年 MM 月')
  } else if (viewMode.value === 'week') {
    const startOfWeek = dayjs(currentDate.value).startOf('week')
    const endOfWeek = dayjs(currentDate.value).endOf('week')
    return `${startOfWeek.format('YYYY-MM-DD')} 至 ${endOfWeek.format('YYYY-MM-DD')}`
  } else {
    return dayjs(currentDate.value).format('YYYY 年 MM 月 DD 日')
  }
})

const weekDays = computed(() => {
  const startOfWeek = dayjs(currentDate.value).startOf('week')
  const days = []
  for (let i = 0; i < 7; i++) {
    const date = startOfWeek.add(i, 'day')
    days.push({
      date: date.format('YYYY-MM-DD'),
      dayOfWeek: i,
      isToday: date.isToday()
    })
  }
  return days
})

const weekScheduleData = computed(() => {
  const timeSlots = []
  for (let hour = 0; hour < 24; hour++) {
    const time = `${hour.toString().padStart(2, '0')}:00`
    timeSlots.push({ time })
  }
  return timeSlots
})

const dayScheduleData = computed(() => {
  const dateStr = dayjs(currentDate.value).format('YYYY-MM-DD')
  const daySchedules = schedules.value.filter(s => s.workDate === dateStr)
  
  const timeSlots = []
  for (let hour = 0; hour < 24; hour++) {
    const timeSlot = `${hour.toString().padStart(2, '0')}:00-${(hour + 1).toString().padStart(2, '0')}:00`
    const schedulesInSlot: Record<number, TechnicianSchedule> = {}
    
    daySchedules.forEach(schedule => {
      const scheduleHour = parseInt(schedule.startTime.split(':')[0])
      if (scheduleHour === hour) {
        schedulesInSlot[schedule.technicianId] = schedule
      }
    })
    
    timeSlots.push({
      timeSlot,
      schedules: schedulesInSlot
    })
  }
  return timeSlots
})

const filteredTechnicians = computed(() => {
  if (filterTechnicianId.value) {
    return technicians.value.filter(t => t.id === filterTechnicianId.value)
  }
  return technicians.value
})

const fetchTechnicians = async () => {
  try {
    const res = await getTechnicianList({ page: 1, pageSize: 100 })
    technicians.value = res.data || []
  } catch (error) {
    console.error('获取技师列表失败:', error)
    ElMessage.error('获取技师列表失败')
  }
}

const fetchSchedules = async () => {
  loading.value = true
  try {
    const params: any = {}
    if (filterTechnicianId.value) {
      params.technicianId = filterTechnicianId.value
    }
    
    if (viewMode.value === 'month') {
      const startOfMonth = dayjs(currentDate.value).startOf('month').format('YYYY-MM-DD')
      const endOfMonth = dayjs(currentDate.value).endOf('month').format('YYYY-MM-DD')
      params.startDate = startOfMonth
      params.endDate = endOfMonth
    } else if (viewMode.value === 'week') {
      const startOfWeek = dayjs(currentDate.value).startOf('week').format('YYYY-MM-DD')
      const endOfWeek = dayjs(currentDate.value).endOf('week').format('YYYY-MM-DD')
      params.startDate = startOfWeek
      params.endDate = endOfWeek
    } else {
      params.startDate = dayjs(currentDate.value).format('YYYY-MM-DD')
      params.endDate = dayjs(currentDate.value).format('YYYY-MM-DD')
    }
    
    const res = await getScheduleList(params)
    schedules.value = res || []
    
    calculateStats()
  } catch (error) {
    console.error('获取排班列表失败:', error)
    ElMessage.error('获取排班列表失败')
  } finally {
    loading.value = false
  }
}

const calculateStats = () => {
  const totalSchedules = schedules.value.length
  const totalWorkHours = schedules.value.reduce((sum, s) => sum + (s.workHours || 0), 0)
  const avgWorkHours = totalSchedules > 0 ? (totalWorkHours / totalSchedules).toFixed(1) : 0
  
  const uniqueTechnicians = new Set(schedules.value.map(s => s.technicianId))
  const maxPossibleHours = uniqueTechnicians.size * 8
  const utilizationRate = maxPossibleHours > 0 ? ((totalWorkHours / maxPossibleHours) * 100).toFixed(1) : 0
  
  stats.value = {
    totalSchedules,
    totalWorkHours: parseFloat(totalWorkHours.toFixed(1)),
    avgWorkHours: parseFloat(avgWorkHours),
    utilizationRate: parseFloat(utilizationRate),
    byTechnician: [],
    byDate: []
  }
}

const getSchedulesForDate = (dateStr: string) => {
  return schedules.value.filter(s => s.workDate === dateStr)
}

const getWeekSchedules = (dateStr: string, timeStr: string) => {
  const hour = parseInt(timeStr.split(':')[0])
  return schedules.value.filter(s => {
    if (s.workDate !== dateStr) return false
    const scheduleHour = parseInt(s.startTime.split(':')[0])
    return scheduleHour === hour
  })
}

const getShiftTypeClass = (shiftType: string) => {
  const classes: Record<string, string> = {
    morning: 'shift-morning',
    afternoon: 'shift-afternoon',
    evening: 'shift-evening',
    full_day: 'shift-full',
    flexible: 'shift-flexible'
  }
  return classes[shiftType] || ''
}

const getShiftTypeLabel = (shiftType: string) => {
  const labels: Record<string, string> = {
    morning: '早班',
    afternoon: '中班',
    evening: '晚班',
    full_day: '全天',
    flexible: '弹性'
  }
  return labels[shiftType] || shiftType
}

const formatTime = (timeStr: string) => {
  return timeStr
}

const getDayLabel = (dateStr: string) => {
  const date = dayjs(dateStr)
  const dayNames = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
  return `${dayNames[date.day()]} ${date.format('MM-DD')}`
}

const handleViewModeChange = () => {
  fetchSchedules()
}

const handlePrev = () => {
  if (viewMode.value === 'month') {
    currentDate.value = dayjs(currentDate.value).subtract(1, 'month').toDate()
  } else if (viewMode.value === 'week') {
    currentDate.value = dayjs(currentDate.value).subtract(1, 'week').toDate()
  } else {
    currentDate.value = dayjs(currentDate.value).subtract(1, 'day').toDate()
  }
  fetchSchedules()
}

const handleNext = () => {
  if (viewMode.value === 'month') {
    currentDate.value = dayjs(currentDate.value).add(1, 'month').toDate()
  } else if (viewMode.value === 'week') {
    currentDate.value = dayjs(currentDate.value).add(1, 'week').toDate()
  } else {
    currentDate.value = dayjs(currentDate.value).add(1, 'day').toDate()
  }
  fetchSchedules()
}

const handleToday = () => {
  currentDate.value = new Date()
  fetchSchedules()
}

const handleCreateSchedule = () => {
  isEditing.value = false
  Object.assign(scheduleForm, {
    id: undefined,
    technicianId: undefined,
    workDate: dayjs(currentDate.value).format('YYYY-MM-DD'),
    shiftType: 'morning',
    startTime: '09:00',
    endTime: '18:00',
    workHours: 8,
    notes: ''
  })
  scheduleDialogVisible.value = true
}

const handleEditSchedule = async (schedule: TechnicianSchedule) => {
  isEditing.value = true
  Object.assign(scheduleForm, {
    id: schedule.id,
    technicianId: schedule.technicianId,
    workDate: schedule.workDate,
    shiftType: schedule.shiftType,
    startTime: schedule.startTime,
    endTime: schedule.endTime,
    workHours: schedule.workHours,
    notes: schedule.notes || ''
  })
  scheduleDialogVisible.value = true
}

const handleDialogClose = () => {
  formRef.value?.resetFields()
}

const handleSubmitSchedule = async () => {
  if (!formRef.value) return
  
  try {
    await formRef.value.validate()
    
    const conflict = await checkScheduleConflict(
      scheduleForm.technicianId!,
      scheduleForm.workDate,
      scheduleForm.startTime,
      scheduleForm.endTime,
      isEditing.value ? scheduleForm.id : undefined
    )
    
    if (conflict) {
      ElMessageBox.confirm(
        '该时间段已存在排班，是否继续？',
        '排班冲突',
        {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        }
      )
      return
    }
    
    submitting.value = true
    
    if (isEditing.value && scheduleForm.id) {
      await updateSchedule(scheduleForm.id, {
        technicianId: scheduleForm.technicianId,
        workDate: scheduleForm.workDate,
        shiftType: scheduleForm.shiftType,
        startTime: scheduleForm.startTime,
        endTime: scheduleForm.endTime,
        workHours: scheduleForm.workHours,
        notes: scheduleForm.notes
      })
      ElMessage.success('更新成功')
    } else {
      await createSchedule({
        technicianId: scheduleForm.technicianId!,
        workDate: scheduleForm.workDate,
        shiftType: scheduleForm.shiftType,
        startTime: scheduleForm.startTime,
        endTime: scheduleForm.endTime,
        workHours: scheduleForm.workHours,
        notes: scheduleForm.notes
      })
      ElMessage.success('创建成功')
    }
    
    scheduleDialogVisible.value = false
    fetchSchedules()
  } catch (error: any) {
    if (error !== 'cancel') {
      console.error('保存排班失败:', error)
      ElMessage.error(error.message || '保存失败')
    }
  } finally {
    submitting.value = false
  }
}

const handleDeleteSchedule = async (schedule: TechnicianSchedule) => {
  try {
    await ElMessageBox.confirm('确定要删除该排班吗？', '删除确认', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    await deleteSchedule(schedule.id)
    ElMessage.success('删除成功')
    fetchSchedules()
  } catch (error: any) {
    if (error !== 'cancel') {
      console.error('删除排班失败:', error)
      ElMessage.error('删除失败')
    }
  }
}

onMounted(() => {
  fetchTechnicians()
  fetchSchedules()
})
</script>

<style scoped lang="scss">
.technician-schedule-page {
  padding: 20px;
  
  .page-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;
    
    .page-title {
      font-size: 20px;
      font-weight: 600;
      color: #303133;
      margin: 0;
    }
    
    .header-actions {
      display: flex;
      gap: 10px;
      align-items: center;
    }
  }
  
  .stats-cards {
    margin-bottom: 20px;
    
    .stat-card {
      display: flex;
      align-items: center;
      gap: 15px;
      
      .stat-icon {
        width: 60px;
        height: 60px;
        border-radius: 10px;
        display: flex;
        align-items: center;
        justify-content: center;
        color: white;
        font-size: 28px;
      }
      
      .stat-info {
        flex: 1;
        
        .stat-value {
          font-size: 24px;
          font-weight: bold;
          color: #303133;
          margin-bottom: 5px;
        }
        
        .stat-label {
          font-size: 14px;
          color: #909399;
        }
      }
    }
  }
  
  .calendar-card {
    margin-bottom: 20px;
    
    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      
      .date-nav {
        display: flex;
        align-items: center;
        gap: 10px;
        
        .current-date {
          font-size: 16px;
          font-weight: 600;
          color: #303133;
          margin-left: 10px;
        }
      }
      
      .filter-section {
        display: flex;
        gap: 10px;
      }
    }
  }
  
  .month-view {
    .calendar-cell {
      min-height: 80px;
      padding: 4px;
      cursor: pointer;
      
      &.is-today {
        background-color: #ecf5ff;
      }
      
      .date-number {
        font-size: 14px;
        font-weight: 500;
        color: #303133;
        margin-bottom: 4px;
      }
      
      .schedules-container {
        display: flex;
        flex-direction: column;
        gap: 2px;
        
        .schedule-chip {
          padding: 2px 6px;
          border-radius: 4px;
          font-size: 11px;
          cursor: pointer;
          transition: all 0.2s;
          
          &:hover {
            opacity: 0.8;
            transform: scale(1.02);
          }
          
          .chip-text {
            display: block;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
            font-weight: 500;
          }
          
          .chip-time {
            font-size: 10px;
            opacity: 0.8;
          }
        }
        
        .shift-morning {
          background-color: #e3f2fd;
          color: #1976d2;
          border-left: 3px solid #1976d2;
        }
        
        .shift-afternoon {
          background-color: #fff3e0;
          color: #f57c00;
          border-left: 3px solid #f57c00;
        }
        
        .shift-evening {
          background-color: #f3e5f5;
          color: #7b1fa2;
          border-left: 3px solid #7b1fa2;
        }
        
        .shift-full {
          background-color: #e8f5e9;
          color: #388e3c;
          border-left: 3px solid #388e3c;
        }
        
        .shift-flexible {
          background-color: #fce4ec;
          color: #c2185b;
          border-left: 3px solid #c2185b;
        }
      }
    }
  }
  
  .week-view,
  .day-view {
    .time-slot {
      font-size: 12px;
      color: #606266;
      text-align: center;
    }
    
    .week-cell,
    .day-cell {
      min-height: 60px;
      padding: 4px;
      
      &.is-today {
        background-color: #ecf5ff;
      }
      
      .schedule-block {
        padding: 4px 8px;
        margin-bottom: 4px;
        border-radius: 4px;
        font-size: 12px;
        cursor: pointer;
        transition: all 0.2s;
        
        &:hover {
          opacity: 0.8;
          transform: scale(1.02);
        }
        
        .block-content {
          display: flex;
          flex-direction: column;
          gap: 2px;
          
          .block-tech,
          .block-shift {
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
          }
          
          .block-tech {
            font-weight: 500;
          }
          
          .block-shift {
            font-size: 11px;
            opacity: 0.9;
          }
          
          .block-time {
            font-size: 10px;
            opacity: 0.8;
          }
        }
      }
      
      .day-schedule {
        .block-content {
          .block-time {
            font-size: 10px;
          }
        }
      }
    }
  }
  
  .input-suffix {
    margin-left: 8px;
    color: #909399;
  }
}
</style>

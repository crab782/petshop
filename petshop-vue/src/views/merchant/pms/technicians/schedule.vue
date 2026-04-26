<template>
  <div class="schedule-container">
    <el-card class="filter-card">
      <el-form :model="filterForm" :inline="true">
        <el-form-item label="技师">
          <el-select
            v-model="filterForm.technicianId"
            placeholder="选择技师"
            clearable
            style="width: 200px"
            @change="fetchSchedules"
          >
            <el-option
              v-for="tech in technicianList"
              :key="tech.id"
              :label="tech.name"
              :value="tech.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleAddSchedule">
            <el-icon><Plus /></el-icon>
            添加排班
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card class="calendar-card">
      <div class="calendar-header">
        <div class="calendar-stats">
          <el-tag type="info">工作时长：{{ stats.workHours }}小时</el-tag>
          <el-tag type="success" style="margin-left: 10px">休息天数：{{ stats.restDays }}天</el-tag>
        </div>
      </div>

      <FullCalendar
        ref="calendarRef"
        :options="calendarOptions"
      />
    </el-card>

    <el-dialog
      v-model="scheduleDialogVisible"
      :title="isEdit ? '编辑排班' : '添加排班'"
      width="500px"
    >
      <el-form
        ref="scheduleFormRef"
        :model="scheduleForm"
        :rules="scheduleRules"
        label-width="100px"
      >
        <el-form-item label="技师" prop="technicianId">
          <el-select
            v-model="scheduleForm.technicianId"
            placeholder="选择技师"
            style="width: 100%"
            :disabled="isEdit"
          >
            <el-option
              v-for="tech in technicianList"
              :key="tech.id"
              :label="tech.name"
              :value="tech.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="日期" prop="workDate">
          <el-date-picker
            v-model="scheduleForm.workDate"
            type="date"
            placeholder="选择日期"
            style="width: 100%"
            format="YYYY-MM-DD"
            value-format="YYYY-MM-DD"
          />
        </el-form-item>
        <el-form-item label="开始时间" prop="startTime">
          <el-time-picker
            v-model="scheduleForm.startTime"
            placeholder="选择开始时间"
            style="width: 100%"
            format="HH:mm"
            value-format="HH:mm"
          />
        </el-form-item>
        <el-form-item label="结束时间" prop="endTime">
          <el-time-picker
            v-model="scheduleForm.endTime"
            placeholder="选择结束时间"
            style="width: 100%"
            format="HH:mm"
            value-format="HH:mm"
          />
        </el-form-item>
        <el-form-item label="排班类型" prop="scheduleType">
          <el-select v-model="scheduleForm.scheduleType" placeholder="选择排班类型" style="width: 100%">
            <el-option label="白班" value="day" />
            <el-option label="晚班" value="night" />
            <el-option label="全天" value="full_day" />
            <el-option label="休息" value="rest" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="scheduleDialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="handleScheduleSubmit">
          确定
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import FullCalendar from '@fullcalendar/vue3'
import dayGridPlugin from '@fullcalendar/daygrid'
import timeGridPlugin from '@fullcalendar/timegrid'
import interactionPlugin from '@fullcalendar/interaction'
import zhCN from '@fullcalendar/core/locales/zh-cn'
import {
  getSchedules,
  createSchedule,
  deleteSchedule,
  getTechnicianList
} from '@/api/pms/technician'
import type { CalendarOptions, EventClickArg, DateSelectArg } from '@fullcalendar/core'

interface Technician {
  id: number
  name: string
  technicianType: string
}

interface Schedule {
  id: number
  technicianId: number
  technicianName: string
  workDate: string
  startTime: string
  endTime: string
  scheduleType: string
}

const calendarRef = ref()
const scheduleDialogVisible = ref(false)
const submitting = ref(false)
const isEdit = ref(false)
const currentScheduleId = ref<number | null>(null)

const technicianList = ref<Technician[]>([])
const schedules = ref<Schedule[]>([])

const stats = reactive({
  workHours: 0,
  restDays: 0
})

const filterForm = reactive({
  technicianId: null as number | null
})

const scheduleForm = reactive({
  technicianId: null as number | null,
  workDate: '',
  startTime: '',
  endTime: '',
  scheduleType: 'day'
})

const scheduleRules = reactive({
  technicianId: [{ required: true, message: '请选择技师', trigger: 'change' }],
  workDate: [{ required: true, message: '请选择日期', trigger: 'change' }],
  startTime: [{ required: true, message: '请选择开始时间', trigger: 'change' }],
  endTime: [{ required: true, message: '请选择结束时间', trigger: 'change' }]
})

const calendarOptions = reactive<CalendarOptions>({
  plugins: [dayGridPlugin, timeGridPlugin, interactionPlugin],
  initialView: 'dayGridMonth',
  locale: zhCN,
  headerToolbar: {
    left: 'prev,next today',
    center: 'title',
    right: 'dayGridMonth,timeGridWeek,timeGridDay'
  },
  events: [],
  selectable: true,
  editable: false,
  eventClick: handleEventClick,
  dateClick: handleDateClick
})

const fetchTechnicians = async () => {
  try {
    const res = await getTechnicianList({})
    technicianList.value = res.data || []
  } catch (error) {
    ElMessage.error('获取技师列表失败')
  }
}

const fetchSchedules = async () => {
  try {
    const params: any = {}
    if (filterForm.technicianId) {
      params.technicianId = filterForm.technicianId
    }
    const res = await getSchedules(params)
    schedules.value = res.data || []
    
    // 转换为日历事件
    calendarOptions.events = schedules.value.map(schedule => ({
      id: schedule.id.toString(),
      title: `${schedule.technicianName} - ${getScheduleTypeLabel(schedule.scheduleType)}`,
      start: `${schedule.workDate}T${schedule.startTime || '09:00'}`,
      end: `${schedule.workDate}T${schedule.endTime || '18:00'}`,
      backgroundColor: getScheduleColor(schedule.scheduleType),
      extendedProps: schedule
    }))

    // 计算统计
    calculateStats()
  } catch (error) {
    ElMessage.error('获取排班列表失败')
  }
}

const calculateStats = () => {
  const totalHours = schedules.value.reduce((sum, s) => {
    if (s.scheduleType === 'rest') return sum
    const start = s.startTime || '09:00'
    const end = s.endTime || '18:00'
    const [startHour, startMin] = start.split(':').map(Number)
    const [endHour, endMin] = end.split(':').map(Number)
    const hours = (endHour * 60 + endMin) - (startHour * 60 + startMin)
    return sum + (hours / 60)
  }, 0)

  const restDays = schedules.value.filter(s => s.scheduleType === 'rest').length

  stats.workHours = Math.round(totalHours * 10) / 10
  stats.restDays = restDays
}

const handleAddSchedule = () => {
  isEdit.value = false
  currentScheduleId.value = null
  Object.assign(scheduleForm, {
    technicianId: filterForm.technicianId,
    workDate: '',
    startTime: '09:00',
    endTime: '18:00',
    scheduleType: 'day'
  })
  scheduleDialogVisible.value = true
}

const handleDateClick = (arg: DateSelectArg) => {
  isEdit.value = false
  currentScheduleId.value = null
  scheduleForm.workDate = arg.dateStr
  scheduleForm.startTime = '09:00'
  scheduleForm.endTime = '18:00'
  scheduleForm.scheduleType = 'day'
  if (filterForm.technicianId) {
    scheduleForm.technicianId = filterForm.technicianId
  }
  scheduleDialogVisible.value = true
}

const handleEventClick = (arg: EventClickArg) => {
  const schedule = (arg.event.extendedProps as Schedule)
  isEdit.value = true
  currentScheduleId.value = schedule.id
  Object.assign(scheduleForm, {
    technicianId: schedule.technicianId,
    workDate: schedule.workDate,
    startTime: schedule.startTime,
    endTime: schedule.endTime,
    scheduleType: schedule.scheduleType
  })
  scheduleDialogVisible.value = true
}

const handleScheduleSubmit = async () => {
  try {
    submitting.value = true
    const data = {
      ...scheduleForm,
      workDate: scheduleForm.workDate,
      startTime: scheduleForm.startTime,
      endTime: scheduleForm.endTime
    }

    await createSchedule(data)
    ElMessage.success('保存成功')
    scheduleDialogVisible.value = false
    fetchSchedules()
  } catch (error: any) {
    ElMessage.error(error.message || '保存失败')
  } finally {
    submitting.value = false
  }
}

const handleDeleteSchedule = async (id: number) => {
  try {
    await ElMessageBox.confirm('确定要删除该排班吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })

    await deleteSchedule(id)
    ElMessage.success('删除成功')
    fetchSchedules()
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败')
    }
  }
}

const getScheduleTypeLabel = (type: string): string => {
  const map: Record<string, string> = {
    day: '白班',
    night: '晚班',
    full_day: '全天',
    rest: '休息'
  }
  return map[type] || type
}

const getScheduleColor = (type: string): string => {
  const map: Record<string, string> = {
    day: '#409EFF',
    night: '#673AB0',
    full_day: '#E6A23C',
    rest: '#909399'
  }
  return map[type] || '#409EFF'
}

onMounted(() => {
  fetchTechnicians()
  fetchSchedules()
})
</script>

<style scoped lang="scss">
.schedule-container {
  padding: 20px;

  .filter-card {
    margin-bottom: 20px;
  }

  .calendar-card {
    .calendar-header {
      margin-bottom: 20px;
      display: flex;
      justify-content: space-between;
      align-items: center;

      .calendar-stats {
        display: flex;
        align-items: center;
      }
    }

    :deep(.fc) {
      font-family: inherit;

      .fc-toolbar {
        margin-bottom: 1.5em;
      }

      .fc-button-primary {
        background-color: var(--el-color-primary);
        border-color: var(--el-color-primary);
      }

      .fc-button-primary:hover {
        background-color: var(--el-color-primary-light-3);
        border-color: var(--el-color-primary-light-3);
      }

      .fc-daygrid-day-number {
        color: var(--el-text-color-regular);
      }

      .fc-col-header-cell-cushion {
        color: var(--el-text-color-regular);
      }
    }
  }
}
</style>

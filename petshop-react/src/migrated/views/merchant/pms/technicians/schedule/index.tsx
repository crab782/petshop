// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/pms/technicians/schedule/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, reactive, computed, onMounted } from '@/migration/compat'
import { toast } from 'sonner'
import {
  Plus,
  Calendar,
  Clock,
  TrendingUp,
  PieChart,
  ChevronLeft,
  ChevronRight
} from '@/migration/compat/icons'
import dayjs from 'dayjs'
import weekOfYear from 'dayjs/plugin/weekOfYear'
import isToday from 'dayjs/plugin/isToday'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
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

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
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
const formRef = ref<any>()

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

const currentDateLabel = computed(() => {
  if (viewMode.value === 'month') {
    return dayjs(currentDate.value).format('YYYY年MM月')
  } else if (viewMode.value === 'week') {
    const startOfWeek = dayjs(currentDate.value).startOf('week')
    const endOfWeek = dayjs(currentDate.value).endOf('week')
    return `${startOfWeek.format('YYYY-MM-DD')} 至 ${endOfWeek.format('YYYY-MM-DD')}`
  } else {
    return dayjs(currentDate.value).format('YYYY年MM月DD日')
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

const monthDays = computed(() => {
  const startOfMonth = dayjs(currentDate.value).startOf('month')
  const endOfMonth = dayjs(currentDate.value).endOf('month')
  const daysInMonth = endOfMonth.date()
  
  const startDayOfWeek = startOfMonth.day()
  const totalDays = daysInMonth + startDayOfWeek
  
  const rows = Math.ceil(totalDays / 7)
  const calendarDays = []
  
  for (let row = 0; row < rows; row++) {
    const weekDays = []
    for (let col = 0; col < 7; col++) {
      const dayIndex = row * 7 + col
      const day = dayIndex - startDayOfWeek + 1
      
      if (day >= 1 && day <= daysInMonth) {
        const dateStr = startOfMonth.date(day).format('YYYY-MM-DD')
        const currentDate = startOfMonth.date(day)
        weekDays.push({
          date: dateStr,
          day,
          isToday: currentDate.isToday(),
          isCurrentMonth: true
        })
      } else {
        weekDays.push({
          date: '',
          day: day,
          isToday: false,
          isCurrentMonth: false
        })
      }
    }
    calendarDays.push(weekDays)
  }
  
  return calendarDays
})

const fetchTechnicians = async () => {
  try {
    const res = await getTechnicianList({ page: 1, pageSize: 100 })
    technicians.value = res.data || []
  } catch (error) {
    toast.error('获取技师列表失败')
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
    toast.error('获取排班列表失败')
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
    morning: 'bg-blue-50 text-blue-700 border-l-3 border-blue-600',
    afternoon: 'bg-orange-50 text-orange-700 border-l-3 border-orange-600',
    evening: 'bg-purple-50 text-purple-700 border-l-3 border-purple-600',
    full_day: 'bg-green-50 text-green-700 border-l-3 border-green-600',
    flexible: 'bg-pink-50 text-pink-700 border-l-3 border-pink-600'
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

const getDayLabel = (dateStr: string) => {
  const date = dayjs(dateStr)
  const dayNames = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
  return `${dayNames[date.day()]} ${date.format('MM-DD')}`
}

const handleViewModeChange = (mode: string) => {
  viewMode.value = mode as CalendarViewMode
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
  if (formRef.value) {
    formRef.value.resetFields()
  }
}

const handleSubmitSchedule = async () => {
  if (!scheduleForm.technicianId) {
    toast.warning('请选择技师')
    return
  }
  if (!scheduleForm.workDate) {
    toast.warning('请选择日期')
    return
  }
  if (!scheduleForm.startTime || !scheduleForm.endTime) {
    toast.warning('请选择时间')
    return
  }
  
  try {
    submitting.value = true
    
    const conflict = await checkScheduleConflict(
      scheduleForm.technicianId!,
      scheduleForm.workDate,
      scheduleForm.startTime,
      scheduleForm.endTime,
      isEditing.value ? scheduleForm.id : undefined
    )
    
    if (conflict) {
      toast.warning('该时间段已存在排班，是否继续？')
      return
    }
    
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
      toast.success('更新成功')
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
      toast.success('创建成功')
    }
    
    scheduleDialogVisible.value = false
    fetchSchedules()
  } catch (error: any) {
    if (error !== 'cancel') {
      toast.error(error.message || '保存失败')
    }
  } finally {
    submitting.value = false
  }
}

const handleDeleteSchedule = async (schedule: TechnicianSchedule) => {
  try {
    if (confirm('确定要删除该排班吗？')) {
      await deleteSchedule(schedule.id)
      toast.success('删除成功')
      fetchSchedules()
    }
  } catch (error: any) {
    if (error !== 'cancel') {
      toast.error('删除失败')
    }
  }
}

onMounted(() => {
  fetchTechnicians()
  fetchSchedules()
})

    return { __jsx: () => (
<div className={"vs-f6qx9m p-6 space-y-6"}><div className={"flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4"}><h2 className={"text-2xl font-bold text-gray-900"}>技师排班管理</h2>
<div className={"flex items-center gap-2"}><Tabs value={viewMode.value} onValueChange={(v) => { viewMode.value = v }} onValueChange={(v) => { handleViewModeChange }}><TabsList ><TabsTrigger value={"day"}>日视图</TabsTrigger>
<TabsTrigger value={"week"}>周视图</TabsTrigger>
<TabsTrigger value={"month"}>月视图</TabsTrigger></TabsList></Tabs>
<Button onClick={handleCreateSchedule}><Plus className={"w-4 h-4 mr-2"} />
 添加排班 </Button></div></div>
<div className={"grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4"}><Card ><CardContent className={"p-4"}><div className={"flex items-center gap-4"}><div className={"w-14 h-14 bg-blue-500 rounded-lg flex items-center justify-center text-white"}><Calendar className={"w-7 h-7"} /></div>
<div className={"flex-1"}><div className={"text-2xl font-bold"}>{stats.value?.totalSchedules}</div>
<div className={"text-sm text-gray-500"}>总排班数</div></div></div></CardContent></Card>
<Card ><CardContent className={"p-4"}><div className={"flex items-center gap-4"}><div className={"w-14 h-14 bg-green-500 rounded-lg flex items-center justify-center text-white"}><Clock className={"w-7 h-7"} /></div>
<div className={"flex-1"}><div className={"text-2xl font-bold"}>{stats.value?.totalWorkHours}</div>
<div className={"text-sm text-gray-500"}>总工时</div></div></div></CardContent></Card>
<Card ><CardContent className={"p-4"}><div className={"flex items-center gap-4"}><div className={"w-14 h-14 bg-orange-500 rounded-lg flex items-center justify-center text-white"}><TrendingUp className={"w-7 h-7"} /></div>
<div className={"flex-1"}><div className={"text-2xl font-bold"}>{stats.value?.avgWorkHours}</div>
<div className={"text-sm text-gray-500"}>人均工时</div></div></div></CardContent></Card>
<Card ><CardContent className={"p-4"}><div className={"flex items-center gap-4"}><div className={"w-14 h-14 bg-red-500 rounded-lg flex items-center justify-center text-white"}><PieChart className={"w-7 h-7"} /></div>
<div className={"flex-1"}><div className={"text-2xl font-bold"}>{stats.value?.utilizationRate}
%</div>
<div className={"text-sm text-gray-500"}>利用率</div></div></div></CardContent></Card></div>
<Card ><CardHeader ><div className={"flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4"}><div className={"flex items-center gap-2"}><Button variant={"outline"} size={"icon"} onClick={handlePrev}><ChevronLeft className={"w-4 h-4"} /></Button>
<Button variant={"ghost"} onClick={handleToday}>今天</Button>
<Button variant={"outline"} size={"icon"} onClick={handleNext}><ChevronRight className={"w-4 h-4"} /></Button>
<span className={"text-lg font-semibold"}>{currentDateLabel.value}</span></div>
<div className={"flex items-center gap-2"}><Select value={filterTechnicianId.value} onValueChange={(v) => { filterTechnicianId.value = v }} onValueChange={(v) => { fetchSchedules }}><SelectTrigger className={"w-[200px]"}><SelectValue placeholder={"选择技师"} /></SelectTrigger>
<SelectContent >{(technicians.value)?.map((tech) => (<SelectItem key={tech.id} value={tech.id}>{tech.name}</SelectItem>))}</SelectContent></Select></div></div></CardHeader>
<CardContent >{viewMode.value === 'month' ? (<div className={"month-view"}><div className={"grid grid-cols-7 gap-px bg-gray-200 border rounded-lg overflow-hidden"}>{(['周日', '周一', '周二', '周三', '周四', '周五', '周六'])?.map((day) => (<div className={"bg-gray-50 p-2 text-center text-sm font-medium"} key={day}>{day}</div>))}
{(monthDays.value)?.map((week, weekIdx) => (<>{(week)?.map((day, dayIdx) => (<div key={dayIdx} className={cn("", [
                  'min-h-[80px] p-1 cursor-pointer',
                  day.isToday ? 'bg-blue-50' : 'bg-white',
                  day.isCurrentMonth ? '' : 'bg-gray-100'
                ])}>{day.isCurrentMonth ? (<div className={"text-sm font-medium mb-1"}>{day.day}</div>) : null}
<div className={"space-y-1"}>{(getSchedulesForDate(day.date))?.map((schedule) => (<div key={schedule.id} onClick={(e) => { handleEditSchedule(schedule) }} className={cn("", ['px-2 py-1 rounded text-xs cursor-pointer transition-all hover:opacity-80', getShiftTypeClass(schedule.shiftType)])}><div className={"font-medium truncate"}>{schedule.technicianName}</div>
<div className={"text-[10px] opacity-80"}>{schedule.startTime}</div></div>))}</div></div>))}</>))}</div></div>) : ((viewMode.value === 'week' ? (<div className={"week-view"}><div className={"border rounded-lg overflow-hidden"}><div className={"grid grid-cols-[100px_repeat(7,1fr)] bg-gray-50 border-b"}><div className={"p-3 text-center text-sm font-medium"}>时间</div>
{(weekDays.value)?.map((day) => (<div key={day.date} className={cn("p-3 text-center text-sm font-medium", { 'bg-blue-50': day.isToday })}>{getDayLabel(day.date)}</div>))}</div>
{(weekScheduleData.value)?.map((row) => (<div className={"grid grid-cols-[100px_repeat(7,1fr)] border-b last:border-b-0"} key={row.time}><div className={"p-3 text-center text-sm text-gray-600"}>{row.time}</div>
{(weekDays.value)?.map((day) => (<div key={day.date} className={cn("p-1 min-h-[60px]", { 'bg-blue-50': day.isToday })}>{(getWeekSchedules(day.date, row.time))?.map((schedule) => (<div key={schedule.id} onClick={(e) => { handleEditSchedule(schedule) }} className={cn("", ['p-2 mb-1 rounded text-xs cursor-pointer transition-all hover:opacity-80', getShiftTypeClass(schedule.shiftType)])}><div className={"font-medium"}>{schedule.technicianName}</div>
<div className={"text-[10px] opacity-90"}>{getShiftTypeLabel(schedule.shiftType)}</div></div>))}</div>))}</div>))}</div></div>) : ((viewMode.value === 'day' ? (<div className={"day-view"}><div className={"border rounded-lg overflow-hidden"}><div className={"grid grid-cols-[150px_repeat(auto-fill,minmax(120px,1fr))] bg-gray-50 border-b"}><div className={"p-3 text-center text-sm font-medium"}>时间段</div>
{(filteredTechnicians.value)?.map((tech) => (<div className={"p-3 text-center text-sm font-medium"} key={tech.id}>{tech.name}</div>))}</div>
{(dayScheduleData.value)?.map((row) => (<div className={"grid grid-cols-[150px_repeat(auto-fill,minmax(120px,1fr))] border-b last:border-b-0"} key={row.timeSlot}><div className={"p-3 text-center text-sm text-gray-600"}>{row.timeSlot}</div>
{(filteredTechnicians.value)?.map((tech) => (<div className={"p-1"} key={tech.id}>{row.schedules[tech.id] ? (<div onClick={(e) => { handleEditSchedule(row.schedules[tech.id]) }} className={cn("", ['p-2 rounded text-xs cursor-pointer transition-all hover:opacity-80', getShiftTypeClass(row.schedules[tech.id].shiftType)])}><div className={"font-medium"}>{getShiftTypeLabel(row.schedules[tech.id].shiftType)}</div>
<div className={"text-[10px]"}>{row.schedules[tech.id].startTime}
 - 
{row.schedules[tech.id].endTime}</div></div>) : null}</div>))}</div>))}</div></div>) : null))))}
{viewMode.value === 'week' ? (<div className={"week-view"}><div className={"border rounded-lg overflow-hidden"}><div className={"grid grid-cols-[100px_repeat(7,1fr)] bg-gray-50 border-b"}><div className={"p-3 text-center text-sm font-medium"}>时间</div>
{(weekDays.value)?.map((day) => (<div key={day.date} className={cn("p-3 text-center text-sm font-medium", { 'bg-blue-50': day.isToday })}>{getDayLabel(day.date)}</div>))}</div>
{(weekScheduleData.value)?.map((row) => (<div className={"grid grid-cols-[100px_repeat(7,1fr)] border-b last:border-b-0"} key={row.time}><div className={"p-3 text-center text-sm text-gray-600"}>{row.time}</div>
{(weekDays.value)?.map((day) => (<div key={day.date} className={cn("p-1 min-h-[60px]", { 'bg-blue-50': day.isToday })}>{(getWeekSchedules(day.date, row.time))?.map((schedule) => (<div key={schedule.id} onClick={(e) => { handleEditSchedule(schedule) }} className={cn("", ['p-2 mb-1 rounded text-xs cursor-pointer transition-all hover:opacity-80', getShiftTypeClass(schedule.shiftType)])}><div className={"font-medium"}>{schedule.technicianName}</div>
<div className={"text-[10px] opacity-90"}>{getShiftTypeLabel(schedule.shiftType)}</div></div>))}</div>))}</div>))}</div></div>) : ((viewMode.value === 'day' ? (<div className={"day-view"}><div className={"border rounded-lg overflow-hidden"}><div className={"grid grid-cols-[150px_repeat(auto-fill,minmax(120px,1fr))] bg-gray-50 border-b"}><div className={"p-3 text-center text-sm font-medium"}>时间段</div>
{(filteredTechnicians.value)?.map((tech) => (<div className={"p-3 text-center text-sm font-medium"} key={tech.id}>{tech.name}</div>))}</div>
{(dayScheduleData.value)?.map((row) => (<div className={"grid grid-cols-[150px_repeat(auto-fill,minmax(120px,1fr))] border-b last:border-b-0"} key={row.timeSlot}><div className={"p-3 text-center text-sm text-gray-600"}>{row.timeSlot}</div>
{(filteredTechnicians.value)?.map((tech) => (<div className={"p-1"} key={tech.id}>{row.schedules[tech.id] ? (<div onClick={(e) => { handleEditSchedule(row.schedules[tech.id]) }} className={cn("", ['p-2 rounded text-xs cursor-pointer transition-all hover:opacity-80', getShiftTypeClass(row.schedules[tech.id].shiftType)])}><div className={"font-medium"}>{getShiftTypeLabel(row.schedules[tech.id].shiftType)}</div>
<div className={"text-[10px]"}>{row.schedules[tech.id].startTime}
 - 
{row.schedules[tech.id].endTime}</div></div>) : null}</div>))}</div>))}</div></div>) : null))}
{viewMode.value === 'day' ? (<div className={"day-view"}><div className={"border rounded-lg overflow-hidden"}><div className={"grid grid-cols-[150px_repeat(auto-fill,minmax(120px,1fr))] bg-gray-50 border-b"}><div className={"p-3 text-center text-sm font-medium"}>时间段</div>
{(filteredTechnicians.value)?.map((tech) => (<div className={"p-3 text-center text-sm font-medium"} key={tech.id}>{tech.name}</div>))}</div>
{(dayScheduleData.value)?.map((row) => (<div className={"grid grid-cols-[150px_repeat(auto-fill,minmax(120px,1fr))] border-b last:border-b-0"} key={row.timeSlot}><div className={"p-3 text-center text-sm text-gray-600"}>{row.timeSlot}</div>
{(filteredTechnicians.value)?.map((tech) => (<div className={"p-1"} key={tech.id}>{row.schedules[tech.id] ? (<div onClick={(e) => { handleEditSchedule(row.schedules[tech.id]) }} className={cn("", ['p-2 rounded text-xs cursor-pointer transition-all hover:opacity-80', getShiftTypeClass(row.schedules[tech.id].shiftType)])}><div className={"font-medium"}>{getShiftTypeLabel(row.schedules[tech.id].shiftType)}</div>
<div className={"text-[10px]"}>{row.schedules[tech.id].startTime}
 - 
{row.schedules[tech.id].endTime}</div></div>) : null}</div>))}</div>))}</div></div>) : null}</CardContent></Card>
<Dialog open={scheduleDialogVisible.value} onOpenChange={(v) => { scheduleDialogVisible.value = v }} onOpenChange={(e) => { !e && handleDialogClose() }}><DialogContent className={"max-w-[600px]"}><DialogHeader ><DialogTitle >{isEditing.value ? '编辑排班' : '添加排班'}</DialogTitle></DialogHeader>
<div className={"space-y-4 py-4"}><div className={"space-y-2"}><Label >技师</Label>
<Select value={scheduleForm.technicianId} onValueChange={(v) => { scheduleForm.technicianId = v }} disabled={isEditing.value}><SelectTrigger ><SelectValue placeholder={"请选择技师"} /></SelectTrigger>
<SelectContent >{(technicians.value)?.map((tech) => (<SelectItem key={tech.id} value={tech.id}>{tech.name}</SelectItem>))}</SelectContent></Select></div>
<div className={"space-y-2"}><Label >工作日期</Label>
<Input value={scheduleForm.workDate ?? ''} onChange={(e) => { scheduleForm.workDate = e.target?.value ?? e }} type={"date"} /></div>
<div className={"space-y-2"}><Label >班次类型</Label>
<Select value={scheduleForm.shiftType} onValueChange={(v) => { scheduleForm.shiftType = v }}><SelectTrigger ><SelectValue placeholder={"请选择班次"} /></SelectTrigger>
<SelectContent ><SelectItem value={"morning"}>早班</SelectItem>
<SelectItem value={"afternoon"}>中班</SelectItem>
<SelectItem value={"evening"}>晚班</SelectItem>
<SelectItem value={"full_day"}>全天</SelectItem>
<SelectItem value={"flexible"}>弹性</SelectItem></SelectContent></Select></div>
<div className={"grid grid-cols-2 gap-4"}><div className={"space-y-2"}><Label >开始时间</Label>
<Input value={scheduleForm.startTime ?? ''} onChange={(e) => { scheduleForm.startTime = e.target?.value ?? e }} type={"time"} /></div>
<div className={"space-y-2"}><Label >结束时间</Label>
<Input value={scheduleForm.endTime ?? ''} onChange={(e) => { scheduleForm.endTime = e.target?.value ?? e }} type={"time"} /></div></div>
<div className={"space-y-2"}><Label >工作时长</Label>
<div className={"flex items-center gap-2"}><Input value={scheduleForm.workHours ?? ''} onChange={(e) => { scheduleForm.workHours = e.target?.value ?? e }} type={"number"} min={"0.5"} max={"24"} step={"0.5"} />
<span className={"text-sm text-gray-500"}>小时</span></div></div>
<div className={"space-y-2"}><Label >备注</Label>
<textarea className={"w-full px-3 py-2 border rounded-md resize-none focus:outline-none focus:ring-2 focus:ring-gray-400"} value={scheduleForm.notes ?? ''} onChange={(e) => { scheduleForm.notes = e.target.value }} rows={"3"} placeholder={"请输入备注"} /></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { scheduleDialogVisible.value = false }}>取消</Button>
<Button disabled={submitting.value} onClick={handleSubmitSchedule}>{submitting.value ? '提交中...' : '确定'}</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}

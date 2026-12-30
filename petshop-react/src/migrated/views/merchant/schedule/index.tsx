// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/schedule/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, computed, onMounted, watch } from '@/migration/compat'
import { useRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
import { Plus, Edit, Trash2, Eye } from '@/migration/compat/icons'
import { scheduleApi, type Schedule, type TimeSlot } from '@/api/schedule'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { CardContent } from '@/components/ui/card'
import { CardHeader } from '@/components/ui/card'
import { CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Dialog } from '@/components/ui/dialog'
import { DialogContent } from '@/components/ui/dialog'
import { DialogHeader } from '@/components/ui/dialog'
import { DialogTitle } from '@/components/ui/dialog'
import { DialogFooter } from '@/components/ui/dialog'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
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
    toast.error('获取排班详情失败')
  }
}

const handleDeleteSchedule = async (schedule: Schedule) => {
  try {
    if (!confirm(`确定要删除 ${schedule.scheduleDate} 的排班吗？此操作不可恢复！`)) return
    await scheduleApi.deleteSchedule(schedule.id)
    toast.success('删除成功')
    fetchSchedules()
    if (selectedSchedule.value?.id === schedule.id) {
      selectedSchedule.value = null
      detailDialogVisible.value = false
    }
  } catch (error: any) {
    console.error('删除失败:', error)
    toast.error('删除失败')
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

const calendarDays = computed(() => {
  const year = currentDate.value.getFullYear()
  const month = currentDate.value.getMonth()
  const firstDay = new Date(year, month, 1)
  const lastDay = new Date(year, month + 1, 0)
  
  const startOffset = firstDay.getDay()
  const days = []
  
  for (let i = 0; i < startOffset; i++) {
    days.push({ date: null, day: '' })
  }
  
  for (let d = 1; d <= lastDay.getDate(); d++) {
    const date = new Date(year, month, d)
    days.push({
      date,
      day: d.toString(),
      dateStr: formatDate(date),
      schedules: getSchedulesByDate(formatDate(date))
    })
  }
  
  return days
})

const calendarWeekdays = ['日', '一', '二', '三', '四', '五', '六']

const prevMonth = () => {
  currentDate.value = new Date(currentDate.value.getFullYear(), currentDate.value.getMonth() - 1, 1)
}

const nextMonth = () => {
  currentDate.value = new Date(currentDate.value.getFullYear(), currentDate.value.getMonth() + 1, 1)
}

watch(currentDate, () => {
  fetchSchedules()
}, { immediate: false })

onMounted(() => {
  fetchSchedules()
})

    return { __jsx: () => (
<div className={"vs-2s3k9d schedule-page p-6 space-y-6"}><div className={"flex justify-between items-center"}><h2 className={"text-2xl font-semibold"}>排班管理</h2>
<Button onClick={(e) => { handleAddSchedule() }}><Plus className={"mr-1 h-4 w-4"} />
 创建排班 </Button></div>
<Card ><CardContent className={"p-4"}>{loading.value ? (<div className={"flex items-center justify-center py-12"}><svg className={"h-8 w-8 animate-spin text-primary"} xmlns={"http://www.w3.org/2000/svg"} fill={"none"} viewBox={"0 0 24 24"}><circle className={"opacity-25"} cx={"12"} cy={"12"} r={"10"} stroke={"currentColor"} strokeWidth={"4"} />
<path className={"opacity-75"} fill={"currentColor"} d={"M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"} /></svg></div>) : (<div ><div className={"flex items-center justify-between mb-4"}><Button variant={"outline"} size={"sm"} onClick={prevMonth}>&#60; 上一月</Button>
<span className={"text-lg font-semibold"}>{currentDate.value?.getFullYear()}
 年 
{currentDate.value?.getMonth() + 1}
 月 </span>
<Button variant={"outline"} size={"sm"} onClick={nextMonth}>下一月 &#62;</Button></div>
<div className={"grid grid-cols-7 gap-px bg-muted border rounded-lg overflow-hidden"}>{(calendarWeekdays)?.map((day) => (<div className={"bg-muted text-center py-2 text-sm font-medium"} key={day}> 周
{day}</div>))}
{(calendarDays.value)?.map((day, index) => (<div className={"bg-card min-h-[80px] p-1 cursor-pointer hover:bg-muted/50 transition-colors"} key={index} onClick={(e) => { day.date && handleDateClick(day.date) }}>{day.date ? (<div className={"space-y-1"}><div className={"text-sm font-medium px-1"}>{day.day}</div>
{day.schedules?.length > 0 ? (<div className={"space-y-0.5"}>{(day.schedules.slice(0, 2))?.map((schedule) => (<div key={schedule.id} className={cn("px-1 py-0.5 rounded text-[10px] truncate", schedule.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500')}>{schedule.serviceName || `服务${schedule.serviceId}`}</div>))}
<div className={"text-[10px] text-gray-500 px-1"}> 可预约: 
{getAvailableSlots(day.schedules[0])}
/
{getTotalSlots(day.schedules[0])}</div></div>) : null}
{day.schedules?.length > 2 ? (<div className={"text-[10px] text-blue-500 px-1"}> +
{day.schedules.length - 2}
 更多 </div>) : null}</div>) : null}</div>))}</div></div>)}
null</CardContent></Card>
<Dialog open={detailDialogVisible.value} onOpenChange={(v) => { detailDialogVisible.value = v }}><DialogContent className={"max-w-[800px]"}><DialogHeader ><DialogTitle >{selectedDate.value ? `${selectedDate} 排班详情` : '排班详情'}</DialogTitle></DialogHeader>
{selectedSchedule.value ? (<div className={"space-y-4 py-4"}><div className={"flex justify-between items-start border-b pb-4"}><div className={"space-y-2"}><p className={"text-sm"}><span className={"font-medium"}>服务:</span>
 
{selectedSchedule.value?.serviceName || `服务${selectedSchedule.serviceId}`}</p>
<p className={"text-sm"}><span className={"font-medium"}>日期:</span>
 
{selectedSchedule.value?.scheduleDate}</p>
<p className={"text-sm"}><span className={"font-medium"}>状态:</span>
<Badge className={"ml-1"} variant={selectedSchedule.value?.status === 'active' ? 'default' : 'secondary'}>{selectedSchedule.value?.status === 'active' ? '启用' : '禁用'}</Badge></p></div>
<div className={"flex gap-2"}><Button size={"sm"} onClick={(e) => { handleEditSchedule(selectedSchedule.value) }}><Edit className={"mr-1 h-3 w-3"} />
 编辑 </Button>
<Button variant={"destructive"} size={"sm"} onClick={(e) => { handleDeleteSchedule(selectedSchedule.value) }}><Trash2 className={"mr-1 h-3 w-3"} />
 删除 </Button></div></div>
<div ><h4 className={"text-base font-semibold mb-3"}>时间段列表</h4>
{selectedSchedule.value?.timeSlots && selectedSchedule.value?.timeSlots.length > 0 ? (<div className={"border rounded-lg overflow-hidden"}><table className={"w-full text-sm"}><thead className={"bg-muted"}><tr ><th className={"px-3 py-2 text-left font-medium"}>开始时间</th>
<th className={"px-3 py-2 text-left font-medium"}>结束时间</th>
<th className={"px-3 py-2 text-left font-medium"}>总名额</th>
<th className={"px-3 py-2 text-left font-medium"}>可预约名额</th>
<th className={"px-3 py-2 text-left font-medium"}>已预约</th></tr></thead>
<tbody >{(selectedSchedule.value?.timeSlots)?.map((slot) => (<tr className={"border-t hover:bg-muted/50"} key={slot.startTime}><td className={"px-3 py-2"}>{slot.startTime}</td>
<td className={"px-3 py-2"}>{slot.endTime}</td>
<td className={"px-3 py-2"}>{slot.totalSlots}</td>
<td className={"px-3 py-2"}><Badge className={"text-xs"} variant={slot.availableSlots > 0 ? 'default' : 'destructive'}>{slot.availableSlots}</Badge></td>
<td className={"px-3 py-2"}>{slot.bookedSlots}</td></tr>))}</tbody></table></div>) : (<div className={"py-8 text-center text-muted-foreground"}>暂无时间段数据</div>)}
null</div></div>) : ((selectedDate.value && getSchedulesByDate(selectedDate.value).length > 0 ? (<div className={"py-4"}><div className={"border rounded-lg overflow-hidden"}><table className={"w-full text-sm"}><thead className={"bg-muted"}><tr ><th className={"px-3 py-2 text-left font-medium"}>服务名称</th>
<th className={"px-3 py-2 text-left font-medium"}>总名额</th>
<th className={"px-3 py-2 text-left font-medium"}>可预约</th>
<th className={"px-3 py-2 text-left font-medium"}>状态</th>
<th className={"px-3 py-2 text-right font-medium"}>操作</th></tr></thead>
<tbody >{(getSchedulesByDate(selectedDate.value))?.map((row) => (<tr className={"border-t hover:bg-muted/50"} key={row.id}><td className={"px-3 py-2"}>{row.serviceName || `服务${row.serviceId}`}</td>
<td className={"px-3 py-2"}>{getTotalSlots(row)}</td>
<td className={"px-3 py-2"}><Badge className={"text-xs"} variant={getAvailableSlots(row) > 0 ? 'default' : 'destructive'}>{getAvailableSlots(row)}</Badge></td>
<td className={"px-3 py-2"}><Badge className={"text-xs"} variant={row.status === 'active' ? 'default' : 'secondary'}>{row.status === 'active' ? '启用' : '禁用'}</Badge></td>
<td className={"px-3 py-2 text-right"}><div className={"flex justify-end gap-1"}><Button className={"h-7 px-2 text-xs"} variant={"ghost"} size={"sm"} onClick={(e) => { handleViewSchedule(row) }}><Eye className={"mr-1 h-3 w-3"} />
 查看 </Button>
<Button className={"h-7 px-2 text-xs"} variant={"ghost"} size={"sm"} onClick={(e) => { handleEditSchedule(row) }}><Edit className={"mr-1 h-3 w-3"} />
 编辑 </Button>
<Button className={"h-7 px-2 text-xs text-red-600"} variant={"ghost"} size={"sm"} onClick={(e) => { handleDeleteSchedule(row) }}><Trash2 className={"mr-1 h-3 w-3"} />
 删除 </Button></div></td></tr>))}</tbody></table></div></div>) : (<div className={"py-8 text-center text-muted-foreground"}>暂无排班数据</div>)))}
{selectedDate.value && getSchedulesByDate(selectedDate.value).length > 0 ? (<div className={"py-4"}><div className={"border rounded-lg overflow-hidden"}><table className={"w-full text-sm"}><thead className={"bg-muted"}><tr ><th className={"px-3 py-2 text-left font-medium"}>服务名称</th>
<th className={"px-3 py-2 text-left font-medium"}>总名额</th>
<th className={"px-3 py-2 text-left font-medium"}>可预约</th>
<th className={"px-3 py-2 text-left font-medium"}>状态</th>
<th className={"px-3 py-2 text-right font-medium"}>操作</th></tr></thead>
<tbody >{(getSchedulesByDate(selectedDate.value))?.map((row) => (<tr className={"border-t hover:bg-muted/50"} key={row.id}><td className={"px-3 py-2"}>{row.serviceName || `服务${row.serviceId}`}</td>
<td className={"px-3 py-2"}>{getTotalSlots(row)}</td>
<td className={"px-3 py-2"}><Badge className={"text-xs"} variant={getAvailableSlots(row) > 0 ? 'default' : 'destructive'}>{getAvailableSlots(row)}</Badge></td>
<td className={"px-3 py-2"}><Badge className={"text-xs"} variant={row.status === 'active' ? 'default' : 'secondary'}>{row.status === 'active' ? '启用' : '禁用'}</Badge></td>
<td className={"px-3 py-2 text-right"}><div className={"flex justify-end gap-1"}><Button className={"h-7 px-2 text-xs"} variant={"ghost"} size={"sm"} onClick={(e) => { handleViewSchedule(row) }}><Eye className={"mr-1 h-3 w-3"} />
 查看 </Button>
<Button className={"h-7 px-2 text-xs"} variant={"ghost"} size={"sm"} onClick={(e) => { handleEditSchedule(row) }}><Edit className={"mr-1 h-3 w-3"} />
 编辑 </Button>
<Button className={"h-7 px-2 text-xs text-red-600"} variant={"ghost"} size={"sm"} onClick={(e) => { handleDeleteSchedule(row) }}><Trash2 className={"mr-1 h-3 w-3"} />
 删除 </Button></div></td></tr>))}</tbody></table></div></div>) : (<div className={"py-8 text-center text-muted-foreground"}>暂无排班数据</div>)}
null</DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}

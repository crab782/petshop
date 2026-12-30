// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/appointments/calendar.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, computed, onMounted } from '@/migration/compat'
import { toast } from 'sonner'
import { Calendar, ChevronLeft, ChevronRight, MapPin } from '@/migration/compat/icons'
import { getCalendarData } from '@/api/merchant/pms/appointment'
import { Card } from '@/components/ui/card'
import { CardContent } from '@/components/ui/card'
import dayjs from 'dayjs'
import './calendar.migrated.css'

export default function CalendarPage() {
  const __vm = useCompatSetup(() => {
const currentDate = ref(new Date())
const loading = ref(false)
const selectedDate = ref(dayjs().format('YYYY-MM-DD'))
const monthData = ref<any[]>([])

const monthName = computed(() => {
  return dayjs(currentDate.value).format('YYYY年MM月')
})

const statusColors = {
  pending: '#e6a23c',
  confirmed: '#409eff',
  checked_in: '#67c23a',
  in_service: '#909399',
  completed: '#409eff',
  cancelled: '#f56c6c'
}

const appointmentCountByDate = computed(() => {
  const countMap = {} as Record<string, number>
  monthData.value.forEach(day => {
    day.appointments?.forEach((apt: any) => {
      const date = dayjs(apt.appointmentTime).format('YYYY-MM-DD')
      countMap[date] = (countMap[date] || 0) + 1
    })
  })
  return countMap
})

const hasAppointments = computed(() => (date: string) => {
  return appointmentCountByDate.value[date] > 0
})

const fetchCalendar = async () => {
  loading.value = true
  try {
    const startOfMonth = dayjs(currentDate.value).startOf('month').format('YYYY-MM-DD')
    const endOfMonth = dayjs(currentDate.value).endOf('month').format('YYYY-MM-DD')
    
    const res = await getCalendarData({
      startDate: startOfMonth,
      endDate: endOfMonth
    })
    monthData.value = res || []
  } catch (error) {
    console.error('获取日历数据失败:', error)
    toast.error('获取日历数据失败')
    monthData.value = []
  } finally {
    loading.value = false
  }
}

const prevMonth = async () => {
  currentDate.value = dayjs(currentDate.value).subtract(1, 'month').toDate()
  await fetchCalendar()
}

const nextMonth = async () => {
  currentDate.value = dayjs(currentDate.value).add(1, 'month').toDate()
  await fetchCalendar()
}

const handleDateClick = (day: any) => {
  if (day.isCurrentMonth) {
    selectedDate.value = dayjs(day.date).format('YYYY-MM-DD')
  }
}

const getDayAppointments = (day: any) => {
  return day.appointments || []
}

onMounted(() => {
  fetchCalendar()
})

    return { __jsx: () => (
<div className={"vs-w2zmy6 p-6 space-y-6"}><Card ><CardContent className={"pt-6"}><div className={"flex justify-between items-center mb-6"}><h2 className={"text-xl font-semibold text-gray-900"}>预约日历</h2>
<div className={"flex items-center gap-2"}><button className={"p-2 hover:bg-gray-100 rounded-md"} onClick={prevMonth}><ChevronLeft className={"h-5 w-5 text-gray-600"} /></button>
<span className={"text-lg font-medium text-gray-900 w-40 text-center"}>{monthName.value}</span>
<button className={"p-2 hover:bg-gray-100 rounded-md"} onClick={nextMonth}><ChevronRight className={"h-5 w-5 text-gray-600"} /></button></div></div>
<div className={"calendar-grid"}><div className={"calendar-header"}>{(['日', '一', '二', '三', '四', '五', '六'])?.map((day) => (<div className={"calendar-header-cell"} key={day}>{day}</div>))}</div>
<div className={"calendar-body"}>{(monthData.value)?.map((day, index) => (<div key={index} onClick={(e) => { handleDateClick(day) }} className={cn("calendar-cell", {
                'not-current-month': !day.isCurrentMonth,
                'is-today': day.isToday,
                'is-selected': dayjs(day.date).format('YYYY-MM-DD') === selectedDate.value
              })}><div className={"calendar-day"}>{dayjs(day.date).format('D')}</div>
{hasAppointments.value(dayjs(day.date).format('YYYY-MM-DD')) ? (<div className={"calendar-dots"}><span className={"calendar-dot"} /></div>) : null}
{getDayAppointments(day).length > 0 ? (<div className={"calendar-tooltip"}>{(getDayAppointments(day))?.map((apt) => (<div className={"tooltip-item"} key={apt.appointmentId}><span className={"tooltip-status"} style={[{ backgroundColor: statusColors[apt.status as keyof typeof statusColors] }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} />
<span className={"tooltip-time"}>{dayjs(apt.appointmentTime).format('HH:mm')}</span>
<span className={"tooltip-name"}>{apt.userName}</span></div>))}</div>) : null}</div>))}</div></div></CardContent></Card>
<Card ><CardContent className={"pt-6"}><h3 className={"text-lg font-semibold text-gray-900 mb-4"}><Calendar className={"h-5 w-5 mr-2 inline"} />
 
{selectedDate.value}
 预约列表 </h3>
<div className={"border rounded-lg overflow-hidden"}><table className={"w-full"}><thead className={"bg-gray-50 border-b"}><tr ><th className={"px-4 py-3 text-left text-sm font-medium text-gray-500 w-24"}>时间</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-500"}>用户</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-500"}>服务项目</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-500 w-28"}>状态</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-500 w-28"}>位置</th></tr></thead>
<tbody >{!loading.value && monthData.value?.filter(d => dayjs(d.date).format('YYYY-MM-DD') === selectedDate.value)[0]?.appointments?.length === 0 ? (<tr ><td className={"px-4 py-8 text-center text-gray-500"} colSpan={"5"}>该日期暂无预约</td></tr>) : null}
{(monthData.value?.filter(d => dayjs(d.date).format('YYYY-MM-DD') === selectedDate.value)[0]?.appointments || [])?.map((apt) => (<tr className={"border-b hover:bg-gray-50"} key={apt.appointmentId}><td className={"px-4 py-3 text-sm"}>{dayjs(apt.appointmentTime).format('HH:mm')}</td>
<td className={"px-4 py-3 text-sm"}>{apt.userName}</td>
<td className={"px-4 py-3 text-sm"}>{apt.serviceItemName}</td>
<td className={"px-4 py-3"}><span className={"inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium"} style={[{ backgroundColor: statusColors[apt.status as keyof typeof statusColors] + '20', color: statusColors[apt.status as keyof typeof statusColors] }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}>{apt.statusName}</span></td>
<td className={"px-4 py-3 text-sm"}><div className={"flex items-center"}><MapPin className={"h-4 w-4 mr-1 text-gray-400"} />
 
{apt.location || '-'}</div></td></tr>))}</tbody></table></div></CardContent></Card></div>
    ) }
  })
  return __vm.__jsx()
}

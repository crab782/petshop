// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/pms/appointments/calendar.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ElButton, ElCalendar, ElCard, ElIcon } from '@/migration/compat/element'
import { cn } from '@/lib/utils'
import { ref } from '@/migration/compat'
import { ElementPlusIcons } from '@/migration/compat/vue-packages'
import './calendar.migrated.css'

export default function CalendarPage() {
  const __vm = useCompatSetup(() => {
const { Calendar } = ElementPlusIcons

const currentDate = ref(new Date())

const events = ref([
  {
    id: 1,
    title: '宠物洗澡 - 小白',
    start: '2024-01-15 10:00',
    end: '2024-01-15 11:00',
    color: '#409EFF'
  },
  {
    id: 2,
    title: '宠物美容 - 小黑',
    start: '2024-01-15 14:00',
    end: '2024-01-15 15:30',
    color: '#67C23A'
  }
])

const handleDateChange = (date: Date) => {
  currentDate.value = date
}

const handleEventClick = (event: any) => {
  console.log('点击事件:', event)
}

    return { __jsx: () => (
<div className={"vs-bjolyf pms-appointments-calendar"}><ElCard shadow={"never"} vSlotHeader={() => (<><div className={"card-header"}><span className={"title"}>预约日历</span>
<ElButton type={"primary"} size={"small"}><ElIcon ><Calendar  /></ElIcon>
 今天 </ElButton></div></>)}><ElCalendar modelValue={currentDate.value} onUpdate={(v) => { currentDate.value = v }} vSlotDateCell={({ data }) => (<><div className={cn("calendar-cell", { 'is-today': data.isSelected })}><div className={"date-number"}>{data.day.split('-').pop()}</div>
{data.events && data.events.length > 0 ? (<div className={"events-container"}>{(data.events.slice(0, 2))?.map((event, index) => (<div className={"event-item"} key={index} style={[{ backgroundColor: event.color }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}>{event.title}</div>))}
{data.events.length > 2 ? (<div className={"more-events"}> +
{data.events.length - 2}
 更多 </div>) : null}</div>) : null}</div></>)} /></ElCard></div>
    ) }
  })
  return __vm.__jsx()
}

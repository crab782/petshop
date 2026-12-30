// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/schedule/edit.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, onMounted, computed } from '@/migration/compat'
import { useRouter, useRoute } from '@/migration/compat/router'
import { toast } from 'sonner'
import { ArrowLeft, Save, Calendar, Clock, User } from '@/migration/compat/icons'
import { getSchedule, createSchedule, updateSchedule, type ScheduleRequest } from '@/api/schedule'
import { getDoctors } from '@/api/staff'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import './edit.migrated.css'

export const Edit = EditPage
export default function EditPage() {
  const __vm = useCompatSetup(() => {
const router = useRouter()
const route = useRoute()

const loading = ref(false)
const submitting = ref(false)
const isEdit = computed(() => !!route.params.id)
const doctors = ref<{ id: number; name: string }[]>([])

const form = ref<ScheduleRequest>({
  doctorId: 0,
  scheduleDate: '',
  startTime: '08:00',
  endTime: '18:00',
  maxAppointments: 20,
  status: 1,
  notes: ''
})

const timeSlots = computed(() => {
  const slots = []
  for (let h = 6; h <= 22; h++) {
    const hour = h.toString().padStart(2, '0')
    slots.push(`${hour}:00`)
  }
  return slots
})

const loadDoctors = async () => {
  try {
    doctors.value = await getDoctors()
  } catch (error) {
    console.error('加载医生列表失败:', error)
  }
}

const loadSchedule = async () => {
  const id = route.params.id as string
  if (!id) return

  loading.value = true
  try {
    const schedule = await getSchedule(parseInt(id))
    form.value = {
      doctorId: schedule.doctorId,
      scheduleDate: schedule.scheduleDate,
      startTime: schedule.startTime,
      endTime: schedule.endTime,
      maxAppointments: schedule.maxAppointments,
      status: schedule.status,
      notes: schedule.notes || ''
    }
  } catch (error) {
    toast.error('加载排班信息失败')
    console.error('加载排班信息失败:', error)
  } finally {
    loading.value = false
  }
}

const handleSubmit = async () => {
  if (!form.value.doctorId) {
    toast.error('请选择医生')
    return
  }
  if (!form.value.scheduleDate) {
    toast.error('请选择排班日期')
    return
  }
  if (!form.value.startTime || !form.value.endTime) {
    toast.error('请选择工作时间')
    return
  }

  submitting.value = true
  try {
    if (isEdit.value) {
      await updateSchedule(parseInt(route.params.id as string), form.value)
      toast.success('排班更新成功')
    } else {
      await createSchedule(form.value)
      toast.success('排班创建成功')
    }
    router.push('/merchant/schedule')
  } catch (error: any) {
    toast.error(error.message || '保存失败')
  } finally {
    submitting.value = false
  }
}

const goBack = () => {
  router.back()
}

onMounted(() => {
  loadDoctors()
  if (isEdit.value) {
    loadSchedule()
  }
})

    return { __jsx: () => (
<div className={"vs-rzso4l schedule-edit p-6"}><div className={"page-header mb-6"}><div className={"flex items-center gap-4"}><Button variant={"ghost"} size={"sm"} onClick={goBack}><ArrowLeft className={"w-4 h-4 mr-1"} />
 返回 </Button>
<h2 className={"text-xl font-semibold"}>{isEdit.value ? '编辑排班' : '新建排班'}</h2></div></div>
<div className={"grid grid-cols-1 lg:grid-cols-3 gap-6"}><div className={"lg:col-span-2"}><div className={"p-6 rounded-lg border bg-card"}><h3 className={"text-base font-semibold mb-4"}>排班信息</h3>
<div className={"space-y-4"}><div className={"grid gap-2"}><Label >选择医生</Label>
<Select value={form.value?.doctorId} onValueChange={(v) => { form.value.doctorId = v }}><SelectTrigger ><SelectValue placeholder={"请选择医生"} /></SelectTrigger>
<SelectContent >{(doctors.value)?.map((doctor) => (<SelectItem key={doctor.id} value={doctor.id}><div className={"flex items-center gap-2"}><User className={"w-4 h-4"} />
 
{doctor.name}</div></SelectItem>))}</SelectContent></Select></div>
<div className={"grid gap-2"}><Label htmlFor={"scheduleDate"}>排班日期</Label>
<Input id={"scheduleDate"} value={form.value?.scheduleDate ?? ''} onChange={(e) => { form.value.scheduleDate = e.target?.value ?? e }} type={"date"} /></div>
<div className={"grid grid-cols-2 gap-4"}><div className={"grid gap-2"}><Label >开始时间</Label>
<Select value={form.value?.startTime} onValueChange={(v) => { form.value.startTime = v }}><SelectTrigger ><SelectValue placeholder={"选择开始时间"} /></SelectTrigger>
<SelectContent >{(timeSlots.value)?.map((slot) => (<SelectItem key={slot} value={slot}>{slot}</SelectItem>))}</SelectContent></Select></div>
<div className={"grid gap-2"}><Label >结束时间</Label>
<Select value={form.value?.endTime} onValueChange={(v) => { form.value.endTime = v }}><SelectTrigger ><SelectValue placeholder={"选择结束时间"} /></SelectTrigger>
<SelectContent >{(timeSlots.value)?.map((slot) => (<SelectItem key={slot} value={slot}>{slot}</SelectItem>))}</SelectContent></Select></div></div>
<div className={"grid gap-2"}><Label htmlFor={"maxAppointments"}>最大预约数</Label>
<Input id={"maxAppointments"} value={form.value?.maxAppointments ?? ''} onChange={(e) => { form.value.maxAppointments = e.target?.value ?? e }} type={"number"} min={"1"} max={"100"} /></div>
<div className={"flex items-center justify-between"}><Label >启用状态</Label>
<div className={"flex items-center gap-2"}><Switch checked={form.value?.status === 1} onCheckedChange={(e) => { form.value.status = e ? 1 : 0 }} />
<span className={"text-sm text-muted-foreground"}>{form.value?.status === 1 ? '启用' : '禁用'}</span></div></div>
<div className={"grid gap-2"}><Label htmlFor={"notes"}>备注</Label>
<textarea className={"flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"} id={"notes"} value={form.value?.notes ?? ''} onChange={(e) => { form.value.notes = e.target.value }} placeholder={"请输入备注信息"} rows={"3"} /></div></div>
<div className={"flex gap-3 mt-6 pt-4 border-t"}><Button variant={"outline"} onClick={goBack}>取消</Button>
<Button loading={submitting.value} onClick={handleSubmit}><Save className={"w-4 h-4 mr-1"} />
 保存 </Button></div></div></div>
<div className={"space-y-6"}><div className={"p-6 rounded-lg border bg-card"}><h3 className={"text-base font-semibold mb-4"}>排班须知</h3>
<ul className={"space-y-2 text-sm text-muted-foreground"}><li className={"flex items-start gap-2"}><span className={"text-primary"}>•</span>
 请确保排班时间不冲突 </li>
<li className={"flex items-start gap-2"}><span className={"text-primary"}>•</span>
 最大预约数建议根据实际情况设置 </li>
<li className={"flex items-start gap-2"}><span className={"text-primary"}>•</span>
 禁用状态将不接受新的预约 </li></ul></div>
<div className={"p-6 rounded-lg border bg-card"}><h3 className={"text-base font-semibold mb-4"}>工作时间</h3>
<div className={"space-y-2 text-sm"}><div className={"flex items-center gap-2"}><Clock className={"w-4 h-4 text-muted-foreground"} />
<span >{form.value?.startTime || '08:00'}
 - 
{form.value?.endTime || '18:00'}</span></div>
<div className={"flex items-center gap-2"}><Calendar className={"w-4 h-4 text-muted-foreground"} />
<span >{form.value?.scheduleDate || '未选择日期'}</span></div></div></div></div></div></div>
    ) }
  })
  return __vm.__jsx()
}

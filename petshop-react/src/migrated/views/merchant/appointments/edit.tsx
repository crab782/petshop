// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/appointments/edit.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, onMounted, computed } from '@/migration/compat'
import { useRouter, useRoute } from '@/migration/compat/router'
import { toast } from 'sonner'
import { ArrowLeft, Save, Search, User, PawPrint, Calendar, Clock } from '@/migration/compat/icons'
import { searchPets, type Pet } from '@/api/pet'
import { getAppointment, createAppointment, updateAppointment, type AppointmentRequest } from '@/api/appointment'
import { getDoctors } from '@/api/staff'
import { getServices } from '@/api/service'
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
import './edit.migrated.css'

export const Edit = EditPage
export default function EditPage() {
  const __vm = useCompatSetup(() => {
const router = useRouter()
const route = useRoute()

const loading = ref(false)
const submitting = ref(false)
const isEdit = computed(() => !!route.params.id)
const pets = ref<Pet[]>([])
const doctors = ref<{ id: number; name: string }[]>([])
const services = ref<{ id: number; name: string; price: number }[]>([])
const selectedPet = ref<Pet | null>(null)
const petSearchKeyword = ref('')
const showPetSearch = ref(false)

const form = ref<AppointmentRequest>({
  petId: 0,
  ownerName: '',
  ownerPhone: '',
  serviceId: 0,
  doctorId: 0,
  appointmentDate: '',
  appointmentTime: '',
  notes: ''
})

const timeSlots = computed(() => {
  const slots = []
  for (let h = 8; h <= 18; h++) {
    for (let m = 0; m < 60; m += 30) {
      const hour = h.toString().padStart(2, '0')
      const minute = m.toString().padStart(2, '0')
      slots.push(`${hour}:${minute}`)
    }
  }
  return slots
})

const searchPetsList = async () => {
  if (!petSearchKeyword.value) {
    pets.value = []
    return
  }
  
  try {
    pets.value = await searchPets(petSearchKeyword.value)
  } catch (error) {
    console.error('搜索宠物失败:', error)
  }
}

const selectPet = (pet: Pet) => {
  selectedPet.value = pet
  form.value.petId = pet.id
  form.value.ownerName = pet.ownerName
  form.value.ownerPhone = pet.ownerPhone
  showPetSearch.value = false
}

const loadDoctors = async () => {
  try {
    doctors.value = await getDoctors()
  } catch (error) {
    console.error('加载医生列表失败:', error)
  }
}

const loadServices = async () => {
  try {
    services.value = await getServices()
  } catch (error) {
    console.error('加载服务列表失败:', error)
  }
}

const loadAppointment = async () => {
  const id = route.params.id as string
  if (!id) return

  loading.value = true
  try {
    const appointment = await getAppointment(parseInt(id))
    form.value = {
      petId: appointment.petId,
      ownerName: appointment.ownerName,
      ownerPhone: appointment.ownerPhone,
      serviceId: appointment.serviceId,
      doctorId: appointment.doctorId,
      appointmentDate: appointment.appointmentDate,
      appointmentTime: appointment.appointmentTime,
      notes: appointment.notes || ''
    }
    selectedPet.value = {
      id: appointment.petId,
      name: appointment.petName,
      species: appointment.petType,
      breed: '',
      gender: 'male',
      age: 0,
      ownerName: appointment.ownerName,
      ownerPhone: appointment.ownerPhone
    } as Pet
  } catch (error) {
    toast.error('加载预约信息失败')
    console.error('加载预约信息失败:', error)
  } finally {
    loading.value = false
  }
}

const handleSubmit = async () => {
  if (!form.value.petId) {
    toast.error('请选择宠物')
    return
  }
  if (!form.value.serviceId) {
    toast.error('请选择服务项目')
    return
  }
  if (!form.value.appointmentDate) {
    toast.error('请选择预约日期')
    return
  }
  if (!form.value.appointmentTime) {
    toast.error('请选择预约时间')
    return
  }

  submitting.value = true
  try {
    if (isEdit.value) {
      await updateAppointment(parseInt(route.params.id as string), form.value)
      toast.success('预约更新成功')
    } else {
      await createAppointment(form.value)
      toast.success('预约创建成功')
    }
    router.push('/merchant/appointments')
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
  loadServices()
  if (isEdit.value) {
    loadAppointment()
  }
})

    return { __jsx: () => (
<div className={"vs-f9a3oi appointment-edit p-6"}><div className={"page-header mb-6"}><div className={"flex items-center gap-4"}><Button variant={"ghost"} size={"sm"} onClick={goBack}><ArrowLeft className={"w-4 h-4 mr-1"} />
 返回 </Button>
<h2 className={"text-xl font-semibold"}>{isEdit.value ? '编辑预约' : '新建预约'}</h2></div></div>
<div className={"grid grid-cols-1 lg:grid-cols-3 gap-6"}><div className={"lg:col-span-2 space-y-6"}><div className={"p-6 rounded-lg border bg-card"}><h3 className={"text-base font-semibold mb-4"}>宠物信息</h3>
{!selectedPet.value && !isEdit.value ? (<div className={"mb-6"}><div className={"relative"}><Search className={"absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground"} />
<Input className={"pl-9"} value={petSearchKeyword.value ?? ''} onChange={(e) => { petSearchKeyword.value = e.target?.value ?? e }} placeholder={"搜索宠物名称或主人姓名"} onFocus={(e) => { showPetSearch.value = true }} onInput={searchPetsList} /></div>
{showPetSearch.value && pets.value?.length > 0 ? (<div className={"mt-2 border rounded-lg overflow-hidden"}>{(pets.value)?.map((pet) => (<div className={"p-3 hover:bg-gray-50 cursor-pointer border-b last:border-b-0"} key={pet.id} onClick={(e) => { selectPet(pet) }}><div className={"flex items-center gap-2"}><PawPrint className={"w-4 h-4 text-muted-foreground"} />
<span className={"font-medium"}>{pet.name}</span>
<span className={"text-muted-foreground text-sm"}>{pet.species}</span></div>
<div className={"flex items-center gap-2 mt-1 text-sm text-muted-foreground"}><User className={"w-3 h-3"} />
 主人: 
{pet.ownerName}
 (
{pet.ownerPhone}
) </div></div>))}</div>) : null}</div>) : ((selectedPet.value ? (<div className={"mb-6 p-4 rounded-lg bg-gray-50/50"}><div className={"flex items-center justify-between"}><div className={"flex items-center gap-3"}><div className={"w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center"}><PawPrint className={"w-6 h-6 text-primary"} /></div>
<div ><div className={"font-semibold"}>{selectedPet.value?.name}</div>
<div className={"text-sm text-muted-foreground"}>{selectedPet.value?.species}</div></div></div>
{!isEdit.value ? (<Button variant={"outline"} size={"sm"} onClick={(e) => { selectedPet.value = null; form.value.petId = 0 }}> 更换 </Button>) : null}</div></div>) : null))}
{selectedPet.value ? (<div className={"mb-6 p-4 rounded-lg bg-gray-50/50"}><div className={"flex items-center justify-between"}><div className={"flex items-center gap-3"}><div className={"w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center"}><PawPrint className={"w-6 h-6 text-primary"} /></div>
<div ><div className={"font-semibold"}>{selectedPet.value?.name}</div>
<div className={"text-sm text-muted-foreground"}>{selectedPet.value?.species}</div></div></div>
{!isEdit.value ? (<Button variant={"outline"} size={"sm"} onClick={(e) => { selectedPet.value = null; form.value.petId = 0 }}> 更换 </Button>) : null}</div></div>) : null}
<div className={"grid grid-cols-2 gap-4"}><div className={"grid gap-2"}><Label htmlFor={"ownerName"}>主人姓名</Label>
<Input id={"ownerName"} value={form.value?.ownerName ?? ''} onChange={(e) => { form.value.ownerName = e.target?.value ?? e }} placeholder={"请输入主人姓名"} /></div>
<div className={"grid gap-2"}><Label htmlFor={"ownerPhone"}>联系电话</Label>
<Input id={"ownerPhone"} value={form.value?.ownerPhone ?? ''} onChange={(e) => { form.value.ownerPhone = e.target?.value ?? e }} placeholder={"请输入联系电话"} /></div></div></div>
<div className={"p-6 rounded-lg border bg-card"}><h3 className={"text-base font-semibold mb-4"}>预约信息</h3>
<div className={"space-y-4"}><div className={"grid gap-2"}><Label >服务项目</Label>
<Select value={form.value?.serviceId} onValueChange={(v) => { form.value.serviceId = v }}><SelectTrigger ><SelectValue placeholder={"请选择服务项目"} /></SelectTrigger>
<SelectContent >{(services.value)?.map((service) => (<SelectItem key={service.id} value={service.id}>{service.name}
 - ¥
{service.price}</SelectItem>))}</SelectContent></Select></div>
<div className={"grid gap-2"}><Label >预约医生</Label>
<Select value={form.value?.doctorId} onValueChange={(v) => { form.value.doctorId = v }}><SelectTrigger ><SelectValue placeholder={"请选择医生（可选）"} /></SelectTrigger>
<SelectContent ><SelectItem value={0}>不指定</SelectItem>
{(doctors.value)?.map((doctor) => (<SelectItem key={doctor.id} value={doctor.id}>{doctor.name}</SelectItem>))}</SelectContent></Select></div>
<div className={"grid grid-cols-2 gap-4"}><div className={"grid gap-2"}><Label htmlFor={"appointmentDate"}>预约日期</Label>
<Input id={"appointmentDate"} value={form.value?.appointmentDate ?? ''} onChange={(e) => { form.value.appointmentDate = e.target?.value ?? e }} type={"date"} /></div>
<div className={"grid gap-2"}><Label >预约时间</Label>
<Select value={form.value?.appointmentTime} onValueChange={(v) => { form.value.appointmentTime = v }}><SelectTrigger ><SelectValue placeholder={"选择时间"} /></SelectTrigger>
<SelectContent >{(timeSlots.value)?.map((slot) => (<SelectItem key={slot} value={slot}>{slot}</SelectItem>))}</SelectContent></Select></div></div>
<div className={"grid gap-2"}><Label htmlFor={"notes"}>备注</Label>
<textarea className={"flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"} id={"notes"} value={form.value?.notes ?? ''} onChange={(e) => { form.value.notes = e.target.value }} placeholder={"请输入备注信息"} rows={"3"} /></div></div></div>
<div className={"flex gap-3"}><Button variant={"outline"} onClick={goBack}>取消</Button>
<Button loading={submitting.value} onClick={handleSubmit}><Save className={"w-4 h-4 mr-1"} />
 保存 </Button></div></div>
<div className={"space-y-6"}><div className={"p-6 rounded-lg border bg-card"}><h3 className={"text-base font-semibold mb-4"}>预约须知</h3>
<ul className={"space-y-2 text-sm text-muted-foreground"}><li className={"flex items-start gap-2"}><span className={"text-primary"}>•</span>
 请提前确认预约时间 </li>
<li className={"flex items-start gap-2"}><span className={"text-primary"}>•</span>
 如需取消请提前通知 </li>
<li className={"flex items-start gap-2"}><span className={"text-primary"}>•</span>
 请准时到达，过时可能需要重新排队 </li></ul></div>
<div className={"p-6 rounded-lg border bg-card"}><h3 className={"text-base font-semibold mb-4"}>预约时间</h3>
<div className={"space-y-2 text-sm"}><div className={"flex items-center gap-2"}><Calendar className={"w-4 h-4 text-muted-foreground"} />
<span >{form.value?.appointmentDate || '未选择日期'}</span></div>
<div className={"flex items-center gap-2"}><Clock className={"w-4 h-4 text-muted-foreground"} />
<span >{form.value?.appointmentTime || '未选择时间'}</span></div></div></div></div></div></div>
    ) }
  })
  return __vm.__jsx()
}

// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/operating-room/schedule.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, onMounted, computed } from '@/migration/compat'
import { useRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
import { ArrowLeft, Save, Search, User, PawPrint, Calendar, Clock, Scissors } from '@/migration/compat/icons'
import { searchPets, type Pet } from '@/api/pet'
import { scheduleSurgery, type SurgeryScheduleRequest } from '@/api/surgery'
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
import './schedule.migrated.css'

export const Schedule = SchedulePage
export default function SchedulePage() {
  const __vm = useCompatSetup(() => {
const router = useRouter()

const loading = ref(false)
const submitting = ref(false)
const pets = ref<Pet[]>([])
const doctors = ref<{ id: number; name: string }[]>([])
const selectedPet = ref<Pet | null>(null)
const petSearchKeyword = ref('')
const showPetSearch = ref(false)

const form = ref<SurgeryScheduleRequest>({
  petId: 0,
  ownerName: '',
  ownerPhone: '',
  surgeryName: '',
  surgeryType: '',
  scheduledDate: '',
  scheduledTime: '',
  roomId: 0,
  surgeonId: 0,
  assistantIds: [],
  anesthesiaType: 'local',
  estimatedDuration: 60,
  preoperativeNotes: '',
  notes: ''
})

const roomOptions = [
  { id: 1, name: '手术室1' },
  { id: 2, name: '手术室2' },
  { id: 3, name: '手术室3' }
]

const surgeryTypes = [
  { value: 'sterilization', label: '绝育手术' },
  { value: 'orthopedic', label: '骨科手术' },
  { value: 'soft_tissue', label: '软组织手术' },
  { value: 'dental', label: '口腔手术' },
  { value: 'ophthalmic', label: '眼科手术' },
  { value: 'tumor_removal', label: '肿瘤切除' },
  { value: 'emergency', label: '急诊手术' },
  { value: 'other', label: '其他' }
]

const anesthesiaTypes = [
  { value: 'local', label: '局部麻醉' },
  { value: 'general', label: '全身麻醉' },
  { value: 'sedation', label: '镇静' },
  { value: 'epidural', label: '硬膜外麻醉' }
]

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

const handleSubmit = async () => {
  if (!form.value.petId) {
    toast.error('请选择宠物')
    return
  }
  if (!form.value.surgeryName) {
    toast.error('请输入手术名称')
    return
  }
  if (!form.value.scheduledDate) {
    toast.error('请选择手术日期')
    return
  }
  if (!form.value.scheduledTime) {
    toast.error('请选择手术时间')
    return
  }
  if (!form.value.roomId) {
    toast.error('请选择手术室')
    return
  }
  if (!form.value.surgeonId) {
    toast.error('请选择主刀医生')
    return
  }

  submitting.value = true
  try {
    await scheduleSurgery(form.value)
    toast.success('手术排期成功')
    router.push('/merchant/operating-room')
  } catch (error: any) {
    toast.error(error.message || '排期失败')
  } finally {
    submitting.value = false
  }
}

const goBack = () => {
  router.back()
}

onMounted(() => {
  loadDoctors()
})

    return { __jsx: () => (
<div className={"vs-4l7gko surgery-schedule p-6"}><div className={"page-header mb-6"}><div className={"flex items-center gap-4"}><Button variant={"ghost"} size={"sm"} onClick={goBack}><ArrowLeft className={"w-4 h-4 mr-1"} />
 返回 </Button>
<h2 className={"text-xl font-semibold"}>手术排期</h2></div></div>
<div className={"grid grid-cols-1 lg:grid-cols-3 gap-6"}><div className={"lg:col-span-2 space-y-6"}><div className={"p-6 rounded-lg border bg-card"}><h3 className={"text-base font-semibold mb-4"}>宠物信息</h3>
{!selectedPet.value ? (<div className={"mb-6"}><div className={"relative"}><Search className={"absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground"} />
<Input className={"pl-9"} value={petSearchKeyword.value ?? ''} onChange={(e) => { petSearchKeyword.value = e.target?.value ?? e }} placeholder={"搜索宠物名称或主人姓名"} onFocus={(e) => { showPetSearch.value = true }} onInput={searchPetsList} /></div>
{showPetSearch.value && pets.value?.length > 0 ? (<div className={"mt-2 border rounded-lg overflow-hidden"}>{(pets.value)?.map((pet) => (<div className={"p-3 hover:bg-gray-50 cursor-pointer border-b last:border-b-0"} key={pet.id} onClick={(e) => { selectPet(pet) }}><div className={"flex items-center gap-2"}><PawPrint className={"w-4 h-4 text-muted-foreground"} />
<span className={"font-medium"}>{pet.name}</span>
<span className={"text-muted-foreground text-sm"}>{pet.species}</span></div>
<div className={"flex items-center gap-2 mt-1 text-sm text-muted-foreground"}><User className={"w-3 h-3"} />
 主人: 
{pet.ownerName}
 (
{pet.ownerPhone}
) </div></div>))}</div>) : null}</div>) : (<div className={"mb-6 p-4 rounded-lg bg-gray-50/50"}><div className={"flex items-center justify-between"}><div className={"flex items-center gap-3"}><div className={"w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center"}><PawPrint className={"w-6 h-6 text-primary"} /></div>
<div ><div className={"font-semibold"}>{selectedPet.value?.name}</div>
<div className={"text-sm text-muted-foreground"}>{selectedPet.value?.species}
 - 
{selectedPet.value?.breed}</div></div></div>
<Button variant={"outline"} size={"sm"} onClick={(e) => { selectedPet.value = null; form.value.petId = 0 }}> 更换 </Button></div></div>)}
null
<div className={"grid grid-cols-2 gap-4"}><div className={"grid gap-2"}><Label htmlFor={"ownerName"}>主人姓名</Label>
<Input id={"ownerName"} value={form.value?.ownerName ?? ''} onChange={(e) => { form.value.ownerName = e.target?.value ?? e }} placeholder={"请输入主人姓名"} /></div>
<div className={"grid gap-2"}><Label htmlFor={"ownerPhone"}>联系电话</Label>
<Input id={"ownerPhone"} value={form.value?.ownerPhone ?? ''} onChange={(e) => { form.value.ownerPhone = e.target?.value ?? e }} placeholder={"请输入联系电话"} /></div></div></div>
<div className={"p-6 rounded-lg border bg-card"}><h3 className={"text-base font-semibold mb-4"}>手术信息</h3>
<div className={"space-y-4"}><div className={"grid grid-cols-2 gap-4"}><div className={"grid gap-2"}><Label htmlFor={"surgeryName"}>手术名称</Label>
<Input id={"surgeryName"} value={form.value?.surgeryName ?? ''} onChange={(e) => { form.value.surgeryName = e.target?.value ?? e }} placeholder={"请输入手术名称"} /></div>
<div className={"grid gap-2"}><Label >手术类型</Label>
<Select value={form.value?.surgeryType} onValueChange={(v) => { form.value.surgeryType = v }}><SelectTrigger ><SelectValue placeholder={"请选择手术类型"} /></SelectTrigger>
<SelectContent >{(surgeryTypes)?.map((type) => (<SelectItem key={type.value} value={type.value}>{type.label}</SelectItem>))}</SelectContent></Select></div></div>
<div className={"grid grid-cols-3 gap-4"}><div className={"grid gap-2"}><Label htmlFor={"scheduledDate"}>手术日期</Label>
<Input id={"scheduledDate"} value={form.value?.scheduledDate ?? ''} onChange={(e) => { form.value.scheduledDate = e.target?.value ?? e }} type={"date"} /></div>
<div className={"grid gap-2"}><Label >手术时间</Label>
<Select value={form.value?.scheduledTime} onValueChange={(v) => { form.value.scheduledTime = v }}><SelectTrigger ><SelectValue placeholder={"选择时间"} /></SelectTrigger>
<SelectContent >{(timeSlots.value)?.map((slot) => (<SelectItem key={slot} value={slot}>{slot}</SelectItem>))}</SelectContent></Select></div>
<div className={"grid gap-2"}><Label >手术室</Label>
<Select value={form.value?.roomId} onValueChange={(v) => { form.value.roomId = v }}><SelectTrigger ><SelectValue placeholder={"选择手术室"} /></SelectTrigger>
<SelectContent >{(roomOptions)?.map((room) => (<SelectItem key={room.id} value={room.id}>{room.name}</SelectItem>))}</SelectContent></Select></div></div>
<div className={"grid grid-cols-2 gap-4"}><div className={"grid gap-2"}><Label >主刀医生</Label>
<Select value={form.value?.surgeonId} onValueChange={(v) => { form.value.surgeonId = v }}><SelectTrigger ><SelectValue placeholder={"请选择主刀医生"} /></SelectTrigger>
<SelectContent >{(doctors.value)?.map((doctor) => (<SelectItem key={doctor.id} value={doctor.id}>{doctor.name}</SelectItem>))}</SelectContent></Select></div>
<div className={"grid gap-2"}><Label >麻醉方式</Label>
<Select value={form.value?.anesthesiaType} onValueChange={(v) => { form.value.anesthesiaType = v }}><SelectTrigger ><SelectValue placeholder={"请选择麻醉方式"} /></SelectTrigger>
<SelectContent >{(anesthesiaTypes)?.map((type) => (<SelectItem key={type.value} value={type.value}>{type.label}</SelectItem>))}</SelectContent></Select></div></div>
<div className={"grid gap-2"}><Label htmlFor={"estimatedDuration"}>预计时长（分钟）</Label>
<Input id={"estimatedDuration"} value={form.value?.estimatedDuration ?? ''} onChange={(e) => { form.value.estimatedDuration = e.target?.value ?? e }} type={"number"} min={"15"} step={"15"} /></div></div></div>
<div className={"p-6 rounded-lg border bg-card"}><h3 className={"text-base font-semibold mb-4"}>备注信息</h3>
<div className={"space-y-4"}><div className={"grid gap-2"}><Label htmlFor={"preoperativeNotes"}>术前准备</Label>
<textarea className={"flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"} id={"preoperativeNotes"} value={form.value?.preoperativeNotes ?? ''} onChange={(e) => { form.value.preoperativeNotes = e.target.value }} placeholder={"请输入术前准备事项"} rows={"3"} /></div>
<div className={"grid gap-2"}><Label htmlFor={"notes"}>备注</Label>
<textarea className={"flex min-h-[60px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"} id={"notes"} value={form.value?.notes ?? ''} onChange={(e) => { form.value.notes = e.target.value }} placeholder={"请输入备注信息"} rows={"2"} /></div></div></div>
<div className={"flex gap-3"}><Button variant={"outline"} onClick={goBack}>取消</Button>
<Button loading={submitting.value} onClick={handleSubmit}><Save className={"w-4 h-4 mr-1"} />
 提交排期 </Button></div></div>
<div className={"space-y-6"}><div className={"p-6 rounded-lg border bg-card"}><h3 className={"text-base font-semibold mb-4"}>排期须知</h3>
<ul className={"space-y-2 text-sm text-muted-foreground"}><li className={"flex items-start gap-2"}><span className={"text-primary"}>•</span>
 请确保手术时间不与其他手术冲突 </li>
<li className={"flex items-start gap-2"}><span className={"text-primary"}>•</span>
 手术室需提前清洁消毒 </li>
<li className={"flex items-start gap-2"}><span className={"text-primary"}>•</span>
 术前准备事项需提前告知主人 </li>
<li className={"flex items-start gap-2"}><span className={"text-primary"}>•</span>
 急诊手术优先安排 </li></ul></div>
<div className={"p-6 rounded-lg border bg-card"}><h3 className={"text-base font-semibold mb-4"}>手术室状态</h3>
<div className={"space-y-3"}>{(roomOptions)?.map((room) => (<div className={"flex items-center justify-between"} key={room.id}><div className={"flex items-center gap-2"}><Scissors className={"w-4 h-4 text-muted-foreground"} />
<span >{room.name}</span></div>
<Badge variant={"success"}>空闲</Badge></div>))}</div></div></div></div></div>
    ) }
  })
  return __vm.__jsx()
}

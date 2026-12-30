// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/hospitalization/admit.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, onMounted, computed } from '@/migration/compat'
import { useRouter, useRoute } from '@/migration/compat/router'
import { toast } from 'sonner'
import { ArrowLeft, Save, Search, User, PawPrint } from '@/migration/compat/icons'
import { searchPets, type Pet } from '@/api/pet'
import { admitPatient, type AdmissionRequest } from '@/api/hospitalization'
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
import './admit.migrated.css'

export const Admit = AdmitPage
export default function AdmitPage() {
  const __vm = useCompatSetup(() => {
const router = useRouter()
const route = useRoute()

const loading = ref(false)
const submitting = ref(false)
const pets = ref<Pet[]>([])
const doctors = ref<{ id: number; name: string }[]>([])
const selectedPet = ref<Pet | null>(null)
const petSearchKeyword = ref('')
const showPetSearch = ref(false)

const form = ref<AdmissionRequest>({
  petId: 0,
  ownerName: '',
  ownerPhone: '',
  diagnosis: '',
  treatmentPlan: '',
  attendingDoctorId: 0,
  cageNumber: '',
  notes: '',
  estimatedDays: 7
})

const cageOptions = computed(() => {
  const cages = []
  for (let i = 1; i <= 20; i++) {
    cages.push(`A-${i.toString().padStart(2, '0')}`)
  }
  for (let i = 1; i <= 20; i++) {
    cages.push(`B-${i.toString().padStart(2, '0')}`)
  }
  return cages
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
  if (!form.value.diagnosis) {
    toast.error('请输入诊断结果')
    return
  }
  if (!form.value.attendingDoctorId) {
    toast.error('请选择主治医生')
    return
  }
  if (!form.value.cageNumber) {
    toast.error('请选择笼位号')
    return
  }

  submitting.value = true
  try {
    await admitPatient(form.value)
    toast.success('住院登记成功')
    router.push('/merchant/hospitalization')
  } catch (error: any) {
    toast.error(error.message || '住院登记失败')
  } finally {
    submitting.value = false
  }
}

const goBack = () => {
  router.back()
}

onMounted(() => {
  loadDoctors()
  if (route.query.petId) {
    form.value.petId = parseInt(route.query.petId as string)
  }
})

    return { __jsx: () => (
<div className={"vs-lsohmx hospitalization-admit p-6"}><div className={"page-header mb-6"}><div className={"flex items-center gap-4"}><Button variant={"ghost"} size={"sm"} onClick={goBack}><ArrowLeft className={"w-4 h-4 mr-1"} />
 返回 </Button>
<h2 className={"text-xl font-semibold"}>住院登记</h2></div></div>
<div className={"grid grid-cols-1 lg:grid-cols-3 gap-6"}><div className={"lg:col-span-2"}><div className={"p-6 rounded-lg border bg-card"}><h3 className={"text-base font-semibold mb-4"}>宠物信息</h3>
{!selectedPet.value ? (<div className={"mb-6"}><div className={"relative"}><Search className={"absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground"} />
<Input className={"pl-9"} value={petSearchKeyword.value ?? ''} onChange={(e) => { petSearchKeyword.value = e.target?.value ?? e }} placeholder={"搜索宠物名称或主人姓名"} onFocus={(e) => { showPetSearch.value = true }} onInput={searchPetsList} /></div>
{showPetSearch.value && pets.value?.length > 0 ? (<div className={"mt-2 border rounded-lg overflow-hidden"}>{(pets.value)?.map((pet) => (<div className={"p-3 hover:bg-gray-50 cursor-pointer border-b last:border-b-0"} key={pet.id} onClick={(e) => { selectPet(pet) }}><div className={"flex items-center gap-2"}><PawPrint className={"w-4 h-4 text-muted-foreground"} />
<span className={"font-medium"}>{pet.name}</span>
<span className={"text-muted-foreground text-sm"}>{pet.species}
 - 
{pet.breed}</span></div>
<div className={"flex items-center gap-2 mt-1 text-sm text-muted-foreground"}><User className={"w-3 h-3"} />
 主人: 
{pet.ownerName}
 (
{pet.ownerPhone}
) </div></div>))}</div>) : null}</div>) : (<div className={"mb-6 p-4 rounded-lg bg-gray-50/50"}><div className={"flex items-center justify-between"}><div className={"flex items-center gap-3"}><div className={"w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center"}><PawPrint className={"w-6 h-6 text-primary"} /></div>
<div ><div className={"font-semibold"}>{selectedPet.value?.name}</div>
<div className={"text-sm text-muted-foreground"}>{selectedPet.value?.species}
 - 
{selectedPet.value?.breed}
 · 
{selectedPet.value?.gender === 'male' ? '公' : '母'}
 · 
{selectedPet.value?.age}
岁 </div></div></div>
<Button variant={"outline"} size={"sm"} onClick={(e) => { selectedPet.value = null; form.value.petId = 0 }}> 更换 </Button></div></div>)}
null
<div className={"space-y-4"}><div className={"grid grid-cols-2 gap-4"}><div className={"grid gap-2"}><Label htmlFor={"ownerName"}>主人姓名</Label>
<Input id={"ownerName"} value={form.value?.ownerName ?? ''} onChange={(e) => { form.value.ownerName = e.target?.value ?? e }} placeholder={"请输入主人姓名"} /></div>
<div className={"grid gap-2"}><Label htmlFor={"ownerPhone"}>联系电话</Label>
<Input id={"ownerPhone"} value={form.value?.ownerPhone ?? ''} onChange={(e) => { form.value.ownerPhone = e.target?.value ?? e }} placeholder={"请输入联系电话"} /></div></div>
<div className={"grid gap-2"}><Label htmlFor={"diagnosis"}>诊断结果</Label>
<textarea className={"flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"} id={"diagnosis"} value={form.value?.diagnosis ?? ''} onChange={(e) => { form.value.diagnosis = e.target.value }} placeholder={"请输入诊断结果"} rows={"3"} /></div>
<div className={"grid gap-2"}><Label htmlFor={"treatmentPlan"}>治疗方案</Label>
<textarea className={"flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"} id={"treatmentPlan"} value={form.value?.treatmentPlan ?? ''} onChange={(e) => { form.value.treatmentPlan = e.target.value }} placeholder={"请输入治疗方案"} rows={"3"} /></div>
<div className={"grid grid-cols-2 gap-4"}><div className={"grid gap-2"}><Label >主治医生</Label>
<Select value={form.value?.attendingDoctorId} onValueChange={(v) => { form.value.attendingDoctorId = v }}><SelectTrigger ><SelectValue placeholder={"请选择主治医生"} /></SelectTrigger>
<SelectContent >{(doctors.value)?.map((doctor) => (<SelectItem key={doctor.id} value={doctor.id}>{doctor.name}</SelectItem>))}</SelectContent></Select></div>
<div className={"grid gap-2"}><Label >笼位号</Label>
<Select value={form.value?.cageNumber} onValueChange={(v) => { form.value.cageNumber = v }}><SelectTrigger ><SelectValue placeholder={"请选择笼位号"} /></SelectTrigger>
<SelectContent >{(cageOptions.value)?.map((cage) => (<SelectItem key={cage} value={cage}>{cage}</SelectItem>))}</SelectContent></Select></div></div>
<div className={"grid grid-cols-2 gap-4"}><div className={"grid gap-2"}><Label htmlFor={"estimatedDays"}>预计住院天数</Label>
<Input id={"estimatedDays"} value={form.value?.estimatedDays ?? ''} onChange={(e) => { form.value.estimatedDays = e.target?.value ?? e }} type={"number"} min={"1"} placeholder={"请输入预计住院天数"} /></div></div>
<div className={"grid gap-2"}><Label htmlFor={"notes"}>备注</Label>
<textarea className={"flex min-h-[60px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"} id={"notes"} value={form.value?.notes ?? ''} onChange={(e) => { form.value.notes = e.target.value }} placeholder={"请输入备注信息"} rows={"2"} /></div></div>
<div className={"flex gap-3 mt-6 pt-4 border-t"}><Button variant={"outline"} onClick={goBack}>取消</Button>
<Button loading={submitting.value} onClick={handleSubmit}><Save className={"w-4 h-4 mr-1"} />
 保存 </Button></div></div></div>
<div className={"space-y-6"}><div className={"p-6 rounded-lg border bg-card"}><h3 className={"text-base font-semibold mb-4"}>住院须知</h3>
<ul className={"space-y-2 text-sm text-muted-foreground"}><li className={"flex items-start gap-2"}><span className={"text-primary"}>•</span>
 请确保填写完整的宠物和主人信息 </li>
<li className={"flex items-start gap-2"}><span className={"text-primary"}>•</span>
 诊断结果和治疗方案为必填项 </li>
<li className={"flex items-start gap-2"}><span className={"text-primary"}>•</span>
 选择笼位时请确认该笼位未被占用 </li>
<li className={"flex items-start gap-2"}><span className={"text-primary"}>•</span>
 住院期间请定期记录宠物状态 </li></ul></div>
<div className={"p-6 rounded-lg border bg-card"}><h3 className={"text-base font-semibold mb-4"}>笼位说明</h3>
<div className={"space-y-2 text-sm"}><div className={"flex items-center gap-2"}><Badge variant={"outline"}>A区</Badge>
<span className={"text-muted-foreground"}>大型犬笼位</span></div>
<div className={"flex items-center gap-2"}><Badge variant={"outline"}>B区</Badge>
<span className={"text-muted-foreground"}>小型犬/猫笼位</span></div></div></div></div></div></div>
    ) }
  })
  return __vm.__jsx()
}

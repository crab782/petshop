// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/examination/edit.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, onMounted, computed } from '@/migration/compat'
import { useRouter, useRoute } from '@/migration/compat/router'
import { toast } from 'sonner'
import { ArrowLeft, Save, Search, User, PawPrint, Plus, Trash2 } from '@/migration/compat/icons'
import { searchPets, type Pet } from '@/api/pet'
import { getExamination, createExamination, updateExamination, type ExaminationRequest, type ExamItem } from '@/api/examination'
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
const selectedPet = ref<Pet | null>(null)
const petSearchKeyword = ref('')
const showPetSearch = ref(false)

const form = ref<ExaminationRequest>({
  petId: 0,
  ownerName: '',
  ownerPhone: '',
  chiefComplaint: '',
  presentIllness: '',
  diagnosis: '',
  treatmentAdvice: '',
  doctorId: 0,
  examItems: []
})

const examItemOptions = [
  { value: 'blood_routine', label: '血常规' },
  { value: 'blood_biochemistry', label: '血液生化' },
  { value: 'urine', label: '尿常规' },
  { value: 'feces', label: '粪便检查' },
  { value: 'xray', label: 'X光检查' },
  { value: 'ultrasound', label: 'B超检查' },
  { value: 'ecg', label: '心电图' },
  { value: 'skin_scraping', label: '皮肤刮片' },
  { value: 'ear_swab', label: '耳道分泌物检查' },
  { value: 'other', label: '其他' }
]

const addExamItem = () => {
  form.value.examItems.push({
    itemName: '',
    result: '',
    reference: '',
    notes: ''
  })
}

const removeExamItem = (index: number) => {
  form.value.examItems.splice(index, 1)
}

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

const loadExamination = async () => {
  const id = route.params.id as string
  if (!id) return

  loading.value = true
  try {
    const exam = await getExamination(parseInt(id))
    form.value = {
      petId: exam.petId,
      ownerName: exam.ownerName,
      ownerPhone: exam.ownerPhone,
      chiefComplaint: exam.chiefComplaint || '',
      presentIllness: exam.presentIllness || '',
      diagnosis: exam.diagnosis || '',
      treatmentAdvice: exam.treatmentAdvice || '',
      doctorId: exam.doctorId,
      examItems: exam.examItems || []
    }
    selectedPet.value = {
      id: exam.petId,
      name: exam.petName,
      species: exam.petType,
      breed: '',
      gender: 'male',
      age: 0,
      ownerName: exam.ownerName,
      ownerPhone: exam.ownerPhone
    } as Pet
  } catch (error) {
    toast.error('加载检查记录失败')
    console.error('加载检查记录失败:', error)
  } finally {
    loading.value = false
  }
}

const handleSubmit = async () => {
  if (!form.value.petId) {
    toast.error('请选择宠物')
    return
  }
  if (!form.value.doctorId) {
    toast.error('请选择检查医生')
    return
  }

  submitting.value = true
  try {
    if (isEdit.value) {
      await updateExamination(parseInt(route.params.id as string), form.value)
      toast.success('检查记录更新成功')
    } else {
      await createExamination(form.value)
      toast.success('检查记录创建成功')
    }
    router.push('/merchant/examination')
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
    loadExamination()
  }
})

    return { __jsx: () => (
<div className={"vs-16tsgx examination-edit p-6"}><div className={"page-header mb-6"}><div className={"flex items-center gap-4"}><Button variant={"ghost"} size={"sm"} onClick={goBack}><ArrowLeft className={"w-4 h-4 mr-1"} />
 返回 </Button>
<h2 className={"text-xl font-semibold"}>{isEdit.value ? '编辑检查' : '新建检查'}</h2></div></div>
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
) </div></div>))}</div>) : null}</div>) : ((selectedPet.value ? (<div className={"mb-6 p-4 rounded-lg bg-gray-50/50"}><div className={"flex items-center gap-3"}><div className={"w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center"}><PawPrint className={"w-6 h-6 text-primary"} /></div>
<div ><div className={"font-semibold"}>{selectedPet.value?.name}</div>
<div className={"text-sm text-muted-foreground"}>{selectedPet.value?.species}</div></div></div></div>) : null))}
{selectedPet.value ? (<div className={"mb-6 p-4 rounded-lg bg-gray-50/50"}><div className={"flex items-center gap-3"}><div className={"w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center"}><PawPrint className={"w-6 h-6 text-primary"} /></div>
<div ><div className={"font-semibold"}>{selectedPet.value?.name}</div>
<div className={"text-sm text-muted-foreground"}>{selectedPet.value?.species}</div></div></div></div>) : null}
<div className={"grid grid-cols-2 gap-4"}><div className={"grid gap-2"}><Label htmlFor={"ownerName"}>主人姓名</Label>
<Input id={"ownerName"} value={form.value?.ownerName ?? ''} onChange={(e) => { form.value.ownerName = e.target?.value ?? e }} placeholder={"请输入主人姓名"} /></div>
<div className={"grid gap-2"}><Label htmlFor={"ownerPhone"}>联系电话</Label>
<Input id={"ownerPhone"} value={form.value?.ownerPhone ?? ''} onChange={(e) => { form.value.ownerPhone = e.target?.value ?? e }} placeholder={"请输入联系电话"} /></div></div></div>
<div className={"p-6 rounded-lg border bg-card"}><h3 className={"text-base font-semibold mb-4"}>问诊信息</h3>
<div className={"space-y-4"}><div className={"grid gap-2"}><Label htmlFor={"chiefComplaint"}>主诉</Label>
<textarea className={"flex min-h-[60px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"} id={"chiefComplaint"} value={form.value?.chiefComplaint ?? ''} onChange={(e) => { form.value.chiefComplaint = e.target.value }} placeholder={"请输入主诉内容"} rows={"2"} /></div>
<div className={"grid gap-2"}><Label htmlFor={"presentIllness"}>现病史</Label>
<textarea className={"flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"} id={"presentIllness"} value={form.value?.presentIllness ?? ''} onChange={(e) => { form.value.presentIllness = e.target.value }} placeholder={"请输入现病史"} rows={"3"} /></div>
<div className={"grid gap-2"}><Label >检查医生</Label>
<Select value={form.value?.doctorId} onValueChange={(v) => { form.value.doctorId = v }}><SelectTrigger ><SelectValue placeholder={"请选择检查医生"} /></SelectTrigger>
<SelectContent >{(doctors.value)?.map((doctor) => (<SelectItem key={doctor.id} value={doctor.id}>{doctor.name}</SelectItem>))}</SelectContent></Select></div></div></div>
<div className={"p-6 rounded-lg border bg-card"}><div className={"flex items-center justify-between mb-4"}><h3 className={"text-base font-semibold"}>检查项目</h3>
<Button variant={"outline"} size={"sm"} onClick={addExamItem}><Plus className={"w-4 h-4 mr-1"} />
 添加项目 </Button></div>
{form.value?.examItems.length === 0 ? (<div className={"text-center py-8 text-muted-foreground"}> 暂无检查项目，请点击「添加项目」添加 </div>) : (<div className={"space-y-4"}>{(form.value?.examItems)?.map((item, index) => (<div className={"p-4 rounded-lg border bg-gray-50/50"} key={index}><div className={"flex items-center justify-between mb-3"}><span className={"text-sm font-medium"}>项目 
{index + 1}</span>
<Button variant={"ghost"} size={"sm"} onClick={(e) => { removeExamItem(index) }}><Trash2 className={"w-4 h-4 text-destructive"} /></Button></div>
<div className={"grid gap-3"}><div className={"grid gap-2"}><Label >检查项目</Label>
<Select value={item.itemName} onValueChange={(v) => { item.itemName = v }}><SelectTrigger ><SelectValue placeholder={"请选择检查项目"} /></SelectTrigger>
<SelectContent >{(examItemOptions)?.map((option) => (<SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"grid gap-2"}><Label >检查结果</Label>
<Input value={item.result ?? ''} onChange={(e) => { item.result = e.target?.value ?? e }} placeholder={"请输入检查结果"} /></div>
<div className={"grid gap-2"}><Label >参考范围</Label>
<Input value={item.reference ?? ''} onChange={(e) => { item.reference = e.target?.value ?? e }} placeholder={"请输入参考范围"} /></div>
<div className={"grid gap-2"}><Label >备注</Label>
<Input value={item.notes ?? ''} onChange={(e) => { item.notes = e.target?.value ?? e }} placeholder={"请输入备注"} /></div></div></div>))}</div>)}
null</div>
<div className={"p-6 rounded-lg border bg-card"}><h3 className={"text-base font-semibold mb-4"}>诊断与建议</h3>
<div className={"space-y-4"}><div className={"grid gap-2"}><Label htmlFor={"diagnosis"}>诊断结果</Label>
<textarea className={"flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"} id={"diagnosis"} value={form.value?.diagnosis ?? ''} onChange={(e) => { form.value.diagnosis = e.target.value }} placeholder={"请输入诊断结果"} rows={"3"} /></div>
<div className={"grid gap-2"}><Label htmlFor={"treatmentAdvice"}>治疗建议</Label>
<textarea className={"flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"} id={"treatmentAdvice"} value={form.value?.treatmentAdvice ?? ''} onChange={(e) => { form.value.treatmentAdvice = e.target.value }} placeholder={"请输入治疗建议"} rows={"3"} /></div></div></div>
<div className={"flex gap-3"}><Button variant={"outline"} onClick={goBack}>取消</Button>
<Button loading={submitting.value} onClick={handleSubmit}><Save className={"w-4 h-4 mr-1"} />
 保存 </Button></div></div>
<div className={"space-y-6"}><div className={"p-6 rounded-lg border bg-card"}><h3 className={"text-base font-semibold mb-4"}>检查须知</h3>
<ul className={"space-y-2 text-sm text-muted-foreground"}><li className={"flex items-start gap-2"}><span className={"text-primary"}>•</span>
 请填写完整的主诉和现病史信息 </li>
<li className={"flex items-start gap-2"}><span className={"text-primary"}>•</span>
 检查项目可根据实际情况添加多个 </li>
<li className={"flex items-start gap-2"}><span className={"text-primary"}>•</span>
 诊断结果和治疗建议为必填项 </li></ul></div></div></div></div>
    ) }
  })
  return __vm.__jsx()
}

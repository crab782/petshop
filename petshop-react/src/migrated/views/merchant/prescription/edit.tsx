// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/prescription/edit.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, onMounted, computed } from '@/migration/compat'
import { useRouter, useRoute } from '@/migration/compat/router'
import { toast } from 'sonner'
import { ArrowLeft, Save, Search, User, PawPrint, Plus, Trash2 } from '@/migration/compat/icons'
import { searchPets, type Pet } from '@/api/pet'
import { getPrescription, createPrescription, updatePrescription, type PrescriptionRequest, type PrescriptionItem } from '@/api/prescription'
import { getDoctors } from '@/api/staff'
import { searchMedicines } from '@/api/medicine'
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
const medicines = ref<{ id: number; name: string; unit: string; price: number }[]>([])
const selectedPet = ref<Pet | null>(null)
const petSearchKeyword = ref('')
const showPetSearch = ref(false)
const medicineSearchKeyword = ref('')
const showMedicineSearch = ref(false)

const form = ref<PrescriptionRequest>({
  petId: 0,
  ownerName: '',
  ownerPhone: '',
  diagnosis: '',
  doctorId: 0,
  notes: '',
  items: []
})

const totalAmount = computed(() => {
  return form.value.items.reduce((sum, item) => sum + (item.price * item.quantity), 0)
})

const addMedicine = () => {
  form.value.items.push({
    medicineId: 0,
    medicineName: '',
    specification: '',
    quantity: 1,
    unit: '',
    price: 0,
    dosage: '',
    frequency: '',
    duration: '',
    notes: ''
  })
}

const removeMedicine = (index: number) => {
  form.value.items.splice(index, 1)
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

const searchMedicinesList = async () => {
  if (!medicineSearchKeyword.value) {
    medicines.value = []
    return
  }
  
  try {
    medicines.value = await searchMedicines(medicineSearchKeyword.value)
  } catch (error) {
    console.error('搜索药品失败:', error)
  }
}

const selectMedicine = (medicine: { id: number; name: string; unit: string; price: number }, index: number) => {
  form.value.items[index].medicineId = medicine.id
  form.value.items[index].medicineName = medicine.name
  form.value.items[index].unit = medicine.unit
  form.value.items[index].price = medicine.price
  showMedicineSearch.value = false
}

const loadDoctors = async () => {
  try {
    doctors.value = await getDoctors()
  } catch (error) {
    console.error('加载医生列表失败:', error)
  }
}

const loadPrescription = async () => {
  const id = route.params.id as string
  if (!id) return

  loading.value = true
  try {
    const presc = await getPrescription(parseInt(id))
    form.value = {
      petId: presc.petId,
      ownerName: presc.ownerName,
      ownerPhone: presc.ownerPhone,
      diagnosis: presc.diagnosis,
      doctorId: presc.doctorId,
      notes: presc.notes || '',
      items: presc.items || []
    }
    selectedPet.value = {
      id: presc.petId,
      name: presc.petName,
      species: presc.petType,
      breed: '',
      gender: 'male',
      age: 0,
      ownerName: presc.ownerName,
      ownerPhone: presc.ownerPhone
    } as Pet
  } catch (error) {
    toast.error('加载处方详情失败')
    console.error('加载处方详情失败:', error)
  } finally {
    loading.value = false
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
  if (!form.value.doctorId) {
    toast.error('请选择开方医生')
    return
  }
  if (form.value.items.length === 0) {
    toast.error('请添加至少一种药品')
    return
  }

  submitting.value = true
  try {
    if (isEdit.value) {
      await updatePrescription(parseInt(route.params.id as string), form.value)
      toast.success('处方更新成功')
    } else {
      await createPrescription(form.value)
      toast.success('处方开具成功')
    }
    router.push('/merchant/prescription')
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
    loadPrescription()
  }
})

    return { __jsx: () => (
<div className={"vs-9fbku0 prescription-edit p-6"}><div className={"page-header mb-6"}><div className={"flex items-center gap-4"}><Button variant={"ghost"} size={"sm"} onClick={goBack}><ArrowLeft className={"w-4 h-4 mr-1"} />
 返回 </Button>
<h2 className={"text-xl font-semibold"}>{isEdit.value ? '编辑处方' : '开具处方'}</h2></div></div>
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
<div className={"p-6 rounded-lg border bg-card"}><h3 className={"text-base font-semibold mb-4"}>诊断信息</h3>
<div className={"space-y-4"}><div className={"grid gap-2"}><Label htmlFor={"diagnosis"}>诊断结果</Label>
<textarea className={"flex min-h-[60px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"} id={"diagnosis"} value={form.value?.diagnosis ?? ''} onChange={(e) => { form.value.diagnosis = e.target.value }} placeholder={"请输入诊断结果"} rows={"2"} /></div>
<div className={"grid gap-2"}><Label >开方医生</Label>
<Select value={form.value?.doctorId} onValueChange={(v) => { form.value.doctorId = v }}><SelectTrigger ><SelectValue placeholder={"请选择开方医生"} /></SelectTrigger>
<SelectContent >{(doctors.value)?.map((doctor) => (<SelectItem key={doctor.id} value={doctor.id}>{doctor.name}</SelectItem>))}</SelectContent></Select></div></div></div>
<div className={"p-6 rounded-lg border bg-card"}><div className={"flex items-center justify-between mb-4"}><h3 className={"text-base font-semibold"}>药品清单</h3>
<Button variant={"outline"} size={"sm"} onClick={addMedicine}><Plus className={"w-4 h-4 mr-1"} />
 添加药品 </Button></div>
{form.value?.items.length === 0 ? (<div className={"text-center py-8 text-muted-foreground"}> 暂无药品，请点击「添加药品」添加 </div>) : (<div className={"space-y-4"}>{(form.value?.items)?.map((item, index) => (<div className={"p-4 rounded-lg border bg-gray-50/50"} key={index}><div className={"flex items-center justify-between mb-3"}><span className={"text-sm font-medium"}>药品 
{index + 1}</span>
<Button variant={"ghost"} size={"sm"} onClick={(e) => { removeMedicine(index) }}><Trash2 className={"w-4 h-4 text-destructive"} /></Button></div>
<div className={"grid gap-3"}><div className={"grid gap-2"}><Label >药品名称</Label>
<div className={"relative"}><Input value={item.medicineName ?? ''} onChange={(e) => { item.medicineName = e.target?.value ?? e }} placeholder={"输入药品名称搜索"} onFocus={(e) => { showMedicineSearch.value = true }} onInput={(e) => { medicineSearchKeyword.value = item.medicineName; searchMedicinesList() }} />
{showMedicineSearch.value && medicines.value?.length > 0 ? (<div className={"absolute z-10 w-full mt-1 border rounded-lg bg-white shadow-lg"}>{(medicines.value)?.map((med) => (<div className={"p-2 hover:bg-gray-50 cursor-pointer border-b last:border-b-0"} key={med.id} onClick={(e) => { selectMedicine(med, index) }}><div className={"font-medium"}>{med.name}</div>
<div className={"text-xs text-muted-foreground"}>{med.unit}
 · ¥
{med.price}</div></div>))}</div>) : null}</div></div>
<div className={"grid grid-cols-3 gap-3"}><div className={"grid gap-2"}><Label >规格</Label>
<Input value={item.specification ?? ''} onChange={(e) => { item.specification = e.target?.value ?? e }} placeholder={"规格"} /></div>
<div className={"grid gap-2"}><Label >数量</Label>
<Input value={item.quantity ?? ''} onChange={(e) => { item.quantity = e.target?.value ?? e }} type={"number"} min={"1"} placeholder={"数量"} /></div>
<div className={"grid gap-2"}><Label >单位</Label>
<Input value={item.unit ?? ''} onChange={(e) => { item.unit = e.target?.value ?? e }} placeholder={"单位"} /></div></div>
<div className={"grid grid-cols-3 gap-3"}><div className={"grid gap-2"}><Label >用法</Label>
<Input value={item.dosage ?? ''} onChange={(e) => { item.dosage = e.target?.value ?? e }} placeholder={"如: 每次1片"} /></div>
<div className={"grid gap-2"}><Label >频次</Label>
<Input value={item.frequency ?? ''} onChange={(e) => { item.frequency = e.target?.value ?? e }} placeholder={"如: 每日3次"} /></div>
<div className={"grid gap-2"}><Label >天数</Label>
<Input value={item.duration ?? ''} onChange={(e) => { item.duration = e.target?.value ?? e }} placeholder={"如: 7天"} /></div></div>
<div className={"grid gap-2"}><Label >备注</Label>
<Input value={item.notes ?? ''} onChange={(e) => { item.notes = e.target?.value ?? e }} placeholder={"备注信息"} /></div></div></div>))}</div>)}
null</div>
<div className={"p-6 rounded-lg border bg-card"}><h3 className={"text-base font-semibold mb-4"}>备注</h3>
<textarea className={"flex min-h-[60px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"} value={form.value?.notes ?? ''} onChange={(e) => { form.value.notes = e.target.value }} placeholder={"请输入备注信息"} rows={"2"} /></div>
<div className={"flex gap-3"}><Button variant={"outline"} onClick={goBack}>取消</Button>
<Button loading={submitting.value} onClick={handleSubmit}><Save className={"w-4 h-4 mr-1"} />
 保存 </Button></div></div>
<div className={"space-y-6"}><div className={"p-6 rounded-lg border bg-card"}><h3 className={"text-base font-semibold mb-4"}>费用统计</h3>
<div className={"space-y-3 text-sm"}><div className={"flex justify-between"}><span className={"text-muted-foreground"}>药品数量</span>
<span className={"font-medium"}>{form.value?.items.length}
种</span></div>
<div className={"flex justify-between"}><span className={"text-muted-foreground"}>合计金额</span>
<span className={"font-semibold text-lg text-primary"}>¥
{totalAmount.value?.toFixed(2)}</span></div></div></div>
<div className={"p-6 rounded-lg border bg-card"}><h3 className={"text-base font-semibold mb-4"}>处方须知</h3>
<ul className={"space-y-2 text-sm text-muted-foreground"}><li className={"flex items-start gap-2"}><span className={"text-primary"}>•</span>
 请确保诊断结果准确 </li>
<li className={"flex items-start gap-2"}><span className={"text-primary"}>•</span>
 药品用法用量需填写清楚 </li>
<li className={"flex items-start gap-2"}><span className={"text-primary"}>•</span>
 处方开具后需等待取药 </li></ul></div></div></div></div>
    ) }
  })
  return __vm.__jsx()
}

// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/his/medical-record/edit.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, reactive, computed, onMounted } from '@/migration/compat'
import { useRoute, useRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
import { ArrowLeft } from '@/migration/compat/icons'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select } from '@/components/ui/select'
import { SelectTrigger } from '@/components/ui/select'
import { SelectValue } from '@/components/ui/select'
import { SelectContent } from '@/components/ui/select'
import { SelectItem } from '@/components/ui/select'
import { getMerchantMedicalRecordById, createMerchantMedicalRecord, updateMerchantMedicalRecord } from '@/api/merchant-medical'
import { useAsync } from '@/migration/compat/composables'

export const Edit = EditPage
export default function EditPage() {
  const __vm = useCompatSetup(() => {
const route = useRoute()
const router = useRouter()
const isEdit = computed(() => !!route.params.id)
const recordId = computed(() => Number(route.params.id))

const formData = reactive({
  petId: undefined as number | undefined,
  petName: '',
  petType: '',
  petBreed: '',
  petAge: undefined as number | undefined,
  petGender: '',
  petWeight: undefined as number | undefined,
  ownerName: '',
  ownerPhone: '',
  chiefComplaint: '',
  presentIllnessHistory: '',
  pastMedicalHistory: '',
  temperature: undefined as number | undefined,
  heartRate: undefined as number | undefined,
  respiratoryRate: undefined as number | undefined,
  physicalExamination: '',
  initialDiagnosis: '',
  finalDiagnosis: '',
  treatmentPlan: '',
  advice: '',
  status: 'initial'
})

const formErrors = reactive<Record<string, string>>({})

const petTypeOptions = [
  { label: '猫', value: 'cat' },
  { label: '狗', value: 'dog' },
  { label: '兔', value: 'rabbit' },
  { label: '鸟', value: 'bird' },
  { label: '其他', value: 'other' }
]

const genderOptions = [
  { label: '公', value: 'male' },
  { label: '母', value: 'female' }
]

const statusOptions = [
  { label: '初诊', value: 'initial' },
  { label: '治疗中', value: 'treatment' },
  { label: '已完成', value: 'completed' },
  { label: '已归档', value: 'archived' }
]

const {
  data: recordData,
  loading: detailLoading,
  execute: fetchDetail
} = useAsync<any>(() => getMerchantMedicalRecordById(recordId.value))

const fillFormData = () => {
  if (!recordData.value) return

  Object.assign(formData, {
    petId: recordData.value.petId,
    petName: recordData.value.petName,
    petType: recordData.value.petType,
    petBreed: recordData.value.petBreed,
    petAge: recordData.value.petAge,
    petGender: recordData.value.petGender,
    petWeight: recordData.value.weight,
    ownerName: recordData.value.ownerName,
    ownerPhone: recordData.value.ownerPhone,
    chiefComplaint: recordData.value.chiefComplaint,
    presentIllnessHistory: recordData.value.presentIllnessHistory,
    pastMedicalHistory: recordData.value.pastMedicalHistory,
    temperature: recordData.value.temperature,
    heartRate: recordData.value.heartRate,
    respiratoryRate: recordData.value.respiratoryRate,
    physicalExamination: recordData.value.physicalExamination,
    initialDiagnosis: recordData.value.initialDiagnosis,
    finalDiagnosis: recordData.value.finalDiagnosis,
    treatmentPlan: recordData.value.treatmentPlan,
    advice: recordData.value.advice,
    status: recordData.value.status
  })
}

const validateForm = (): boolean => {
  formErrors.petName = ''
  formErrors.petType = ''
  formErrors.ownerName = ''
  formErrors.chiefComplaint = ''
  formErrors.initialDiagnosis = ''

  let isValid = true

  if (!formData.petName) {
    formErrors.petName = '请输入宠物名称'
    isValid = false
  } else if (formData.petName.length > 50) {
    formErrors.petName = '长度不能超过 50 个字符'
    isValid = false
  }

  if (!formData.petType) {
    formErrors.petType = '请选择宠物类型'
    isValid = false
  }

  if (!formData.ownerName) {
    formErrors.ownerName = '请输入主人姓名'
    isValid = false
  } else if (formData.ownerName.length > 50) {
    formErrors.ownerName = '长度不能超过 50 个字符'
    isValid = false
  }

  if (!formData.chiefComplaint) {
    formErrors.chiefComplaint = '请输入主诉'
    isValid = false
  }

  if (!formData.initialDiagnosis) {
    formErrors.initialDiagnosis = '请输入初步诊断'
    isValid = false
  }

  return isValid
}

const handleSubmit = async () => {
  if (!validateForm()) return

  try {
    const submitData = {
      petId: formData.petId || 1,
      chiefComplaint: formData.chiefComplaint,
      presentIllnessHistory: formData.presentIllnessHistory || undefined,
      pastMedicalHistory: formData.pastMedicalHistory || undefined,
      temperature: formData.temperature || undefined,
      heartRate: formData.heartRate || undefined,
      respiratoryRate: formData.respiratoryRate || undefined,
      weight: formData.petWeight || undefined
    }

    if (isEdit.value) {
      await updateMerchantMedicalRecord(recordId.value, {
        chiefComplaint: formData.chiefComplaint,
        presentIllnessHistory: formData.presentIllnessHistory,
        pastMedicalHistory: formData.pastMedicalHistory,
        physicalExamination: formData.physicalExamination,
        initialDiagnosis: formData.initialDiagnosis,
        finalDiagnosis: formData.finalDiagnosis,
        treatmentPlan: formData.treatmentPlan,
        advice: formData.advice,
        status: formData.status,
        temperature: formData.temperature,
        heartRate: formData.heartRate,
        respiratoryRate: formData.respiratoryRate,
        weight: formData.petWeight
      })
      toast.success('更新成功')
    } else {
      await createMerchantMedicalRecord(submitData)
      toast.success('创建成功')
    }

    router.push('/merchant/his/medical-record')
  } catch (error) {
    toast.error(isEdit.value ? '更新失败' : '创建失败')
  }
}

const handleCancel = () => {
  router.back()
}

onMounted(async () => {
  if (isEdit.value && recordId.value) {
    await fetchDetail()
    fillFormData()
  }
})

    return { __jsx: () => (
<div className={"vs-5v8e54 p-6"}><div className={"flex justify-between items-center mb-6"}><h2 className={"text-2xl font-bold text-gray-800"}>{isEdit.value ? '编辑病历' : '新建病历'}</h2>
<Button variant={"outline"} onClick={(e) => { router.back() }}><ArrowLeft className={"h-4 w-4 mr-2"} />
 返回 </Button></div>
{detailLoading.value ? (<Card ><CardContent className={"p-12 text-center text-gray-500"}> 加载中... </CardContent></Card>) : (<Card ><CardContent className={"p-6"}><div className={"space-y-6"}><div className={"border-b pb-3"}><h3 className={"text-lg font-semibold text-gray-800"}>基本信息</h3></div>
<div className={"grid grid-cols-1 md:grid-cols-2 gap-4"}><div className={"space-y-2"}><Label >宠物名称 
<span className={"text-red-500"}>*</span></Label>
<Input value={formData.petName ?? ''} onChange={(e) => { formData.petName = e.target?.value ?? e }} placeholder={"请输入宠物名称"} className={cn("", formErrors.petName ? 'border-red-500' : '')} />
{formErrors.petName ? (<p className={"text-red-500 text-sm"}>{formErrors.petName}</p>) : null}</div>
<div className={"space-y-2"}><Label >宠物类型 
<span className={"text-red-500"}>*</span></Label>
<Select value={formData.petType} onValueChange={(v) => { formData.petType = v }} className={cn("", formErrors.petType ? 'border-red-500' : '')}><SelectTrigger ><SelectValue placeholder={"请选择宠物类型"} /></SelectTrigger>
<SelectContent >{(petTypeOptions)?.map((option) => (<SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>))}</SelectContent></Select>
{formErrors.petType ? (<p className={"text-red-500 text-sm"}>{formErrors.petType}</p>) : null}</div></div>
<div className={"grid grid-cols-1 md:grid-cols-2 gap-4"}><div className={"space-y-2"}><Label >宠物品种</Label>
<Input value={formData.petBreed ?? ''} onChange={(e) => { formData.petBreed = e.target?.value ?? e }} placeholder={"请输入宠物品种"} /></div>
<div className={"space-y-2"}><Label >宠物年龄 (岁)</Label>
<Input value={formData.petAge ?? ''} onChange={(e) => { formData.petAge = e.target?.value ?? e }} type={"number"} min={"0"} max={"50"} step={"0.1"} placeholder={"请输入年龄"} /></div></div>
<div className={"grid grid-cols-1 md:grid-cols-2 gap-4"}><div className={"space-y-2"}><Label >宠物性别</Label>
<div className={"flex gap-4 pt-2"}>{(genderOptions)?.map((option) => (<label className={"flex items-center gap-2 cursor-pointer"} key={option.value}><input className={"h-4 w-4"} type={"radio"} value={option.value} value={formData.petGender ?? ''} onChange={(e) => { formData.petGender = e.target.value }} />
<span >{option.label}</span></label>))}</div></div>
<div className={"space-y-2"}><Label >宠物体重 (kg)</Label>
<Input value={formData.petWeight ?? ''} onChange={(e) => { formData.petWeight = e.target?.value ?? e }} type={"number"} min={"0"} max={"500"} step={"0.01"} placeholder={"请输入体重"} /></div></div>
<div className={"grid grid-cols-1 md:grid-cols-2 gap-4"}><div className={"space-y-2"}><Label >主人姓名 
<span className={"text-red-500"}>*</span></Label>
<Input value={formData.ownerName ?? ''} onChange={(e) => { formData.ownerName = e.target?.value ?? e }} placeholder={"请输入主人姓名"} className={cn("", formErrors.ownerName ? 'border-red-500' : '')} />
{formErrors.ownerName ? (<p className={"text-red-500 text-sm"}>{formErrors.ownerName}</p>) : null}</div>
<div className={"space-y-2"}><Label >联系电话</Label>
<Input value={formData.ownerPhone ?? ''} onChange={(e) => { formData.ownerPhone = e.target?.value ?? e }} placeholder={"请输入联系电话"} /></div></div>
<div className={"border-b pb-3 mt-6"}><h3 className={"text-lg font-semibold text-gray-800"}>病情信息</h3></div>
<div className={"space-y-2"}><Label >主诉 
<span className={"text-red-500"}>*</span></Label>
<textarea value={formData.chiefComplaint ?? ''} onChange={(e) => { formData.chiefComplaint = e.target.value }} rows={"3"} placeholder={"请输入主诉内容"} className={cn("flex h-20 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 resize-none", formErrors.chiefComplaint ? 'border-red-500' : '')} />
{formErrors.chiefComplaint ? (<p className={"text-red-500 text-sm"}>{formErrors.chiefComplaint}</p>) : null}</div>
<div className={"space-y-2"}><Label >现病史</Label>
<textarea className={"flex h-20 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 resize-none"} value={formData.presentIllnessHistory ?? ''} onChange={(e) => { formData.presentIllnessHistory = e.target.value }} rows={"3"} placeholder={"请输入现病史"} /></div>
<div className={"space-y-2"}><Label >既往病史</Label>
<textarea className={"flex h-20 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 resize-none"} value={formData.pastMedicalHistory ?? ''} onChange={(e) => { formData.pastMedicalHistory = e.target.value }} rows={"3"} placeholder={"请输入既往病史"} /></div>
<div className={"border-b pb-3 mt-6"}><h3 className={"text-lg font-semibold text-gray-800"}>体格检查</h3></div>
<div className={"grid grid-cols-1 md:grid-cols-3 gap-4"}><div className={"space-y-2"}><Label >体温 (℃)</Label>
<Input value={formData.temperature ?? ''} onChange={(e) => { formData.temperature = e.target?.value ?? e }} type={"number"} min={"30"} max={"45"} step={"0.1"} placeholder={"请输入体温"} /></div>
<div className={"space-y-2"}><Label >心率 (次/分)</Label>
<Input value={formData.heartRate ?? ''} onChange={(e) => { formData.heartRate = e.target?.value ?? e }} type={"number"} min={"0"} max={"500"} placeholder={"请输入心率"} /></div>
<div className={"space-y-2"}><Label >呼吸 (次/分)</Label>
<Input value={formData.respiratoryRate ?? ''} onChange={(e) => { formData.respiratoryRate = e.target?.value ?? e }} type={"number"} min={"0"} max={"200"} placeholder={"请输入呼吸频率"} /></div></div>
<div className={"space-y-2"}><Label >检查描述</Label>
<textarea className={"flex h-20 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 resize-none"} value={formData.physicalExamination ?? ''} onChange={(e) => { formData.physicalExamination = e.target.value }} rows={"3"} placeholder={"请输入体格检查描述"} /></div>
<div className={"border-b pb-3 mt-6"}><h3 className={"text-lg font-semibold text-gray-800"}>诊断信息</h3></div>
<div className={"space-y-2"}><Label >初步诊断 
<span className={"text-red-500"}>*</span></Label>
<textarea value={formData.initialDiagnosis ?? ''} onChange={(e) => { formData.initialDiagnosis = e.target.value }} rows={"3"} placeholder={"请输入初步诊断"} className={cn("flex h-20 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 resize-none", formErrors.initialDiagnosis ? 'border-red-500' : '')} />
{formErrors.initialDiagnosis ? (<p className={"text-red-500 text-sm"}>{formErrors.initialDiagnosis}</p>) : null}</div>
<div className={"space-y-2"}><Label >确诊诊断</Label>
<textarea className={"flex h-20 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 resize-none"} value={formData.finalDiagnosis ?? ''} onChange={(e) => { formData.finalDiagnosis = e.target.value }} rows={"3"} placeholder={"请输入确诊诊断（可选）"} /></div>
<div className={"border-b pb-3 mt-6"}><h3 className={"text-lg font-semibold text-gray-800"}>治疗方案</h3></div>
<div className={"space-y-2"}><Label >治疗方案</Label>
<textarea className={"flex h-24 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 resize-none"} value={formData.treatmentPlan ?? ''} onChange={(e) => { formData.treatmentPlan = e.target.value }} rows={"4"} placeholder={"请输入治疗方案"} /></div>
<div className={"space-y-2"}><Label >医嘱建议</Label>
<textarea className={"flex h-20 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 resize-none"} value={formData.advice ?? ''} onChange={(e) => { formData.advice = e.target.value }} rows={"3"} placeholder={"请输入医嘱建议"} /></div>
<div className={"border-b pb-3 mt-6"}><h3 className={"text-lg font-semibold text-gray-800"}>病历状态</h3></div>
<div className={"space-y-2"}><Label >状态</Label>
<div className={"flex flex-wrap gap-4 pt-2"}>{(statusOptions)?.map((option) => (<label className={"flex items-center gap-2 cursor-pointer"} key={option.value}><input className={"h-4 w-4"} type={"radio"} value={option.value} value={formData.status ?? ''} onChange={(e) => { formData.status = e.target.value }} />
<span >{option.label}</span></label>))}</div></div>
<div className={"flex justify-end gap-3 pt-6"}><Button variant={"outline"} onClick={handleCancel}>取消</Button>
<Button onClick={handleSubmit} loading={detailLoading.value}>{isEdit.value ? '保存' : '创建'}</Button></div></div></CardContent></Card>)}
null</div>
    ) }
  })
  return __vm.__jsx()
}

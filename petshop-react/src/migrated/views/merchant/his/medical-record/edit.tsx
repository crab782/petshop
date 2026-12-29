// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/his/medical-record/edit.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, reactive, computed, onMounted } from '@/migration/compat'
import { getRoute, getRouter } from '@/migration/compat/router'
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
import { createAsync } from '@/migration/compat/useAsync'

export const Edit = EditPage
export default function EditPage() {
  const __vm = useCompatSetup(() => {
const route = getRoute()
const router = getRouter()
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
} = createAsync<any>(() => getMerchantMedicalRecordById(recordId.value))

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
<Card ><CardContent className={"p-12 text-center text-gray-500"}> 加载中... </CardContent></Card>
null</div>
    ) }
  })
  return __vm.__jsx()
}

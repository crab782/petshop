// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/staff/edit.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, computed, onMounted } from '@/migration/compat'
import { getRoute, getRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
import { createForm } from '@/migration/compat/hooks'
import { createAsync } from '@/migration/compat/useAsync'
import { getStaffById, addStaff, updateStaff, type Staff, type StaffFormData } from '@/api/merchant'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card } from '@/components/ui/card'
import { CardHeader } from '@/components/ui/card'
import { CardTitle } from '@/components/ui/card'
import { CardContent } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import './edit.migrated.css'

export const Edit = EditPage
export default function EditPage() {
  const __vm = useCompatSetup(() => {
const route = getRoute()
const router = getRouter()

const staffId = computed(() => {
  const id = route.params.id || route.query.id
  return id ? Number(id) : null
})
const isEdit = computed(() => !!staffId.value)

const initialFormData: StaffFormData = {
  name: '',
  phone: '',
  position: '',
  skills: [],
  status: 'active',
  experience: '',
  description: ''
}

const skillOptions = ['dog_grooming', 'cat_grooming', 'medical_care', 'nail_trim', 'ear_clean', 'teeth_clean']
const skillLabels: Record<string, string> = {
  dog_grooming: '狗狗美容',
  cat_grooming: '猫咪美容',
  medical_care: '医疗护理',
  nail_trim: '修剪指甲',
  ear_clean: '清洁耳朵',
  teeth_clean: '清洁牙齿'
}

const formErrors = ref<Record<string, string>>({})

const validate = (data: StaffFormData) => {
  const errors: Record<string, string> = {}
  if (!data.name || !data.name.trim()) errors.name = '请输入员工姓名'
  if (!data.phone || !data.phone.trim()) {
    errors.phone = '请输入手机号'
  } else if (!/^1[3-9]\d{9}$/.test(data.phone)) {
    errors.phone = '请输入正确的手机号格式'
  }
  if (!data.position || !data.position.trim()) errors.position = '请输入职位'
  if (!data.skills || data.skills.length === 0) errors.skills = '请至少选择一个技能'
  formErrors.value = errors
  return Object.keys(errors).length === 0
}

const { formData, reset: resetForm } = createForm<StaffFormData>(initialFormData)

const {
  loading: fetchLoading,
  error: fetchError,
  execute: executeFetch
} = createAsync<Staff | null>(async () => {
  if (!staffId.value) return null
  try {
    return await getStaffById(staffId.value)
  } catch {
    toast.error('获取员工信息失败')
    return null
  }
})

const {
  loading: submitLoading,
  error: submitError,
  execute: executeSubmit
} = createAsync<Staff>(async (data: Partial<Staff>) => {
  if (isEdit.value && staffId.value) {
    return await updateStaff(staffId.value, data)
  }
  return await addStaff(data as StaffFormData)
})

const loading = computed(() => fetchLoading.value || submitLoading.value)

const skillText = ref('')

const addSkill = () => {
  const skill = skillText.value.trim()
  if (skill && !formData.skills.includes(skill)) {
    formData.skills.push(skill)
    skillText.value = ''
    formErrors.value.skills = ''
  }
}

const removeSkill = (index: number) => {
  formData.skills.splice(index, 1)
}

const fetchStaffData = async () => {
  if (!staffId.value) return
  const result = await executeFetch()
  if (result) {
    resetForm({
      name: result.name || '',
      phone: result.phone || '',
      position: result.position || '',
      skills: result.skills || [],
      status: result.status || 'active',
      experience: result.experience || '',
      description: result.description || ''
    })
  } else if (fetchError.value) {
    router.push('/merchant/staff')
  }
}

const handleSubmit = async () => {
  if (!validate(formData)) {
    toast.error('请检查表单填写是否正确')
    return
  }

  const data: Partial<Staff> = {
    name: formData.name,
    phone: formData.phone,
    position: formData.position,
    skills: formData.skills,
    status: formData.status,
    experience: formData.experience,
    description: formData.description
  }

  const result = await executeSubmit(data)
  if (result) {
    toast.success(isEdit.value ? '更新成功' : '添加成功')
    router.push('/merchant/staff')
  } else if (submitError.value) {
    toast.error(isEdit.value ? '更新失败' : '添加失败')
  }
}

const handleBack = () => {
  router.push('/merchant/staff')
}

onMounted(() => {
  if (isEdit.value) {
    fetchStaffData()
  }
})

    return { __jsx: () => (
<div className={"vs-69sv8w staff-edit"}><h1 className={"page-title"}>{isEdit.value ? '编辑员工' : '添加员工'}</h1>
<Card ><CardContent ><div className={"flex justify-center py-8"}><div className={"animate-spin rounded-full h-8 w-8 border-b-2 border-primary"} /></div>
null</CardContent></Card></div>
    ) }
  })
  return __vm.__jsx()
}

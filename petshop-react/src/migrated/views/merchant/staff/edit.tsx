// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/staff/edit.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, computed, onMounted } from '@/migration/compat'
import { useRoute, useRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
import { useAsync, useForm } from '@/migration/compat/composables'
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
const route = useRoute()
const router = useRouter()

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

const { formData, reset: resetForm } = useForm<StaffFormData>(initialFormData)

const {
  loading: fetchLoading,
  error: fetchError,
  execute: executeFetch
} = useAsync<Staff | null>(async () => {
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
} = useAsync<Staff>(async (data: Partial<Staff>) => {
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
<Card ><CardContent >{fetchLoading.value ? (<div className={"flex justify-center py-8"}><div className={"animate-spin rounded-full h-8 w-8 border-b-2 border-primary"} /></div>) : (<form className={"space-y-6 max-w-[600px]"} onSubmit={(e) => { e.preventDefault(); return (handleSubmit)(e) }}><div className={"space-y-2"}><Label htmlFor={"name"}>员工姓名 
<span className={"text-red-500"}>*</span></Label>
<Input id={"name"} value={formData.value?.name ?? ''} onChange={(e) => { formData.value.name = e.target?.value ?? e }} placeholder={"请输入员工姓名"} disabled={loading.value} className={cn("", { 'border-red-500': formErrors.value?.name })} />
{formErrors.value?.name ? (<p className={"text-sm text-red-500"}>{formErrors.value?.name}</p>) : null}</div>
<div className={"space-y-2"}><Label htmlFor={"phone"}>手机号 
<span className={"text-red-500"}>*</span></Label>
<Input id={"phone"} value={formData.value?.phone ?? ''} onChange={(e) => { formData.value.phone = e.target?.value ?? e }} placeholder={"请输入手机号"} disabled={loading.value} className={cn("", { 'border-red-500': formErrors.value?.phone })} />
{formErrors.value?.phone ? (<p className={"text-sm text-red-500"}>{formErrors.value?.phone}</p>) : null}</div>
<div className={"space-y-2"}><Label htmlFor={"position"}>职位 
<span className={"text-red-500"}>*</span></Label>
<Input id={"position"} value={formData.value?.position ?? ''} onChange={(e) => { formData.value.position = e.target?.value ?? e }} placeholder={"请输入职位"} disabled={loading.value} className={cn("", { 'border-red-500': formErrors.value?.position })} />
{formErrors.value?.position ? (<p className={"text-sm text-red-500"}>{formErrors.value?.position}</p>) : null}</div>
<div className={"space-y-2"}><Label >技能 
<span className={"text-red-500"}>*</span></Label>
<div className={"flex flex-wrap gap-2 mb-3"}>{(skillOptions)?.map((skill) => (<button key={skill} type={"button"} onClick={(e) => { formData.value?.skills.includes(skill) ? removeSkill(formData.value?.skills.indexOf(skill)) : formData.value?.skills.push(skill) }} className={cn("px-3 py-1.5 rounded-md text-xs border transition-colors", formData.value?.skills.includes(skill) ? 'bg-primary text-primary-foreground border-primary' : 'border-gray-200 hover:border-gray-300')}>{skillLabels[skill]}</button>))}</div>
<div className={"flex gap-2"}><Input value={skillText.value ?? ''} onChange={(e) => { skillText.value = e.target?.value ?? e }} placeholder={"输入自定义技能并按回车添加"} onKeyUp={(e) => { e.preventDefault(); if (e.key !== "Enter") return; return (addSkill)(e) }} />
<Button type={"button"} variant={"outline"} onClick={addSkill}>添加</Button></div>
{formErrors.value?.skills ? (<p className={"text-sm text-red-500"}>{formErrors.value?.skills}</p>) : null}</div>
<div className={"space-y-2"}><Label htmlFor={"experience"}>工作经验</Label>
<textarea className={"flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"} id={"experience"} value={formData.value?.experience ?? ''} onChange={(e) => { formData.value.experience = e.target.value }} placeholder={"请输入工作经验"} rows={"3"} disabled={loading.value} /></div>
<div className={"space-y-2"}><Label htmlFor={"description"}>描述</Label>
<textarea className={"flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"} id={"description"} value={formData.value?.description ?? ''} onChange={(e) => { formData.value.description = e.target.value }} placeholder={"请输入员工描述"} rows={"3"} disabled={loading.value} /></div>
<div className={"flex gap-2 pt-4"}><Button type={"button"} variant={"outline"} disabled={loading.value} onClick={handleBack}> 取消 </Button>
<Button type={"submit"} variant={"default"} loading={submitLoading.value} disabled={loading.value}>{isEdit.value ? '更新' : '保存'}</Button></div></form>)}
null</CardContent></Card></div>
    ) }
  })
  return __vm.__jsx()
}

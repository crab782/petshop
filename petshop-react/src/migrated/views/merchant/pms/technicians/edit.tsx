// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/pms/technicians/edit.vue */
import * as React from 'react'
import { useCompatSetup, __bindRef } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, reactive, computed, onMounted } from '@/migration/compat'
import { useRoute, useRouter } from '@/migration/compat/router'
import { Plus, X } from '@/migration/compat/icons'
import { toast } from 'sonner'
import {
  getTechnicianDetail,
  createTechnician,
  updateTechnician
} from '@/api/pms/technician'
import { Card, CardHeader, CardContent, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select'

export const Edit = EditPage
export default function EditPage() {
  const __vm = useCompatSetup(() => {
const route = useRoute()
const router = useRouter()
const submitting = ref(false)
const avatarUrl = ref('')
const portfolioFiles = ref<{ file: File; preview: string }[]>([])
const avatarInput = ref<HTMLInputElement>()
const portfolioInput = ref<HTMLInputElement>()

const errors = reactive<Record<string, string>>({})

const isEdit = computed(() => !!route.query.id)

const form = reactive({
  employeeNo: '',
  name: '',
  gender: 'male',
  technicianType: 'technician',
  phone: '',
  email: '',
  hireDate: '',
  level: 'junior',
  commissionRate: 10,
  baseSalary: 3000,
  workStatus: 'active',
  specialization: [] as string[],
  certificates: [] as string[],
  bio: '',
  avatar: ''
})

const specializationOptions = [
  { value: 'grooming', label: '宠物美容' },
  { value: 'medical', label: '宠物医疗' },
  { value: 'care', label: '宠物护理' },
  { value: 'training', label: '宠物训练' },
  { value: 'nutrition', label: '宠物营养' },
  { value: 'surgery', label: '外科手术' },
  { value: 'tcm', label: '中兽医' },
  { value: 'dermatology', label: '皮肤病' }
]

const certificateOptions = [
  { value: 'groomer_cert', label: '宠物美容师资格证' },
  { value: 'vet_license', label: '执业兽医资格证' },
  { value: 'care_cert', label: '宠物护理师证' },
  { value: 'trainer_cert', label: '宠物训练师证' },
  { value: 'nutritionist_cert', label: '动物营养师证' }
]

const toggleSpecialization = (value: string) => {
  const index = form.specialization.indexOf(value)
  if (index > -1) {
    form.specialization.splice(index, 1)
  } else {
    form.specialization.push(value)
  }
}

const toggleCertificate = (value: string) => {
  const index = form.certificates.indexOf(value)
  if (index > -1) {
    form.certificates.splice(index, 1)
  } else {
    form.certificates.push(value)
  }
}

const triggerAvatarUpload = () => {
  avatarInput.value?.click()
}

const triggerPortfolioUpload = () => {
  portfolioInput.value?.click()
}

const handleAvatarChange = (e: Event) => {
  const target = e.target as HTMLInputElement
  const file = target.files?.[0]
  if (!file) return
  
  if (file.size > 2 * 1024 * 1024) {
    toast.error('图片大小不能超过 2MB')
    return
  }
  
  const reader = new FileReader()
  reader.onload = (event) => {
    avatarUrl.value = event.target?.result as string
    form.avatar = event.target?.result as string
  }
  reader.readAsDataURL(file)
}

const handlePortfolioChange = (e: Event) => {
  const target = e.target as HTMLInputElement
  const files = target.files
  if (!files) return
  
  const remaining = 9 - portfolioFiles.value.length
  const filesToAdd = Array.from(files).slice(0, remaining)
  
  filesToAdd.forEach(file => {
    const reader = new FileReader()
    reader.onload = (event) => {
      portfolioFiles.value.push({
        file,
        preview: event.target?.result as string
      })
    }
    reader.readAsDataURL(file)
  })
  
  if (target) {
    target.value = ''
  }
}

const removePortfolio = (index: number) => {
  portfolioFiles.value.splice(index, 1)
}

const validate = (): boolean => {
  const newErrors: Record<string, string> = {}
  
  if (!form.employeeNo || form.employeeNo.length < 3 || form.employeeNo.length > 20) {
    newErrors.employeeNo = '长度在 3 到 20 个字符'
  }
  if (!form.name || form.name.length < 2 || form.name.length > 50) {
    newErrors.name = '长度在 2 到 50 个字符'
  }
  if (!form.phone || !/^1[3-9]\d{9}$/.test(form.phone)) {
    newErrors.phone = '请输入正确的手机号'
  }
  if (!form.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
    newErrors.email = '请输入正确的邮箱格式'
  }
  if (!form.hireDate) {
    newErrors.hireDate = '请选择入职日期'
  }
  if (!form.level) {
    newErrors.level = '请选择技能等级'
  }
  if (form.commissionRate === null || form.commissionRate === undefined) {
    newErrors.commissionRate = '请输入佣金比例'
  }
  if (form.baseSalary === null || form.baseSalary === undefined) {
    newErrors.baseSalary = '请输入基本工资'
  }
  if (!form.workStatus) {
    newErrors.workStatus = '请选择状态'
  }
  
  Object.keys(errors).forEach(key => delete errors[key])
  Object.assign(errors, newErrors)
  
  return Object.keys(newErrors).length === 0
}

const handleSubmit = async () => {
  if (!validate()) return

  submitting.value = true
  try {
    const data = {
      ...form,
      specialization: form.specialization.join(','),
      certificates: form.certificates.join(',')
    }

    if (isEdit.value && route.query.id) {
      await updateTechnician(Number(route.query.id), data)
      toast.success('更新成功')
    } else {
      await createTechnician(data)
      toast.success('创建成功')
    }

    router.push('/merchant/pms/technicians')
  } catch (error: any) {
    toast.error(error.message || '操作失败')
  } finally {
    submitting.value = false
  }
}

const handleBack = () => {
  router.back()
}

const loadTechnicianDetail = async () => {
  if (!route.query.id) return

  try {
    const res = await getTechnicianDetail(Number(route.query.id))
    const data = res.data

    Object.assign(form, {
      employeeNo: data.employeeNo,
      name: data.name,
      gender: data.gender || 'male',
      technicianType: data.technicianType,
      phone: data.phone,
      email: data.email,
      hireDate: data.hireDate,
      level: data.level,
      commissionRate: data.commissionRate || 10,
      baseSalary: data.baseSalary || 3000,
      workStatus: data.workStatus,
      specialization: data.specialization ? data.specialization.split(',') : [],
      certificates: data.certificates ? data.certificates.split(',') : [],
      bio: data.bio || '',
      avatar: data.avatar || ''
    })

    if (data.avatar) {
      avatarUrl.value = data.avatar
    }
  } catch (error) {
    toast.error('获取技师详情失败')
  }
}

onMounted(() => {
  loadTechnicianDetail()
})

    return { __jsx: () => (
<div className={"vs-wyhehm p-6"}><Card ><CardHeader ><div className={"flex justify-between items-center"}><CardTitle >{isEdit.value ? '编辑技师' : '添加技师'}</CardTitle>
<Button variant={"outline"} onClick={handleBack}>返回</Button></div></CardHeader>
<CardContent ><form className={"space-y-6"} onSubmit={(e) => { e.preventDefault(); return (handleSubmit)(e) }}><div ><Label className={"mb-2 block"}>技师类型 
<span className={"text-red-500"}>*</span></Label>
<div className={"flex gap-2"}><Button type={"button"} variant={form.technicianType === 'technician' ? 'default' : 'outline'} onClick={(e) => { form.technicianType = 'technician' }}> 技师 </Button>
<Button type={"button"} variant={form.technicianType === 'veterinarian' ? 'default' : 'outline'} onClick={(e) => { form.technicianType = 'veterinarian' }}> 兽医 </Button>
<Button type={"button"} variant={form.technicianType === 'nurse' ? 'default' : 'outline'} onClick={(e) => { form.technicianType = 'nurse' }}> 护士 </Button></div></div>
<div className={"grid grid-cols-1 md:grid-cols-2 gap-4"}><div ><Label className={"mb-2 block"} htmlFor={"employeeNo"}>工号 
<span className={"text-red-500"}>*</span></Label>
<Input id={"employeeNo"} value={form.employeeNo ?? ''} onChange={(e) => { form.employeeNo = e.target?.value ?? e }} placeholder={"请输入工号"} className={cn("", { 'border-red-500': errors.employeeNo })} />
{errors.employeeNo ? (<p className={"text-red-500 text-sm mt-1"}>{errors.employeeNo}</p>) : null}</div>
<div ><Label className={"mb-2 block"} htmlFor={"name"}>姓名 
<span className={"text-red-500"}>*</span></Label>
<Input id={"name"} value={form.name ?? ''} onChange={(e) => { form.name = e.target?.value ?? e }} placeholder={"请输入姓名"} className={cn("", { 'border-red-500': errors.name })} />
{errors.name ? (<p className={"text-red-500 text-sm mt-1"}>{errors.name}</p>) : null}</div></div>
<div className={"grid grid-cols-1 md:grid-cols-2 gap-4"}><div ><Label className={"mb-2 block"}>性别 
<span className={"text-red-500"}>*</span></Label>
<div className={"flex gap-4"}><label className={"flex items-center gap-2 cursor-pointer"}><input className={"w-4 h-4"} type={"radio"} value={form.gender ?? ''} onChange={(e) => { form.gender = e.target.value }} value={"male"} />
<span >男</span></label>
<label className={"flex items-center gap-2 cursor-pointer"}><input className={"w-4 h-4"} type={"radio"} value={form.gender ?? ''} onChange={(e) => { form.gender = e.target.value }} value={"female"} />
<span >女</span></label></div></div>
<div ><Label className={"mb-2 block"} htmlFor={"phone"}>联系电话 
<span className={"text-red-500"}>*</span></Label>
<Input id={"phone"} value={form.phone ?? ''} onChange={(e) => { form.phone = e.target?.value ?? e }} placeholder={"请输入联系电话"} className={cn("", { 'border-red-500': errors.phone })} />
{errors.phone ? (<p className={"text-red-500 text-sm mt-1"}>{errors.phone}</p>) : null}</div></div>
<div className={"grid grid-cols-1 md:grid-cols-2 gap-4"}><div ><Label className={"mb-2 block"} htmlFor={"email"}>邮箱 
<span className={"text-red-500"}>*</span></Label>
<Input id={"email"} value={form.email ?? ''} onChange={(e) => { form.email = e.target?.value ?? e }} placeholder={"请输入邮箱"} className={cn("", { 'border-red-500': errors.email })} />
{errors.email ? (<p className={"text-red-500 text-sm mt-1"}>{errors.email}</p>) : null}</div>
<div ><Label className={"mb-2 block"} htmlFor={"hireDate"}>入职日期 
<span className={"text-red-500"}>*</span></Label>
<Input id={"hireDate"} value={form.hireDate ?? ''} onChange={(e) => { form.hireDate = e.target?.value ?? e }} type={"date"} className={cn("", { 'border-red-500': errors.hireDate })} />
{errors.hireDate ? (<p className={"text-red-500 text-sm mt-1"}>{errors.hireDate}</p>) : null}</div></div>
<div className={"grid grid-cols-1 md:grid-cols-2 gap-4"}><div ><Label className={"mb-2 block"} htmlFor={"level"}>技能等级 
<span className={"text-red-500"}>*</span></Label>
<Select value={form.level} onValueChange={(v) => { form.level = v }}><SelectTrigger ><SelectValue placeholder={"请选择技能等级"} /></SelectTrigger>
<SelectContent ><SelectItem value={"junior"}>初级</SelectItem>
<SelectItem value={"intermediate"}>中级</SelectItem>
<SelectItem value={"senior"}>高级</SelectItem>
<SelectItem value={"expert"}>专家</SelectItem></SelectContent></Select>
{errors.level ? (<p className={"text-red-500 text-sm mt-1"}>{errors.level}</p>) : null}</div>
<div ><Label className={"mb-2 block"} htmlFor={"commissionRate"}>佣金比例 (%) 
<span className={"text-red-500"}>*</span></Label>
<Input id={"commissionRate"} value={form.commissionRate ?? ''} onChange={(e) => { form.commissionRate = e.target?.value ?? e }} type={"number"} min={"0"} max={"100"} step={"1"} className={cn("", { 'border-red-500': errors.commissionRate })} />
{errors.commissionRate ? (<p className={"text-red-500 text-sm mt-1"}>{errors.commissionRate}</p>) : null}</div></div>
<div className={"grid grid-cols-1 md:grid-cols-2 gap-4"}><div ><Label className={"mb-2 block"} htmlFor={"baseSalary"}>基本工资 
<span className={"text-red-500"}>*</span></Label>
<Input id={"baseSalary"} value={form.baseSalary ?? ''} onChange={(e) => { form.baseSalary = e.target?.value ?? e }} type={"number"} min={"0"} step={"100"} className={cn("", { 'border-red-500': errors.baseSalary })} />
{errors.baseSalary ? (<p className={"text-red-500 text-sm mt-1"}>{errors.baseSalary}</p>) : null}</div>
<div ><Label className={"mb-2 block"} htmlFor={"workStatus"}>状态 
<span className={"text-red-500"}>*</span></Label>
<Select value={form.workStatus} onValueChange={(v) => { form.workStatus = v }}><SelectTrigger ><SelectValue placeholder={"请选择状态"} /></SelectTrigger>
<SelectContent ><SelectItem value={"active"}>在职</SelectItem>
<SelectItem value={"on_leave"}>休假</SelectItem>
<SelectItem value={"resigned"}>离职</SelectItem></SelectContent></Select>
{errors.workStatus ? (<p className={"text-red-500 text-sm mt-1"}>{errors.workStatus}</p>) : null}</div></div>
<div ><Label className={"mb-2 block"}>擅长领域</Label>
<div className={"flex flex-wrap gap-2"}>{(specializationOptions)?.map((option) => (<label key={option.value} className={cn("flex items-center gap-2 px-3 py-2 border rounded-md cursor-pointer hover:bg-gray-50", { 'border-blue-500 bg-blue-50': form.specialization.includes(option.value) })}><input className={"w-4 h-4"} type={"checkbox"} checked={form.specialization.includes(option.value)} onChange={(e) => { toggleSpecialization(option.value) }} />
<span >{option.label}</span></label>))}</div></div>
<div ><Label className={"mb-2 block"}>资质证书</Label>
<div className={"flex flex-wrap gap-2"}>{(certificateOptions)?.map((option) => (<label key={option.value} className={cn("flex items-center gap-2 px-3 py-2 border rounded-md cursor-pointer hover:bg-gray-50", { 'border-blue-500 bg-blue-50': form.certificates.includes(option.value) })}><input className={"w-4 h-4"} type={"checkbox"} checked={form.certificates.includes(option.value)} onChange={(e) => { toggleCertificate(option.value) }} />
<span >{option.label}</span></label>))}</div></div>
<div ><Label className={"mb-2 block"} htmlFor={"bio"}>个人简介</Label>
<textarea className={"w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"} id={"bio"} value={form.bio ?? ''} onChange={(e) => { form.bio = e.target.value }} rows={"4"} placeholder={"请输入个人简介"} /></div>
<div ><Label className={"mb-2 block"}>头像</Label>
<div className={"flex items-center gap-4"}><div className={"w-40 h-40 border-2 border-dashed rounded-lg flex items-center justify-center cursor-pointer hover:border-blue-500 transition-colors"} onClick={triggerAvatarUpload}>{avatarUrl.value ? (<img className={"w-full h-full object-cover rounded-lg"} src={avatarUrl.value} />) : (<Plus className={"w-8 h-8 text-gray-400"} />)}
null</div>
<input className={"hidden"} ref={__bindRef(avatarInput)} type={"file"} accept={"image/*"} onChange={handleAvatarChange} /></div>
<p className={"text-sm text-gray-500 mt-2"}>支持 JPG/PNG 格式，大小不超过 2MB</p></div>
<div ><Label className={"mb-2 block"}>作品展示</Label>
<div className={"grid grid-cols-3 md:grid-cols-6 gap-4"}>{(portfolioFiles.value)?.map((file, index) => (<div className={"relative group w-24 h-24 border rounded-lg overflow-hidden"} key={index}><img className={"w-full h-full object-cover"} src={file.preview} />
<button className={"absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white"} type={"button"} onClick={(e) => { removePortfolio(index) }}><X className={"w-5 h-5"} /></button></div>))}
{portfolioFiles.value?.length < 9 ? (<div className={"w-24 h-24 border-2 border-dashed rounded-lg flex items-center justify-center cursor-pointer hover:border-blue-500 transition-colors"} onClick={triggerPortfolioUpload}><Plus className={"w-6 h-6 text-gray-400"} /></div>) : null}
<input className={"hidden"} ref={__bindRef(portfolioInput)} type={"file"} accept={"image/*"} multiple={true} onChange={handlePortfolioChange} /></div>
<p className={"text-sm text-gray-500 mt-2"}>支持 JPG/PNG 格式，最多上传 9 张</p></div>
<div className={"flex gap-4"}><Button type={"submit"} disabled={submitting.value}>{submitting.value ? '保存中...' : '保存'}</Button>
<Button type={"button"} variant={"outline"} onClick={handleBack}>取消</Button></div></form></CardContent></Card></div>
    ) }
  })
  return __vm.__jsx()
}

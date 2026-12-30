// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/compliance/pet-identity/create.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, reactive, computed, onMounted } from '@/migration/compat'
import { useRouter, useRoute } from '@/migration/compat/router'
import { toast } from 'sonner'
import { ArrowLeft, Plus, ImagePlus } from '@/migration/compat/icons'
import { Card, CardHeader, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { SelectTrigger } from '@/components/ui/select'
import { SelectValue } from '@/components/ui/select'
import { SelectContent } from '@/components/ui/select'
import { SelectItem } from '@/components/ui/select'
import { Label } from '@/components/ui/label'
import {
  createPetIdentity,
  updatePetIdentity,
  getPetIdentityDetail
} from '@/api/compliance/pet-identity'

export const Create = CreatePage
export default function CreatePage() {
  const __vm = useCompatSetup(() => {
// 路由实例
const router = useRouter()
const route = useRoute()

// 提交加载状态
const submitLoading = ref(false)

// 是否为编辑模式
const isEdit = computed(() => !!route.query.id)

// 上传地址（实际项目中应替换为真实上传接口）
const uploadUrl = ref('/api/upload')

// 表单数据
const formData = reactive({
  name: '',
  type: '',
  breed: '',
  age: 0,
  gender: 'male' as 'male' | 'female',
  color: '',
  weight: 0,
  healthStatus: 'healthy' as 'healthy' | 'sick' | 'recovering',
  neutered: false,
  description: '',
  avatar: '',
  chipCode: '',
  chipBrand: ''
})

// 表单错误
const formErrors = reactive<Record<string, string>>({})

// 表单验证规则
const validate = (): boolean => {
  formErrors.name = ''
  formErrors.type = ''
  formErrors.breed = ''
  formErrors.age = ''
  formErrors.gender = ''
  formErrors.color = ''
  formErrors.weight = ''
  formErrors.healthStatus = ''
  formErrors.chipCode = ''

  let isValid = true

  if (!formData.name || formData.name.length < 1 || formData.name.length > 50) {
    formErrors.name = '请输入宠物名称（1-50个字符）'
    isValid = false
  }
  if (!formData.type) {
    formErrors.type = '请选择宠物类型'
    isValid = false
  }
  if (!formData.breed) {
    formErrors.breed = '请输入宠物品种'
    isValid = false
  }
  if (!formData.breed || formData.breed.length > 50) {
    formErrors.breed = '品种长度不能超过50个字符'
    isValid = false
  }
  if (!formData.age && formData.age !== 0) {
    formErrors.age = '请输入宠物年龄'
    isValid = false
  }
  if (!formData.gender) {
    formErrors.gender = '请选择宠物性别'
    isValid = false
  }
  if (!formData.color) {
    formErrors.color = '请输入宠物颜色'
    isValid = false
  }
  if (formData.color && formData.color.length > 50) {
    formErrors.color = '颜色长度不能超过50个字符'
    isValid = false
  }
  if (!formData.weight && formData.weight !== 0) {
    formErrors.weight = '请输入宠物体重'
    isValid = false
  }
  if (!formData.healthStatus) {
    formErrors.healthStatus = '请选择健康状态'
    isValid = false
  }
  if (formData.chipCode && !/^\d{15}$/.test(formData.chipCode)) {
    formErrors.chipCode = '芯片编码必须为15位数字'
    isValid = false
  }

  return isValid
}

/**
 * 头像上传处理
 */
const handleAvatarChange = async (event: Event) => {
  const target = event.target as HTMLInputElement
  const file = target.files?.[0]
  if (!file) return

  const isImage = file.type.startsWith('image/')
  const isLt2M = file.size / 1024 / 1024 < 2

  if (!isImage) {
    toast.error('只能上传图片文件')
    return
  }
  if (!isLt2M) {
    toast.error('图片大小不能超过2MB')
    return
  }

  // 实际项目中应调用上传接口
  const reader = new FileReader()
  reader.onload = (e) => {
    formData.avatar = e.target?.result as string
    toast.success('头像上传成功')
  }
  reader.readAsDataURL(file)
}

/**
 * 加载宠物详情（编辑模式）
 */
const loadPetDetail = async () => {
  const petId = route.query.id
  if (!petId) return

  try {
    const res = await getPetIdentityDetail(petId)
    if (res.code === 0) {
      const pet = res.data
      Object.assign(formData, {
        name: pet.name,
        type: pet.type,
        breed: pet.breed,
        age: pet.age,
        gender: pet.gender,
        color: pet.color,
        weight: pet.weight,
        healthStatus: pet.healthStatus,
        neutered: pet.neutered,
        description: pet.description,
        avatar: pet.avatar,
        chipCode: pet.chipCode,
        chipBrand: pet.chipBrand
      })
    } else {
      toast.error(res.message || '获取宠物详情失败')
    }
  } catch (error) {
    console.error('获取宠物详情失败:', error)
    toast.error('获取宠物详情失败')
  }
}

/**
 * 提交表单
 */
const handleSubmit = async () => {
  if (!validate()) return

  submitLoading.value = true
  try {
    const data = {
      ...formData,
      age: Number(formData.age),
      weight: Number(formData.weight)
    }

    let res
    if (isEdit.value) {
      res = await updatePetIdentity(route.query.id, data)
    } else {
      res = await createPetIdentity(data)
    }

    if (res.code === 0) {
      toast.success(isEdit.value ? '修改成功' : '创建成功')
      handleBack()
    } else {
      toast.error(res.message || (isEdit.value ? '修改失败' : '创建失败'))
    }
  } catch (error) {
    console.error('提交失败:', error)
    toast.error(isEdit.value ? '修改失败' : '创建失败')
  } finally {
    submitLoading.value = false
  }
}

/**
 * 返回上一页
 */
const handleBack = () => {
  router.back()
}

// 组件挂载时加载数据
onMounted(() => {
  if (isEdit.value) {
    loadPetDetail()
  }
})

    return { __jsx: () => (
<div className={"vs-fzywiz p-6"}><div className={"flex justify-between items-center mb-6"}><h2 className={"text-2xl font-semibold text-foreground"}>{isEdit.value ? '编辑宠物身份' : '录入宠物身份'}</h2>
<Button variant={"outline"} onClick={handleBack}><ArrowLeft className={"w-4 h-4 mr-2"} />
 返回列表 </Button></div>
<Card ><CardHeader ><h3 className={"text-lg font-semibold"}>基本信息</h3></CardHeader>
<CardContent ><div className={"grid grid-cols-1 md:grid-cols-2 gap-6"}><div className={"flex flex-col gap-1.5"}><Label >宠物名称 
<span className={"text-red-500"}>*</span></Label>
<Input value={formData.name ?? ''} onChange={(e) => { formData.name = e.target?.value ?? e }} placeholder={"请输入宠物名称"} maxLength={"50"} className={cn("", { 'border-red-500': formErrors.name })} />
{formErrors.name ? (<span className={"text-sm text-red-500"}>{formErrors.name}</span>) : null}</div>
<div className={"flex flex-col gap-1.5"}><Label >宠物类型 
<span className={"text-red-500"}>*</span></Label>
<Select value={formData.type} onValueChange={(v) => { formData.type = v }}><SelectTrigger className={cn("", { 'border-red-500': formErrors.type })}><SelectValue placeholder={"请选择宠物类型"} /></SelectTrigger>
<SelectContent ><SelectItem value={"猫"}>猫</SelectItem>
<SelectItem value={"狗"}>狗</SelectItem>
<SelectItem value={"其他"}>其他</SelectItem></SelectContent></Select>
{formErrors.type ? (<span className={"text-sm text-red-500"}>{formErrors.type}</span>) : null}</div>
<div className={"flex flex-col gap-1.5"}><Label >宠物品种 
<span className={"text-red-500"}>*</span></Label>
<Input value={formData.breed ?? ''} onChange={(e) => { formData.breed = e.target?.value ?? e }} placeholder={"请输入宠物品种"} maxLength={"50"} className={cn("", { 'border-red-500': formErrors.breed })} />
{formErrors.breed ? (<span className={"text-sm text-red-500"}>{formErrors.breed}</span>) : null}</div>
<div className={"flex flex-col gap-1.5"}><Label >宠物年龄 
<span className={"text-red-500"}>*</span></Label>
<div className={"flex items-center gap-2"}><Input type={"number"} value={formData.age ?? ''} onChange={(e) => { formData.age = e.target?.value ?? e }} placeholder={"请输入年龄"} min={"0"} max={"50"} className={cn("", { 'border-red-500': formErrors.age })} />
<span className={"text-sm text-muted-foreground"}>岁</span></div>
{formErrors.age ? (<span className={"text-sm text-red-500"}>{formErrors.age}</span>) : null}</div>
<div className={"flex flex-col gap-1.5"}><Label >宠物性别 
<span className={"text-red-500"}>*</span></Label>
<div className={"flex gap-4 pt-2"}><label className={"flex items-center gap-2 cursor-pointer"}><input className={"w-4 h-4"} type={"radio"} name={"gender"} value={"male"} value={formData.gender ?? ''} onChange={(e) => { formData.gender = e.target.value }} />
<span >雄性</span></label>
<label className={"flex items-center gap-2 cursor-pointer"}><input className={"w-4 h-4"} type={"radio"} name={"gender"} value={"female"} value={formData.gender ?? ''} onChange={(e) => { formData.gender = e.target.value }} />
<span >雌性</span></label></div>
{formErrors.gender ? (<span className={"text-sm text-red-500"}>{formErrors.gender}</span>) : null}</div>
<div className={"flex flex-col gap-1.5"}><Label >宠物颜色 
<span className={"text-red-500"}>*</span></Label>
<Input value={formData.color ?? ''} onChange={(e) => { formData.color = e.target?.value ?? e }} placeholder={"请输入宠物颜色"} maxLength={"50"} className={cn("", { 'border-red-500': formErrors.color })} />
{formErrors.color ? (<span className={"text-sm text-red-500"}>{formErrors.color}</span>) : null}</div>
<div className={"flex flex-col gap-1.5"}><Label >宠物体重 
<span className={"text-red-500"}>*</span></Label>
<div className={"flex items-center gap-2"}><Input type={"number"} value={formData.weight ?? ''} onChange={(e) => { formData.weight = e.target?.value ?? e }} placeholder={"请输入体重"} min={"0"} max={"200"} step={"0.1"} className={cn("", { 'border-red-500': formErrors.weight })} />
<span className={"text-sm text-muted-foreground"}>kg</span></div>
{formErrors.weight ? (<span className={"text-sm text-red-500"}>{formErrors.weight}</span>) : null}</div>
<div className={"flex flex-col gap-1.5"}><Label >健康状态 
<span className={"text-red-500"}>*</span></Label>
<Select value={formData.healthStatus} onValueChange={(v) => { formData.healthStatus = v }}><SelectTrigger className={cn("", { 'border-red-500': formErrors.healthStatus })}><SelectValue placeholder={"请选择健康状态"} /></SelectTrigger>
<SelectContent ><SelectItem value={"healthy"}>健康</SelectItem>
<SelectItem value={"sick"}>患病</SelectItem>
<SelectItem value={"recovering"}>康复中</SelectItem></SelectContent></Select>
{formErrors.healthStatus ? (<span className={"text-sm text-red-500"}>{formErrors.healthStatus}</span>) : null}</div>
<div className={"flex flex-col gap-1.5"}><Label >是否绝育</Label>
<div className={"flex gap-4 pt-2"}><label className={"flex items-center gap-2 cursor-pointer"}><input className={"w-4 h-4"} type={"radio"} name={"neutered"} value={true} value={formData.neutered ?? ''} onChange={(e) => { formData.neutered = e.target.value }} />
<span >是</span></label>
<label className={"flex items-center gap-2 cursor-pointer"}><input className={"w-4 h-4"} type={"radio"} name={"neutered"} value={false} value={formData.neutered ?? ''} onChange={(e) => { formData.neutered = e.target.value }} />
<span >否</span></label></div></div>
<div className={"flex flex-col gap-1.5"}><Label >宠物头像</Label>
<div className={"relative"}><label className={"w-[178px] h-[178px] border-2 border-dashed rounded-lg cursor-pointer flex items-center justify-center overflow-hidden hover:border-primary transition-colors"}>{formData.avatar ? (<img className={"w-full h-full object-cover"} src={formData.avatar} />) : (<ImagePlus className={"w-7 h-7 text-muted-foreground"} />)}
null</label>
<input className={"hidden"} type={"file"} accept={"image/*"} onChange={handleAvatarChange} /></div></div>
<div className={"col-span-2 flex flex-col gap-1.5"}><Label >宠物描述</Label>
<textarea className={"flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 resize-none"} value={formData.description ?? ''} onChange={(e) => { formData.description = e.target.value }} placeholder={"请输入宠物描述（可选）"} maxLength={"500"} rows={"4"} />
<span className={"text-sm text-muted-foreground"}>{formData.description.length}
/500</span></div></div>
<div className={"mt-8 pt-6 border-t"}><h3 className={"text-lg font-semibold mb-6"}>芯片信息（可选）</h3>
<div className={"grid grid-cols-1 md:grid-cols-2 gap-6"}><div className={"flex flex-col gap-1.5"}><Label >芯片编码</Label>
<Input value={formData.chipCode ?? ''} onChange={(e) => { formData.chipCode = e.target?.value ?? e }} placeholder={"请输入15位芯片编码"} maxLength={"15"} className={cn("", { 'border-red-500': formErrors.chipCode })} />
{formErrors.chipCode ? (<span className={"text-sm text-red-500"}>{formErrors.chipCode}</span>) : null}</div>
<div className={"flex flex-col gap-1.5"}><Label >芯片品牌</Label>
<Input value={formData.chipBrand ?? ''} onChange={(e) => { formData.chipBrand = e.target?.value ?? e }} placeholder={"请输入芯片品牌"} maxLength={"50"} /></div></div></div>
<div className={"flex gap-4 mt-8 pt-6 border-t"}><Button loading={submitLoading.value} onClick={handleSubmit}>{isEdit.value ? '保存修改' : '立即创建'}</Button>
<Button variant={"outline"} onClick={handleBack}>取消</Button></div></CardContent></Card></div>
    ) }
  })
  return __vm.__jsx()
}

// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/user/pet-edit/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, computed, onMounted } from '@/migration/compat'
import { useRoute, useRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
import { ArrowLeft, Upload } from '@/migration/compat/icons'
import { getPetDetail, updatePet, createPet } from '@/api/user'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
interface PetForm {
  name: string
  type: string
  breed: string
  age: number | null
  weight: number | null
  birthday: string
  avatar: string
  description: string
}

interface Pet {
  id: number
  userId: number
  name: string
  type: string
  breed: string
  age: number
  weight: number
  birthday: string
  avatar: string
  description?: string
}

const route = useRoute()
const router = useRouter()
const petId = route.params.id as string
const isEdit = petId !== 'add'

const loading = ref(false)
const submitting = ref(false)
const avatarLoading = ref(false)
const pet = ref<Pet | null>(null)
const form = ref<PetForm>({
  name: '',
  type: '',
  breed: '',
  age: null,
  weight: null,
  birthday: '',
  avatar: '',
  description: ''
})

const isFormValid = computed(() => {
  return form.value.name && form.value.type
})

const petTypes = [
  { label: '猫', value: 'cat' },
  { label: '狗', value: 'dog' },
  { label: '鸟', value: 'bird' },
  { label: '鱼', value: 'fish' },
  { label: '仓鼠', value: 'hamster' },
  { label: '其他', value: 'other' }
]

const handleBack = () => {
  router.push('/user/pets')
}

const handleAvatarUpload = () => {
  avatarLoading.value = true
  setTimeout(() => {
    form.value.avatar = 'https://placeholder.com/200x200'
    avatarLoading.value = false
    toast.success('头像上传成功')
  }, 1000)
}

const fetchPetDetail = async () => {
  if (!isEdit) return

  loading.value = true
  try {
    const res = await getPetDetail(Number(petId))
    pet.value = res || null
    if (pet.value) {
      form.value = {
        name: pet.value.name || '',
        type: pet.value.type || '',
        breed: pet.value.breed || '',
        age: pet.value.age || null,
        weight: pet.value.weight || null,
        birthday: pet.value.birthday || '',
        avatar: pet.value.avatar || '',
        description: pet.value.description || ''
      }
    }
  } catch {
    toast.error('获取宠物信息失败')
  } finally {
    loading.value = false
  }
}

const handleSubmit = async () => {
  if (!isFormValid.value) {
    toast.warning('请填写必填项')
    return
  }

  submitting.value = true
  try {
    if (isEdit) {
      await updatePet(Number(petId), form.value)
      toast.success('更新成功')
    } else {
      await createPet(form.value)
      toast.success('添加成功')
    }
    router.push('/user/pets')
  } catch {
    toast.error(isEdit ? '更新失败' : '添加失败')
  } finally {
    submitting.value = false
  }
}

onMounted(() => {
  if (isEdit) {
    fetchPetDetail()
  }
})

    return { __jsx: () => (
<div className={"vs-uvzss1 min-h-screen bg-gray-50 px-4 py-8"}><div className={"max-w-3xl mx-auto"}><Card ><CardHeader ><div className={"flex items-center gap-4"}><Button variant={"outline"} size={"icon"} onClick={handleBack}><ArrowLeft className={"w-5 h-5"} /></Button>
<CardTitle >{isEdit ? '编辑宠物' : '添加宠物'}</CardTitle></div></CardHeader>
<CardContent className={"space-y-8"}>{loading.value ? (<div className={"flex justify-center py-12"}><div className={"animate-spin rounded-full h-8 w-8 border-b-2 border-primary"} /></div>) : (<><div className={"flex flex-col items-center gap-4"}><div className={"relative"}>{form.value?.avatar ? (<img className={"w-32 h-32 rounded-full object-cover border-4 border-gray-200"} src={form.value?.avatar} alt={"宠物头像"} />) : (<div className={"w-32 h-32 rounded-full bg-gray-200 flex items-center justify-center border-4 border-gray-300"}><span className={"text-6xl"}>{form.value?.type === 'cat' ? '🐱' : form.value?.type === 'dog' ? '🐶' : '🐾'}</span></div>)}
null
<button className={"absolute bottom-0 right-0 w-10 h-10 bg-green-500 rounded-full flex items-center justify-center text-white hover:bg-green-600 transition-colors"} onClick={handleAvatarUpload} disabled={avatarLoading.value}><Upload className={"w-5 h-5"} /></button></div>
<p className={"text-sm text-gray-500"}>点击上传头像</p></div>
<div className={"space-y-6"}><div className={"grid grid-cols-1 sm:grid-cols-2 gap-4"}><div className={"space-y-2"}><Label htmlFor={"name"}>宠物名称 
<span className={"text-red-500"}>*</span></Label>
<Input id={"name"} value={form.value?.name ?? ''} onChange={(e) => { form.value.name = e.target?.value ?? e }} placeholder={"请输入宠物名称"} maxLength={"50"} /></div>
<div className={"space-y-2"}><Label htmlFor={"type"}>宠物类型 
<span className={"text-red-500"}>*</span></Label>
<Select value={form.value?.type} onValueChange={(v) => { form.value.type = v }}><SelectTrigger ><SelectValue placeholder={"请选择宠物类型"} /></SelectTrigger>
<SelectContent >{(petTypes)?.map((type) => (<SelectItem key={type.value} value={type.value}>{type.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"space-y-2"}><Label htmlFor={"breed"}>品种</Label>
<Input id={"breed"} value={form.value?.breed ?? ''} onChange={(e) => { form.value.breed = e.target?.value ?? e }} placeholder={"请输入品种"} maxLength={"50"} /></div>
<div className={"space-y-2"}><Label htmlFor={"age"}>年龄</Label>
<Input id={"age"} type={"number"} value={form.value?.age ?? ''} onChange={(e) => { form.value.age = e.target?.value ?? e }} placeholder={"请输入年龄"} min={"0"} /></div>
<div className={"space-y-2"}><Label htmlFor={"weight"}>体重 (kg)</Label>
<Input id={"weight"} type={"number"} value={form.value?.weight ?? ''} onChange={(e) => { form.value.weight = e.target?.value ?? e }} placeholder={"请输入体重"} step={"0.1"} min={"0"} /></div>
<div className={"space-y-2"}><Label htmlFor={"birthday"}>生日</Label>
<Input id={"birthday"} type={"date"} value={form.value?.birthday ?? ''} onChange={(e) => { form.value.birthday = e.target?.value ?? e }} /></div></div>
<div className={"space-y-2"}><Label htmlFor={"description"}>描述</Label>
<Input className={"min-h-24"} id={"description"} value={form.value?.description ?? ''} onChange={(e) => { form.value.description = e.target?.value ?? e }} type={"textarea"} placeholder={"请输入宠物描述"} maxLength={"500"} /></div>
<div className={"flex justify-end gap-3 pt-4"}><Button variant={"outline"} onClick={handleBack}>取消</Button>
<Button loading={submitting.value} onClick={handleSubmit}>{isEdit ? '保存' : '添加'}</Button></div></div></>)}
<><div className={"flex flex-col items-center gap-4"}><div className={"relative"}>{form.value?.avatar ? (<img className={"w-32 h-32 rounded-full object-cover border-4 border-gray-200"} src={form.value?.avatar} alt={"宠物头像"} />) : (<div className={"w-32 h-32 rounded-full bg-gray-200 flex items-center justify-center border-4 border-gray-300"}><span className={"text-6xl"}>{form.value?.type === 'cat' ? '🐱' : form.value?.type === 'dog' ? '🐶' : '🐾'}</span></div>)}
null
<button className={"absolute bottom-0 right-0 w-10 h-10 bg-green-500 rounded-full flex items-center justify-center text-white hover:bg-green-600 transition-colors"} onClick={handleAvatarUpload} disabled={avatarLoading.value}><Upload className={"w-5 h-5"} /></button></div>
<p className={"text-sm text-gray-500"}>点击上传头像</p></div>
<div className={"space-y-6"}><div className={"grid grid-cols-1 sm:grid-cols-2 gap-4"}><div className={"space-y-2"}><Label htmlFor={"name"}>宠物名称 
<span className={"text-red-500"}>*</span></Label>
<Input id={"name"} value={form.value?.name ?? ''} onChange={(e) => { form.value.name = e.target?.value ?? e }} placeholder={"请输入宠物名称"} maxLength={"50"} /></div>
<div className={"space-y-2"}><Label htmlFor={"type"}>宠物类型 
<span className={"text-red-500"}>*</span></Label>
<Select value={form.value?.type} onValueChange={(v) => { form.value.type = v }}><SelectTrigger ><SelectValue placeholder={"请选择宠物类型"} /></SelectTrigger>
<SelectContent >{(petTypes)?.map((type) => (<SelectItem key={type.value} value={type.value}>{type.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"space-y-2"}><Label htmlFor={"breed"}>品种</Label>
<Input id={"breed"} value={form.value?.breed ?? ''} onChange={(e) => { form.value.breed = e.target?.value ?? e }} placeholder={"请输入品种"} maxLength={"50"} /></div>
<div className={"space-y-2"}><Label htmlFor={"age"}>年龄</Label>
<Input id={"age"} type={"number"} value={form.value?.age ?? ''} onChange={(e) => { form.value.age = e.target?.value ?? e }} placeholder={"请输入年龄"} min={"0"} /></div>
<div className={"space-y-2"}><Label htmlFor={"weight"}>体重 (kg)</Label>
<Input id={"weight"} type={"number"} value={form.value?.weight ?? ''} onChange={(e) => { form.value.weight = e.target?.value ?? e }} placeholder={"请输入体重"} step={"0.1"} min={"0"} /></div>
<div className={"space-y-2"}><Label htmlFor={"birthday"}>生日</Label>
<Input id={"birthday"} type={"date"} value={form.value?.birthday ?? ''} onChange={(e) => { form.value.birthday = e.target?.value ?? e }} /></div></div>
<div className={"space-y-2"}><Label htmlFor={"description"}>描述</Label>
<Input className={"min-h-24"} id={"description"} value={form.value?.description ?? ''} onChange={(e) => { form.value.description = e.target?.value ?? e }} type={"textarea"} placeholder={"请输入宠物描述"} maxLength={"500"} /></div>
<div className={"flex justify-end gap-3 pt-4"}><Button variant={"outline"} onClick={handleBack}>取消</Button>
<Button loading={submitting.value} onClick={handleSubmit}>{isEdit ? '保存' : '添加'}</Button></div></div></></CardContent></Card></div></div>
    ) }
  })
  return __vm.__jsx()
}

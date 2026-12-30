// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/user/profile-edit/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, reactive, onMounted } from '@/migration/compat'
import { useRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
import { Camera, User as UserIcon, Calendar, Phone, Mail, ChevronLeft } from '@/migration/compat/icons'
import { getUserInfo as getUserInfoApi, updateUserInfo } from '@/api/auth'
import { Card, CardHeader, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'
import './index.migrated.css'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
interface UserProfile {
  id: number
  username: string
  nickname: string
  gender: number
  phone: string
  email: string
  avatar: string
  birthday: string
}

const router = useRouter()
const loading = ref(false)
const imageUrl = ref('')
const formErrors = ref<Record<string, string>>({})

const profileForm = reactive<UserProfile>({
  id: 0,
  username: '',
  nickname: '',
  gender: 0,
  phone: '',
  email: '',
  avatar: '',
  birthday: ''
})

const genderOptions = [
  { value: 0, label: '保密' },
  { value: 1, label: '男' },
  { value: 2, label: '女' }
]

const validateField = (field: string, value: unknown) => {
  delete formErrors.value[field]
  if (field === 'nickname' && (!value || (value as string).length < 2 || (value as string).length > 20)) {
    formErrors.value.nickname = '昵称长度为2-20个字符'
  } else if (field === 'email') {
    if (!value) {
      formErrors.value.email = '请输入邮箱'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value as string)) {
      formErrors.value.email = '请输入正确的邮箱格式'
    }
  } else if (field === 'phone') {
    if (!value) {
      formErrors.value.phone = '请输入手机号'
    } else if (!/^1[3-9]\d{9}$/.test(value as string)) {
      formErrors.value.phone = '请输入正确的手机号'
    }
  }
}

const validateForm = (): boolean => {
  formErrors.value = {}
  validateField('nickname', profileForm.nickname)
  validateField('email', profileForm.email)
  validateField('phone', profileForm.phone)
  return Object.keys(formErrors.value).length === 0
}

const fetchUserInfo = async () => {
  try {
    loading.value = true
    const res = await getUserInfoApi()
    if (res) {
      profileForm.id = res.id
      profileForm.username = res.username || ''
      profileForm.nickname = (res as any).nickname || res.username || ''
      profileForm.gender = (res as any).gender || 0
      profileForm.phone = res.phone || ''
      profileForm.email = res.email || ''
      profileForm.avatar = res.avatar || ''
      profileForm.birthday = (res as any).birthday || ''
      imageUrl.value = res.avatar || ''
    }
  } catch (error: unknown) {
    const err = error as Error
    toast.error(err.message || '获取用户信息失败')
  } finally {
    loading.value = false
  }
}

const handleAvatarChange = (event: Event) => {
  const target = event.target as HTMLInputElement
  const file = target.files?.[0]
  if (!file) return
  const url = URL.createObjectURL(file)
  imageUrl.value = url
  profileForm.avatar = url
}

const handleSave = async () => {
  if (!validateForm()) {
    toast.warning('请完善表单信息')
    return
  }

  try {
    loading.value = true
    await updateUserInfo({
      username: profileForm.nickname,
      email: profileForm.email,
      phone: profileForm.phone,
      avatar: profileForm.avatar
    })
    const updateData: Record<string, unknown> = {
      nickname: profileForm.nickname,
      gender: profileForm.gender,
      phone: profileForm.phone,
      email: profileForm.email,
      avatar: profileForm.avatar
    }
    if (profileForm.birthday) {
      updateData.birthday = profileForm.birthday
    }
    await fetch('/api/auth/userinfo', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(updateData)
    })
    toast.success('保存成功')
  } catch (error: unknown) {
    const err = error as Error
    toast.error(err.message || '保存失败')
  } finally {
    loading.value = false
  }
}

const handleCancel = () => {
  router.push('/user/profile')
}

onMounted(() => {
  fetchUserInfo()
})

    return { __jsx: () => (
<div className={"vs-idp2rf profile-edit max-w-[600px] mx-auto"}><h1 className={"page-title text-2xl font-bold text-gray-800 mb-6"}>编辑资料</h1>
<Card className={"mb-6"}><CardHeader ><span className={"font-semibold"}>头像上传</span></CardHeader>
<CardContent ><div className={"avatar-content flex flex-col items-center gap-5 py-5"}>{imageUrl.value ? (<img className={"w-[120px] h-[120px] rounded-full object-cover border-2 border-gray-200"} src={imageUrl.value} alt={"头像"} />) : (<div className={"w-[120px] h-[120px] rounded-full bg-gray-100 flex items-center justify-center border-2 border-gray-200"}><UserIcon className={"h-12 w-12 text-gray-400"} /></div>)}
null
<label className={"cursor-pointer"} htmlFor={"avatar-upload"}><Button className={"flex items-center gap-2"} variant={"outline"}><Camera className={"h-4 w-4"} />
 选择图片 </Button></label>
<input className={"hidden"} id={"avatar-upload"} type={"file"} accept={"image/*"} onChange={handleAvatarChange} />
<p className={"avatar-tip text-xs text-gray-400 m-0"}>支持 jpg、png 格式，建议尺寸 200x200 像素</p></div></CardContent></Card>
<Card ><CardHeader ><span className={"font-semibold"}>个人资料</span></CardHeader>
<CardContent ><div className={"profile-form max-w-[400px] space-y-5"}><div className={"form-item"}><Label className={"mb-2"}>昵称 
<span className={"text-red-500"}>*</span></Label>
<Input value={profileForm.nickname ?? ''} onChange={(e) => { profileForm.nickname = e.target?.value ?? e }} placeholder={"请输入昵称"} maxLength={"20"} onBlur={(e) => { validateField('nickname', profileForm.nickname) }} className={cn("", { 'border-red-500': formErrors.value?.nickname })} />
{formErrors.value?.nickname ? (<p className={"text-xs text-red-500 mt-1"}>{formErrors.value?.nickname}</p>) : null}</div>
<div className={"form-item"}><Label className={"mb-2"}>性别</Label>
<div className={"flex gap-4"}>{(genderOptions)?.map((item) => (<button key={item.value} type={"button"} onClick={(e) => { profileForm.gender = item.value }} className={cn("", [
                  'px-4 py-2 text-sm rounded-full border transition-all',
                  profileForm.gender === item.value
                    ? 'bg-primary text-white border-primary'
                    : 'bg-white text-gray-600 border-gray-200 hover:border-primary'
                ])}>{item.label}</button>))}</div></div>
<div className={"form-item"}><Label className={"mb-2"}>生日</Label>
<div className={"relative"}><Calendar className={"absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400"} />
<Input className={"pl-9"} value={profileForm.birthday ?? ''} onChange={(e) => { profileForm.birthday = e.target?.value ?? e }} type={"date"} /></div></div>
<div className={"form-item"}><Label className={"mb-2"}>手机号 
<span className={"text-red-500"}>*</span></Label>
<div className={"relative"}><Phone className={"absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400"} />
<Input value={profileForm.phone ?? ''} onChange={(e) => { profileForm.phone = e.target?.value ?? e }} placeholder={"请输入手机号"} maxLength={"11"} onBlur={(e) => { validateField('phone', profileForm.phone) }} className={cn("pl-9", { 'border-red-500': formErrors.value?.phone })} /></div>
{formErrors.value?.phone ? (<p className={"text-xs text-red-500 mt-1"}>{formErrors.value?.phone}</p>) : null}</div>
<div className={"form-item"}><Label className={"mb-2"}>邮箱 
<span className={"text-red-500"}>*</span></Label>
<div className={"relative"}><Mail className={"absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400"} />
<Input value={profileForm.email ?? ''} onChange={(e) => { profileForm.email = e.target?.value ?? e }} placeholder={"请输入邮箱"} maxLength={"100"} onBlur={(e) => { validateField('email', profileForm.email) }} className={cn("pl-9", { 'border-red-500': formErrors.value?.email })} /></div>
{formErrors.value?.email ? (<p className={"text-xs text-red-500 mt-1"}>{formErrors.value?.email}</p>) : null}</div>
<div className={"flex gap-3 pt-4"}><Button loading={loading.value} onClick={handleSave}>保存</Button>
<Button variant={"outline"} onClick={handleCancel}>取消</Button></div></div></CardContent></Card></div>
    ) }
  })
  return __vm.__jsx()
}

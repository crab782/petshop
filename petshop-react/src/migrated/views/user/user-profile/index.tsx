// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/user/user-profile/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, reactive, onMounted } from '@/migration/compat'
import { useRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
import { Upload, Edit, Box, Ticket, Star, Lock, User, Eye, EyeOff, AlertCircle } from '@/migration/compat/icons'
import { getUserInfo as getUserInfoApi, updateUserInfo } from '@/api/auth'
import { getUserStore } from '@/migration/compat/stores'
import { Card, CardHeader, CardContent, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Avatar } from '@/components/ui/avatar'
import { DynamicComponent } from '@/migration/compat/jsx'


export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
interface UserProfile {
  id: number
  username: string
  email: string
  phone: string
  avatar: string
  createdAt: string
}

const router = useRouter()
const userStore = getUserStore()

const isEditing = ref(false)
const loading = ref(false)
const showOldPassword = ref(false)
const showNewPassword = ref(false)
const showConfirmPassword = ref(false)

const profileForm = reactive<UserProfile>({
  id: 0,
  username: '',
  email: '',
  phone: '',
  avatar: '',
  createdAt: ''
})

const passwordForm = reactive({
  oldPassword: '',
  newPassword: '',
  confirmPassword: ''
})

const profileErrors = reactive({
  username: '',
  email: '',
  phone: ''
})

const passwordErrors = reactive({
  oldPassword: '',
  newPassword: '',
  confirmPassword: ''
})

const quickActions = [
  { title: '编辑个人资料', icon: Edit, route: '/user/profile/edit' },
  { title: '管理宠物', icon: Box, route: '/user/pets' },
  { title: '查看订单', icon: Ticket, route: '/user/orders' },
  { title: '查看评价', icon: Star, route: '/user/reviews' }
]

const securitySettings = [
  { title: '修改密码', description: '定期修改密码，保障账户安全' },
  { title: '绑定手机号', description: '绑定手机号，增强账户安全性' },
  { title: '绑定邮箱', description: '绑定邮箱，用于找回密码' }
]

const validateProfile = () => {
  let isValid = true
  profileErrors.username = ''
  profileErrors.email = ''
  profileErrors.phone = ''

  if (!profileForm.username.trim()) {
    profileErrors.username = '请输入用户名'
    isValid = false
  } else if (profileForm.username.length < 2 || profileForm.username.length > 20) {
    profileErrors.username = '用户名长度为2-20个字符'
    isValid = false
  }

  if (!profileForm.email.trim()) {
    profileErrors.email = '请输入邮箱'
    isValid = false
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profileForm.email)) {
    profileErrors.email = '请输入正确的邮箱格式'
    isValid = false
  }

  if (profileForm.phone && !/^1[3-9]\d{9}$/.test(profileForm.phone)) {
    profileErrors.phone = '请输入正确的手机号'
    isValid = false
  }

  return isValid
}

const validatePassword = () => {
  let isValid = true
  passwordErrors.oldPassword = ''
  passwordErrors.newPassword = ''
  passwordErrors.confirmPassword = ''

  if (!passwordForm.oldPassword) {
    passwordErrors.oldPassword = '请输入原密码'
    isValid = false
  } else if (passwordForm.oldPassword.length < 6) {
    passwordErrors.oldPassword = '密码长度至少6位'
    isValid = false
  }

  if (!passwordForm.newPassword) {
    passwordErrors.newPassword = '请输入新密码'
    isValid = false
  } else if (passwordForm.newPassword.length < 6) {
    passwordErrors.newPassword = '密码长度至少6位'
    isValid = false
  }

  if (!passwordForm.confirmPassword) {
    passwordErrors.confirmPassword = '请确认新密码'
    isValid = false
  } else if (passwordForm.confirmPassword !== passwordForm.newPassword) {
    passwordErrors.confirmPassword = '两次输入的密码不一致'
    isValid = false
  }

  return isValid
}

const fetchUserInfo = async () => {
  try {
    loading.value = true
    const userData = await getUserInfoApi()
    if (userData) {
      profileForm.id = userData.id
      profileForm.username = userData.username || ''
      profileForm.email = userData.email || ''
      profileForm.phone = userData.phone || ''
      profileForm.avatar = userData.avatar || ''
      profileForm.createdAt = (userData as any).created_at || ''
      userStore.setUserInfo(userData)
    }
  } catch (error: unknown) {
    const err = error as Error
    toast.error(err.message || '获取用户信息失败')
  } finally {
    loading.value = false
  }
}

const handleEdit = () => {
  isEditing.value = true
}

const handleSave = async () => {
  if (!validateProfile()) return

  try {
    loading.value = true
    await updateUserInfo({
      username: profileForm.username,
      email: profileForm.email,
      phone: profileForm.phone,
      avatar: profileForm.avatar
    })
    toast.success('保存成功')
    isEditing.value = false
    fetchUserInfo()
  } catch (error: unknown) {
    const err = error as Error
    toast.error(err.message || '保存失败')
  } finally {
    loading.value = false
  }
}

const handleCancel = () => {
  isEditing.value = false
  fetchUserInfo()
}

const handlePasswordSubmit = async () => {
  if (!validatePassword()) return

  try {
    loading.value = true
    toast.success('密码修改成功')
    passwordForm.oldPassword = ''
    passwordForm.newPassword = ''
    passwordForm.confirmPassword = ''
  } catch (error: unknown) {
    const err = error as Error
    toast.error(err.message || '密码修改失败')
  } finally {
    loading.value = false
  }
}

const handleLogout = () => {
  userStore.logout()
  router.push('/login')
}

const handleAvatarChange = (event: Event) => {
  const target = event.target as HTMLInputElement
  const file = target.files?.[0]
  if (file) {
    const url = URL.createObjectURL(file)
    profileForm.avatar = url
  }
}

const goToAction = (route: string) => {
  router.push(route)
}

onMounted(() => {
  fetchUserInfo()
})

    return { __jsx: () => (
<div className={"vs-jdgp6q user-profile min-h-screen p-5"}><div className={"page-header text-center mb-10 pt-5"}><h1 className={"text-3xl font-bold text-gray-800 mb-3"}>个人中心</h1>
<p className={"text-base text-gray-600"}>管理您的个人信息和设置</p></div>
<div className={"container max-w-[1200px] mx-auto"}><div className={"grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-6"}><div className={"flex flex-col gap-6"}><Card className={"rounded-lg shadow-sm hover:shadow-md transition-shadow"}><CardHeader className={"border-b bg-gray-50 px-5 py-4"}><div className={"flex justify-between items-center"}><CardTitle className={"text-lg font-bold text-gray-800"}>个人资料</CardTitle>
{!isEditing.value ? (<Button onClick={handleEdit} className={cn("", 'rounded-full')}> 编辑 </Button>) : (<div className={"flex gap-3"}><Button className={"rounded-full"} variant={"outline"} size={"sm"} onClick={handleCancel}>取消</Button>
<Button className={"rounded-full"} size={"sm"} onClick={handleSave}>保存</Button></div>)}
null</div></CardHeader>
<CardContent className={"p-6"}><div className={"flex flex-col gap-4"}><div className={"flex flex-col gap-1.5"}><label className={"text-sm font-medium text-gray-700"}>用户名 
<span className={"text-red-500"}>*</span></label>
<Input value={profileForm.username ?? ''} onChange={(e) => { profileForm.username = e.target?.value ?? e }} placeholder={"请输入用户名"} disabled={!isEditing.value} className={cn("", 'rounded-lg' + (profileErrors.username ? ' border-red-500' : ''))} />
{profileErrors.username ? (<span className={"text-xs text-red-500"}>{profileErrors.username}</span>) : null}</div>
<div className={"flex flex-col gap-1.5"}><label className={"text-sm font-medium text-gray-700"}>邮箱 
<span className={"text-red-500"}>*</span></label>
<Input value={profileForm.email ?? ''} onChange={(e) => { profileForm.email = e.target?.value ?? e }} placeholder={"请输入邮箱"} disabled={!isEditing.value} className={cn("", 'rounded-lg' + (profileErrors.email ? ' border-red-500' : ''))} />
{profileErrors.email ? (<span className={"text-xs text-red-500"}>{profileErrors.email}</span>) : null}</div>
<div className={"flex flex-col gap-1.5"}><label className={"text-sm font-medium text-gray-700"}>手机号</label>
<Input value={profileForm.phone ?? ''} onChange={(e) => { profileForm.phone = e.target?.value ?? e }} placeholder={"请输入手机号"} disabled={!isEditing.value} className={cn("", 'rounded-lg' + (profileErrors.phone ? ' border-red-500' : ''))} />
{profileErrors.phone ? (<span className={"text-xs text-red-500"}>{profileErrors.phone}</span>) : null}</div>
{!isEditing.value ? (<div className={"flex flex-col gap-1.5"}><label className={"text-sm font-medium text-gray-700"}>注册时间</label>
<Input className={"rounded-lg bg-gray-50"} value={profileForm.createdAt ?? ''} onChange={(e) => { profileForm.createdAt = e.target?.value ?? e }} disabled={true} /></div>) : null}</div></CardContent></Card>
<Card className={"rounded-lg shadow-sm hover:shadow-md transition-shadow"}><CardHeader className={"border-b bg-gray-50 px-5 py-4"}><CardTitle className={"text-lg font-bold text-gray-800"}>快捷操作</CardTitle></CardHeader>
<CardContent className={"p-6"}><div className={"grid grid-cols-2 sm:grid-cols-4 gap-4"}>{(quickActions)?.map((action) => (<div className={"flex flex-col items-center gap-3 p-5 bg-gray-50 rounded-lg cursor-pointer hover:bg-blue-50 hover:-translate-y-1 transition-all"} key={action.title} onClick={(e) => { goToAction(action.route) }}><div className={"w-12 h-12 rounded-full bg-green-500 flex items-center justify-center text-white"}><DynamicComponent className={"h-6 w-6"} is={action.icon} /></div>
<div className={"text-sm font-medium text-gray-800 text-center"}>{action.title}</div></div>))}</div></CardContent></Card>
<Card className={"rounded-lg shadow-sm hover:shadow-md transition-shadow"}><CardHeader className={"border-b bg-gray-50 px-5 py-4"}><CardTitle className={"text-lg font-bold text-gray-800"}>安全设置</CardTitle></CardHeader>
<CardContent className={"p-6"}><div className={"flex flex-col"}>{(securitySettings)?.map((setting, index) => (<div key={setting.title} className={cn("", ['flex justify-between items-center py-4', index < securitySettings.length - 1 ? 'border-b border-gray-100' : ''])}><div className={"flex-1"}><h4 className={"text-base font-medium text-gray-800 mb-1"}>{setting.title}</h4>
<p className={"text-sm text-gray-600"}>{setting.description}</p></div>
<Button className={"rounded-full"} variant={"outline"} size={"sm"}> 前往设置 </Button></div>))}</div></CardContent></Card>
<Card className={"rounded-lg shadow-sm hover:shadow-md transition-shadow"}><CardHeader className={"border-b bg-gray-50 px-5 py-4"}><CardTitle className={"text-lg font-bold text-gray-800"}>修改密码</CardTitle></CardHeader>
<CardContent className={"p-6"}><div className={"flex flex-col gap-4"}><div className={"flex flex-col gap-1.5"}><label className={"text-sm font-medium text-gray-700"}>原密码 
<span className={"text-red-500"}>*</span></label>
<div className={"relative"}><Input value={passwordForm.oldPassword ?? ''} onChange={(e) => { passwordForm.oldPassword = e.target?.value ?? e }} type={showOldPassword.value ? 'text' : 'password'} placeholder={"请输入原密码"} className={cn("", 'rounded-lg pr-10' + (passwordErrors.oldPassword ? ' border-red-500' : ''))} />
<button className={"absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"} type={"button"} onClick={(e) => { showOldPassword.value = !showOldPassword.value }}>{!showOldPassword.value ? (<Eye className={"h-4 w-4"} />) : (<EyeOff className={"h-4 w-4"} />)}
null</button></div>
{passwordErrors.oldPassword ? (<span className={"text-xs text-red-500"}>{passwordErrors.oldPassword}</span>) : null}</div>
<div className={"flex flex-col gap-1.5"}><label className={"text-sm font-medium text-gray-700"}>新密码 
<span className={"text-red-500"}>*</span></label>
<div className={"relative"}><Input value={passwordForm.newPassword ?? ''} onChange={(e) => { passwordForm.newPassword = e.target?.value ?? e }} type={showNewPassword.value ? 'text' : 'password'} placeholder={"请输入新密码"} className={cn("", 'rounded-lg pr-10' + (passwordErrors.newPassword ? ' border-red-500' : ''))} />
<button className={"absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"} type={"button"} onClick={(e) => { showNewPassword.value = !showNewPassword.value }}>{!showNewPassword.value ? (<Eye className={"h-4 w-4"} />) : (<EyeOff className={"h-4 w-4"} />)}
null</button></div>
{passwordErrors.newPassword ? (<span className={"text-xs text-red-500"}>{passwordErrors.newPassword}</span>) : null}</div>
<div className={"flex flex-col gap-1.5"}><label className={"text-sm font-medium text-gray-700"}>确认密码 
<span className={"text-red-500"}>*</span></label>
<div className={"relative"}><Input value={passwordForm.confirmPassword ?? ''} onChange={(e) => { passwordForm.confirmPassword = e.target?.value ?? e }} type={showConfirmPassword.value ? 'text' : 'password'} placeholder={"请再次输入新密码"} className={cn("", 'rounded-lg pr-10' + (passwordErrors.confirmPassword ? ' border-red-500' : ''))} />
<button className={"absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"} type={"button"} onClick={(e) => { showConfirmPassword.value = !showConfirmPassword.value }}>{!showConfirmPassword.value ? (<Eye className={"h-4 w-4"} />) : (<EyeOff className={"h-4 w-4"} />)}
null</button></div>
{passwordErrors.confirmPassword ? (<span className={"text-xs text-red-500"}>{passwordErrors.confirmPassword}</span>) : null}</div>
<div className={"pt-2"}><Button className={"rounded-full"} onClick={handlePasswordSubmit}> 确认修改 </Button></div></div></CardContent></Card></div>
<div className={"flex flex-col gap-6"}><Card className={"rounded-lg shadow-sm hover:shadow-md transition-shadow"}><CardHeader className={"border-b bg-gray-50 px-5 py-4"}><CardTitle className={"text-lg font-bold text-gray-800"}>头像设置</CardTitle></CardHeader>
<CardContent className={"p-6"}><div className={"flex flex-col items-center gap-6 py-4"}><div className={"relative group"}><Avatar className={"w-[140px] h-[140px] text-4xl shadow-lg group-hover:shadow-xl transition-all group-hover:scale-105"} src={profileForm.avatar}><User className={"h-16 w-16 text-gray-400"} /></Avatar></div>
<label className={"cursor-pointer"}><input className={"hidden"} type={"file"} accept={"image/*"} onChange={handleAvatarChange} />
<Button className={"rounded-full"}><Upload className={"h-4 w-4 mr-2"} />
 上传头像 </Button></label></div></CardContent></Card>
<Card className={"rounded-lg shadow-sm hover:shadow-md transition-shadow"}><CardContent className={"p-6"}><Button className={"w-full rounded-full"} variant={"destructive"} size={"lg"} onClick={handleLogout}> 退出登录 </Button></CardContent></Card></div></div></div></div>
    ) }
  })
  return __vm.__jsx()
}

// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/shop-settings/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, onMounted, computed, onUnmounted } from '@/migration/compat'
import { toast } from 'sonner'
import { User, Store, Lock, Clock, Bell, Eye, EyeOff } from '@/migration/compat/icons'
import {
  getMerchantSettings,
  updateMerchantSettings,
  getMerchantInfo,
  changePassword,
  bindPhone,
  bindEmail,
  sendVerifyCode,
  type MerchantSettings,
  type MerchantInfo
} from '@/api/merchant'
import { createForm } from '@/migration/compat/hooks'
import { createAsync } from '@/migration/compat/useAsync'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card } from '@/components/ui/card'
import { CardHeader } from '@/components/ui/card'
import { CardTitle } from '@/components/ui/card'
import { CardContent } from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Checkbox } from '@/components/ui/checkbox'
import './index.migrated.css'
import { Shop } from '@/migration/compat/icons'
import { DynamicComponent } from '@/migration/compat/jsx'




export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const activeTab = ref('info')

const weekDays = [
  { label: '周一', value: 1 },
  { label: '周二', value: 2 },
  { label: '周三', value: 3 },
  { label: '周四', value: 4 },
  { label: '周五', value: 5 },
  { label: '周六', value: 6 },
  { label: '周日', value: 0 }
]

const defaultSettings: MerchantSettings = {
  businessDays: [1, 2, 3, 4, 5],
  startTime: '09:00',
  endTime: '18:00',
  legalHolidayRest: false,
  customRestDays: [],
  maxAppointments: 10,
  advanceBookingHours: 24,
  isOpen: true,
  notificationSettings: {
    appointmentReminder: true,
    orderReminder: true,
    reviewReminder: true,
    notifyViaSms: false,
    notifyViaEmail: true
  }
}

const settingsAsync = createAsync(async () => {
  try {
    const result = await getMerchantSettings()
    return result
  } catch (error) {
    toast.error('获取店铺设置失败')
    return defaultSettings
  }
}, defaultSettings)

const merchantInfoAsync = createAsync(async () => {
  try {
    const result = await getMerchantInfo()
    return result
  } catch (error) {
    toast.error('获取商家信息失败')
    return null
  }
})

const settingsForm = computed(() => settingsAsync.data.value || defaultSettings)
const merchantInfo = computed(() => merchantInfoAsync.data.value)

const saving = ref(false)

const passwordDialogVisible = ref(false)
const phoneDialogVisible = ref(false)
const emailDialogVisible = ref(false)
const showPassword = ref(false)
const showNewPassword = ref(false)
const showConfirmPassword = ref(false)

const passwordForm = createForm({
  oldPassword: '',
  newPassword: '',
  confirmPassword: ''
})

const phoneForm = createForm({
  phone: '',
  verifyCode: ''
})

const emailForm = createForm({
  email: '',
  verifyCode: ''
})

const passwordLoading = ref(false)
const bindLoading = ref(false)
const verifyCodeSending = ref(false)
const verifyCodeCountdown = ref(0)
let verifyCodeTimer: ReturnType<typeof setInterval> | null = null

const verifyCodeText = computed(() => {
  if (verifyCodeCountdown.value > 0) {
    return `${verifyCodeCountdown.value}秒后重新发送`
  }
  return '发送验证码'
})

const passwordErrors = ref<Record<string, string>>({})
const phoneErrors = ref<Record<string, string>>({})
const emailErrors = ref<Record<string, string>>({})

const validatePasswordForm = () => {
  const errors: Record<string, string> = {}
  if (!passwordForm.formData.oldPassword) errors.oldPassword = '请输入原密码'
  if (!passwordForm.formData.newPassword) {
    errors.newPassword = '请输入新密码'
  } else if (passwordForm.formData.newPassword.length < 6) {
    errors.newPassword = '新密码长度不能少于6位'
  }
  if (!passwordForm.formData.confirmPassword) {
    errors.confirmPassword = '请再次输入新密码'
  } else if (passwordForm.formData.confirmPassword !== passwordForm.formData.newPassword) {
    errors.confirmPassword = '两次输入的密码不一致'
  }
  passwordErrors.value = errors
  return Object.keys(errors).length === 0
}

const validatePhoneForm = () => {
  const errors: Record<string, string> = {}
  if (!phoneForm.formData.phone) {
    errors.phone = '请输入手机号'
  } else if (!/^1[3-9]\d{9}$/.test(phoneForm.formData.phone)) {
    errors.phone = '请输入正确的手机号格式'
  }
  if (!phoneForm.formData.verifyCode) {
    errors.verifyCode = '请输入验证码'
  } else if (!/^\d{6}$/.test(phoneForm.formData.verifyCode)) {
    errors.verifyCode = '验证码为6位数字'
  }
  phoneErrors.value = errors
  return Object.keys(errors).length === 0
}

const validateEmailForm = () => {
  const errors: Record<string, string> = {}
  if (!emailForm.formData.email) {
    errors.email = '请输入邮箱'
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailForm.formData.email)) {
    errors.email = '请输入正确的邮箱格式'
  }
  if (!emailForm.formData.verifyCode) {
    errors.verifyCode = '请输入验证码'
  } else if (!/^\d{6}$/.test(emailForm.formData.verifyCode)) {
    errors.verifyCode = '验证码为6位数字'
  }
  emailErrors.value = errors
  return Object.keys(errors).length === 0
}

const fetchSettings = async () => {
  await settingsAsync.execute()
}

const fetchMerchantInfo = async () => {
  await merchantInfoAsync.execute()
}

const handleSave = async () => {
  saving.value = true
  try {
    await updateMerchantSettings(settingsForm.value)
    toast.success('保存成功')
  } catch (error) {
    toast.error('保存失败，请稍后重试')
  } finally {
    saving.value = false
  }
}

const openPasswordDialog = () => {
  passwordForm.reset()
  passwordErrors.value = {}
  passwordDialogVisible.value = true
}

const handleChangePassword = async () => {
  if (!validatePasswordForm()) return

  passwordLoading.value = true
  try {
    await changePassword({
      oldPassword: passwordForm.formData.oldPassword,
      newPassword: passwordForm.formData.newPassword
    })
    toast.success('密码修改成功')
    passwordDialogVisible.value = false
    passwordForm.reset()
  } catch (error) {
    toast.error('密码修改失败')
  } finally {
    passwordLoading.value = false
  }
}

const openPhoneDialog = () => {
  phoneForm.reset()
  phoneErrors.value = {}
  phoneDialogVisible.value = true
}

const handleSendVerifyCode = async (type: 'phone' | 'email') => {
  const form = type === 'phone' ? phoneForm : emailForm
  const fieldName = type === 'phone' ? 'phone' : 'email'
  const value = form.formData[fieldName]

  if (!value) {
    toast.warning(`请输入${type === 'phone' ? '手机号' : '邮箱'}`)
    return
  }

  if (type === 'email') {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      toast.warning('请输入正确的邮箱格式')
      return
    }
  }

  if (type === 'phone') {
    if (!/^1[3-9]\d{9}$/.test(value)) {
      toast.warning('请输入正确的手机号格式')
      return
    }
  }

  verifyCodeSending.value = true
  try {
    await sendVerifyCode(type, value)
    toast.success('验证码发送成功')

    verifyCodeCountdown.value = 60
    if (verifyCodeTimer) clearInterval(verifyCodeTimer)

    verifyCodeTimer = setInterval(() => {
      verifyCodeCountdown.value--
      if (verifyCodeCountdown.value <= 0) {
        if (verifyCodeTimer) clearInterval(verifyCodeTimer)
        verifyCodeTimer = null
      }
    }, 1000)
  } catch (error) {
    toast.error('验证码发送失败')
  } finally {
    verifyCodeSending.value = false
  }
}

const handleBindPhone = async () => {
  if (!validatePhoneForm()) return

  bindLoading.value = true
  try {
    await bindPhone({
      phone: phoneForm.formData.phone,
      verifyCode: phoneForm.formData.verifyCode
    })
    toast.success('手机号绑定成功')
    phoneDialogVisible.value = false
    phoneForm.reset()
    fetchMerchantInfo()
  } catch (error) {
    toast.error('手机号绑定失败')
  } finally {
    bindLoading.value = false
  }
}

const openEmailDialog = () => {
  emailForm.reset()
  emailErrors.value = {}
  emailDialogVisible.value = true
}

const handleBindEmail = async () => {
  if (!validateEmailForm()) return

  bindLoading.value = true
  try {
    await bindEmail({
      email: emailForm.formData.email,
      verifyCode: emailForm.formData.verifyCode
    })
    toast.success('邮箱绑定成功')
    emailDialogVisible.value = false
    emailForm.reset()
    fetchMerchantInfo()
  } catch (error) {
    toast.error('邮箱绑定失败')
  } finally {
    bindLoading.value = false
  }
}

const getStatusType = (status: string) => {
  const statusMap: Record<string, 'default' | 'success' | 'warning' | 'destructive' | 'secondary'> = {
    pending: 'warning',
    approved: 'success',
    rejected: 'destructive'
  }
  return statusMap[status] || 'secondary'
}

const getStatusText = (status: string) => {
  const statusMap: Record<string, string> = {
    pending: '待审核',
    approved: '已通过',
    rejected: '已拒绝'
  }
  return statusMap[status] || status
}

const formatDate = (dateStr: string) => {
  if (!dateStr) return '-'
  const date = new Date(dateStr)
  return date.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

const toggleDay = (dayValue: number) => {
  const days = [...(settingsForm.value.businessDays || [])]
  const index = days.indexOf(dayValue)
  if (index === -1) {
    days.push(dayValue)
  } else {
    days.splice(index, 1)
  }
  settingsForm.value.businessDays = days
}

onMounted(() => {
  fetchMerchantInfo()
  fetchSettings()
})

onUnmounted(() => {
  if (verifyCodeTimer) {
    clearInterval(verifyCodeTimer)
    verifyCodeTimer = null
  }
})

    return { __jsx: () => (
<div className={"vs-uco8ty shop-settings"}><div className={"page-header"}><h2 className={"page-title"}>店铺设置</h2></div>
<div className={"mb-4 border-b border-gray-200"}><div className={"flex gap-4"}>{([
            { value: 'info', label: '店铺信息', icon: Shop },
            { value: 'business', label: '营业设置', icon: Clock },
            { value: 'notification', label: '通知设置', icon: Bell },
            { value: 'security', label: '账户安全', icon: Lock }
          ])?.map((tab) => (<button key={tab.value} onClick={(e) => { activeTab.value = tab.value }} className={cn("px-4 py-3 text-sm font-medium transition-colors relative border-b-2", activeTab.value === tab.value ? 'text-primary border-primary' : 'text-gray-500 hover:text-gray-700 border-transparent')}><DynamicComponent className={"inline-block w-4 h-4 mr-1"} is={tab.icon} />
 
{tab.label}</button>))}</div></div>
<div ><Card className={"info-card"}><CardHeader ><CardTitle >基本信息</CardTitle></CardHeader>
<CardContent ><div className={"flex justify-center py-8"}><div className={"animate-spin rounded-full h-8 w-8 border-b-2 border-primary"} /></div>
null
null</CardContent></Card></div>
null
null
null
<Dialog ><DialogContent className={"sm:max-w-[450px]"}><DialogHeader ><DialogTitle >修改密码</DialogTitle></DialogHeader>
<div className={"space-y-4"}><div className={"space-y-2"}><Label htmlFor={"oldPassword"}>原密码</Label>
<div className={"relative"}><Input id={"oldPassword"} type={showPassword.value ? 'text' : 'password'} placeholder={"请输入原密码"} className={cn("", { 'border-red-500': passwordErrors.value?.oldPassword })} />
<button className={"absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"} type={"button"} onClick={(e) => { showPassword.value = !showPassword.value }}><Eye className={"h-4 w-4"} />
null</button></div>
<p className={"text-sm text-red-500"}>{passwordErrors.value?.oldPassword}</p></div>
<div className={"space-y-2"}><Label htmlFor={"newPassword"}>新密码</Label>
<div className={"relative"}><Input id={"newPassword"} type={showNewPassword.value ? 'text' : 'password'} placeholder={"请输入新密码（至少6位）"} className={cn("", { 'border-red-500': passwordErrors.value?.newPassword })} />
<button className={"absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"} type={"button"} onClick={(e) => { showNewPassword.value = !showNewPassword.value }}><Eye className={"h-4 w-4"} />
null</button></div>
<p className={"text-sm text-red-500"}>{passwordErrors.value?.newPassword}</p></div>
<div className={"space-y-2"}><Label htmlFor={"confirmPassword"}>确认密码</Label>
<div className={"relative"}><Input id={"confirmPassword"} type={showConfirmPassword.value ? 'text' : 'password'} placeholder={"请再次输入新密码"} className={cn("", { 'border-red-500': passwordErrors.value?.confirmPassword })} />
<button className={"absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"} type={"button"} onClick={(e) => { showConfirmPassword.value = !showConfirmPassword.value }}><Eye className={"h-4 w-4"} />
null</button></div>
<p className={"text-sm text-red-500"}>{passwordErrors.value?.confirmPassword}</p></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { passwordDialogVisible.value = false }}>取消</Button>
<Button variant={"default"} loading={passwordLoading.value} onClick={handleChangePassword}> 确认修改 </Button></DialogFooter></DialogContent></Dialog>
<Dialog ><DialogContent className={"sm:max-w-[450px]"}><DialogHeader ><DialogTitle >绑定手机号</DialogTitle></DialogHeader>
<div className={"space-y-4"}><div className={"space-y-2"}><Label htmlFor={"phone"}>新手机号</Label>
<Input id={"phone"} placeholder={"请输入手机号"} className={cn("", { 'border-red-500': phoneErrors.value?.phone })} />
<p className={"text-sm text-red-500"}>{phoneErrors.value?.phone}</p></div>
<div className={"space-y-2"}><Label htmlFor={"phoneCode"}>验证码</Label>
<div className={"flex gap-2"}><Input id={"phoneCode"} placeholder={"请输入验证码"} maxLength={"6"} className={cn("flex-1", { 'border-red-500': phoneErrors.value?.verifyCode })} />
<Button variant={"outline"} disabled={verifyCodeSending.value || verifyCodeCountdown.value > 0} onClick={(e) => { handleSendVerifyCode('phone') }}>{verifyCodeText.value}</Button></div>
<p className={"text-sm text-red-500"}>{phoneErrors.value?.verifyCode}</p></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { phoneDialogVisible.value = false }}>取消</Button>
<Button variant={"default"} loading={bindLoading.value} onClick={handleBindPhone}> 确认绑定 </Button></DialogFooter></DialogContent></Dialog>
<Dialog ><DialogContent className={"sm:max-w-[450px]"}><DialogHeader ><DialogTitle >绑定邮箱</DialogTitle></DialogHeader>
<div className={"space-y-4"}><div className={"space-y-2"}><Label htmlFor={"email"}>新邮箱</Label>
<Input id={"email"} placeholder={"请输入邮箱"} className={cn("", { 'border-red-500': emailErrors.value?.email })} />
<p className={"text-sm text-red-500"}>{emailErrors.value?.email}</p></div>
<div className={"space-y-2"}><Label htmlFor={"emailCode"}>验证码</Label>
<div className={"flex gap-2"}><Input id={"emailCode"} placeholder={"请输入验证码"} maxLength={"6"} className={cn("flex-1", { 'border-red-500': emailErrors.value?.verifyCode })} />
<Button variant={"outline"} disabled={verifyCodeSending.value || verifyCodeCountdown.value > 0} onClick={(e) => { handleSendVerifyCode('email') }}>{verifyCodeText.value}</Button></div>
<p className={"text-sm text-red-500"}>{emailErrors.value?.verifyCode}</p></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { emailDialogVisible.value = false }}>取消</Button>
<Button variant={"default"} loading={bindLoading.value} onClick={handleBindEmail}> 确认绑定 </Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}

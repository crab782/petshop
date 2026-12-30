// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/platform-settings/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { DynamicComponent, RouterLinkCompat } from '@/migration/compat/jsx'
import { ref, reactive, onMounted } from '@/migration/compat'
import { toast } from 'sonner'
import {
  getPlatformSettings,
  updatePlatformSetting,
  resetPlatformSetting,
  type PlatformSetting
} from '@/api/admin/platformSetting'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { RefreshCw, Save, Globe, Shield, Bell, Settings, Mail, DollarSign, Clock, UserCheck } from '@/migration/compat/icons'
import { defineOptions } from '@/migration/compat'


export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
defineOptions({ name: 'PlatformSettings' })

const loading = ref(false)
const submitting = ref(false)
const activeTab = ref('base')

const settingFormData = reactive<Record<string, Partial<PlatformSetting>>>({})
const formErrors = ref<Record<string, string>>({})

const tabConfig = [
  { key: 'base', label: '基础设置', icon: Settings },
  { key: 'security', label: '安全设置', icon: Shield },
  { key: 'notification', label: '通知设置', icon: Bell },
  { key: 'payment', label: '支付设置', icon: DollarSign },
  { key: 'user', label: '用户设置', icon: UserCheck }
]

const settingFieldMap: Record<string, string[]> = {
  base: ['platform_name', 'platform_description', 'platform_logo', 'platform_website', 'contact_email', 'contact_phone'],
  security: ['max_login_attempts', 'session_timeout', 'password_min_length', 'require_two_factor', 'enable_ip_whitelist', 'allowed_ips'],
  notification: ['enable_email_notification', 'enable_sms_notification', 'enable_system_notification', 'notification_email', 'notification_sms'],
  payment: ['payment_timeout', 'min_withdraw_amount', 'max_withdraw_amount', 'withdraw_fee_rate', 'enable_auto_refund'],
  user: ['enable_user_register', 'require_email_verify', 'require_phone_verify', 'default_user_status', 'max_login_devices', 'user_agreement_url']
}

const getFieldData = (fieldKey: string) => {
  return settingFormData[fieldKey] || { value: '' }
}

const getFieldId = (fieldKey: string) => {
  return settingFormData[fieldKey]?.id || 0
}

const validateBooleanField = (value: any): boolean => {
  return value === true || value === false || value === 'true' || value === 'false' || value === 1 || value === 0
}

const convertToBoolean = (value: any): boolean => {
  if (typeof value === 'boolean') return value
  if (value === 'true' || value === 1) return true
  return false
}

const validateForm = (fields: string[]) => {
  formErrors.value = {}
  for (const field of fields) {
    const data = getFieldData(field)
    if (!data) continue
    if (!data.value && data.value !== 0 && data.value !== false) {
      formErrors.value[field] = '该字段不能为空'
    }
    if (field === 'contact_email' && data.value && !String(data.value).includes('@')) {
      formErrors.value[field] = '请输入有效的邮箱地址'
    }
    if ((field === 'max_login_attempts' || field === 'session_timeout' || field === 'password_min_length') && data.value) {
      if (isNaN(Number(data.value))) {
        formErrors.value[field] = '请输入有效的数字'
      }
    }
  }
  return Object.keys(formErrors.value).length === 0
}

const loadSettings = async () => {
  loading.value = true
  try {
    const data = await getPlatformSettings()
    data.forEach((item: PlatformSetting) => {
      settingFormData[item.settingKey] = { ...item }
    })
  } catch {
    toast.error('加载平台设置失败')
  } finally {
    loading.value = false
  }
}

const handleSubmit = async (fields: string[]) => {
  if (!validateForm(fields)) return

  submitting.value = true
  try {
    for (const field of fields) {
      const data = getFieldData(field)
      if (!data || !data.id) continue
      await updatePlatformSetting(data.id, { settingValue: data.value })
    }
    toast.success('保存成功')
    loadSettings()
  } catch {
    toast.error('保存失败')
  } finally {
    submitting.value = false
  }
}

const handleReset = async (fields: string[]) => {
  try {
    for (const field of fields) {
      const data = getFieldData(field)
      if (!data || !data.id) continue
      await resetPlatformSetting(data.id)
    }
    toast.success('重置成功')
    loadSettings()
  } catch {
    toast.error('重置失败')
  }
}

onMounted(() => {
  loadSettings()
})

    return { __jsx: () => (
<div className={"vs-txnl00 p-6 space-y-6"}><nav className={"flex text-sm text-muted-foreground mb-4"}><RouterLinkCompat className={"hover:text-foreground"} to={"/admin/dashboard"}>首页</RouterLinkCompat>
<span className={"mx-2"}>/</span>
<span className={"text-foreground font-medium"}>平台设置</span></nav>
<Card loading={loading.value}><CardHeader ><CardTitle >平台设置管理</CardTitle></CardHeader>
<CardContent ><Tabs value={activeTab.value} onValueChange={(v) => { activeTab.value = v }}><TabsList >{(tabConfig)?.map((tab) => (<TabsTrigger key={tab.key} value={tab.key}><DynamicComponent className={"mr-2 h-4 w-4"} is={tab.icon} />
 
{tab.label}</TabsTrigger>))}</TabsList>
<TabsContent className={"mt-6"} value={"base"}><div className={"space-y-6"}><div className={"space-y-2"}><Label >平台名称</Label>
<Input value={settingFormData['platform_name']!.value ?? ''} onChange={(e) => { settingFormData['platform_name']!.value = e.target?.value ?? e }} placeholder={"请输入平台名称"} maxLength={"100"} />
{formErrors.value['platform_name'] ? (<p className={"text-sm text-destructive"}>{formErrors.value['platform_name']}</p>) : null}</div>
<div className={"space-y-2"}><Label >平台描述</Label>
<textarea className={"flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"} value={settingFormData['platform_description']!.value ?? ''} onChange={(e) => { settingFormData['platform_description']!.value = e.target.value }} placeholder={"请输入平台描述"} rows={"3"} /></div>
<div className={"space-y-2"}><Label >平台 Logo</Label>
<Input value={settingFormData['platform_logo']!.value ?? ''} onChange={(e) => { settingFormData['platform_logo']!.value = e.target?.value ?? e }} placeholder={"请输入平台 Logo URL"} maxLength={"500"} /></div>
<div className={"space-y-2"}><Label >官方网站</Label>
<Input value={settingFormData['platform_website']!.value ?? ''} onChange={(e) => { settingFormData['platform_website']!.value = e.target?.value ?? e }} placeholder={"请输入平台官网地址"} maxLength={"500"} /></div>
<div className={"grid grid-cols-2 gap-4"}><div className={"space-y-2"}><Label >联系邮箱</Label>
<Input value={settingFormData['contact_email']!.value ?? ''} onChange={(e) => { settingFormData['contact_email']!.value = e.target?.value ?? e }} placeholder={"请输入联系邮箱"} type={"email"} maxLength={"100"} />
{formErrors.value['contact_email'] ? (<p className={"text-sm text-destructive"}>{formErrors.value['contact_email']}</p>) : null}</div>
<div className={"space-y-2"}><Label >联系电话</Label>
<Input value={settingFormData['contact_phone']!.value ?? ''} onChange={(e) => { settingFormData['contact_phone']!.value = e.target?.value ?? e }} placeholder={"请输入联系电话"} maxLength={"20"} /></div></div>
<div className={"flex justify-end gap-4 pt-6 border-t"}><Button variant={"outline"} onClick={(e) => { handleReset(settingFieldMap['base']) }} disabled={submitting.value}>重置默认</Button>
<Button onClick={(e) => { handleSubmit(settingFieldMap['base']) }} disabled={submitting.value}>保存设置</Button></div></div></TabsContent>
<TabsContent className={"mt-6"} value={"security"}><div className={"space-y-6"}><div className={"grid grid-cols-3 gap-4"}><div className={"space-y-2"}><Label >最大登录尝试次数</Label>
<Input value={settingFormData['max_login_attempts']!.value ?? ''} onChange={(e) => { settingFormData['max_login_attempts']!.value = e.target?.value ?? e }} type={"number"} placeholder={"例如：5"} min={1} max={10} />
{formErrors.value['max_login_attempts'] ? (<p className={"text-sm text-destructive"}>{formErrors.value['max_login_attempts']}</p>) : null}</div>
<div className={"space-y-2"}><Label >会话超时时间（分钟）</Label>
<Input value={settingFormData['session_timeout']!.value ?? ''} onChange={(e) => { settingFormData['session_timeout']!.value = e.target?.value ?? e }} type={"number"} placeholder={"例如：30"} min={1} />
{formErrors.value['session_timeout'] ? (<p className={"text-sm text-destructive"}>{formErrors.value['session_timeout']}</p>) : null}</div>
<div className={"space-y-2"}><Label >密码最小长度</Label>
<Input value={settingFormData['password_min_length']!.value ?? ''} onChange={(e) => { settingFormData['password_min_length']!.value = e.target?.value ?? e }} type={"number"} placeholder={"例如：8"} min={6} max={32} />
{formErrors.value['password_min_length'] ? (<p className={"text-sm text-destructive"}>{formErrors.value['password_min_length']}</p>) : null}</div></div>
<div className={"space-y-4"}><div className={"flex items-center justify-between"}><div ><Label className={"text-base"}>双重认证</Label>
<p className={"text-sm text-muted-foreground mt-1"}>开启后用户登录时需要输入验证码</p></div>
<Switch modelValue={settingFormData['require_two_factor']!.value} onUpdate={(v) => { settingFormData['require_two_factor']!.value = v }} /></div>
<div className={"flex items-center justify-between"}><div ><Label className={"text-base"}>IP 白名单</Label>
<p className={"text-sm text-muted-foreground mt-1"}>开启后仅允许白名单内的 IP 访问后台</p></div>
<Switch modelValue={settingFormData['enable_ip_whitelist']!.value} onUpdate={(v) => { settingFormData['enable_ip_whitelist']!.value = v }} /></div></div>
<div className={"space-y-2"}><Label >允许的 IP 列表</Label>
<textarea className={"flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 font-mono"} value={settingFormData['allowed_ips']!.value ?? ''} onChange={(e) => { settingFormData['allowed_ips']!.value = e.target.value }} placeholder={"每行一个 IP 地址，例如：\n192.168.1.100\n192.168.1.101"} rows={"4"} /></div>
<div className={"flex justify-end gap-4 pt-6 border-t"}><Button variant={"outline"} onClick={(e) => { handleReset(settingFieldMap['security']) }} disabled={submitting.value}>重置默认</Button>
<Button onClick={(e) => { handleSubmit(settingFieldMap['security']) }} disabled={submitting.value}>保存设置</Button></div></div></TabsContent>
<TabsContent className={"mt-6"} value={"notification"}><div className={"space-y-6"}><div className={"space-y-4"}><div className={"flex items-center justify-between"}><div ><Label className={"text-base"}>邮件通知</Label>
<p className={"text-sm text-muted-foreground mt-1"}>开启后系统将通过邮件发送通知</p></div>
<Switch modelValue={settingFormData['enable_email_notification']!.value} onUpdate={(v) => { settingFormData['enable_email_notification']!.value = v }} /></div>
<div className={"flex items-center justify-between"}><div ><Label className={"text-base"}>短信通知</Label>
<p className={"text-sm text-muted-foreground mt-1"}>开启后系统将通过短信发送通知</p></div>
<Switch modelValue={settingFormData['enable_sms_notification']!.value} onUpdate={(v) => { settingFormData['enable_sms_notification']!.value = v }} /></div>
<div className={"flex items-center justify-between"}><div ><Label className={"text-base"}>系统通知</Label>
<p className={"text-sm text-muted-foreground mt-1"}>开启后系统将在站内发送通知</p></div>
<Switch modelValue={settingFormData['enable_system_notification']!.value} onUpdate={(v) => { settingFormData['enable_system_notification']!.value = v }} /></div></div>
<div className={"space-y-2"}><Label >通知邮箱</Label>
<Input value={settingFormData['notification_email']!.value ?? ''} onChange={(e) => { settingFormData['notification_email']!.value = e.target?.value ?? e }} placeholder={"请输入通知邮箱"} type={"email"} maxLength={"100"} /></div>
<div className={"space-y-2"}><Label >通知手机号</Label>
<Input value={settingFormData['notification_sms']!.value ?? ''} onChange={(e) => { settingFormData['notification_sms']!.value = e.target?.value ?? e }} placeholder={"请输入通知手机号"} maxLength={"20"} /></div>
<div className={"flex justify-end gap-4 pt-6 border-t"}><Button variant={"outline"} onClick={(e) => { handleReset(settingFieldMap['notification']) }} disabled={submitting.value}>重置默认</Button>
<Button onClick={(e) => { handleSubmit(settingFieldMap['notification']) }} disabled={submitting.value}>保存设置</Button></div></div></TabsContent>
<TabsContent className={"mt-6"} value={"payment"}><div className={"space-y-6"}><div className={"grid grid-cols-2 gap-4"}><div className={"space-y-2"}><Label >支付超时时间（分钟）</Label>
<Input value={settingFormData['payment_timeout']!.value ?? ''} onChange={(e) => { settingFormData['payment_timeout']!.value = e.target?.value ?? e }} type={"number"} placeholder={"例如：30"} min={1} /></div>
<div className={"space-y-2"}><Label >最小提现金额</Label>
<div className={"flex items-center gap-2"}><Input className={"flex-1"} value={settingFormData['min_withdraw_amount']!.value ?? ''} onChange={(e) => { settingFormData['min_withdraw_amount']!.value = e.target?.value ?? e }} type={"number"} placeholder={"例如：10"} min={0} step={"0.01"} />
<span className={"text-sm text-muted-foreground"}>元</span></div></div></div>
<div className={"grid grid-cols-2 gap-4"}><div className={"space-y-2"}><Label >最大提现金额</Label>
<div className={"flex items-center gap-2"}><Input className={"flex-1"} value={settingFormData['max_withdraw_amount']!.value ?? ''} onChange={(e) => { settingFormData['max_withdraw_amount']!.value = e.target?.value ?? e }} type={"number"} placeholder={"例如：10000"} min={0} step={"0.01"} />
<span className={"text-sm text-muted-foreground"}>元</span></div></div>
<div className={"space-y-2"}><Label >提现手续费率</Label>
<div className={"flex items-center gap-2"}><Input className={"flex-1"} value={settingFormData['withdraw_fee_rate']!.value ?? ''} onChange={(e) => { settingFormData['withdraw_fee_rate']!.value = e.target?.value ?? e }} type={"number"} placeholder={"例如：0.01"} min={0} max={1} step={"0.001"} />
<span className={"text-sm text-muted-foreground"}>（1% = 0.01）</span></div></div></div>
<div className={"flex items-center justify-between"}><div ><Label className={"text-base"}>自动退款</Label>
<p className={"text-sm text-muted-foreground mt-1"}>开启后订单取消将自动退款</p></div>
<Switch modelValue={settingFormData['enable_auto_refund']!.value} onUpdate={(v) => { settingFormData['enable_auto_refund']!.value = v }} /></div>
<div className={"flex justify-end gap-4 pt-6 border-t"}><Button variant={"outline"} onClick={(e) => { handleReset(settingFieldMap['payment']) }} disabled={submitting.value}>重置默认</Button>
<Button onClick={(e) => { handleSubmit(settingFieldMap['payment']) }} disabled={submitting.value}>保存设置</Button></div></div></TabsContent>
<TabsContent className={"mt-6"} value={"user"}><div className={"space-y-6"}><div className={"space-y-4"}><div className={"flex items-center justify-between"}><div ><Label className={"text-base"}>用户注册</Label>
<p className={"text-sm text-muted-foreground mt-1"}>开启后允许新用户注册</p></div>
<Switch modelValue={settingFormData['enable_user_register']!.value} onUpdate={(v) => { settingFormData['enable_user_register']!.value = v }} /></div>
<div className={"flex items-center justify-between"}><div ><Label className={"text-base"}>邮箱验证</Label>
<p className={"text-sm text-muted-foreground mt-1"}>开启后注册时需要验证邮箱</p></div>
<Switch modelValue={settingFormData['require_email_verify']!.value} onUpdate={(v) => { settingFormData['require_email_verify']!.value = v }} /></div>
<div className={"flex items-center justify-between"}><div ><Label className={"text-base"}>手机验证</Label>
<p className={"text-sm text-muted-foreground mt-1"}>开启后注册时需要验证手机</p></div>
<Switch modelValue={settingFormData['require_phone_verify']!.value} onUpdate={(v) => { settingFormData['require_phone_verify']!.value = v }} /></div></div>
<div className={"grid grid-cols-2 gap-4"}><div className={"space-y-2"}><Label >默认用户状态</Label>
<Input value={settingFormData['default_user_status']!.value ?? ''} onChange={(e) => { settingFormData['default_user_status']!.value = e.target?.value ?? e }} placeholder={"例如：active"} maxLength={"20"} /></div>
<div className={"space-y-2"}><Label >最大登录设备数</Label>
<Input value={settingFormData['max_login_devices']!.value ?? ''} onChange={(e) => { settingFormData['max_login_devices']!.value = e.target?.value ?? e }} type={"number"} placeholder={"例如：3"} min={1} max={10} /></div></div>
<div className={"space-y-2"}><Label >用户协议地址</Label>
<Input value={settingFormData['user_agreement_url']!.value ?? ''} onChange={(e) => { settingFormData['user_agreement_url']!.value = e.target?.value ?? e }} placeholder={"请输入用户协议 URL"} maxLength={"500"} /></div>
<div className={"flex justify-end gap-4 pt-6 border-t"}><Button variant={"outline"} onClick={(e) => { handleReset(settingFieldMap['user']) }} disabled={submitting.value}>重置默认</Button>
<Button onClick={(e) => { handleSubmit(settingFieldMap['user']) }} disabled={submitting.value}>保存设置</Button></div></div></TabsContent></Tabs></CardContent></Card></div>
    ) }
  })
  return __vm.__jsx()
}

// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/admin-system/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, reactive } from '@/migration/compat'
import { toast } from 'sonner'
import { Check, Upload, Home, ChevronRight, Save } from '@/migration/compat/icons'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card } from '@/components/ui/card'
import { CardContent } from '@/components/ui/card'
import { CardHeader } from '@/components/ui/card'
import { CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { RouterLinkCompat } from '@/migration/compat/jsx'
import { defineOptions } from '@/migration/compat'



export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
defineOptions({
  name: 'AdminSystem'
})

const loading = ref(false)
const submitting = ref(false)

const basicForm = reactive({
  siteName: '宠物服务平台',
  siteDescription: '专业的宠物服务预约平台',
  siteLogo: '',
  contactEmail: 'admin@example.com',
  contactPhone: '400-888-8888',
  icpNumber: '京ICP备XXXXXXXX号',
  copyright: '© 2024 宠物服务平台 版权所有'
})

const emailForm = reactive({
  smtpHost: 'smtp.example.com',
  smtpPort: 465,
  smtpUsername: 'noreply@example.com',
  smtpPassword: '',
  fromEmail: 'noreply@example.com',
  fromName: '宠物服务平台',
  encryption: 'ssl',
  isEnabled: false
})

const smsForm = reactive({
  provider: 'aliyun',
  accessKeyId: '',
  accessKeySecret: '',
  signName: '宠物服务平台',
  isEnabled: false
})

const paymentForm = reactive({
  alipayEnabled: false,
  alipayAppId: '',
  alipayPrivateKey: '',
  alipayPublicKey: '',
  wechatEnabled: false,
  wechatMchId: '',
  wechatApiKey: '',
  wechatCertPath: '',
  wechatKeyPath: ''
})

const activeTab = ref('basic')

const tabs = [
  { value: 'basic', label: '基本设置' },
  { value: 'email', label: '邮件设置' },
  { value: 'sms', label: '短信设置' },
  { value: 'payment', label: '支付设置' }
]

const handleSubmit = async () => {
  submitting.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 500))
    toast.success('保存成功')
  } catch {
    toast.error('保存失败')
  } finally {
    submitting.value = false
  }
}

const handleLogoUpload = () => {
  toast.info('Logo上传功能开发中')
}

    return { __jsx: () => (
<div className={"vs-uvbas0 space-y-6"}><nav className={"flex items-center space-x-2 text-sm text-muted-foreground"}><RouterLinkCompat className={"flex items-center hover:text-foreground"} to={"/admin/dashboard"}><Home className={"h-4 w-4"} /></RouterLinkCompat>
<ChevronRight className={"h-4 w-4"} />
<span className={"text-foreground"}>系统设置</span></nav>
<Card ><CardHeader ><CardTitle >系统设置</CardTitle></CardHeader>
<CardContent ><div className={"border-b mb-6"}><nav className={"flex space-x-8 -mb-px"}>{(tabs)?.map((tab) => (<button key={tab.value} onClick={(e) => { activeTab.value = tab.value }} className={cn("", [
                'py-3 px-1 border-b-2 font-medium text-sm transition-colors',
                activeTab.value === tab.value
                  ? 'border-primary text-primary'
                  : 'border-transparent text-muted-foreground hover:text-foreground hover:border-muted-foreground'
              ])}>{tab.label}</button>))}</nav></div>
<div className={"space-y-6 max-w-[700px]"}><div className={"space-y-2"}><Label htmlFor={"siteName"}>网站名称 
<span className={"text-red-500"}>*</span></Label>
<Input id={"siteName"} value={basicForm.siteName ?? ''} onChange={(e) => { basicForm.siteName = e.target?.value ?? e }} placeholder={"请输入网站名称"} maxLength={"100"} />
<p className={"text-xs text-muted-foreground"}>{basicForm.siteName.length}
/100</p></div>
<div className={"space-y-2"}><Label htmlFor={"siteDescription"}>网站描述</Label>
<textarea className={"flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"} id={"siteDescription"} value={basicForm.siteDescription ?? ''} onChange={(e) => { basicForm.siteDescription = e.target.value }} placeholder={"请输入网站描述"} rows={"3"} maxLength={"500"} />
<p className={"text-xs text-muted-foreground"}>{basicForm.siteDescription.length}
/500</p></div>
<div className={"space-y-2"}><Label htmlFor={"siteLogo"}>网站Logo</Label>
<div className={"flex gap-3"}><Input className={"flex-1"} id={"siteLogo"} value={basicForm.siteLogo ?? ''} onChange={(e) => { basicForm.siteLogo = e.target?.value ?? e }} placeholder={"请输入Logo URL或点击上传"} />
<Button type={"button"} onClick={handleLogoUpload}><Upload className={"h-4 w-4 mr-2"} />
 上传 </Button></div>
{basicForm.siteLogo ? (<div className={"mt-2 p-2.5 border border-dashed rounded-md inline-block"}><img className={"max-w-[200px] max-h-[80px] object-contain"} src={basicForm.siteLogo} alt={"Logo"} /></div>) : null}</div>
<div className={"space-y-2"}><Label htmlFor={"contactEmail"}>联系邮箱 
<span className={"text-red-500"}>*</span></Label>
<Input id={"contactEmail"} value={basicForm.contactEmail ?? ''} onChange={(e) => { basicForm.contactEmail = e.target?.value ?? e }} placeholder={"请输入联系邮箱"} maxLength={"100"} /></div>
<div className={"space-y-2"}><Label htmlFor={"contactPhone"}>联系电话 
<span className={"text-red-500"}>*</span></Label>
<Input id={"contactPhone"} value={basicForm.contactPhone ?? ''} onChange={(e) => { basicForm.contactPhone = e.target?.value ?? e }} placeholder={"请输入联系电话"} maxLength={"20"} /></div>
<div className={"space-y-2"}><Label htmlFor={"icpNumber"}>ICP备案号</Label>
<Input id={"icpNumber"} value={basicForm.icpNumber ?? ''} onChange={(e) => { basicForm.icpNumber = e.target?.value ?? e }} placeholder={"请输入ICP备案号"} maxLength={"50"} /></div>
<div className={"space-y-2"}><Label htmlFor={"copyright"}>版权信息</Label>
<Input id={"copyright"} value={basicForm.copyright ?? ''} onChange={(e) => { basicForm.copyright = e.target?.value ?? e }} placeholder={"请输入版权信息"} maxLength={"200"} /></div></div>
<div className={"space-y-6 max-w-[700px]"}><div className={"flex items-center justify-between"}><Label >启用邮件服务</Label>
<button type={"button"} role={"switch"} ariaChecked={emailForm.isEnabled} onClick={(e) => { emailForm.isEnabled = !emailForm.isEnabled }} className={cn("", [
                'relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
                emailForm.isEnabled ? 'bg-primary' : 'bg-input'
              ])}><span className={cn("", [
                  'pointer-events-none block h-5 w-5 rounded-full bg-background shadow-lg ring-0 transition-transform',
                  emailForm.isEnabled ? 'translate-x-5' : 'translate-x-0'
                ])} /></button></div>
<div className={"space-y-2"}><Label htmlFor={"smtpHost"}>SMTP服务器 
<span className={"text-red-500"}>*</span></Label>
<Input id={"smtpHost"} value={emailForm.smtpHost ?? ''} onChange={(e) => { emailForm.smtpHost = e.target?.value ?? e }} placeholder={"如: smtp.gmail.com"} disabled={!emailForm.isEnabled} /></div>
<div className={"space-y-2"}><Label htmlFor={"smtpPort"}>SMTP端口 
<span className={"text-red-500"}>*</span></Label>
<Input className={"w-[150px]"} id={"smtpPort"} value={emailForm.smtpPort ?? ''} onChange={(e) => { emailForm.smtpPort = e.target?.value ?? e }} type={"number"} placeholder={"端口"} disabled={!emailForm.isEnabled} /></div>
<div className={"space-y-2"}><Label >加密方式</Label>
<div className={"flex rounded-lg border border-input p-1 w-fit"}>{([
                  { value: 'ssl', label: 'SSL' },
                  { value: 'tls', label: 'TLS' },
                  { value: 'none', label: '无' }
                ])?.map((option) => (<button key={option.value} type={"button"} disabled={!emailForm.isEnabled} onClick={(e) => { emailForm.encryption = option.value }} className={cn("", [
                  'px-4 py-1.5 text-sm rounded-md transition-colors',
                  emailForm.encryption === option.value
                    ? 'bg-primary text-primary-foreground'
                    : 'hover:bg-accent hover:text-accent-foreground',
                  !emailForm.isEnabled && 'opacity-50 cursor-not-allowed'
                ])}>{option.label}</button>))}</div></div>
<div className={"space-y-2"}><Label htmlFor={"smtpUsername"}>SMTP用户名 
<span className={"text-red-500"}>*</span></Label>
<Input id={"smtpUsername"} value={emailForm.smtpUsername ?? ''} onChange={(e) => { emailForm.smtpUsername = e.target?.value ?? e }} placeholder={"请输入SMTP用户名"} disabled={!emailForm.isEnabled} /></div>
<div className={"space-y-2"}><Label htmlFor={"smtpPassword"}>SMTP密码</Label>
<Input id={"smtpPassword"} value={emailForm.smtpPassword ?? ''} onChange={(e) => { emailForm.smtpPassword = e.target?.value ?? e }} type={"password"} placeholder={"请输入SMTP密码（留空则不修改）"} disabled={!emailForm.isEnabled} /></div>
<div className={"space-y-2"}><Label htmlFor={"fromEmail"}>发件人邮箱</Label>
<Input id={"fromEmail"} value={emailForm.fromEmail ?? ''} onChange={(e) => { emailForm.fromEmail = e.target?.value ?? e }} placeholder={"请输入发件人邮箱"} disabled={!emailForm.isEnabled} /></div>
<div className={"space-y-2"}><Label htmlFor={"fromName"}>发件人名称</Label>
<Input id={"fromName"} value={emailForm.fromName ?? ''} onChange={(e) => { emailForm.fromName = e.target?.value ?? e }} placeholder={"请输入发件人名称"} disabled={!emailForm.isEnabled} /></div></div>
<div className={"space-y-6 max-w-[700px]"}><div className={"flex items-center justify-between"}><Label >启用短信服务</Label>
<button type={"button"} role={"switch"} ariaChecked={smsForm.isEnabled} onClick={(e) => { smsForm.isEnabled = !smsForm.isEnabled }} className={cn("", [
                'relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
                smsForm.isEnabled ? 'bg-primary' : 'bg-input'
              ])}><span className={cn("", [
                  'pointer-events-none block h-5 w-5 rounded-full bg-background shadow-lg ring-0 transition-transform',
                  smsForm.isEnabled ? 'translate-x-5' : 'translate-x-0'
                ])} /></button></div>
<div className={"space-y-2"}><Label >短信平台</Label>
<div className={"flex rounded-lg border border-input p-1 w-fit"}>{([
                  { value: 'aliyun', label: '阿里云' },
                  { value: 'tencent', label: '腾讯云' },
                  { value: 'huawei', label: '华为云' }
                ])?.map((option) => (<button key={option.value} type={"button"} disabled={!smsForm.isEnabled} onClick={(e) => { smsForm.provider = option.value }} className={cn("", [
                  'px-4 py-1.5 text-sm rounded-md transition-colors',
                  smsForm.provider === option.value
                    ? 'bg-primary text-primary-foreground'
                    : 'hover:bg-accent hover:text-accent-foreground',
                  !smsForm.isEnabled && 'opacity-50 cursor-not-allowed'
                ])}>{option.label}</button>))}</div></div>
<div className={"space-y-2"}><Label htmlFor={"accessKeyId"}>AccessKey ID 
<span className={"text-red-500"}>*</span></Label>
<Input id={"accessKeyId"} value={smsForm.accessKeyId ?? ''} onChange={(e) => { smsForm.accessKeyId = e.target?.value ?? e }} placeholder={"请输入AccessKey ID"} disabled={!smsForm.isEnabled} /></div>
<div className={"space-y-2"}><Label htmlFor={"accessKeySecret"}>AccessKey Secret 
<span className={"text-red-500"}>*</span></Label>
<Input id={"accessKeySecret"} value={smsForm.accessKeySecret ?? ''} onChange={(e) => { smsForm.accessKeySecret = e.target?.value ?? e }} type={"password"} placeholder={"请输入AccessKey Secret"} disabled={!smsForm.isEnabled} /></div>
<div className={"space-y-2"}><Label htmlFor={"signName"}>短信签名</Label>
<Input id={"signName"} value={smsForm.signName ?? ''} onChange={(e) => { smsForm.signName = e.target?.value ?? e }} placeholder={"请输入短信签名"} disabled={!smsForm.isEnabled} /></div></div>
<div className={"space-y-8"}><div className={"space-y-6"}><h3 className={"text-base font-semibold pl-2.5 border-l-3 border-l-primary border-l-[3px]"}>支付宝配置</h3>
<div className={"space-y-6 max-w-[700px]"}><div className={"flex items-center justify-between"}><Label >启用支付宝</Label>
<button type={"button"} role={"switch"} ariaChecked={paymentForm.alipayEnabled} onClick={(e) => { paymentForm.alipayEnabled = !paymentForm.alipayEnabled }} className={cn("", [
                    'relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
                    paymentForm.alipayEnabled ? 'bg-primary' : 'bg-input'
                  ])}><span className={cn("", [
                      'pointer-events-none block h-5 w-5 rounded-full bg-background shadow-lg ring-0 transition-transform',
                      paymentForm.alipayEnabled ? 'translate-x-5' : 'translate-x-0'
                    ])} /></button></div>
<div className={"space-y-2"}><Label htmlFor={"alipayAppId"}>支付宝AppID 
<span className={"text-red-500"}>*</span></Label>
<Input id={"alipayAppId"} value={paymentForm.alipayAppId ?? ''} onChange={(e) => { paymentForm.alipayAppId = e.target?.value ?? e }} placeholder={"请输入支付宝AppID"} disabled={!paymentForm.alipayEnabled} /></div>
<div className={"space-y-2"}><Label htmlFor={"alipayPrivateKey"}>应用私钥</Label>
<textarea className={"flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"} id={"alipayPrivateKey"} value={paymentForm.alipayPrivateKey ?? ''} onChange={(e) => { paymentForm.alipayPrivateKey = e.target.value }} placeholder={"请输入应用私钥"} rows={"4"} disabled={!paymentForm.alipayEnabled} /></div>
<div className={"space-y-2"}><Label htmlFor={"alipayPublicKey"}>支付宝公钥</Label>
<textarea className={"flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"} id={"alipayPublicKey"} value={paymentForm.alipayPublicKey ?? ''} onChange={(e) => { paymentForm.alipayPublicKey = e.target.value }} placeholder={"请输入支付宝公钥"} rows={"4"} disabled={!paymentForm.alipayEnabled} /></div></div></div>
<div className={"border-t pt-8 space-y-6"}><h3 className={"text-base font-semibold pl-2.5 border-l-3 border-l-primary border-l-[3px]"}>微信支付配置</h3>
<div className={"space-y-6 max-w-[700px]"}><div className={"flex items-center justify-between"}><Label >启用微信支付</Label>
<button type={"button"} role={"switch"} ariaChecked={paymentForm.wechatEnabled} onClick={(e) => { paymentForm.wechatEnabled = !paymentForm.wechatEnabled }} className={cn("", [
                    'relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
                    paymentForm.wechatEnabled ? 'bg-primary' : 'bg-input'
                  ])}><span className={cn("", [
                      'pointer-events-none block h-5 w-5 rounded-full bg-background shadow-lg ring-0 transition-transform',
                      paymentForm.wechatEnabled ? 'translate-x-5' : 'translate-x-0'
                    ])} /></button></div>
<div className={"space-y-2"}><Label htmlFor={"wechatMchId"}>商户号 
<span className={"text-red-500"}>*</span></Label>
<Input id={"wechatMchId"} value={paymentForm.wechatMchId ?? ''} onChange={(e) => { paymentForm.wechatMchId = e.target?.value ?? e }} placeholder={"请输入微信商户号"} disabled={!paymentForm.wechatEnabled} /></div>
<div className={"space-y-2"}><Label htmlFor={"wechatApiKey"}>API密钥</Label>
<Input id={"wechatApiKey"} value={paymentForm.wechatApiKey ?? ''} onChange={(e) => { paymentForm.wechatApiKey = e.target?.value ?? e }} type={"password"} placeholder={"请输入API密钥"} disabled={!paymentForm.wechatEnabled} /></div>
<div className={"space-y-2"}><Label htmlFor={"wechatCertPath"}>证书路径</Label>
<Input id={"wechatCertPath"} value={paymentForm.wechatCertPath ?? ''} onChange={(e) => { paymentForm.wechatCertPath = e.target?.value ?? e }} placeholder={"请输入apiclient_cert.pem路径"} disabled={!paymentForm.wechatEnabled} /></div>
<div className={"space-y-2"}><Label htmlFor={"wechatKeyPath"}>密钥路径</Label>
<Input id={"wechatKeyPath"} value={paymentForm.wechatKeyPath ?? ''} onChange={(e) => { paymentForm.wechatKeyPath = e.target?.value ?? e }} placeholder={"请输入apiclient_key.pem路径"} disabled={!paymentForm.wechatEnabled} /></div></div></div></div>
<div className={"flex justify-end pt-5 mt-5 border-t"}><Button onClick={handleSubmit} loading={submitting.value}>{!submitting.value ? (<Save className={"h-4 w-4 mr-2"} />) : null}
 保存设置 </Button></div></CardContent></Card></div>
    ) }
  })
  return __vm.__jsx()
}

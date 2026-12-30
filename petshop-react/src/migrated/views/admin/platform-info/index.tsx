// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/platform-info/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { DynamicComponent, RouterLinkCompat } from '@/migration/compat/jsx'
import { ref, reactive, onMounted } from '@/migration/compat'
import { toast } from 'sonner'
import { getPlatformInfos, getPlatformInfoById, updatePlatformInfo, type PlatformInfo } from '@/api/admin/platformInfo'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { Label } from '@/components/ui/label'
import { RefreshCw, Save, Building, Globe, MapPin, Phone, Mail, Clock, FileText } from '@/migration/compat/icons'
import { defineOptions } from '@/migration/compat'


export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
defineOptions({ name: 'PlatformInfo' })

const loading = ref(false)
const submitting = ref(false)
const activeTab = ref('basic')

const platformInfo = reactive<Partial<PlatformInfo>>({})

const tabConfig = [
  { key: 'basic', label: '基本信息', icon: Building },
  { key: 'contact', label: '联系方式', icon: Phone },
  { key: 'business', label: '营业信息', icon: Clock }
]

const validateForm = () => {
  if (!platformInfo.platformName?.trim()) {
    toast.warning('请输入平台名称')
    return false
  }
  return true
}

const loadPlatformInfo = async () => {
  loading.value = true
  try {
    const data = await getPlatformInfos()
    if (data.length > 0) {
      Object.assign(platformInfo, data[0])
    }
  } catch {
    toast.error('加载平台信息失败')
  } finally {
    loading.value = false
  }
}

const handleSubmit = async () => {
  if (!validateForm()) return

  submitting.value = true
  try {
    await updatePlatformInfo(platformInfo.id!, platformInfo)
    toast.success('保存成功')
    loadPlatformInfo()
  } catch {
    toast.error('保存失败')
  } finally {
    submitting.value = false
  }
}

onMounted(() => {
  loadPlatformInfo()
})

    return { __jsx: () => (
<div className={"vs-q7isbf p-6 space-y-6"}><nav className={"flex text-sm text-muted-foreground mb-4"}><RouterLinkCompat className={"hover:text-foreground"} to={"/admin/dashboard"}>首页</RouterLinkCompat>
<span className={"mx-2"}>/</span>
<span className={"text-foreground font-medium"}>平台信息</span></nav>
<Card loading={loading.value}><CardHeader ><div className={"flex justify-between items-center"}><CardTitle >平台信息管理</CardTitle>
<div className={"flex gap-2"}><Button variant={"outline"} onClick={loadPlatformInfo} disabled={submitting.value}><RefreshCw className={"mr-2 h-4 w-4"} />
重置</Button>
<Button onClick={handleSubmit} disabled={submitting.value}><Save className={"mr-2 h-4 w-4"} />
保存</Button></div></div></CardHeader>
<CardContent ><Tabs value={activeTab.value} onValueChange={(v) => { activeTab.value = v }}><TabsList >{(tabConfig)?.map((tab) => (<TabsTrigger key={tab.key} value={tab.key}><DynamicComponent className={"mr-2 h-4 w-4"} is={tab.icon} />
 
{tab.label}</TabsTrigger>))}</TabsList>
<TabsContent className={"mt-6"} value={"basic"}><div className={"space-y-6"}><div className={"grid grid-cols-2 gap-4"}><div className={"space-y-2"}><Label >平台名称 
<span className={"text-destructive"}>*</span></Label>
<Input value={platformInfo.platformName ?? ''} onChange={(e) => { platformInfo.platformName = e.target?.value ?? e }} placeholder={"请输入平台名称"} maxLength={"100"} /></div>
<div className={"space-y-2"}><Label >平台域名</Label>
<Input value={platformInfo.domainName ?? ''} onChange={(e) => { platformInfo.domainName = e.target?.value ?? e }} placeholder={"请输入平台域名"} maxLength={"100"} /></div></div>
<div className={"space-y-2"}><Label >平台简介</Label>
<textarea className={"flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"} value={platformInfo.description ?? ''} onChange={(e) => { platformInfo.description = e.target.value }} placeholder={"请输入平台简介"} rows={"4"} /></div>
<div className={"space-y-2"}><Label >平台 Logo</Label>
<Input value={platformInfo.logoUrl ?? ''} onChange={(e) => { platformInfo.logoUrl = e.target?.value ?? e }} placeholder={"请输入平台 Logo URL"} maxLength={"500"} /></div>
<div className={"space-y-2"}><Label >平台图标</Label>
<Input value={platformInfo.iconUrl ?? ''} onChange={(e) => { platformInfo.iconUrl = e.target?.value ?? e }} placeholder={"请输入平台图标 URL"} maxLength={"500"} /></div></div></TabsContent>
<TabsContent className={"mt-6"} value={"contact"}><div className={"space-y-6"}><div className={"grid grid-cols-2 gap-4"}><div className={"space-y-2"}><Label >联系电话</Label>
<Input value={platformInfo.contactPhone ?? ''} onChange={(e) => { platformInfo.contactPhone = e.target?.value ?? e }} placeholder={"请输入联系电话"} maxLength={"20"} /></div>
<div className={"space-y-2"}><Label >联系邮箱</Label>
<Input value={platformInfo.contactEmail ?? ''} onChange={(e) => { platformInfo.contactEmail = e.target?.value ?? e }} placeholder={"请输入联系邮箱"} maxLength={"100"} /></div></div>
<div className={"space-y-2"}><Label >平台地址</Label>
<Input value={platformInfo.address ?? ''} onChange={(e) => { platformInfo.address = e.target?.value ?? e }} placeholder={"请输入平台地址"} maxLength={"200"} /></div>
<div className={"space-y-2"}><Label >客服 QQ</Label>
<Input value={platformInfo.customerServiceQQ ?? ''} onChange={(e) => { platformInfo.customerServiceQQ = e.target?.value ?? e }} placeholder={"请输入客服 QQ"} maxLength={"20"} /></div>
<div className={"space-y-2"}><Label >客服微信</Label>
<Input value={platformInfo.customerServiceWechat ?? ''} onChange={(e) => { platformInfo.customerServiceWechat = e.target?.value ?? e }} placeholder={"请输入客服微信"} maxLength={"50"} /></div></div></TabsContent>
<TabsContent className={"mt-6"} value={"business"}><div className={"space-y-6"}><div className={"grid grid-cols-2 gap-4"}><div className={"space-y-2"}><Label >营业执照号</Label>
<Input value={platformInfo.businessLicense ?? ''} onChange={(e) => { platformInfo.businessLicense = e.target?.value ?? e }} placeholder={"请输入营业执照号"} maxLength={"50"} /></div>
<div className={"space-y-2"}><Label >法人代表</Label>
<Input value={platformInfo.legalPerson ?? ''} onChange={(e) => { platformInfo.legalPerson = e.target?.value ?? e }} placeholder={"请输入法人代表"} maxLength={"50"} /></div></div>
<div className={"grid grid-cols-2 gap-4"}><div className={"space-y-2"}><Label >注册时间</Label>
<Input value={platformInfo.registrationDate ?? ''} onChange={(e) => { platformInfo.registrationDate = e.target?.value ?? e }} placeholder={"例如：2020-01-01"} maxLength={"20"} /></div>
<div className={"space-y-2"}><Label >注册资本</Label>
<Input value={platformInfo.registeredCapital ?? ''} onChange={(e) => { platformInfo.registeredCapital = e.target?.value ?? e }} placeholder={"例如：100万元"} maxLength={"50"} /></div></div>
<div className={"space-y-2"}><Label >经营范围</Label>
<textarea className={"flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"} value={platformInfo.businessScope ?? ''} onChange={(e) => { platformInfo.businessScope = e.target.value }} placeholder={"请输入经营范围"} rows={"4"} /></div></div></TabsContent></Tabs></CardContent></Card></div>
    ) }
  })
  return __vm.__jsx()
}

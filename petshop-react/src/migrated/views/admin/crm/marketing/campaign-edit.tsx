// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/crm/marketing/campaign-edit.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, reactive, onMounted } from '@/migration/compat'
import { toast } from 'sonner'
import { ArrowLeft, Plus, Trash2 } from '@/migration/compat/icons'
import { useRoute, useRouter } from '@/migration/compat/router'
import {
  getCampaignDetail,
  createCampaign,
  updateCampaign
} from '@/api/admin/crm'
import type { Campaign, CampaignParams } from '@/api/admin/crm'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { RouterLinkCompat } from '@/migration/compat/jsx'


export const CampaignEdit = CampaignEditPage
export default function CampaignEditPage() {
  const __vm = useCompatSetup(() => {
const route = useRoute()
const router = useRouter()

const loading = ref(false)
const isEdit = ref(false)
const campaignId = ref<number | null>(null)

const form = reactive<CampaignParams>({
  name: '',
  type: 'discount',
  description: '',
  startTime: '',
  endTime: '',
  rules: {
    minAmount: 0,
    discount: 0,
    maxDiscount: 0
  },
  targetUsers: 'all',
  targetLevel: [],
  status: 'draft'
})

const typeOptions = [
  { label: '满减活动', value: 'discount' },
  { label: '优惠券活动', value: 'coupon' },
  { label: '积分活动', value: 'points' },
  { label: '会员活动', value: 'member' },
  { label: '新用户活动', value: 'newuser' }
]

const targetOptions = [
  { label: '全部用户', value: 'all' },
  { label: '新用户', value: 'new' },
  { label: '会员用户', value: 'member' },
  { label: '指定等级', value: 'level' }
]

const levelOptions = [
  { label: '普通会员', value: 1 },
  { label: '银卡会员', value: 2 },
  { label: '金卡会员', value: 3 },
  { label: '钻石会员', value: 4 },
  { label: '至尊会员', value: 5 }
]

const loadCampaign = async () => {
  if (!campaignId.value) return
  
  loading.value = true
  try {
    const campaign = await getCampaignDetail(campaignId.value)
    form.name = campaign.name
    form.type = campaign.type
    form.description = campaign.description || ''
    form.startTime = campaign.startTime
    form.endTime = campaign.endTime
    form.rules = campaign.rules || { minAmount: 0, discount: 0, maxDiscount: 0 }
    form.targetUsers = campaign.targetUsers || 'all'
    form.targetLevel = campaign.targetLevel || []
    form.status = campaign.status
  } catch (error) {
    toast.error('加载活动数据失败')
    console.error('Error loading campaign:', error)
  } finally {
    loading.value = false
  }
}

const handleSubmit = async () => {
  if (!form.name.trim()) {
    toast.warning('请输入活动名称')
    return
  }
  if (!form.startTime || !form.endTime) {
    toast.warning('请选择活动时间')
    return
  }
  
  try {
    if (isEdit.value && campaignId.value) {
      await updateCampaign(campaignId.value, form)
      toast.success('更新成功')
    } else {
      await createCampaign(form)
      toast.success('创建成功')
    }
    router.push({ name: 'admin-crm-campaigns' })
  } catch (error) {
    toast.error(isEdit.value ? '更新失败' : '创建失败')
    console.error('Error saving campaign:', error)
  }
}

const handleBack = () => {
  router.back()
}

onMounted(() => {
  const id = route.params.id
  if (id) {
    isEdit.value = true
    campaignId.value = Number(id)
    loadCampaign()
  }
})

    return { __jsx: () => (
<div className={"vs-eeu2zn campaign-edit space-y-6"}><nav className={"flex items-center space-x-2 text-sm text-muted-foreground"}><RouterLinkCompat className={"hover:text-foreground"} to={"/admin/dashboard"}>首页</RouterLinkCompat>
<span >/</span>
<RouterLinkCompat className={"hover:text-foreground"} to={{ name: 'admin-crm-campaigns' }}>营销活动</RouterLinkCompat>
<span >/</span>
<span className={"text-foreground"}>{isEdit.value ? '编辑活动' : '新建活动'}</span></nav>
<Card ><CardContent className={"pt-6"}><Button variant={"outline"} onClick={handleBack}><ArrowLeft className={"h-4 w-4 mr-2"} />
 返回 </Button></CardContent></Card>
<Card ><CardHeader ><CardTitle className={"text-lg"}>基本信息</CardTitle></CardHeader>
<CardContent ><div className={"grid grid-cols-1 md:grid-cols-2 gap-4"}><div className={"space-y-2"}><Label >活动名称</Label>
<Input value={form.name ?? ''} onChange={(e) => { form.name = e.target?.value ?? e }} placeholder={"请输入活动名称"} /></div>
<div className={"space-y-2"}><Label >活动类型</Label>
<Select value={form.type} onValueChange={(v) => { form.type = v }}><SelectTrigger ><SelectValue  /></SelectTrigger>
<SelectContent >{(typeOptions)?.map((opt) => (<SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"space-y-2 md:col-span-2"}><Label >活动描述</Label>
<textarea className={"w-full min-h-[100px] p-2 border rounded-md"} value={form.description ?? ''} onChange={(e) => { form.description = e.target.value }} placeholder={"请输入活动描述"} /></div>
<div className={"space-y-2"}><Label >开始时间</Label>
<Input value={form.startTime ?? ''} onChange={(e) => { form.startTime = e.target?.value ?? e }} type={"datetime-local"} /></div>
<div className={"space-y-2"}><Label >结束时间</Label>
<Input value={form.endTime ?? ''} onChange={(e) => { form.endTime = e.target?.value ?? e }} type={"datetime-local"} /></div></div></CardContent></Card>
{form.type === 'discount' ? (<Card ><CardHeader ><CardTitle className={"text-lg"}>满减规则</CardTitle></CardHeader>
<CardContent ><div className={"grid grid-cols-1 md:grid-cols-3 gap-4"}><div className={"space-y-2"}><Label >最低消费金额 (元)</Label>
<Input value={form.rules.minAmount ?? ''} onChange={(e) => { form.rules.minAmount = e.target?.value ?? e }} type={"number"} placeholder={"最低消费金额"} /></div>
<div className={"space-y-2"}><Label >优惠金额 (元)</Label>
<Input value={form.rules.discount ?? ''} onChange={(e) => { form.rules.discount = e.target?.value ?? e }} type={"number"} placeholder={"优惠金额"} /></div>
<div className={"space-y-2"}><Label >最大优惠金额 (元)</Label>
<Input value={form.rules.maxDiscount ?? ''} onChange={(e) => { form.rules.maxDiscount = e.target?.value ?? e }} type={"number"} placeholder={"最大优惠金额"} /></div></div></CardContent></Card>) : null}
<Card ><CardHeader ><CardTitle className={"text-lg"}>目标用户</CardTitle></CardHeader>
<CardContent ><div className={"space-y-4"}><div className={"space-y-2"}><Label >用户群体</Label>
<Select value={form.targetUsers} onValueChange={(v) => { form.targetUsers = v }}><SelectTrigger ><SelectValue  /></SelectTrigger>
<SelectContent >{(targetOptions)?.map((opt) => (<SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>))}</SelectContent></Select></div>
{form.targetUsers === 'level' ? (<div className={"space-y-2"}><Label >指定会员等级</Label>
<div className={"flex flex-wrap gap-2"}>{(levelOptions)?.map((opt) => (<label className={"flex items-center gap-2 cursor-pointer"} key={opt.value}><input className={"h-4 w-4"} type={"checkbox"} checked={form.targetLevel?.includes(opt.value)} onChange={(e) => { (e) => {
                    if ((e.target as HTMLInputElement).checked) {
                      form.targetLevel = [...(form.targetLevel || []), opt.value]
                    } else {
                      form.targetLevel = form.targetLevel?.filter(v => v !== opt.value)
                    }
                  } }} />
 
{opt.label}</label>))}</div></div>) : null}</div></CardContent></Card>
<Card ><CardContent className={"pt-6"}><div className={"flex items-center gap-4"}><Button onClick={handleSubmit}>{isEdit.value ? '保存修改' : '创建活动'}</Button>
<Button variant={"outline"} onClick={handleBack}> 取消 </Button></div></CardContent></Card></div>
    ) }
  })
  return __vm.__jsx()
}

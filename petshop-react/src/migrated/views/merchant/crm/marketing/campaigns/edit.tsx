// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/crm/marketing/campaigns/edit.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, onMounted } from '@/migration/compat'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter
} from '@/components/ui/dialog'
import { ArrowLeft } from '@/migration/compat/icons'
import {
  getCampaigns,
  type Campaign
} from '@/api/crm'
import { useRoute, useRouter } from '@/migration/compat/router'
import { toast } from 'sonner'

export const Edit = EditPage
export default function EditPage() {
  const __vm = useCompatSetup(() => {
const route = useRoute()
const router = useRouter()

const campaignId = ref(Number(route.query.id) || 0)
const loading = ref(false)
const submitting = ref(false)

const form = ref({
  name: '',
  description: '',
  type: 'discount' as 'discount' | 'seckill' | 'groupbuy' | 'points',
  startTime: '',
  endTime: '',
  targetAudience: 1000,
  discount: 8,
  rules: '',
  status: 'draft'
})

const typeOptions = [
  { value: 'discount', label: '折扣活动' },
  { value: 'seckill', label: '秒杀活动' },
  { value: 'groupbuy', label: '团购活动' },
  { value: 'points', label: '积分活动' }
]

const fetchCampaignDetail = async () => {
  if (!campaignId.value) return

  loading.value = true
  try {
    const res = await getCampaigns({ page: 1, pageSize: 100 })
    const found = res.data?.find(c => c.id === campaignId.value)
    if (found) {
      form.value = {
        name: found.name,
        description: found.description || '',
        type: found.type,
        startTime: found.startTime?.split('T')[0] || '',
        endTime: found.endTime?.split('T')[0] || '',
        targetAudience: found.targetAudience || 1000,
        discount: 8,
        rules: found.rules || '',
        status: found.status
      }
    }
  } catch (error) {
    console.error('获取活动详情失败:', error)
    toast.error('获取活动详情失败')
  } finally {
    loading.value = false
  }
}

const handleSubmit = async () => {
  if (!form.value.name) {
    toast.warning('请填写活动名称')
    return
  }
  if (!form.value.description) {
    toast.warning('请填写活动描述')
    return
  }
  if (!form.value.startTime || !form.value.endTime) {
    toast.warning('请选择活动时间')
    return
  }

  submitting.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 800))
    toast.success(campaignId.value ? '活动更新成功' : '活动创建成功')
    router.push('/merchant/crm/marketing/campaigns')
  } catch (error) {
    toast.error('保存失败，请稍后重试')
  } finally {
    submitting.value = false
  }
}

const handleBack = () => {
  router.push('/merchant/crm/marketing/campaigns')
}

onMounted(() => {
  fetchCampaignDetail()
})

    return { __jsx: () => (
<div className={"vs-m2itx5 campaign-edit-page p-6"}><div className={"flex items-center gap-4 mb-6"}><Button variant={"outline"} size={"sm"} onClick={handleBack}><ArrowLeft className={"h-4 w-4 mr-1"} />
 返回 </Button>
<h1 className={"text-xl font-semibold"}>{campaignId.value ? '编辑活动' : '创建活动'}</h1></div>
<div className={"grid grid-cols-1 lg:grid-cols-2 gap-6"}><Card className={"rounded-xl"}><CardHeader ><CardTitle >活动信息</CardTitle></CardHeader>
<CardContent ><div className={"space-y-4"}><div ><label className={"text-sm font-medium mb-1 block"}> 活动名称 
<span className={"text-red-500"}>*</span></label>
<Input value={form.value?.name ?? ''} onChange={(e) => { form.value.name = e.target?.value ?? e }} placeholder={"请输入活动名称"} /></div>
<div ><label className={"text-sm font-medium mb-1 block"}> 活动类型 
<span className={"text-red-500"}>*</span></label>
<select className={"w-full px-3 py-2 border rounded-md"} value={form.value?.type ?? ''} onChange={(e) => { form.value.type = e.target.value }}>{(typeOptions)?.map((option) => (<option key={option.value} value={option.value}>{option.label}</option>))}</select></div>
<div ><label className={"text-sm font-medium mb-1 block"}> 活动描述 
<span className={"text-red-500"}>*</span></label>
<textarea className={"w-full px-3 py-2 border rounded-md resize-none"} value={form.value?.description ?? ''} onChange={(e) => { form.value.description = e.target.value }} rows={"4"} placeholder={"请输入活动描述"} /></div>
<div ><label className={"text-sm font-medium mb-1 block"}>活动时间</label>
<div className={"grid grid-cols-2 gap-2"}><input className={"px-3 py-2 border rounded-md"} value={form.value?.startTime ?? ''} onChange={(e) => { form.value.startTime = e.target.value }} type={"date"} />
<input className={"px-3 py-2 border rounded-md"} value={form.value?.endTime ?? ''} onChange={(e) => { form.value.endTime = e.target.value }} type={"date"} /></div></div>
<div ><label className={"text-sm font-medium mb-1 block"}>目标人数</label>
<input className={"w-full px-3 py-2 border rounded-md"} value={form.value?.targetAudience ?? ''} onChange={(e) => { form.value.targetAudience = Number(e.target.value) }} type={"number"} min={"1"} max={"1000000"} /></div>
{form.value?.type === 'discount' ? (<div ><label className={"text-sm font-medium mb-1 block"}>折扣比例</label>
<div className={"flex items-center gap-2"}><input className={"flex-1 px-3 py-2 border rounded-md"} value={form.value?.discount ?? ''} onChange={(e) => { form.value.discount = Number(e.target.value) }} type={"number"} min={"1"} max={"10"} />
<span className={"text-sm text-gray-500"}>折</span></div></div>) : null}
<div ><label className={"text-sm font-medium mb-1 block"}>活动规则</label>
<textarea className={"w-full px-3 py-2 border rounded-md resize-none"} value={form.value?.rules ?? ''} onChange={(e) => { form.value.rules = e.target.value }} rows={"4"} placeholder={"请输入活动规则"} /></div></div></CardContent></Card>
<div className={"space-y-6"}><Card className={"rounded-xl"}><CardHeader ><CardTitle >活动预览</CardTitle></CardHeader>
<CardContent ><div className={"p-4 rounded-lg bg-gradient-to-r from-blue-500 to-indigo-500"}><div className={"text-white"}><h3 className={"text-xl font-bold"}>{form.value?.name || '活动名称'}</h3>
<p className={"text-sm opacity-80 mt-2"}>{form.value?.description || '活动描述'}</p>
<div className={"flex gap-4 mt-4 text-sm"}><div ><span className={"opacity-60"}>类型：</span>
 
{typeOptions.find(o => o.value === form.value?.type)?.label}</div>
<div ><span className={"opacity-60"}>时间：</span>
 
{form.value?.startTime || '开始'}
 ~ 
{form.value?.endTime || '结束'}</div></div></div></div></CardContent></Card>
<div className={"flex gap-3"}><Button onClick={handleSubmit} disabled={submitting.value}>{submitting.value ? '保存中...' : '保存活动'}</Button>
<Button variant={"outline"} onClick={handleBack}>取消</Button></div></div></div></div>
    ) }
  })
  return __vm.__jsx()
}

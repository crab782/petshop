// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/crm/marketing/coupons/edit.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, onMounted } from '@/migration/compat'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell
} from '@/components/ui/table'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter
} from '@/components/ui/dialog'
import { Plus, Pencil, Trash2, Search, RefreshCw, Copy } from '@/migration/compat/icons'
import { getCoupons, type Coupon } from '@/api/crm'
import { useRouter, useRoute } from '@/migration/compat/router'
import { toast } from 'sonner'

export const Edit = EditPage
export default function EditPage() {
  const __vm = useCompatSetup(() => {
const router = useRouter()
const route = useRoute()

const couponId = ref(Number(route.query.id) || 0)

const couponList = ref<Coupon[]>([])
const loading = ref(false)
const couponDetail = ref<Coupon | null>(null)
const dialogOpen = ref(false)
const submitting = ref(false)

const form = ref({
  name: '',
  type: 'reduction' as 'discount' | 'reduction' | 'shipping',
  value: 10,
  minPurchase: 50,
  totalQuantity: 1000,
  startTime: '',
  endTime: ''
})

const typeOptions = [
  { value: 'reduction', label: '满减券' },
  { value: 'discount', label: '折扣券' },
  { value: 'shipping', label: '运费券' }
]

const stats = ref({
  issuedQuantity: 0,
  usedQuantity: 0,
  remainQuantity: 0
})

const fetchCouponDetail = async () => {
  if (!couponId.value) {
    form.value = {
      name: '',
      type: 'reduction',
      value: 10,
      minPurchase: 50,
      totalQuantity: 1000,
      startTime: '',
      endTime: ''
    }
    return
  }

  try {
    const res = await getCoupons({
      page: 1,
      pageSize: 10
    })
    const found = res.data?.find(c => c.id === couponId.value)
    if (found) {
      couponDetail.value = found
      form.value = {
        name: found.name,
        type: found.type,
        value: found.value,
        minPurchase: found.minPurchase || 0,
        totalQuantity: found.totalQuantity || 0,
        startTime: found.startTime?.split('T')[0] || '',
        endTime: found.endTime?.split('T')[0] || ''
      }
      stats.value = {
        issuedQuantity: found.issuedQuantity || 0,
        usedQuantity: found.usedQuantity || 0,
        remainQuantity: (found.totalQuantity || 0) - (found.issuedQuantity || 0)
      }
    }
  } catch (error) {
    console.error('获取优惠券失败:', error)
    toast.error('获取优惠券信息失败')
  }
}

const handleAdd = async () => {
  submitting.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 800))
    toast.success('优惠券创建成功')
    router.push('/merchant/crm/marketing/coupons')
  } catch (error) {
    toast.error('创建失败，请稍后重试')
  } finally {
    submitting.value = false
  }
}

const handleUpdate = async () => {
  submitting.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 800))
    toast.success('优惠券更新成功')
    router.push('/merchant/crm/marketing/coupons')
  } catch (error) {
    toast.error('更新失败，请稍后重试')
  } finally {
    submitting.value = false
  }
}

const handleSubmit = () => {
  if (!form.value.name) {
    toast.warning('请填写优惠券名称')
    return
  }

  if (couponId.value) {
    handleUpdate()
  } else {
    handleAdd()
  }
}

const handleCopy = () => {
  if (couponDetail.value) {
    form.value = {
      ...couponDetail.value,
      name: `${couponDetail.value.name} (副本)`,
      startTime: '',
      endTime: ''
    }
    couponId.value = 0
    toast.info('已复制到新优惠券')
  }
}

const handlePreview = () => {
  dialogOpen.value = true
}

const handleBack = () => {
  router.push('/merchant/crm/marketing/coupons')
}

onMounted(() => {
  fetchCouponDetail()
})

    return { __jsx: () => (
<div className={"vs-7k2hb7 coupon-edit-page p-6"}><div className={"flex items-center justify-between mb-6"}><div className={"flex items-center gap-4"}><Button variant={"outline"} onClick={handleBack}>返回</Button>
<h1 className={"text-xl font-semibold"}>{couponId.value ? '编辑优惠券' : '创建优惠券'}</h1></div>
<div className={"flex gap-2"}>{couponDetail.value ? (<Button variant={"outline"} onClick={handleCopy}><Copy className={"h-4 w-4 mr-1"} />
 复制优惠券 </Button>) : null}
<Button variant={"outline"} onClick={handlePreview}>预览</Button></div></div>
<div className={"grid grid-cols-1 lg:grid-cols-2 gap-6"}><div className={"space-y-6"}><Card className={"rounded-xl"}><CardHeader ><CardTitle >基本信息</CardTitle></CardHeader>
<CardContent ><div className={"space-y-4"}><div ><label className={"text-sm font-medium mb-1 block"}> 优惠券名称 
<span className={"text-red-500"}>*</span></label>
<Input value={form.value?.name ?? ''} onChange={(e) => { form.value.name = e.target?.value ?? e }} placeholder={"请输入优惠券名称"} /></div>
<div ><label className={"text-sm font-medium mb-1 block"}> 优惠券类型 
<span className={"text-red-500"}>*</span></label>
<select className={"w-full px-3 py-2 border rounded-md"} value={form.value?.type ?? ''} onChange={(e) => { form.value.type = e.target.value }}>{(typeOptions)?.map((option) => (<option key={option.value} value={option.value}>{option.label}</option>))}</select></div>
{form.value?.type === 'discount' ? (<div ><label className={"text-sm font-medium mb-1 block"}>折扣比例 
<span className={"text-red-500"}>*</span></label>
<div className={"flex items-center gap-2"}><input className={"flex-1 px-3 py-2 border rounded-md"} value={form.value?.value ?? ''} onChange={(e) => { form.value.value = Number(e.target.value) }} type={"number"} min={"0.1"} max={"1"} step={"0.1"} />
<span className={"text-sm text-gray-500"}>{(form.value?.value * 10).toFixed(1)}
折</span></div></div>) : (<div ><label className={"text-sm font-medium mb-1 block"}>面值 
<span className={"text-red-500"}>*</span></label>
<div className={"flex items-center gap-2"}><input className={"flex-1 px-3 py-2 border rounded-md"} value={form.value?.value ?? ''} onChange={(e) => { form.value.value = Number(e.target.value) }} type={"number"} min={"1"} max={"1000"} step={"1"} />
<span className={"text-sm text-gray-500"}>元</span></div></div>)}
null
{form.value?.type !== 'shipping' ? (<div ><label className={"text-sm font-medium mb-1 block"}>使用门槛</label>
<div className={"flex items-center gap-2"}><input className={"flex-1 px-3 py-2 border rounded-md"} value={form.value?.minPurchase ?? ''} onChange={(e) => { form.value.minPurchase = Number(e.target.value) }} type={"number"} min={"0"} max={"10000"} step={"10"} />
<span className={"text-sm text-gray-500"}>元</span></div>
<div className={"text-xs text-gray-400 mt-1"}>设为 0 表示无门槛</div></div>) : null}
<div ><label className={"text-sm font-medium mb-1 block"}>发放数量 
<span className={"text-red-500"}>*</span></label>
<div className={"flex items-center gap-2"}><input className={"flex-1 px-3 py-2 border rounded-md"} value={form.value?.totalQuantity ?? ''} onChange={(e) => { form.value.totalQuantity = Number(e.target.value) }} type={"number"} min={"1"} max={"1000000"} step={"100"} />
<span className={"text-sm text-gray-500"}>张</span></div></div>
<div ><label className={"text-sm font-medium mb-1 block"}>有效期</label>
<div className={"grid grid-cols-2 gap-2"}><input className={"px-3 py-2 border rounded-md"} value={form.value?.startTime ?? ''} onChange={(e) => { form.value.startTime = e.target.value }} type={"date"} />
<input className={"px-3 py-2 border rounded-md"} value={form.value?.endTime ?? ''} onChange={(e) => { form.value.endTime = e.target.value }} type={"date"} /></div></div></div></CardContent></Card>
<div className={"flex gap-3"}><Button onClick={handleSubmit} disabled={submitting.value}>{submitting.value ? '保存中...' : '保存优惠券'}</Button>
<Button variant={"outline"} onClick={handleBack}>取消</Button></div></div>
<Card className={"rounded-xl lg:sticky lg:top-24 self-start"}><CardHeader ><CardTitle >优惠券预览</CardTitle></CardHeader>
<CardContent ><div className={cn("p-4 rounded-lg", form.value?.type === 'discount' ? 'bg-gradient-to-r from-orange-400 to-orange-500' : 'bg-gradient-to-r from-red-400 to-red-500')}><div className={"flex"}><div className={"flex-shrink-0 w-24 text-center"}><div className={"text-white font-bold text-2xl"}><>{(form.value?.value * 10).toFixed(1)}
折 </>
<> ¥
{form.value?.value}</>
<> 免邮 </></div>
<div className={"text-white text-xs opacity-80 mt-1"}>{typeOptions.find(o => o.value === form.value?.type)?.label}</div></div>
<div className={"flex-1 pl-4 border-l border-white border-opacity-20"}><h3 className={"text-white font-bold"}>{form.value?.name || '优惠券名称'}</h3>
<p className={"text-white text-xs opacity-80 mt-2"}>{form.value?.minPurchase > 0 ? `满¥${form.minPurchase}可用` : '无门槛使用'}</p>
<p className={"text-white text-xs opacity-60 mt-2"}> 有效期：
{form.value?.startTime || '开始日期'}
 ~ 
{form.value?.endTime || '结束日期'}</p>
<div className={"flex justify-between items-center mt-2"}><span className={"text-white text-xs opacity-60"}>共 
{form.value?.totalQuantity}
 张</span></div></div></div></div>
{couponDetail.value ? (<div className={"mt-6 space-y-3"}><h4 className={"font-medium text-sm text-gray-600"}>使用统计</h4>
<div className={"space-y-2"}><div className={"flex justify-between text-sm"}><span className={"text-gray-500"}>已发放</span>
<span >{stats.value?.issuedQuantity}
 张</span></div>
<div className={"flex justify-between text-sm"}><span className={"text-gray-500"}>已使用</span>
<span >{stats.value?.usedQuantity}
 张</span></div>
<div className={"flex justify-between text-sm"}><span className={"text-gray-500"}>剩余</span>
<span >{stats.value?.remainQuantity}
 张</span></div>
<div className={"w-full bg-gray-200 rounded-full h-2 mt-2"}><div className={"h-2 rounded-full bg-blue-500"} style={[{ width: `${stats.issuedQuantity / form.totalQuantity * 100}%` }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></div></div></div>) : null}</CardContent></Card></div>
<Dialog open={dialogOpen.value} onOpenChange={(v) => { dialogOpen.value = v }}><DialogContent className={"max-w-[400px]"}><DialogHeader ><DialogTitle >优惠券预览</DialogTitle></DialogHeader>
<div className={"py-4"}><div className={cn("p-4 rounded-lg mb-4", form.value?.type === 'discount' ? 'bg-gradient-to-r from-orange-400 to-orange-500' : 'bg-gradient-to-r from-red-400 to-red-500')}><div className={"text-white text-center"}><div className={"text-3xl font-bold mb-2"}><>{(form.value?.value * 10).toFixed(1)}
折 </>
<> ¥
{form.value?.value}</></div>
<div className={"text-lg font-bold"}>{form.value?.name}</div>
<div className={"text-sm opacity-80 mt-2"}>{form.value?.minPurchase > 0 ? `满¥${form.minPurchase}可用` : '无门槛使用'}</div></div></div></div>
<DialogFooter ><Button onClick={(e) => { dialogOpen.value = false }}>关闭</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}

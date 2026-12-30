// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/credit/adjust.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ElTag } from '@/migration/compat/element'
import { cn } from '@/lib/utils'
import { ref, computed, onMounted } from '@/migration/compat'
import { useRoute, useRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
import { ArrowLeft, Edit, AlertCircle } from '@/migration/compat/icons'
import {
  adjustCredit,
  getCreditByMerchantId,
  getCreditLevelName,
  getCreditLevelTagType,
  type MerchantCredit,
  type CreditAdjustRequest
} from '@/api/merchant/merchant-credit'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { CardHeader } from '@/components/ui/card'
import { CardTitle } from '@/components/ui/card'
import { CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from '@/components/ui/dialog'
import './adjust.migrated.css'

export const Adjust = AdjustPage
export default function AdjustPage() {
  const __vm = useCompatSetup(() => {
const route = useRoute()
const router = useRouter()
const loading = ref(false)
const credit = ref<MerchantCredit | null>(null)
const adjustDialogVisible = ref(false)

const merchantId = computed(() => Number(route.params.id))

const adjustForm = ref<CreditAdjustRequest>({
  merchantId: merchantId.value,
  adjustScore: 0,
  adjustReason: '',
  approverId: 1,
  approvalRemark: ''
})

const formErrors = ref<Record<string, string>>({})

const validateForm = (): boolean => {
  const errors: Record<string, string> = {}
  
  if (!adjustForm.value.adjustReason || !adjustForm.value.adjustReason.trim()) {
    errors.adjustReason = '请输入调整原因'
  }
  
  if (adjustForm.value.adjustScore === 0) {
    errors.adjustScore = '调整分数不能为 0'
  }
  
  if (Math.abs(adjustForm.value.adjustScore) > 20) {
    errors.adjustScore = '调整分数不能超过 ±20 分'
  }
  
  formErrors.value = errors
  return Object.keys(errors).length === 0
}

const fetchCredit = async () => {
  loading.value = true
  try {
    credit.value = await getCreditByMerchantId(merchantId.value)
  } catch (error) {
    toast.error('获取信用信息失败')
  } finally {
    loading.value = false
  }
}

const handleAdjust = async () => {
  if (!validateForm()) {
    toast.error('请检查表单填写是否正确')
    return
  }
  
  try {
    adjustForm.value.merchantId = merchantId.value
    await adjustCredit(merchantId.value, adjustForm.value)
    toast.success('信用调整成功')
    adjustDialogVisible.value = false
    await fetchCredit()
    
    adjustForm.value = {
      merchantId: merchantId.value,
      adjustScore: 0,
      adjustReason: '',
      approverId: 1,
      approvalRemark: ''
    }
    formErrors.value = {}
  } catch (error) {
    toast.error('信用调整失败')
  }
}

const goBack = () => {
  router.back()
}

const formatDateTime = (dateStr: string) => {
  if (!dateStr) return '-'
  const date = new Date(dateStr)
  return date.toLocaleString('zh-CN')
}

onMounted(() => {
  fetchCredit()
})

    return { __jsx: () => (
<div className={"vs-8pksjv credit-adjust"}><div className={"page-header"}><Button variant={"outline"} size={"sm"} onClick={goBack}><ArrowLeft className={"w-4 h-4 mr-1"} />
 返回 </Button>
<h2 className={"page-title"}>信用调整（管理端）</h2></div>
{loading.value ? (<div className={"flex justify-center py-8"}><div className={"animate-spin rounded-full h-8 w-8 border-b-2 border-primary"} /></div>) : (<><Card className={"mb-6"}><CardHeader ><CardTitle className={"flex items-center gap-2"}><Edit className={"w-5 h-5"} />
 商户信用信息 </CardTitle></CardHeader>
<CardContent ><div className={"credit-info-grid"}><div className={"info-row"}><span className={"label"}>商户 ID</span>
<span className={"value"}>{credit.value?.merchantId}</span></div>
<div className={"info-row"}><span className={"label"}>当前信用分</span>
<span className={"value"}>{credit.value?.creditScore}
 分</span></div>
<div className={"info-row"}><span className={"label"}>信用等级</span>
<ElTag type={getCreditLevelTagType(credit.value?.creditLevel)}>{getCreditLevelName(credit.value?.creditLevel)}</ElTag></div>
<div className={"info-row"}><span className={"label"}>上次计算时间</span>
<span className={"value"}>{formatDateTime(credit.value?.lastCalculationTime || '')}</span></div>
<div className={"info-row"}><span className={"label"}>手动调整分数</span>
<span className={"value"}>{credit.value?.manualAdjustScore || 0}
 分</span></div>
<div className={"info-row"}><span className={"label"}>调整原因</span>
<span className={"value"}>{credit.value?.adjustReason || '无'}</span></div>
<div className={"info-row"}><span className={"label"}>调整时间</span>
<span className={"value"}>{formatDateTime(credit.value?.adjustTime || '')}</span></div></div>
<div className={"mt-6 flex justify-end"}><Dialog open={adjustDialogVisible.value} onOpenChange={(v) => { adjustDialogVisible.value = v }}><DialogTrigger asChild={true}><Button variant={"default"}><Edit className={"w-4 h-4 mr-1"} />
 调整信用 </Button></DialogTrigger>
<DialogContent className={"sm:max-w-[500px]"}><DialogHeader ><DialogTitle >调整商户信用</DialogTitle>
<DialogDescription > 请谨慎调整商户信用分数，调整后将记录日志 </DialogDescription></DialogHeader>
<form className={"space-y-4"} onSubmit={(e) => { e.preventDefault(); return (handleAdjust)(e) }}><div className={"space-y-2"}><Label htmlFor={"adjustScore"}>调整分数 
<span className={"text-red-500"}>*</span></Label>
<div className={"flex items-center gap-2"}><span className={"text-sm text-gray-500"}>-</span>
<Input id={"adjustScore"} value={adjustForm.value?.adjustScore ?? ''} onChange={(e) => { adjustForm.value.adjustScore = e.target?.value ?? e }} type={"number"} placeholder={"输入调整分数（-20 到 +20）"} min={"-20"} max={"20"} className={cn("", { 'border-red-500': formErrors.value?.adjustScore })} />
<span className={"text-sm text-gray-500"}>+</span></div>
{formErrors.value?.adjustScore ? (<p className={"text-sm text-red-500"}>{formErrors.value?.adjustScore}</p>) : null}
<p className={"text-xs text-gray-500"}>正数加分，负数扣分，范围：-20 到 +20</p></div>
<div className={"space-y-2"}><Label htmlFor={"adjustReason"}>调整原因 
<span className={"text-red-500"}>*</span></Label>
<textarea id={"adjustReason"} value={adjustForm.value?.adjustReason ?? ''} onChange={(e) => { adjustForm.value.adjustReason = e.target.value }} placeholder={"请输入调整原因"} className={cn("flex min-h-[100px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2", { 'border-red-500': formErrors.value?.adjustReason })} />
{formErrors.value?.adjustReason ? (<p className={"text-sm text-red-500"}>{formErrors.value?.adjustReason}</p>) : null}</div>
<div className={"space-y-2"}><Label htmlFor={"approvalRemark"}>审批备注</Label>
<textarea className={"flex min-h-[60px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"} id={"approvalRemark"} value={adjustForm.value?.approvalRemark ?? ''} onChange={(e) => { adjustForm.value.approvalRemark = e.target.value }} placeholder={"可选，填写审批备注"} /></div>
<DialogFooter ><Button type={"button"} variant={"outline"} onClick={(e) => { adjustDialogVisible.value = false }}> 取消 </Button>
<Button type={"submit"} variant={"default"}> 确认调整 </Button></DialogFooter></form></DialogContent></Dialog></div></CardContent></Card>
<Card ><CardHeader ><CardTitle className={"flex items-center gap-2"}><AlertCircle className={"w-5 h-5"} />
 调整说明 </CardTitle></CardHeader>
<CardContent ><div className={"adjust-notice"}><h4 className={"notice-title"}>注意事项</h4>
<ul className={"notice-list"}><li >信用调整需要谨慎操作，调整后将记录到信用日志中</li>
<li >每次调整分数范围为 -20 到 +20 分</li>
<li >调整原因必须填写，以便后续追溯</li>
<li >调整后的信用分数范围为 0-100 分</li>
<li >信用等级会根据新的分数自动更新</li></ul></div></CardContent></Card></>)}
<><Card className={"mb-6"}><CardHeader ><CardTitle className={"flex items-center gap-2"}><Edit className={"w-5 h-5"} />
 商户信用信息 </CardTitle></CardHeader>
<CardContent ><div className={"credit-info-grid"}><div className={"info-row"}><span className={"label"}>商户 ID</span>
<span className={"value"}>{credit.value?.merchantId}</span></div>
<div className={"info-row"}><span className={"label"}>当前信用分</span>
<span className={"value"}>{credit.value?.creditScore}
 分</span></div>
<div className={"info-row"}><span className={"label"}>信用等级</span>
<ElTag type={getCreditLevelTagType(credit.value?.creditLevel)}>{getCreditLevelName(credit.value?.creditLevel)}</ElTag></div>
<div className={"info-row"}><span className={"label"}>上次计算时间</span>
<span className={"value"}>{formatDateTime(credit.value?.lastCalculationTime || '')}</span></div>
<div className={"info-row"}><span className={"label"}>手动调整分数</span>
<span className={"value"}>{credit.value?.manualAdjustScore || 0}
 分</span></div>
<div className={"info-row"}><span className={"label"}>调整原因</span>
<span className={"value"}>{credit.value?.adjustReason || '无'}</span></div>
<div className={"info-row"}><span className={"label"}>调整时间</span>
<span className={"value"}>{formatDateTime(credit.value?.adjustTime || '')}</span></div></div>
<div className={"mt-6 flex justify-end"}><Dialog open={adjustDialogVisible.value} onOpenChange={(v) => { adjustDialogVisible.value = v }}><DialogTrigger asChild={true}><Button variant={"default"}><Edit className={"w-4 h-4 mr-1"} />
 调整信用 </Button></DialogTrigger>
<DialogContent className={"sm:max-w-[500px]"}><DialogHeader ><DialogTitle >调整商户信用</DialogTitle>
<DialogDescription > 请谨慎调整商户信用分数，调整后将记录日志 </DialogDescription></DialogHeader>
<form className={"space-y-4"} onSubmit={(e) => { e.preventDefault(); return (handleAdjust)(e) }}><div className={"space-y-2"}><Label htmlFor={"adjustScore"}>调整分数 
<span className={"text-red-500"}>*</span></Label>
<div className={"flex items-center gap-2"}><span className={"text-sm text-gray-500"}>-</span>
<Input id={"adjustScore"} value={adjustForm.value?.adjustScore ?? ''} onChange={(e) => { adjustForm.value.adjustScore = e.target?.value ?? e }} type={"number"} placeholder={"输入调整分数（-20 到 +20）"} min={"-20"} max={"20"} className={cn("", { 'border-red-500': formErrors.value?.adjustScore })} />
<span className={"text-sm text-gray-500"}>+</span></div>
{formErrors.value?.adjustScore ? (<p className={"text-sm text-red-500"}>{formErrors.value?.adjustScore}</p>) : null}
<p className={"text-xs text-gray-500"}>正数加分，负数扣分，范围：-20 到 +20</p></div>
<div className={"space-y-2"}><Label htmlFor={"adjustReason"}>调整原因 
<span className={"text-red-500"}>*</span></Label>
<textarea id={"adjustReason"} value={adjustForm.value?.adjustReason ?? ''} onChange={(e) => { adjustForm.value.adjustReason = e.target.value }} placeholder={"请输入调整原因"} className={cn("flex min-h-[100px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2", { 'border-red-500': formErrors.value?.adjustReason })} />
{formErrors.value?.adjustReason ? (<p className={"text-sm text-red-500"}>{formErrors.value?.adjustReason}</p>) : null}</div>
<div className={"space-y-2"}><Label htmlFor={"approvalRemark"}>审批备注</Label>
<textarea className={"flex min-h-[60px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"} id={"approvalRemark"} value={adjustForm.value?.approvalRemark ?? ''} onChange={(e) => { adjustForm.value.approvalRemark = e.target.value }} placeholder={"可选，填写审批备注"} /></div>
<DialogFooter ><Button type={"button"} variant={"outline"} onClick={(e) => { adjustDialogVisible.value = false }}> 取消 </Button>
<Button type={"submit"} variant={"default"}> 确认调整 </Button></DialogFooter></form></DialogContent></Dialog></div></CardContent></Card>
<Card ><CardHeader ><CardTitle className={"flex items-center gap-2"}><AlertCircle className={"w-5 h-5"} />
 调整说明 </CardTitle></CardHeader>
<CardContent ><div className={"adjust-notice"}><h4 className={"notice-title"}>注意事项</h4>
<ul className={"notice-list"}><li >信用调整需要谨慎操作，调整后将记录到信用日志中</li>
<li >每次调整分数范围为 -20 到 +20 分</li>
<li >调整原因必须填写，以便后续追溯</li>
<li >调整后的信用分数范围为 0-100 分</li>
<li >信用等级会根据新的分数自动更新</li></ul></div></CardContent></Card></></div>
    ) }
  })
  return __vm.__jsx()
}

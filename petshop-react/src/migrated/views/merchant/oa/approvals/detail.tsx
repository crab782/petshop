// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/oa/approvals/detail.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, onMounted } from '@/migration/compat'
import { useRoute, useRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
import { ArrowLeft, Check, X } from '@/migration/compat/icons'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardContent, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import type { Approval, ApprovalRecord } from '@/api/oa'
import { getApprovalById, approveApproval, getApprovalRecords } from '@/api/oa'

export const Detail = DetailPage
export default function DetailPage() {
  const __vm = useCompatSetup(() => {
const route = useRoute()
const router = useRouter()

const loading = ref(false)
const submitting = ref(false)

const approval = ref<Approval | null>(null)
const records = ref<ApprovalRecord[]>([])
const opinion = ref('')

const getApprovalDetail = async () => {
  const id = route.query.id as string
  if (!id) {
    toast.error('审批 ID 不能为空')
    router.back()
    return
  }

  loading.value = true
  try {
    approval.value = await getApprovalById(Number(id))
  } catch (error) {
    console.error('获取审批详情失败:', error)
  } finally {
    loading.value = false
  }
}

const getRecords = async () => {
  const id = route.query.id as string
  if (!id) return

  try {
    records.value = await getApprovalRecords(Number(id))
  } catch (error) {
    console.error('获取审批记录失败:', error)
  }
}

const handleApprove = async (approved: boolean) => {
  if (!approval.value) return

  submitting.value = true
  try {
    await approveApproval(approval.value.id, approved, opinion.value || undefined)
    toast.success(approved ? '审批通过' : '已拒绝')
    getApprovalDetail()
    getRecords()
    opinion.value = ''
  } catch (error) {
    console.error('审批操作失败:', error)
  } finally {
    submitting.value = false
  }
}

const goBack = () => {
  router.back()
}

const formatDate = (date: string) => {
  return new Date(date).toLocaleString('zh-CN')
}

const getTypeName = (type: string) => {
  const types: Record<string, string> = {
    leave: '请假审批',
    expense: '费用报销',
    purchase: '采购申请',
    contract: '合同审批',
    other: '其他'
  }
  return types[type] || type
}

const getStatusInfo = (status: string) => {
  const statusMap: Record<string, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
    pending: { label: '待审批', variant: 'outline' },
    processing: { label: '审批中', variant: 'default' },
    approved: { label: '已通过', variant: 'secondary' },
    rejected: { label: '已拒绝', variant: 'destructive' },
    withdrawn: { label: '已撤回', variant: 'outline' }
  }
  return statusMap[status] || { label: status, variant: 'default' }
}

onMounted(() => {
  getApprovalDetail()
  getRecords()
})

    return { __jsx: () => (
<div className={"vs-gc6jru approval-detail max-w-4xl mx-auto"}>{loading.value ? (<Card ><CardContent className={"py-12 flex justify-center"}><div className={"animate-spin rounded-full h-8 w-8 border-b-2 border-primary"} /></CardContent></Card>) : ((approval.value ? (<Card ><CardHeader ><div className={"flex items-center gap-4"}><Button className={"flex items-center gap-2"} variant={"ghost"} onClick={goBack}><ArrowLeft className={"w-4 h-4"} />
 返回 </Button>
<h2 className={"text-xl font-semibold flex-1"}>审批详情</h2></div></CardHeader>
<CardContent className={"space-y-8"}><div ><CardTitle className={"text-lg font-semibold mb-4 flex items-center gap-2 border-l-4 border-blue-500 pl-3"}>基本信息</CardTitle>
<div className={"rounded-lg border overflow-hidden"}><div className={"grid grid-cols-2"}><div className={"flex border-b border-r p-3 bg-muted/50"}><span className={"font-medium w-24"}>审批 ID</span>
<span >{approval.value?.id}</span></div>
<div className={"flex border-b p-3 bg-muted/50"}><span className={"font-medium w-24"}>审批类型</span>
<span >{getTypeName(approval.value?.type)}</span></div>
<div className={"flex border-b border-r p-3 col-span-2"}><span className={"font-medium w-24"}>审批名称</span>
<span className={"flex-1"}>{approval.value?.name}</span></div>
<div className={"flex border-b border-r p-3"}><span className={"font-medium w-24"}>申请人</span>
<span >{approval.value?.applicantName}</span></div>
<div className={"flex border-b p-3"}><span className={"font-medium w-24"}>状态</span>
<Badge variant={getStatusInfo(approval.value?.status).variant}>{getStatusInfo(approval.value?.status).label}</Badge></div>
<div className={"flex border-b border-r p-3 col-span-2"}><span className={"font-medium w-24"}>申请原因</span>
<span className={"flex-1"}>{approval.value?.reason}</span></div>
<div className={"flex border-b border-r p-3"}><span className={"font-medium w-24"}>创建时间</span>
<span >{formatDate(approval.value?.createdAt)}</span></div>
<div className={"flex border-b p-3"}><span className={"font-medium w-24"}>更新时间</span>
<span >{formatDate(approval.value?.updatedAt)}</span></div>
{approval.value?.attachments && approval.value?.attachments.length > 0 ? (<div className={"flex p-3 col-span-2"}><span className={"font-medium w-24"}>附件</span>
<div className={"flex gap-2 flex-wrap"}>{(approval.value?.attachments)?.map((file, index) => (<Badge className={"text-xs"} key={index} variant={"outline"}>{file}</Badge>))}</div></div>) : null}</div></div></div>
<div ><CardTitle className={"text-lg font-semibold mb-4 flex items-center gap-2 border-l-4 border-blue-500 pl-3"}>审批进度</CardTitle>
<div className={"flex items-center gap-2 justify-between p-4 bg-muted rounded-lg"}>{(records.value)?.map((record, index) => (<div className={"flex flex-col items-center flex-1"} key={index}><div className={cn("w-8 h-8 rounded-full flex items-center justify-center mb-2", {
                'bg-green-500 text-white': record.action === 'approve',
                'bg-red-500 text-white': record.action === 'reject',
                'bg-blue-500 text-white': !record.action
              })}>{record.action === 'approve' ? (<Check className={"w-4 h-4"} />) : ((record.action === 'reject' ? (<X className={"w-4 h-4"} />) : (<span >{index + 1}</span>)))}
{record.action === 'reject' ? (<X className={"w-4 h-4"} />) : (<span >{index + 1}</span>)}
null</div>
<span className={"text-sm font-medium"}>{record.nodeName}</span>
<span className={"text-xs text-muted-foreground"}>{record.operatorName}</span></div>))}</div></div>
<div ><CardTitle className={"text-lg font-semibold mb-4 flex items-center gap-2 border-l-4 border-blue-500 pl-3"}>审批记录</CardTitle>
{records.value?.length > 0 ? (<div className={"space-y-4"}>{(records.value)?.map((record) => (<div className={"border-l-2 border-muted pl-4 pb-4 relative"} key={record.id}><div className={cn("absolute -left-1.5 top-0 w-3 h-3 rounded-full", record.action === 'approve' ? 'bg-green-500' : 'bg-red-500')} />
<div className={"rounded-lg border p-4 ml-2"}><h4 className={"font-medium"}>{record.nodeName}
 - 
{record.operatorName}</h4>
<div className={"flex items-center gap-2 mt-1"}><Badge className={"text-xs"} variant={record.action === 'approve' ? 'secondary' : 'destructive'}>{record.action === 'approve' ? '通过' : '拒绝'}</Badge>
{record.opinion ? (<span className={"text-sm text-muted-foreground"}>审批意见：
{record.opinion}</span>) : null}</div></div>
<div className={"text-xs text-muted-foreground mt-1"}>{formatDate(record.operatedAt)}</div></div>))}</div>) : (<div className={"text-center text-muted-foreground py-8"}>暂无审批记录</div>)}
null</div>
{approval.value?.status === 'pending' || approval.value?.status === 'processing' ? (<div className={"p-5 bg-muted rounded-lg"}><CardTitle className={"text-lg font-semibold mb-4 flex items-center gap-2 border-l-4 border-blue-500 pl-3"}>审批操作</CardTitle>
<textarea className={"w-full rounded-md border border-input bg-background px-3 py-2 text-sm min-h-[80px] mb-4 focus:outline-none focus:ring-2 focus:ring-ring"} value={opinion.value ?? ''} onChange={(e) => { opinion.value = e.target.value }} placeholder={"请输入审批意见（选填）"} />
<div className={"flex gap-2"}><Button className={"flex items-center gap-2"} variant={"secondary"} onClick={(e) => { handleApprove(true) }} loading={submitting.value}><Check className={"w-4 h-4"} />
 通过 </Button>
<Button className={"flex items-center gap-2"} variant={"destructive"} onClick={(e) => { handleApprove(false) }} loading={submitting.value}><X className={"w-4 h-4"} />
 拒绝 </Button></div></div>) : null}</CardContent></Card>) : null))}
{approval.value ? (<Card ><CardHeader ><div className={"flex items-center gap-4"}><Button className={"flex items-center gap-2"} variant={"ghost"} onClick={goBack}><ArrowLeft className={"w-4 h-4"} />
 返回 </Button>
<h2 className={"text-xl font-semibold flex-1"}>审批详情</h2></div></CardHeader>
<CardContent className={"space-y-8"}><div ><CardTitle className={"text-lg font-semibold mb-4 flex items-center gap-2 border-l-4 border-blue-500 pl-3"}>基本信息</CardTitle>
<div className={"rounded-lg border overflow-hidden"}><div className={"grid grid-cols-2"}><div className={"flex border-b border-r p-3 bg-muted/50"}><span className={"font-medium w-24"}>审批 ID</span>
<span >{approval.value?.id}</span></div>
<div className={"flex border-b p-3 bg-muted/50"}><span className={"font-medium w-24"}>审批类型</span>
<span >{getTypeName(approval.value?.type)}</span></div>
<div className={"flex border-b border-r p-3 col-span-2"}><span className={"font-medium w-24"}>审批名称</span>
<span className={"flex-1"}>{approval.value?.name}</span></div>
<div className={"flex border-b border-r p-3"}><span className={"font-medium w-24"}>申请人</span>
<span >{approval.value?.applicantName}</span></div>
<div className={"flex border-b p-3"}><span className={"font-medium w-24"}>状态</span>
<Badge variant={getStatusInfo(approval.value?.status).variant}>{getStatusInfo(approval.value?.status).label}</Badge></div>
<div className={"flex border-b border-r p-3 col-span-2"}><span className={"font-medium w-24"}>申请原因</span>
<span className={"flex-1"}>{approval.value?.reason}</span></div>
<div className={"flex border-b border-r p-3"}><span className={"font-medium w-24"}>创建时间</span>
<span >{formatDate(approval.value?.createdAt)}</span></div>
<div className={"flex border-b p-3"}><span className={"font-medium w-24"}>更新时间</span>
<span >{formatDate(approval.value?.updatedAt)}</span></div>
{approval.value?.attachments && approval.value?.attachments.length > 0 ? (<div className={"flex p-3 col-span-2"}><span className={"font-medium w-24"}>附件</span>
<div className={"flex gap-2 flex-wrap"}>{(approval.value?.attachments)?.map((file, index) => (<Badge className={"text-xs"} key={index} variant={"outline"}>{file}</Badge>))}</div></div>) : null}</div></div></div>
<div ><CardTitle className={"text-lg font-semibold mb-4 flex items-center gap-2 border-l-4 border-blue-500 pl-3"}>审批进度</CardTitle>
<div className={"flex items-center gap-2 justify-between p-4 bg-muted rounded-lg"}>{(records.value)?.map((record, index) => (<div className={"flex flex-col items-center flex-1"} key={index}><div className={cn("w-8 h-8 rounded-full flex items-center justify-center mb-2", {
                'bg-green-500 text-white': record.action === 'approve',
                'bg-red-500 text-white': record.action === 'reject',
                'bg-blue-500 text-white': !record.action
              })}>{record.action === 'approve' ? (<Check className={"w-4 h-4"} />) : ((record.action === 'reject' ? (<X className={"w-4 h-4"} />) : (<span >{index + 1}</span>)))}
{record.action === 'reject' ? (<X className={"w-4 h-4"} />) : (<span >{index + 1}</span>)}
null</div>
<span className={"text-sm font-medium"}>{record.nodeName}</span>
<span className={"text-xs text-muted-foreground"}>{record.operatorName}</span></div>))}</div></div>
<div ><CardTitle className={"text-lg font-semibold mb-4 flex items-center gap-2 border-l-4 border-blue-500 pl-3"}>审批记录</CardTitle>
{records.value?.length > 0 ? (<div className={"space-y-4"}>{(records.value)?.map((record) => (<div className={"border-l-2 border-muted pl-4 pb-4 relative"} key={record.id}><div className={cn("absolute -left-1.5 top-0 w-3 h-3 rounded-full", record.action === 'approve' ? 'bg-green-500' : 'bg-red-500')} />
<div className={"rounded-lg border p-4 ml-2"}><h4 className={"font-medium"}>{record.nodeName}
 - 
{record.operatorName}</h4>
<div className={"flex items-center gap-2 mt-1"}><Badge className={"text-xs"} variant={record.action === 'approve' ? 'secondary' : 'destructive'}>{record.action === 'approve' ? '通过' : '拒绝'}</Badge>
{record.opinion ? (<span className={"text-sm text-muted-foreground"}>审批意见：
{record.opinion}</span>) : null}</div></div>
<div className={"text-xs text-muted-foreground mt-1"}>{formatDate(record.operatedAt)}</div></div>))}</div>) : (<div className={"text-center text-muted-foreground py-8"}>暂无审批记录</div>)}
null</div>
{approval.value?.status === 'pending' || approval.value?.status === 'processing' ? (<div className={"p-5 bg-muted rounded-lg"}><CardTitle className={"text-lg font-semibold mb-4 flex items-center gap-2 border-l-4 border-blue-500 pl-3"}>审批操作</CardTitle>
<textarea className={"w-full rounded-md border border-input bg-background px-3 py-2 text-sm min-h-[80px] mb-4 focus:outline-none focus:ring-2 focus:ring-ring"} value={opinion.value ?? ''} onChange={(e) => { opinion.value = e.target.value }} placeholder={"请输入审批意见（选填）"} />
<div className={"flex gap-2"}><Button className={"flex items-center gap-2"} variant={"secondary"} onClick={(e) => { handleApprove(true) }} loading={submitting.value}><Check className={"w-4 h-4"} />
 通过 </Button>
<Button className={"flex items-center gap-2"} variant={"destructive"} onClick={(e) => { handleApprove(false) }} loading={submitting.value}><X className={"w-4 h-4"} />
 拒绝 </Button></div></div>) : null}</CardContent></Card>) : null}</div>
    ) }
  })
  return __vm.__jsx()
}

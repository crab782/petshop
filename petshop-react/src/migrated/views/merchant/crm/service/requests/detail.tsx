// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/crm/service/requests/detail.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, onMounted } from '@/migration/compat'
import { getRoute, getRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
import { ArrowLeft } from '@/migration/compat/icons'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardContent, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { getServiceRequestDetail, updateServiceRequest, type ServiceRequest } from '@/api/crm'

export const Detail = DetailPage
export default function DetailPage() {
  const __vm = useCompatSetup(() => {
const route = getRoute()
const router = getRouter()

const loading = ref(false)
const submitting = ref(false)
const requestDetail = ref<ServiceRequest | null>(null)
const responseContent = ref('')

const typeMap: Record<string, { text: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
  complaint: { text: '投诉', variant: 'destructive' },
  suggestion: { text: '建议', variant: 'default' },
  consultation: { text: '咨询', variant: 'outline' },
  after_sales: { text: '售后', variant: 'secondary' }
}

const statusMap: Record<string, { text: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
  pending: { text: '待处理', variant: 'destructive' },
  processing: { text: '处理中', variant: 'default' },
  resolved: { text: '已解决', variant: 'secondary' },
  closed: { text: '已关闭', variant: 'outline' }
}

const priorityMap: Record<string, { text: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
  low: { text: '低', variant: 'outline' },
  medium: { text: '中', variant: 'default' },
  high: { text: '高', variant: 'destructive' },
  urgent: { text: '紧急', variant: 'destructive' }
}

const fetchRequestDetail = async () => {
  const id = route.params.id as string
  loading.value = true
  try {
    requestDetail.value = await getServiceRequestDetail(Number(id))
  } catch (error) {
    toast.error('获取请求详情失败')
  } finally {
    loading.value = false
  }
}

const handleUpdateStatus = async (status: ServiceRequest['status']) => {
  if (!requestDetail.value) return
  submitting.value = true
  try {
    await updateServiceRequest(requestDetail.value.id, { status })
    toast.success('更新成功')
    fetchRequestDetail()
  } catch (error) {
    toast.error('更新失败')
  } finally {
    submitting.value = false
  }
}

const handleSubmitResponse = async () => {
  if (!requestDetail.value || !responseContent.value.trim()) {
    toast.warning('请输入回复内容')
    return
  }
  submitting.value = true
  try {
    await updateServiceRequest(requestDetail.value.id, {
      response: responseContent.value,
      responseTime: new Date().toISOString()
    })
    toast.success('回复成功')
    responseContent.value = ''
    fetchRequestDetail()
  } catch (error) {
    toast.error('回复失败')
  } finally {
    submitting.value = false
  }
}

const formatDateTime = (dateStr: string) => new Date(dateStr).toLocaleString('zh-CN')

onMounted(() => fetchRequestDetail())

    return { __jsx: () => (
<div className={"vs-ugd186 request-detail max-w-5xl mx-auto"}><Card ><CardHeader ><div className={"flex items-center justify-between"}><div className={"flex items-center gap-4"}><Button variant={"ghost"} onClick={(e) => { router.back() }}><ArrowLeft className={"w-4 h-4 mr-2"} />
返回 </Button>
<h2 className={"text-xl font-semibold"}>服务请求详情</h2></div>
<div className={"flex gap-2"}><Button variant={"secondary"} onClick={(e) => { handleUpdateStatus('processing') }}>开始处理</Button>
<Button onClick={(e) => { handleUpdateStatus('resolved') }}>标记为已解决</Button>
<Button variant={"outline"} onClick={(e) => { handleUpdateStatus('closed') }}>关闭请求</Button></div></div></CardHeader></Card>
<div className={"flex justify-center py-8"}><div className={"animate-spin rounded-full h-8 w-8 border-b-2 border-primary"} /></div>
<div className={"grid gap-4 mt-4 md:grid-cols-3"}><div className={"md:col-span-2 space-y-4"}><Card ><CardHeader ><CardTitle className={"text-base border-l-4 border-blue-500 pl-3"}>请求信息</CardTitle></CardHeader>
<CardContent ><div className={"rounded-lg border overflow-hidden"}><div className={"grid grid-cols-2"}><div className={"flex border-b border-r p-3 bg-muted/50"}><span className={"font-medium w-20"}>请求编号</span>
<span >{requestDetail.value?.id}</span></div>
<div className={"flex border-b p-3 bg-muted/50"}><span className={"font-medium w-20"}>类型</span>
<Badge variant={typeMap[requestDetail.value?.type]?.variant}>{typeMap[requestDetail.value?.type]?.text}</Badge></div>
<div className={"flex border-b border-r p-3"}><span className={"font-medium w-20"}>优先级</span>
<Badge variant={priorityMap[requestDetail.value?.priority]?.variant}>{priorityMap[requestDetail.value?.priority]?.text}</Badge></div>
<div className={"flex border-b p-3"}><span className={"font-medium w-20"}>状态</span>
<Badge variant={statusMap[requestDetail.value?.status]?.variant}>{statusMap[requestDetail.value?.status]?.text}</Badge></div>
<div className={"flex border-b border-r p-3 col-span-2"}><span className={"font-medium w-20"}>标题</span>
<span className={"flex-1"}>{requestDetail.value?.title}</span></div>
<div className={"flex border-b border-r p-3 col-span-2"}><span className={"font-medium w-20"}>内容</span>
<span className={"flex-1 whitespace-pre-wrap break-words"}>{requestDetail.value?.content}</span></div>
<div className={"flex border-b border-r p-3"}><span className={"font-medium w-20"}>创建时间</span>
<span >{formatDateTime(requestDetail.value?.createTime)}</span></div>
<div className={"flex border-b p-3"}><span className={"font-medium w-20"}>更新时间</span>
<span >{formatDateTime(requestDetail.value?.updateTime)}</span></div>
<div className={"flex border-r p-3"}><span className={"font-medium w-20"}>处理人</span>
<span >{requestDetail.value?.handlerName || '未分配'}</span></div>
<div className={"p-3"}><span className={"font-medium w-20"}>回复时间</span>
<span >{formatDateTime(requestDetail.value?.responseTime)}</span></div>
<div className={"p-3 col-span-2"}><span className={"font-medium w-20"}>回复内容</span>
<span className={"flex-1 whitespace-pre-wrap break-words"}>{requestDetail.value?.response}</span></div>
<div className={"p-3"}><span className={"font-medium w-20"}>满意度</span>
<div className={"text-yellow-500"}>{'★'.repeat(Math.round(requestDetail.value?.satisfaction))}
{'☆'.repeat(5 - Math.round(requestDetail.value?.satisfaction))}</div></div></div></div></CardContent></Card>
<Card ><CardHeader ><CardTitle className={"text-base border-l-4 border-blue-500 pl-3"}>回复请求</CardTitle></CardHeader>
<CardContent ><textarea className={"w-full rounded-md border border-input bg-background px-3 py-2 text-sm min-h-[100px]"} placeholder={"请输入回复内容"} />
<Button className={"mt-3"} onClick={handleSubmitResponse} loading={submitting.value}>提交回复</Button></CardContent></Card></div>
<div className={"space-y-4"}><Card ><CardHeader ><CardTitle className={"text-base border-l-4 border-blue-500 pl-3"}>客户信息</CardTitle></CardHeader>
<CardContent ><div className={"text-center py-4"}><div className={"w-16 h-16 rounded-full bg-primary/10 text-primary text-xl font-bold flex items-center justify-center mx-auto"}>{requestDetail.value?.customerName.charAt(0)}</div>
<div className={"font-medium mt-3"}>{requestDetail.value?.customerName}</div></div></CardContent></Card>
<Card ><CardHeader ><CardTitle className={"text-base border-l-4 border-blue-500 pl-3"}>处理记录</CardTitle></CardHeader>
<CardContent ><div className={"space-y-4"}><div className={"border-l-2 border-muted pl-4 relative pb-4"}><div className={"absolute -left-1.5 top-0 w-3 h-3 rounded-full bg-blue-500"} />
<div className={"ml-2"}><div className={"text-sm font-medium"}>请求创建</div>
<div className={"text-xs text-muted-foreground mt-1"}>{formatDateTime(requestDetail.value?.createTime || '')}</div></div></div>
<div className={"border-l-2 border-muted pl-4 relative pb-4"}><div className={"absolute -left-1.5 top-0 w-3 h-3 rounded-full bg-yellow-500"} />
<div className={"ml-2"}><div className={"text-sm font-medium"}>分配给 
{requestDetail.value?.handlerName}</div>
<div className={"text-xs text-muted-foreground mt-1"}>{formatDateTime(requestDetail.value?.updateTime)}</div></div></div>
<div className={"border-l-2 border-muted pl-4 relative pb-4"}><div className={"absolute -left-1.5 top-0 w-3 h-3 rounded-full bg-green-500"} />
<div className={"ml-2"}><div className={"text-sm font-medium"}>已回复</div>
<div className={"text-xs text-muted-foreground mt-1"}>{formatDateTime(requestDetail.value?.responseTime)}</div></div></div>
<div className={"border-l-2 border-muted pl-4"}><div className={"absolute -left-1.5 top-0 w-3 h-3 rounded-full bg-red-500"} />
<div className={"ml-2"}><div className={"text-sm font-medium"}>客户评分：
{requestDetail.value?.satisfaction}
星</div>
<div className={"text-xs text-muted-foreground mt-1"}>{requestDetail.value?.satisfactionComment}</div></div></div></div></CardContent></Card></div></div></div>
    ) }
  })
  return __vm.__jsx()
}

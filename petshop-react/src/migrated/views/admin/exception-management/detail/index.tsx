// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/exception-management/detail/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, onMounted, computed } from '@/migration/compat'
import { getRoute, getRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
import {
  getExceptionDetail,
  handleException,
  getExceptionHandlingHistory,
  type ExceptionRecord,
  type ExceptionHandlingRecord
} from '@/api/admin/exception-management'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  ArrowLeft,
  AlertTriangle,
  Briefcase,
  Database,
  Shield,
  Gauge,
  HelpCircle,
  Info,
  FileText,
  Code,
  Link2,
  Wrench,
  History,
  Play,
  CheckCircle,
  XCircle,
  Loader2,
  Paperclip
} from '@/migration/compat/icons'
import { DynamicComponent } from '@/migration/compat/jsx'



export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const route = getRoute()
const router = getRouter()
const loading = ref(false)
const exception = ref<ExceptionRecord | null>(null)
const handlingHistory = ref<ExceptionHandlingRecord[]>([])
const comment = ref('')
const processing = ref(false)

const exceptionId = computed(() => {
  return Number(route.params.id)
})

const exceptionTypeMap: Record<string, any> = {
  system: { label: '系统异常', variant: 'destructive', icon: AlertTriangle },
  business: { label: '业务异常', variant: 'warning', icon: Briefcase },
  data: { label: '数据异常', variant: 'secondary', icon: Database },
  security: { label: '安全异常', variant: 'destructive', icon: Shield },
  performance: { label: '性能异常', variant: 'warning', icon: Gauge },
  other: { label: '其他异常', variant: 'secondary', icon: HelpCircle }
}

const exceptionLevelMap: Record<string, any> = {
  critical: { label: '严重', variant: 'destructive' },
  major: { label: '主要', variant: 'warning' },
  minor: { label: '次要', variant: 'secondary' },
  warning: { label: '警告', variant: 'warning' },
  info: { label: '提示', variant: 'secondary' }
}

const exceptionStatusMap: Record<string, any> = {
  pending: { label: '待处理', variant: 'warning' },
  processing: { label: '处理中', variant: 'default' },
  resolved: { label: '已解决', variant: 'success' },
  ignored: { label: '已忽略', variant: 'secondary' },
  escalated: { label: '已升级', variant: 'destructive' }
}

const fetchExceptionDetail = async () => {
  loading.value = true
  try {
    exception.value = await getExceptionDetail(exceptionId.value)
  } catch (error) {
    toast.error('获取异常详情失败')
    console.error('Error fetching exception detail:', error)
  } finally {
    loading.value = false
  }
}

const fetchHandlingHistory = async () => {
  try {
    handlingHistory.value = await getExceptionHandlingHistory(exceptionId.value)
  } catch (error) {
    console.error('Error fetching handling history:', error)
  }
}

const handleProcess = async () => {
  if (!comment.value.trim()) {
    toast.warning('请输入处理说明')
    return
  }

  processing.value = true
  try {
    await handleException(exceptionId.value, {
      action: 'process',
      comment: comment.value
    })
    toast.success('处理成功')
    comment.value = ''
    await fetchExceptionDetail()
    await fetchHandlingHistory()
  } catch (error) {
    toast.error('处理失败')
  } finally {
    processing.value = false
  }
}

const handleResolve = async () => {
  if (!comment.value.trim()) {
    toast.warning('请输入解决方案')
    return
  }

  processing.value = true
  try {
    await handleException(exceptionId.value, {
      action: 'resolve',
      comment: comment.value
    })
    toast.success('解决成功')
    comment.value = ''
    await fetchExceptionDetail()
    await fetchHandlingHistory()
  } catch (error) {
    toast.error('解决失败')
  } finally {
    processing.value = false
  }
}

const handleIgnore = async () => {
  if (!comment.value.trim()) {
    toast.warning('请输入忽略原因')
    return
  }

  processing.value = true
  try {
    await handleException(exceptionId.value, {
      action: 'ignore',
      comment: comment.value
    })
    toast.success('忽略成功')
    comment.value = ''
    await fetchExceptionDetail()
    await fetchHandlingHistory()
  } catch (error) {
    toast.error('忽略失败')
  } finally {
    processing.value = false
  }
}

const handleBack = () => {
  router.push('/admin/exceptions')
}

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleString('zh-CN')
}

const getActionVariant = (action: string) => {
  const actionMap: Record<string, string> = {
    assign: 'default',
    process: 'success',
    resolve: 'success',
    ignore: 'secondary',
    escalate: 'destructive',
    comment: 'warning'
  }
  return actionMap[action] || 'secondary'
}

onMounted(() => {
  fetchExceptionDetail()
  fetchHandlingHistory()
})

    return { __jsx: () => (
<div className={"vs-sziadq exception-detail-page space-y-6"}><div className={"flex items-center gap-4"}><Button variant={"ghost"} size={"icon"} onClick={handleBack}><ArrowLeft className={"h-5 w-5"} /></Button>
<div className={"flex items-center gap-4"}><h1 className={"text-xl font-bold"}>异常详情</h1>
<Badge className={"text-sm px-3 py-1"} variant={exceptionStatusMap[exception.value?.status]?.variant}>{exceptionStatusMap[exception.value?.status]?.label}</Badge></div></div>
<div className={"relative"}><div className={"absolute inset-0 bg-background/50 flex items-center justify-center z-10 rounded-lg"}><div className={"flex items-center gap-2"}><Loader2 className={"h-4 w-4 animate-spin"} />
<span className={"text-sm text-muted-foreground"}>加载中...</span></div></div>
<div className={"space-y-6"}><div className={"grid grid-cols-1 lg:grid-cols-2 gap-6"}><Card ><CardHeader ><div className={"flex items-center gap-2"}><Info className={"h-5 w-5 text-primary"} />
<CardTitle className={"text-lg"}>基本信息</CardTitle></div></CardHeader>
<CardContent ><dl className={"grid grid-cols-2 gap-4"}><div className={"space-y-1"}><dt className={"text-sm text-muted-foreground"}>异常 ID</dt>
<dd className={"font-medium"}>{exception.value?.id}</dd></div>
<div className={"space-y-1"}><dt className={"text-sm text-muted-foreground"}>异常标题</dt>
<dd className={"font-medium"}>{exception.value?.title}</dd></div>
<div className={"space-y-1"}><dt className={"text-sm text-muted-foreground"}>异常类型</dt>
<dd ><Badge variant={exceptionTypeMap[exception.value?.type]?.variant}><DynamicComponent className={"h-3 w-3 mr-1"} is={exceptionTypeMap[exception.value?.type]?.icon} />
 
{exceptionTypeMap[exception.value?.type]?.label}</Badge></dd></div>
<div className={"space-y-1"}><dt className={"text-sm text-muted-foreground"}>异常级别</dt>
<dd ><Badge variant={exceptionLevelMap[exception.value?.level]?.variant}>{exceptionLevelMap[exception.value?.level]?.label}</Badge></dd></div>
<div className={"space-y-1"}><dt className={"text-sm text-muted-foreground"}>异常状态</dt>
<dd ><Badge variant={exceptionStatusMap[exception.value?.status]?.variant}>{exceptionStatusMap[exception.value?.status]?.label}</Badge></dd></div>
<div className={"space-y-1"}><dt className={"text-sm text-muted-foreground"}>所属模块</dt>
<dd className={"font-medium"}>{exception.value?.module}</dd></div>
<div className={"space-y-1"}><dt className={"text-sm text-muted-foreground"}>错误码</dt>
<dd className={"font-medium"}>{exception.value?.errorCode || '-'}</dd></div>
<div className={"space-y-1"}><dt className={"text-sm text-muted-foreground"}>Request ID</dt>
<dd className={"font-medium font-mono text-sm"}>{exception.value?.requestId || '-'}</dd></div></dl></CardContent></Card>
<Card ><CardHeader ><div className={"flex items-center gap-2"}><FileText className={"h-5 w-5 text-primary"} />
<CardTitle className={"text-lg"}>异常描述</CardTitle></div></CardHeader>
<CardContent ><p className={"text-sm leading-relaxed bg-muted/50 p-4 rounded-lg"}>{exception.value?.description}</p></CardContent></Card>
<Card ><CardHeader ><div className={"flex items-center gap-2"}><Code className={"h-5 w-5 text-primary"} />
<CardTitle className={"text-lg"}>堆栈跟踪</CardTitle></div></CardHeader>
<CardContent ><pre className={"bg-[#282c34] text-[#abb2bf] p-4 rounded-lg font-mono text-xs leading-relaxed overflow-x-auto max-h-[400px] overflow-y-auto"}>{exception.value?.stackTrace}</pre></CardContent></Card>
<Card ><CardHeader ><div className={"flex items-center gap-2"}><Link2 className={"h-5 w-5 text-primary"} />
<CardTitle className={"text-lg"}>关联信息</CardTitle></div></CardHeader>
<CardContent ><dl className={"grid grid-cols-2 gap-4"}><div className={"space-y-1"}><dt className={"text-sm text-muted-foreground"}>用户</dt>
<dd className={"font-medium"}>{exception.value?.userName || exception.value?.userId ? `${exception.userName || '未知用户'} (${exception.userId})` : '-'}</dd></div>
<div className={"space-y-1"}><dt className={"text-sm text-muted-foreground"}>商家</dt>
<dd className={"font-medium"}>{exception.value?.merchantName || exception.value?.merchantId ? `${exception.merchantName || '未知商家'} (${exception.merchantId})` : '-'}</dd></div>
<div className={"space-y-1"}><dt className={"text-sm text-muted-foreground"}>订单</dt>
<dd className={"font-medium"}>{exception.value?.orderNo || exception.value?.orderId ? `${exception.orderNo || '未知订单'} (${exception.orderId})` : '-'}</dd></div>
<div className={"space-y-1"}><dt className={"text-sm text-muted-foreground"}>IP 地址</dt>
<dd className={"font-medium font-mono text-sm"}>{exception.value?.ipAddress || '-'}</dd></div>
<div className={"space-y-1"}><dt className={"text-sm text-muted-foreground"}>发生时间</dt>
<dd className={"font-medium"}>{formatDate(exception.value?.occurredAt)}</dd></div>
<div className={"space-y-1"}><dt className={"text-sm text-muted-foreground"}>创建时间</dt>
<dd className={"font-medium"}>{formatDate(exception.value?.createdAt)}</dd></div></dl></CardContent></Card>
<Card ><CardHeader ><div className={"flex items-center gap-2"}><Wrench className={"h-5 w-5 text-primary"} />
<CardTitle className={"text-lg"}>处理信息</CardTitle></div></CardHeader>
<CardContent ><dl className={"grid grid-cols-2 gap-4"}><div className={"space-y-1"}><dt className={"text-sm text-muted-foreground"}>当前处理人</dt>
<dd className={"font-medium"}>{exception.value?.assignedToName || exception.value?.assignedTo ? `${exception.assignedToName || '未分配'} (${exception.assignedTo})` : '未分配'}</dd></div>
<div className={"space-y-1"}><dt className={"text-sm text-muted-foreground"}>分配时间</dt>
<dd className={"font-medium"}>{exception.value?.assignedAt ? formatDate(exception.value?.assignedAt) : '-'}</dd></div>
<div className={"space-y-1"}><dt className={"text-sm text-muted-foreground"}>解决人</dt>
<dd className={"font-medium"}>{exception.value?.resolvedByName || exception.value?.resolvedBy ? `${exception.resolvedByName || '未知'} (${exception.resolvedBy})` : '-'}</dd></div>
<div className={"space-y-1"}><dt className={"text-sm text-muted-foreground"}>解决时间</dt>
<dd className={"font-medium"}>{exception.value?.resolvedAt ? formatDate(exception.value?.resolvedAt) : '-'}</dd></div></dl></CardContent></Card>
<Card ><CardHeader ><div className={"flex items-center gap-2"}><Database className={"h-5 w-5 text-primary"} />
<CardTitle className={"text-lg"}>元数据</CardTitle></div></CardHeader>
<CardContent ><pre className={"bg-muted/50 p-4 rounded-lg font-mono text-xs leading-relaxed overflow-x-auto max-h-[400px] overflow-y-auto"}>{JSON.stringify(JSON.parse(exception.value?.metadata), null, 2)}</pre></CardContent></Card></div>
<Card ><CardHeader ><div className={"flex items-center gap-2"}><Wrench className={"h-5 w-5 text-primary"} />
<CardTitle className={"text-lg"}>处理操作</CardTitle></div></CardHeader>
<CardContent ><div className={"space-y-4"}><textarea className={"flex min-h-[100px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"} placeholder={"请输入处理说明、解决方案或忽略原因..."} maxLength={"2000"} />
<div className={"flex justify-end gap-3"}><Button loading={processing.value} onClick={handleProcess}><Play className={"h-4 w-4 mr-2"} />
 开始处理 </Button>
<Button className={"bg-green-600 hover:bg-green-700 text-white"} variant={"outline"} loading={processing.value} onClick={handleResolve}><CheckCircle className={"h-4 w-4 mr-2"} />
 确认解决 </Button>
<Button variant={"outline"} loading={processing.value} onClick={handleIgnore}><XCircle className={"h-4 w-4 mr-2"} />
 忽略异常 </Button></div></div></CardContent></Card>
<Card ><CardHeader ><div className={"flex items-center gap-2"}><History className={"h-5 w-5 text-primary"} />
<CardTitle className={"text-lg"}>处理历史</CardTitle></div></CardHeader>
<CardContent ><div className={"space-y-4"}>{(handlingHistory.value)?.map((record) => (<div className={"relative pl-6 pb-4 border-l-2 border-muted last:pb-0"} key={record.id}><div className={"absolute -left-[9px] top-0 w-4 h-4 rounded-full bg-primary"} />
<div className={"bg-muted/30 rounded-lg p-4"}><div className={"flex items-center justify-between mb-2"}><span className={"font-medium"}>{record.handlerName}</span>
<Badge variant={getActionVariant(record.action)}>{record.action}</Badge></div>
<p className={"text-sm text-muted-foreground mb-2"}>{record.comment}</p>
<div className={"flex flex-wrap gap-2"}>{(record.attachments)?.map((attachment, index) => (<Badge className={"cursor-pointer"} key={index} variant={"outline"}><Paperclip className={"h-3 w-3 mr-1"} />
 
{attachment}</Badge>))}</div>
<div className={"text-xs text-muted-foreground mt-2"}>{formatDate(record.handledAt)}</div></div></div>))}</div>
null</CardContent></Card></div></div></div>
    ) }
  })
  return __vm.__jsx()
}

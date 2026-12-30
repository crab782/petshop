// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/exception-management/audit/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, reactive, onMounted, computed } from '@/migration/compat'
import { toast } from 'sonner'
import { getExceptionAuditLogs, type ExceptionAuditLog } from '@/api/admin/exception-management'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Search,
  RefreshCw,
  Loader2,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight
} from '@/migration/compat/icons'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const loading = ref(false)
const auditLogs = ref<ExceptionAuditLog[]>([])
const total = ref(0)

const searchForm = reactive({
  page: 1,
  pageSize: 20,
  exceptionId: undefined as number | undefined,
  ruleId: undefined as number | undefined,
  operatorId: undefined as number | undefined,
  action: undefined as string | undefined,
  targetType: undefined as string | undefined,
  startDate: undefined as string | undefined,
  endDate: undefined as string | undefined
})

const actionOptions = [
  { value: 'view', label: '查看' },
  { value: 'assign', label: '分配' },
  { value: 'process', label: '处理' },
  { value: 'resolve', label: '解决' },
  { value: 'ignore', label: '忽略' },
  { value: 'escalate', label: '升级' },
  { value: 'comment', label: '评论' },
  { value: 'rule_create', label: '创建规则' },
  { value: 'rule_update', label: '更新规则' },
  { value: 'rule_delete', label: '删除规则' },
  { value: 'rule_enable', label: '启用规则' },
  { value: 'rule_disable', label: '禁用规则' }
]

const targetTypeOptions = [
  { value: 'exception', label: '异常' },
  { value: 'rule', label: '规则' },
  { value: 'statistics', label: '统计' }
]

const totalPages = computed(() => {
  return Math.ceil(total.value / searchForm.pageSize)
})

const fetchAuditLogs = async () => {
  loading.value = true
  try {
    auditLogs.value = await getExceptionAuditLogs(searchForm)
    total.value = auditLogs.value.length
  } catch (error) {
    toast.error('获取审计日志失败')
    console.error('Error fetching audit logs:', error)
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  searchForm.page = 1
  fetchAuditLogs()
}

const handleReset = () => {
  searchForm.exceptionId = undefined
  searchForm.ruleId = undefined
  searchForm.operatorId = undefined
  searchForm.action = undefined
  searchForm.targetType = undefined
  searchForm.startDate = undefined
  searchForm.endDate = undefined
  searchForm.page = 1
  fetchAuditLogs()
}

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleString('zh-CN')
}

const getActionVariant = (action: string) => {
  const actionMap: Record<string, string> = {
    view: 'secondary',
    assign: 'default',
    process: 'success',
    resolve: 'success',
    ignore: 'secondary',
    escalate: 'destructive',
    comment: 'warning',
    rule_create: 'success',
    rule_update: 'default',
    rule_delete: 'destructive',
    rule_enable: 'success',
    rule_disable: 'secondary'
  }
  return actionMap[action] || 'secondary'
}

const handlePageChange = (page: number) => {
  searchForm.page = page
  fetchAuditLogs()
}

const handlePageSizeChange = (size: number) => {
  searchForm.pageSize = size
  searchForm.page = 1
  fetchAuditLogs()
}

onMounted(() => {
  fetchAuditLogs()
})

    return { __jsx: () => (
<div className={"vs-om9p3k exception-audit-page space-y-6"}><Card ><CardHeader className={"pb-4"}><CardTitle className={"text-lg"}>审计日志搜索</CardTitle></CardHeader>
<CardContent ><div className={"flex flex-wrap items-end gap-4"}><div className={"flex flex-col gap-2"}><label className={"text-sm font-medium"}>异常 ID</label>
<Input className={"w-[150px]"} value={searchForm.exceptionId ?? ''} onChange={(e) => { searchForm.exceptionId = e.target?.value ?? e }} type={"number"} placeholder={"异常 ID"} /></div>
<div className={"flex flex-col gap-2"}><label className={"text-sm font-medium"}>规则 ID</label>
<Input className={"w-[150px]"} value={searchForm.ruleId ?? ''} onChange={(e) => { searchForm.ruleId = e.target?.value ?? e }} type={"number"} placeholder={"规则 ID"} /></div>
<div className={"flex flex-col gap-2"}><label className={"text-sm font-medium"}>操作人 ID</label>
<Input className={"w-[150px]"} value={searchForm.operatorId ?? ''} onChange={(e) => { searchForm.operatorId = e.target?.value ?? e }} type={"number"} placeholder={"操作人 ID"} /></div>
<div className={"flex flex-col gap-2"}><label className={"text-sm font-medium"}>操作类型</label>
<Select value={searchForm.action} onValueChange={(v) => { searchForm.action = v }}><SelectTrigger className={"w-[150px]"}><SelectValue placeholder={"全部"} /></SelectTrigger>
<SelectContent >{(actionOptions)?.map((opt) => (<SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"flex flex-col gap-2"}><label className={"text-sm font-medium"}>目标类型</label>
<Select value={searchForm.targetType} onValueChange={(v) => { searchForm.targetType = v }}><SelectTrigger className={"w-[120px]"}><SelectValue placeholder={"全部"} /></SelectTrigger>
<SelectContent >{(targetTypeOptions)?.map((opt) => (<SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"flex flex-col gap-2"}><label className={"text-sm font-medium"}>开始日期</label>
<Input className={"w-[160px]"} value={searchForm.startDate ?? ''} onChange={(e) => { searchForm.startDate = e.target?.value ?? e }} type={"date"} /></div>
<div className={"flex flex-col gap-2"}><label className={"text-sm font-medium"}>结束日期</label>
<Input className={"w-[160px]"} value={searchForm.endDate ?? ''} onChange={(e) => { searchForm.endDate = e.target?.value ?? e }} type={"date"} /></div>
<div className={"flex gap-2"}><Button onClick={handleSearch}><Search className={"h-4 w-4 mr-2"} />
 搜索 </Button>
<Button variant={"outline"} onClick={handleReset}><RefreshCw className={"h-4 w-4 mr-2"} />
 重置 </Button></div></div></CardContent></Card>
<Card ><CardHeader ><CardTitle className={"text-lg"}>审计日志列表</CardTitle></CardHeader>
<CardContent ><div className={"rounded-md border"}><div className={"relative"}>{loading.value ? (<div className={"absolute inset-0 bg-background/50 flex items-center justify-center z-10"}><div className={"flex items-center gap-2"}><Loader2 className={"h-4 w-4 animate-spin"} />
<span className={"text-sm text-muted-foreground"}>加载中...</span></div></div>) : null}
<table className={"w-full text-sm"}><thead ><tr className={"border-b bg-muted/50"}><th className={"h-12 px-4 text-left align-middle font-medium w-[80px]"}>ID</th>
<th className={"h-12 px-4 text-left align-middle font-medium w-[100px]"}>异常 ID</th>
<th className={"h-12 px-4 text-left align-middle font-medium w-[100px]"}>规则 ID</th>
<th className={"h-12 px-4 text-left align-middle font-medium w-[120px]"}>操作人</th>
<th className={"h-12 px-4 text-left align-middle font-medium w-[120px]"}>操作类型</th>
<th className={"h-12 px-4 text-left align-middle font-medium w-[100px]"}>目标类型</th>
<th className={"h-12 px-4 text-left align-middle font-medium w-[100px]"}>目标 ID</th>
<th className={"h-12 px-4 text-left align-middle font-medium min-w-[200px]"}>备注</th>
<th className={"h-12 px-4 text-left align-middle font-medium w-[140px]"}>IP 地址</th>
<th className={"h-12 px-4 text-left align-middle font-medium w-[160px]"}>操作时间</th></tr></thead>
<tbody >{(auditLogs.value)?.map((row) => (<tr className={"border-b transition-colors hover:bg-muted/50"} key={row.id}><td className={"p-4"}>{row.id}</td>
<td className={"p-4"}>{row.exceptionId || '-'}</td>
<td className={"p-4"}>{row.ruleId || '-'}</td>
<td className={"p-4"}>{row.operatorName}</td>
<td className={"p-4"}><Badge variant={getActionVariant(row.action)}>{actionOptions.find((opt) => opt.value === row.action)?.label}</Badge></td>
<td className={"p-4"}><Badge variant={"outline"}>{targetTypeOptions.find((opt) => opt.value === row.targetType)?.label}</Badge></td>
<td className={"p-4"}>{row.targetId || '-'}</td>
<td className={"p-4 text-muted-foreground truncate max-w-[200px]"} title={row.comment}>{row.comment || '-'}</td>
<td className={"p-4 font-mono text-sm"}>{row.ipAddress || '-'}</td>
<td className={"p-4 text-muted-foreground"}>{formatDate(row.createdAt)}</td></tr>))}
{auditLogs.value?.length === 0 && !loading.value ? (<tr ><td className={"p-8 text-center text-muted-foreground"} colSpan={"10"}> 暂无数据 </td></tr>) : null}</tbody></table></div></div>
<div className={"flex items-center justify-between mt-4"}><div className={"flex items-center gap-2 text-sm text-muted-foreground"}><span >共 
{total.value}
 条</span>
<span >每页</span>
<select className={"h-8 w-16 rounded-md border border-input bg-background px-2 text-sm"} value={searchForm.pageSize ?? ''} onChange={(e) => { searchForm.pageSize = e.target.value }} onChange={(e) => { handlePageSizeChange(searchForm.pageSize) }}><option value={10}>10</option>
<option value={20}>20</option>
<option value={50}>50</option>
<option value={100}>100</option></select>
<span >条</span></div>
<div className={"flex items-center gap-1"}><Button className={"h-8 w-8"} variant={"outline"} size={"icon"} disabled={searchForm.page === 1} onClick={(e) => { handlePageChange(1) }}><ChevronsLeft className={"h-4 w-4"} /></Button>
<Button className={"h-8 w-8"} variant={"outline"} size={"icon"} disabled={searchForm.page === 1} onClick={(e) => { handlePageChange(searchForm.page - 1) }}><ChevronLeft className={"h-4 w-4"} /></Button>
<div className={"flex items-center gap-1 mx-2"}><span className={"text-sm"}>{searchForm.page}</span>
<span className={"text-sm text-muted-foreground"}>/</span>
<span className={"text-sm text-muted-foreground"}>{totalPages.value}</span></div>
<Button className={"h-8 w-8"} variant={"outline"} size={"icon"} disabled={searchForm.page >= totalPages.value} onClick={(e) => { handlePageChange(searchForm.page + 1) }}><ChevronRight className={"h-4 w-4"} /></Button>
<Button className={"h-8 w-8"} variant={"outline"} size={"icon"} disabled={searchForm.page >= totalPages.value} onClick={(e) => { handlePageChange(totalPages.value) }}><ChevronsRight className={"h-4 w-4"} /></Button></div></div></CardContent></Card></div>
    ) }
  })
  return __vm.__jsx()
}

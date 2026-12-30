// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/pms/service/audit-list/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, onMounted, computed } from '@/migration/compat'
import { toast } from 'sonner'
import {
  getServiceAuditRecords,
  getServiceAuditRecordDetail,
  getAuditStatistics,
  type ServiceAuditRecord
} from '@/api/pms/service-control'
import { usePagination } from '@/migration/compat/composables'
import {
  Search,
  RefreshCw,
  Eye,
  ClipboardCheck,
  CheckCircle,
  XCircle,
  Clock,
  FileText
} from '@/migration/compat/icons'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Label } from '@/components/ui/label'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const loading = ref(false)
const auditList = ref<ServiceAuditRecord[]>([])
const searchQuery = ref('')

const { page, pageSize, total, setPage, setPageSize, setTotal } = usePagination(1, 10)

const statusFilter = ref('')
const typeFilter = ref('')
const dateRange = ref('')

const dialogVisible = ref(false)
const currentAudit = ref<ServiceAuditRecord | null>(null)

const statistics = ref({
  totalCount: 0,
  pendingCount: 0,
  approvedCount: 0,
  rejectedCount: 0,
  passRate: 0
})

const filteredList = computed(() => {
  let result = auditList.value

  if (statusFilter.value) {
    result = result.filter(item => item.status === statusFilter.value)
  }

  if (typeFilter.value) {
    result = result.filter(item => item.auditType === typeFilter.value)
  }

  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    result = result.filter(
      item =>
        item.merchantName?.toLowerCase().includes(query) ||
        item.serviceName?.toLowerCase().includes(query)
    )
  }

  return result
})

const paginatedList = computed(() => {
  const start = (page.value - 1) * pageSize.value
  const end = start + pageSize.value
  return filteredList.value.slice(start, end)
})

const handleSearch = () => {
  setPage(1)
  setTotal(filteredList.value.length)
}

const handleReset = () => {
  searchQuery.value = ''
  statusFilter.value = ''
  typeFilter.value = ''
  dateRange.value = ''
  loadAuditRecords()
}

const handleViewDetail = async (audit: ServiceAuditRecord) => {
  try {
    const res = await getServiceAuditRecordDetail(audit.id)
    if (res.code === 200 && res.data) {
      currentAudit.value = res.data
      dialogVisible.value = true
    }
  } catch (error) {
    toast.error('获取审核详情失败')
    console.error('Error getting audit detail:', error)
  }
}

const loadAuditRecords = async () => {
  loading.value = true
  try {
    const params: any = {
      status: statusFilter.value || undefined,
      auditType: typeFilter.value || undefined,
      dateRange: dateRange.value || undefined,
      page: page.value,
      pageSize: pageSize.value
    }

    const res = await getServiceAuditRecords(params)
    if (res.code === 200 && res.data) {
      auditList.value = res.data
      setTotal(res.data.length)
    }

    loadStatistics()
  } catch (error) {
    toast.error('加载审核记录失败')
    console.error('Error loading audit records:', error)
  } finally {
    loading.value = false
  }
}

const loadStatistics = async () => {
  try {
    const res = await getAuditStatistics({})
    if (res.code === 200 && res.data) {
      statistics.value = res.data
    }
  } catch (error) {
    console.error('Error loading statistics:', error)
  }
}

const getStatusBadgeVariant = (status: string) => {
  const variants: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
    pending: 'secondary',
    approved: 'default',
    rejected: 'destructive'
  }
  return variants[status] || 'outline'
}

const getStatusText = (status: string) => {
  const texts: Record<string, string> = {
    pending: '待审核',
    approved: '已通过',
    rejected: '已拒绝'
  }
  return texts[status] || status
}

const getAuditTypeText = (type: string) => {
  const texts: Record<string, string> = {
    new_service: '新服务上架',
    service_update: '服务信息更新',
    price_change: '价格变更',
    qualification: '资质审核'
  }
  return texts[type] || type
}

onMounted(() => {
  loadAuditRecords()
})

    return { __jsx: () => (
<div className={"vs-j7x062 audit-list p-5"}><nav className={"flex items-center space-x-2 text-sm text-muted-foreground mb-5"}><a className={"hover:text-foreground"} href={"#/pms/dashboard"}>PMS 首页</a>
<span >/</span>
<span >服务项目管控</span>
<span >/</span>
<span className={"text-foreground font-medium"}>服务审核列表</span></nav>
<div className={"grid grid-cols-5 gap-4 mb-5"}><Card className={"stat-card hover:shadow-lg transition-shadow"}><CardContent className={"p-4 flex items-center gap-4"}><div className={"w-14 h-14 rounded-full bg-gradient-to-br from-purple-500 to-purple-700 flex items-center justify-center text-white shrink-0"}><ClipboardCheck size={28} /></div>
<div ><div className={"text-sm text-muted-foreground"}>审核总数</div>
<div className={"text-2xl font-bold"}>{statistics.value?.totalCount}</div></div></CardContent></Card>
<Card className={"stat-card hover:shadow-lg transition-shadow"}><CardContent className={"p-4 flex items-center gap-4"}><div className={"w-14 h-14 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-white shrink-0"}><Clock size={28} /></div>
<div ><div className={"text-sm text-muted-foreground"}>待审核</div>
<div className={"text-2xl font-bold text-amber-500"}>{statistics.value?.pendingCount}</div></div></CardContent></Card>
<Card className={"stat-card hover:shadow-lg transition-shadow"}><CardContent className={"p-4 flex items-center gap-4"}><div className={"w-14 h-14 rounded-full bg-gradient-to-br from-green-400 to-emerald-500 flex items-center justify-center text-white shrink-0"}><CheckCircle size={28} /></div>
<div ><div className={"text-sm text-muted-foreground"}>已通过</div>
<div className={"text-2xl font-bold text-green-500"}>{statistics.value?.approvedCount}</div></div></CardContent></Card>
<Card className={"stat-card hover:shadow-lg transition-shadow"}><CardContent className={"p-4 flex items-center gap-4"}><div className={"w-14 h-14 rounded-full bg-gradient-to-br from-red-400 to-red-600 flex items-center justify-center text-white shrink-0"}><XCircle size={28} /></div>
<div ><div className={"text-sm text-muted-foreground"}>已拒绝</div>
<div className={"text-2xl font-bold text-red-500"}>{statistics.value?.rejectedCount}</div></div></CardContent></Card>
<Card className={"stat-card hover:shadow-lg transition-shadow"}><CardContent className={"p-4 flex items-center gap-4"}><div className={"w-14 h-14 rounded-full bg-gradient-to-br from-cyan-400 to-cyan-600 flex items-center justify-center text-white shrink-0"}><FileText size={28} /></div>
<div ><div className={"text-sm text-muted-foreground"}>通过率</div>
<div className={"text-2xl font-bold"}>{statistics.value?.passRate}
%</div></div></CardContent></Card></div>
<Card className={"search-card mb-5"}><CardContent className={"p-4"}><div className={"flex flex-wrap items-center gap-4"}><div className={"flex items-center gap-2"}><Label className={"whitespace-nowrap"}>关键词搜索</Label>
<div className={"relative"}><Search className={"absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground"} />
<Input className={"w-64 pl-9"} value={searchQuery.value ?? ''} onChange={(e) => { searchQuery.value = e.target?.value ?? e }} placeholder={"请输入商家或服务名称"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} /></div></div>
<div className={"flex items-center gap-2"}><Label className={"whitespace-nowrap"}>审核类型</Label>
<Select value={typeFilter.value} onValueChange={(v) => { typeFilter.value = v }}><SelectTrigger className={"w-32"}><SelectValue placeholder={"全部"} /></SelectTrigger>
<SelectContent ><SelectItem value={true}>全部</SelectItem>
<SelectItem value={"new_service"}>新服务上架</SelectItem>
<SelectItem value={"service_update"}>服务信息更新</SelectItem>
<SelectItem value={"price_change"}>价格变更</SelectItem>
<SelectItem value={"qualification"}>资质审核</SelectItem></SelectContent></Select></div>
<div className={"flex items-center gap-2"}><Label className={"whitespace-nowrap"}>审核状态</Label>
<Select value={statusFilter.value} onValueChange={(v) => { statusFilter.value = v }}><SelectTrigger className={"w-28"}><SelectValue placeholder={"全部"} /></SelectTrigger>
<SelectContent ><SelectItem value={true}>全部</SelectItem>
<SelectItem value={"pending"}>待审核</SelectItem>
<SelectItem value={"approved"}>已通过</SelectItem>
<SelectItem value={"rejected"}>已拒绝</SelectItem></SelectContent></Select></div>
<div className={"flex gap-2"}><Button onClick={handleSearch}><Search className={"h-4 w-4 mr-2"} />
 搜索 </Button>
<Button variant={"outline"} onClick={handleReset}><RefreshCw className={"h-4 w-4 mr-2"} />
 重置 </Button></div></div></CardContent></Card>
<Card className={"table-card"}><CardContent className={"p-0"}><div className={"overflow-x-auto"}><table className={"w-full text-sm"}><thead className={"bg-muted/50 border-b"}><tr ><th className={"px-4 py-3 text-left font-medium"}>审核 ID</th>
<th className={"px-4 py-3 text-left font-medium"}>商家名称</th>
<th className={"px-4 py-3 text-left font-medium"}>服务名称</th>
<th className={"px-4 py-3 text-left font-medium"}>审核类型</th>
<th className={"px-4 py-3 text-left font-medium"}>审核状态</th>
<th className={"px-4 py-3 text-left font-medium"}>提交时间</th>
<th className={"px-4 py-3 text-left font-medium"}>审核时间</th>
<th className={"px-4 py-3 text-left font-medium"}>操作</th></tr></thead>
<tbody >{loading.value ? (<tr ><td className={"px-4 py-8 text-center text-muted-foreground"} colSpan={"8"}> 加载中... </td></tr>) : ((paginatedList.value?.length === 0 ? (<tr ><td className={"px-4 py-8 text-center text-muted-foreground"} colSpan={"8"}> 暂无数据 </td></tr>) : ((paginatedList.value)?.map((item) => (<tr className={"border-b hover:bg-muted/30 transition-colors"} key={item.id}><td className={"px-4 py-3"}>{item.id}</td>
<td className={"px-4 py-3"}>{item.merchantName}</td>
<td className={"px-4 py-3"}>{item.serviceName}</td>
<td className={"px-4 py-3"}><Badge variant={"outline"}>{getAuditTypeText(item.auditType)}</Badge></td>
<td className={"px-4 py-3"}><Badge variant={getStatusBadgeVariant(item.status)}>{getStatusText(item.status)}</Badge></td>
<td className={"px-4 py-3"}>{item.submitTime}</td>
<td className={"px-4 py-3"}>{item.auditTime || '-'}</td>
<td className={"px-4 py-3"}><Button size={"sm"} variant={"outline"} onClick={(e) => { handleViewDetail(item) }}><Eye className={"h-4 w-4 mr-1"} />
 详情 </Button></td></tr>)))))}
{paginatedList.value?.length === 0 ? (<tr ><td className={"px-4 py-8 text-center text-muted-foreground"} colSpan={"8"}> 暂无数据 </td></tr>) : ((paginatedList.value)?.map((item) => (<tr className={"border-b hover:bg-muted/30 transition-colors"} key={item.id}><td className={"px-4 py-3"}>{item.id}</td>
<td className={"px-4 py-3"}>{item.merchantName}</td>
<td className={"px-4 py-3"}>{item.serviceName}</td>
<td className={"px-4 py-3"}><Badge variant={"outline"}>{getAuditTypeText(item.auditType)}</Badge></td>
<td className={"px-4 py-3"}><Badge variant={getStatusBadgeVariant(item.status)}>{getStatusText(item.status)}</Badge></td>
<td className={"px-4 py-3"}>{item.submitTime}</td>
<td className={"px-4 py-3"}>{item.auditTime || '-'}</td>
<td className={"px-4 py-3"}><Button size={"sm"} variant={"outline"} onClick={(e) => { handleViewDetail(item) }}><Eye className={"h-4 w-4 mr-1"} />
 详情 </Button></td></tr>)))}
{(paginatedList.value)?.map((item) => (<tr className={"border-b hover:bg-muted/30 transition-colors"} key={item.id}><td className={"px-4 py-3"}>{item.id}</td>
<td className={"px-4 py-3"}>{item.merchantName}</td>
<td className={"px-4 py-3"}>{item.serviceName}</td>
<td className={"px-4 py-3"}><Badge variant={"outline"}>{getAuditTypeText(item.auditType)}</Badge></td>
<td className={"px-4 py-3"}><Badge variant={getStatusBadgeVariant(item.status)}>{getStatusText(item.status)}</Badge></td>
<td className={"px-4 py-3"}>{item.submitTime}</td>
<td className={"px-4 py-3"}>{item.auditTime || '-'}</td>
<td className={"px-4 py-3"}><Button size={"sm"} variant={"outline"} onClick={(e) => { handleViewDetail(item) }}><Eye className={"h-4 w-4 mr-1"} />
 详情 </Button></td></tr>))}</tbody></table></div>
<div className={"flex items-center justify-between px-4 py-3 border-t"}><div className={"text-sm text-muted-foreground"}> 共 
{total.value}
 条记录 </div>
<div className={"flex items-center gap-2"}><Select modelValue={String(pageSize.value)} onValueChange={(v) => { (v: string) => setPageSize.value(Number(v)) }}><SelectTrigger className={"w-20"}><SelectValue  /></SelectTrigger>
<SelectContent ><SelectItem value={"10"}>10</SelectItem>
<SelectItem value={"20"}>20</SelectItem>
<SelectItem value={"50"}>50</SelectItem>
<SelectItem value={"100"}>100</SelectItem></SelectContent></Select>
<span className={"text-sm text-muted-foreground"}>条/页</span>
<div className={"flex gap-1"}><Button size={"sm"} variant={"outline"} disabled={page.value <= 1} onClick={(e) => { setPage.value(page.value - 1) }}> 上一页 </Button>
<Button size={"sm"} variant={"outline"} disabled={page.value >= Math.ceil(total.value / pageSize.value)} onClick={(e) => { setPage.value(page.value + 1) }}> 下一页 </Button></div></div></div></CardContent></Card>
<Dialog open={dialogVisible.value} onOpenChange={(v) => { dialogVisible.value = v }}><DialogContent className={"max-w-2xl"}><DialogHeader ><DialogTitle >审核详情</DialogTitle></DialogHeader>
{currentAudit.value ? (<div className={"grid grid-cols-2 gap-4 py-4"}><div className={"space-y-1"}><Label className={"text-muted-foreground"}>审核 ID</Label>
<div >{currentAudit.value?.id}</div></div>
<div className={"space-y-1"}><Label className={"text-muted-foreground"}>商家名称</Label>
<div >{currentAudit.value?.merchantName}</div></div>
<div className={"space-y-1"}><Label className={"text-muted-foreground"}>服务名称</Label>
<div >{currentAudit.value?.serviceName}</div></div>
<div className={"space-y-1"}><Label className={"text-muted-foreground"}>审核类型</Label>
<div ><Badge variant={"outline"}>{getAuditTypeText(currentAudit.value?.auditType)}</Badge></div></div>
<div className={"space-y-1"}><Label className={"text-muted-foreground"}>审核状态</Label>
<div ><Badge variant={getStatusBadgeVariant(currentAudit.value?.status)}>{getStatusText(currentAudit.value?.status)}</Badge></div></div>
<div className={"space-y-1"}><Label className={"text-muted-foreground"}>提交时间</Label>
<div >{currentAudit.value?.submitTime}</div></div>
<div className={"space-y-1"}><Label className={"text-muted-foreground"}>审核时间</Label>
<div >{currentAudit.value?.auditTime || '-'}</div></div>
<div className={"space-y-1"}><Label className={"text-muted-foreground"}>审核人</Label>
<div >{currentAudit.value?.auditorName || '-'}</div></div>
<div className={"space-y-1 col-span-2"}><Label className={"text-muted-foreground"}>变更内容</Label>
<div className={"whitespace-pre-wrap"}>{currentAudit.value?.changeContent}</div></div>
{currentAudit.value?.auditComment ? (<div className={"space-y-1 col-span-2"}><Label className={"text-muted-foreground"}>审核意见</Label>
<div className={"whitespace-pre-wrap"}>{currentAudit.value?.auditComment}</div></div>) : null}</div>) : null}</DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}

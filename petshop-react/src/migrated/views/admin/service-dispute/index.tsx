// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/service-dispute/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, onMounted, computed } from '@/migration/compat'
import { toast } from 'sonner'
import { Search, RefreshCw, Eye, User, MessageCircle, CheckCircle, XCircle, SwitchCamera, FileText } from '@/migration/compat/icons'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import {
  getServiceDisputes,
  getServiceDispute,
  assignHandler,
  auditDispute,
  mediateDispute,
  arbitrateDispute,
  merchantResponse as merchantResponseApi,
  confirmResult,
  closeDispute,
  getDisputeStatistics,
  type ServiceDispute,
  type DisputeHandlingRecord
} from '@/api/platform-operations'
import { defineOptions } from '@/migration/compat'


export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
defineOptions({
  name: 'ServiceDispute'
})

const loading = ref(false)
const disputes = ref<ServiceDispute[]>([])
const detailDialogVisible = ref(false)
const selectedDispute = ref<ServiceDispute | null>(null)
const searchKeyword = ref('')
const selectedRows = ref<ServiceDispute[]>([])
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)
const statusFilter = ref('')
const typeFilter = ref('')
const priorityFilter = ref('')
const statsLoading = ref(false)
const disputeStats = ref<any>({})

const handlerDialogVisible = ref(false)
const selectedHandlerId = ref<number | null>(null)
const handlerLoading = ref(false)

const auditDialogVisible = ref(false)
const auditResult = ref('')
const auditLoading = ref(false)

const mediateDialogVisible = ref(false)
const mediationResult = ref('')
const mediateLoading = ref(false)

const arbitrateDialogVisible = ref(false)
const arbitrationResult = ref('')
const arbitrateLoading = ref(false)

const merchantResponseDialogVisible = ref(false)
const merchantResponseText = ref('')
const merchantResponseLoading = ref(false)

const closeDialogVisible = ref(false)
const closeComment = ref('')
const closeLoading = ref(false)

const handlingRecords = ref<DisputeHandlingRecord[]>([])

const statusMap: Record<string, string> = {
  pending: '待处理',
  accepted: '已受理',
  handling: '处理中',
  mediating: '协调中',
  arbitrating: '仲裁中',
  resolved: '已解决',
  closed: '已关闭'
}

const statusBadgeMap: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-800',
  accepted: 'bg-blue-100 text-blue-800',
  handling: 'bg-gray-100 text-gray-800',
  mediating: 'bg-orange-100 text-orange-800',
  arbitrating: 'bg-red-100 text-red-800',
  resolved: 'bg-green-100 text-green-800',
  closed: 'bg-gray-100 text-gray-800'
}

const typeMap: Record<string, string> = {
  service_quality: '服务质量',
  refund: '退款纠纷',
  no_show: '未履约',
  other: '其他'
}

const priorityMap: Record<string, string> = {
  low: '低',
  medium: '中',
  high: '高'
}

const priorityBadgeMap: Record<string, string> = {
  low: 'bg-gray-100 text-gray-800',
  medium: 'bg-orange-100 text-orange-800',
  high: 'bg-red-100 text-red-800'
}

const filteredDisputes = computed(() => {
  let result = disputes.value

  if (searchKeyword.value) {
    const query = searchKeyword.value.toLowerCase()
    result = result.filter(d =>
      d.disputeNo.toLowerCase().includes(query) ||
      d.username.toLowerCase().includes(query) ||
      d.merchantName.toLowerCase().includes(query)
    )
  }

  if (statusFilter.value) {
    result = result.filter(d => d.status === statusFilter.value)
  }

  if (typeFilter.value) {
    result = result.filter(d => d.type === typeFilter.value)
  }

  if (priorityFilter.value) {
    result = result.filter(d => d.priority === priorityFilter.value)
  }

  return result
})

const fetchDisputes = async () => {
  loading.value = true
  try {
    const params: Record<string, any> = {
      page: currentPage.value,
      size: pageSize.value
    }
    if (statusFilter.value) {
      params.status = statusFilter.value
    }
    if (typeFilter.value) {
      params.type = typeFilter.value
    }
    if (priorityFilter.value) {
      params.priority = priorityFilter.value
    }

    const res = await getServiceDisputes(params)
    disputes.value = res.data || []
    total.value = res.data?.length || 0
  } catch {
    toast.error('获取纠纷列表失败')
  } finally {
    loading.value = false
  }
}

const fetchStatistics = async () => {
  statsLoading.value = true
  try {
    const res = await getDisputeStatistics()
    disputeStats.value = res.data || {}
  } catch {
    console.error('获取统计数据失败')
  } finally {
    statsLoading.value = false
  }
}

const handleSearch = () => {
  currentPage.value = 1
  fetchDisputes()
}

const handleReset = () => {
  searchKeyword.value = ''
  statusFilter.value = ''
  typeFilter.value = ''
  priorityFilter.value = ''
  currentPage.value = 1
  fetchDisputes()
}

const handlePageChange = (page: number) => {
  currentPage.value = page
  fetchDisputes()
}

const handleSizeChange = (size: number) => {
  pageSize.value = size
  currentPage.value = 1
  fetchDisputes()
}

const handleViewDetail = async (row: ServiceDispute) => {
  try {
    const res = await getServiceDispute(row.id)
    selectedDispute.value = res.data
    detailDialogVisible.value = true
  } catch {
    toast.error('获取纠纷详情失败')
  }
}

const handleAssignHandler = (row: ServiceDispute) => {
  selectedDispute.value = row
  selectedHandlerId.value = row.assignedHandlerId || null
  handlerDialogVisible.value = true
}

const handleConfirmAssign = async () => {
  if (!selectedDispute.value || !selectedHandlerId.value) {
    toast.warning('请选择处理人')
    return
  }
  try {
    handlerLoading.value = true
    await assignHandler(selectedDispute.value.id, {
      handlerId: selectedHandlerId.value
    })
    toast.success('分配处理人成功')
    fetchDisputes()
    handlerDialogVisible.value = false
  } catch {
    toast.error('分配失败')
  } finally {
    handlerLoading.value = false
  }
}

const handleAudit = (row: ServiceDispute) => {
  selectedDispute.value = row
  auditResult.value = ''
  auditDialogVisible.value = true
}

const handleConfirmAudit = async () => {
  if (!selectedDispute.value || !auditResult.value.trim()) {
    toast.warning('请输入审核结果')
    return
  }
  try {
    auditLoading.value = true
    await auditDispute(selectedDispute.value.id, {
      result: auditResult.value
    })
    toast.success('审核成功')
    fetchDisputes()
    auditDialogVisible.value = false
  } catch {
    toast.error('审核失败')
  } finally {
    auditLoading.value = false
  }
}

const handleMediate = (row: ServiceDispute) => {
  selectedDispute.value = row
  mediationResult.value = ''
  mediateDialogVisible.value = true
}

const handleConfirmMediate = async () => {
  if (!selectedDispute.value || !mediationResult.value.trim()) {
    toast.warning('请输入协调结果')
    return
  }
  try {
    mediateLoading.value = true
    await mediateDispute(selectedDispute.value.id, {
      mediationResult: mediationResult.value
    })
    toast.success('协调成功')
    fetchDisputes()
    mediateDialogVisible.value = false
  } catch {
    toast.error('协调失败')
  } finally {
    mediateLoading.value = false
  }
}

const handleArbitrate = (row: ServiceDispute) => {
  selectedDispute.value = row
  arbitrationResult.value = ''
  arbitrateDialogVisible.value = true
}

const handleConfirmArbitrate = async () => {
  if (!selectedDispute.value || !arbitrationResult.value.trim()) {
    toast.warning('请输入仲裁结果')
    return
  }
  try {
    arbitrateLoading.value = true
    await arbitrateDispute(selectedDispute.value.id, {
      arbitrationResult: arbitrationResult.value
    })
    toast.success('仲裁成功')
    fetchDisputes()
    arbitrateDialogVisible.value = false
  } catch {
    toast.error('仲裁失败')
  } finally {
    arbitrateLoading.value = false
  }
}

const handleMerchantResponse = (row: ServiceDispute) => {
  selectedDispute.value = row
  merchantResponseText.value = ''
  merchantResponseDialogVisible.value = true
}

const handleConfirmMerchantResponse = async () => {
  if (!selectedDispute.value || !merchantResponseText.value.trim()) {
    toast.warning('请输入回应内容')
    return
  }
  try {
    merchantResponseLoading.value = true
    await merchantResponseApi(selectedDispute.value.id, {
      response: merchantResponseText.value
    })
    toast.success('回应成功')
    fetchDisputes()
    merchantResponseDialogVisible.value = false
  } catch {
    toast.error('回应失败')
  } finally {
    merchantResponseLoading.value = false
  }
}

const handleConfirmResult = async (row: ServiceDispute) => {
  if (!confirm('确认该处理结果吗？')) return
  try {
    await confirmResult(row.id)
    toast.success('确认成功')
    fetchDisputes()
  } catch {
    toast.error('确认失败')
  }
}

const handleClose = (row: ServiceDispute) => {
  selectedDispute.value = row
  closeComment.value = ''
  closeDialogVisible.value = true
}

const handleConfirmClose = async () => {
  if (!selectedDispute.value) return
  try {
    closeLoading.value = true
    await closeDispute(selectedDispute.value.id, {
      comment: closeComment.value
    })
    toast.success('关闭成功')
    fetchDisputes()
    closeDialogVisible.value = false
  } catch {
    toast.error('关闭失败')
  } finally {
    closeLoading.value = false
  }
}

const formatDate = (dateStr: string) => {
  if (!dateStr) return '-'
  const date = new Date(dateStr)
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

onMounted(() => {
  fetchDisputes()
  fetchStatistics()
})

    return { __jsx: () => (
<div className={"vs-bh7sch p-6 space-y-6"}><div className={"grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"}><Card ><CardContent className={"pt-6"}><div className={"text-center"}>{statsLoading.value ? (<div className={"animate-pulse h-10 bg-gray-200 rounded mb-2"} />) : (<div className={"text-3xl font-bold text-blue-600"}>{disputeStats.value?.total || 0}</div>)}
null
<p className={"text-sm text-muted-foreground"}>纠纷总数</p></div></CardContent></Card>
<Card ><CardContent className={"pt-6"}><div className={"text-center"}>{statsLoading.value ? (<div className={"animate-pulse h-10 bg-gray-200 rounded mb-2"} />) : (<div className={"text-3xl font-bold text-yellow-600"}>{disputeStats.value?.pending || 0}</div>)}
null
<p className={"text-sm text-muted-foreground"}>待处理</p></div></CardContent></Card>
<Card ><CardContent className={"pt-6"}><div className={"text-center"}>{statsLoading.value ? (<div className={"animate-pulse h-10 bg-gray-200 rounded mb-2"} />) : (<div className={"text-3xl font-bold text-orange-600"}>{disputeStats.value?.handling || 0}</div>)}
null
<p className={"text-sm text-muted-foreground"}>处理中</p></div></CardContent></Card>
<Card ><CardContent className={"pt-6"}><div className={"text-center"}>{statsLoading.value ? (<div className={"animate-pulse h-10 bg-gray-200 rounded mb-2"} />) : (<div className={"text-3xl font-bold text-green-600"}>{disputeStats.value?.resolved || 0}</div>)}
null
<p className={"text-sm text-muted-foreground"}>已解决</p></div></CardContent></Card></div>
<Card ><CardContent className={"pt-6"}><div className={"flex flex-wrap gap-3 items-center"}><Input className={"max-w-[300px]"} value={searchKeyword.value ?? ''} onChange={(e) => { searchKeyword.value = e.target?.value ?? e }} placeholder={"搜索纠纷编号、用户或商家"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} />
<Select value={statusFilter.value} onValueChange={(v) => { statusFilter.value = v }}><SelectTrigger className={"w-[140px]"}><SelectValue placeholder={"处理状态"} /></SelectTrigger>
<SelectContent ><SelectItem value={true}>全部状态</SelectItem>
<SelectItem value={"pending"}>待处理</SelectItem>
<SelectItem value={"accepted"}>已受理</SelectItem>
<SelectItem value={"handling"}>处理中</SelectItem>
<SelectItem value={"mediating"}>协调中</SelectItem>
<SelectItem value={"arbitrating"}>仲裁中</SelectItem>
<SelectItem value={"resolved"}>已解决</SelectItem>
<SelectItem value={"closed"}>已关闭</SelectItem></SelectContent></Select>
<Select value={typeFilter.value} onValueChange={(v) => { typeFilter.value = v }}><SelectTrigger className={"w-[140px]"}><SelectValue placeholder={"纠纷类型"} /></SelectTrigger>
<SelectContent ><SelectItem value={true}>全部类型</SelectItem>
<SelectItem value={"service_quality"}>服务质量</SelectItem>
<SelectItem value={"refund"}>退款纠纷</SelectItem>
<SelectItem value={"no_show"}>未履约</SelectItem>
<SelectItem value={"other"}>其他</SelectItem></SelectContent></Select>
<Select value={priorityFilter.value} onValueChange={(v) => { priorityFilter.value = v }}><SelectTrigger className={"w-[120px]"}><SelectValue placeholder={"优先级"} /></SelectTrigger>
<SelectContent ><SelectItem value={true}>全部级别</SelectItem>
<SelectItem value={"low"}>低</SelectItem>
<SelectItem value={"medium"}>中</SelectItem>
<SelectItem value={"high"}>高</SelectItem></SelectContent></Select>
<Button onClick={handleSearch}><Search className={"w-4 h-4 mr-2"} />
 搜索 </Button>
<Button variant={"outline"} onClick={handleReset}><RefreshCw className={"w-4 h-4 mr-2"} />
 重置 </Button></div></CardContent></Card>
<Card ><CardHeader className={"flex flex-row items-center justify-between space-y-0 pb-2"}><CardTitle >纠纷处理列表</CardTitle>
<Button onClick={fetchDisputes} loading={loading.value}> 刷新列表 </Button></CardHeader>
<CardContent className={"pt-0"}>{!loading.value && filteredDisputes.value?.length === 0 ? (<div className={"flex justify-center py-12 text-muted-foreground"}> 暂无纠纷记录 </div>) : (<Table ><TableHeader ><TableRow ><TableHead className={"w-12"}><Checkbox  /></TableHead>
<TableHead className={"w-20"}>纠纷 ID</TableHead>
<TableHead >纠纷编号</TableHead>
<TableHead >用户</TableHead>
<TableHead >商家</TableHead>
<TableHead >类型</TableHead>
<TableHead >级别</TableHead>
<TableHead >状态</TableHead>
<TableHead >创建时间</TableHead>
<TableHead >操作</TableHead></TableRow></TableHeader>
<TableBody >{(filteredDisputes.value)?.map((row) => (<TableRow key={row.id}><TableCell ><Checkbox  /></TableCell>
<TableCell >{row.id}</TableCell>
<TableCell >{row.disputeNo}</TableCell>
<TableCell >{row.username}</TableCell>
<TableCell >{row.merchantName}</TableCell>
<TableCell ><Badge variant={"secondary"}>{typeMap[row.type]}</Badge></TableCell>
<TableCell ><Badge className={cn("", priorityBadgeMap[row.priority])}>{priorityMap[row.priority]}</Badge></TableCell>
<TableCell ><Badge className={cn("", statusBadgeMap[row.status])}>{statusMap[row.status]}</Badge></TableCell>
<TableCell >{formatDate(row.createdAt)}</TableCell>
<TableCell ><div className={"flex flex-wrap gap-1"}><Button variant={"ghost"} size={"sm"} onClick={(e) => { handleViewDetail(row) }}><Eye className={"w-4 h-4 mr-1"} />
 详情 </Button>
{!row.assignedHandlerId ? (<Button variant={"ghost"} size={"sm"} onClick={(e) => { handleAssignHandler(row) }}><User className={"w-4 h-4 mr-1"} />
 分配 </Button>) : null}
{row.status === 'pending' ? (<Button variant={"ghost"} size={"sm"} onClick={(e) => { handleAudit(row) }}><CheckCircle className={"w-4 h-4 mr-1"} />
 审核 </Button>) : null}
{row.status === 'accepted' || row.status === 'handling' ? (<Button variant={"ghost"} size={"sm"} onClick={(e) => { handleMediate(row) }}><MessageCircle className={"w-4 h-4 mr-1"} />
 协调 </Button>) : null}
{row.status === 'mediating' ? (<Button variant={"ghost"} size={"sm"} onClick={(e) => { handleArbitrate(row) }}><SwitchCamera className={"w-4 h-4 mr-1"} />
 仲裁 </Button>) : null}</div></TableCell></TableRow>))}</TableBody></Table>)}
null
{total.value > 0 ? (<div className={"flex justify-end items-center gap-4 mt-4"}><span className={"text-sm text-muted-foreground"}>共 
{total.value}
 条</span>
<select className={"border rounded px-2 py-1"} value={pageSize.value ?? ''} onChange={(e) => { pageSize.value = Number(e.target.value) }} onChange={(e) => { handleSizeChange(Number(pageSize.value)) }}><option value={10}>10条/页</option>
<option value={20}>20条/页</option>
<option value={50}>50条/页</option></select>
<div className={"flex gap-2"}><Button variant={"outline"} size={"sm"} disabled={currentPage.value <= 1} onClick={(e) => { handlePageChange(currentPage.value - 1) }}>上一页</Button>
<span className={"px-3 py-2 text-sm"}>第 
{currentPage.value}
 页</span>
<Button variant={"outline"} size={"sm"} disabled={currentPage.value >= Math.ceil(total.value / pageSize.value)} onClick={(e) => { handlePageChange(currentPage.value + 1) }}>下一页</Button></div></div>) : null}</CardContent></Card>
<Dialog open={detailDialogVisible.value} onOpenChange={(e) => { detailDialogVisible.value = e }}><DialogContent className={"max-w-4xl"}><DialogHeader ><DialogTitle >纠纷详情</DialogTitle></DialogHeader>
{selectedDispute.value ? (<div className={"space-y-6 py-4"}><div className={"grid grid-cols-2 gap-4"}><div className={"space-y-1"}><Label className={"text-muted-foreground"}>纠纷编号</Label>
<p >{selectedDispute.value?.disputeNo}</p></div>
<div className={"space-y-1"}><Label className={"text-muted-foreground"}>纠纷 ID</Label>
<p >{selectedDispute.value?.id}</p></div>
<div className={"space-y-1"}><Label className={"text-muted-foreground"}>用户</Label>
<p >{selectedDispute.value?.username}</p></div>
<div className={"space-y-1"}><Label className={"text-muted-foreground"}>商家</Label>
<p >{selectedDispute.value?.merchantName}</p></div>
<div className={"space-y-1"}><Label className={"text-muted-foreground"}>纠纷类型</Label>
<Badge variant={"secondary"}>{typeMap[selectedDispute.value?.type]}</Badge></div>
<div className={"space-y-1"}><Label className={"text-muted-foreground"}>优先级</Label>
<Badge className={cn("", priorityBadgeMap[selectedDispute.value?.priority])}>{priorityMap[selectedDispute.value?.priority]}</Badge></div>
<div className={"space-y-1"}><Label className={"text-muted-foreground"}>处理状态</Label>
<Badge className={cn("", statusBadgeMap[selectedDispute.value?.status])}>{statusMap[selectedDispute.value?.status]}</Badge></div>
<div className={"space-y-1"}><Label className={"text-muted-foreground"}>处理人</Label>
<p >{selectedDispute.value?.assignedHandlerName || '未分配'}</p></div>
<div className={"col-span-2 space-y-1"}><Label className={"text-muted-foreground"}>创建时间</Label>
<p >{formatDate(selectedDispute.value?.createdAt)}</p></div>
<div className={"col-span-2 space-y-1"}><Label className={"text-muted-foreground"}>纠纷原因</Label>
<p >{selectedDispute.value?.reason}</p></div>
<div className={"col-span-2 space-y-1"}><Label className={"text-muted-foreground"}>纠纷描述</Label>
<p >{selectedDispute.value?.description}</p></div></div>
{selectedDispute.value?.images && selectedDispute.value?.images.length > 0 ? (<div ><h4 className={"text-sm font-medium mb-2"}>证据图片</h4>
<div className={"flex flex-wrap gap-2"}>{(selectedDispute.value?.images)?.map((image, index) => (<img className={"w-[150px] h-[150px] object-contain border rounded"} key={index} src={image} />))}</div></div>) : null}
{selectedDispute.value?.merchantResponse ? (<div ><h4 className={"text-sm font-medium mb-2"}>商家回应</h4>
<div className={"bg-blue-50 p-4 rounded-lg"}>{selectedDispute.value?.merchantResponse}</div>
<p className={"text-xs text-muted-foreground mt-1"}>回应时间：
{formatDate(selectedDispute.value?.merchantResponseAt || '')}</p></div>) : null}
{selectedDispute.value?.platformResult ? (<div ><h4 className={"text-sm font-medium mb-2"}>平台处理结果</h4>
<div className={"bg-green-50 p-4 rounded-lg"}>{selectedDispute.value?.platformResult}</div>
<p className={"text-xs text-muted-foreground mt-1"}>处理时间：
{formatDate(selectedDispute.value?.platformResultAt || '')}</p></div>) : null}
<div className={"flex flex-wrap gap-2"}>{!selectedDispute.value.assignedHandlerId ? (<Button variant={"outline"} onClick={(e) => { handleAssignHandler(selectedDispute.value) }}><User className={"w-4 h-4 mr-2"} />
 分配处理人 </Button>) : null}
{selectedDispute.value?.status === 'pending' ? (<Button variant={"outline"} onClick={(e) => { handleAudit(selectedDispute.value) }}><CheckCircle className={"w-4 h-4 mr-2"} />
 审核纠纷 </Button>) : null}
{selectedDispute.value?.status === 'accepted' || selectedDispute.value?.status === 'handling' ? (<Button variant={"outline"} onClick={(e) => { handleMediate(selectedDispute.value) }}><MessageCircle className={"w-4 h-4 mr-2"} />
 协调纠纷 </Button>) : null}
{selectedDispute.value?.status === 'mediating' ? (<Button variant={"outline"} onClick={(e) => { handleArbitrate(selectedDispute.value) }}><SwitchCamera className={"w-4 h-4 mr-2"} />
 仲裁纠纷 </Button>) : null}
{selectedDispute.value?.status !== 'closed' ? (<Button variant={"outline"} onClick={(e) => { handleMerchantResponse(selectedDispute.value) }}><FileText className={"w-4 h-4 mr-2"} />
 商家回应 </Button>) : null}
{selectedDispute.value?.platformResult && !selectedDispute.value.resolvedAt ? (<Button variant={"outline"} onClick={(e) => { handleConfirmResult(selectedDispute.value) }}><CheckCircle className={"w-4 h-4 mr-2"} />
 用户确认 </Button>) : null}
{selectedDispute.value?.status !== 'closed' ? (<Button variant={"outline"} onClick={(e) => { handleClose(selectedDispute.value) }}><XCircle className={"w-4 h-4 mr-2"} />
 关闭纠纷 </Button>) : null}</div></div>) : null}
<DialogFooter ><Button variant={"outline"} onClick={(e) => { detailDialogVisible.value = false }}>关闭</Button></DialogFooter></DialogContent></Dialog>
<Dialog open={handlerDialogVisible.value} onOpenChange={(e) => { handlerDialogVisible.value = e }}><DialogContent ><DialogHeader ><DialogTitle >分配处理人</DialogTitle></DialogHeader>
<div className={"space-y-4 py-4"}><div className={"space-y-2"}><Label >选择处理人</Label>
<Select value={selectedHandlerId.value} onValueChange={(v) => { selectedHandlerId.value = v }}><SelectTrigger ><SelectValue placeholder={"请选择处理人"} /></SelectTrigger>
<SelectContent ><SelectItem value={1}>管理员 A</SelectItem>
<SelectItem value={2}>管理员 B</SelectItem>
<SelectItem value={3}>客服主管</SelectItem></SelectContent></Select></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { handlerDialogVisible.value = false }}>取消</Button>
<Button onClick={handleConfirmAssign} loading={handlerLoading.value}>确认分配</Button></DialogFooter></DialogContent></Dialog>
<Dialog open={auditDialogVisible.value} onOpenChange={(e) => { auditDialogVisible.value = e }}><DialogContent ><DialogHeader ><DialogTitle >审核纠纷</DialogTitle></DialogHeader>
<div className={"space-y-4 py-4"}><div className={"space-y-2"}><Label >审核结果</Label>
<textarea className={"w-full border rounded p-2"} value={auditResult.value ?? ''} onChange={(e) => { auditResult.value = e.target.value }} rows={"4"} placeholder={"请输入审核结果"} /></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { auditDialogVisible.value = false }}>取消</Button>
<Button onClick={handleConfirmAudit} loading={auditLoading.value}>确认审核</Button></DialogFooter></DialogContent></Dialog>
<Dialog open={mediateDialogVisible.value} onOpenChange={(e) => { mediateDialogVisible.value = e }}><DialogContent ><DialogHeader ><DialogTitle >协调纠纷</DialogTitle></DialogHeader>
<div className={"space-y-4 py-4"}><div className={"space-y-2"}><Label >协调结果</Label>
<textarea className={"w-full border rounded p-2"} value={mediationResult.value ?? ''} onChange={(e) => { mediationResult.value = e.target.value }} rows={"4"} placeholder={"请输入协调结果"} /></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { mediateDialogVisible.value = false }}>取消</Button>
<Button onClick={handleConfirmMediate} loading={mediateLoading.value}>确认协调</Button></DialogFooter></DialogContent></Dialog>
<Dialog open={arbitrateDialogVisible.value} onOpenChange={(e) => { arbitrateDialogVisible.value = e }}><DialogContent ><DialogHeader ><DialogTitle >仲裁纠纷</DialogTitle></DialogHeader>
<div className={"space-y-4 py-4"}><div className={"space-y-2"}><Label >仲裁结果</Label>
<textarea className={"w-full border rounded p-2"} value={arbitrationResult.value ?? ''} onChange={(e) => { arbitrationResult.value = e.target.value }} rows={"4"} placeholder={"请输入仲裁结果"} /></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { arbitrateDialogVisible.value = false }}>取消</Button>
<Button onClick={handleConfirmArbitrate} loading={arbitrateLoading.value}>确认仲裁</Button></DialogFooter></DialogContent></Dialog>
<Dialog open={merchantResponseDialogVisible.value} onOpenChange={(e) => { merchantResponseDialogVisible.value = e }}><DialogContent ><DialogHeader ><DialogTitle >商家回应</DialogTitle></DialogHeader>
<div className={"space-y-4 py-4"}><div className={"space-y-2"}><Label >回应内容</Label>
<textarea className={"w-full border rounded p-2"} value={merchantResponseText.value ?? ''} onChange={(e) => { merchantResponseText.value = e.target.value }} rows={"4"} placeholder={"请输入回应内容"} /></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { merchantResponseDialogVisible.value = false }}>取消</Button>
<Button onClick={handleConfirmMerchantResponse} loading={merchantResponseLoading.value}>确认回应</Button></DialogFooter></DialogContent></Dialog>
<Dialog open={closeDialogVisible.value} onOpenChange={(e) => { closeDialogVisible.value = e }}><DialogContent ><DialogHeader ><DialogTitle >关闭纠纷</DialogTitle></DialogHeader>
<div className={"space-y-4 py-4"}><div className={"space-y-2"}><Label >关闭说明</Label>
<textarea className={"w-full border rounded p-2"} value={closeComment.value ?? ''} onChange={(e) => { closeComment.value = e.target.value }} rows={"3"} placeholder={"请输入关闭说明（可选）"} /></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { closeDialogVisible.value = false }}>取消</Button>
<Button variant={"destructive"} onClick={handleConfirmClose} loading={closeLoading.value}>确认关闭</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}

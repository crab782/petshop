// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/erp/shop/closure/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, computed, onMounted } from '@/migration/compat'
import { toast } from 'sonner'
import { getShopClosureList, approveShopClosure, rejectShopClosure, type ShopClosure } from '@/api/erp/shop-closure'
import { CircleCheck, CircleX, Eye, Search, RotateCcw, RefreshCw } from '@/migration/compat/icons'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card } from '@/components/ui/card'
import { CardHeader } from '@/components/ui/card'
import { CardContent } from '@/components/ui/card'
import { CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'
import './index.migrated.css'
import { RouterLinkCompat } from '@/migration/compat/jsx'
import { defineOptions } from '@/migration/compat'



export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
defineOptions({
  name: 'ShopClosure'
})

















const loading = ref(false)
const closures = ref<ShopClosure[]>([])
const detailDialogVisible = ref(false)
const approveDialogVisible = ref(false)
const rejectDialogVisible = ref(false)
const selectedClosure = ref<ShopClosure | null>(null)
const searchKeyword = ref('')
const selectedRows = ref<ShopClosure[]>([])
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)

// 关闭类型筛选
const closureTypeFilter = ref('')

// 状态筛选
const statusFilter = ref('')

// 申请人类型筛选
const applicantTypeFilter = ref('')

// 时间范围筛选
const dateRange = ref<string[]>([])

// 审批备注
const approveRemark = ref('')
const rejectReason = ref('')

const fetchClosureList = async () => {
  loading.value = true
  try {
    const params: any = {
      page: currentPage.value,
      pageSize: pageSize.value,
      keyword: searchKeyword.value
    }
    
    if (closureTypeFilter.value) {
      params.closureType = closureTypeFilter.value
    }
    
    if (statusFilter.value) {
      params.status = statusFilter.value
    }
    
    if (applicantTypeFilter.value) {
      params.applicantType = applicantTypeFilter.value
    }
    
    if (dateRange.value && dateRange.value.length === 2) {
      params.startTime = dateRange.value[0]
      params.endTime = dateRange.value[1]
    }
    
    const res = await getShopClosureList(params)
    closures.value = res.data || []
    total.value = res.total || 0
  } catch {
    toast.error('获取店铺关闭列表失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  currentPage.value = 1
  fetchClosureList()
}

const handleReset = () => {
  searchKeyword.value = ''
  closureTypeFilter.value = ''
  statusFilter.value = ''
  applicantTypeFilter.value = ''
  dateRange.value = []
  currentPage.value = 1
  fetchClosureList()
}

const handlePageChange = (page: number) => {
  currentPage.value = page
  fetchClosureList()
}

const handleSizeChange = (size: number) => {
  pageSize.value = size
  fetchClosureList()
}

const handleSelectionChange = (event: Event) => {
  const target = event.target as HTMLInputElement
  const rowId = target.value
  const row = closures.value.find(c => c.id.toString() === rowId)
  if (row && target.checked) {
    if (!selectedRows.value.find(r => r.id === row.id)) {
      selectedRows.value.push(row)
    }
  } else if (row) {
    selectedRows.value = selectedRows.value.filter(r => r.id !== row.id)
  }
}

const handleViewDetail = (row: ShopClosure) => {
  selectedClosure.value = row
  detailDialogVisible.value = true
}

const handleApprove = (row: ShopClosure) => {
  selectedClosure.value = row
  approveRemark.value = ''
  approveDialogVisible.value = true
}

const handleReject = (row: ShopClosure) => {
  selectedClosure.value = row
  rejectReason.value = ''
  rejectDialogVisible.value = true
}

const handleSaveApprove = async () => {
  if (!selectedClosure.value) return
  
  try {
    await approveShopClosure(selectedClosure.value.id, approveRemark.value)
    toast.success('审批通过')
    approveDialogVisible.value = false
    fetchClosureList()
  } catch {
    toast.error('操作失败')
  }
}

const handleSaveReject = async () => {
  if (!selectedClosure.value) return
  
  if (!rejectReason.value.trim()) {
    toast.warning('请填写拒绝原因')
    return
  }
  
  try {
    await rejectShopClosure(selectedClosure.value.id, rejectReason.value)
    toast.success('已拒绝申请')
    rejectDialogVisible.value = false
    fetchClosureList()
  } catch {
    toast.error('操作失败')
  }
}

// 关闭类型标签颜色
const getClosureTypeVariant = (type: string): Badge['variant'] => {
  switch (type) {
    case 'temporary':
      return 'secondary'
    case 'permanent':
      return 'destructive'
    case 'forced':
      return 'destructive'
    default:
      return 'secondary'
  }
}

// 关闭类型文本转换
const getClosureTypeText = (type: string) => {
  switch (type) {
    case 'temporary':
      return '临时关闭'
    case 'permanent':
      return '永久关闭'
    case 'forced':
      return '强制关闭'
    default:
      return type
  }
}

// 状态标签颜色
const getStatusVariant = (status: string): Badge['variant'] => {
  switch (status) {
    case 'pending':
      return 'warning'
    case 'approved':
      return 'success'
    case 'rejected':
      return 'destructive'
    case 'closed':
      return 'secondary'
    case 'reopened':
      return 'success'
    default:
      return 'secondary'
  }
}

// 状态文本转换
const getStatusText = (status: string) => {
  switch (status) {
    case 'pending':
      return '待审批'
    case 'approved':
      return '已通过'
    case 'rejected':
      return '已拒绝'
    case 'closed':
      return '已关闭'
    case 'reopened':
      return '已重开'
    default:
      return status
  }
}

// 申请人类型文本
const getApplicantTypeText = (type: string) => {
  switch (type) {
    case 'merchant':
      return '商家申请'
    case 'platform':
      return '平台强制'
    default:
      return type
  }
}

// 格式化日期
const formatDate = (dateString: string) => {
  if (!dateString) return '-'
  return new Date(dateString).toLocaleDateString('zh-CN')
}

onMounted(() => {
  fetchClosureList()
})

    return { __jsx: () => (
<div className={"vs-ezqyhb closure-page p-6 space-y-6"}><div className={"flex items-center space-x-2 text-sm text-muted-foreground"}><RouterLinkCompat className={"hover:text-foreground"} to={"/admin"}>首页</RouterLinkCompat>
<span >/</span>
<span >店铺管理</span>
<span >/</span>
<span className={"text-foreground font-medium"}>店铺关闭</span></div>
<Card ><CardContent className={"pt-6"}><div className={"flex flex-wrap items-center gap-3"}><Input className={"max-w-[300px]"} value={searchKeyword.value ?? ''} onChange={(e) => { searchKeyword.value = e.target?.value ?? e }} placeholder={"搜索店铺名称"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} />
<Select value={closureTypeFilter.value} onValueChange={(v) => { closureTypeFilter.value = v }}><SelectTrigger className={"max-w-[150px]"}><SelectValue placeholder={"关闭类型"} /></SelectTrigger>
<SelectContent ><SelectItem value={"temporary"}>临时关闭</SelectItem>
<SelectItem value={"permanent"}>永久关闭</SelectItem>
<SelectItem value={"forced"}>强制关闭</SelectItem></SelectContent></Select>
<Select value={statusFilter.value} onValueChange={(v) => { statusFilter.value = v }}><SelectTrigger className={"max-w-[120px]"}><SelectValue placeholder={"状态"} /></SelectTrigger>
<SelectContent ><SelectItem value={"pending"}>待审批</SelectItem>
<SelectItem value={"approved"}>已通过</SelectItem>
<SelectItem value={"rejected"}>已拒绝</SelectItem>
<SelectItem value={"closed"}>已关闭</SelectItem>
<SelectItem value={"reopened"}>已重开</SelectItem></SelectContent></Select>
<Select value={applicantTypeFilter.value} onValueChange={(v) => { applicantTypeFilter.value = v }}><SelectTrigger className={"max-w-[120px]"}><SelectValue placeholder={"申请人类型"} /></SelectTrigger>
<SelectContent ><SelectItem value={"merchant"}>商家申请</SelectItem>
<SelectItem value={"platform"}>平台强制</SelectItem></SelectContent></Select>
<div className={"flex items-center gap-2"}><Button onClick={handleSearch}><Search className={"h-4 w-4 mr-2"} />
 搜索 </Button>
<Button variant={"outline"} onClick={handleReset}><RotateCcw className={"h-4 w-4 mr-2"} />
 重置 </Button></div></div></CardContent></Card>
<Card ><CardHeader ><div className={"flex items-center justify-between"}><CardTitle >店铺关闭列表</CardTitle>
<Button onClick={fetchClosureList} loading={loading.value}><RefreshCw className={"h-4 w-4 mr-2"} />
 刷新列表 </Button></div></CardHeader>
<CardContent ><Table ><TableHeader ><TableRow ><TableHead className={"w-[50px]"}>选择</TableHead>
<TableHead className={"w-[80px]"}>关闭 ID</TableHead>
<TableHead >店铺名称</TableHead>
<TableHead className={"w-[120px]"}>关闭类型</TableHead>
<TableHead className={"w-[100px]"}>申请类型</TableHead>
<TableHead className={"w-[100px]"}>状态</TableHead>
<TableHead >关闭原因</TableHead>
<TableHead className={"w-[180px]"}>申请时间</TableHead>
<TableHead className={"w-[220px]"}>操作</TableHead></TableRow></TableHeader>
<TableBody >{(closures.value)?.map((closure) => (<TableRow key={closure.id}><TableCell ><input className={"h-4 w-4 rounded border-gray-300"} type={"checkbox"} value={closure.id} onChange={handleSelectionChange} /></TableCell>
<TableCell className={"font-mono text-sm"}>{closure.id}</TableCell>
<TableCell >{closure.shopName}</TableCell>
<TableCell ><Badge variant={getClosureTypeVariant(closure.closureType)}>{getClosureTypeText(closure.closureType)}</Badge></TableCell>
<TableCell ><Badge variant={closure.applicantType === 'platform' ? 'destructive' : 'secondary'}>{getApplicantTypeText(closure.applicantType)}</Badge></TableCell>
<TableCell ><Badge variant={getStatusVariant(closure.status)}>{getStatusText(closure.status)}</Badge></TableCell>
<TableCell className={"max-w-[200px] truncate"}>{closure.closureReason}</TableCell>
<TableCell >{formatDate(closure.createTime)}</TableCell>
<TableCell ><div className={"flex items-center gap-2"}><Button variant={"ghost"} size={"sm"} onClick={(e) => { handleViewDetail(closure) }}><Eye className={"h-4 w-4 mr-1"} />
 查看详情 </Button>
{closure.status === 'pending' ? (<Button variant={"success"} size={"sm"} onClick={(e) => { handleApprove(closure) }}><CircleCheck className={"h-4 w-4 mr-1"} />
 审批 </Button>) : null}
{closure.status === 'pending' ? (<Button variant={"destructive"} size={"sm"} onClick={(e) => { handleReject(closure) }}><CircleX className={"h-4 w-4 mr-1"} />
 拒绝 </Button>) : null}</div></TableCell></TableRow>))}</TableBody></Table>
{!loading.value && closures.value?.length === 0 ? (<div className={"flex items-center justify-center py-10"}><p className={"text-muted-foreground"}>暂无店铺关闭记录</p></div>) : null}
{total.value > 0 ? (<div className={"flex items-center justify-end gap-2 mt-4"}><div className={"text-sm text-muted-foreground"}> 共 
{total.value}
 条 </div>
<Select value={pageSize.value} onValueChange={(v) => { pageSize.value = v }} onValueChange={(v) => { handleSizeChange }}><SelectTrigger className={"w-[80px]"}><SelectValue  /></SelectTrigger>
<SelectContent ><SelectItem value={"10"}>10</SelectItem>
<SelectItem value={"20"}>20</SelectItem>
<SelectItem value={"50"}>50</SelectItem>
<SelectItem value={"100"}>100</SelectItem></SelectContent></Select>
<div className={"flex items-center gap-1"}><Button variant={"outline"} size={"sm"} disabled={currentPage.value === 1} onClick={(e) => { handlePageChange(currentPage.value - 1) }}> 上一页 </Button>
<span className={"text-sm px-2"}>{currentPage.value}
 / 
{Math.ceil(total.value / pageSize.value)}</span>
<Button variant={"outline"} size={"sm"} disabled={currentPage.value >= Math.ceil(total.value / pageSize.value)} onClick={(e) => { handlePageChange(currentPage.value + 1) }}> 下一页 </Button></div></div>) : null}</CardContent></Card>
<Dialog open={detailDialogVisible.value} onOpenChange={(v) => { detailDialogVisible.value = v }}><DialogContent className={"max-w-[700px]"}><DialogHeader ><DialogTitle >店铺关闭详情</DialogTitle>
<DialogDescription >查看店铺关闭申请的详细信息</DialogDescription></DialogHeader>
{selectedClosure.value ? (<div className={"space-y-4"}><div className={"grid grid-cols-2 gap-4"}><div className={"space-y-1"}><Label >关闭 ID</Label>
<div className={"text-sm font-mono"}>{selectedClosure.value?.id}</div></div>
<div className={"space-y-1"}><Label >店铺名称</Label>
<div className={"text-sm"}>{selectedClosure.value?.shopName}</div></div>
<div className={"space-y-1"}><Label >关闭类型</Label>
<Badge variant={getClosureTypeVariant(selectedClosure.value?.closureType)}>{getClosureTypeText(selectedClosure.value?.closureType)}</Badge></div>
<div className={"space-y-1"}><Label >申请类型</Label>
<Badge variant={selectedClosure.value?.applicantType === 'platform' ? 'destructive' : 'secondary'}>{getApplicantTypeText(selectedClosure.value?.applicantType)}</Badge></div>
<div className={"space-y-1"}><Label >申请人</Label>
<div className={"text-sm"}>{selectedClosure.value?.applicantName || '-'}</div></div>
<div className={"space-y-1"}><Label >状态</Label>
<Badge variant={getStatusVariant(selectedClosure.value?.status)}>{getStatusText(selectedClosure.value?.status)}</Badge></div>
<div className={"col-span-2 space-y-1"}><Label >关闭原因</Label>
<div className={"text-sm"}>{selectedClosure.value?.closureReason}</div></div>
{selectedClosure.value?.expectedReopenTime ? (<div className={"space-y-1"}><Label >预计重开时间</Label>
<div className={"text-sm"}>{formatDate(selectedClosure.value?.expectedReopenTime)}</div></div>) : null}
{selectedClosure.value?.actualReopenTime ? (<div className={"space-y-1"}><Label >实际重开时间</Label>
<div className={"text-sm"}>{formatDate(selectedClosure.value?.actualReopenTime)}</div></div>) : null}
{selectedClosure.value?.approveTime ? (<div className={"space-y-1"}><Label >审批时间</Label>
<div className={"text-sm"}>{formatDate(selectedClosure.value?.approveTime)}</div></div>) : null}
{selectedClosure.value?.approverName ? (<div className={"space-y-1"}><Label >审批人</Label>
<div className={"text-sm"}>{selectedClosure.value?.approverName}</div></div>) : null}
{selectedClosure.value?.approveRemark ? (<div className={"col-span-2 space-y-1"}><Label >审批备注</Label>
<div className={"text-sm"}>{selectedClosure.value?.approveRemark}</div></div>) : null}</div>
{selectedClosure.value?.evidence && selectedClosure.value?.evidence.length > 0 ? (<div className={"space-y-2"}><Label >证据材料</Label>
<div className={"flex flex-wrap gap-2"}>{(selectedClosure.value?.evidence)?.map((img, index) => (<img className={"w-[150px] h-[150px] object-cover rounded-md cursor-pointer hover:opacity-80"} key={index} src={img} />))}</div></div>) : null}</div>) : null}
<DialogFooter ><Button variant={"outline"} onClick={(e) => { detailDialogVisible.value = false }}>关闭</Button>
{selectedClosure.value?.status === 'pending' ? (<Button variant={"success"} onClick={(e) => { handleApprove(selectedClosure.value!) }}> 审批通过 </Button>) : null}
{selectedClosure.value?.status === 'pending' ? (<Button variant={"destructive"} onClick={(e) => { handleReject(selectedClosure.value!) }}> 拒绝申请 </Button>) : null}</DialogFooter></DialogContent></Dialog>
<Dialog open={approveDialogVisible.value} onOpenChange={(v) => { approveDialogVisible.value = v }}><DialogContent className={"max-w-[600px]"}><DialogHeader ><DialogTitle >审批通过</DialogTitle>
<DialogDescription >确认批准该店铺关闭申请</DialogDescription></DialogHeader>
{selectedClosure.value ? (<div className={"space-y-4"}><div className={"rounded-md bg-amber-50 border border-amber-200 p-4 space-y-2"}><p className={"text-sm"}><strong >店铺：</strong>
{selectedClosure.value?.shopName}</p>
<p className={"text-sm"}><strong >关闭类型：</strong>
<Badge variant={getClosureTypeVariant(selectedClosure.value?.closureType)} size={"sm"}>{getClosureTypeText(selectedClosure.value?.closureType)}</Badge></p>
<p className={"text-sm"}><strong >关闭原因：</strong>
{selectedClosure.value?.closureReason}</p></div>
<div className={"space-y-2"}><Label htmlFor={"approveRemark"}>审批备注</Label>
<textarea className={"flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm"} id={"approveRemark"} value={approveRemark.value ?? ''} onChange={(e) => { approveRemark.value = e.target.value }} placeholder={"请输入审批备注（选填）"} /></div></div>) : null}
<DialogFooter ><Button variant={"outline"} onClick={(e) => { approveDialogVisible.value = false }}>取消</Button>
<Button loading={loading.value} onClick={handleSaveApprove}> 确认通过 </Button></DialogFooter></DialogContent></Dialog>
<Dialog open={rejectDialogVisible.value} onOpenChange={(v) => { rejectDialogVisible.value = v }}><DialogContent className={"max-w-[600px]"}><DialogHeader ><DialogTitle >拒绝申请</DialogTitle>
<DialogDescription >确认拒绝该店铺关闭申请</DialogDescription></DialogHeader>
{selectedClosure.value ? (<div className={"space-y-4"}><div className={"rounded-md bg-amber-50 border border-amber-200 p-4 space-y-2"}><p className={"text-sm"}><strong >店铺：</strong>
{selectedClosure.value?.shopName}</p>
<p className={"text-sm"}><strong >关闭类型：</strong>
<Badge variant={getClosureTypeVariant(selectedClosure.value?.closureType)} size={"sm"}>{getClosureTypeText(selectedClosure.value?.closureType)}</Badge></p>
<p className={"text-sm"}><strong >关闭原因：</strong>
{selectedClosure.value?.closureReason}</p></div>
<div className={"space-y-2"}><Label htmlFor={"rejectReason"}>拒绝原因 
<span className={"text-destructive"}>*</span></Label>
<textarea className={"flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm"} id={"rejectReason"} value={rejectReason.value ?? ''} onChange={(e) => { rejectReason.value = e.target.value }} placeholder={"请输入拒绝原因（必填）"} /></div></div>) : null}
<DialogFooter ><Button variant={"outline"} onClick={(e) => { rejectDialogVisible.value = false }}>取消</Button>
<Button variant={"destructive"} loading={loading.value} onClick={handleSaveReject}> 确认拒绝 </Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}

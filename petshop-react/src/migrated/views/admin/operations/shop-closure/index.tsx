// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/operations/shop-closure/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, onMounted } from '@/migration/compat'
import { toast } from 'sonner'
import {
  getShopClosures,
  getShopClosure,
  auditClosure,
  reopenShop,
  forceCloseShop,
  cancelClosure,
  getClosureHistory,
  type ShopClosure
} from '@/api/platform-operations'
import { Search, RotateCcw, Plus, Eye, Check, X, Download, History } from '@/migration/compat/icons'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card } from '@/components/ui/card'
import { CardContent } from '@/components/ui/card'
import { CardHeader } from '@/components/ui/card'
import { CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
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
import { RouterLinkCompat } from '@/migration/compat/jsx'
import { defineOptions } from '@/migration/compat'



export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
defineOptions({
  name: 'ShopClosure'
})
















const loading = ref(false)
const searchKeyword = ref('')
const statusFilter = ref('')
const closures = ref<ShopClosure[]>([])
const filteredClosures = ref<ShopClosure[]>([])
const dialogVisible = ref(false)
const detailDialogVisible = ref(false)
const auditDialogVisible = ref(false)
const historyDialogVisible = ref(false)
const selectedClosure = ref<ShopClosure | null>(null)
const selectedIds = ref<number[]>([])
const closureHistory = ref<ShopClosure[]>([])

const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 0
})

const form = ref({
  shopId: 0,
  shopName: '',
  merchantId: 0,
  merchantName: '',
  reason: '',
  description: '',
  closureType: 'voluntary'
})

const auditForm = ref({
  status: 'approved' as 'approved' | 'rejected',
  reason: ''
})

const statusMap: Record<string, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'warning' | 'success' }> = {
  pending: { label: '待审核', variant: 'warning' },
  approved: { label: '已通过', variant: 'success' },
  rejected: { label: '已拒绝', variant: 'destructive' },
  closing: { label: '关闭中', variant: 'secondary' },
  closed: { label: '已关闭', variant: 'secondary' },
  reopened: { label: '已重开', variant: 'success' }
}

const closureTypeOptions = [
  { value: 'voluntary', label: '自愿关闭' },
  { value: 'violation', label: '违规关闭' },
  { value: 'expiry', label: '到期关闭' },
  { value: 'other', label: '其他' }
]

const fetchClosures = async () => {
  loading.value = true
  try {
    const params: any = {
      page: pagination.value.current,
      size: pagination.value.pageSize
    }
    if (statusFilter.value) params.status = statusFilter.value

    const data = await getShopClosures(params)
    closures.value = data
    pagination.value.total = data.length
    handleSearch()
  } catch {
    toast.error('获取关店申请列表失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  let result = closures.value
  if (searchKeyword.value) {
    const keyword = searchKeyword.value.toLowerCase()
    result = result.filter(c =>
      c.shopName.toLowerCase().includes(keyword) ||
      c.merchantName.toLowerCase().includes(keyword) ||
      c.reason.toLowerCase().includes(keyword)
    )
  }
  if (statusFilter.value) {
    result = result.filter(c => c.status === statusFilter.value)
  }
  filteredClosures.value = result
  pagination.value.total = result.length
  pagination.value.current = 1
}

const handleReset = () => {
  searchKeyword.value = ''
  statusFilter.value = ''
  handleSearch()
}

const handlePageChange = (page: number) => {
  pagination.value.current = page
}

const handlePageSizeChange = (size: number) => {
  pagination.value.pageSize = size
  pagination.value.current = 1
}

const handleSelectionChange = (event: Event) => {
  const target = event.target as HTMLInputElement
  const rowId = parseInt(target.value)
  const row = closures.value.find(c => c.id === rowId)
  if (row && target.checked) {
    if (!selectedIds.value.includes(row.id)) {
      selectedIds.value.push(row.id)
    }
  } else if (row) {
    selectedIds.value = selectedIds.value.filter(id => id !== row.id)
  }
}

const handleViewDetail = async (row: ShopClosure) => {
  try {
    const data = await getShopClosure(row.id)
    selectedClosure.value = data
    detailDialogVisible.value = true
  } catch {
    toast.error('获取关店详情失败')
  }
}

const handleAdd = () => {
  form.value = {
    shopId: 0,
    shopName: '',
    merchantId: 0,
    merchantName: '',
    reason: '',
    description: '',
    closureType: 'voluntary'
  }
  dialogVisible.value = true
}

const handleAudit = (row: ShopClosure) => {
  selectedClosure.value = row
  auditForm.value = {
    status: 'approved',
    reason: ''
  }
  auditDialogVisible.value = true
}

const confirmAudit = async () => {
  if (auditForm.value.status === 'rejected' && !auditForm.value.reason.trim()) {
    toast.warning('请填写拒绝原因')
    return
  }
  try {
    await auditClosure(selectedClosure.value!.id, auditForm.value)
    toast.success('审核成功')
    auditDialogVisible.value = false
    fetchClosures()
  } catch {
    toast.error('操作失败')
  }
}

const handleReopen = async (row: ShopClosure) => {
  if (confirm(`确认重新开启店铺 "${row.shopName}" 吗？`)) {
    try {
      await reopenShop(row.id)
      toast.success('店铺已重新开启')
      fetchClosures()
    } catch {
      toast.error('操作失败')
    }
  }
}

const handleForceClose = async (row: ShopClosure) => {
  const reason = prompt('请输入强制关闭原因')
  if (reason) {
    try {
      await forceCloseShop(row.id, { reason })
      toast.success('店铺已强制关闭')
      fetchClosures()
    } catch {
      toast.error('操作失败')
    }
  }
}

const handleCancel = async (row: ShopClosure) => {
  const reason = prompt('请输入取消原因')
  if (reason) {
    try {
      await cancelClosure(row.id, { reason })
      toast.success('关店申请已取消')
      fetchClosures()
    } catch {
      toast.error('操作失败')
    }
  }
}

const handleViewHistory = async (row: ShopClosure) => {
  try {
    closureHistory.value = await getClosureHistory(row.shopId)
    selectedClosure.value = row
    historyDialogVisible.value = true
  } catch {
    toast.error('获取关店历史失败')
  }
}

const handleSubmit = async () => {
  toast.info('申请提交功能开发中')
  dialogVisible.value = false
}

const handleExport = () => {
  toast.info('导出功能开发中')
}

const paginatedData = () => {
  const start = (pagination.value.current - 1) * pagination.value.pageSize
  const end = start + pagination.value.pageSize
  return filteredClosures.value.slice(start, end)
}

const totalPages = () => {
  return Math.ceil(pagination.value.total / pagination.value.pageSize)
}

const formatDate = (dateString: string) => {
  if (!dateString) return '-'
  return new Date(dateString).toLocaleString('zh-CN')
}

onMounted(() => {
  fetchClosures()
})

    return { __jsx: () => (
<div className={"vs-xjhjie shop-closure-page p-6 space-y-6"}><div className={"flex items-center space-x-2 text-sm text-muted-foreground"}><RouterLinkCompat className={"hover:text-foreground"} to={"/admin/dashboard"}>首页</RouterLinkCompat>
<span >/</span>
<span >店铺运营</span>
<span >/</span>
<span className={"text-foreground font-medium"}>店铺关闭管理</span></div>
<Card ><CardContent className={"pt-6"}><div className={"flex flex-wrap items-end gap-4"}><div className={"space-y-2"}><Label >关键词搜索</Label>
<Input className={"w-[250px]"} value={searchKeyword.value ?? ''} onChange={(e) => { searchKeyword.value = e.target?.value ?? e }} placeholder={"请输入店铺名称/商家名称/关闭原因"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} vSlotPrefix={() => (<><Search className={"h-4 w-4 text-muted-foreground"} /></>)} /></div>
<div className={"space-y-2"}><Label >状态筛选</Label>
<Select value={statusFilter.value} onValueChange={(v) => { statusFilter.value = v }}><SelectTrigger className={"w-[150px]"}><SelectValue placeholder={"全部状态"} /></SelectTrigger>
<SelectContent ><SelectItem value={true}>全部</SelectItem>
<SelectItem value={"pending"}>待审核</SelectItem>
<SelectItem value={"approved"}>已通过</SelectItem>
<SelectItem value={"rejected"}>已拒绝</SelectItem>
<SelectItem value={"closing"}>关闭中</SelectItem>
<SelectItem value={"closed"}>已关闭</SelectItem>
<SelectItem value={"reopened"}>已重开</SelectItem></SelectContent></Select></div>
<div className={"flex gap-2"}><Button onClick={handleSearch}><Search className={"h-4 w-4 mr-2"} />
 搜索 </Button>
<Button variant={"outline"} onClick={handleReset}><RotateCcw className={"h-4 w-4 mr-2"} />
 重置 </Button></div></div></CardContent></Card>
<Card ><CardHeader ><div className={"flex items-center justify-between"}><CardTitle >店铺关闭列表</CardTitle>
<div className={"flex gap-2"}><Button size={"sm"} onClick={handleAdd}><Plus className={"h-4 w-4 mr-2"} />
 关店申请 </Button>
<Button variant={"outline"} size={"sm"} onClick={handleExport}><Download className={"h-4 w-4 mr-2"} />
 导出记录 </Button></div></div></CardHeader>
<CardContent ><Table ><TableHeader ><TableRow ><TableHead className={"w-[55px]"}>选择</TableHead>
<TableHead className={"w-[80px]"}>申请 ID</TableHead>
<TableHead >店铺名称</TableHead>
<TableHead >商家名称</TableHead>
<TableHead >关闭原因</TableHead>
<TableHead className={"w-[100px]"}>待处理订单</TableHead>
<TableHead className={"w-[120px]"}>待处理预约</TableHead>
<TableHead className={"w-[100px]"}>状态</TableHead>
<TableHead className={"w-[180px]"}>申请时间</TableHead>
<TableHead className={"w-[380px]"}>操作</TableHead></TableRow></TableHeader>
<TableBody >{(paginatedData())?.map((row) => (<TableRow key={row.id}><TableCell ><input className={"h-4 w-4 rounded border-gray-300"} type={"checkbox"} value={row.id} checked={selectedIds.value?.includes(row.id)} onChange={handleSelectionChange} /></TableCell>
<TableCell >{row.id}</TableCell>
<TableCell >{row.shopName}</TableCell>
<TableCell >{row.merchantName}</TableCell>
<TableCell className={"max-w-[200px] truncate"}>{row.reason}</TableCell>
<TableCell >{row.pendingOrders || 0}</TableCell>
<TableCell >{row.pendingAppointments || 0}</TableCell>
<TableCell ><Badge variant={statusMap[row.status]?.variant || 'secondary'}>{statusMap[row.status]?.label || row.status}</Badge></TableCell>
<TableCell >{row.createdAt}</TableCell>
<TableCell ><div className={"flex items-center gap-2 flex-wrap"}><Button variant={"ghost"} size={"sm"} onClick={(e) => { handleViewDetail(row) }}><Eye className={"h-4 w-4 mr-1"} />
 详情 </Button>
{row.status === 'pending' ? (<Button variant={"success"} size={"sm"} onClick={(e) => { handleAudit(row) }}><Check className={"h-4 w-4 mr-1"} />
 通过 </Button>) : null}
{row.status === 'pending' ? (<Button variant={"destructive"} size={"sm"} onClick={(e) => { handleAudit(row) }}><X className={"h-4 w-4 mr-1"} />
 拒绝 </Button>) : null}
{row.status === 'closed' ? (<Button variant={"success"} size={"sm"} onClick={(e) => { handleReopen(row) }}> 重新开店 </Button>) : null}
{row.status === 'approved' || row.status === 'rejected' ? (<Button className={"text-amber-600 hover:text-amber-700"} variant={"outline"} size={"sm"} onClick={(e) => { handleForceClose(row) }}> 强制关店 </Button>) : null}
{row.status === 'pending' ? (<Button variant={"outline"} size={"sm"} onClick={(e) => { handleCancel(row) }}> 取消申请 </Button>) : null}
<Button variant={"ghost"} size={"sm"} onClick={(e) => { handleViewHistory(row) }}><History className={"h-4 w-4 mr-1"} />
 历史 </Button></div></TableCell></TableRow>))}</TableBody></Table>
{!loading.value && filteredClosures.value?.length === 0 ? (<div className={"flex items-center justify-center py-10"}><p className={"text-muted-foreground"}>暂无数据</p></div>) : null}
{pagination.value?.total > 0 ? (<div className={"flex items-center justify-end gap-4 mt-4"}><div className={"text-sm text-muted-foreground"}> 共 
{pagination.value?.total}
 条 </div>
<Select modelValue={String(pagination.value?.pageSize)} onValueChange={(v) => handlePageSizeChange(Number(v))}><SelectTrigger className={"w-[80px]"}><SelectValue  /></SelectTrigger>
<SelectContent ><SelectItem value={"10"}>10</SelectItem>
<SelectItem value={"20"}>20</SelectItem>
<SelectItem value={"50"}>50</SelectItem>
<SelectItem value={"100"}>100</SelectItem></SelectContent></Select>
<div className={"flex items-center gap-1"}><Button variant={"outline"} size={"sm"} disabled={pagination.value?.current === 1} onClick={(e) => { handlePageChange(pagination.value?.current - 1) }}> 上一页 </Button>
<span className={"text-sm px-2"}>{pagination.value?.current}
 / 
{totalPages()}</span>
<Button variant={"outline"} size={"sm"} disabled={pagination.value?.current >= totalPages()} onClick={(e) => { handlePageChange(pagination.value?.current + 1) }}> 下一页 </Button></div></div>) : null}</CardContent></Card>
<Dialog open={dialogVisible.value} onOpenChange={(v) => { dialogVisible.value = v }}><DialogContent className={"max-w-[600px]"}><DialogHeader ><DialogTitle >关店申请</DialogTitle></DialogHeader>
<div className={"space-y-4"}><div className={"space-y-2"}><Label >店铺名称</Label>
<Input value={form.value?.shopName ?? ''} onChange={(e) => { form.value.shopName = e.target?.value ?? e }} placeholder={"请输入店铺名称"} /></div>
<div className={"space-y-2"}><Label >商家名称</Label>
<Input value={form.value?.merchantName ?? ''} onChange={(e) => { form.value.merchantName = e.target?.value ?? e }} placeholder={"请输入商家名称"} /></div>
<div className={"space-y-2"}><Label >关闭类型</Label>
<Select value={form.value?.closureType} onValueChange={(v) => { form.value.closureType = v }}><SelectTrigger ><SelectValue placeholder={"请选择关闭类型"} /></SelectTrigger>
<SelectContent >{(closureTypeOptions)?.map((opt) => (<SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"space-y-2"}><Label >关闭原因</Label>
<Input value={form.value?.reason ?? ''} onChange={(e) => { form.value.reason = e.target?.value ?? e }} placeholder={"请输入关闭原因"} /></div>
<div className={"space-y-2"}><Label >补充说明</Label>
<textarea className={"flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"} value={form.value?.description ?? ''} onChange={(e) => { form.value.description = e.target.value }} placeholder={"请输入补充说明（选填）"} rows={"4"} /></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { dialogVisible.value = false }}>取消</Button>
<Button onClick={handleSubmit}>提交申请</Button></DialogFooter></DialogContent></Dialog>
<Dialog open={detailDialogVisible.value} onOpenChange={(v) => { detailDialogVisible.value = v }}><DialogContent className={"max-w-[600px]"}><DialogHeader ><DialogTitle >关店详情</DialogTitle></DialogHeader>
{selectedClosure.value ? (<div className={"space-y-4"}><div className={"grid grid-cols-2 gap-4"}><div className={"space-y-1"}><Label >申请 ID</Label>
<div className={"text-sm"}>{selectedClosure.value?.id}</div></div>
<div className={"space-y-1"}><Label >店铺名称</Label>
<div className={"text-sm"}>{selectedClosure.value?.shopName}</div></div>
<div className={"space-y-1"}><Label >商家名称</Label>
<div className={"text-sm"}>{selectedClosure.value?.merchantName}</div></div>
<div className={"space-y-1"}><Label >商家 ID</Label>
<div className={"text-sm"}>{selectedClosure.value?.merchantId}</div></div>
<div className={"space-y-1"}><Label >待处理订单</Label>
<div className={"text-sm"}>{selectedClosure.value?.pendingOrders || 0}</div></div>
<div className={"space-y-1"}><Label >待处理预约</Label>
<div className={"text-sm"}>{selectedClosure.value?.pendingAppointments || 0}</div></div>
<div className={"col-span-2 space-y-1"}><Label >关闭原因</Label>
<div className={"text-sm"}>{selectedClosure.value?.reason}</div></div>
<div className={"col-span-2 space-y-1"}><Label >补充说明</Label>
<div className={"text-sm"}>{selectedClosure.value?.description || '无'}</div></div>
<div className={"col-span-2 space-y-1"}><Label >状态</Label>
<Badge variant={statusMap[selectedClosure.value?.status]?.variant || 'secondary'}>{statusMap[selectedClosure.value?.status]?.label || selectedClosure.value?.status}</Badge></div>
{selectedClosure.value?.auditReason ? (<div className={"col-span-2 space-y-1"}><Label >审核原因</Label>
<div className={"text-sm"}>{selectedClosure.value?.auditReason}</div></div>) : null}
<div className={"col-span-2 space-y-1"}><Label >申请时间</Label>
<div className={"text-sm"}>{formatDate(selectedClosure.value?.createdAt)}</div></div>
{selectedClosure.value?.auditedAt ? (<div className={"col-span-2 space-y-1"}><Label >审核时间</Label>
<div className={"text-sm"}>{formatDate(selectedClosure.value?.auditedAt)}</div></div>) : null}
{selectedClosure.value?.closedAt ? (<div className={"col-span-2 space-y-1"}><Label >关闭时间</Label>
<div className={"text-sm"}>{formatDate(selectedClosure.value?.closedAt)}</div></div>) : null}
{selectedClosure.value?.reopenedAt ? (<div className={"col-span-2 space-y-1"}><Label >重开时间</Label>
<div className={"text-sm"}>{formatDate(selectedClosure.value?.reopenedAt)}</div></div>) : null}</div></div>) : null}
<DialogFooter ><Button variant={"outline"} onClick={(e) => { detailDialogVisible.value = false }}>关闭</Button>
{selectedClosure.value?.status === 'pending' ? (<Button variant={"success"} onClick={(e) => { handleAudit(selectedClosure.value!) }}> 审核通过 </Button>) : null}
{selectedClosure.value?.status === 'pending' ? (<Button variant={"destructive"} onClick={(e) => { handleAudit(selectedClosure.value!) }}> 审核拒绝 </Button>) : null}</DialogFooter></DialogContent></Dialog>
<Dialog open={auditDialogVisible.value} onOpenChange={(v) => { auditDialogVisible.value = v }}><DialogContent className={"max-w-[500px]"}><DialogHeader ><DialogTitle >审核关店申请</DialogTitle></DialogHeader>
<div className={"space-y-4"}><div className={"space-y-2"}><Label >审核结果</Label>
<div className={"flex flex-col gap-3"}><label className={"flex items-center gap-2 cursor-pointer"}><input className={"h-4 w-4 text-primary"} type={"radio"} value={auditForm.value?.status ?? ''} onChange={(e) => { auditForm.value.status = e.target.value }} value={"approved"} />
<span className={"text-sm"}>通过</span></label>
<label className={"flex items-center gap-2 cursor-pointer"}><input className={"h-4 w-4 text-primary"} type={"radio"} value={auditForm.value?.status ?? ''} onChange={(e) => { auditForm.value.status = e.target.value }} value={"rejected"} />
<span className={"text-sm"}>拒绝</span></label></div></div>
{auditForm.value?.status === 'rejected' ? (<div className={"space-y-2"}><Label required={true}>拒绝原因</Label>
<textarea className={"flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"} value={auditForm.value?.reason ?? ''} onChange={(e) => { auditForm.value.reason = e.target.value }} placeholder={"请输入拒绝原因"} rows={"4"} /></div>) : null}
{auditForm.value?.status === 'approved' ? (<div className={"space-y-2"}><Label >审核备注</Label>
<textarea className={"flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"} value={auditForm.value?.reason ?? ''} onChange={(e) => { auditForm.value.reason = e.target.value }} placeholder={"请输入审核备注（选填）"} rows={"4"} /></div>) : null}</div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { auditDialogVisible.value = false }}>取消</Button>
<Button onClick={confirmAudit}>确认审核</Button></DialogFooter></DialogContent></Dialog>
<Dialog open={historyDialogVisible.value} onOpenChange={(v) => { historyDialogVisible.value = v }}><DialogContent className={"max-w-[800px]"}><DialogHeader ><DialogTitle >关店历史</DialogTitle></DialogHeader>
{selectedClosure.value ? (<div className={"space-y-4"}><Table ><TableHeader ><TableRow ><TableHead className={"w-[80px]"}>申请 ID</TableHead>
<TableHead >关闭原因</TableHead>
<TableHead className={"w-[100px]"}>状态</TableHead>
<TableHead className={"w-[180px]"}>申请时间</TableHead>
<TableHead >审核原因</TableHead></TableRow></TableHeader>
<TableBody >{(closureHistory.value)?.map((row) => (<TableRow key={row.id}><TableCell >{row.id}</TableCell>
<TableCell className={"max-w-[200px] truncate"}>{row.reason}</TableCell>
<TableCell ><Badge variant={statusMap[row.status]?.variant || 'secondary'}>{statusMap[row.status]?.label || row.status}</Badge></TableCell>
<TableCell >{row.createdAt}</TableCell>
<TableCell className={"max-w-[150px] truncate"}>{row.auditReason || '-'}</TableCell></TableRow>))}</TableBody></Table></div>) : null}
<DialogFooter ><Button variant={"outline"} onClick={(e) => { historyDialogVisible.value = false }}>关闭</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}

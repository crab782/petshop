// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/technician-qualification/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ElCompat } from '@/migration/compat/element'
import { cn } from '@/lib/utils'
import { ref, onMounted, computed } from '@/migration/compat'
import { toast } from 'sonner'
import { Search, RefreshCw, Check, X, Eye, AlertTriangle, Clock } from '@/migration/compat/icons'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select'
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
  getQualificationAudits,
  getQualificationAudit,
  auditQualification,
  getExpiringAudits,
  type QualificationAudit
} from '@/api/platform-operations'
import { defineOptions } from '@/migration/compat'


export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
defineOptions({
  name: 'TechnicianQualification'
})














const loading = ref(false)
const qualifications = ref<QualificationAudit[]>([])
const detailDialogVisible = ref(false)
const auditDialogVisible = ref(false)
const selectedQualification = ref<QualificationAudit | null>(null)
const rejectReason = ref('')
const auditLoading = ref(false)
const searchKeyword = ref('')
const selectedRows = ref<QualificationAudit[]>([])
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)
const qualificationTypeFilter = ref('')
const statusFilter = ref('')
const expiringDialogVisible = ref(false)
const expiringQualifications = ref<QualificationAudit[]>([])

const filteredQualifications = computed(() => {
  let result = qualifications.value

  if (searchKeyword.value) {
    const query = searchKeyword.value.toLowerCase()
    result = result.filter(q =>
      q.merchantName.toLowerCase().includes(query) ||
      q.qualificationName.toLowerCase().includes(query) ||
      q.certificateNumber.toLowerCase().includes(query)
    )
  }

  if (qualificationTypeFilter.value) {
    result = result.filter(q => q.qualificationType === qualificationTypeFilter.value)
  }

  if (statusFilter.value) {
    result = result.filter(q => q.status === statusFilter.value)
  }

  return result
})

const fetchQualifications = async () => {
  loading.value = true
  try {
    const params: Record<string, any> = {
      page: currentPage.value,
      size: pageSize.value
    }
    if (statusFilter.value) {
      params.status = statusFilter.value
    }
    if (qualificationTypeFilter.value) {
      params.qualificationType = qualificationTypeFilter.value
    }

    const res = await getQualificationAudits(params)
    qualifications.value = res.data || []
    total.value = res.data?.length || 0
  } catch {
    toast.error('获取资质列表失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  currentPage.value = 1
  fetchQualifications()
}

const handleReset = () => {
  searchKeyword.value = ''
  qualificationTypeFilter.value = ''
  statusFilter.value = ''
  currentPage.value = 1
  fetchQualifications()
}

const handlePageChange = (page: number) => {
  currentPage.value = page
  fetchQualifications()
}

const handleSizeChange = (size: number) => {
  pageSize.value = size
  currentPage.value = 1
  fetchQualifications()
}

const handleRowSelect = (row: QualificationAudit, checked: boolean) => {
  if (checked) {
    if (!selectedRows.value.find(r => r.id === row.id)) {
      selectedRows.value.push(row)
    }
  } else {
    selectedRows.value = selectedRows.value.filter(r => r.id !== row.id)
  }
}

const handleSelectAll = (checked: boolean) => {
  if (checked) {
    selectedRows.value = [...filteredQualifications.value]
  } else {
    selectedRows.value = []
  }
}

const isRowSelected = (row: QualificationAudit) => {
  return selectedRows.value.some(r => r.id === row.id)
}

const handleViewDetail = async (row: QualificationAudit) => {
  try {
    const res = await getQualificationAudit(row.id)
    selectedQualification.value = res.data
    detailDialogVisible.value = true
  } catch {
    toast.error('获取资质详情失败')
  }
}

const handleAudit = (row: QualificationAudit) => {
  selectedQualification.value = row
  rejectReason.value = ''
  auditDialogVisible.value = true
}

const handleApprove = async () => {
  if (!selectedQualification.value) return
  if (!confirm('确认通过该资质审核？')) return
  try {
    auditLoading.value = true
    await auditQualification(selectedQualification.value.id, {
      status: 'approved'
    })
    toast.success('资质审核已通过')
    fetchQualifications()
    auditDialogVisible.value = false
    detailDialogVisible.value = false
  } catch (err: unknown) {
    toast.error('操作失败')
  } finally {
    auditLoading.value = false
  }
}

const handleReject = async () => {
  if (!rejectReason.value.trim()) {
    toast.warning('请填写拒绝原因')
    return
  }
  if (!selectedQualification.value) return
  try {
    auditLoading.value = true
    await auditQualification(selectedQualification.value.id, {
      status: 'rejected',
      reason: rejectReason.value
    })
    toast.success('已拒绝该资质')
    fetchQualifications()
    auditDialogVisible.value = false
    detailDialogVisible.value = false
  } catch {
    toast.error('操作失败')
  } finally {
    auditLoading.value = false
  }
}

const handleBatchApprove = async () => {
  if (selectedRows.value.length === 0) {
    toast.warning('请先选择要操作的资质')
    return
  }
  if (!confirm(`确认通过选中的 ${selectedRows.value.length} 个资质审核？`)) return
  try {
    auditLoading.value = true
    for (const row of selectedRows.value) {
      await auditQualification(row.id, { status: 'approved' })
    }
    toast.success('批量审核已通过')
    fetchQualifications()
  } catch (err: unknown) {
    toast.error('操作失败')
  } finally {
    auditLoading.value = false
  }
}

const handleBatchReject = async () => {
  if (selectedRows.value.length === 0) {
    toast.warning('请先选择要操作的资质')
    return
  }
  if (!confirm(`确认拒绝选中的 ${selectedRows.value.length} 个资质？`)) return
  try {
    auditLoading.value = true
    for (const row of selectedRows.value) {
      await auditQualification(row.id, { status: 'rejected', reason: '批量拒绝' })
    }
    toast.success('批量已拒绝')
    fetchQualifications()
  } catch (err: unknown) {
    toast.error('操作失败')
  } finally {
    auditLoading.value = false
  }
}

const handleViewExpiring = async () => {
  try {
    const res = await getExpiringAudits({ days: 30 })
    expiringQualifications.value = res.data || []
    expiringDialogVisible.value = true
  } catch {
    toast.error('获取即将到期资质失败')
  }
}

const formatDate = (dateStr: string) => {
  if (!dateStr) return '-'
  const date = new Date(dateStr)
  return date.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  })
}

const getDaysUntilExpiry = (validTo: string) => {
  if (!validTo) return null
  const now = new Date()
  const expiry = new Date(validTo)
  const diffTime = expiry.getTime() - now.getTime()
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
  return diffDays
}

const getQualificationTypeLabel = (type: string) => {
  const map: Record<string, string> = {
    technician: '技师资格',
    veterinarian: '兽医资格',
    other: '其他资质'
  }
  return map[type] || type
}

const getQualificationTypeBadgeClass = (type: string) => {
  const map: Record<string, string> = {
    technician: 'bg-blue-100 text-blue-800',
    veterinarian: 'bg-green-100 text-green-800',
    other: 'bg-gray-100 text-gray-800'
  }
  return map[type] || 'bg-gray-100 text-gray-800'
}

const getStatusBadgeClass = (status: string) => {
  const map: Record<string, string> = {
    pending: 'bg-yellow-100 text-yellow-800',
    approved: 'bg-green-100 text-green-800',
    rejected: 'bg-red-100 text-red-800',
    expired: 'bg-gray-100 text-gray-800'
  }
  return map[status] || 'bg-gray-100 text-gray-800'
}

const getStatusLabel = (status: string) => {
  const map: Record<string, string> = {
    pending: '待审核',
    approved: '已通过',
    rejected: '已拒绝',
    expired: '已过期'
  }
  return map[status] || status
}

onMounted(() => {
  fetchQualifications()
})

    return { __jsx: () => (
<div className={"vs-mqayaf p-6 space-y-6"}><nav className={"flex items-center space-x-2 text-sm text-gray-600"}><ElCompat __tag="RouterLink">首页</ElCompat>
<span >/</span>
<span className={"text-gray-900 font-medium"}>技师/兽医资质审核</span></nav>
<Card ><CardHeader ><CardTitle >筛选条件</CardTitle></CardHeader>
<CardContent ><div className={"flex flex-wrap items-end gap-4"}><div className={"space-y-2"}><Label >关键词搜索</Label>
<div className={"relative"}><Search className={"absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400"} />
<Input className={"pl-10 w-[300px]"} value={searchKeyword.value ?? ''} onChange={(e) => { searchKeyword.value = e.target?.value ?? e }} placeholder={"搜索资质名称、商家名称或证书编号"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} /></div></div>
<div className={"space-y-2"}><Label >资质类型</Label>
<Select value={qualificationTypeFilter.value} onValueChange={(v) => { qualificationTypeFilter.value = v }}><SelectTrigger className={"w-[150px]"}><SelectValue placeholder={"资质类型"} /></SelectTrigger>
<SelectContent ><SelectItem value={"technician"}>技师资格</SelectItem>
<SelectItem value={"veterinarian"}>兽医资格</SelectItem>
<SelectItem value={"other"}>其他资质</SelectItem></SelectContent></Select></div>
<div className={"space-y-2"}><Label >审核状态</Label>
<Select value={statusFilter.value} onValueChange={(v) => { statusFilter.value = v }}><SelectTrigger className={"w-[120px]"}><SelectValue placeholder={"审核状态"} /></SelectTrigger>
<SelectContent ><SelectItem value={"pending"}>待审核</SelectItem>
<SelectItem value={"approved"}>已通过</SelectItem>
<SelectItem value={"rejected"}>已拒绝</SelectItem>
<SelectItem value={"expired"}>已过期</SelectItem></SelectContent></Select></div>
<div className={"flex gap-2"}><Button onClick={handleSearch}><Search className={"w-4 h-4 mr-2"} />
 搜索 </Button>
<Button variant={"outline"} onClick={handleReset}><RefreshCw className={"w-4 h-4 mr-2"} />
 重置 </Button>
<Button variant={"warning"} onClick={handleViewExpiring}><Clock className={"w-4 h-4 mr-2"} />
 即将到期 </Button></div></div>
{selectedRows.value?.length > 0 ? (<div className={"mt-4 pt-4 border-t flex items-center gap-3"}><span className={"text-sm text-gray-500"}>已选择 
{selectedRows.value?.length}
 项</span>
<Button size={"sm"} variant={"success"} disabled={auditLoading.value} onClick={handleBatchApprove}> 批量通过 </Button>
<Button size={"sm"} variant={"destructive"} disabled={auditLoading.value} onClick={handleBatchReject}> 批量拒绝 </Button></div>) : null}</CardContent></Card>
<Card ><CardHeader ><div className={"flex items-center justify-between"}><CardTitle >资质审核列表</CardTitle>
<Button onClick={fetchQualifications} disabled={loading.value}><RefreshCw className={"w-4 h-4 mr-2"} />
 刷新列表 </Button></div></CardHeader>
<CardContent >{loading.value ? (<div className={"flex justify-center py-8"}><div className={"animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"} /></div>) : (<Table ><TableHeader ><TableRow ><TableHead className={"w-[55px]"}><Checkbox checked={filteredQualifications.value?.length > 0 && filteredQualifications.value?.every(r => isRowSelected(r))} onCheckedChange={(e) => { handleSelectAll(e) }} /></TableHead>
<TableHead className={"w-[80px]"}>资质 ID</TableHead>
<TableHead >商家名称</TableHead>
<TableHead >资质名称</TableHead>
<TableHead className={"w-[120px]"}>资质类型</TableHead>
<TableHead >证书编号</TableHead>
<TableHead className={"w-[220px]"}>有效期</TableHead>
<TableHead className={"w-[100px]"}>审核状态</TableHead>
<TableHead className={"w-[280px] text-right"}>操作</TableHead></TableRow></TableHeader>
<TableBody >{(filteredQualifications.value)?.map((row) => (<TableRow key={row.id}><TableCell ><Checkbox checked={isRowSelected(row)} onCheckedChange={(e) => { handleRowSelect(row, e) }} /></TableCell>
<TableCell >{row.id}</TableCell>
<TableCell >{row.merchantName}</TableCell>
<TableCell >{row.qualificationName}</TableCell>
<TableCell ><Badge className={cn("", getQualificationTypeBadgeClass(row.qualificationType))}>{getQualificationTypeLabel(row.qualificationType)}</Badge></TableCell>
<TableCell >{row.certificateNumber}</TableCell>
<TableCell ><div className={"flex items-center gap-2"}><span >{formatDate(row.validFrom)}
 至 
{formatDate(row.validTo)}</span>
{getDaysUntilExpiry(row.validTo) && getDaysUntilExpiry(row.validTo)! <= 30 ? (<Badge className={"bg-yellow-100 text-yellow-800"}><AlertTriangle className={"w-3 h-3 mr-1"} />
 
{getDaysUntilExpiry(row.validTo)}
天到期 </Badge>) : null}</div></TableCell>
<TableCell ><Badge className={cn("", getStatusBadgeClass(row.status))}>{getStatusLabel(row.status)}</Badge></TableCell>
<TableCell className={"text-right space-x-2"}>{row.status === 'pending' ? (<Button size={"sm"} variant={"success"} onClick={(e) => { handleAudit(row) }}><Check className={"w-4 h-4"} />
<span className={"ml-1"}>审核通过</span></Button>) : null}
{row.status === 'pending' ? (<Button size={"sm"} variant={"destructive"} onClick={(e) => { handleAudit(row) }}><X className={"w-4 h-4"} />
<span className={"ml-1"}>审核拒绝</span></Button>) : null}
<Button size={"sm"} onClick={(e) => { handleViewDetail(row) }}><Eye className={"w-4 h-4"} />
<span className={"ml-1"}>查看详情</span></Button></TableCell></TableRow>))}</TableBody></Table>)}
null
{!loading.value && filteredQualifications.value?.length === 0 ? (<div className={"text-center py-8 text-gray-500"}> 暂无资质记录 </div>) : null}
{total.value > 0 ? (<div className={"flex items-center justify-between mt-4"}><div className={"text-sm text-gray-500"}> 共 
{total.value}
 条记录 </div>
<div className={"flex items-center gap-4"}><Select modelValue={String(pageSize.value)} onValueChange={(v) => { handleSizeChange(Number(v)) }}><SelectTrigger className={"w-[100px]"}><SelectValue  /></SelectTrigger>
<SelectContent ><SelectItem value={"10"}>10</SelectItem>
<SelectItem value={"20"}>20</SelectItem>
<SelectItem value={"50"}>50</SelectItem>
<SelectItem value={"100"}>100</SelectItem></SelectContent></Select>
<div className={"flex items-center gap-2"}><Button variant={"outline"} size={"sm"} disabled={currentPage.value === 1} onClick={(e) => { handlePageChange(currentPage.value - 1) }}> 上一页 </Button>
<span className={"text-sm"}>{currentPage.value}</span>
<Button variant={"outline"} size={"sm"} disabled={currentPage.value * pageSize.value >= total.value} onClick={(e) => { handlePageChange(currentPage.value + 1) }}> 下一页 </Button></div></div></div>) : null}</CardContent></Card>
<Dialog open={detailDialogVisible.value} onOpenChange={(v) => { detailDialogVisible.value = v }}><DialogContent className={"max-w-[700px] max-h-[80vh] overflow-y-auto"}><DialogHeader ><DialogTitle >资质详情</DialogTitle></DialogHeader>
{selectedQualification.value ? (<div className={"py-4 space-y-4"}><div className={"grid grid-cols-2 gap-4"}><div className={"p-3 bg-gray-50 rounded"}><span className={"text-sm text-gray-500"}>资质 ID</span>
<p className={"font-medium"}>{selectedQualification.value?.id}</p></div>
<div className={"p-3 bg-gray-50 rounded"}><span className={"text-sm text-gray-500"}>商家名称</span>
<p className={"font-medium"}>{selectedQualification.value?.merchantName}</p></div>
<div className={"p-3 bg-gray-50 rounded"}><span className={"text-sm text-gray-500"}>资质类型</span>
<p ><Badge className={cn("", getQualificationTypeBadgeClass(selectedQualification.value?.qualificationType))}>{getQualificationTypeLabel(selectedQualification.value?.qualificationType)}</Badge></p></div>
<div className={"p-3 bg-gray-50 rounded"}><span className={"text-sm text-gray-500"}>资质名称</span>
<p className={"font-medium"}>{selectedQualification.value?.qualificationName}</p></div>
<div className={"p-3 bg-gray-50 rounded col-span-2"}><span className={"text-sm text-gray-500"}>证书编号</span>
<p className={"font-medium"}>{selectedQualification.value?.certificateNumber}</p></div>
<div className={"p-3 bg-gray-50 rounded col-span-2"}><span className={"text-sm text-gray-500"}>有效期</span>
<p className={"font-medium"}>{formatDate(selectedQualification.value?.validFrom)}
 至 
{formatDate(selectedQualification.value?.validTo)}</p></div>
<div className={"p-3 bg-gray-50 rounded"}><span className={"text-sm text-gray-500"}>审核状态</span>
<p ><Badge className={cn("", getStatusBadgeClass(selectedQualification.value?.status))}>{getStatusLabel(selectedQualification.value?.status)}</Badge></p></div>
<div className={"p-3 bg-gray-50 rounded"}><span className={"text-sm text-gray-500"}>审核时间</span>
<p className={"font-medium"}>{selectedQualification.value?.auditedAt ? formatDate(selectedQualification.value?.auditedAt) : '-'}</p></div>
{selectedQualification.value?.status === 'rejected' ? (<div className={"p-3 bg-gray-50 rounded col-span-2"}><span className={"text-sm text-gray-500"}>拒绝原因</span>
<p className={"font-medium"}>{selectedQualification.value?.auditReason || '-'}</p></div>) : null}</div>
{selectedQualification.value?.images && selectedQualification.value?.images.length > 0 ? (<div ><h4 className={"text-sm font-medium text-gray-700 mb-2"}>资质证书图片</h4>
<div className={"flex flex-wrap gap-3"}>{(selectedQualification.value?.images)?.map((image, index) => (<img className={"w-[150px] h-[150px] object-contain border rounded cursor-pointer hover:opacity-80 transition-opacity"} key={index} src={image} onClick={(e) => { window.open(image, '_blank') }} />))}</div></div>) : null}</div>) : null}
<DialogFooter ><Button variant={"outline"} onClick={(e) => { detailDialogVisible.value = false }}>关闭</Button>
{selectedQualification.value?.status === 'pending' ? (<Button variant={"success"} disabled={auditLoading.value} onClick={handleApprove}> 审核通过 </Button>) : null}
{selectedQualification.value?.status === 'pending' ? (<Button variant={"destructive"} disabled={auditLoading.value} onClick={(e) => { handleAudit(selectedQualification.value!) }}> 审核拒绝 </Button>) : null}</DialogFooter></DialogContent></Dialog>
<Dialog open={auditDialogVisible.value} onOpenChange={(v) => { auditDialogVisible.value = v }}><DialogContent className={"max-w-[600px] max-h-[80vh] overflow-y-auto"}><DialogHeader ><DialogTitle >资质审核</DialogTitle></DialogHeader>
{selectedQualification.value ? (<div className={"py-4 space-y-4"}><div className={"grid grid-cols-2 gap-4"}><div className={"p-3 bg-gray-50 rounded"}><span className={"text-sm text-gray-500"}>资质 ID</span>
<p className={"font-medium"}>{selectedQualification.value?.id}</p></div>
<div className={"p-3 bg-gray-50 rounded"}><span className={"text-sm text-gray-500"}>商家名称</span>
<p className={"font-medium"}>{selectedQualification.value?.merchantName}</p></div>
<div className={"p-3 bg-gray-50 rounded"}><span className={"text-sm text-gray-500"}>资质名称</span>
<p className={"font-medium"}>{selectedQualification.value?.qualificationName}</p></div>
<div className={"p-3 bg-gray-50 rounded col-span-2"}><span className={"text-sm text-gray-500"}>证书编号</span>
<p className={"font-medium"}>{selectedQualification.value?.certificateNumber}</p></div></div>
{selectedQualification.value?.images && selectedQualification.value?.images.length > 0 ? (<div ><h4 className={"text-sm font-medium text-gray-700 mb-2"}>资质证书图片</h4>
<div className={"flex flex-wrap gap-3"}>{(selectedQualification.value?.images)?.map((image, index) => (<img className={"w-[150px] h-[150px] object-contain border rounded cursor-pointer hover:opacity-80 transition-opacity"} key={index} src={image} onClick={(e) => { window.open(image, '_blank') }} />))}</div></div>) : null}
<div className={"space-y-2"}><Label >拒绝原因</Label>
<textarea className={"w-full min-h-[80px] p-2 border rounded-md resize-none"} value={rejectReason.value ?? ''} onChange={(e) => { rejectReason.value = e.target.value }} rows={"3"} placeholder={"请输入拒绝原因（审核拒绝时必填）"} /></div></div>) : null}
<DialogFooter ><Button variant={"outline"} onClick={(e) => { auditDialogVisible.value = false }}>取消</Button>
<Button variant={"success"} disabled={auditLoading.value} onClick={handleApprove}> 通过 </Button>
<Button variant={"destructive"} disabled={auditLoading.value} onClick={handleReject}> 拒绝 </Button></DialogFooter></DialogContent></Dialog>
<Dialog open={expiringDialogVisible.value} onOpenChange={(v) => { expiringDialogVisible.value = v }}><DialogContent className={"max-w-[800px]"}><DialogHeader ><DialogTitle >即将到期资质（30 天内）</DialogTitle></DialogHeader>
<Table ><TableHeader ><TableRow ><TableHead >商家名称</TableHead>
<TableHead >资质名称</TableHead>
<TableHead >证书编号</TableHead>
<TableHead className={"w-[200px]"}>有效期</TableHead>
<TableHead className={"w-[100px]"}>剩余天数</TableHead></TableRow></TableHeader>
<TableBody >{(expiringQualifications.value)?.map((row) => (<TableRow key={row.id}><TableCell >{row.merchantName}</TableCell>
<TableCell >{row.qualificationName}</TableCell>
<TableCell >{row.certificateNumber}</TableCell>
<TableCell >{formatDate(row.validFrom)}
 至 
{formatDate(row.validTo)}</TableCell>
<TableCell ><Badge className={cn("", getDaysUntilExpiry(row.validTo)! <= 7 ? 'bg-red-100 text-red-800' : 'bg-yellow-100 text-yellow-800')}>{getDaysUntilExpiry(row.validTo)}
天 </Badge></TableCell></TableRow>))}</TableBody></Table>
<DialogFooter ><Button onClick={(e) => { expiringDialogVisible.value = false }}>关闭</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}

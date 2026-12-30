// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/risk-control/image-audits/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, reactive, onMounted, computed } from '@/migration/compat'
import { toast } from 'sonner'
import { Search, RefreshCw, Eye, Check, X, Ban, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from '@/migration/compat/icons'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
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
interface ImageAudit {
  id: number
  imageUrl: string
  type: string
  result: string
  confidence: number
  status: string
  reason?: string
  createdAt: string
}

const loading = ref(false)
const previewVisible = ref(false)
const currentImage = ref('')
const auditDialogVisible = ref(false)
const currentAuditId = ref<number | null>(null)
const auditReason = ref('')

const searchForm = reactive({
  type: '',
  result: '',
  status: ''
})

const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

const tableData = ref<ImageAudit[]>([])
const pendingCount = ref(0)

const confirmDialog = ref({
  visible: false,
  title: '',
  message: '',
  onConfirm: () => {}
})

const typeOptions = [
  { value: 'avatar', label: '头像' },
  { value: 'product', label: '商品' },
  { value: 'service', label: '服务' },
  { value: 'review', label: '评价' },
  { value: 'other', label: '其他' }
]

const resultOptions = [
  { value: 'passed', label: '通过' },
  { value: 'rejected', label: '违规' },
  { value: 'pending', label: '待审核' }
]

const statusOptions = [
  { value: 'auto', label: '自动审核' },
  { value: 'manual', label: '人工审核' }
]

const totalPages = computed(() => {
  return Math.ceil(pagination.total / pagination.pageSize)
})

const fetchImageAudits = async () => {
  loading.value = true
  try {
    const params = new URLSearchParams({
      page: (pagination.page - 1).toString(),
      pageSize: pagination.pageSize.toString(),
      ...(searchForm.type && { type: searchForm.type }),
      ...(searchForm.result && { result: searchForm.result }),
      ...(searchForm.status && { status: searchForm.status })
    })
    
    const response = await fetch(`/api/risk-control/image-audits?${params}`)
    if (!response.ok) throw new Error('获取图片审核列表失败')
    const data = await response.json()
    if (data.code === 200 && data.data) {
      tableData.value = data.data.data || []
      pagination.total = data.data.total || 0
    }
  } catch (error) {
    toast.error('获取图片审核列表失败')
    console.error('Error fetching image audits:', error)
  } finally {
    loading.value = false
  }
}

const fetchPendingCount = async () => {
  try {
    const response = await fetch('/api/risk-control/image-audits/pending-count')
    if (!response.ok) throw new Error('获取待审核数量失败')
    const data = await response.json()
    if (data.code === 200 && data.data !== undefined) {
      pendingCount.value = data.data
    }
  } catch (error) {
    console.error('Error fetching pending count:', error)
  }
}

const handleSearch = () => {
  pagination.page = 1
  fetchImageAudits()
}

const handleReset = () => {
  searchForm.type = ''
  searchForm.result = ''
  searchForm.status = ''
  pagination.page = 1
  fetchImageAudits()
}

const handlePreview = (row: ImageAudit) => {
  currentImage.value = row.imageUrl
  previewVisible.value = true
}

const handleAudit = (row: ImageAudit) => {
  currentAuditId.value = row.id
  auditReason.value = ''
  auditDialogVisible.value = true
}

const handleApprove = async () => {
  if (!currentAuditId.value) return
  
  try {
    const response = await fetch(`/api/risk-control/image-audits/${currentAuditId.value}/approve`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reason: auditReason.value })
    })
    
    if (!response.ok) throw new Error('审核失败')
    
    toast.success('审核通过')
    auditDialogVisible.value = false
    fetchImageAudits()
    fetchPendingCount()
  } catch (error) {
    toast.error('审核通过失败')
    console.error('Error approving:', error)
  }
}

const handleReject = async () => {
  if (!currentAuditId.value) return
  
  if (!auditReason.value.trim()) {
    toast.warning('请输入拒绝原因')
    return
  }
  
  try {
    const response = await fetch(`/api/risk-control/image-audits/${currentAuditId.value}/reject`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reason: auditReason.value })
    })
    
    if (!response.ok) throw new Error('审核失败')
    
    toast.success('已拒绝')
    auditDialogVisible.value = false
    fetchImageAudits()
    fetchPendingCount()
  } catch (error) {
    toast.error('审核拒绝失败')
    console.error('Error rejecting:', error)
  }
}

const showConfirm = (title: string, message: string, onConfirm: () => void) => {
  confirmDialog.value = {
    visible: true,
    title,
    message,
    onConfirm
  }
}

const handleConfirm = () => {
  confirmDialog.value.onConfirm()
  confirmDialog.value.visible = false
}

const handleAddToBlacklist = async (row: ImageAudit) => {
  showConfirm(
    '加入黑名单',
    '确定要将该图片加入黑名单吗？',
    async () => {
      try {
        const response = await fetch(`/api/risk-control/image-audits/${row.id}/blacklist`, {
          method: 'POST'
        })
        
        if (!response.ok) throw new Error('加入黑名单失败')
        
        toast.success('已加入黑名单')
        fetchImageAudits()
      } catch (error) {
        toast.error('加入黑名单失败')
        console.error('Error adding to blacklist:', error)
      }
    }
  )
}

const handlePageChange = (page: number) => {
  pagination.page = page
  fetchImageAudits()
}

const handlePageSizeChange = (size: number) => {
  pagination.pageSize = size
  pagination.page = 1
  fetchImageAudits()
}

const getTypeLabel = (type: string) => {
  const option = typeOptions.find(opt => opt.value === type)
  return option?.label || type
}

const getResultColor = (result: string) => {
  const colorMap: Record<string, string> = {
    'passed': 'bg-green-100 text-green-800',
    'rejected': 'bg-red-100 text-red-800',
    'pending': 'bg-yellow-100 text-yellow-800'
  }
  return colorMap[result] || 'bg-gray-100 text-gray-800'
}

const getResultLabel = (result: string) => {
  const option = resultOptions.find(opt => opt.value === result)
  return option?.label || result
}

const getStatusLabel = (status: string) => {
  const option = statusOptions.find(opt => opt.value === status)
  return option?.label || status
}

const getConfidenceColor = (confidence: number) => {
  if (confidence >= 90) return 'text-green-600'
  if (confidence >= 70) return 'text-yellow-600'
  return 'text-red-600'
}

onMounted(() => {
  fetchImageAudits()
  fetchPendingCount()
})

    return { __jsx: () => (
<div className={"vs-u56g5v image-audits-page space-y-6"}><Card ><CardHeader className={"pb-4"}><div className={"flex justify-between items-center"}><CardTitle className={"text-xl"}>图片审核管理</CardTitle>
{pendingCount.value > 0 ? (<Badge className={"bg-red-100 text-red-800 px-3 py-1"}> 待审核：
{pendingCount.value}</Badge>) : null}</div></CardHeader>
<CardContent ><div className={"flex flex-wrap items-end gap-4 mb-6"}><div className={"w-[180px]"}><Label className={"text-sm font-medium mb-2 block"}>图片类型</Label>
<Select value={searchForm.type} onValueChange={(v) => { searchForm.type = v }}><SelectTrigger ><SelectValue placeholder={"请选择类型"} /></SelectTrigger>
<SelectContent >{(typeOptions)?.map((option) => (<SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"w-[150px]"}><Label className={"text-sm font-medium mb-2 block"}>审核结果</Label>
<Select value={searchForm.result} onValueChange={(v) => { searchForm.result = v }}><SelectTrigger ><SelectValue placeholder={"请选择结果"} /></SelectTrigger>
<SelectContent >{(resultOptions)?.map((option) => (<SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"w-[150px]"}><Label className={"text-sm font-medium mb-2 block"}>审核方式</Label>
<Select value={searchForm.status} onValueChange={(v) => { searchForm.status = v }}><SelectTrigger ><SelectValue placeholder={"请选择方式"} /></SelectTrigger>
<SelectContent >{(statusOptions)?.map((option) => (<SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"flex gap-2"}><Button onClick={handleSearch}><Search className={"h-4 w-4 mr-2"} />
 搜索 </Button>
<Button variant={"outline"} onClick={handleReset}><RefreshCw className={"h-4 w-4 mr-2"} />
 重置 </Button></div></div>
<div className={"rounded-md border"}><div className={"relative"}>{loading.value ? (<div className={"absolute inset-0 bg-background/50 flex items-center justify-center z-10"}><div className={"flex items-center gap-2"}><div className={"h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent"} />
<span className={"text-sm text-muted-foreground"}>加载中...</span></div></div>) : null}
<table className={"w-full text-sm"}><thead ><tr className={"border-b bg-muted/50"}><th className={"h-12 px-4 text-left align-middle font-medium w-[80px]"}>ID</th>
<th className={"h-12 px-4 text-left align-middle font-medium w-[100px]"}>图片</th>
<th className={"h-12 px-4 text-left align-middle font-medium w-[100px]"}>类型</th>
<th className={"h-12 px-4 text-left align-middle font-medium w-[100px]"}>结果</th>
<th className={"h-12 px-4 text-left align-middle font-medium w-[100px]"}>置信度</th>
<th className={"h-12 px-4 text-left align-middle font-medium w-[100px]"}>审核方式</th>
<th className={"h-12 px-4 text-left align-middle font-medium min-w-[150px]"}>原因</th>
<th className={"h-12 px-4 text-left align-middle font-medium w-[160px]"}>时间</th>
<th className={"h-12 px-4 text-left align-middle font-medium w-[220px]"}>操作</th></tr></thead>
<tbody >{(tableData.value)?.map((row) => (<tr className={"border-b transition-colors hover:bg-muted/50"} key={row.id}><td className={"p-4"}>{row.id}</td>
<td className={"p-4"}><img className={"w-14 h-14 object-cover rounded cursor-pointer hover:opacity-80 transition-opacity"} src={row.imageUrl} alt={true} onClick={(e) => { handlePreview(row) }} /></td>
<td className={"p-4"}>{getTypeLabel(row.type)}</td>
<td className={"p-4"}><Badge className={cn("", getResultColor(row.result))}>{getResultLabel(row.result)}</Badge></td>
<td className={"p-4"}><span className={cn("", ['font-medium', getConfidenceColor(row.confidence)])}>{row.confidence}
% </span></td>
<td className={"p-4"}><Badge className={cn("", row.status === 'auto' ? 'bg-gray-100 text-gray-800' : 'bg-blue-100 text-blue-800')}>{getStatusLabel(row.status)}</Badge></td>
<td className={"p-4 text-muted-foreground truncate max-w-[150px]"} title={row.reason}>{row.reason || '-'}</td>
<td className={"p-4 text-muted-foreground"}>{row.createdAt}</td>
<td className={"p-4"}><div className={"flex items-center gap-2"}><Button variant={"outline"} size={"sm"} onClick={(e) => { handlePreview(row) }}><Eye className={"h-4 w-4 mr-1"} />
 预览 </Button>
{row.result === 'pending' ? (<Button className={"bg-green-600 hover:bg-green-700"} size={"sm"} onClick={(e) => { handleAudit(row) }}><Check className={"h-4 w-4 mr-1"} />
 审核 </Button>) : null}
<Button variant={"destructive"} size={"sm"} onClick={(e) => { handleAddToBlacklist(row) }}><Ban className={"h-4 w-4 mr-1"} />
 黑名单 </Button></div></td></tr>))}
{tableData.value?.length === 0 && !loading.value ? (<tr ><td className={"p-8 text-center text-muted-foreground"} colSpan={"9"}> 暂无数据 </td></tr>) : null}</tbody></table></div></div>
<div className={"flex items-center justify-between mt-4"}><div className={"flex items-center gap-2 text-sm text-muted-foreground"}><span >共 
{pagination.total}
 条</span>
<span >每页</span>
<select className={"h-8 w-16 rounded-md border border-input bg-background px-2 text-sm"} value={pagination.pageSize ?? ''} onChange={(e) => { pagination.pageSize = e.target.value }} onChange={(e) => { handlePageSizeChange(pagination.pageSize) }}><option value={10}>10</option>
<option value={20}>20</option>
<option value={50}>50</option>
<option value={100}>100</option></select>
<span >条</span></div>
<div className={"flex items-center gap-1"}><Button className={"h-8 w-8"} variant={"outline"} size={"icon"} disabled={pagination.page === 1} onClick={(e) => { handlePageChange(1) }}><ChevronsLeft className={"h-4 w-4"} /></Button>
<Button className={"h-8 w-8"} variant={"outline"} size={"icon"} disabled={pagination.page === 1} onClick={(e) => { handlePageChange(pagination.page - 1) }}><ChevronLeft className={"h-4 w-4"} /></Button>
<div className={"flex items-center gap-1 mx-2"}><span className={"text-sm"}>{pagination.page}</span>
<span className={"text-sm text-muted-foreground"}>/</span>
<span className={"text-sm text-muted-foreground"}>{totalPages.value}</span></div>
<Button className={"h-8 w-8"} variant={"outline"} size={"icon"} disabled={pagination.page >= totalPages.value} onClick={(e) => { handlePageChange(pagination.page + 1) }}><ChevronRight className={"h-4 w-4"} /></Button>
<Button className={"h-8 w-8"} variant={"outline"} size={"icon"} disabled={pagination.page >= totalPages.value} onClick={(e) => { handlePageChange(totalPages.value) }}><ChevronsRight className={"h-4 w-4"} /></Button></div></div></CardContent></Card>
<Dialog open={previewVisible.value} onOpenChange={(v) => { previewVisible.value = v }}><DialogContent className={"sm:max-w-[800px]"}><DialogHeader ><DialogTitle >图片预览</DialogTitle></DialogHeader>
<div className={"flex justify-center py-4"}><img className={"max-w-full max-h-[600px] object-contain"} src={currentImage.value} alt={true} /></div></DialogContent></Dialog>
<Dialog open={auditDialogVisible.value} onOpenChange={(v) => { auditDialogVisible.value = v }}><DialogContent className={"sm:max-w-[500px]"}><DialogHeader ><DialogTitle >人工审核</DialogTitle></DialogHeader>
<div className={"space-y-4 py-4"}><div className={"space-y-2"}><Label htmlFor={"auditReason"}>审核意见</Label>
<textarea className={"flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"} id={"auditReason"} value={auditReason.value ?? ''} onChange={(e) => { auditReason.value = e.target.value }} rows={"4"} placeholder={"请输入审核意见（选填）"} /></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { auditDialogVisible.value = false }}>取消</Button>
<Button className={"bg-green-600 hover:bg-green-700"} onClick={handleApprove}><Check className={"h-4 w-4 mr-2"} />
 通过 </Button>
<Button variant={"destructive"} onClick={handleReject}><X className={"h-4 w-4 mr-2"} />
 拒绝 </Button></DialogFooter></DialogContent></Dialog>
<Dialog open={confirmDialog.value?.visible} onOpenChange={(v) => { confirmDialog.value.visible = v }}><DialogContent className={"sm:max-w-[425px]"}><DialogHeader ><DialogTitle >{confirmDialog.value?.title}</DialogTitle>
<DialogDescription >{confirmDialog.value?.message}</DialogDescription></DialogHeader>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { confirmDialog.value.visible = false }}> 取消 </Button>
<Button variant={"destructive"} onClick={handleConfirm}> 确定 </Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}

// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/oa/approval/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, onMounted, computed } from '@/migration/compat'
import { toast } from 'sonner'
import { Search, RefreshCw, Eye, Edit, Trash2, Check, X, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, Home, ChevronRight as ChevronRightIcon } from '@/migration/compat/icons'
import { useRouter } from '@/migration/compat/router'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card } from '@/components/ui/card'
import { CardContent } from '@/components/ui/card'
import { CardHeader } from '@/components/ui/card'
import { CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { RouterLinkCompat } from '@/migration/compat/jsx'


export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const router = useRouter()

const loading = ref(false)
const approvalList = ref<any[]>([])
const searchQuery = ref('')
const selectedApprovals = ref<any[]>([])

const filterType = ref<'all' | 'pending' | 'approved' | 'rejected' | 'my-initiated'>('all')

const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 0
})

const filteredApprovals = ref<any[]>([])

const statusMap: Record<string, { variant: 'default' | 'secondary' | 'destructive' | 'outline', label: string }> = {
  pending: { variant: 'secondary', label: '待审批' },
  approving: { variant: 'default', label: '审批中' },
  approved: { variant: 'default', label: '已通过' },
  rejected: { variant: 'destructive', label: '已拒绝' },
  revoked: { variant: 'outline', label: '已撤回' },
  cancelled: { variant: 'outline', label: '已取消' }
}

const priorityMap: Record<string, { variant: 'default' | 'secondary' | 'destructive' | 'outline', label: string }> = {
  low: { variant: 'outline', label: '低' },
  normal: { variant: 'secondary', label: '普通' },
  urgent: { variant: 'secondary', label: '紧急' },
  very_urgent: { variant: 'destructive', label: '非常紧急' }
}

const confirmDialogVisible = ref(false)
const confirmDialogConfig = ref<{
  title: string
  message: string
  type: 'approve' | 'reject' | 'delete'
  row: any
  onConfirm: () => Promise<void>
} | null>(null)

const rejectDialogVisible = ref(false)
const rejectReason = ref('')
const rejectRow = ref<any>(null)

const handleSearch = () => {
  let result = approvalList.value
  
  if (filterType.value === 'my-initiated') {
    result = result.filter(item => item.isInitiator)
  } else if (filterType.value === 'pending') {
    result = result.filter(item => ['pending', 'approving'].includes(item.status))
  } else if (filterType.value === 'approved') {
    result = result.filter(item => item.status === 'approved')
  } else if (filterType.value === 'rejected') {
    result = result.filter(item => item.status === 'rejected')
  }
  
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    result = result.filter(item =>
      item.title.toLowerCase().includes(query) ||
      item.applicantName.toLowerCase().includes(query) ||
      item.processName.toLowerCase().includes(query)
    )
  }
  
  filteredApprovals.value = result
  pagination.value.total = result.length
  pagination.value.current = 1
}

const handleReset = () => {
  searchQuery.value = ''
  filterType.value = 'all'
  handleSearch()
}

const handlePageChange = (page: number) => {
  pagination.value.current = page
}

const handlePageSizeChange = (size: number) => {
  pagination.value.pageSize = size
  pagination.value.current = 1
}

const toggleSelection = (row: any) => {
  const index = selectedApprovals.value.findIndex(item => item.id === row.id)
  if (index > -1) {
    selectedApprovals.value.splice(index, 1)
  } else {
    selectedApprovals.value.push(row)
  }
}

const toggleAllSelection = () => {
  const pageData = paginatedData.value
  if (selectedApprovals.value.length === pageData.length) {
    selectedApprovals.value = []
  } else {
    selectedApprovals.value = [...pageData]
  }
}

const isAllSelected = computed(() => {
  const pageData = paginatedData.value
  return pageData.length > 0 && selectedApprovals.value.length === pageData.length
})

const isIndeterminate = computed(() => {
  const pageData = paginatedData.value
  return selectedApprovals.value.length > 0 && selectedApprovals.value.length < pageData.length
})

const paginatedData = computed(() => {
  const start = (pagination.value.current - 1) * pagination.value.pageSize
  const end = start + pagination.value.pageSize
  return filteredApprovals.value.slice(start, end)
})

const totalPages = computed(() => {
  return Math.ceil(pagination.value.total / pagination.value.pageSize)
})

const handleView = (row: any) => {
  router.push({ path: `/admin/oa/approval/${row.id}/detail` })
}

const handleApprove = (row: any) => {
  confirmDialogConfig.value = {
    title: '审批确认',
    message: `确定要通过审批 "${row.title}" 吗？`,
    type: 'approve',
    row: row,
    onConfirm: async () => {
      const response = await fetch(`/api/admin/oa/approvals/${row.id}/approve`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ opinion: '同意' })
      })
      
      if (!response.ok) throw new Error('审批失败')
      
      toast.success('审批通过')
      loadApprovals()
    }
  }
  confirmDialogVisible.value = true
}

const handleReject = (row: any) => {
  rejectRow.value = row
  rejectReason.value = ''
  rejectDialogVisible.value = true
}

const confirmReject = async () => {
  if (!rejectReason.value.trim()) {
    toast.error('请输入拒绝原因')
    return
  }
  
  try {
    const response = await fetch(`/api/admin/oa/approvals/${rejectRow.value.id}/reject`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ reason: rejectReason.value })
    })
    
    if (!response.ok) throw new Error('拒绝失败')
    
    toast.success('已拒绝')
    rejectDialogVisible.value = false
    loadApprovals()
  } catch (error) {
    toast.error('拒绝失败')
    console.error('Error rejecting:', error)
  }
}

const handleDelete = (row: any) => {
  confirmDialogConfig.value = {
    title: '删除确认',
    message: `确定要删除审批 "${row.title}" 吗？`,
    type: 'delete',
    row: row,
    onConfirm: async () => {
      const response = await fetch(`/api/admin/oa/approvals/${row.id}`, {
        method: 'DELETE'
      })
      
      if (!response.ok) throw new Error('删除失败')
      
      toast.success('删除成功')
      loadApprovals()
    }
  }
  confirmDialogVisible.value = true
}

const handleConfirm = async () => {
  if (!confirmDialogConfig.value) return
  
  try {
    await confirmDialogConfig.value.onConfirm()
    confirmDialogVisible.value = false
  } catch (error) {
    toast.error('操作失败')
    console.error('Error:', error)
  }
}

const loadApprovals = async () => {
  loading.value = true
  try {
    const response = await fetch('/api/admin/oa/approvals')
    if (!response.ok) throw new Error('获取审批列表失败')
    const approvals = await response.json()
    approvalList.value = approvals.map((item: any) => ({
      id: item.id,
      instanceNo: item.instanceNo,
      title: item.title,
      processName: item.processName,
      processCode: item.processCode,
      applicantName: item.applicantName,
      applicantDepartment: item.applicantDepartment,
      status: item.status,
      priority: item.priority,
      expectedAmount: item.expectedAmount,
      createdAt: item.createdAt ? new Date(item.createdAt).toLocaleString('zh-CN') : '',
      isInitiator: false
    }))
    handleSearch()
  } catch (error) {
    toast.error('加载审批列表失败')
    console.error('Error loading approvals:', error)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadApprovals()
})

    return { __jsx: () => (
<div className={"vs-i9iqcz space-y-6"}><nav className={"flex items-center space-x-2 text-sm text-muted-foreground"}><RouterLinkCompat className={"flex items-center hover:text-foreground"} to={"/admin/dashboard"}><Home className={"h-4 w-4"} /></RouterLinkCompat>
<ChevronRightIcon className={"h-4 w-4"} />
<span >OA 管理</span>
<ChevronRightIcon className={"h-4 w-4"} />
<span className={"text-foreground"}>审批管理</span></nav>
<Card ><CardContent className={"pt-6"}><div className={"flex flex-wrap items-end gap-4"}><div className={"flex flex-col space-y-2"}><Label >筛选类型</Label>
<div className={"flex rounded-lg border border-input p-1"}>{([
                  { value: 'all', label: '全部' },
                  { value: 'pending', label: '待处理' },
                  { value: 'approved', label: '已通过' },
                  { value: 'rejected', label: '已拒绝' },
                  { value: 'my-initiated', label: '我发起的' }
                ])?.map((option) => (<button key={option.value} onClick={(e) => { filterType.value = option.value as any; handleSearch() }} className={cn("", [
                  'px-3 py-1.5 text-sm rounded-md transition-colors',
                  filterType.value === option.value
                    ? 'bg-primary text-primary-foreground'
                    : 'hover:bg-accent hover:text-accent-foreground'
                ])}>{option.label}</button>))}</div></div>
<div className={"flex-1 min-w-[200px] max-w-[300px]"}><Label >关键词搜索</Label>
<div className={"relative"}><Search className={"absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground"} />
<Input className={"pl-10"} value={searchQuery.value ?? ''} onChange={(e) => { searchQuery.value = e.target?.value ?? e }} placeholder={"请输入审批标题、申请人或流程名称"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} /></div></div>
<div className={"flex gap-2"}><Button onClick={handleSearch}><Search className={"h-4 w-4 mr-2"} />
 搜索 </Button>
<Button variant={"outline"} onClick={handleReset}><RefreshCw className={"h-4 w-4 mr-2"} />
 重置 </Button></div></div></CardContent></Card>
<Card ><CardHeader ><div className={"flex items-center justify-between"}><CardTitle >审批列表</CardTitle>
<div className={"flex items-center gap-2"}><span className={"text-sm text-muted-foreground"}> 已选择 
{selectedApprovals.value?.length}
 项 </span>
<Button variant={"secondary"} size={"sm"} disabled={selectedApprovals.value?.length === 0}> 批量通过 </Button>
<Button variant={"destructive"} size={"sm"} disabled={selectedApprovals.value?.length === 0}> 批量拒绝 </Button></div></div></CardHeader>
<CardContent ><div className={"rounded-md border"}><div className={"relative"}>{loading.value ? (<div className={"absolute inset-0 bg-background/50 flex items-center justify-center z-10"}><div className={"h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent"} /></div>) : null}
<table className={"w-full text-sm"}><thead ><tr className={"border-b bg-muted/50"}><th className={"h-12 px-4 text-left align-middle font-medium w-12"}><Checkbox modelValue={isAllSelected.value} onUpdate={(v) => { toggleAllSelection }} className={cn("", { 'opacity-50': isIndeterminate.value })} /></th>
<th className={"h-12 px-4 text-left align-middle font-medium"}>审批编号</th>
<th className={"h-12 px-4 text-left align-middle font-medium"}>审批标题</th>
<th className={"h-12 px-4 text-left align-middle font-medium"}>流程类型</th>
<th className={"h-12 px-4 text-left align-middle font-medium"}>申请人</th>
<th className={"h-12 px-4 text-left align-middle font-medium"}>部门</th>
<th className={"h-12 px-4 text-left align-middle font-medium"}>金额</th>
<th className={"h-12 px-4 text-left align-middle font-medium"}>优先级</th>
<th className={"h-12 px-4 text-left align-middle font-medium"}>状态</th>
<th className={"h-12 px-4 text-left align-middle font-medium"}>申请时间</th>
<th className={"h-12 px-4 text-left align-middle font-medium"}>操作</th></tr></thead>
<tbody >{(paginatedData.value)?.map((row) => (<tr className={"border-b transition-colors hover:bg-muted/50"} key={row.id}><td className={"px-4 py-3"}><Checkbox modelValue={selectedApprovals.value?.some(item => item.id === row.id)} onUpdate={(v) => { toggleSelection(row) }} /></td>
<td className={"px-4 py-3 font-mono text-xs"}>{row.instanceNo}</td>
<td className={"px-4 py-3 font-medium"}>{row.title}</td>
<td className={"px-4 py-3"}>{row.processName}</td>
<td className={"px-4 py-3"}>{row.applicantName}</td>
<td className={"px-4 py-3"}>{row.applicantDepartment}</td>
<td className={"px-4 py-3"}>{row.expectedAmount ? `¥${row.expectedAmount.toFixed(2)}` : '-'}</td>
<td className={"px-4 py-3"}>{row.priority ? (<Badge variant={priorityMap[row.priority]?.variant}>{priorityMap[row.priority]?.label}</Badge>) : null}</td>
<td className={"px-4 py-3"}><Badge variant={statusMap[row.status]?.variant}>{statusMap[row.status]?.label}</Badge></td>
<td className={"px-4 py-3 text-muted-foreground"}>{row.createdAt}</td>
<td className={"px-4 py-3"}><div className={"flex items-center gap-1"}><Button variant={"ghost"} size={"sm"} onClick={(e) => { handleView(row) }}><Eye className={"h-4 w-4 mr-1"} />
 详情 </Button>
{['pending', 'approving'].includes(row.status) ? (<Button className={"text-green-600 hover:text-green-700 hover:bg-green-50"} variant={"ghost"} size={"sm"} onClick={(e) => { handleApprove(row) }}><Check className={"h-4 w-4 mr-1"} />
 通过 </Button>) : null}
{['pending', 'approving'].includes(row.status) ? (<Button className={"text-red-600 hover:text-red-700 hover:bg-red-50"} variant={"ghost"} size={"sm"} onClick={(e) => { handleReject(row) }}><X className={"h-4 w-4 mr-1"} />
 拒绝 </Button>) : null}
<Button className={"text-red-600 hover:text-red-700 hover:bg-red-50"} variant={"ghost"} size={"sm"} onClick={(e) => { handleDelete(row) }}><Trash2 className={"h-4 w-4 mr-1"} />
 删除 </Button></div></td></tr>))}
{paginatedData.value?.length === 0 && !loading.value ? (<tr ><td className={"h-24 text-center text-muted-foreground"} colSpan={"11"}> 暂无数据 </td></tr>) : null}</tbody></table></div></div>
<div className={"flex items-center justify-between mt-4"}><div className={"flex items-center gap-2 text-sm text-muted-foreground"}><span >共 
{pagination.value?.total}
 条</span>
<span >每页</span>
<select className={"h-8 w-16 rounded-md border border-input bg-background px-2 text-sm"} value={pagination.value?.pageSize ?? ''} onChange={(e) => { pagination.value.pageSize = e.target.value }} onChange={(e) => { handlePageSizeChange(pagination.value?.pageSize) }}><option value={10}>10</option>
<option value={20}>20</option>
<option value={50}>50</option>
<option value={100}>100</option></select>
<span >条</span></div>
<div className={"flex items-center gap-1"}><Button variant={"outline"} size={"icon"} disabled={pagination.value?.current === 1} onClick={(e) => { handlePageChange(1) }}><ChevronsLeft className={"h-4 w-4"} /></Button>
<Button variant={"outline"} size={"icon"} disabled={pagination.value?.current === 1} onClick={(e) => { handlePageChange(pagination.value?.current - 1) }}><ChevronLeft className={"h-4 w-4"} /></Button>
<span className={"px-4 text-sm"}>{pagination.value?.current}
 / 
{totalPages.value || 1}</span>
<Button variant={"outline"} size={"icon"} disabled={pagination.value?.current >= totalPages.value} onClick={(e) => { handlePageChange(pagination.value?.current + 1) }}><ChevronRight className={"h-4 w-4"} /></Button>
<Button variant={"outline"} size={"icon"} disabled={pagination.value?.current >= totalPages.value} onClick={(e) => { handlePageChange(totalPages.value) }}><ChevronsRight className={"h-4 w-4"} /></Button></div></div></CardContent></Card>
<Dialog open={confirmDialogVisible.value} onOpenChange={(v) => { confirmDialogVisible.value = v }}><DialogContent ><DialogHeader ><DialogTitle >{confirmDialogConfig.value?.title}</DialogTitle>
<DialogDescription >{confirmDialogConfig.value?.message}</DialogDescription></DialogHeader>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { confirmDialogVisible.value = false }}>取消</Button>
<Button onClick={handleConfirm}>确定</Button></DialogFooter></DialogContent></Dialog>
<Dialog open={rejectDialogVisible.value} onOpenChange={(v) => { rejectDialogVisible.value = v }}><DialogContent ><DialogHeader ><DialogTitle >拒绝审批</DialogTitle>
<DialogDescription >请输入拒绝原因</DialogDescription></DialogHeader>
<div className={"py-4"}><textarea className={"w-full min-h-[100px] rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"} value={rejectReason.value ?? ''} onChange={(e) => { rejectReason.value = e.target.value }} placeholder={"请输入拒绝原因"} /></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { rejectDialogVisible.value = false }}>取消</Button>
<Button variant={"destructive"} onClick={confirmReject}>确定拒绝</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}

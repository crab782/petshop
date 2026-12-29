// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/oa/approvals/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, reactive, onMounted, computed } from '@/migration/compat'
import { getRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
import { Search, Plus, Eye, Edit, X, RefreshCw, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, AlertCircle } from '@/migration/compat/icons'
import type { Approval, ApprovalQuery, ApprovalListResponse } from '@/api/oa'
import { getApprovals, withdrawApproval } from '@/api/oa'
import { createPagination } from '@/migration/compat/hooks'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { CardContent } from '@/components/ui/card'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const $router = getRouter()
const router = getRouter()

const loading = ref(false)
const approvalList = ref<Approval[]>([])
const total = ref(0)
const confirmDialog = ref(false)
const pendingAction = ref<{ type: 'withdraw' | 'delete' | 'publish', row: Approval } | null>(null)

const queryParams = reactive<ApprovalQuery>({
  page: 1,
  pageSize: 10,
  type: undefined,
  status: undefined,
  startDate: undefined,
  endDate: undefined,
  keyword: undefined
})

const typeOptions = [
  { value: 'leave', label: '请假审批' },
  { value: 'expense', label: '费用报销' },
  { value: 'purchase', label: '采购申请' },
  { value: 'contract', label: '合同审批' },
  { value: 'other', label: '其他' }
]

const statusOptions = [
  { value: 'pending', label: '待审批', class: 'bg-yellow-100 text-yellow-800' },
  { value: 'processing', label: '审批中', class: 'bg-blue-100 text-blue-800' },
  { value: 'approved', label: '已通过', class: 'bg-green-100 text-green-800' },
  { value: 'rejected', label: '已拒绝', class: 'bg-red-100 text-red-800' },
  { value: 'withdrawn', label: '已撤回', class: 'bg-gray-100 text-gray-800' }
]

const totalPages = computed(() => Math.ceil(total.value / queryParams.pageSize))

const getApprovalList = async () => {
  loading.value = true
  try {
    const res = await getApprovals(queryParams)
    approvalList.value = res.list
    total.value = res.total
  } catch (error) {
    console.error('获取审批列表失败:', error)
    toast.error('获取审批列表失败')
  } finally {
    loading.value = false
  }
}

const resetQuery = () => {
  queryParams.page = 1
  queryParams.pageSize = 10
  queryParams.type = undefined
  queryParams.status = undefined
  queryParams.startDate = undefined
  queryParams.endDate = undefined
  queryParams.keyword = undefined
  getApprovalList()
}

const handlePageChange = (page: number) => {
  queryParams.page = page
  getApprovalList()
}

const handlePageSizeChange = (pageSize: number) => {
  queryParams.page = 1
  queryParams.pageSize = pageSize
  getApprovalList()
}

const viewDetail = (row: Approval) => {
  router.push(`/merchant/oa/approvals/detail?id=${row.id}`)
}

const handleApprove = (row: Approval) => {
  if (row.status !== 'pending' && row.status !== 'processing') {
    toast.warning('当前状态无法审批')
    return
  }
  router.push(`/merchant/oa/approvals/detail?id=${row.id}`)
}

const handleWithdraw = (row: Approval) => {
  if (row.status !== 'pending' && row.status !== 'processing') {
    toast.warning('当前状态无法撤回')
    return
  }
  pendingAction.value = { type: 'withdraw', row }
  confirmDialog.value = true
}

const confirmAction = async () => {
  if (!pendingAction.value) return

  try {
    if (pendingAction.value.type === 'withdraw') {
      await withdrawApproval(pendingAction.value.row.id)
      toast.success('撤回成功')
    }
    confirmDialog.value = false
    pendingAction.value = null
    getApprovalList()
  } catch (error: any) {
    console.error('操作失败:', error)
    toast.error('操作失败')
  }
}

const formatDate = (date: string) => {
  return new Date(date).toLocaleString('zh-CN')
}

onMounted(() => {
  getApprovalList()
})

    return { __jsx: () => (
<div className={"vs-hxgu2b oa-approvals p-6"}><Card ><CardContent className={"pt-6"}><div className={"flex justify-between items-center mb-5"}><h2 className={"text-xl font-semibold text-gray-900"}>流程审批</h2>
<Button className={"bg-primary"} onClick={(e) => { $router.push('/merchant/oa/approvals/create') }}><Plus className={"h-4 w-4 mr-1"} />
 创建审批 </Button></div>
<div className={"flex flex-wrap gap-4 items-end mb-4"}><div className={"space-y-2"}><label className={"text-sm font-medium text-gray-700"}>审批类型</label>
<Select ><SelectTrigger className={"w-[150px]"}><SelectValue placeholder={"请选择"} /></SelectTrigger>
<SelectContent >{(typeOptions)?.map((option) => (<SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"space-y-2"}><label className={"text-sm font-medium text-gray-700"}>状态</label>
<Select ><SelectTrigger className={"w-[120px]"}><SelectValue placeholder={"请选择"} /></SelectTrigger>
<SelectContent >{(statusOptions)?.map((option) => (<SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"space-y-2"}><label className={"text-sm font-medium text-gray-700"}>搜索</label>
<Input className={"w-[200px]"} placeholder={"搜索审批名称"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (getApprovalList)(e) }} /></div>
<div className={"flex gap-2"}><Button className={"bg-primary"} onClick={getApprovalList}><Search className={"h-4 w-4 mr-1"} />
 查询 </Button>
<Button variant={"outline"} onClick={resetQuery}><RefreshCw className={"h-4 w-4 mr-1"} />
 重置 </Button></div></div>
<div className={"flex justify-center py-8"}><div className={"animate-spin rounded-full h-8 w-8 border-b-2 border-primary"} /></div>
null
null
<div className={"flex items-center justify-between mt-4 pt-4 border-t"}><div className={"flex items-center gap-2 text-sm text-gray-600"}><span >共 
{total.value}
 条</span>
<span >每页</span>
<Select modelValue={queryParams.pageSize.toString()} onValueChange={(v) => handlePageSizeChange(Number(v))}><SelectTrigger className={"w-[70px]"}><SelectValue  /></SelectTrigger>
<SelectContent ><SelectItem value={"10"}>10</SelectItem>
<SelectItem value={"20"}>20</SelectItem>
<SelectItem value={"50"}>50</SelectItem></SelectContent></Select>
<span >条</span></div>
<div className={"flex items-center gap-1"}><Button className={"h-8 w-8"} variant={"outline"} size={"icon"} disabled={queryParams.page === 1} onClick={(e) => { handlePageChange(1) }}><ChevronsLeft className={"h-4 w-4"} /></Button>
<Button className={"h-8 w-8"} variant={"outline"} size={"icon"} disabled={queryParams.page === 1} onClick={(e) => { handlePageChange(queryParams.page - 1) }}><ChevronLeft className={"h-4 w-4"} /></Button>
<span className={"px-3 text-sm"}>{queryParams.page}
 / 
{totalPages.value}</span>
<Button className={"h-8 w-8"} variant={"outline"} size={"icon"} disabled={queryParams.page === totalPages.value} onClick={(e) => { handlePageChange(queryParams.page + 1) }}><ChevronRight className={"h-4 w-4"} /></Button>
<Button className={"h-8 w-8"} variant={"outline"} size={"icon"} disabled={queryParams.page === totalPages.value} onClick={(e) => { handlePageChange(totalPages.value) }}><ChevronsRight className={"h-4 w-4"} /></Button></div></div></CardContent></Card>
<Dialog ><DialogContent ><DialogHeader ><DialogTitle >确认操作</DialogTitle></DialogHeader>
<p className={"py-4 text-gray-600"}>确定要
{pendingAction.value?.type === 'withdraw' ? '撤回' : '删除'}
该审批吗？</p>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { confirmDialog.value = false }}>取消</Button>
<Button className={"bg-primary"} onClick={confirmAction}>确定</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}

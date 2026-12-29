// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/oa/documents/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, reactive, onMounted, computed } from '@/migration/compat'
import { getRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
import { Search, Plus, Eye, Edit, Trash2, RefreshCw, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, AlertCircle } from '@/migration/compat/icons'
import type { Document, DocumentQuery, DocumentListResponse } from '@/api/oa'
import { getDocuments, deleteDocument, publishDocument } from '@/api/oa'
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
const documentList = ref<Document[]>([])
const total = ref(0)
const confirmDialog = ref(false)
const pendingAction = ref<{ type: 'delete' | 'publish', row: Document } | null>(null)

const queryParams = reactive<DocumentQuery>({
  page: 1,
  pageSize: 10,
  type: undefined,
  status: undefined,
  keyword: undefined
})

const typeOptions = [
  { value: 'notice', label: '通知' },
  { value: 'announcement', label: '公告' },
  { value: 'policy', label: '政策' },
  { value: 'report', label: '报告' },
  { value: 'other', label: '其他' }
]

const statusOptions = [
  { value: 'draft', label: '草稿', class: 'bg-gray-100 text-gray-800' },
  { value: 'published', label: '已发布', class: 'bg-green-100 text-green-800' },
  { value: 'archived', label: '已归档', class: 'bg-yellow-100 text-yellow-800' }
]

const totalPages = computed(() => Math.ceil(total.value / queryParams.pageSize))

const getDocumentList = async () => {
  loading.value = true
  try {
    const res = await getDocuments(queryParams)
    documentList.value = res.list
    total.value = res.total
  } catch (error) {
    console.error('获取公文列表失败:', error)
    toast.error('获取公文列表失败')
  } finally {
    loading.value = false
  }
}

const resetQuery = () => {
  queryParams.page = 1
  queryParams.pageSize = 10
  queryParams.type = undefined
  queryParams.status = undefined
  queryParams.keyword = undefined
  getDocumentList()
}

const handlePageChange = (page: number) => {
  queryParams.page = page
  getDocumentList()
}

const handlePageSizeChange = (pageSize: number) => {
  queryParams.page = 1
  queryParams.pageSize = pageSize
  getDocumentList()
}

const viewDetail = (row: Document) => {
  router.push(`/merchant/oa/documents/detail?id=${row.id}`)
}

const handleEdit = (row: Document) => {
  router.push(`/merchant/oa/documents/create?id=${row.id}`)
}

const handleDelete = (row: Document) => {
  pendingAction.value = { type: 'delete', row }
  confirmDialog.value = true
}

const handlePublish = (row: Document) => {
  pendingAction.value = { type: 'publish', row }
  confirmDialog.value = true
}

const confirmAction = async () => {
  if (!pendingAction.value) return

  try {
    if (pendingAction.value.type === 'delete') {
      await deleteDocument(pendingAction.value.row.id)
      toast.success('删除成功')
    } else if (pendingAction.value.type === 'publish') {
      await publishDocument(pendingAction.value.row.id)
      toast.success('发布成功')
    }
    confirmDialog.value = false
    pendingAction.value = null
    getDocumentList()
  } catch (error: any) {
    console.error('操作失败:', error)
    toast.error('操作失败')
  }
}

const formatDate = (date: string) => {
  return new Date(date).toLocaleString('zh-CN')
}

onMounted(() => {
  getDocumentList()
})

    return { __jsx: () => (
<div className={"vs-t8a1or oa-documents p-6"}><Card ><CardContent className={"pt-6"}><div className={"flex justify-between items-center mb-5"}><h2 className={"text-xl font-semibold text-gray-900"}>公文管理</h2>
<Button className={"bg-primary"} onClick={(e) => { $router.push('/merchant/oa/documents/create') }}><Plus className={"h-4 w-4 mr-1"} />
 发布公文 </Button></div>
<div className={"flex flex-wrap gap-4 items-end mb-4"}><div className={"space-y-2"}><label className={"text-sm font-medium text-gray-700"}>公文类型</label>
<Select ><SelectTrigger className={"w-[150px]"}><SelectValue placeholder={"请选择"} /></SelectTrigger>
<SelectContent >{(typeOptions)?.map((option) => (<SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"space-y-2"}><label className={"text-sm font-medium text-gray-700"}>状态</label>
<Select ><SelectTrigger className={"w-[120px]"}><SelectValue placeholder={"请选择"} /></SelectTrigger>
<SelectContent >{(statusOptions)?.map((option) => (<SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"space-y-2"}><label className={"text-sm font-medium text-gray-700"}>搜索</label>
<Input className={"w-[200px]"} placeholder={"搜索公文标题"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (getDocumentList)(e) }} /></div>
<div className={"flex gap-2"}><Button className={"bg-primary"} onClick={getDocumentList}><Search className={"h-4 w-4 mr-1"} />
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
<p className={"py-4 text-gray-600"}> 确定要
{pendingAction.value?.type === 'delete' ? '删除' : '发布'}
该公文吗？ </p>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { confirmDialog.value = false }}>取消</Button>
<Button className={"bg-primary"} onClick={confirmAction}>确定</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}

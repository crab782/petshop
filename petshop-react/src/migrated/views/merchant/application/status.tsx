/* 由 petshop-vue 自动迁移生成：views/merchant/application/status.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, reactive, computed, onMounted } from '@/migration/compat'
import { useRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
import { Plus, ChevronLeft, ChevronRight } from '@/migration/compat/icons'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from '@/components/ui/table'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectLabel, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'
import { Label } from '@/components/ui/label'
import {
  getMyApplications,
  withdrawApplication,
  type MerchantApplication,
} from '@/api/merchant/merchant-application'

export const Status = StatusPage
export default function StatusPage() {
  const __vm = useCompatSetup(() => {
const router = useRouter()
const loading = ref(false)
const tableData = ref<MerchantApplication[]>([])
const dialogVisible = ref(false)
const withdrawDialogVisible = ref(false)
const currentApplication = ref<MerchantApplication | null>(null)

const queryParams = reactive({
  keyword: '',
  merchantType: '',
  status: '',
})

const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0,
})

const pageSizeStr = computed({
  get: () => String(pagination.pageSize),
  set: (val) => {
    pagination.pageSize = Number(val)
    pagination.page = 1
    loadData()
  }
})

const totalPages = computed(() => Math.ceil(pagination.total / pagination.pageSize))

const visiblePages = computed(() => {
  const pages: number[] = []
  const total = totalPages.value
  const current = pagination.page
  const maxVisible = 5
  
  let start = Math.max(1, current - Math.floor(maxVisible / 2))
  const end = Math.min(total, start + maxVisible - 1)
  
  if (end - start < maxVisible - 1) {
    start = Math.max(1, end - maxVisible + 1)
  }
  
  for (let i = start; i <= end; i++) {
    pages.push(i)
  }
  
  return pages
})

const withdrawForm = reactive({
  reason: '',
})

const getMerchantTypeText = (type: string) => {
  const typeMap: Record<string, string> = {
    individual: '个体工商户',
    enterprise: '企业商户',
    chain: '连锁品牌',
  }
  return typeMap[type] || type
}

const getStatusText = (status: string) => {
  const statusMap: Record<string, string> = {
    pending: '待审核',
    reviewing: '审核中',
    approved: '已通过',
    rejected: '已驳回',
    withdrawn: '已撤回',
  }
  return statusMap[status] || status
}

const getStatusVariant = (status: string) => {
  const variantMap: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
    pending: 'secondary',
    reviewing: 'default',
    approved: 'default',
    rejected: 'destructive',
    withdrawn: 'outline',
  }
  return variantMap[status] || 'outline'
}

const formatDate = (dateStr?: string) => {
  if (!dateStr) return '-'
  const date = new Date(dateStr)
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  })
}

const loadData = async () => {
  loading.value = true
  try {
    const res: any = await getMyApplications(pagination.page, pagination.pageSize, {
      keyword: queryParams.keyword || undefined,
      merchantType: queryParams.merchantType || undefined,
      status: queryParams.status || undefined
    })
    tableData.value = res?.list || res?.records || res?.data || []
    pagination.total = res?.total || 0
  } catch (error) {
    console.error('加载数据失败:', error)
    toast.error('加载数据失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.page = 1
  loadData()
}

const handleReset = () => {
  queryParams.keyword = ''
  queryParams.merchantType = ''
  queryParams.status = ''
  pagination.page = 1
  loadData()
}

const handlePageChange = (page: number) => {
  if (page >= 1 && page <= totalPages.value) {
    pagination.page = page
    loadData()
  }
}

const handleViewDetail = (row: MerchantApplication) => {
  currentApplication.value = row
  dialogVisible.value = true
}

const handleWithdraw = (row: MerchantApplication) => {
  currentApplication.value = row
  withdrawForm.reason = ''
  withdrawDialogVisible.value = true
}

const handleWithdrawConfirm = async () => {
  if (!withdrawForm.reason.trim()) {
    toast.warning('请输入撤回原因')
    return
  }

  if (!currentApplication.value?.id) return

  try {
    await withdrawApplication(currentApplication.value.id, withdrawForm.reason)
    toast.success('撤回成功')
    withdrawDialogVisible.value = false
    dialogVisible.value = false
    loadData()
  } catch (error) {
    console.error('撤回申请失败:', error)
  }
}

const handleWithdrawSubmit = () => {
  handleWithdrawConfirm()
}

const handleReapply = (row: MerchantApplication) => {
  router.push(`/merchant/application/${row.merchantType}`)
}

const goToApply = () => {
  router.push('/merchant/application')
}

onMounted(() => {
  loadData()
})

    return { __jsx: () => (
<div className={"vs-uyqt14 max-w-7xl mx-auto p-6 space-y-6"}><Card ><CardHeader className={"flex flex-row items-center justify-between pb-2"}><CardTitle className={"text-xl font-semibold text-gray-900"}>申请进度查询</CardTitle>
<Button onClick={goToApply}><Plus className={"w-4 h-4 mr-2"} />
 新的申请 </Button></CardHeader>
<CardContent ><div className={"flex flex-wrap gap-4 mb-6"}><Input className={"w-48"} value={queryParams.keyword ?? ''} onChange={(e) => { (queryParams.keyword as any) = e.target?.value ?? e }} placeholder={"商户名称/申请编号"} onKeyUp={(e) => { if (e.key !== "Enter") return; return handleSearch() }} />
<Select value={queryParams.merchantType} onValueChange={(v) => { queryParams.merchantType = v }}><SelectTrigger className={"w-36"}><SelectValue placeholder={"商户类型"} /></SelectTrigger>
<SelectContent ><SelectLabel >商户类型</SelectLabel>
<SelectItem value={"individual"}>个体工商户</SelectItem>
<SelectItem value={"enterprise"}>企业商户</SelectItem>
<SelectItem value={"chain"}>连锁品牌</SelectItem></SelectContent></Select>
<Select value={queryParams.status} onValueChange={(v) => { queryParams.status = v }}><SelectTrigger className={"w-36"}><SelectValue placeholder={"申请状态"} /></SelectTrigger>
<SelectContent ><SelectLabel >申请状态</SelectLabel>
<SelectItem value={"pending"}>待审核</SelectItem>
<SelectItem value={"reviewing"}>审核中</SelectItem>
<SelectItem value={"approved"}>已通过</SelectItem>
<SelectItem value={"rejected"}>已驳回</SelectItem>
<SelectItem value={"withdrawn"}>已撤回</SelectItem></SelectContent></Select>
<div className={"flex gap-2"}><Button onClick={handleSearch}>查询</Button>
<Button variant={"outline"} onClick={handleReset}>重置</Button></div></div>
{loading.value ? (<div className={"flex justify-center py-8"}><div className={"animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"} /></div>) : (<div className={"overflow-x-auto"}><Table ><TableHeader ><TableRow ><TableHead className={"w-40"}>申请编号</TableHead>
<TableHead className={"w-28"}>商户类型</TableHead>
<TableHead >商户名称</TableHead>
<TableHead className={"w-24"}>联系人</TableHead>
<TableHead className={"w-28"}>联系电话</TableHead>
<TableHead className={"w-24"}>状态</TableHead>
<TableHead >驳回原因</TableHead>
<TableHead className={"w-40"}>申请时间</TableHead>
<TableHead className={"w-48 fixed right-0"}>操作</TableHead></TableRow></TableHeader>
<TableBody >{(tableData.value)?.map((row) => (<TableRow key={row.id}><TableCell className={"font-mono text-sm"}>{row.applicationNo}</TableCell>
<TableCell >{getMerchantTypeText(row.merchantType)}</TableCell>
<TableCell className={"font-medium"}>{row.merchantName}</TableCell>
<TableCell >{row.contactPerson}</TableCell>
<TableCell >{row.contactPhone}</TableCell>
<TableCell ><Badge variant={getStatusVariant(row.status)}>{getStatusText(row.status)}</Badge></TableCell>
<TableCell className={"max-w-40 truncate"} title={row.rejectReason}>{row.rejectReason || '-'}</TableCell>
<TableCell className={"text-sm text-gray-500"}>{formatDate(row.createdAt)}</TableCell>
<TableCell className={"flex gap-1 fixed right-0 bg-white"}><Button variant={"link"} size={"sm"} onClick={(e) => { handleViewDetail(row) }}> 详情 </Button>
{row.status === 'pending' ? (<Button className={"text-amber-600"} variant={"link"} size={"sm"} onClick={(e) => { handleWithdraw(row) }}> 撤回 </Button>) : null}
{row.status === 'rejected' ? (<Button className={"text-green-600"} variant={"link"} size={"sm"} onClick={(e) => { handleReapply(row) }}> 重新申请 </Button>) : null}</TableCell></TableRow>))}
{tableData.value?.length === 0 ? (<TableRow ><TableCell className={"text-center py-8 text-gray-500"} colSpan={9}> 暂无数据 </TableCell></TableRow>) : null}</TableBody></Table></div>)}
null
<div className={"flex justify-end mt-6 gap-4 items-center"}><span className={"text-sm text-gray-500"}>共 
{pagination.total}
 条</span>
<Select value={pageSizeStr.value} onValueChange={(v) => { pageSizeStr.value = v }}><SelectTrigger className={"w-24"}><SelectValue  /></SelectTrigger>
<SelectContent ><SelectItem value={"10"}>10条/页</SelectItem>
<SelectItem value={"20"}>20条/页</SelectItem>
<SelectItem value={"50"}>50条/页</SelectItem>
<SelectItem value={"100"}>100条/页</SelectItem></SelectContent></Select>
<div className={"flex gap-1"}><Button variant={"outline"} size={"sm"} disabled={pagination.page <= 1} onClick={(e) => { handlePageChange(pagination.page - 1) }}><ChevronLeft className={"w-4 h-4"} /></Button>
{(visiblePages.value)?.map((page) => (<Button key={page} variant={"outline"} size={"sm"} onClick={(e) => { handlePageChange(page) }} className={cn("", { 'bg-gray-100': page === pagination.page })}>{page}</Button>))}
<Button variant={"outline"} size={"sm"} disabled={pagination.page >= totalPages.value} onClick={(e) => { handlePageChange(pagination.page + 1) }}><ChevronRight className={"w-4 h-4"} /></Button></div></div></CardContent></Card>
<Dialog open={dialogVisible.value} onOpenChange={(v) => { dialogVisible.value = v }}><DialogContent className={"max-w-3xl"}><DialogHeader ><DialogTitle >申请详情</DialogTitle></DialogHeader>
{currentApplication.value ? (<div className={"space-y-4"}><div className={"grid grid-cols-2 gap-4 border rounded-lg p-4"}><div className={"space-y-3"}><div ><span className={"text-sm text-gray-500"}>申请编号</span>
<p className={"font-mono text-sm"}>{currentApplication.value?.applicationNo}</p></div>
<div ><span className={"text-sm text-gray-500"}>商户类型</span>
<p >{getMerchantTypeText(currentApplication.value?.merchantType)}</p></div>
<div ><span className={"text-sm text-gray-500"}>联系人</span>
<p >{currentApplication.value?.contactPerson}</p></div>
{currentApplication.value?.brandName ? (<div ><span className={"text-sm text-gray-500"}>品牌名称</span>
<p >{currentApplication.value?.brandName}</p></div>) : null}
{currentApplication.value?.creditCode ? (<div ><span className={"text-sm text-gray-500"}>统一社会信用代码</span>
<p className={"font-mono text-sm"}>{currentApplication.value?.creditCode}</p></div>) : null}</div>
<div className={"space-y-3"}><div ><span className={"text-sm text-gray-500"}>商户名称</span>
<p className={"font-medium"}>{currentApplication.value?.merchantName}</p></div>
<div ><span className={"text-sm text-gray-500"}>联系电话</span>
<p >{currentApplication.value?.contactPhone}</p></div>
<div ><span className={"text-sm text-gray-500"}>邮箱</span>
<p >{currentApplication.value?.contactEmail}</p></div>
{currentApplication.value?.businessAddress ? (<div ><span className={"text-sm text-gray-500"}>经营地址</span>
<p >{currentApplication.value?.businessAddress}</p></div>) : null}</div></div>
{currentApplication.value?.businessScope ? (<div ><span className={"text-sm text-gray-500"}>经营范围</span>
<p >{currentApplication.value?.businessScope}</p></div>) : null}
{currentApplication.value?.chainStoreCount ? (<div ><span className={"text-sm text-gray-500"}>门店数量</span>
<p >{currentApplication.value?.chainStoreCount}
家</p></div>) : null}
<div className={"flex gap-4"}><div ><span className={"text-sm text-gray-500"}>申请状态</span>
<div className={"mt-1"}><Badge variant={getStatusVariant(currentApplication.value?.status)}>{getStatusText(currentApplication.value?.status)}</Badge></div></div>
<div ><span className={"text-sm text-gray-500"}>申请时间</span>
<p >{formatDate(currentApplication.value?.createdAt)}</p></div></div>
{currentApplication.value?.rejectReason ? (<div ><span className={"text-sm text-gray-500"}>驳回原因</span>
<p className={"text-red-600"}>{currentApplication.value?.rejectReason}</p></div>) : null}
{currentApplication.value?.withdrawReason ? (<div ><span className={"text-sm text-gray-500"}>撤回原因</span>
<p >{currentApplication.value?.withdrawReason}</p></div>) : null}
{currentApplication.value?.remarks ? (<div ><span className={"text-sm text-gray-500"}>备注</span>
<p >{currentApplication.value?.remarks}</p></div>) : null}</div>) : null}
<DialogFooter ><Button variant={"outline"} onClick={(e) => { dialogVisible.value = false }}>关闭</Button>
{currentApplication.value?.status === 'pending' ? (<Button variant={"default"} onClick={handleWithdrawConfirm}> 撤回申请 </Button>) : null}</DialogFooter></DialogContent></Dialog>
<Dialog open={withdrawDialogVisible.value} onOpenChange={(v) => { withdrawDialogVisible.value = v }}><DialogContent className={"max-w-md"}><DialogHeader ><DialogTitle >撤回申请</DialogTitle></DialogHeader>
<div className={"space-y-4 py-4"}><div ><Label className={"mb-2"} htmlFor={"reason"}>撤回原因 
<span className={"text-red-500"}>*</span></Label>
<textarea className={"w-full px-3 py-2 border rounded-md resize-none focus:outline-none focus:ring-2 focus:ring-gray-400"} id={"reason"} value={withdrawForm.reason ?? ''} onChange={(e) => { withdrawForm.reason = e.target.value }} rows={4} placeholder={"请输入撤回原因"} maxLength={200} />
<p className={"text-xs text-gray-400 mt-1"}>{withdrawForm.reason.length}
/200</p></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { withdrawDialogVisible.value = false }}>取消</Button>
<Button variant={"default"} onClick={handleWithdrawSubmit}>确认撤回</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}

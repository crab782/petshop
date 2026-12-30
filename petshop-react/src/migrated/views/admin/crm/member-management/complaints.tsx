// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/crm/member-management/complaints.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, reactive, onMounted } from '@/migration/compat'
import { toast } from 'sonner'
import { Search, RefreshCw, Eye, Check, X, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from '@/migration/compat/icons'
import {
  getComplaints,
  processComplaint,
  getComplaintDetail
} from '@/api/admin/crm'
import type { Complaint, ComplaintListParams } from '@/api/admin/crm'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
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
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'
import { RouterLinkCompat } from '@/migration/compat/jsx'


export const Complaints = ComplaintsPage
export default function ComplaintsPage() {
  const __vm = useCompatSetup(() => {
const loading = ref(false)
const complaintList = ref<Complaint[]>([])
const selectedComplaints = ref<Complaint[]>([])
const selectedIds = ref<number[]>([])

const searchForm = reactive({
  keyword: '',
  type: '',
  status: ''
})

const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 0
})

const detailDialogVisible = ref(false)
const processDialogVisible = ref(false)
const currentComplaint = ref<Complaint | null>(null)
const processForm = reactive({
  result: '',
  compensation: 0,
  compensationType: 'none' as 'none' | 'points' | 'coupon' | 'refund'
})

const typeOptions = [
  { label: '服务投诉', value: 'service' },
  { label: '商品投诉', value: 'product' },
  { label: '物流投诉', value: 'logistics' },
  { label: '价格投诉', value: 'price' },
  { label: '其他', value: 'other' }
]

const statusOptions = [
  { label: '待处理', value: 'pending' },
  { label: '处理中', value: 'processing' },
  { label: '已完成', value: 'completed' },
  { label: '已关闭', value: 'closed' }
]

const handleSearch = async () => {
  pagination.value.current = 1
  await loadComplaints()
}

const handleReset = () => {
  searchForm.keyword = ''
  searchForm.type = ''
  searchForm.status = ''
  handleSearch()
}

const handlePageChange = (page: number) => {
  pagination.value.current = page
  loadComplaints()
}

const handlePageSizeChange = (size: number) => {
  pagination.value.pageSize = size
  pagination.value.current = 1
  loadComplaints()
}

const loadComplaints = async () => {
  loading.value = true
  try {
    const params: ComplaintListParams = {
      page: pagination.value.current,
      pageSize: pagination.value.pageSize,
      keyword: searchForm.keyword || undefined,
      type: searchForm.type || undefined,
      status: searchForm.status || undefined
    }
    
    const response = await getComplaints(params)
    complaintList.value = response.data
    pagination.value.total = response.total
  } catch (error) {
    toast.error('加载投诉列表失败')
    console.error('Error loading complaints:', error)
  } finally {
    loading.value = false
  }
}

const handleViewDetail = async (complaint: Complaint) => {
  try {
    currentComplaint.value = await getComplaintDetail(complaint.id)
    detailDialogVisible.value = true
  } catch (error) {
    toast.error('加载投诉详情失败')
    console.error('Error loading complaint detail:', error)
  }
}

const handleOpenProcess = (complaint: Complaint) => {
  currentComplaint.value = complaint
  processForm.result = ''
  processForm.compensation = 0
  processForm.compensationType = 'none'
  processDialogVisible.value = true
}

const handleProcess = async () => {
  if (!currentComplaint.value) return
  if (!processForm.result.trim()) {
    toast.warning('请输入处理结果')
    return
  }
  
  try {
    await processComplaint(currentComplaint.value.id, {
      result: processForm.result,
      compensation: processForm.compensation,
      compensationType: processForm.compensationType
    })
    toast.success('处理成功')
    processDialogVisible.value = false
    await loadComplaints()
  } catch (error) {
    toast.error('处理失败')
    console.error('Error processing complaint:', error)
  }
}

const getTypeBadge = (type: string) => {
  const map: Record<string, { variant: 'default' | 'secondary' | 'destructive' | 'outline'; label: string }> = {
    service: { variant: 'default', label: '服务' },
    product: { variant: 'destructive', label: '商品' },
    logistics: { variant: 'secondary', label: '物流' },
    price: { variant: 'outline', label: '价格' },
    other: { variant: 'secondary', label: '其他' }
  }
  return map[type] || { variant: 'secondary', label: type }
}

const getStatusBadge = (status: string) => {
  const map: Record<string, { variant: 'default' | 'secondary' | 'destructive' | 'outline'; label: string }> = {
    pending: { variant: 'destructive', label: '待处理' },
    processing: { variant: 'secondary', label: '处理中' },
    completed: { variant: 'default', label: '已完成' },
    closed: { variant: 'outline', label: '已关闭' }
  }
  return map[status] || { variant: 'secondary', label: status }
}

const totalPages = () => Math.ceil(pagination.value.total / pagination.value.pageSize)

onMounted(() => {
  loadComplaints()
})

    return { __jsx: () => (
<div className={"vs-t46wmq complaint-management space-y-6"}><nav className={"flex items-center space-x-2 text-sm text-muted-foreground"}><RouterLinkCompat className={"hover:text-foreground"} to={"/admin/dashboard"}>首页</RouterLinkCompat>
<span >/</span>
<span >CRM 管理</span>
<span >/</span>
<span className={"text-foreground"}>投诉管理</span></nav>
<Card ><CardHeader ><CardTitle className={"text-lg"}>搜索筛选</CardTitle></CardHeader>
<CardContent ><div className={"grid grid-cols-1 md:grid-cols-4 gap-4"}><div className={"space-y-2"}><Label >关键词</Label>
<div className={"relative"}><Search className={"absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground"} />
<Input className={"pl-9"} value={searchForm.keyword ?? ''} onChange={(e) => { searchForm.keyword = e.target?.value ?? e }} placeholder={"用户名/订单号"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} /></div></div>
<div className={"space-y-2"}><Label >投诉类型</Label>
<Select value={searchForm.type} onValueChange={(v) => { searchForm.type = v }}><SelectTrigger ><SelectValue placeholder={"全部"} /></SelectTrigger>
<SelectContent >{(typeOptions)?.map((opt) => (<SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"space-y-2"}><Label >状态</Label>
<Select value={searchForm.status} onValueChange={(v) => { searchForm.status = v }}><SelectTrigger ><SelectValue placeholder={"全部"} /></SelectTrigger>
<SelectContent >{(statusOptions)?.map((opt) => (<SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"flex items-end gap-2"}><Button onClick={handleSearch}><Search className={"h-4 w-4 mr-2"} />
 搜索 </Button>
<Button variant={"outline"} onClick={handleReset}><RefreshCw className={"h-4 w-4 mr-2"} />
 重置 </Button></div></div></CardContent></Card>
<Card ><CardContent className={"pt-6"}><div className={"border rounded-lg overflow-hidden"}><table className={"w-full"}><thead className={"bg-muted/50"}><tr ><th className={"px-4 py-3 text-left text-sm font-medium"}>投诉 ID</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>用户</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>类型</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>内容</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>关联订单</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>状态</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>创建时间</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>操作</th></tr></thead>
<tbody className={"divide-y"}>{loading.value ? (<tr ><td className={"px-4 py-8 text-center text-muted-foreground"} colSpan={"8"}> 加载中... </td></tr>) : ((complaintList.value?.length === 0 ? (<tr ><td className={"px-4 py-8 text-center text-muted-foreground"} colSpan={"8"}> 暂无数据 </td></tr>) : null))}
{complaintList.value?.length === 0 ? (<tr ><td className={"px-4 py-8 text-center text-muted-foreground"} colSpan={"8"}> 暂无数据 </td></tr>) : null}
{(complaintList.value)?.map((complaint) => (<tr className={"hover:bg-muted/50"} key={complaint.id}><td className={"px-4 py-3 text-sm"}>{complaint.id}</td>
<td className={"px-4 py-3 text-sm"}>{complaint.username}</td>
<td className={"px-4 py-3"}><Badge variant={getTypeBadge(complaint.type).variant}>{getTypeBadge(complaint.type).label}</Badge></td>
<td className={"px-4 py-3 text-sm max-w-[200px] truncate"}>{complaint.content}</td>
<td className={"px-4 py-3 text-sm"}>{complaint.orderId || '-'}</td>
<td className={"px-4 py-3"}><Badge variant={getStatusBadge(complaint.status).variant}>{getStatusBadge(complaint.status).label}</Badge></td>
<td className={"px-4 py-3 text-sm"}>{complaint.createTime}</td>
<td className={"px-4 py-3"}><div className={"flex items-center gap-2"}><Button size={"sm"} variant={"outline"} onClick={(e) => { handleViewDetail(complaint) }}><Eye className={"h-4 w-4 mr-1"} />
 详情 </Button>
{complaint.status === 'pending' || complaint.status === 'processing' ? (<Button size={"sm"} onClick={(e) => { handleOpenProcess(complaint) }}> 处理 </Button>) : null}</div></td></tr>))}</tbody></table></div>
<div className={"flex items-center justify-between mt-4"}><div className={"text-sm text-muted-foreground"}> 共 
{pagination.value?.total}
 条记录 </div>
<div className={"flex items-center gap-2"}><Select value={pagination.value?.pageSize} onValueChange={(v) => { pagination.value.pageSize = v }} onValueChange={(v) => { handlePageSizeChange }}><SelectTrigger className={"w-20"}><SelectValue  /></SelectTrigger>
<SelectContent ><SelectItem value={10}>10</SelectItem>
<SelectItem value={20}>20</SelectItem>
<SelectItem value={50}>50</SelectItem>
<SelectItem value={100}>100</SelectItem></SelectContent></Select>
<div className={"flex items-center gap-1"}><Button variant={"outline"} size={"icon"} disabled={pagination.value?.current === 1} onClick={(e) => { handlePageChange(1) }}><ChevronsLeft className={"h-4 w-4"} /></Button>
<Button variant={"outline"} size={"icon"} disabled={pagination.value?.current === 1} onClick={(e) => { handlePageChange(pagination.value?.current - 1) }}><ChevronLeft className={"h-4 w-4"} /></Button>
<span className={"px-4 text-sm"}>{pagination.value?.current}
 / 
{totalPages()}</span>
<Button variant={"outline"} size={"icon"} disabled={pagination.value?.current >= totalPages()} onClick={(e) => { handlePageChange(pagination.value?.current + 1) }}><ChevronRight className={"h-4 w-4"} /></Button>
<Button variant={"outline"} size={"icon"} disabled={pagination.value?.current >= totalPages()} onClick={(e) => { handlePageChange(totalPages()) }}><ChevronsRight className={"h-4 w-4"} /></Button></div></div></div></CardContent></Card>
<Dialog open={detailDialogVisible.value} onOpenChange={(v) => { detailDialogVisible.value = v }}><DialogContent className={"sm:max-w-[600px]"}><DialogHeader ><DialogTitle >投诉详情</DialogTitle></DialogHeader>
{currentComplaint.value ? (<div className={"space-y-4"}><div className={"grid grid-cols-2 gap-4"}><div className={"space-y-1"}><span className={"text-sm text-muted-foreground"}>投诉 ID</span>
<p className={"font-medium"}>{currentComplaint.value?.id}</p></div>
<div className={"space-y-1"}><span className={"text-sm text-muted-foreground"}>用户</span>
<p className={"font-medium"}>{currentComplaint.value?.username}</p></div>
<div className={"space-y-1"}><span className={"text-sm text-muted-foreground"}>类型</span>
<Badge variant={getTypeBadge(currentComplaint.value?.type).variant}>{getTypeBadge(currentComplaint.value?.type).label}</Badge></div>
<div className={"space-y-1"}><span className={"text-sm text-muted-foreground"}>状态</span>
<Badge variant={getStatusBadge(currentComplaint.value?.status).variant}>{getStatusBadge(currentComplaint.value?.status).label}</Badge></div>
<div className={"space-y-1"}><span className={"text-sm text-muted-foreground"}>关联订单</span>
<p className={"font-medium"}>{currentComplaint.value?.orderId || '-'}</p></div>
<div className={"space-y-1"}><span className={"text-sm text-muted-foreground"}>创建时间</span>
<p className={"font-medium"}>{currentComplaint.value?.createTime}</p></div></div>
<div className={"space-y-1"}><span className={"text-sm text-muted-foreground"}>投诉内容</span>
<p className={"p-3 bg-muted/50 rounded-md"}>{currentComplaint.value?.content}</p></div>
{currentComplaint.value?.images && currentComplaint.value?.images.length > 0 ? (<div className={"space-y-1"}><span className={"text-sm text-muted-foreground"}>附件图片</span>
<div className={"flex flex-wrap gap-2"}>{(currentComplaint.value?.images)?.map((img, index) => (<img className={"w-20 h-20 object-cover rounded-md"} key={index} src={img} />))}</div></div>) : null}
{currentComplaint.value?.result ? (<div className={"space-y-1"}><span className={"text-sm text-muted-foreground"}>处理结果</span>
<p className={"p-3 bg-muted/50 rounded-md"}>{currentComplaint.value?.result}</p></div>) : null}</div>) : null}</DialogContent></Dialog>
<Dialog open={processDialogVisible.value} onOpenChange={(v) => { processDialogVisible.value = v }}><DialogContent className={"sm:max-w-[500px]"}><DialogHeader ><DialogTitle >处理投诉</DialogTitle></DialogHeader>
<div className={"space-y-4"}><div className={"space-y-2"}><Label >处理结果</Label>
<textarea className={"w-full min-h-[100px] p-2 border rounded-md"} value={processForm.result ?? ''} onChange={(e) => { processForm.result = e.target.value }} placeholder={"请输入处理结果"} /></div>
<div className={"space-y-2"}><Label >补偿方式</Label>
<Select value={processForm.compensationType} onValueChange={(v) => { processForm.compensationType = v }}><SelectTrigger ><SelectValue  /></SelectTrigger>
<SelectContent ><SelectItem value={"none"}>无补偿</SelectItem>
<SelectItem value={"points"}>积分补偿</SelectItem>
<SelectItem value={"coupon"}>优惠券补偿</SelectItem>
<SelectItem value={"refund"}>退款补偿</SelectItem></SelectContent></Select></div>
{processForm.compensationType !== 'none' ? (<div className={"space-y-2"}><Label >补偿数量/金额</Label>
<Input value={processForm.compensation ?? ''} onChange={(e) => { processForm.compensation = e.target?.value ?? e }} type={"number"} placeholder={"请输入补偿数量或金额"} /></div>) : null}</div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { processDialogVisible.value = false }}>取消</Button>
<Button onClick={handleProcess}>确定</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}

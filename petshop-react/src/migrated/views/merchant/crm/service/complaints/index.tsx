// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/crm/service/complaints/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, onMounted, computed } from '@/migration/compat'
import { getRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
import { Search, RefreshCw, Eye, Check, X, Bell } from '@/migration/compat/icons'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardContent, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { getServiceRequests, updateServiceRequest, type ServiceRequest } from '@/api/crm'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const router = getRouter()
const complaints = ref<ServiceRequest[]>([])
const loading = ref(false)
const selectedRows = ref<ServiceRequest[]>([])
const selectedComplaint = ref<ServiceRequest | null>(null)
const processFormVisible = ref(false)
const processContent = ref('')

const queryParams = ref({ keyword: '', status: '', priority: '', startDate: '', endDate: '' })
const pagination = ref({ page: 1, pageSize: 10, total: 0 })

const stats = ref({ total: 0, pending: 0, processing: 0, resolved: 0, closed: 0, avgSatisfaction: 0 })

const statusMap: Record<string, { text: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
  pending: { text: '待受理', variant: 'destructive' },
  processing: { text: '处理中', variant: 'default' },
  resolved: { text: '已解决', variant: 'secondary' },
  closed: { text: '已关闭', variant: 'outline' }
}

const priorityMap: Record<string, { text: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
  low: { text: '低', variant: 'outline' },
  medium: { text: '中', variant: 'default' },
  high: { text: '高', variant: 'destructive' },
  urgent: { text: '紧急', variant: 'destructive' }
}

const fetchComplaints = async () => {
  loading.value = true
  try {
    const params: any = {
      page: pagination.value.page - 1,
      pageSize: pagination.value.pageSize,
      type: 'complaint',
      keyword: queryParams.value.keyword || undefined,
      status: queryParams.value.status || undefined,
      priority: queryParams.value.priority || undefined
    }
    const res = await getServiceRequests(params)
    complaints.value = res.data || []
    pagination.value.total = res.total || 0
    calculateStats()
  } catch (error) {
    toast.error('获取投诉列表失败')
  } finally {
    loading.value = false
  }
}

const calculateStats = () => {
  const list = complaints.value
  const resolvedWithSatisfaction = list.filter(r => r.status === 'resolved' && r.satisfaction)
  stats.value = {
    total: list.length,
    pending: list.filter(r => r.status === 'pending').length,
    processing: list.filter(r => r.status === 'processing').length,
    resolved: list.filter(r => r.status === 'resolved').length,
    closed: list.filter(r => r.status === 'closed').length,
    avgSatisfaction: resolvedWithSatisfaction.length > 0
      ? resolvedWithSatisfaction.reduce((sum, r) => sum + (r.satisfaction || 0), 0) / resolvedWithSatisfaction.length
      : 0
  }
}

const handleSearch = () => { pagination.value.page = 1; fetchComplaints() }
const handleReset = () => {
  queryParams.value = { keyword: '', status: '', priority: '', startDate: '', endDate: '' }
  pagination.value = { page: 1, pageSize: 10, total: 0 }
  fetchComplaints()
}
const handleView = (row: ServiceRequest) => { selectedComplaint.value = row; processFormVisible.value = false }
const handleAccept = async (row: ServiceRequest) => {
  try { await updateServiceRequest(row.id, { status: 'processing' }); toast.success('已受理'); fetchComplaints() }
  catch { toast.error('操作失败') }
}
const handleResolve = async (row: ServiceRequest) => {
  try { await updateServiceRequest(row.id, { status: 'resolved' }); toast.success('已解决'); fetchComplaints() }
  catch { toast.error('操作失败') }
}
const handleClose = async (row: ServiceRequest) => {
  try { await updateServiceRequest(row.id, { status: 'closed' }); toast.success('已关闭'); fetchComplaints() }
  catch { toast.error('操作失败') }
}
const handleProcess = (row: ServiceRequest) => { selectedComplaint.value = row; processContent.value = ''; processFormVisible.value = true }
const handleSubmitProcess = async () => {
  if (!selectedComplaint.value || !processContent.value.trim()) { toast.warning('请输入处理内容'); return }
  try {
    await updateServiceRequest(selectedComplaint.value.id, { response: processContent.value, responseTime: new Date().toISOString() })
    toast.success('处理成功'); processFormVisible.value = false; fetchComplaints()
  } catch { toast.error('处理失败') }
}

const formatDateTime = (dateStr: string) => new Date(dateStr).toLocaleString('zh-CN')
onMounted(() => fetchComplaints())

    return { __jsx: () => (
<div className={"vs-8eevpp complaints-page max-w-7xl mx-auto space-y-4"}><Card ><CardHeader ><div className={"flex justify-between"}><h2 className={"text-xl font-semibold"}>投诉处理</h2></div></CardHeader></Card>
<div className={"grid grid-cols-5 gap-4"}>{({ total: '总投诉数', pending: '待受理', processing: '处理中', resolved: '已解决', closed: '已关闭' })?.map((label, key) => (<Card className={"text-center"} key={key}><CardContent className={"pt-6"}><div className={cn("text-2xl font-bold", key === 'pending' ? 'text-yellow-500' : key === 'resolved' ? 'text-green-500' : '')}>{stats.value[key as keyof typeof stats.value]}</div>
<div className={"text-sm text-muted-foreground mt-2"}>{label}</div></CardContent></Card>))}</div>
<Card ><CardContent className={"pt-6"}><div className={"flex flex-wrap gap-4"}><input className={"h-10 rounded-md border px-3 text-sm"} placeholder={"投诉编号/客户名称"} />
<select className={"h-10 rounded-md border px-3 text-sm w-28"}><option value={true}>全部状态</option>
<option value={"pending"}>待受理</option>
<option value={"processing"}>处理中</option>
<option value={"resolved"}>已解决</option>
<option value={"closed"}>已关闭</option></select>
<select className={"h-10 rounded-md border px-3 text-sm w-24"}><option value={true}>全部优先级</option>
<option value={"low"}>低</option>
<option value={"medium"}>中</option>
<option value={"high"}>高</option>
<option value={"urgent"}>紧急</option></select>
<div className={"flex gap-2"}><Button onClick={handleSearch}><Search className={"w-4 h-4 mr-2"} />
查询</Button>
<Button variant={"outline"} onClick={handleReset}><RefreshCw className={"w-4 h-4 mr-2"} />
重置</Button></div></div></CardContent></Card>
<Card ><CardContent className={"pt-6"}><div className={"flex justify-center py-8"}><div className={"animate-spin rounded-full h-8 w-8 border-b-2 border-primary"} /></div>
null</CardContent></Card>
<div className={"fixed inset-0 bg-black/50 flex items-center justify-center z-50"} onClick={(e) => { ; selectedComplaint.value = null }}><div className={"bg-background rounded-lg shadow-lg max-w-2xl w-full p-6 max-h-[80vh] overflow-auto"}><h3 className={"text-lg font-semibold mb-4"}>投诉详情</h3>
<div className={"rounded-lg border overflow-hidden mb-4"}><div className={"grid grid-cols-2"}><div className={"flex border-b border-r p-3 bg-muted/50"}><span className={"font-medium w-20"}>编号</span>
<span >{selectedComplaint.value?.id}</span></div>
<div className={"flex border-b p-3 bg-muted/50"}><span className={"font-medium w-20"}>客户</span>
<span >{selectedComplaint.value?.customerName}</span></div>
<div className={"flex border-b border-r p-3"}><span className={"font-medium w-20"}>状态</span>
<Badge variant={statusMap[selectedComplaint.value?.status]?.variant}>{statusMap[selectedComplaint.value?.status]?.text}</Badge></div>
<div className={"flex border-b p-3"}><span className={"font-medium w-20"}>优先级</span>
<Badge variant={priorityMap[selectedComplaint.value?.priority]?.variant}>{priorityMap[selectedComplaint.value?.priority]?.text}</Badge></div>
<div className={"flex border-b border-r p-3 col-span-2"}><span className={"font-medium w-20"}>主题</span>
<span >{selectedComplaint.value?.title}</span></div>
<div className={"flex p-3 col-span-2"}><span className={"font-medium w-20"}>内容</span>
<span className={"whitespace-pre-wrap"}>{selectedComplaint.value?.content}</span></div></div></div>
<div ><h4 className={"font-medium mb-2"}>处理投诉</h4>
<textarea className={"w-full rounded-md border px-3 py-2 text-sm min-h-[100px]"} placeholder={"请输入处理内容和结果"} />
<div className={"flex gap-2 mt-3"}><Button onClick={handleSubmitProcess}>提交</Button>
<Button variant={"outline"} onClick={(e) => { processFormVisible.value = false }}>取消</Button></div></div>
<div className={"flex justify-end mt-4"}><Button variant={"outline"} onClick={(e) => { selectedComplaint.value = null }}>关闭</Button></div></div></div></div>
    ) }
  })
  return __vm.__jsx()
}

// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/pms/service-exceptions/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, computed, onMounted } from '@/migration/compat'
import { toast } from 'sonner'
import {
  Search, RefreshCw,
  Plus,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  TrendingUp,
  ChevronsLeft,
  ChevronLeft,
  ChevronRight,
  ChevronsRight,
  Calendar
} from '@/migration/compat/icons'
import { getServiceExceptions, reportServiceException, handleServiceException } from '@/api/pms/serviceRecord'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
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
interface ExceptionItem {
  id: number
  recordId?: number
  exceptionType: string
  description: string
  severityLevel: string
  reporterId: number
  reportTime: string
  handlerId?: number
  handlePlan?: string
  handleProcess?: string
  handleResult?: string
  status: string
}

const exceptions = ref<ExceptionItem[]>([])
const loading = ref(false)
const reportDialogVisible = ref(false)
const handleDialogVisible = ref(false)
const currentException = ref<ExceptionItem | null>(null)

const reportForm = ref({
  exceptionType: '',
  description: '',
  severityLevel: 'medium',
  recordId: undefined as number | undefined
})

const handleForm = ref({
  handlePlan: '',
  handleProcess: '',
  handleResult: '',
  status: 'resolved'
})

const searchKeyword = ref('')
const filterType = ref('all')
const filterSeverity = ref('all')
const filterStatus = ref('all')
const dateStart = ref('')
const dateEnd = ref('')

const page = ref(1)
const pageSize = ref(10)

const exceptionTypeOptions = [
  { value: 'all', label: '全部' },
  { value: 'service_quality', label: '服务质量' },
  { value: 'customer_complaint', label: '客户投诉' },
  { value: 'staff_operation', label: '员工操作' },
  { value: 'equipment', label: '设备故障' },
  { value: 'other', label: '其他' }
]

const severityLevelOptions = [
  { value: 'all', label: '全部' },
  { value: 'low', label: '低' },
  { value: 'medium', label: '中' },
  { value: 'high', label: '高' },
  { value: 'critical', label: '严重' }
]

const statusOptions = [
  { value: 'all', label: '全部' },
  { value: 'pending', label: '待处理' },
  { value: 'processing', label: '处理中' },
  { value: 'resolved', label: '已解决' },
  { value: 'closed', label: '已关闭' }
]

const filteredExceptions = computed(() => {
  let result = exceptions.value

  if (searchKeyword.value) {
    const keyword = searchKeyword.value.toLowerCase()
    result = result.filter(item =>
      item.description.toLowerCase().includes(keyword) ||
      item.exceptionType.toLowerCase().includes(keyword)
    )
  }

  if (filterType.value !== 'all') {
    result = result.filter(item => item.exceptionType === filterType.value)
  }

  if (filterSeverity.value !== 'all') {
    result = result.filter(item => item.severityLevel === filterSeverity.value)
  }

  if (filterStatus.value !== 'all') {
    result = result.filter(item => item.status === filterStatus.value)
  }

  if (dateStart.value) {
    result = result.filter(item => new Date(item.reportTime) >= new Date(dateStart.value))
  }
  if (dateEnd.value) {
    result = result.filter(item => new Date(item.reportTime) <= new Date(dateEnd.value + 'T23:59:59'))
  }

  return result
})

const paginatedExceptions = computed(() => {
  const start = (page.value - 1) * pageSize.value
  const end = start + pageSize.value
  return filteredExceptions.value.slice(start, end)
})

const totalCount = computed(() => filteredExceptions.value.length)
const totalPages = computed(() => Math.ceil(totalCount.value / pageSize.value))

const stats = computed(() => {
  const total = exceptions.value.length
  const pending = exceptions.value.filter(e => e.status === 'pending').length
  const processing = exceptions.value.filter(e => e.status === 'processing').length
  const resolved = exceptions.value.filter(e => e.status === 'resolved').length
  const critical = exceptions.value.filter(e => e.severityLevel === 'critical').length

  return {
    total,
    pending,
    processing,
    resolved,
    critical,
    resolutionRate: total > 0 ? ((resolved / total) * 100).toFixed(1) : '0'
  }
})

const severityDistribution = computed(() => {
  const low = exceptions.value.filter(e => e.severityLevel === 'low').length
  const medium = exceptions.value.filter(e => e.severityLevel === 'medium').length
  const high = exceptions.value.filter(e => e.severityLevel === 'high').length
  const critical = exceptions.value.filter(e => e.severityLevel === 'critical').length

  return [
    { label: '低', value: low, color: 'text-gray-500' },
    { label: '中', value: medium, color: 'text-yellow-500' },
    { label: '高', value: high, color: 'text-red-500' },
    { label: '严重', value: critical, color: 'text-purple-500' }
  ]
})

const getSeverityClass = (severity: string) => {
  const map: Record<string, string> = {
    low: 'bg-gray-100 text-gray-800',
    medium: 'bg-yellow-100 text-yellow-800',
    high: 'bg-red-100 text-red-800',
    critical: 'bg-purple-100 text-purple-800'
  }
  return map[severity] || ''
}

const getSeverityLabel = (severity: string) => {
  const map: Record<string, string> = { low: '低', medium: '中', high: '高', critical: '严重' }
  return map[severity] || '未知'
}

const getStatusClass = (status: string) => {
  const map: Record<string, string> = {
    pending: 'bg-yellow-100 text-yellow-800',
    processing: 'bg-blue-100 text-blue-800',
    resolved: 'bg-green-100 text-green-800',
    closed: 'bg-gray-100 text-gray-800'
  }
  return map[status] || ''
}

const getStatusLabel = (status: string) => {
  const map: Record<string, string> = { pending: '待处理', processing: '处理中', resolved: '已解决', closed: '已关闭' }
  return map[status] || '未知'
}

const getExceptionTypeName = (type: string) => {
  const map: Record<string, string> = {
    service_quality: '服务质量',
    customer_complaint: '客户投诉',
    staff_operation: '员工操作',
    equipment: '设备故障',
    other: '其他'
  }
  return map[type] || type
}

const fetchExceptions = async () => {
  loading.value = true
  try {
    const res = await getServiceExceptions({
      page: 0,
      size: 1000,
      sortBy: 'reportTime',
      sortDir: 'desc'
    })

    if (res && res.list) {
      exceptions.value = res.list.map((item: any) => ({
        id: item.id,
        recordId: item.recordId,
        exceptionType: item.exceptionType || 'other',
        description: item.description || '',
        severityLevel: item.severityLevel || 'medium',
        reporterId: item.reporterId || 0,
        reportTime: item.reportTime,
        handlerId: item.handlerId,
        handlePlan: item.handlePlan,
        handleProcess: item.handleProcess,
        handleResult: item.handleResult,
        status: item.status || 'pending'
      }))
    } else {
      exceptions.value = []
    }
  } catch (error) {
    console.error('获取服务异常数据失败:', error)
    toast.error('获取服务异常数据失败，请稍后重试')
    exceptions.value = []
  } finally {
    loading.value = false
  }
}

const handleReport = () => {
  reportForm.value = {
    exceptionType: '',
    description: '',
    severityLevel: 'medium',
    recordId: undefined
  }
  reportDialogVisible.value = true
}

const submitReport = async () => {
  if (!reportForm.value.exceptionType) {
    toast.warning('请选择异常类型')
    return
  }
  if (!reportForm.value.description) {
    toast.warning('请填写异常描述')
    return
  }

  try {
    await reportServiceException(reportForm.value)
    toast.success('异常上报成功')
    reportDialogVisible.value = false
    fetchExceptions()
  } catch (error) {
    console.error('上报异常失败:', error)
    toast.error('上报异常失败，请稍后重试')
  }
}

const handleProcess = (row: ExceptionItem) => {
  currentException.value = row
  handleForm.value = {
    handlePlan: row.handlePlan || '',
    handleProcess: row.handleProcess || '',
    handleResult: row.handleResult || '',
    status: row.status || 'processing'
  }
  handleDialogVisible.value = true
}

const submitHandle = async () => {
  if (!currentException.value) return
  if (!handleForm.value.handlePlan) {
    toast.warning('请填写处理方案')
    return
  }

  try {
    await handleServiceException(currentException.value.id, handleForm.value)
    toast.success('异常处理成功')
    handleDialogVisible.value = false
    fetchExceptions()
  } catch (error) {
    console.error('处理异常失败:', error)
    toast.error('处理异常失败，请稍后重试')
  }
}

const handlePageChange = (newPage: number) => {
  page.value = newPage
}

const handleSizeChange = (newSize: number) => {
  pageSize.value = newSize
  page.value = 1
}

const resetFilters = () => {
  searchKeyword.value = ''
  filterType.value = 'all'
  filterSeverity.value = 'all'
  filterStatus.value = 'all'
  dateStart.value = ''
  dateEnd.value = ''
  page.value = 1
}

const formatDate = (date: string) => {
  return new Date(date).toLocaleString('zh-CN')
}

onMounted(() => {
  fetchExceptions()
})

    return { __jsx: () => (
<div className={"vs-r8w4of service-exceptions p-6"}><Card className={"mb-5"}><CardContent className={"pt-6"}><div className={"grid grid-cols-6 gap-4"}><div className={"text-center p-3 bg-gray-50 rounded-lg"}><div className={"flex items-center justify-center gap-1 text-gray-500 mb-1"}><AlertTriangle className={"h-4 w-4"} />
<span className={"text-sm"}>异常总数</span></div>
<div className={"text-2xl font-semibold text-gray-900"}>{stats.value?.total}</div></div>
<div className={"text-center p-3 bg-yellow-50 rounded-lg"}><div className={"flex items-center justify-center gap-1 text-yellow-600 mb-1"}><AlertTriangle className={"h-4 w-4"} />
<span className={"text-sm"}>待处理</span></div>
<div className={"text-2xl font-semibold text-yellow-600"}>{stats.value?.pending}</div></div>
<div className={"text-center p-3 bg-blue-50 rounded-lg"}><div className={"flex items-center justify-center gap-1 text-blue-600 mb-1"}><TrendingUp className={"h-4 w-4"} />
<span className={"text-sm"}>处理中</span></div>
<div className={"text-2xl font-semibold text-blue-600"}>{stats.value?.processing}</div></div>
<div className={"text-center p-3 bg-green-50 rounded-lg"}><div className={"flex items-center justify-center gap-1 text-green-600 mb-1"}><CheckCircle2 className={"h-4 w-4"} />
<span className={"text-sm"}>已解决</span></div>
<div className={"text-2xl font-semibold text-green-600"}>{stats.value?.resolved}</div></div>
<div className={"text-center p-3 bg-red-50 rounded-lg"}><div className={"flex items-center justify-center gap-1 text-red-600 mb-1"}><XCircle className={"h-4 w-4"} />
<span className={"text-sm"}>严重异常</span></div>
<div className={"text-2xl font-semibold text-red-600"}>{stats.value?.critical}</div></div>
<div className={"text-center p-3 bg-purple-50 rounded-lg"}><div className={"flex items-center justify-center gap-1 text-purple-600 mb-1"}><TrendingUp className={"h-4 w-4"} />
<span className={"text-sm"}>解决率</span></div>
<div className={"text-2xl font-semibold text-purple-600"}>{stats.value?.resolutionRate}
%</div></div></div></CardContent></Card>
<Card className={"mb-5"}><CardContent className={"pt-6"}><h3 className={"text-sm font-medium text-gray-700 mb-4"}>异常严重程度分布</h3>
<div className={"flex justify-around"}>{(severityDistribution.value)?.map((item, index) => (<div className={"text-center"} key={index}><div className={cn("", ['text-base font-semibold mb-2', item.color])}>{item.label}</div>
<div className={"text-3xl font-bold text-gray-900"}>{item.value}</div></div>))}</div></CardContent></Card>
<Card ><CardContent className={"pt-6"}><div className={"flex justify-between items-center mb-5"}><h2 className={"text-xl font-semibold text-gray-900"}>服务异常管理</h2>
<div className={"flex gap-2"}><Button className={"bg-amber-50 text-amber-700 hover:bg-amber-100 border-amber-200"} variant={"outline"} onClick={handleReport}><Plus className={"h-4 w-4 mr-1"} />
 上报异常 </Button>
<Button variant={"outline"} onClick={fetchExceptions}><RefreshCw className={"h-4 w-4 mr-1"} />
 刷新 </Button></div></div>
<div className={"flex flex-wrap gap-3 items-end mb-4"}><div className={"space-y-2"}><label className={"text-sm font-medium text-gray-700"}>搜索</label>
<div className={"relative"}><Search className={"absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400"} />
<Input className={"pl-9 w-[200px]"} value={searchKeyword.value ?? ''} onChange={(e) => { searchKeyword.value = e.target?.value ?? e }} placeholder={"搜索异常描述/类型"} onKeyUp={(e) => { if (e.key !== "Enter") return; page.value = 1 }} /></div></div>
<div className={"space-y-2"}><label className={"text-sm font-medium text-gray-700"}>异常类型</label>
<Select value={filterType.value} onValueChange={(v) => { filterType.value = v }}><SelectTrigger className={"w-[140px]"}><SelectValue placeholder={"异常类型"} /></SelectTrigger>
<SelectContent >{(exceptionTypeOptions)?.map((opt) => (<SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"space-y-2"}><label className={"text-sm font-medium text-gray-700"}>严重程度</label>
<Select value={filterSeverity.value} onValueChange={(v) => { filterSeverity.value = v }}><SelectTrigger className={"w-[120px]"}><SelectValue placeholder={"严重程度"} /></SelectTrigger>
<SelectContent >{(severityLevelOptions)?.map((opt) => (<SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"space-y-2"}><label className={"text-sm font-medium text-gray-700"}>处理状态</label>
<Select value={filterStatus.value} onValueChange={(v) => { filterStatus.value = v }}><SelectTrigger className={"w-[120px]"}><SelectValue placeholder={"处理状态"} /></SelectTrigger>
<SelectContent >{(statusOptions)?.map((opt) => (<SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"space-y-2"}><label className={"text-sm font-medium text-gray-700"}>日期范围</label>
<div className={"flex items-center gap-2"}><input className={"px-2 py-1.5 border border-gray-300 rounded-md text-sm"} type={"date"} value={dateStart.value ?? ''} onChange={(e) => { dateStart.value = e.target.value }} />
<span className={"text-gray-400"}>-</span>
<input className={"px-2 py-1.5 border border-gray-300 rounded-md text-sm"} type={"date"} value={dateEnd.value ?? ''} onChange={(e) => { dateEnd.value = e.target.value }} /></div></div>
<Button variant={"outline"} onClick={resetFilters}>重置</Button></div>
{loading.value ? (<div className={"flex justify-center py-8"}><div className={"animate-spin rounded-full h-8 w-8 border-b-2 border-primary"} /></div>) : ((exceptions.value?.length === 0 ? (<div className={"text-center py-8"}><div className={"w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center"}><AlertTriangle className={"w-8 h-8 text-gray-400"} /></div>
<p className={"text-gray-500"}>暂无服务异常数据</p></div>) : (<div className={"overflow-x-auto"}><table className={"min-w-full"}><thead ><tr className={"border-b border-gray-200"}><th className={"py-3 px-4 text-left text-sm font-medium text-gray-600 w-[80px]"}>异常ID</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-gray-600 w-[120px]"}>异常类型</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-gray-600"}>异常描述</th>
<th className={"py-3 px-4 text-center text-sm font-medium text-gray-600 w-[100px]"}>严重程度</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-gray-600 w-[160px]"}>上报时间</th>
<th className={"py-3 px-4 text-center text-sm font-medium text-gray-600 w-[100px]"}>处理状态</th>
<th className={"py-3 px-4 text-center text-sm font-medium text-gray-600 w-[100px]"}>处理人ID</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-gray-600 w-[150px]"}>操作</th></tr></thead>
<tbody >{(paginatedExceptions.value)?.map((row) => (<tr className={"border-b border-gray-100 hover:bg-gray-50 transition"} key={row.id}><td className={"py-3 px-4 text-sm text-gray-700"}>{row.id}</td>
<td className={"py-3 px-4"}><Badge variant={"secondary"}>{getExceptionTypeName(row.exceptionType)}</Badge></td>
<td className={"py-3 px-4 text-sm text-gray-700 max-w-[250px] truncate"}>{row.description}</td>
<td className={"py-3 px-4 text-center"}><Badge className={cn("", getSeverityClass(row.severityLevel))}>{getSeverityLabel(row.severityLevel)}</Badge></td>
<td className={"py-3 px-4 text-sm text-gray-700"}>{formatDate(row.reportTime)}</td>
<td className={"py-3 px-4 text-center"}><Badge className={cn("", getStatusClass(row.status))}>{getStatusLabel(row.status)}</Badge></td>
<td className={"py-3 px-4 text-sm text-center text-gray-700"}>{row.handlerId || '-'}</td>
<td className={"py-3 px-4"}><div className={"flex items-center gap-2"}>{row.status === 'pending' || row.status === 'processing' ? (<Button className={"h-auto p-0 text-primary"} variant={"link"} size={"sm"} onClick={(e) => { handleProcess(row) }}> 处理 </Button>) : null}
<Button className={"h-auto p-0 text-gray-500"} variant={"link"} size={"sm"} onClick={(e) => { toast.info('详情功能开发中...') }}> 详情 </Button></div></td></tr>))}</tbody></table></div>)))}
{exceptions.value?.length === 0 ? (<div className={"text-center py-8"}><div className={"w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center"}><AlertTriangle className={"w-8 h-8 text-gray-400"} /></div>
<p className={"text-gray-500"}>暂无服务异常数据</p></div>) : (<div className={"overflow-x-auto"}><table className={"min-w-full"}><thead ><tr className={"border-b border-gray-200"}><th className={"py-3 px-4 text-left text-sm font-medium text-gray-600 w-[80px]"}>异常ID</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-gray-600 w-[120px]"}>异常类型</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-gray-600"}>异常描述</th>
<th className={"py-3 px-4 text-center text-sm font-medium text-gray-600 w-[100px]"}>严重程度</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-gray-600 w-[160px]"}>上报时间</th>
<th className={"py-3 px-4 text-center text-sm font-medium text-gray-600 w-[100px]"}>处理状态</th>
<th className={"py-3 px-4 text-center text-sm font-medium text-gray-600 w-[100px]"}>处理人ID</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-gray-600 w-[150px]"}>操作</th></tr></thead>
<tbody >{(paginatedExceptions.value)?.map((row) => (<tr className={"border-b border-gray-100 hover:bg-gray-50 transition"} key={row.id}><td className={"py-3 px-4 text-sm text-gray-700"}>{row.id}</td>
<td className={"py-3 px-4"}><Badge variant={"secondary"}>{getExceptionTypeName(row.exceptionType)}</Badge></td>
<td className={"py-3 px-4 text-sm text-gray-700 max-w-[250px] truncate"}>{row.description}</td>
<td className={"py-3 px-4 text-center"}><Badge className={cn("", getSeverityClass(row.severityLevel))}>{getSeverityLabel(row.severityLevel)}</Badge></td>
<td className={"py-3 px-4 text-sm text-gray-700"}>{formatDate(row.reportTime)}</td>
<td className={"py-3 px-4 text-center"}><Badge className={cn("", getStatusClass(row.status))}>{getStatusLabel(row.status)}</Badge></td>
<td className={"py-3 px-4 text-sm text-center text-gray-700"}>{row.handlerId || '-'}</td>
<td className={"py-3 px-4"}><div className={"flex items-center gap-2"}>{row.status === 'pending' || row.status === 'processing' ? (<Button className={"h-auto p-0 text-primary"} variant={"link"} size={"sm"} onClick={(e) => { handleProcess(row) }}> 处理 </Button>) : null}
<Button className={"h-auto p-0 text-gray-500"} variant={"link"} size={"sm"} onClick={(e) => { toast.info('详情功能开发中...') }}> 详情 </Button></div></td></tr>))}</tbody></table></div>)}
null
{totalCount.value > 0 ? (<div className={"flex items-center justify-between mt-4 pt-4 border-t"}><div className={"flex items-center gap-2 text-sm text-gray-600"}><span >共 
{totalCount.value}
 条</span>
<span >每页</span>
<Select modelValue={pageSize.value?.toString()} onValueChange={(v) => handleSizeChange(Number(v))}><SelectTrigger className={"w-[70px]"}><SelectValue  /></SelectTrigger>
<SelectContent ><SelectItem value={"10"}>10</SelectItem>
<SelectItem value={"20"}>20</SelectItem>
<SelectItem value={"50"}>50</SelectItem></SelectContent></Select>
<span >条</span></div>
<div className={"flex items-center gap-1"}><Button className={"h-8 w-8"} variant={"outline"} size={"icon"} disabled={page.value === 1} onClick={(e) => { handlePageChange(1) }}><ChevronsLeft className={"h-4 w-4"} /></Button>
<Button className={"h-8 w-8"} variant={"outline"} size={"icon"} disabled={page.value === 1} onClick={(e) => { handlePageChange(page.value - 1) }}><ChevronLeft className={"h-4 w-4"} /></Button>
<span className={"px-3 text-sm"}>{page.value}
 / 
{totalPages.value}</span>
<Button className={"h-8 w-8"} variant={"outline"} size={"icon"} disabled={page.value === totalPages.value} onClick={(e) => { handlePageChange(page.value + 1) }}><ChevronRight className={"h-4 w-4"} /></Button>
<Button className={"h-8 w-8"} variant={"outline"} size={"icon"} disabled={page.value === totalPages.value} onClick={(e) => { handlePageChange(totalPages.value) }}><ChevronsRight className={"h-4 w-4"} /></Button></div></div>) : null}</CardContent></Card>
<Dialog open={reportDialogVisible.value} onOpenChange={(v) => { reportDialogVisible.value = v }}><DialogContent className={"max-w-xl"}><DialogHeader ><DialogTitle >上报服务异常</DialogTitle></DialogHeader>
<div className={"space-y-4 py-4"}><div className={"space-y-2"}><label className={"text-sm font-medium text-gray-700"}>异常类型 
<span className={"text-red-500"}>*</span></label>
<Select value={reportForm.value?.exceptionType} onValueChange={(v) => { reportForm.value.exceptionType = v }}><SelectTrigger ><SelectValue placeholder={"请选择异常类型"} /></SelectTrigger>
<SelectContent >{(exceptionTypeOptions.filter(o => o.value !== 'all'))?.map((opt) => (<SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"space-y-2"}><label className={"text-sm font-medium text-gray-700"}>关联记录</label>
<Input value={reportForm.value?.recordId ?? ''} onChange={(e) => { reportForm.value.recordId = e.target?.value ?? e }} type={"number"} placeholder={"请输入关联服务记录 ID（选填）"} /></div>
<div className={"space-y-2"}><label className={"text-sm font-medium text-gray-700"}>严重程度 
<span className={"text-red-500"}>*</span></label>
<div className={"flex gap-4"}>{([{v:'low',l:'低'},{v:'medium',l:'中'},{v:'high',l:'高'},{v:'critical',l:'严重'}])?.map((opt) => (<label className={"flex items-center gap-2 cursor-pointer"} key={opt.v}><input type={"radio"} value={opt.v} value={reportForm.value?.severityLevel ?? ''} onChange={(e) => { reportForm.value.severityLevel = e.target.value }} />
<span className={"text-sm"}>{opt.l}</span></label>))}</div></div>
<div className={"space-y-2"}><label className={"text-sm font-medium text-gray-700"}>异常描述 
<span className={"text-red-500"}>*</span></label>
<textarea className={"w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary"} value={reportForm.value?.description ?? ''} onChange={(e) => { reportForm.value.description = e.target.value }} rows={"4"} placeholder={"请详细描述异常情况"} /></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { reportDialogVisible.value = false }}>取消</Button>
<Button className={"bg-amber-500 hover:bg-amber-600"} onClick={submitReport}>提交上报</Button></DialogFooter></DialogContent></Dialog>
<Dialog open={handleDialogVisible.value} onOpenChange={(v) => { handleDialogVisible.value = v }}><DialogContent className={"max-w-2xl"}><DialogHeader ><DialogTitle >处理服务异常</DialogTitle></DialogHeader>
<div className={"space-y-4 py-4"}><div className={"grid grid-cols-3 gap-4 text-sm bg-gray-50 p-4 rounded-lg"}><div ><strong className={"text-gray-500"}>异常类型</strong>
<p >{currentException.value ? getExceptionTypeName(currentException.value?.exceptionType) : '-'}</p></div>
<div ><strong className={"text-gray-500"}>异常描述</strong>
<p >{currentException.value?.description || '-'}</p></div>
<div ><strong className={"text-gray-500"}>严重程度</strong>
{currentException.value ? (<p ><Badge className={cn("", getSeverityClass(currentException.value?.severityLevel))}>{getSeverityLabel(currentException.value?.severityLevel)}</Badge></p>) : null}</div></div>
<div className={"space-y-2"}><label className={"text-sm font-medium text-gray-700"}>处理方案 
<span className={"text-red-500"}>*</span></label>
<textarea className={"w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary"} value={handleForm.value?.handlePlan ?? ''} onChange={(e) => { handleForm.value.handlePlan = e.target.value }} rows={"3"} placeholder={"请输入处理方案"} /></div>
<div className={"space-y-2"}><label className={"text-sm font-medium text-gray-700"}>处理过程</label>
<textarea className={"w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary"} value={handleForm.value?.handleProcess ?? ''} onChange={(e) => { handleForm.value.handleProcess = e.target.value }} rows={"3"} placeholder={"请输入处理过程"} /></div>
<div className={"space-y-2"}><label className={"text-sm font-medium text-gray-700"}>处理结果</label>
<textarea className={"w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary"} value={handleForm.value?.handleResult ?? ''} onChange={(e) => { handleForm.value.handleResult = e.target.value }} rows={"3"} placeholder={"请输入处理结果"} /></div>
<div className={"space-y-2"}><label className={"text-sm font-medium text-gray-700"}>处理状态 
<span className={"text-red-500"}>*</span></label>
<div className={"flex gap-4"}>{([{v:'processing',l:'处理中'},{v:'resolved',l:'已解决'},{v:'closed',l:'已关闭'}])?.map((opt) => (<label className={"flex items-center gap-2 cursor-pointer"} key={opt.v}><input type={"radio"} value={opt.v} value={handleForm.value?.status ?? ''} onChange={(e) => { handleForm.value.status = e.target.value }} />
<span className={"text-sm"}>{opt.l}</span></label>))}</div></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { handleDialogVisible.value = false }}>取消</Button>
<Button className={"bg-primary"} onClick={submitHandle}>提交处理</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}

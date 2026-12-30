// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/pms/appointment/exception/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, reactive, onMounted, computed } from '@/migration/compat'
import { toast } from 'sonner'
import {
  TriangleAlert,
  Search,
  RefreshCw,
  Trash2,
  Edit2,
  Eye,
  CheckCircle2,
  XCircle,
  Clock,
  ChevronUp,
  ChevronDown
} from '@/migration/compat/icons'
import type { AppointmentException, ExceptionHandleRequest } from '@/api/pms/appointment-control'
import {
  getAppointmentExceptions,
  getAppointmentExceptionDetail,
  handleAppointmentException,
  getAppointmentExceptionStatistics,
  getTimeoutUnconfirmedAppointments,
  getResourceConflictAppointments
} from '@/api/pms/appointment-control'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { CardContent } from '@/components/ui/card'
import { CardHeader } from '@/components/ui/card'
import { CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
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
import { Label } from '@/components/ui/label'
import './index.migrated.css'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const exceptionList = ref<AppointmentException[]>([])

const statisticsData = reactive({
  totalCount: 0,
  pendingCount: 0,
  handlingCount: 0,
  resolvedCount: 0,
  ignoredCount: 0,
  avgHandleTime: 0,
  byType: [] as Array<{ type: string; count: number }>
})

const queryParams = reactive({
  exceptionType: '',
  status: '',
  merchantId: undefined as number | undefined,
  startDate: '',
  endDate: '',
  page: 1,
  pageSize: 20
})

const loading = ref(false)
const detailLoading = ref(false)

const pagination = reactive({
  total: 0,
  page: 1,
  pageSize: 20
})

const detailDialogVisible = ref(false)
const currentException = ref<AppointmentException | null>(null)

const handleDialogVisible = ref(false)
const handleForm = reactive({
  status: 'handling' as 'handling' | 'resolved' | 'ignored',
  handleResult: ''
})

const historyDialogVisible = ref(false)
const handleHistory = ref<Array<{
  time: string
  handler: string
  action: string
  result: string
}>>([])

const statusOptions = [
  { label: '待处理', value: 'pending' },
  { label: '处理中', value: 'handling' },
  { label: '已解决', value: 'resolved' },
  { label: '已忽略', value: 'ignored' }
]

const exceptionTypeOptions = [
  { label: '超时未确认', value: 'timeout_unconfirmed' },
  { label: '资源冲突', value: 'resource_conflict' },
  { label: '客户投诉', value: 'complaint' },
  { label: '商家取消', value: 'merchant_cancel' },
  { label: '系统异常', value: 'system_error' },
  { label: '其他', value: 'other' }
]

const getUrgencyLevel = (exception: AppointmentException) => {
  const now = new Date()
  const createdAt = new Date(exception.createdAt)
  const hoursDiff = (now.getTime() - createdAt.getTime()) / (1000 * 60 * 60)

  if (hoursDiff > 24) return 'destructive'
  if (hoursDiff > 12) return 'warning'
  return 'secondary'
}

const getStatusType = (status: string) => {
  const typeMap: Record<string, 'default' | 'warning' | 'success' | 'secondary'> = {
    pending: 'warning',
    handling: 'secondary',
    resolved: 'success',
    ignored: 'secondary'
  }
  return typeMap[status] || 'secondary'
}

const getExceptionTypeLabel = (type: string) => {
  const option = exceptionTypeOptions.find(opt => opt.value === type)
  return option?.label || type
}

const loadExceptionList = async () => {
  loading.value = true
  try {
    const params: any = {
      page: queryParams.page,
      pageSize: queryParams.pageSize
    }
    
    if (queryParams.exceptionType) params.exceptionType = queryParams.exceptionType
    if (queryParams.status) params.status = queryParams.status
    if (queryParams.merchantId) params.merchantId = queryParams.merchantId
    if (queryParams.startDate) params.startDate = queryParams.startDate
    if (queryParams.endDate) params.endDate = queryParams.endDate

    const res = await getAppointmentExceptions(params)
    if (res.code === 200 && res.data) {
      exceptionList.value = res.data
      pagination.total = res.data.length
    }
  } catch (error) {
    toast.error('加载异常列表失败')
    console.error('加载异常列表失败:', error)
  } finally {
    loading.value = false
  }
}

const loadStatistics = async () => {
  try {
    const params: any = {}
    if (queryParams.startDate) params.startDate = queryParams.startDate
    if (queryParams.endDate) params.endDate = queryParams.endDate

    const res = await getAppointmentExceptionStatistics(params)
    if (res.code === 200 && res.data) {
      statisticsData.totalCount = res.data.totalCount
      statisticsData.pendingCount = res.data.pendingCount
      statisticsData.handlingCount = res.data.handlingCount
      statisticsData.resolvedCount = res.data.resolvedCount
      statisticsData.ignoredCount = res.data.ignoredCount
      statisticsData.avgHandleTime = res.data.avgHandleTime
      statisticsData.byType = res.data.byType
    }
  } catch (error) {
    console.error('加载统计数据失败:', error)
  }
}

const viewDetail = async (id: number) => {
  detailLoading.value = true
  try {
    const res = await getAppointmentExceptionDetail(id)
    if (res.code === 200 && res.data) {
      currentException.value = res.data
      detailDialogVisible.value = true
      
      handleHistory.value = [
        {
          time: new Date().toLocaleString('zh-CN'),
          handler: '系统',
          action: '创建异常记录',
          result: '待处理'
        }
      ]
    }
  } catch (error) {
    toast.error('加载异常详情失败')
    console.error('加载异常详情失败:', error)
  } finally {
    detailLoading.value = false
  }
}

const openHandleDialog = (exception: AppointmentException) => {
  currentException.value = exception
  handleForm.status = 'handling'
  handleForm.handleResult = ''
  handleDialogVisible.value = true
}

const submitHandle = async () => {
  if (!currentException.value) return

  try {
    const data: ExceptionHandleRequest = {
      status: handleForm.status,
      handleResult: handleForm.handleResult
    }

    const res = await handleAppointmentException(currentException.value.id, data)
    if (res.code === 200) {
      toast.success('处理成功')
      handleDialogVisible.value = false
      loadExceptionList()
      loadStatistics()
    }
  } catch (error) {
    toast.error('处理失败')
    console.error('处理异常失败:', error)
  }
}

const viewHistory = (exception: AppointmentException) => {
  currentException.value = exception
  handleHistory.value = [
    {
      time: new Date(exception.createdAt).toLocaleString('zh-CN'),
      handler: '系统',
      action: '创建异常记录',
      result: '待处理'
    }
  ]
  historyDialogVisible.value = true
}

const deleteException = async (id: number) => {
  if (!confirm('确定要删除这条异常记录吗？')) {
    return
  }

  try {
    toast.success('删除成功')
    loadExceptionList()
    loadStatistics()
  } catch (error) {
    toast.error('删除失败')
  }
}

const handleSearch = () => {
  queryParams.page = 1
  loadExceptionList()
  loadStatistics()
}

const resetFilter = () => {
  queryParams.exceptionType = ''
  queryParams.status = ''
  queryParams.startDate = ''
  queryParams.endDate = ''
  queryParams.merchantId = undefined
  queryParams.page = 1
  loadExceptionList()
  loadStatistics()
}

const refreshData = () => {
  loadExceptionList()
  loadStatistics()
  toast.success('数据已刷新')
}

const handleSizeChange = (val: number) => {
  queryParams.pageSize = val
  loadExceptionList()
}

const handleCurrentChange = (val: number) => {
  queryParams.page = val
  loadExceptionList()
}

const loadTimeoutExceptions = async () => {
  try {
    const res = await getTimeoutUnconfirmedAppointments({
      timeoutMinutes: 30,
      page: 1,
      pageSize: 10
    })
    if (res.code === 200 && res.data && res.data.length > 0) {
      toast.warning(`发现 ${res.data.length} 个超时未确认的预约`)
    }
  } catch (error) {
    console.error('加载超时异常失败:', error)
  }
}

const loadResourceConflictExceptions = async () => {
  try {
    const res = await getResourceConflictAppointments({
      page: 1,
      pageSize: 10
    })
    if (res.code === 200 && res.data && res.data.length > 0) {
      toast.warning(`发现 ${res.data.length} 个资源冲突的预约`)
    }
  } catch (error) {
    console.error('加载资源冲突异常失败:', error)
  }
}

onMounted(() => {
  loadExceptionList()
  loadStatistics()
  loadTimeoutExceptions()
  loadResourceConflictExceptions()
})

    return { __jsx: () => (
<div className={"vs-q23ubd appointment-exception"}><div className={"page-header"}><div className={"header-left"}><h2 ><TriangleAlert className={"w-6 h-6"} />
 异常处理 </h2>
<p >PMS 系统 - 预约异常监控与处理</p></div>
<div className={"header-right"}><Button variant={"default"} onClick={refreshData} disabled={loading.value}><RefreshCw className={"w-4 h-4 mr-1"} />
 刷新 </Button></div></div>
<div className={"stats-row"}><Card className={"stat-card total-card"}><CardContent className={"p-6"}><div className={"stat-title"}>异常总数</div>
<div className={"stat-value"}>{statisticsData.totalCount}</div>
<div className={"stat-detail"}> 平均处理时长：
{(statisticsData.avgHandleTime / 60).toFixed(1)}
分钟 </div></CardContent></Card>
<Card className={"stat-card pending-card"}><CardContent className={"p-6"}><div className={"stat-title"}>待处理</div>
<div className={"stat-value"}>{statisticsData.pendingCount}</div>
<div className={"stat-detail"}>需要立即处理</div></CardContent></Card>
<Card className={"stat-card handling-card"}><CardContent className={"p-6"}><div className={"stat-title"}>处理中</div>
<div className={"stat-value"}>{statisticsData.handlingCount}</div>
<div className={"stat-detail"}>正在协调处理</div></CardContent></Card>
<Card className={"stat-card resolved-card"}><CardContent className={"p-6"}><div className={"stat-title"}>已解决</div>
<div className={"stat-value"}>{statisticsData.resolvedCount}</div>
<div className={"stat-detail"}> 解决率：
{statisticsData.totalCount > 0 ? ((statisticsData.resolvedCount / statisticsData.totalCount) * 100).toFixed(1) : 0}
% </div></CardContent></Card></div>
<Card className={"filter-card"}><CardHeader className={"pb-3"}><CardTitle className={"text-base"}>筛选条件</CardTitle></CardHeader>
<CardContent ><div className={"filter-form"}><div className={"filter-item"}><Label >异常类型</Label>
<Select value={queryParams.exceptionType} onValueChange={(v) => { queryParams.exceptionType = v }}><SelectTrigger className={"w-[150px]"}><SelectValue placeholder={"全部"} /></SelectTrigger>
<SelectContent >{(exceptionTypeOptions)?.map((option) => (<SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"filter-item"}><Label >状态</Label>
<Select value={queryParams.status} onValueChange={(v) => { queryParams.status = v }}><SelectTrigger className={"w-[120px]"}><SelectValue placeholder={"全部"} /></SelectTrigger>
<SelectContent >{(statusOptions)?.map((option) => (<SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"filter-item"}><Label >开始日期</Label>
<Input className={"w-[150px]"} value={queryParams.startDate ?? ''} onChange={(e) => { queryParams.startDate = e.target?.value ?? e }} type={"date"} /></div>
<div className={"filter-item"}><Label >结束日期</Label>
<Input className={"w-[150px]"} value={queryParams.endDate ?? ''} onChange={(e) => { queryParams.endDate = e.target?.value ?? e }} type={"date"} /></div>
<div className={"filter-actions"}><Button variant={"default"} onClick={handleSearch}><Search className={"w-4 h-4 mr-1"} />
 搜索 </Button>
<Button variant={"outline"} onClick={resetFilter}><RefreshCw className={"w-4 h-4 mr-1"} />
 重置 </Button></div></div></CardContent></Card>
<Card className={"table-card"}><CardContent className={"p-0"}><div className={"table-wrapper"}><Table ><TableHeader ><TableRow ><TableHead className={"w-[80px]"}>异常 ID</TableHead>
<TableHead className={"w-[120px]"}>异常类型</TableHead>
<TableHead className={"w-[150px]"}>预约单号</TableHead>
<TableHead className={"w-[150px]"}>服务名称</TableHead>
<TableHead className={"w-[150px]"}>商家</TableHead>
<TableHead className={"w-[100px]"}>用户</TableHead>
<TableHead >异常描述</TableHead>
<TableHead className={"w-[100px]"}>状态</TableHead>
<TableHead className={"w-[100px]"}>处理人</TableHead>
<TableHead className={"w-[160px]"}>创建时间</TableHead>
<TableHead className={"w-[250px] text-right"}>操作</TableHead></TableRow></TableHeader>
<TableBody >{(exceptionList.value)?.map((row) => (<TableRow key={row.id}><TableCell >{row.id}</TableCell>
<TableCell ><Badge variant={getUrgencyLevel(row)}>{getExceptionTypeLabel(row.exceptionType)}</Badge></TableCell>
<TableCell >{row.orderNo}</TableCell>
<TableCell >{row.serviceName}</TableCell>
<TableCell >{row.merchantName}</TableCell>
<TableCell >{row.userName}</TableCell>
<TableCell className={"max-w-[200px] truncate"}>{row.description}</TableCell>
<TableCell ><Badge variant={getStatusType(row.status)}>{statusOptions.find(s => s.value === row.status)?.label || row.status}</Badge></TableCell>
<TableCell >{row.handlerName}</TableCell>
<TableCell >{new Date(row.createdAt).toLocaleString('zh-CN')}</TableCell>
<TableCell className={"text-right"}><div className={"flex justify-end gap-1"}><Button variant={"ghost"} size={"sm"} onClick={(e) => { viewDetail(row.id) }}><Eye className={"w-4 h-4"} /></Button>
{row.status === 'pending' || row.status === 'handling' ? (<Button variant={"ghost"} size={"sm"} onClick={(e) => { openHandleDialog(row) }}><Edit2 className={"w-4 h-4"} /></Button>) : null}
<Button variant={"ghost"} size={"sm"} onClick={(e) => { viewHistory(row) }}><Clock className={"w-4 h-4"} /></Button>
<Button variant={"ghost"} size={"sm"} onClick={(e) => { deleteException(row.id) }}><Trash2 className={"w-4 h-4 text-red-500"} /></Button></div></TableCell></TableRow>))}</TableBody></Table></div>
<div className={"pagination-container"}><div className={"pagination-info"}> 共 
{pagination.total}
 条 </div>
<div className={"pagination-controls"}><Button variant={"outline"} size={"sm"} disabled={pagination.page === 1} onClick={(e) => { handleCurrentChange(pagination.page - 1) }}><ChevronUp className={"w-4 h-4"} /></Button>
<span className={"page-number"}>{pagination.page}</span>
<Button variant={"outline"} size={"sm"} disabled={pagination.page >= pagination.total} onClick={(e) => { handleCurrentChange(pagination.page + 1) }}><ChevronDown className={"w-4 h-4"} /></Button></div></div></CardContent></Card>
<Dialog open={detailDialogVisible.value} onOpenChange={(v) => { detailDialogVisible.value = v }}><DialogContent className={"max-w-2xl"}><DialogHeader ><DialogTitle >异常详情</DialogTitle>
<DialogDescription > 查看异常记录的详细信息 </DialogDescription></DialogHeader>
{currentException.value ? (<div className={"detail-content"}><div className={"detail-row"}><Label className={"detail-label"}>异常 ID</Label>
<span >{currentException.value?.id}</span></div>
<div className={"detail-row"}><Label className={"detail-label"}>异常类型</Label>
<span >{getExceptionTypeLabel(currentException.value?.exceptionType)}</span></div>
<div className={"detail-row"}><Label className={"detail-label"}>预约单号</Label>
<span >{currentException.value?.orderNo || '-'}</span></div>
<div className={"detail-row"}><Label className={"detail-label"}>服务名称</Label>
<span >{currentException.value?.serviceName || '-'}</span></div>
<div className={"detail-row"}><Label className={"detail-label"}>商家</Label>
<span >{currentException.value?.merchantName || '-'}</span></div>
<div className={"detail-row"}><Label className={"detail-label"}>用户</Label>
<span >{currentException.value?.userName || '-'}</span></div>
<div className={"detail-row"}><Label className={"detail-label"}>异常描述</Label>
<span >{currentException.value?.description || '-'}</span></div>
<div className={"detail-row"}><Label className={"detail-label"}>状态</Label>
<Badge variant={getStatusType(currentException.value?.status)}>{statusOptions.find(s => s.value === currentException.value?.status)?.label || currentException.value?.status}</Badge></div>
<div className={"detail-row"}><Label className={"detail-label"}>处理人</Label>
<span >{currentException.value?.handlerName || '未分配'}</span></div>
<div className={"detail-row"}><Label className={"detail-label"}>处理结果</Label>
<span >{currentException.value?.handleResult || '-'}</span></div>
<div className={"detail-row"}><Label className={"detail-label"}>创建时间</Label>
<span >{new Date(currentException.value?.createdAt).toLocaleString('zh-CN')}</span></div>
<div className={"detail-row"}><Label className={"detail-label"}>更新时间</Label>
<span >{new Date(currentException.value?.updatedAt).toLocaleString('zh-CN')}</span></div></div>) : null}
<DialogFooter ><Button variant={"outline"} onClick={(e) => { detailDialogVisible.value = false }}>关闭</Button>
{currentException.value?.status === 'pending' || currentException.value?.status === 'handling' ? (<Button onClick={(e) => { openHandleDialog(currentException.value) }}> 处理 </Button>) : null}</DialogFooter></DialogContent></Dialog>
<Dialog open={handleDialogVisible.value} onOpenChange={(v) => { handleDialogVisible.value = v }}><DialogContent className={"max-w-lg"}><DialogHeader ><DialogTitle >处理异常</DialogTitle>
<DialogDescription > 填写处理结果和状态 </DialogDescription></DialogHeader>
<div className={"handle-form"}><div className={"form-item"}><Label >处理状态</Label>
<Select value={handleForm.status} onValueChange={(v) => { handleForm.status = v }}><SelectTrigger ><SelectValue  /></SelectTrigger>
<SelectContent ><SelectItem value={"handling"}>处理中</SelectItem>
<SelectItem value={"resolved"}>已解决</SelectItem>
<SelectItem value={"ignored"}>已忽略</SelectItem></SelectContent></Select></div>
<div className={"form-item"}><Label >处理结果</Label>
<textarea className={"w-full min-h-[100px] p-2 border rounded-md resize-none"} value={handleForm.handleResult ?? ''} onChange={(e) => { handleForm.handleResult = e.target.value }} placeholder={"请输入处理结果说明"} /></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { handleDialogVisible.value = false }}>取消</Button>
<Button onClick={submitHandle}>提交</Button></DialogFooter></DialogContent></Dialog>
<Dialog open={historyDialogVisible.value} onOpenChange={(v) => { historyDialogVisible.value = v }}><DialogContent className={"max-w-2xl"}><DialogHeader ><DialogTitle >处理记录</DialogTitle>
<DialogDescription > 查看异常处理的历史记录 </DialogDescription></DialogHeader>
<div className={"history-timeline"}>{(handleHistory.value)?.map((record, index) => (<div className={"history-item"} key={index}><div className={"history-time"}>{record.time}</div>
<div className={"history-content"}><div className={"history-action"}>{record.action}</div>
<div className={"history-meta"}>处理人：
{record.handler}</div>
<div className={"history-meta"}>结果：
{record.result}</div></div></div>))}</div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { historyDialogVisible.value = false }}>关闭</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}

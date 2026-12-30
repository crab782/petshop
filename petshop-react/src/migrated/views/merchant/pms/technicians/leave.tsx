// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/pms/technicians/leave.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, reactive, onMounted } from '@/migration/compat'
import { toast } from 'sonner'
import { Search, RefreshCw, Plus, Eye, Trash2, Check, X } from '@/migration/compat/icons'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import {
  getLeaves,
  createLeave,
  approveLeave,
  getTechnicianList
} from '@/api/pms/technician'

export const Leave = LeavePage
export default function LeavePage() {
  const __vm = useCompatSetup(() => {
interface Technician {
  id: number
  name: string
}

interface Leave {
  id: number
  technicianId: number
  technicianName: string
  leaveType: string
  startDate: string
  endDate: string
  days: number
  reason: string
  remark: string
  approveStatus: string
  approveRemark: string
}

const loading = ref(false)
const tableData = ref<Leave[]>([])
const technicianList = ref<Technician[]>([])
const leaveDialogVisible = ref(false)
const detailDialogVisible = ref(false)
const isEdit = ref(false)
const submitting = ref(false)
const currentLeave = ref<Leave | null>(null)

const stats = reactive({
  total: 0,
  pending: 0,
  approved: 0,
  rejected: 0
})

const filterForm = reactive({
  technicianId: null as number | null,
  approveStatus: '',
  leaveType: '',
  dateRange: [] as string[]
})

const leaveForm = reactive({
  technicianId: null as number | null,
  leaveType: 'personal',
  startDate: '',
  endDate: '',
  days: 1,
  reason: '',
  remark: ''
})

const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

const fetchData = async () => {
  loading.value = true
  try {
    const params: any = {
      page: pagination.page,
      pageSize: pagination.pageSize
    }
    if (filterForm.technicianId) {
      params.technicianId = filterForm.technicianId
    }
    const res = await getLeaves(params)
    tableData.value = res.data || []
    pagination.total = res.data?.length || 0
    
    calculateStats()
  } catch (error) {
    toast.error('获取请假列表失败')
  } finally {
    loading.value = false
  }
}

const calculateStats = () => {
  stats.total = tableData.value.length
  stats.pending = tableData.value.filter(l => l.approveStatus === 'pending').length
  stats.approved = tableData.value.filter(l => l.approveStatus === 'approved').length
  stats.rejected = tableData.value.filter(l => l.approveStatus === 'rejected').length
}

const fetchTechnicians = async () => {
  try {
    const res = await getTechnicianList({})
    technicianList.value = res.data || []
  } catch (error) {
    toast.error('获取技师列表失败')
  }
}

const handleSearch = () => {
  pagination.page = 1
  fetchData()
}

const handleReset = () => {
  filterForm.technicianId = null
  filterForm.approveStatus = ''
  filterForm.leaveType = ''
  filterForm.dateRange = []
  pagination.page = 1
  fetchData()
}

const handleAddLeave = () => {
  isEdit.value = false
  Object.assign(leaveForm, {
    technicianId: null,
    leaveType: 'personal',
    startDate: '',
    endDate: '',
    days: 1,
    reason: '',
    remark: ''
  })
  leaveDialogVisible.value = true
}

const handleViewDetail = (row: Leave) => {
  currentLeave.value = row
  detailDialogVisible.value = true
}

const handleLeaveSubmit = async () => {
  try {
    submitting.value = true
    const data = {
      ...leaveForm,
      startDate: leaveForm.startDate,
      endDate: leaveForm.endDate,
      days: leaveForm.days
    }

    await createLeave(data)
    toast.success('保存成功')
    leaveDialogVisible.value = false
    fetchData()
  } catch (error: any) {
    toast.error(error.message || '保存失败')
  } finally {
    submitting.value = false
  }
}

const handleApprove = async (row: Leave, status: string) => {
  const action = status === 'approved' ? '通过' : '拒绝'
  
  try {
    if (confirm(`确定要${action}该请假申请吗？`)) {
      await approveLeave(row.id, { approveStatus: status })
      toast.success(`${action}成功`)
      fetchData()
    }
  } catch (error: any) {
    if (error !== 'cancel') {
      toast.error(`${action}失败`)
    }
  }
}

const handleDelete = async (row: Leave) => {
  try {
    if (confirm('确定要删除该请假记录吗？')) {
      fetchData()
      toast.success('删除成功')
    }
  } catch (error: any) {
    if (error !== 'cancel') {
      toast.error('删除失败')
    }
  }
}

const getLeaveTypeLabel = (type: string): string => {
  const map: Record<string, string> = {
    personal: '事假',
    sick: '病假',
    annual: '年假',
    compensatory: '调休',
    marriage: '婚假',
    maternity: '产假'
  }
  return map[type] || type
}

const getLeaveTypeVariant = (type: string): 'default' | 'secondary' | 'destructive' | 'outline' => {
  const map: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
    personal: 'default',
    sick: 'destructive',
    annual: 'default',
    compensatory: 'outline',
    marriage: 'secondary',
    maternity: 'secondary'
  }
  return map[type] || 'default'
}

const getStatusLabel = (status: string): string => {
  const map: Record<string, string> = {
    pending: '待审批',
    approved: '已通过',
    rejected: '已拒绝'
  }
  return map[status] || status
}

const getStatusVariant = (status: string): 'default' | 'secondary' | 'destructive' | 'outline' => {
  const map: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
    pending: 'outline',
    approved: 'default',
    rejected: 'destructive'
  }
  return map[status] || 'secondary'
}

const totalPages = () => Math.ceil(pagination.total / pagination.pageSize)

onMounted(() => {
  fetchTechnicians()
  fetchData()
})

    return { __jsx: () => (
<div className={"vs-fakyqf p-6 space-y-6"}><div className={"grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4"}><Card ><CardContent className={"p-4"}><div className={"text-center"}><div className={"text-3xl font-bold"}>{stats.total}</div>
<div className={"text-sm text-gray-500 mt-1"}>总申请数</div></div></CardContent></Card>
<Card ><CardContent className={"p-4"}><div className={"text-center"}><div className={"text-3xl font-bold text-yellow-600"}>{stats.pending}</div>
<div className={"text-sm text-gray-500 mt-1"}>待审批</div></div></CardContent></Card>
<Card ><CardContent className={"p-4"}><div className={"text-center"}><div className={"text-3xl font-bold text-green-600"}>{stats.approved}</div>
<div className={"text-sm text-gray-500 mt-1"}>已通过</div></div></CardContent></Card>
<Card ><CardContent className={"p-4"}><div className={"text-center"}><div className={"text-3xl font-bold text-red-600"}>{stats.rejected}</div>
<div className={"text-sm text-gray-500 mt-1"}>已拒绝</div></div></CardContent></Card></div>
<Card ><CardHeader ><CardTitle >请假管理</CardTitle></CardHeader>
<CardContent ><div className={"flex flex-wrap gap-3 mb-6"}><Select value={filterForm.technicianId} onValueChange={(v) => { filterForm.technicianId = v }}><SelectTrigger className={"w-[150px]"}><SelectValue placeholder={"选择技师"} /></SelectTrigger>
<SelectContent >{(technicianList.value)?.map((tech) => (<SelectItem key={tech.id} value={tech.id}>{tech.name}</SelectItem>))}</SelectContent></Select>
<Select value={filterForm.approveStatus} onValueChange={(v) => { filterForm.approveStatus = v }}><SelectTrigger className={"w-[120px]"}><SelectValue placeholder={"选择状态"} /></SelectTrigger>
<SelectContent ><SelectItem value={"pending"}>待审批</SelectItem>
<SelectItem value={"approved"}>已通过</SelectItem>
<SelectItem value={"rejected"}>已拒绝</SelectItem></SelectContent></Select>
<Select value={filterForm.leaveType} onValueChange={(v) => { filterForm.leaveType = v }}><SelectTrigger className={"w-[120px]"}><SelectValue placeholder={"选择类型"} /></SelectTrigger>
<SelectContent ><SelectItem value={"personal"}>事假</SelectItem>
<SelectItem value={"sick"}>病假</SelectItem>
<SelectItem value={"annual"}>年假</SelectItem>
<SelectItem value={"compensatory"}>调休</SelectItem>
<SelectItem value={"marriage"}>婚假</SelectItem>
<SelectItem value={"maternity"}>产假</SelectItem></SelectContent></Select>
<div className={"flex items-center gap-2"}><Input className={"w-[120px]"} value={filterForm.dateRange[0] ?? ''} onChange={(e) => { filterForm.dateRange[0] = e.target?.value ?? e }} type={"date"} placeholder={"开始日期"} />
<span className={"text-gray-500"}>至</span>
<Input className={"w-[120px]"} value={filterForm.dateRange[1] ?? ''} onChange={(e) => { filterForm.dateRange[1] = e.target?.value ?? e }} type={"date"} placeholder={"结束日期"} /></div>
<Button onClick={handleSearch}><Search className={"w-4 h-4 mr-2"} />
 搜索 </Button>
<Button variant={"outline"} onClick={handleReset}><RefreshCw className={"w-4 h-4 mr-2"} />
 重置 </Button>
<Button variant={"default"} onClick={handleAddLeave}><Plus className={"w-4 h-4 mr-2"} />
 添加请假 </Button></div></CardContent></Card>
<Card ><CardContent className={"p-6"}><div className={"border rounded-lg overflow-hidden"}><Table ><TableHeader ><TableRow ><TableHead className={"w-20"}>ID</TableHead>
<TableHead className={"w-28"}>技师</TableHead>
<TableHead className={"w-24"}>请假类型</TableHead>
<TableHead className={"w-28"}>开始时间</TableHead>
<TableHead className={"w-28"}>结束时间</TableHead>
<TableHead className={"w-20"}>天数</TableHead>
<TableHead className={"w-48"}>请假事由</TableHead>
<TableHead className={"w-24"}>状态</TableHead>
<TableHead className={"w-56"}>操作</TableHead></TableRow></TableHeader>
<TableBody >{(tableData.value)?.map((row) => (<TableRow key={row.id}><TableCell >{row.id}</TableCell>
<TableCell >{row.technicianName}</TableCell>
<TableCell ><Badge variant={getLeaveTypeVariant(row.leaveType)}>{getLeaveTypeLabel(row.leaveType)}</Badge></TableCell>
<TableCell >{row.startDate}</TableCell>
<TableCell >{row.endDate}</TableCell>
<TableCell >{row.days}</TableCell>
<TableCell className={"max-w-48 truncate"}>{row.reason}</TableCell>
<TableCell ><Badge variant={getStatusVariant(row.approveStatus)}>{getStatusLabel(row.approveStatus)}</Badge></TableCell>
<TableCell ><div className={"flex items-center gap-2"}>{row.approveStatus === 'pending' ? (<Button className={"text-green-600 hover:text-green-700"} variant={"ghost"} size={"sm"} onClick={(e) => { handleApprove(row, 'approved') }}><Check className={"w-4 h-4 mr-1"} />
 通过 </Button>) : null}
{row.approveStatus === 'pending' ? (<Button className={"text-red-600 hover:text-red-700"} variant={"ghost"} size={"sm"} onClick={(e) => { handleApprove(row, 'rejected') }}><X className={"w-4 h-4 mr-1"} />
 拒绝 </Button>) : null}
<Button variant={"ghost"} size={"sm"} onClick={(e) => { handleViewDetail(row) }}><Eye className={"w-4 h-4 mr-1"} />
 详情 </Button>
<Button className={"text-red-600 hover:text-red-700"} variant={"ghost"} size={"sm"} onClick={(e) => { handleDelete(row) }}><Trash2 className={"w-4 h-4 mr-1"} />
 删除 </Button></div></TableCell></TableRow>))}
{tableData.value?.length === 0 ? (<TableRow ><TableCell className={"text-center py-8 text-gray-500"} colSpan={"9"}>暂无数据</TableCell></TableRow>) : null}</TableBody></Table></div>
<div className={"flex items-center justify-between mt-4"}><div className={"text-sm text-gray-500"}>共 
{pagination.total}
 条记录</div>
<div className={"flex items-center gap-2"}><Select value={pagination.pageSize} onValueChange={(v) => { pagination.pageSize = v }} onValueChange={(v) => { fetchData }}><SelectTrigger className={"w-[100px]"}><SelectValue  /></SelectTrigger>
<SelectContent ><SelectItem value={10}>10条/页</SelectItem>
<SelectItem value={20}>20条/页</SelectItem>
<SelectItem value={50}>50条/页</SelectItem>
<SelectItem value={100}>100条/页</SelectItem></SelectContent></Select>
<Button variant={"outline"} size={"sm"} disabled={pagination.page <= 1} onClick={(e) => { pagination.page--; fetchData() }}> 上一页 </Button>
<span className={"text-sm"}>第 
{pagination.page}
 页</span>
<Button variant={"outline"} size={"sm"} disabled={pagination.page >= totalPages()} onClick={(e) => { pagination.page++; fetchData() }}> 下一页 </Button></div></div></CardContent></Card>
<Dialog open={leaveDialogVisible.value} onOpenChange={(v) => { leaveDialogVisible.value = v }}><DialogContent className={"max-w-[600px]"}><DialogHeader ><DialogTitle >{isEdit.value ? '编辑请假' : '添加请假'}</DialogTitle></DialogHeader>
<div className={"space-y-4 py-4"}><div className={"space-y-2"}><Label >技师</Label>
<Select value={leaveForm.technicianId} onValueChange={(v) => { leaveForm.technicianId = v }} disabled={isEdit.value}><SelectTrigger ><SelectValue placeholder={"选择技师"} /></SelectTrigger>
<SelectContent >{(technicianList.value)?.map((tech) => (<SelectItem key={tech.id} value={tech.id}>{tech.name}</SelectItem>))}</SelectContent></Select></div>
<div className={"space-y-2"}><Label >请假类型</Label>
<Select value={leaveForm.leaveType} onValueChange={(v) => { leaveForm.leaveType = v }}><SelectTrigger ><SelectValue  /></SelectTrigger>
<SelectContent ><SelectItem value={"personal"}>事假</SelectItem>
<SelectItem value={"sick"}>病假</SelectItem>
<SelectItem value={"annual"}>年假</SelectItem>
<SelectItem value={"compensatory"}>调休</SelectItem>
<SelectItem value={"marriage"}>婚假</SelectItem>
<SelectItem value={"maternity"}>产假</SelectItem></SelectContent></Select></div>
<div className={"grid grid-cols-2 gap-4"}><div className={"space-y-2"}><Label >开始日期</Label>
<Input value={leaveForm.startDate ?? ''} onChange={(e) => { leaveForm.startDate = e.target?.value ?? e }} type={"date"} /></div>
<div className={"space-y-2"}><Label >结束日期</Label>
<Input value={leaveForm.endDate ?? ''} onChange={(e) => { leaveForm.endDate = e.target?.value ?? e }} type={"date"} /></div></div>
<div className={"space-y-2"}><Label >请假天数</Label>
<Input value={leaveForm.days ?? ''} onChange={(e) => { leaveForm.days = e.target?.value ?? e }} type={"number"} min={"1"} max={"30"} /></div>
<div className={"space-y-2"}><Label >请假事由</Label>
<textarea className={"w-full px-3 py-2 border rounded-md resize-none focus:outline-none focus:ring-2 focus:ring-gray-400"} value={leaveForm.reason ?? ''} onChange={(e) => { leaveForm.reason = e.target.value }} rows={"3"} placeholder={"请输入请假事由"} /></div>
<div className={"space-y-2"}><Label >备注</Label>
<textarea className={"w-full px-3 py-2 border rounded-md resize-none focus:outline-none focus:ring-2 focus:ring-gray-400"} value={leaveForm.remark ?? ''} onChange={(e) => { leaveForm.remark = e.target.value }} rows={"2"} placeholder={"请输入备注"} /></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { leaveDialogVisible.value = false }}>取消</Button>
<Button disabled={submitting.value} onClick={handleLeaveSubmit}>{submitting.value ? '提交中...' : '确定'}</Button></DialogFooter></DialogContent></Dialog>
<Dialog open={detailDialogVisible.value} onOpenChange={(v) => { detailDialogVisible.value = v }}><DialogContent className={"max-w-[600px]"}><DialogHeader ><DialogTitle >请假详情</DialogTitle></DialogHeader>
{currentLeave.value ? (<div className={"space-y-4 py-4"}><div className={"grid grid-cols-2 gap-4"}><div ><div className={"text-sm text-gray-500"}>技师</div>
<div className={"font-medium"}>{currentLeave.value?.technicianName}</div></div>
<div ><div className={"text-sm text-gray-500"}>请假类型</div>
<div className={"font-medium"}>{getLeaveTypeLabel(currentLeave.value?.leaveType)}</div></div>
<div ><div className={"text-sm text-gray-500"}>开始日期</div>
<div className={"font-medium"}>{currentLeave.value?.startDate}</div></div>
<div ><div className={"text-sm text-gray-500"}>结束日期</div>
<div className={"font-medium"}>{currentLeave.value?.endDate}</div></div>
<div ><div className={"text-sm text-gray-500"}>天数</div>
<div className={"font-medium"}>{currentLeave.value?.days}
天</div></div>
<div ><div className={"text-sm text-gray-500"}>状态</div>
<Badge variant={getStatusVariant(currentLeave.value?.approveStatus)}>{getStatusLabel(currentLeave.value?.approveStatus)}</Badge></div></div>
<div ><div className={"text-sm text-gray-500"}>请假事由</div>
<div className={"font-medium"}>{currentLeave.value?.reason}</div></div>
<div ><div className={"text-sm text-gray-500"}>备注</div>
<div className={"font-medium"}>{currentLeave.value?.remark || '-'}</div></div></div>) : null}</DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}

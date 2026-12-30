// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/pms/technicians/leave/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, computed, onMounted, reactive } from '@/migration/compat'
import { toast } from 'sonner'
import { useRouter } from '@/migration/compat/router'
import {
  Search,
  RefreshCw,
  Plus,
  CalendarDays,
  ChevronLeft,
  ChevronRight
} from '@/migration/compat/icons'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { getTechnicianLeaveRecords, createTechnicianLeave, getTechnicianList, type TechnicianLeave } from '@/api/pms/technician'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const router = useRouter()
const loading = ref(false)
const leaveList = ref<TechnicianLeave[]>([])
const technicianList = ref<any[]>([])
const dialogVisible = ref(false)
const submitting = ref(false)

const searchKeyword = ref('')
const searchStatus = ref('all')

const pagination = reactive({ page: 1, pageSize: 10, total: 0 })

const statusOptions = [
  { value: 'all', label: '全部' },
  { value: 'pending', label: '待审批' },
  { value: 'approved', label: '已批准' },
  { value: 'rejected', label: '已拒绝' },
  { value: 'cancelled', label: '已取消' }
]

const leaveForm = reactive({
  technicianId: null as number | null,
  leaveType: 'personal',
  startDate: '',
  endDate: '',
  reason: ''
})

const filteredLeaves = computed(() => {
  let result = leaveList.value
  if (searchStatus.value !== 'all') {
    result = result.filter(item => item.status === searchStatus.value)
  }
  if (searchKeyword.value) {
    const keyword = searchKeyword.value.toLowerCase()
    result = result.filter(item =>
      item.technicianName?.toLowerCase().includes(keyword) ||
      item.reason?.toLowerCase().includes(keyword)
    )
  }
  return result
})

const paginatedLeaves = computed(() => {
  const start = (pagination.page - 1) * pagination.pageSize
  return filteredLeaves.value.slice(start, start + pagination.pageSize)
})

const totalCount = computed(() => filteredLeaves.value.length)

const getStatusVariant = (status: string) => {
  const map: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
    pending: 'outline',
    approved: 'default',
    rejected: 'destructive',
    cancelled: 'secondary'
  }
  return map[status] || 'secondary'
}

const getStatusText = (status: string) => {
  const map: Record<string, string> = {
    pending: '待审批',
    approved: '已批准',
    rejected: '已拒绝',
    cancelled: '已取消'
  }
  return map[status] || status
}

const getLeaveTypeText = (type: string) => {
  const map: Record<string, string> = {
    personal: '事假',
    sick: '病假',
    annual: '年假',
    other: '其他'
  }
  return map[type] || type
}

const fetchData = async () => {
  loading.value = true
  try {
    const res = await getTechnicianLeaveRecords()
    leaveList.value = res || []
    pagination.total = leaveList.value.length
  } catch (error) {
    toast.error('获取请假记录失败')
  } finally {
    loading.value = false
  }
}

const fetchTechnicians = async () => {
  try {
    const res = await getTechnicianList({})
    technicianList.value = res || []
  } catch (error) {
    toast.error('获取技师列表失败')
  }
}

const resetFilters = () => {
  searchKeyword.value = ''
  searchStatus.value = 'all'
  pagination.page = 1
}

const handleAddLeave = () => {
  Object.assign(leaveForm, {
    technicianId: null,
    leaveType: 'personal',
    startDate: '',
    endDate: '',
    reason: ''
  })
  dialogVisible.value = true
}

const handleSubmit = async () => {
  if (!leaveForm.technicianId || !leaveForm.startDate || !leaveForm.endDate) {
    toast.warning('请填写完整信息')
    return
  }
  submitting.value = true
  try {
    await createTechnicianLeave(leaveForm)
    toast.success('创建成功')
    dialogVisible.value = false
    fetchData()
  } catch (error) {
    toast.error('创建失败')
  } finally {
    submitting.value = false
  }
}

onMounted(() => {
  fetchTechnicians()
  fetchData()
})

    return { __jsx: () => (
<div className={"vs-jj0opm p-6 space-y-6"}><Card ><CardHeader className={"flex flex-row items-center justify-between"}><CardTitle >技师请假记录</CardTitle>
<Button onClick={handleAddLeave}><Plus className={"w-4 h-4 mr-2"} />
 添加请假 </Button></CardHeader>
<CardContent ><div className={"grid grid-cols-1 md:grid-cols-4 gap-4 mb-6"}><div ><div className={"text-sm text-gray-500 mb-1"}>总请假数</div>
<div className={"text-3xl font-bold"}>{totalCount.value}</div></div>
<div ><div className={"text-sm text-gray-500 mb-1"}>待审批</div>
<div className={"text-3xl font-bold text-yellow-600"}>{leaveList.value?.filter(r => r.status === 'pending').length}</div></div>
<div ><div className={"text-sm text-gray-500 mb-1"}>已批准</div>
<div className={"text-3xl font-bold text-green-600"}>{leaveList.value?.filter(r => r.status === 'approved').length}</div></div>
<div ><div className={"text-sm text-gray-500 mb-1"}>已拒绝</div>
<div className={"text-3xl font-bold text-red-600"}>{leaveList.value?.filter(r => r.status === 'rejected').length}</div></div></div>
<div className={"flex flex-wrap gap-3 mb-6"}><Input className={"w-48"} value={searchKeyword.value ?? ''} onChange={(e) => { searchKeyword.value = e.target?.value ?? e }} placeholder={"搜索技师/原因"} />
<Select value={searchStatus.value} onValueChange={(v) => { searchStatus.value = v }}><SelectTrigger className={"w-36"}><SelectValue placeholder={"状态"} /></SelectTrigger>
<SelectContent >{(statusOptions)?.map((option) => (<SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>))}</SelectContent></Select>
<Button variant={"outline"} onClick={resetFilters}><RefreshCw className={"w-4 h-4 mr-2"} />
 重置 </Button></div>
<div className={"border rounded-lg overflow-hidden"}><Table ><TableHeader ><TableRow ><TableHead className={"w-16"}>ID</TableHead>
<TableHead className={"w-24"}>技师</TableHead>
<TableHead className={"w-20"}>请假类型</TableHead>
<TableHead className={"w-28"}>开始日期</TableHead>
<TableHead className={"w-28"}>结束日期</TableHead>
<TableHead className={"w-16"}>天数</TableHead>
<TableHead className={"w-24"}>状态</TableHead>
<TableHead className={"w-32"}>原因</TableHead></TableRow></TableHeader>
<TableBody >{(paginatedLeaves.value)?.map((row) => (<TableRow key={row.id}><TableCell >{row.id}</TableCell>
<TableCell >{row.technicianName}</TableCell>
<TableCell >{getLeaveTypeText(row.leaveType)}</TableCell>
<TableCell >{row.startDate}</TableCell>
<TableCell >{row.endDate}</TableCell>
<TableCell >{row.leaveDays}</TableCell>
<TableCell ><Badge variant={getStatusVariant(row.status)}>{getStatusText(row.status)}</Badge></TableCell>
<TableCell className={"max-w-32 truncate"}>{row.reason}</TableCell></TableRow>))}
{paginatedLeaves.value?.length === 0 ? (<TableRow ><TableCell className={"text-center py-8 text-gray-500"} colSpan={"8"}>暂无数据</TableCell></TableRow>) : null}</TableBody></Table></div>
<div className={"flex items-center justify-between mt-4"}><div className={"text-sm text-gray-500"}>共 
{totalCount.value}
 条记录</div>
<div className={"flex items-center gap-2"}><Button variant={"outline"} size={"sm"} disabled={pagination.page <= 1} onClick={(e) => { pagination.page-- }}><ChevronLeft className={"w-4 h-4"} /></Button>
<span className={"text-sm"}>第 
{pagination.page}
 页</span>
<Button variant={"outline"} size={"sm"} disabled={pagination.page >= Math.ceil(totalCount.value / pagination.pageSize)} onClick={(e) => { pagination.page++ }}><ChevronRight className={"w-4 h-4"} /></Button></div></div></CardContent></Card>
<Dialog open={dialogVisible.value} onOpenChange={(v) => { dialogVisible.value = v }}><DialogContent className={"max-w-lg"}><DialogHeader ><DialogTitle >添加请假记录</DialogTitle></DialogHeader>
<div className={"space-y-4 py-4"}><div className={"space-y-2"}><Label >技师</Label>
<Select value={leaveForm.technicianId} onValueChange={(v) => { leaveForm.technicianId = v }}><SelectTrigger ><SelectValue placeholder={"选择技师"} /></SelectTrigger>
<SelectContent >{(technicianList.value)?.map((tech) => (<SelectItem key={tech.id} value={tech.id}>{tech.name}</SelectItem>))}</SelectContent></Select></div>
<div className={"space-y-2"}><Label >请假类型</Label>
<Select value={leaveForm.leaveType} onValueChange={(v) => { leaveForm.leaveType = v }}><SelectTrigger ><SelectValue  /></SelectTrigger>
<SelectContent ><SelectItem value={"personal"}>事假</SelectItem>
<SelectItem value={"sick"}>病假</SelectItem>
<SelectItem value={"annual"}>年假</SelectItem>
<SelectItem value={"other"}>其他</SelectItem></SelectContent></Select></div>
<div className={"grid grid-cols-2 gap-4"}><div className={"space-y-2"}><Label >开始日期</Label>
<Input value={leaveForm.startDate ?? ''} onChange={(e) => { leaveForm.startDate = e.target?.value ?? e }} type={"date"} /></div>
<div className={"space-y-2"}><Label >结束日期</Label>
<Input value={leaveForm.endDate ?? ''} onChange={(e) => { leaveForm.endDate = e.target?.value ?? e }} type={"date"} /></div></div>
<div className={"space-y-2"}><Label >原因</Label>
<textarea className={"w-full px-3 py-2 border rounded-md resize-none focus:outline-none focus:ring-2 focus:ring-gray-400"} value={leaveForm.reason ?? ''} onChange={(e) => { leaveForm.reason = e.target.value }} rows={"3"} placeholder={"请输入请假原因"} /></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { dialogVisible.value = false }}>取消</Button>
<Button disabled={submitting.value} onClick={handleSubmit}>{submitting.value ? '提交中...' : '确定'}</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}

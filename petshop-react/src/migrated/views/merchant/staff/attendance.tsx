// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/staff/attendance.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, reactive, onMounted } from '@/migration/compat'
import { toast } from 'sonner'
import { Search, RefreshCw, Plus, Download } from '@/migration/compat/icons'
import {
  getAttendanceList,
  getLeaveList,
  getScheduleList,
  getAttendanceStats,
  createLeave,
  approveLeave,
  deleteSchedule,
  exportAttendanceReport
} from '@/api/merchantAttendance'
import { getStaffList } from '@/api/merchantStaff'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { CardContent } from '@/components/ui/card'
import { CardHeader } from '@/components/ui/card'
import { CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Dialog } from '@/components/ui/dialog'
import { DialogContent } from '@/components/ui/dialog'
import { DialogHeader } from '@/components/ui/dialog'
import { DialogTitle } from '@/components/ui/dialog'
import { DialogFooter } from '@/components/ui/dialog'
import { Select } from '@/components/ui/select'
import { SelectContent } from '@/components/ui/select'
import { SelectItem } from '@/components/ui/select'
import { SelectTrigger } from '@/components/ui/select'
import { SelectValue } from '@/components/ui/select'
import { Tabs } from '@/components/ui/tabs'
import { TabsContent } from '@/components/ui/tabs'
import { TabsList } from '@/components/ui/tabs'
import { TabsTrigger } from '@/components/ui/tabs'
import { Progress } from '@/components/ui/progress'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table'

export const Attendance = AttendancePage
export default function AttendancePage() {
  const __vm = useCompatSetup(() => {
const activeTab = ref('attendance')
const staffList = ref<any[]>([])

const attendanceLoading = ref(false)
const attendanceList = ref<any[]>([])
const attendancePagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})
const attendanceForm = reactive({
  staffId: null as number | null,
  dateRange: [] as string[],
  status: ''
})

const leaveLoading = ref(false)
const leaveList = ref<any[]>([])
const leavePagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})
const leaveForm = reactive({
  staffId: null as number | null,
  leaveType: '',
  status: '',
  dateRange: [] as string[]
})
const leaveDialogVisible = ref(false)
const leaveCreateForm = reactive({
  staffId: null as number | null,
  leaveType: '',
  startDate: '',
  endDate: '',
  reason: ''
})

const scheduleLoading = ref(false)
const scheduleList = ref<any[]>([])
const scheduleForm = reactive({
  staffId: null as number | null,
  dateRange: [] as string[]
})

const statsLoading = ref(false)
const attendanceStatsList = ref<any[]>([])
const statsMonth = ref(new Date().toISOString().slice(0, 7))

const fetchStaffList = async () => {
  try {
    const res = await getStaffList({ page: 1, pageSize: 100 })
    staffList.value = res.data.records || []
  } catch (error) {
    toast.error('获取员工列表失败')
  }
}

const fetchAttendance = async () => {
  attendanceLoading.value = true
  try {
    const params: any = {
      page: attendancePagination.page,
      pageSize: attendancePagination.pageSize,
      staffId: attendanceForm.staffId,
      status: attendanceForm.status
    }
    if (attendanceForm.dateRange && attendanceForm.dateRange.length === 2) {
      params.startDate = attendanceForm.dateRange[0]
      params.endDate = attendanceForm.dateRange[1]
    }
    const res = await getAttendanceList(params)
    attendanceList.value = res.data.records || []
    attendancePagination.total = res.data.total || 0
  } catch (error) {
    toast.error('获取考勤记录失败')
  } finally {
    attendanceLoading.value = false
  }
}

const fetchLeave = async () => {
  leaveLoading.value = true
  try {
    const params: any = {
      page: leavePagination.page,
      pageSize: leavePagination.pageSize,
      staffId: leaveForm.staffId,
      leaveType: leaveForm.leaveType,
      status: leaveForm.status
    }
    if (leaveForm.dateRange && leaveForm.dateRange.length === 2) {
      params.startDate = leaveForm.dateRange[0]
      params.endDate = leaveForm.dateRange[1]
    }
    const res = await getLeaveList(params)
    leaveList.value = res.data.records || []
    leavePagination.total = res.data.total || 0
  } catch (error) {
    toast.error('获取请假记录失败')
  } finally {
    leaveLoading.value = false
  }
}

const fetchSchedule = async () => {
  scheduleLoading.value = true
  try {
    const params: any = {}
    if (scheduleForm.staffId) {
      params.staffId = scheduleForm.staffId
    }
    if (scheduleForm.dateRange && scheduleForm.dateRange.length === 2) {
      params.startDate = scheduleForm.dateRange[0]
      params.endDate = scheduleForm.dateRange[1]
    }
    const res = await getScheduleList(params)
    scheduleList.value = res.data || []
  } catch (error) {
    toast.error('获取排班记录失败')
  } finally {
    scheduleLoading.value = false
  }
}

const fetchAttendanceStats = async () => {
  statsLoading.value = true
  try {
    const res = await getAttendanceStats(statsMonth.value)
    attendanceStatsList.value = res.data || []
  } catch (error) {
    toast.error('获取考勤统计失败')
  } finally {
    statsLoading.value = false
  }
}

const handleAttendanceSearch = () => {
  attendancePagination.page = 1
  fetchAttendance()
}

const handleAttendanceReset = () => {
  attendanceForm.staffId = null
  attendanceForm.dateRange = []
  attendanceForm.status = ''
  attendancePagination.page = 1
  fetchAttendance()
}

const handleLeaveSearch = () => {
  leavePagination.page = 1
  fetchLeave()
}

const handleLeaveReset = () => {
  leaveForm.staffId = null
  leaveForm.leaveType = ''
  leaveForm.status = ''
  leaveForm.dateRange = []
  leavePagination.page = 1
  fetchLeave()
}

const handleCreateLeave = () => {
  leaveDialogVisible.value = true
}

const confirmCreateLeave = async () => {
  if (!leaveCreateForm.staffId || !leaveCreateForm.leaveType || !leaveCreateForm.startDate || !leaveCreateForm.endDate) {
    toast.warning('请填写完整信息')
    return
  }

  try {
    await createLeave({
      staffId: leaveCreateForm.staffId,
      leaveType: leaveCreateForm.leaveType as any,
      startDate: leaveCreateForm.startDate,
      endDate: leaveCreateForm.endDate,
      reason: leaveCreateForm.reason
    })
    toast.success('申请成功')
    leaveDialogVisible.value = false
    fetchLeave()
  } catch (error) {
    toast.error('申请失败')
  }
}

const handleViewLeave = (row: any) => {
  alert(`
员工：${row.staffName}
类型：${getLeaveTypeLabel(row.leaveType)}
时间：${row.startDate} 至 ${row.endDate} (${row.days}天)
原因：${row.reason}
状态：${getLeaveStatusLabel(row.status)}
审批人：${row.approvedByName || '-'}
  `.trim())
}

const handleApproveLeave = async (row: any, approved: boolean) => {
  if (!approved) {
    const reason = prompt('请输入拒绝原因')
    if (!reason) return
    await approveLeave(row.id, { approved: false, rejectionReason: reason })
  } else {
    await approveLeave(row.id, { approved: true })
  }
  toast.success('操作成功')
  fetchLeave()
}

const handleCreateSchedule = () => {
  toast.info('排班功能需要跳转到排班编辑页面')
}

const handleEditSchedule = (row: any) => {
  toast.info('编辑排班功能')
}

const handleDeleteSchedule = async (row: any) => {
  if (!confirm('确定要删除该排班记录吗？')) return
  try {
    await deleteSchedule(row.id)
    toast.success('删除成功')
    fetchSchedule()
  } catch (error) {
    toast.error('删除失败')
  }
}

const handleExportAttendance = async () => {
  try {
    const blob = await exportAttendanceReport(statsMonth.value)
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `考勤报表_${statsMonth.value}.xlsx`
    link.click()
    window.URL.revokeObjectURL(url)
    toast.success('导出成功')
  } catch (error) {
    toast.error('导出失败')
  }
}

const getAttendanceStatusType = (status: string) => {
  const map: Record<string, string> = {
    normal: 'success',
    late: 'warning',
    early_leave: 'warning',
    absent: 'destructive',
    half_day: 'secondary'
  }
  return map[status] || 'default'
}

const getAttendanceStatusLabel = (status: string) => {
  const map: Record<string, string> = {
    normal: '正常',
    late: '迟到',
    early_leave: '早退',
    absent: '缺勤',
    half_day: '半天'
  }
  return map[status] || status
}

const getLeaveTypeLabel = (type: string) => {
  const map: Record<string, string> = {
    sick: '病假',
    personal: '事假',
    annual: '年假',
    marriage: '婚假',
    maternity: '产假',
    paternity: '陪产假',
    bereavement: '丧假'
  }
  return map[type] || type
}

const getLeaveStatusType = (status: string) => {
  const map: Record<string, string> = {
    pending: 'warning',
    approved: 'success',
    rejected: 'destructive'
  }
  return map[status] || 'default'
}

const getLeaveStatusLabel = (status: string) => {
  const map: Record<string, string> = {
    pending: '待审批',
    approved: '已通过',
    rejected: '已拒绝'
  }
  return map[status] || status
}

const getShiftTypeLabel = (type: string) => {
  const map: Record<string, string> = {
    morning: '早班',
    afternoon: '中班',
    night: '晚班',
    full_day: '全天',
    rest: '休息'
  }
  return map[type] || type
}

const getShiftTypeType = (type: string) => {
  const map: Record<string, string> = {
    morning: 'success',
    afternoon: 'default',
    night: 'warning',
    full_day: 'success',
    rest: 'secondary'
  }
  return map[type] || 'default'
}

const attendanceStatusOptions = [
  { value: '', label: '全部' },
  { value: 'normal', label: '正常' },
  { value: 'late', label: '迟到' },
  { value: 'early_leave', label: '早退' },
  { value: 'absent', label: '缺勤' },
  { value: 'half_day', label: '半天' }
]

const leaveTypeOptions = [
  { value: '', label: '全部' },
  { value: 'sick', label: '病假' },
  { value: 'personal', label: '事假' },
  { value: 'annual', label: '年假' },
  { value: 'marriage', label: '婚假' },
  { value: 'maternity', label: '产假' },
  { value: 'paternity', label: '陪产假' },
  { value: 'bereavement', label: '丧假' }
]

const leaveStatusOptions = [
  { value: '', label: '全部' },
  { value: 'pending', label: '待审批' },
  { value: 'approved', label: '已通过' },
  { value: 'rejected', label: '已拒绝' }
]

onMounted(() => {
  fetchStaffList()
  fetchAttendance()
  fetchAttendanceStats()
})

    return { __jsx: () => (
<div className={"vs-621acv attendance-container p-6 space-y-6"}><Tabs className={"w-full"} value={activeTab.value} onValueChange={(v) => { activeTab.value = v }}><TabsList className={"grid w-full grid-cols-4"}><TabsTrigger value={"attendance"}>考勤记录</TabsTrigger>
<TabsTrigger value={"leave"}>请假管理</TabsTrigger>
<TabsTrigger value={"schedule"}>排班管理</TabsTrigger>
<TabsTrigger value={"stats"}>考勤统计</TabsTrigger></TabsList>
<TabsContent className={"space-y-4"} value={"attendance"}><Card ><CardHeader ><CardTitle >搜索筛选</CardTitle></CardHeader>
<CardContent ><div className={"flex flex-wrap gap-4 items-end"}><div className={"space-y-2"}><label className={"text-sm font-medium"}>员工</label>
<Select value={attendanceForm.staffId} onValueChange={(v) => { attendanceForm.staffId = v }}><SelectTrigger className={"w-[180px]"}><SelectValue placeholder={"请选择员工"} /></SelectTrigger>
<SelectContent >{(staffList.value)?.map((staff) => (<SelectItem key={staff.id} value={staff.id}>{staff.name}</SelectItem>))}</SelectContent></Select></div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>日期范围</label>
<div className={"flex gap-2 items-center"}><Input className={"w-[150px]"} value={attendanceForm.dateRange[0] ?? ''} onChange={(e) => { attendanceForm.dateRange[0] = e.target?.value ?? e }} type={"date"} />
<span >至</span>
<Input className={"w-[150px]"} value={attendanceForm.dateRange[1] ?? ''} onChange={(e) => { attendanceForm.dateRange[1] = e.target?.value ?? e }} type={"date"} /></div></div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>状态</label>
<Select value={attendanceForm.status} onValueChange={(v) => { attendanceForm.status = v }}><SelectTrigger className={"w-[180px]"}><SelectValue placeholder={"请选择状态"} /></SelectTrigger>
<SelectContent >{(attendanceStatusOptions)?.map((opt) => (<SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"flex gap-2"}><Button onClick={handleAttendanceSearch}><Search className={"mr-1 h-4 w-4"} />
 搜索 </Button>
<Button variant={"outline"} onClick={handleAttendanceReset}><RefreshCw className={"mr-1 h-4 w-4"} />
 重置 </Button>
<Button variant={"secondary"} onClick={handleExportAttendance}><Download className={"mr-1 h-4 w-4"} />
 导出报表 </Button></div></div></CardContent></Card>
<Card ><CardContent className={"p-0"}>{attendanceLoading.value ? (<div className={"flex items-center justify-center py-12"}><svg className={"h-8 w-8 animate-spin text-primary"} xmlns={"http://www.w3.org/2000/svg"} fill={"none"} viewBox={"0 0 24 24"}><circle className={"opacity-25"} cx={"12"} cy={"12"} r={"10"} stroke={"currentColor"} strokeWidth={"4"} />
<path className={"opacity-75"} fill={"currentColor"} d={"M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"} /></svg></div>) : (<Table ><TableHeader ><TableRow ><TableHead className={"w-[60px]"}>ID</TableHead>
<TableHead className={"w-[100px]"}>员工姓名</TableHead>
<TableHead className={"w-[100px]"}>日期</TableHead>
<TableHead className={"w-[120px]"}>签到时间</TableHead>
<TableHead className={"w-[120px]"}>签退时间</TableHead>
<TableHead className={"w-[80px]"}>工作时长</TableHead>
<TableHead className={"w-[80px]"}>状态</TableHead>
<TableHead className={"w-[80px]"}>迟到分钟</TableHead>
<TableHead className={"w-[80px]"}>早退分钟</TableHead>
<TableHead >备注</TableHead></TableRow></TableHeader>
<TableBody >{(attendanceList.value)?.map((row) => (<TableRow key={row.id}><TableCell >{row.id}</TableCell>
<TableCell >{row.staffName}</TableCell>
<TableCell >{row.date}</TableCell>
<TableCell >{row.checkInTime || '-'}</TableCell>
<TableCell >{row.checkOutTime || '-'}</TableCell>
<TableCell >{row.workHours}
小时</TableCell>
<TableCell ><Badge variant={getAttendanceStatusType(row.status)}>{getAttendanceStatusLabel(row.status)}</Badge></TableCell>
<TableCell >{row.lateMinutes || '-'}</TableCell>
<TableCell >{row.earlyLeaveMinutes || '-'}</TableCell>
<TableCell className={"max-w-[200px] truncate"}>{row.remarks || '-'}</TableCell></TableRow>))}
{attendanceList.value?.length === 0 ? (<TableRow ><TableCell className={"text-center py-8 text-muted-foreground"} colSpan={"10"}> 暂无数据 </TableCell></TableRow>) : null}</TableBody></Table>)}
null
{attendancePagination.total > 0 ? (<div className={"flex items-center justify-between p-4 border-t"}><span className={"text-sm text-muted-foreground"}>共 
{attendancePagination.total}
 条</span>
<div className={"flex gap-2"}><Button variant={"outline"} size={"sm"} disabled={attendancePagination.page === 1} onClick={(e) => { attendancePagination.page--; fetchAttendance() }}> 上一页 </Button>
<span className={"flex items-center px-3 text-sm"}>{attendancePagination.page}</span>
<Button variant={"outline"} size={"sm"} disabled={attendancePagination.page * attendancePagination.pageSize >= attendancePagination.total} onClick={(e) => { attendancePagination.page++; fetchAttendance() }}> 下一页 </Button></div></div>) : null}</CardContent></Card></TabsContent>
<TabsContent className={"space-y-4"} value={"leave"}><Card ><CardHeader ><CardTitle >搜索筛选</CardTitle></CardHeader>
<CardContent ><div className={"flex flex-wrap gap-4 items-end"}><div className={"space-y-2"}><label className={"text-sm font-medium"}>员工</label>
<Select value={leaveForm.staffId} onValueChange={(v) => { leaveForm.staffId = v }}><SelectTrigger className={"w-[180px]"}><SelectValue placeholder={"请选择员工"} /></SelectTrigger>
<SelectContent >{(staffList.value)?.map((staff) => (<SelectItem key={staff.id} value={staff.id}>{staff.name}</SelectItem>))}</SelectContent></Select></div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>请假类型</label>
<Select value={leaveForm.leaveType} onValueChange={(v) => { leaveForm.leaveType = v }}><SelectTrigger className={"w-[180px]"}><SelectValue placeholder={"请选择类型"} /></SelectTrigger>
<SelectContent >{(leaveTypeOptions)?.map((opt) => (<SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>审批状态</label>
<Select value={leaveForm.status} onValueChange={(v) => { leaveForm.status = v }}><SelectTrigger className={"w-[180px]"}><SelectValue placeholder={"请选择状态"} /></SelectTrigger>
<SelectContent >{(leaveStatusOptions)?.map((opt) => (<SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>日期范围</label>
<div className={"flex gap-2 items-center"}><Input className={"w-[150px]"} value={leaveForm.dateRange[0] ?? ''} onChange={(e) => { leaveForm.dateRange[0] = e.target?.value ?? e }} type={"date"} />
<span >至</span>
<Input className={"w-[150px]"} value={leaveForm.dateRange[1] ?? ''} onChange={(e) => { leaveForm.dateRange[1] = e.target?.value ?? e }} type={"date"} /></div></div>
<div className={"flex gap-2"}><Button onClick={handleLeaveSearch}><Search className={"mr-1 h-4 w-4"} />
 搜索 </Button>
<Button variant={"outline"} onClick={handleLeaveReset}><RefreshCw className={"mr-1 h-4 w-4"} />
 重置 </Button></div></div></CardContent></Card>
<Card ><CardContent className={"p-0"}><div className={"p-4 border-b"}><Button onClick={handleCreateLeave}><Plus className={"mr-1 h-4 w-4"} />
 申请请假 </Button></div>
{leaveLoading.value ? (<div className={"flex items-center justify-center py-12"}><svg className={"h-8 w-8 animate-spin text-primary"} xmlns={"http://www.w3.org/2000/svg"} fill={"none"} viewBox={"0 0 24 24"}><circle className={"opacity-25"} cx={"12"} cy={"12"} r={"10"} stroke={"currentColor"} strokeWidth={"4"} />
<path className={"opacity-75"} fill={"currentColor"} d={"M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"} /></svg></div>) : (<Table ><TableHeader ><TableRow ><TableHead className={"w-[60px]"}>ID</TableHead>
<TableHead className={"w-[100px]"}>员工姓名</TableHead>
<TableHead className={"w-[80px]"}>请假类型</TableHead>
<TableHead className={"w-[100px]"}>开始日期</TableHead>
<TableHead className={"w-[100px]"}>结束日期</TableHead>
<TableHead className={"w-[60px]"}>天数</TableHead>
<TableHead >请假原因</TableHead>
<TableHead className={"w-[80px]"}>审批状态</TableHead>
<TableHead className={"w-[100px]"}>审批人</TableHead>
<TableHead className={"w-[150px]"}>操作</TableHead></TableRow></TableHeader>
<TableBody >{(leaveList.value)?.map((row) => (<TableRow key={row.id}><TableCell >{row.id}</TableCell>
<TableCell >{row.staffName}</TableCell>
<TableCell >{getLeaveTypeLabel(row.leaveType)}</TableCell>
<TableCell >{row.startDate}</TableCell>
<TableCell >{row.endDate}</TableCell>
<TableCell >{row.days}</TableCell>
<TableCell className={"max-w-[200px] truncate"}>{row.reason}</TableCell>
<TableCell ><Badge variant={getLeaveStatusType(row.status)}>{getLeaveStatusLabel(row.status)}</Badge></TableCell>
<TableCell >{row.approvedByName || '-'}</TableCell>
<TableCell ><div className={"flex gap-1"}><Button variant={"link"} size={"sm"} onClick={(e) => { handleViewLeave(row) }}>详情</Button>
{row.status === 'pending' ? (<Button className={"text-green-600"} variant={"link"} size={"sm"} onClick={(e) => { handleApproveLeave(row, true) }}>通过</Button>) : null}
{row.status === 'pending' ? (<Button className={"text-red-600"} variant={"link"} size={"sm"} onClick={(e) => { handleApproveLeave(row, false) }}>拒绝</Button>) : null}</div></TableCell></TableRow>))}
{leaveList.value?.length === 0 ? (<TableRow ><TableCell className={"text-center py-8 text-muted-foreground"} colSpan={"10"}> 暂无数据 </TableCell></TableRow>) : null}</TableBody></Table>)}
null
{leavePagination.total > 0 ? (<div className={"flex items-center justify-between p-4 border-t"}><span className={"text-sm text-muted-foreground"}>共 
{leavePagination.total}
 条</span>
<div className={"flex gap-2"}><Button variant={"outline"} size={"sm"} disabled={leavePagination.page === 1} onClick={(e) => { leavePagination.page--; fetchLeave() }}> 上一页 </Button>
<span className={"flex items-center px-3 text-sm"}>{leavePagination.page}</span>
<Button variant={"outline"} size={"sm"} disabled={leavePagination.page * leavePagination.pageSize >= leavePagination.total} onClick={(e) => { leavePagination.page++; fetchLeave() }}> 下一页 </Button></div></div>) : null}</CardContent></Card></TabsContent>
<TabsContent className={"space-y-4"} value={"schedule"}><Card ><CardHeader ><CardTitle >搜索筛选</CardTitle></CardHeader>
<CardContent ><div className={"flex flex-wrap gap-4 items-end"}><div className={"space-y-2"}><label className={"text-sm font-medium"}>员工</label>
<Select value={scheduleForm.staffId} onValueChange={(v) => { scheduleForm.staffId = v }}><SelectTrigger className={"w-[180px]"}><SelectValue placeholder={"请选择员工"} /></SelectTrigger>
<SelectContent >{(staffList.value)?.map((staff) => (<SelectItem key={staff.id} value={staff.id}>{staff.name}</SelectItem>))}</SelectContent></Select></div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>日期范围</label>
<div className={"flex gap-2 items-center"}><Input className={"w-[150px]"} value={scheduleForm.dateRange[0] ?? ''} onChange={(e) => { scheduleForm.dateRange[0] = e.target?.value ?? e }} type={"date"} />
<span >至</span>
<Input className={"w-[150px]"} value={scheduleForm.dateRange[1] ?? ''} onChange={(e) => { scheduleForm.dateRange[1] = e.target?.value ?? e }} type={"date"} /></div></div>
<Button onClick={handleCreateSchedule}><Plus className={"mr-1 h-4 w-4"} />
 添加排班 </Button></div></CardContent></Card>
<Card ><CardContent className={"p-0"}>{scheduleLoading.value ? (<div className={"flex items-center justify-center py-12"}><svg className={"h-8 w-8 animate-spin text-primary"} xmlns={"http://www.w3.org/2000/svg"} fill={"none"} viewBox={"0 0 24 24"}><circle className={"opacity-25"} cx={"12"} cy={"12"} r={"10"} stroke={"currentColor"} strokeWidth={"4"} />
<path className={"opacity-75"} fill={"currentColor"} d={"M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"} /></svg></div>) : (<Table ><TableHeader ><TableRow ><TableHead className={"w-[60px]"}>ID</TableHead>
<TableHead className={"w-[100px]"}>员工姓名</TableHead>
<TableHead className={"w-[100px]"}>日期</TableHead>
<TableHead className={"w-[80px]"}>班次类型</TableHead>
<TableHead className={"w-[80px]"}>开始时间</TableHead>
<TableHead className={"w-[80px]"}>结束时间</TableHead>
<TableHead className={"w-[60px]"}>工时</TableHead>
<TableHead >备注</TableHead>
<TableHead className={"w-[120px]"}>操作</TableHead></TableRow></TableHeader>
<TableBody >{(scheduleList.value)?.map((row) => (<TableRow key={row.id}><TableCell >{row.id}</TableCell>
<TableCell >{row.staffName}</TableCell>
<TableCell >{row.date}</TableCell>
<TableCell ><Badge variant={getShiftTypeType(row.shiftType)}>{getShiftTypeLabel(row.shiftType)}</Badge></TableCell>
<TableCell >{row.startTime}</TableCell>
<TableCell >{row.endTime}</TableCell>
<TableCell >{row.workHours}</TableCell>
<TableCell className={"max-w-[200px] truncate"}>{row.notes || '-'}</TableCell>
<TableCell ><div className={"flex gap-1"}><Button variant={"link"} size={"sm"} onClick={(e) => { handleEditSchedule(row) }}>编辑</Button>
<Button className={"text-red-600"} variant={"link"} size={"sm"} onClick={(e) => { handleDeleteSchedule(row) }}>删除</Button></div></TableCell></TableRow>))}
{scheduleList.value?.length === 0 ? (<TableRow ><TableCell className={"text-center py-8 text-muted-foreground"} colSpan={"9"}> 暂无数据 </TableCell></TableRow>) : null}</TableBody></Table>)}
null</CardContent></Card></TabsContent>
<TabsContent className={"space-y-4"} value={"stats"}><Card ><CardHeader ><CardTitle >考勤统计</CardTitle></CardHeader>
<CardContent ><div className={"flex gap-4 mb-6"}><div className={"space-y-2"}><label className={"text-sm font-medium"}>统计月份</label>
<Input className={"w-[180px]"} value={statsMonth.value ?? ''} onChange={(e) => { statsMonth.value = e.target?.value ?? e }} type={"month"} onChange={fetchAttendanceStats} /></div></div>
{statsLoading.value ? (<div className={"flex items-center justify-center py-12"}><svg className={"h-8 w-8 animate-spin text-primary"} xmlns={"http://www.w3.org/2000/svg"} fill={"none"} viewBox={"0 0 24 24"}><circle className={"opacity-25"} cx={"12"} cy={"12"} r={"10"} stroke={"currentColor"} strokeWidth={"4"} />
<path className={"opacity-75"} fill={"currentColor"} d={"M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"} /></svg></div>) : (<Table ><TableHeader ><TableRow ><TableHead >员工姓名</TableHead>
<TableHead >应出勤天数</TableHead>
<TableHead >实际出勤</TableHead>
<TableHead >请假天数</TableHead>
<TableHead >缺勤天数</TableHead>
<TableHead >迟到次数</TableHead>
<TableHead >早退次数</TableHead>
<TableHead >总工时</TableHead>
<TableHead >加班工时</TableHead>
<TableHead >出勤率</TableHead></TableRow></TableHeader>
<TableBody >{(attendanceStatsList.value)?.map((row) => (<TableRow key={row.id}><TableCell >{row.staffName}</TableCell>
<TableCell >{row.totalDays}</TableCell>
<TableCell >{row.attendanceDays}</TableCell>
<TableCell >{row.leaveDays}</TableCell>
<TableCell >{row.absentDays}</TableCell>
<TableCell >{row.lateCount}</TableCell>
<TableCell >{row.earlyLeaveCount}</TableCell>
<TableCell >{row.totalWorkHours}</TableCell>
<TableCell >{row.overtimeHours}</TableCell>
<TableCell ><div className={"flex items-center gap-2"}><Progress className={"w-[100px]"} modelValue={row.attendanceRate * 100} />
<span className={"text-sm"}>{(row.attendanceRate * 100).toFixed(0)}
%</span></div></TableCell></TableRow>))}
{attendanceStatsList.value?.length === 0 ? (<TableRow ><TableCell className={"text-center py-8 text-muted-foreground"} colSpan={"10"}> 暂无数据 </TableCell></TableRow>) : null}</TableBody></Table>)}
null</CardContent></Card></TabsContent></Tabs>
<Dialog open={leaveDialogVisible.value} onOpenChange={(v) => { leaveDialogVisible.value = v }}><DialogContent className={"max-w-[600px]"}><DialogHeader ><DialogTitle >请假申请</DialogTitle></DialogHeader>
<div className={"grid gap-4 py-4"}><div className={"grid grid-cols-4 items-center gap-4"}><label className={"text-right text-sm font-medium"}>员工</label>
<Select value={leaveCreateForm.staffId} onValueChange={(v) => { leaveCreateForm.staffId = v }}><SelectTrigger className={"col-span-3"}><SelectValue placeholder={"请选择员工"} /></SelectTrigger>
<SelectContent >{(staffList.value)?.map((staff) => (<SelectItem key={staff.id} value={staff.id}>{staff.name}</SelectItem>))}</SelectContent></Select></div>
<div className={"grid grid-cols-4 items-center gap-4"}><label className={"text-right text-sm font-medium"}>请假类型</label>
<Select value={leaveCreateForm.leaveType} onValueChange={(v) => { leaveCreateForm.leaveType = v }}><SelectTrigger className={"col-span-3"}><SelectValue placeholder={"请选择类型"} /></SelectTrigger>
<SelectContent >{(leaveTypeOptions.filter(o => o.value))?.map((opt) => (<SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"grid grid-cols-4 items-center gap-4"}><label className={"text-right text-sm font-medium"}>开始日期</label>
<Input className={"col-span-3"} value={leaveCreateForm.startDate ?? ''} onChange={(e) => { leaveCreateForm.startDate = e.target?.value ?? e }} type={"date"} /></div>
<div className={"grid grid-cols-4 items-center gap-4"}><label className={"text-right text-sm font-medium"}>结束日期</label>
<Input className={"col-span-3"} value={leaveCreateForm.endDate ?? ''} onChange={(e) => { leaveCreateForm.endDate = e.target?.value ?? e }} type={"date"} /></div>
<div className={"grid grid-cols-4 items-center gap-4"}><label className={"text-right text-sm font-medium"}>请假原因</label>
<textarea className={"col-span-3 flex min-h-[100px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"} value={leaveCreateForm.reason ?? ''} onChange={(e) => { leaveCreateForm.reason = e.target.value }} placeholder={"请输入请假原因"} /></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { leaveDialogVisible.value = false }}>取消</Button>
<Button onClick={confirmCreateLeave}>提交</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}

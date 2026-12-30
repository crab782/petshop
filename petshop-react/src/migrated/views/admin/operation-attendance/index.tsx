/* 由 petshop-vue 自动迁移生成：views/admin/operation-attendance/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, onMounted, computed } from '@/migration/compat'
import { toast } from 'sonner'
import {
  getAttendance,
  getAttendanceStats,
  getOperationUsers,
  type Attendance,
  type AttendanceStats,
  type OperationUser
} from '@/api/admin/operationUser'
import { Search, RefreshCw, Calendar, Clock } from '@/migration/compat/icons'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem
} from '@/components/ui/select'
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell
} from '@/components/ui/table'
import { RouterLinkCompat } from '@/migration/compat/jsx'


export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const loading = ref(false)
const attendanceList = ref<Attendance[]>([])
const attendanceStats = ref<AttendanceStats[]>([])
const userList = ref<OperationUser[]>([])
const searchQuery = ref('')
const userFilter = ref('')
const statusFilter = ref('')
const dateRange = ref<[Date, Date] | null>(null)
const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 0
})

const statsVisible = ref(false)

const filteredAttendance = computed(() => {
  let result = attendanceList.value

  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    result = result.filter(item =>
      item.userName.toLowerCase().includes(query)
    )
  }

  if (userFilter.value) {
    result = result.filter(item => item.userId.toString() === userFilter.value)
  }

  if (statusFilter.value) {
    result = result.filter(item => item.status === statusFilter.value)
  }

  if (dateRange.value && dateRange.value.length === 2) {
    const startDate = dateRange.value[0].getTime()
    const endDate = dateRange.value[1].getTime()
    result = result.filter(item => {
      const itemDate = new Date(item.date).getTime()
      return itemDate >= startDate && itemDate <= endDate
    })
  }

  return result
})

const paginatedAttendance = computed(() => {
  const start = (pagination.value.current - 1) * pagination.value.pageSize
  const end = start + pagination.value.pageSize
  pagination.value.total = filteredAttendance.value.length
  return filteredAttendance.value.slice(start, end)
})

const userOptions = computed(() => {
  return userList.value.map(user => ({
    label: user.realName,
    value: user.id.toString()
  }))
})

const statusMap: Record<string, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
  normal: { label: '正常', variant: 'default' },
  late: { label: '迟到', variant: 'outline' },
  early_leave: { label: '早退', variant: 'outline' },
  absent: { label: '缺勤', variant: 'destructive' }
}

const handleSearch = () => {
  pagination.value.current = 1
}

const handleReset = () => {
  searchQuery.value = ''
  userFilter.value = ''
  statusFilter.value = ''
  dateRange.value = null
  pagination.value.current = 1
}

const handlePageChange = (page: number) => {
  pagination.value.current = page
}

const handlePageSizeChange = (size: number) => {
  pagination.value.pageSize = size
  pagination.value.current = 1
}

const handleViewStats = async () => {
  statsVisible.value = true
  loading.value = true
  try {
    const params: any = {}
    if (dateRange.value && dateRange.value.length === 2) {
      params.month = `${dateRange.value[0].getFullYear()}-${String(dateRange.value[0].getMonth() + 1).padStart(2, '0')}`
    }
    const data = await getAttendanceStats(params)
    attendanceStats.value = [data]
  } catch (error) {
    toast.error('加载考勤统计失败')
  } finally {
    loading.value = false
  }
}

const loadAttendance = async () => {
  loading.value = true
  try {
    const params: any = {}
    if (dateRange.value && dateRange.value.length === 2) {
      params.startDate = dateRange.value[0].toISOString().split('T')[0]
      params.endDate = dateRange.value[1].toISOString().split('T')[0]
    }
    const data = await getAttendance(params)
    attendanceList.value = data.content
    pagination.value.total = data.totalElements
  } catch (error) {
    toast.error('加载考勤记录失败')
  } finally {
    loading.value = false
  }
}

const loadUsers = async () => {
  try {
    const data = await getOperationUsers()
    userList.value = data.content
  } catch (error) {
    toast.error('加载用户列表失败')
  }
}

onMounted(() => {
  loadUsers()
  loadAttendance()
})

    return { __jsx: () => (
<div className={"vs-5uxhf6 p-6 space-y-6"}><nav className={"flex text-sm text-muted-foreground mb-4"}><RouterLinkCompat className={"hover:text-foreground"} to={"/admin/dashboard"}>首页</RouterLinkCompat>
<span className={"mx-2"}>/</span>
<span className={"text-foreground font-medium"}>考勤管理</span></nav>
<Card ><CardHeader ><CardTitle >筛选搜索</CardTitle></CardHeader>
<CardContent ><div className={"flex flex-wrap gap-4 items-end"}><div className={"space-y-2"}><label className={"text-sm font-medium"}>关键词搜索</label>
<div className={"relative w-[200px]"}><Search className={"absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground"} />
<<<<<<< HEAD
<Input className={"pl-8"} value={searchQuery.value ?? ''} onChange={(e) => { searchQuery.value = e.target?.value ?? e }} placeholder={"请输入人员姓名"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} /></div></div>
=======
<Input className={"pl-8"} placeholder={"请输入人员姓名"} onKeyUp={(e) => { if (e.key !== "Enter") return; return handleSearch() }} /></div></div>
>>>>>>> origin/main
<div className={"space-y-2"}><label className={"text-sm font-medium"}>人员筛选</label>
<Select value={userFilter.value} onValueChange={(v) => { userFilter.value = v }}><SelectTrigger className={"w-[150px]"}><SelectValue placeholder={"全部人员"} /></SelectTrigger>
<SelectContent >{(userOptions.value)?.map((option) => (<SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>状态筛选</label>
<Select value={statusFilter.value} onValueChange={(v) => { statusFilter.value = v }}><SelectTrigger className={"w-[120px]"}><SelectValue placeholder={"全部状态"} /></SelectTrigger>
<SelectContent ><SelectItem value={"normal"}>正常</SelectItem>
<SelectItem value={"late"}>迟到</SelectItem>
<SelectItem value={"early_leave"}>早退</SelectItem>
<SelectItem value={"absent"}>缺勤</SelectItem></SelectContent></Select></div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>日期范围</label>
<div className={"flex gap-2"}><Input className={"w-[120px]"} type={"date"} value={dateRange.value ?? ''} onChange={(e) => { dateRange.value = e.target?.value ?? e }} onChange={handleSearch} />
<span className={"self-center text-sm text-muted-foreground"}>至</span>
<Input className={"w-[120px]"} type={"date"} value={dateRange.value ?? ''} onChange={(e) => { dateRange.value = e.target?.value ?? e }} onChange={handleSearch} /></div></div>
<div className={"flex gap-2"}><Button onClick={handleSearch}><Search className={"mr-2 h-4 w-4"} />
搜索</Button>
<Button variant={"outline"} onClick={handleReset}><RefreshCw className={"mr-2 h-4 w-4"} />
重置</Button>
<Button variant={"secondary"} onClick={handleViewStats}><Calendar className={"mr-2 h-4 w-4"} />
考勤统计</Button></div></div></CardContent></Card>
<Card ><CardContent className={"pt-6"}><div className={"rounded-md border"}>{!loading.value ? (<Table ><TableHeader ><TableRow ><TableHead className={"w-[80px]"}>ID</TableHead>
<TableHead >人员</TableHead>
<TableHead className={"w-[120px]"}>日期</TableHead>
<TableHead className={"w-[160px]"}>上班打卡</TableHead>
<TableHead className={"w-[160px]"}>下班打卡</TableHead>
<TableHead className={"w-[100px]"}>工作时长</TableHead>
<TableHead className={"w-[100px]"}>状态</TableHead></TableRow></TableHeader>
<TableBody >{(paginatedAttendance.value)?.map((row) => (<TableRow key={row.id}><TableCell >{row.id}</TableCell>
<TableCell >{row.userName}</TableCell>
<TableCell >{new Date(row.date).toLocaleDateString('zh-CN')}</TableCell>
<TableCell >{row.checkInTime ? (<span className={"flex items-center gap-1"}><Clock className={"h-3 w-3"} />
 
{row.checkInTime}</span>) : (<span >-</span>)}
null</TableCell>
<TableCell >{row.checkOutTime ? (<span className={"flex items-center gap-1"}><Clock className={"h-3 w-3"} />
 
{row.checkOutTime}</span>) : (<span >-</span>)}
null</TableCell>
<TableCell >{row.workHours ? `${row.workHours}小时` : '-'}</TableCell>
<TableCell ><Badge variant={statusMap[row.status]?.variant || 'outline'}>{statusMap[row.status]?.label || row.status}</Badge></TableCell></TableRow>))}
{paginatedAttendance.value?.length === 0 ? (<TableRow ><TableCell className={"text-center text-muted-foreground"} colSpan={7}>暂无数据</TableCell></TableRow>) : null}</TableBody></Table>) : (<div className={"flex items-center justify-center py-8"}><RefreshCw className={"h-8 w-8 animate-spin text-muted-foreground"} /></div>)}
null</div>
<div className={"flex items-center justify-end mt-4 gap-2"}><span className={"text-sm text-muted-foreground"}>共 
{pagination.value?.total}
 条</span>
<Select value={pagination.value?.pageSize.toString()} onValueChange={(v) => { handlePageSizeChange(parseInt(v)) }}><SelectTrigger className={"w-[80px]"}><SelectValue  /></SelectTrigger>
<SelectContent ><SelectItem value={"10"}>10</SelectItem>
<SelectItem value={"20"}>20</SelectItem>
<SelectItem value={"50"}>50</SelectItem>
<SelectItem value={"100"}>100</SelectItem></SelectContent></Select>
<Button variant={"outline"} size={"sm"} disabled={pagination.value?.current === 1} onClick={(e) => { handlePageChange(pagination.value?.current - 1) }}>上一页</Button>
<span className={"text-sm"}>第 
{pagination.value?.current}
 页</span>
<Button variant={"outline"} size={"sm"} disabled={pagination.value?.current * pagination.value?.pageSize >= pagination.value?.total} onClick={(e) => { handlePageChange(pagination.value?.current + 1) }}>下一页</Button></div></CardContent></Card>
<Dialog open={statsVisible.value} onOpenChange={(v) => { statsVisible.value = v }}><DialogContent className={"max-w-4xl"}><DialogHeader ><DialogTitle >考勤统计</DialogTitle></DialogHeader>
<div className={"rounded-md border"}>{!loading.value ? (<Table ><TableHeader ><TableRow ><TableHead >人员</TableHead>
<TableHead className={"w-[120px]"}>月份</TableHead>
<TableHead className={"w-[100px]"}>出勤天数</TableHead>
<TableHead className={"w-[100px]"}>迟到天数</TableHead>
<TableHead className={"w-[100px]"}>早退天数</TableHead>
<TableHead className={"w-[100px]"}>缺勤天数</TableHead>
<TableHead className={"w-[100px]"}>总工时</TableHead></TableRow></TableHeader>
<TableBody >{(attendanceStats.value)?.map((row) => (<TableRow key={row.userName + row.month}><TableCell >{row.userName}</TableCell>
<TableCell >{row.month}</TableCell>
<TableCell >{row.workDays}</TableCell>
<TableCell ><Badge variant={"outline"}>{row.lateDays}</Badge></TableCell>
<TableCell ><Badge variant={"outline"}>{row.earlyLeaveDays}</Badge></TableCell>
<TableCell ><Badge variant={"destructive"}>{row.absentDays}</Badge></TableCell>
<TableCell >{row.totalWorkHours}
小时</TableCell></TableRow>))}
{attendanceStats.value?.length === 0 ? (<TableRow ><TableCell className={"text-center text-muted-foreground"} colSpan={7}>暂无统计数据</TableCell></TableRow>) : null}</TableBody></Table>) : (<div className={"flex items-center justify-center py-8"}><RefreshCw className={"h-8 w-8 animate-spin text-muted-foreground"} /></div>)}
null</div></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}

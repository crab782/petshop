<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { toast } from 'sonner'
import { Search, RefreshCw, Plus, Download } from 'lucide-vue-next'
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
import Button from '@/components/ui/button/Button.vue'
import Card from '@/components/ui/card/Card.vue'
import CardContent from '@/components/ui/card/CardContent.vue'
import CardHeader from '@/components/ui/card/CardHeader.vue'
import CardTitle from '@/components/ui/card/CardTitle.vue'
import Input from '@/components/ui/input/Input.vue'
import Badge from '@/components/ui/badge/Badge.vue'
import Dialog from '@/components/ui/dialog/Dialog.vue'
import DialogContent from '@/components/ui/dialog/DialogContent.vue'
import DialogHeader from '@/components/ui/dialog/DialogHeader.vue'
import DialogTitle from '@/components/ui/dialog/DialogTitle.vue'
import DialogFooter from '@/components/ui/dialog/DialogFooter.vue'
import Select from '@/components/ui/select/Select.vue'
import SelectContent from '@/components/ui/select/SelectContent.vue'
import SelectItem from '@/components/ui/select/SelectItem.vue'
import SelectTrigger from '@/components/ui/select/SelectTrigger.vue'
import SelectValue from '@/components/ui/select/SelectValue.vue'
import Tabs from '@/components/ui/tabs/Tabs.vue'
import TabsContent from '@/components/ui/tabs/TabsContent.vue'
import TabsList from '@/components/ui/tabs/TabsList.vue'
import TabsTrigger from '@/components/ui/tabs/TabsTrigger.vue'
import Progress from '@/components/ui/progress/Progress.vue'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table'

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
</script>

<template>
  <div class="attendance-container p-6 space-y-6">
    <Tabs v-model="activeTab" class="w-full">
      <TabsList class="grid w-full grid-cols-4">
        <TabsTrigger value="attendance">考勤记录</TabsTrigger>
        <TabsTrigger value="leave">请假管理</TabsTrigger>
        <TabsTrigger value="schedule">排班管理</TabsTrigger>
        <TabsTrigger value="stats">考勤统计</TabsTrigger>
      </TabsList>

      <TabsContent value="attendance" class="space-y-4">
        <Card>
          <CardHeader>
            <CardTitle>搜索筛选</CardTitle>
          </CardHeader>
          <CardContent>
            <div class="flex flex-wrap gap-4 items-end">
              <div class="space-y-2">
                <label class="text-sm font-medium">员工</label>
                <Select v-model="attendanceForm.staffId">
                  <SelectTrigger class="w-[180px]">
                    <SelectValue placeholder="请选择员工" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem v-for="staff in staffList" :key="staff.id" :value="staff.id">
                      {{ staff.name }}
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div class="space-y-2">
                <label class="text-sm font-medium">日期范围</label>
                <div class="flex gap-2 items-center">
                  <Input
                    v-model="attendanceForm.dateRange[0]"
                    type="date"
                    class="w-[150px]"
                  />
                  <span>至</span>
                  <Input
                    v-model="attendanceForm.dateRange[1]"
                    type="date"
                    class="w-[150px]"
                  />
                </div>
              </div>
              <div class="space-y-2">
                <label class="text-sm font-medium">状态</label>
                <Select v-model="attendanceForm.status">
                  <SelectTrigger class="w-[180px]">
                    <SelectValue placeholder="请选择状态" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem v-for="opt in attendanceStatusOptions" :key="opt.value" :value="opt.value">
                      {{ opt.label }}
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div class="flex gap-2">
                <Button @click="handleAttendanceSearch">
                  <Search class="mr-1 h-4 w-4" /> 搜索
                </Button>
                <Button variant="outline" @click="handleAttendanceReset">
                  <RefreshCw class="mr-1 h-4 w-4" /> 重置
                </Button>
                <Button variant="secondary" @click="handleExportAttendance">
                  <Download class="mr-1 h-4 w-4" /> 导出报表
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent class="p-0">
            <div v-if="attendanceLoading" class="flex items-center justify-center py-12">
              <svg class="h-8 w-8 animate-spin text-primary" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
            </div>
            <Table v-else>
              <TableHeader>
                <TableRow>
                  <TableHead class="w-[60px]">ID</TableHead>
                  <TableHead class="w-[100px]">员工姓名</TableHead>
                  <TableHead class="w-[100px]">日期</TableHead>
                  <TableHead class="w-[120px]">签到时间</TableHead>
                  <TableHead class="w-[120px]">签退时间</TableHead>
                  <TableHead class="w-[80px]">工作时长</TableHead>
                  <TableHead class="w-[80px]">状态</TableHead>
                  <TableHead class="w-[80px]">迟到分钟</TableHead>
                  <TableHead class="w-[80px]">早退分钟</TableHead>
                  <TableHead>备注</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow v-for="row in attendanceList" :key="row.id">
                  <TableCell>{{ row.id }}</TableCell>
                  <TableCell>{{ row.staffName }}</TableCell>
                  <TableCell>{{ row.date }}</TableCell>
                  <TableCell>{{ row.checkInTime || '-' }}</TableCell>
                  <TableCell>{{ row.checkOutTime || '-' }}</TableCell>
                  <TableCell>{{ row.workHours }}小时</TableCell>
                  <TableCell>
                    <Badge :variant="getAttendanceStatusType(row.status)">
                      {{ getAttendanceStatusLabel(row.status) }}
                    </Badge>
                  </TableCell>
                  <TableCell>{{ row.lateMinutes || '-' }}</TableCell>
                  <TableCell>{{ row.earlyLeaveMinutes || '-' }}</TableCell>
                  <TableCell class="max-w-[200px] truncate">{{ row.remarks || '-' }}</TableCell>
                </TableRow>
                <TableRow v-if="attendanceList.length === 0">
                  <TableCell colspan="10" class="text-center py-8 text-muted-foreground">
                    暂无数据
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
            <div v-if="attendancePagination.total > 0" class="flex items-center justify-between p-4 border-t">
              <span class="text-sm text-muted-foreground">共 {{ attendancePagination.total }} 条</span>
              <div class="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  :disabled="attendancePagination.page === 1"
                  @click="attendancePagination.page--; fetchAttendance()"
                >
                  上一页
                </Button>
                <span class="flex items-center px-3 text-sm">{{ attendancePagination.page }}</span>
                <Button
                  variant="outline"
                  size="sm"
                  :disabled="attendancePagination.page * attendancePagination.pageSize >= attendancePagination.total"
                  @click="attendancePagination.page++; fetchAttendance()"
                >
                  下一页
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="leave" class="space-y-4">
        <Card>
          <CardHeader>
            <CardTitle>搜索筛选</CardTitle>
          </CardHeader>
          <CardContent>
            <div class="flex flex-wrap gap-4 items-end">
              <div class="space-y-2">
                <label class="text-sm font-medium">员工</label>
                <Select v-model="leaveForm.staffId">
                  <SelectTrigger class="w-[180px]">
                    <SelectValue placeholder="请选择员工" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem v-for="staff in staffList" :key="staff.id" :value="staff.id">
                      {{ staff.name }}
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div class="space-y-2">
                <label class="text-sm font-medium">请假类型</label>
                <Select v-model="leaveForm.leaveType">
                  <SelectTrigger class="w-[180px]">
                    <SelectValue placeholder="请选择类型" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem v-for="opt in leaveTypeOptions" :key="opt.value" :value="opt.value">
                      {{ opt.label }}
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div class="space-y-2">
                <label class="text-sm font-medium">审批状态</label>
                <Select v-model="leaveForm.status">
                  <SelectTrigger class="w-[180px]">
                    <SelectValue placeholder="请选择状态" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem v-for="opt in leaveStatusOptions" :key="opt.value" :value="opt.value">
                      {{ opt.label }}
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div class="space-y-2">
                <label class="text-sm font-medium">日期范围</label>
                <div class="flex gap-2 items-center">
                  <Input
                    v-model="leaveForm.dateRange[0]"
                    type="date"
                    class="w-[150px]"
                  />
                  <span>至</span>
                  <Input
                    v-model="leaveForm.dateRange[1]"
                    type="date"
                    class="w-[150px]"
                  />
                </div>
              </div>
              <div class="flex gap-2">
                <Button @click="handleLeaveSearch">
                  <Search class="mr-1 h-4 w-4" /> 搜索
                </Button>
                <Button variant="outline" @click="handleLeaveReset">
                  <RefreshCw class="mr-1 h-4 w-4" /> 重置
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent class="p-0">
            <div class="p-4 border-b">
              <Button @click="handleCreateLeave">
                <Plus class="mr-1 h-4 w-4" /> 申请请假
              </Button>
            </div>

            <div v-if="leaveLoading" class="flex items-center justify-center py-12">
              <svg class="h-8 w-8 animate-spin text-primary" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
            </div>
            <Table v-else>
              <TableHeader>
                <TableRow>
                  <TableHead class="w-[60px]">ID</TableHead>
                  <TableHead class="w-[100px]">员工姓名</TableHead>
                  <TableHead class="w-[80px]">请假类型</TableHead>
                  <TableHead class="w-[100px]">开始日期</TableHead>
                  <TableHead class="w-[100px]">结束日期</TableHead>
                  <TableHead class="w-[60px]">天数</TableHead>
                  <TableHead>请假原因</TableHead>
                  <TableHead class="w-[80px]">审批状态</TableHead>
                  <TableHead class="w-[100px]">审批人</TableHead>
                  <TableHead class="w-[150px]">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow v-for="row in leaveList" :key="row.id">
                  <TableCell>{{ row.id }}</TableCell>
                  <TableCell>{{ row.staffName }}</TableCell>
                  <TableCell>{{ getLeaveTypeLabel(row.leaveType) }}</TableCell>
                  <TableCell>{{ row.startDate }}</TableCell>
                  <TableCell>{{ row.endDate }}</TableCell>
                  <TableCell>{{ row.days }}</TableCell>
                  <TableCell class="max-w-[200px] truncate">{{ row.reason }}</TableCell>
                  <TableCell>
                    <Badge :variant="getLeaveStatusType(row.status)">
                      {{ getLeaveStatusLabel(row.status) }}
                    </Badge>
                  </TableCell>
                  <TableCell>{{ row.approvedByName || '-' }}</TableCell>
                  <TableCell>
                    <div class="flex gap-1">
                      <Button variant="link" size="sm" @click="handleViewLeave(row)">详情</Button>
                      <Button v-if="row.status === 'pending'" variant="link" size="sm" class="text-green-600" @click="handleApproveLeave(row, true)">通过</Button>
                      <Button v-if="row.status === 'pending'" variant="link" size="sm" class="text-red-600" @click="handleApproveLeave(row, false)">拒绝</Button>
                    </div>
                  </TableCell>
                </TableRow>
                <TableRow v-if="leaveList.length === 0">
                  <TableCell colspan="10" class="text-center py-8 text-muted-foreground">
                    暂无数据
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
            <div v-if="leavePagination.total > 0" class="flex items-center justify-between p-4 border-t">
              <span class="text-sm text-muted-foreground">共 {{ leavePagination.total }} 条</span>
              <div class="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  :disabled="leavePagination.page === 1"
                  @click="leavePagination.page--; fetchLeave()"
                >
                  上一页
                </Button>
                <span class="flex items-center px-3 text-sm">{{ leavePagination.page }}</span>
                <Button
                  variant="outline"
                  size="sm"
                  :disabled="leavePagination.page * leavePagination.pageSize >= leavePagination.total"
                  @click="leavePagination.page++; fetchLeave()"
                >
                  下一页
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="schedule" class="space-y-4">
        <Card>
          <CardHeader>
            <CardTitle>搜索筛选</CardTitle>
          </CardHeader>
          <CardContent>
            <div class="flex flex-wrap gap-4 items-end">
              <div class="space-y-2">
                <label class="text-sm font-medium">员工</label>
                <Select v-model="scheduleForm.staffId">
                  <SelectTrigger class="w-[180px]">
                    <SelectValue placeholder="请选择员工" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem v-for="staff in staffList" :key="staff.id" :value="staff.id">
                      {{ staff.name }}
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div class="space-y-2">
                <label class="text-sm font-medium">日期范围</label>
                <div class="flex gap-2 items-center">
                  <Input
                    v-model="scheduleForm.dateRange[0]"
                    type="date"
                    class="w-[150px]"
                  />
                  <span>至</span>
                  <Input
                    v-model="scheduleForm.dateRange[1]"
                    type="date"
                    class="w-[150px]"
                  />
                </div>
              </div>
              <Button @click="handleCreateSchedule">
                <Plus class="mr-1 h-4 w-4" /> 添加排班
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent class="p-0">
            <div v-if="scheduleLoading" class="flex items-center justify-center py-12">
              <svg class="h-8 w-8 animate-spin text-primary" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
            </div>
            <Table v-else>
              <TableHeader>
                <TableRow>
                  <TableHead class="w-[60px]">ID</TableHead>
                  <TableHead class="w-[100px]">员工姓名</TableHead>
                  <TableHead class="w-[100px]">日期</TableHead>
                  <TableHead class="w-[80px]">班次类型</TableHead>
                  <TableHead class="w-[80px]">开始时间</TableHead>
                  <TableHead class="w-[80px]">结束时间</TableHead>
                  <TableHead class="w-[60px]">工时</TableHead>
                  <TableHead>备注</TableHead>
                  <TableHead class="w-[120px]">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow v-for="row in scheduleList" :key="row.id">
                  <TableCell>{{ row.id }}</TableCell>
                  <TableCell>{{ row.staffName }}</TableCell>
                  <TableCell>{{ row.date }}</TableCell>
                  <TableCell>
                    <Badge :variant="getShiftTypeType(row.shiftType)">
                      {{ getShiftTypeLabel(row.shiftType) }}
                    </Badge>
                  </TableCell>
                  <TableCell>{{ row.startTime }}</TableCell>
                  <TableCell>{{ row.endTime }}</TableCell>
                  <TableCell>{{ row.workHours }}</TableCell>
                  <TableCell class="max-w-[200px] truncate">{{ row.notes || '-' }}</TableCell>
                  <TableCell>
                    <div class="flex gap-1">
                      <Button variant="link" size="sm" @click="handleEditSchedule(row)">编辑</Button>
                      <Button variant="link" size="sm" class="text-red-600" @click="handleDeleteSchedule(row)">删除</Button>
                    </div>
                  </TableCell>
                </TableRow>
                <TableRow v-if="scheduleList.length === 0">
                  <TableCell colspan="9" class="text-center py-8 text-muted-foreground">
                    暂无数据
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="stats" class="space-y-4">
        <Card>
          <CardHeader>
            <CardTitle>考勤统计</CardTitle>
          </CardHeader>
          <CardContent>
            <div class="flex gap-4 mb-6">
              <div class="space-y-2">
                <label class="text-sm font-medium">统计月份</label>
                <Input
                  v-model="statsMonth"
                  type="month"
                  class="w-[180px]"
                  @change="fetchAttendanceStats"
                />
              </div>
            </div>

            <div v-if="statsLoading" class="flex items-center justify-center py-12">
              <svg class="h-8 w-8 animate-spin text-primary" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
            </div>
            <Table v-else>
              <TableHeader>
                <TableRow>
                  <TableHead>员工姓名</TableHead>
                  <TableHead>应出勤天数</TableHead>
                  <TableHead>实际出勤</TableHead>
                  <TableHead>请假天数</TableHead>
                  <TableHead>缺勤天数</TableHead>
                  <TableHead>迟到次数</TableHead>
                  <TableHead>早退次数</TableHead>
                  <TableHead>总工时</TableHead>
                  <TableHead>加班工时</TableHead>
                  <TableHead>出勤率</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow v-for="row in attendanceStatsList" :key="row.id">
                  <TableCell>{{ row.staffName }}</TableCell>
                  <TableCell>{{ row.totalDays }}</TableCell>
                  <TableCell>{{ row.attendanceDays }}</TableCell>
                  <TableCell>{{ row.leaveDays }}</TableCell>
                  <TableCell>{{ row.absentDays }}</TableCell>
                  <TableCell>{{ row.lateCount }}</TableCell>
                  <TableCell>{{ row.earlyLeaveCount }}</TableCell>
                  <TableCell>{{ row.totalWorkHours }}</TableCell>
                  <TableCell>{{ row.overtimeHours }}</TableCell>
                  <TableCell>
                    <div class="flex items-center gap-2">
                      <Progress :model-value="row.attendanceRate * 100" class="w-[100px]" />
                      <span class="text-sm">{{ (row.attendanceRate * 100).toFixed(0) }}%</span>
                    </div>
                  </TableCell>
                </TableRow>
                <TableRow v-if="attendanceStatsList.length === 0">
                  <TableCell colspan="10" class="text-center py-8 text-muted-foreground">
                    暂无数据
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </TabsContent>
    </Tabs>

    <Dialog v-model:open="leaveDialogVisible">
      <DialogContent class="max-w-[600px]">
        <DialogHeader>
          <DialogTitle>请假申请</DialogTitle>
        </DialogHeader>
        <div class="grid gap-4 py-4">
          <div class="grid grid-cols-4 items-center gap-4">
            <label class="text-right text-sm font-medium">员工</label>
            <Select v-model="leaveCreateForm.staffId">
              <SelectTrigger class="col-span-3">
                <SelectValue placeholder="请选择员工" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem v-for="staff in staffList" :key="staff.id" :value="staff.id">
                  {{ staff.name }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="grid grid-cols-4 items-center gap-4">
            <label class="text-right text-sm font-medium">请假类型</label>
            <Select v-model="leaveCreateForm.leaveType">
              <SelectTrigger class="col-span-3">
                <SelectValue placeholder="请选择类型" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem v-for="opt in leaveTypeOptions.filter(o => o.value)" :key="opt.value" :value="opt.value">
                  {{ opt.label }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="grid grid-cols-4 items-center gap-4">
            <label class="text-right text-sm font-medium">开始日期</label>
            <Input
              v-model="leaveCreateForm.startDate"
              type="date"
              class="col-span-3"
            />
          </div>
          <div class="grid grid-cols-4 items-center gap-4">
            <label class="text-right text-sm font-medium">结束日期</label>
            <Input
              v-model="leaveCreateForm.endDate"
              type="date"
              class="col-span-3"
            />
          </div>
          <div class="grid grid-cols-4 items-center gap-4">
            <label class="text-right text-sm font-medium">请假原因</label>
            <textarea
              v-model="leaveCreateForm.reason"
              class="col-span-3 flex min-h-[100px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              placeholder="请输入请假原因"
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="leaveDialogVisible = false">取消</Button>
          <Button @click="confirmCreateLeave">提交</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>

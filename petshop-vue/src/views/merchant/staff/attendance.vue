<template>
  <div class="attendance-container">
    <el-tabs v-model="activeTab" type="border-card">
      <el-tab-pane label="考勤记录" name="attendance">
        <el-card class="search-card">
          <el-form :model="attendanceForm" :inline="true">
            <el-form-item label="员工">
              <el-select v-model="attendanceForm.staffId" placeholder="请选择员工" clearable>
                <el-option
                  v-for="staff in staffList"
                  :key="staff.id"
                  :label="staff.name"
                  :value="staff.id"
                />
              </el-select>
            </el-form-item>
            <el-form-item label="日期范围">
              <el-date-picker
                v-model="attendanceForm.dateRange"
                type="daterange"
                range-separator="至"
                start-placeholder="开始日期"
                end-placeholder="结束日期"
                value-format="YYYY-MM-DD"
              />
            </el-form-item>
            <el-form-item label="状态">
              <el-select v-model="attendanceForm.status" placeholder="请选择状态" clearable>
                <el-option label="正常" value="normal" />
                <el-option label="迟到" value="late" />
                <el-option label="早退" value="early_leave" />
                <el-option label="缺勤" value="absent" />
                <el-option label="半天" value="half_day" />
              </el-select>
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="handleAttendanceSearch">
                <el-icon><Search /></el-icon>
                搜索
              </el-button>
              <el-button @click="handleAttendanceReset">
                <el-icon><Refresh /></el-icon>
                重置
              </el-button>
              <el-button type="success" @click="handleExportAttendance">
                <el-icon><Download /></el-icon>
                导出报表
              </el-button>
            </el-form-item>
          </el-form>
        </el-card>

        <el-card class="table-card">
          <el-table v-loading="attendanceLoading" :data="attendanceList" border stripe>
            <el-table-column prop="id" label="ID" width="80" />
            <el-table-column prop="staffName" label="员工姓名" width="120" />
            <el-table-column prop="date" label="日期" width="120" />
            <el-table-column prop="checkInTime" label="签到时间" width="160" />
            <el-table-column prop="checkOutTime" label="签退时间" width="160" />
            <el-table-column prop="workHours" label="工作时长" width="100">
              <template #default="{ row }">
                {{ row.workHours }}小时
              </template>
            </el-table-column>
            <el-table-column label="状态" width="100">
              <template #default="{ row }">
                <el-tag :type="getAttendanceStatusType(row.status)">
                  {{ getAttendanceStatusLabel(row.status) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="lateMinutes" label="迟到分钟" width="100" />
            <el-table-column prop="earlyLeaveMinutes" label="早退分钟" width="100" />
            <el-table-column prop="remarks" label="备注" width="200" show-overflow-tooltip />
          </el-table>

          <div class="pagination">
            <el-pagination
              v-model:current-page="attendancePagination.page"
              v-model:page-size="attendancePagination.pageSize"
              :total="attendancePagination.total"
              :page-sizes="[10, 20, 50, 100]"
              layout="total, sizes, prev, pager, next, jumper"
              @size-change="fetchAttendance"
              @current-change="fetchAttendance"
            />
          </div>
        </el-card>
      </el-tab-pane>

      <el-tab-pane label="请假管理" name="leave">
        <el-card class="search-card">
          <el-form :model="leaveForm" :inline="true">
            <el-form-item label="员工">
              <el-select v-model="leaveForm.staffId" placeholder="请选择员工" clearable>
                <el-option
                  v-for="staff in staffList"
                  :key="staff.id"
                  :label="staff.name"
                  :value="staff.id"
                />
              </el-select>
            </el-form-item>
            <el-form-item label="请假类型">
              <el-select v-model="leaveForm.leaveType" placeholder="请选择类型" clearable>
                <el-option label="病假" value="sick" />
                <el-option label="事假" value="personal" />
                <el-option label="年假" value="annual" />
                <el-option label="婚假" value="marriage" />
                <el-option label="产假" value="maternity" />
                <el-option label="陪产假" value="paternity" />
                <el-option label="丧假" value="bereavement" />
              </el-select>
            </el-form-item>
            <el-form-item label="审批状态">
              <el-select v-model="leaveForm.status" placeholder="请选择状态" clearable>
                <el-option label="待审批" value="pending" />
                <el-option label="已通过" value="approved" />
                <el-option label="已拒绝" value="rejected" />
              </el-select>
            </el-form-item>
            <el-form-item label="日期范围">
              <el-date-picker
                v-model="leaveForm.dateRange"
                type="daterange"
                range-separator="至"
                start-placeholder="开始日期"
                end-placeholder="结束日期"
                value-format="YYYY-MM-DD"
              />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="handleLeaveSearch">
                <el-icon><Search /></el-icon>
                搜索
              </el-button>
              <el-button @click="handleLeaveReset">
                <el-icon><Refresh /></el-icon>
                重置
              </el-button>
            </el-form-item>
          </el-form>
        </el-card>

        <el-card class="table-card">
          <div class="table-header">
            <el-button type="primary" @click="handleCreateLeave">
              <el-icon><Plus /></el-icon>
              申请请假
            </el-button>
          </div>

          <el-table v-loading="leaveLoading" :data="leaveList" border stripe>
            <el-table-column prop="id" label="ID" width="80" />
            <el-table-column prop="staffName" label="员工姓名" width="120" />
            <el-table-column label="请假类型" width="100">
              <template #default="{ row }">
                {{ getLeaveTypeLabel(row.leaveType) }}
              </template>
            </el-table-column>
            <el-table-column prop="startDate" label="开始日期" width="120" />
            <el-table-column prop="endDate" label="结束日期" width="120" />
            <el-table-column prop="days" label="天数" width="80" />
            <el-table-column prop="reason" label="请假原因" width="200" show-overflow-tooltip />
            <el-table-column label="审批状态" width="100">
              <template #default="{ row }">
                <el-tag :type="getLeaveStatusType(row.status)">
                  {{ getLeaveStatusLabel(row.status) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="approvedByName" label="审批人" width="120" />
            <el-table-column label="操作" width="200" fixed="right">
              <template #default="{ row }">
                <el-button link type="primary" @click="handleViewLeave(row)">详情</el-button>
                <el-button
                  v-if="row.status === 'pending'"
                  link
                  type="success"
                  @click="handleApproveLeave(row, true)"
                >
                  通过
                </el-button>
                <el-button
                  v-if="row.status === 'pending'"
                  link
                  type="danger"
                  @click="handleApproveLeave(row, false)"
                >
                  拒绝
                </el-button>
              </template>
            </el-table-column>
          </el-table>

          <div class="pagination">
            <el-pagination
              v-model:current-page="leavePagination.page"
              v-model:page-size="leavePagination.pageSize"
              :total="leavePagination.total"
              :page-sizes="[10, 20, 50, 100]"
              layout="total, sizes, prev, pager, next, jumper"
              @size-change="fetchLeave"
              @current-change="fetchLeave"
            />
          </div>
        </el-card>
      </el-tab-pane>

      <el-tab-pane label="排班管理" name="schedule">
        <el-card class="search-card">
          <el-form :model="scheduleForm" :inline="true">
            <el-form-item label="员工">
              <el-select v-model="scheduleForm.staffId" placeholder="请选择员工" clearable>
                <el-option
                  v-for="staff in staffList"
                  :key="staff.id"
                  :label="staff.name"
                  :value="staff.id"
                />
              </el-select>
            </el-form-item>
            <el-form-item label="日期范围">
              <el-date-picker
                v-model="scheduleForm.dateRange"
                type="daterange"
                range-separator="至"
                start-placeholder="开始日期"
                end-placeholder="结束日期"
                value-format="YYYY-MM-DD"
                @change="fetchSchedule"
              />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="handleCreateSchedule">
                <el-icon><Plus /></el-icon>
                添加排班
              </el-button>
            </el-form-item>
          </el-form>
        </el-card>

        <el-card class="table-card">
          <el-table v-loading="scheduleLoading" :data="scheduleList" border stripe>
            <el-table-column prop="id" label="ID" width="80" />
            <el-table-column prop="staffName" label="员工姓名" width="120" />
            <el-table-column prop="date" label="日期" width="120" />
            <el-table-column label="班次类型" width="100">
              <template #default="{ row }">
                <el-tag :type="getShiftTypeType(row.shiftType)">
                  {{ getShiftTypeLabel(row.shiftType) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="startTime" label="开始时间" width="100" />
            <el-table-column prop="endTime" label="结束时间" width="100" />
            <el-table-column prop="workHours" label="工时" width="80" />
            <el-table-column prop="notes" label="备注" width="200" show-overflow-tooltip />
            <el-table-column label="操作" width="150" fixed="right">
              <template #default="{ row }">
                <el-button link type="primary" @click="handleEditSchedule(row)">编辑</el-button>
                <el-button link type="danger" @click="handleDeleteSchedule(row)">删除</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-tab-pane>

      <el-tab-pane label="考勤统计" name="stats">
        <el-card>
          <el-form :inline="true">
            <el-form-item label="统计月份">
              <el-date-picker
                v-model="statsMonth"
                type="month"
                placeholder="选择月份"
                value-format="YYYY-MM"
                @change="fetchAttendanceStats"
              />
            </el-form-item>
          </el-form>

          <el-table v-loading="statsLoading" :data="attendanceStatsList" border stripe>
            <el-table-column prop="staffName" label="员工姓名" width="120" />
            <el-table-column prop="totalDays" label="应出勤天数" width="100" />
            <el-table-column prop="attendanceDays" label="实际出勤" width="100" />
            <el-table-column prop="leaveDays" label="请假天数" width="100" />
            <el-table-column prop="absentDays" label="缺勤天数" width="100" />
            <el-table-column prop="lateCount" label="迟到次数" width="100" />
            <el-table-column prop="earlyLeaveCount" label="早退次数" width="100" />
            <el-table-column prop="totalWorkHours" label="总工时" width="100" />
            <el-table-column prop="overtimeHours" label="加班工时" width="100" />
            <el-table-column label="出勤率" width="100">
              <template #default="{ row }">
                <el-progress :percentage="row.attendanceRate * 100" :status="row.attendanceRate >= 0.9 ? 'success' : 'exception'" />
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-tab-pane>
    </el-tabs>

    <el-dialog v-model="leaveDialogVisible" title="请假申请" width="600px">
      <el-form :model="leaveCreateForm" label-width="100px">
        <el-form-item label="员工">
          <el-select v-model="leaveCreateForm.staffId" placeholder="请选择员工" style="width: 100%">
            <el-option
              v-for="staff in staffList"
              :key="staff.id"
              :label="staff.name"
              :value="staff.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="请假类型">
          <el-select v-model="leaveCreateForm.leaveType" placeholder="请选择类型" style="width: 100%">
            <el-option label="病假" value="sick" />
            <el-option label="事假" value="personal" />
            <el-option label="年假" value="annual" />
            <el-option label="婚假" value="marriage" />
            <el-option label="产假" value="maternity" />
            <el-option label="陪产假" value="paternity" />
            <el-option label="丧假" value="bereavement" />
          </el-select>
        </el-form-item>
        <el-form-item label="开始日期">
          <el-date-picker
            v-model="leaveCreateForm.startDate"
            type="date"
            placeholder="选择开始日期"
            value-format="YYYY-MM-DD"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="结束日期">
          <el-date-picker
            v-model="leaveCreateForm.endDate"
            type="date"
            placeholder="选择结束日期"
            value-format="YYYY-MM-DD"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="请假原因">
          <el-input v-model="leaveCreateForm.reason" type="textarea" :rows="4" placeholder="请输入请假原因" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="leaveDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="confirmCreateLeave">提交</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Refresh, Plus, Download } from '@element-plus/icons-vue'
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
    ElMessage.error('获取员工列表失败')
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
    ElMessage.error('获取考勤记录失败')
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
    ElMessage.error('获取请假记录失败')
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
    ElMessage.error('获取排班记录失败')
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
    ElMessage.error('获取考勤统计失败')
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
    ElMessage.warning('请填写完整信息')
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
    ElMessage.success('申请成功')
    leaveDialogVisible.value = false
    fetchLeave()
  } catch (error) {
    ElMessage.error('申请失败')
  }
}

const handleViewLeave = (row: any) => {
  ElMessageBox.alert(`
    <div>员工：${row.staffName}</div>
    <div>类型：${getLeaveTypeLabel(row.leaveType)}</div>
    <div>时间：${row.startDate} 至 ${row.endDate} (${row.days}天)</div>
    <div>原因：${row.reason}</div>
    <div>状态：${getLeaveStatusLabel(row.status)}</div>
    <div>审批人：${row.approvedByName || '-'}</div>
  `, '请假详情', {
    dangerouslyUseHTMLString: true
  })
}

const handleApproveLeave = async (row: any, approved: boolean) => {
  if (!approved) {
    const reason = await ElMessageBox.prompt('请输入拒绝原因', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消'
    }).catch(() => null)
    if (!reason) return
    await approveLeave(row.id, { approved: false, rejectionReason: reason.value })
  } else {
    await approveLeave(row.id, { approved: true })
  }
  ElMessage.success('操作成功')
  fetchLeave()
}

const handleCreateSchedule = () => {
  ElMessage.info('排班功能需要跳转到排班编辑页面')
}

const handleEditSchedule = (row: any) => {
  ElMessage.info('编辑排班功能')
}

const handleDeleteSchedule = async (row: any) => {
  try {
    await ElMessageBox.confirm('确定要删除该排班记录吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    await deleteSchedule(row.id)
    ElMessage.success('删除成功')
    fetchSchedule()
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败')
    }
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
    ElMessage.success('导出成功')
  } catch (error) {
    ElMessage.error('导出失败')
  }
}

const getAttendanceStatusType = (status: string) => {
  const map: Record<string, string> = {
    normal: 'success',
    late: 'warning',
    early_leave: 'warning',
    absent: 'danger',
    half_day: 'info'
  }
  return map[status] || ''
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
    rejected: 'danger'
  }
  return map[status] || ''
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
    afternoon: '',
    night: 'warning',
    full_day: 'success',
    rest: 'info'
  }
  return map[type] || ''
}

onMounted(() => {
  fetchStaffList()
  fetchAttendance()
  fetchAttendanceStats()
})
</script>

<style scoped lang="scss">
.attendance-container {
  padding: 20px;

  .search-card {
    margin-bottom: 20px;

    .el-form {
      .el-form-item {
        margin-bottom: 0;
        margin-right: 20px;
      }
    }
  }

  .table-card {
    .table-header {
      margin-bottom: 20px;
    }

    .pagination {
      margin-top: 20px;
      display: flex;
      justify-content: flex-end;
    }
  }
}
</style>

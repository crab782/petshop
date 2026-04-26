import request from '@/utils/request'

/**
 * 考勤记录
 */
export interface Attendance {
  id: number
  staffId: number
  staffName: string
  merchantId: number
  date: string
  checkInTime?: string
  checkOutTime?: string
  workHours: number
  status: 'normal' | 'late' | 'early_leave' | 'absent' | 'half_day'
  lateMinutes?: number
  earlyLeaveMinutes?: number
  remarks?: string
  createdAt: string
  updatedAt: string
}

/**
 * 请假记录
 */
export interface Leave {
  id: number
  staffId: number
  staffName: string
  merchantId: number
  leaveType: 'sick' | 'personal' | 'annual' | 'marriage' | 'maternity' | 'paternity' | 'bereavement'
  startDate: string
  endDate: string
  days: number
  reason: string
  status: 'pending' | 'approved' | 'rejected'
  approvedBy?: number
  approvedByName?: string
  approvedAt?: string
  rejectedBy?: number
  rejectedByName?: string
  rejectedAt?: string
  rejectionReason?: string
  attachment?: string[]
  createdAt: string
  updatedAt: string
}

/**
 * 排班记录
 */
export interface Schedule {
  id: number
  staffId: number
  staffName: string
  merchantId: number
  date: string
  shiftType: 'morning' | 'afternoon' | 'night' | 'full_day' | 'rest'
  startTime?: string
  endTime?: string
  workHours: number
  notes?: string
  createdAt: string
  updatedAt: string
}

/**
 * 考勤统计
 */
export interface AttendanceStats {
  staffId: number
  staffName: string
  month: string
  totalDays: number
  attendanceDays: number
  leaveDays: number
  absentDays: number
  lateCount: number
  earlyLeaveCount: number
  totalWorkHours: number
  overtimeHours: number
  attendanceRate: number
}

/**
 * 考勤列表请求参数
 */
export interface AttendanceListParams {
  page: number
  pageSize: number
  staffId?: number
  startDate?: string
  endDate?: string
  status?: 'normal' | 'late' | 'early_leave' | 'absent' | 'half_day'
}

/**
 * 请假列表请求参数
 */
export interface LeaveListParams {
  page: number
  pageSize: number
  staffId?: number
  leaveType?: string
  status?: 'pending' | 'approved' | 'rejected'
  startDate?: string
  endDate?: string
}

/**
 * 请假申请
 */
export interface LeaveCreateRequest {
  staffId: number
  leaveType: 'sick' | 'personal' | 'annual' | 'marriage' | 'maternity' | 'paternity' | 'bereavement'
  startDate: string
  endDate: string
  reason: string
  attachment?: string[]
}

/**
 * 请假审批
 */
export interface LeaveApproveRequest {
  approved: boolean
  rejectionReason?: string
}

/**
 * 排班列表请求参数
 */
export interface ScheduleListParams {
  startDate: string
  endDate: string
  staffId?: number
}

/**
 * 创建排班
 */
export interface ScheduleCreateRequest {
  staffId: number
  date: string
  shiftType: 'morning' | 'afternoon' | 'night' | 'full_day' | 'rest'
  startTime?: string
  endTime?: string
  notes?: string
}

/**
 * 批量创建排班
 */
export interface BatchScheduleCreateRequest {
  staffId: number
  schedules: {
    date: string
    shiftType: string
    startTime?: string
    endTime?: string
    notes?: string
  }[]
}

/**
 * 获取考勤列表
 */
export function getAttendanceList(params: AttendanceListParams) {
  return request.get<{ records: Attendance[]; total: number }>('/api/merchant/attendance', { params })
}

/**
 * 获取考勤详情
 */
export function getAttendanceDetail(id: number) {
  return request.get<Attendance>(`/api/merchant/attendance/${id}`)
}

/**
 * 打卡
 */
export function checkIn(data: { staffId: number; type: 'check_in' | 'check_out' }) {
  return request.post<Attendance>('/api/merchant/attendance/check', data)
}

/**
 * 更新考勤记录
 */
export function updateAttendance(id: number, data: { remarks?: string; status?: string }) {
  return request.put<Attendance>(`/api/merchant/attendance/${id}`, data)
}

/**
 * 获取请假列表
 */
export function getLeaveList(params: LeaveListParams) {
  return request.get<{ records: Leave[]; total: number }>('/api/merchant/leaves', { params })
}

/**
 * 获取请假详情
 */
export function getLeaveDetail(id: number) {
  return request.get<Leave>(`/api/merchant/leaves/${id}`)
}

/**
 * 申请请假
 */
export function createLeave(data: LeaveCreateRequest) {
  return request.post<{ id: number }>('/api/merchant/leaves', data)
}

/**
 * 审批请假
 */
export function approveLeave(id: number, data: LeaveApproveRequest) {
  return request.post<Leave>(`/api/merchant/leaves/${id}/approve`, data)
}

/**
 * 取消请假
 */
export function cancelLeave(id: number) {
  return request.post(`/api/merchant/leaves/${id}/cancel`)
}

/**
 * 获取排班列表
 */
export function getScheduleList(params: ScheduleListParams) {
  return request.get<Schedule[]>('/api/merchant/schedules', { params })
}

/**
 * 创建排班
 */
export function createSchedule(data: ScheduleCreateRequest) {
  return request.post<{ id: number }>('/api/merchant/schedules', data)
}

/**
 * 批量创建排班
 */
export function batchCreateSchedules(data: BatchScheduleCreateRequest) {
  return request.post<Schedule[]>('/api/merchant/schedules/batch', data)
}

/**
 * 更新排班
 */
export function updateSchedule(id: number, data: Partial<ScheduleCreateRequest>) {
  return request.put<Schedule>(`/api/merchant/schedules/${id}`, data)
}

/**
 * 删除排班
 */
export function deleteSchedule(id: number) {
  return request.delete(`/api/merchant/schedules/${id}`)
}

/**
 * 获取考勤统计
 */
export function getAttendanceStats(month: string, staffId?: number) {
  return request.get<AttendanceStats[]>('/api/merchant/attendance/stats', { params: { month, staffId } })
}

/**
 * 导出考勤报表
 */
export function exportAttendanceReport(month: string) {
  return request.get<Blob>('/api/merchant/attendance/export', {
    params: { month },
    responseType: 'blob'
  })
}

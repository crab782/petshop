import request from '@/api/request'

// ==================== 类型定义 ====================

/**
 * 会议室状态
 */
export type MeetingRoomStatus = 'available' | 'occupied' | 'maintenance' | 'disabled'

/**
 * 会议状态
 */
export type MeetingStatus = 'scheduled' | 'in_progress' | 'completed' | 'cancelled'

/**
 * 会议类型
 */
export type MeetingType = 'internal' | 'external' | 'training' | 'interview' | 'video' | 'other'

/**
 * 会议室信息
 */
export interface MeetingRoom {
  id: number
  name: string
  code: string
  location: string
  capacity: number
  status: MeetingRoomStatus
  statusName: string
  facilities: string[]
  description?: string
  imageUrl?: string
  bookableTimeSlots?: TimeSlot[]
  createdAt: string
  updatedAt: string
}

/**
 * 时间段
 */
export interface TimeSlot {
  startTime: string
  endTime: string
}

/**
 * 会议信息
 */
export interface Meeting {
  id: number
  roomId: number
  roomName: string
  theme: string
  type: MeetingType
  typeName: string
  content?: string
  organizerId: number
  organizerName: string
  organizerDepartment?: string
  participantIds: number[]
  participantNames: string[]
  participantDepartments?: string[]
  attendeeCount: number
  startTime: string
  endTime: string
  status: MeetingStatus
  statusName: string
  checkInCount: number
  checkInRate: number
  summary?: string
  attachments?: MeetingAttachment[]
  createdAt: string
  updatedAt: string
}

/**
 * 会议附件
 */
export interface MeetingAttachment {
  id: number
  name: string
  url: string
  size: number
  type: string
  uploadedAt: string
}

/**
 * 会议签到记录
 */
export interface MeetingCheckIn {
  id: number
  meetingId: number
  participantId: number
  participantName: string
  participantDepartment?: string
  checkInTime: string
  checkInType: 'qr_code' | 'manual' | 'face_recognition'
  status: 'present' | 'late' | 'absent' | 'leave_early'
  notes?: string
}

/**
 * 会议室预订记录
 */
export interface MeetingRoomBooking {
  id: number
  roomId: number
  roomName: string
  meetingId?: number
  meetingTheme?: string
  organizerId: number
  organizerName: string
  startTime: string
  endTime: string
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled'
  createdAt: string
}

// ==================== 查询参数类型 ====================

export interface MeetingRoomQuery {
  page?: number
  pageSize?: number
  status?: string
  capacity?: number
  keyword?: string
}

export interface MeetingQuery {
  page?: number
  pageSize?: number
  roomId?: number
  organizerId?: number
  status?: string
  type?: string
  startDate?: string
  endDate?: string
  keyword?: string
}

export interface BookingQuery {
  page?: number
  pageSize?: number
  roomId?: number
  status?: string
  startDate?: string
  endDate?: string
}

export interface CheckInQuery {
  page?: number
  pageSize?: number
  status?: string
  keyword?: string
}

// ==================== 响应类型 ====================

export interface MeetingRoomListResponse {
  total: number
  data: MeetingRoom[]
  totalPages: number
  pageSize: number
  page: number
}

export interface MeetingListResponse {
  total: number
  data: Meeting[]
  totalPages: number
  pageSize: number
  page: number
}

export interface BookingListResponse {
  total: number
  data: MeetingRoomBooking[]
  totalPages: number
  pageSize: number
  page: number
}

export interface CheckInListResponse {
  total: number
  data: MeetingCheckIn[]
  totalPages: number
  pageSize: number
  page: number
}

export interface MeetingStats {
  totalMeetings: number
  completedMeetings: number
  cancelledMeetings: number
  totalAttendees: number
  avgAttendees: number
  checkInRate: number
  roomUsageRate: number
  typeDistribution: {
    type: string
    typeName: string
    count: number
    percentage: number
  }[]
  roomStats: {
    roomId: number
    roomName: string
    bookingCount: number
    usageHours: number
    usageRate: number
  }[]
}

// ==================== 会议室管理 API ====================

/**
 * 获取会议室列表
 * @param params 查询参数
 * @returns 会议室列表和分页信息
 */
export const getMeetingRoomList = (params?: MeetingRoomQuery) => {
  return request.get<MeetingRoomListResponse>('/api/admin/oa/meeting-rooms', { params })
}

/**
 * 获取会议室详情
 * @param id 会议室 ID
 * @returns 会议室详情
 */
export const getMeetingRoomDetail = (id: number) => {
  return request.get<MeetingRoom>(`/api/admin/oa/meeting-rooms/${id}`)
}

/**
 * 创建会议室
 * @param data 会议室信息
 * @returns 创建后的会议室
 */
export const createMeetingRoom = (data: {
  name: string
  code: string
  location: string
  capacity: number
  facilities: string[]
  description?: string
  imageUrl?: string
}) => {
  return request.post<MeetingRoom>('/api/admin/oa/meeting-rooms', data)
}

/**
 * 更新会议室
 * @param id 会议室 ID
 * @param data 会议室信息
 * @returns 更新后的会议室
 */
export const updateMeetingRoom = (id: number, data: Partial<MeetingRoom>) => {
  return request.put<MeetingRoom>(`/api/admin/oa/meeting-rooms/${id}`, data)
}

/**
 * 删除会议室
 * @param id 会议室 ID
 */
export const deleteMeetingRoom = (id: number) => {
  return request.delete(`/api/admin/oa/meeting-rooms/${id}`)
}

/**
 * 更新会议室状态
 * @param id 会议室 ID
 * @param status 状态
 */
export const updateMeetingRoomStatus = (id: number, status: MeetingRoomStatus) => {
  return request.put(`/api/admin/oa/meeting-rooms/${id}/status`, { status })
}

/**
 * 获取会议室可用时间段
 * @param id 会议室 ID
 * @param date 日期
 * @returns 可用时间段列表
 */
export const getAvailableTimeSlots = (id: number, date: string) => {
  return request.get<TimeSlot[]>(`/api/admin/oa/meeting-rooms/${id}/available-slots`, {
    params: { date }
  })
}

/**
 * 获取会议室预订记录
 * @param id 会议室 ID
 * @param params 查询参数
 * @returns 预订记录列表
 */
export const getRoomBookings = (id: number, params?: BookingQuery) => {
  return request.get<BookingListResponse>(`/api/admin/oa/meeting-rooms/${id}/bookings`, { params })
}

// ==================== 会议管理 API ====================

/**
 * 获取会议列表
 * @param params 查询参数
 * @returns 会议列表和分页信息
 */
export const getMeetingList = (params?: MeetingQuery) => {
  return request.get<MeetingListResponse>('/api/admin/oa/meetings', { params })
}

/**
 * 获取会议详情
 * @param id 会议 ID
 * @returns 会议详情
 */
export const getMeetingDetail = (id: number) => {
  return request.get<Meeting>(`/api/admin/oa/meetings/${id}`)
}

/**
 * 创建会议
 * @param data 会议信息
 * @returns 创建后的会议
 */
export const createMeeting = (data: {
  roomId: number
  theme: string
  type?: string
  content?: string
  startTime: string
  endTime: string
  participantIds: number[]
  attachments?: { name: string; url: string; size: number; type: string }[]
}) => {
  return request.post<Meeting>('/api/admin/oa/meetings', data)
}

/**
 * 更新会议
 * @param id 会议 ID
 * @param data 会议信息
 * @returns 更新后的会议
 */
export const updateMeeting = (id: number, data: Partial<Meeting>) => {
  return request.put<Meeting>(`/api/admin/oa/meetings/${id}`, data)
}

/**
 * 取消会议
 * @param id 会议 ID
 * @param reason 取消原因
 */
export const cancelMeeting = (id: number, reason: string) => {
  return request.post(`/api/admin/oa/meetings/${id}/cancel`, { reason })
}

/**
 * 更新会议纪要
 * @param id 会议 ID
 * @param summary 会议纪要
 */
export const updateMeetingSummary = (id: number, summary: string) => {
  return request.put(`/api/admin/oa/meetings/${id}/summary`, { summary })
}

/**
 * 会议签到
 * @param meetingId 会议 ID
 * @param data 签到信息
 */
export const checkIn = (meetingId: number, data: {
  participantId: number
  checkInType?: string
}) => {
  return request.post(`/api/admin/oa/meetings/${meetingId}/check-in`, data)
}

/**
 * 获取签到记录
 * @param meetingId 会议 ID
 * @param params 查询参数
 * @returns 签到记录列表
 */
export const getCheckInRecords = (meetingId: number, params?: CheckInQuery) => {
  return request.get<CheckInListResponse>(`/api/admin/oa/meetings/${meetingId}/check-ins`, { params })
}

/**
 * 批量签到
 * @param meetingId 会议 ID
 * @param participantIds 参与者 ID 列表
 */
export const batchCheckIn = (meetingId: number, participantIds: number[]) => {
  return request.post(`/api/admin/oa/meetings/${meetingId}/batch-check-in`, { participantIds })
}

/**
 * 获取会议统计
 * @returns 会议统计数据
 */
export const getMeetingStats = () => {
  return request.get<MeetingStats>('/api/admin/oa/meetings/stats')
}

/**
 * 发送会议提醒
 * @param meetingId 会议 ID
 * @param data 提醒信息
 */
export const sendMeetingReminder = (meetingId: number, data: {
  channel: 'sms' | 'email' | 'wechat' | 'system'
  content?: string
  sendTime?: string
}) => {
  return request.post(`/api/admin/oa/meetings/${meetingId}/reminder`, data)
}

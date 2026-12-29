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
 * 会议室预订
 */
export interface MeetingRoomBooking {
  id: number
  roomId: number
  roomName: string
  bookerId: number
  bookerName: string
  purpose: string
  startTime: string
  endTime: string
  participantCount: number
  status: 'pending' | 'confirmed' | 'cancelled'
  createdAt: string
}

/**
 * 会议签到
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
}

/**
 * 会议纪要
 */
export interface MeetingMinutes {
  id: number
  meetingId: number
  content: string
  decisions?: string[]
  actionItems?: ActionItem[]
  recorderId: number
  recorderName: string
  createdAt: string
  updatedAt: string
}

/**
 * 行动项
 */
export interface ActionItem {
  id: number
  description: string
  assigneeId: number
  assigneeName: string
  deadline: string
  status: 'pending' | 'in_progress' | 'completed'
  completedAt?: string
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
  type?: string
  status?: string
  organizerId?: number
  participantId?: number
  startDate?: string
  endDate?: string
  keyword?: string
}

export interface BookingQuery {
  page?: number
  pageSize?: number
  roomId?: number
  bookerId?: number
  status?: string
  startDate?: string
  endDate?: string
}

export interface CheckInQuery {
  page?: number
  pageSize?: number
  status?: string
  checkInType?: string
}

export interface MeetingListParams {
  page?: number
  pageSize?: number
  type?: string
  status?: string
  roomId?: number
  startDate?: string
  endDate?: string
  keyword?: string
}

export interface MeetingCreateData {
  roomId: number
  theme: string
  type: string
  content?: string
  startTime: string
  endTime: string
  participantIds: number[]
  attachments?: { name: string; url: string; size: number; type: string }[]
}

export interface MeetingUpdateData {
  theme?: string
  type?: string
  content?: string
  startTime?: string
  endTime?: string
  participantIds?: number[]
  summary?: string
}

export interface RoomBookingData {
  roomId: number
  purpose: string
  startTime: string
  endTime: string
  participantCount?: number
}

export interface MeetingMinutesData {
  content: string
  decisions?: string[]
  actionItems?: { description: string; assigneeId: number; deadline: string }[]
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

export interface RoomAvailability {
  roomId: number
  roomName: string
  available: boolean
  availableSlots: TimeSlot[]
  bookedSlots: TimeSlot[]
}

// ==================== 会议室管理 API ====================

/**
 * 获取会议室列表
 * @param params 查询参数
 * @returns 会议室列表和分页信息
 */
export const getMeetingRoomList = (params?: MeetingRoomQuery) => {
  return request.get<MeetingRoomListResponse>('/api/merchant/oa/meeting-rooms', { params })
}

/**
 * 获取会议室详情
 * @param id 会议室 ID
 * @returns 会议室详情
 */
export const getMeetingRoomDetail = (id: number) => {
  return request.get<MeetingRoom>(`/api/merchant/oa/meeting-rooms/${id}`)
}

/**
 * 检查会议室可用性
 * @param id 会议室 ID
 * @param startTime 开始时间
 * @param endTime 结束时间
 * @returns 可用性信息
 */
export const checkRoomAvailability = (id: number, startTime: string, endTime: string) => {
  return request.get<RoomAvailability>(`/api/merchant/oa/meeting-rooms/${id}/availability`, {
    params: { startTime, endTime }
  })
}

/**
 * 获取可用会议室列表
 * @param startTime 开始时间
 * @param endTime 结束时间
 * @param capacity 所需容量
 * @returns 可用会议室列表
 */
export const getAvailableRooms = (startTime: string, endTime: string, capacity?: number) => {
  return request.get<MeetingRoom[]>('/api/merchant/oa/meeting-rooms/available', {
    params: { startTime, endTime, capacity }
  })
}

// ==================== 会议管理 API ====================

/**
 * 创建会议
 * @param data 会议信息
 * @returns 创建后的会议
 */
export const createMeeting = (data: MeetingCreateData) => {
  return request.post<Meeting>('/api/merchant/oa/meetings', data)
}

/**
 * 获取会议列表
 * @param params 查询参数
 * @returns 会议列表和分页信息
 */
export const getMeetingList = (params?: MeetingListParams) => {
  return request.get<MeetingListResponse>('/api/merchant/oa/meetings', { params })
}

/**
 * 获取会议详情
 * @param id 会议 ID
 * @returns 会议详情
 */
export const getMeetingDetail = (id: number) => {
  return request.get<Meeting>(`/api/merchant/oa/meetings/${id}`)
}

/**
 * 更新会议
 * @param id 会议 ID
 * @param data 会议信息
 * @returns 更新后的会议
 */
export const updateMeeting = (id: number, data: MeetingUpdateData) => {
  return request.put<Meeting>(`/api/merchant/oa/meetings/${id}`, data)
}

/**
 * 取消会议
 * @param id 会议 ID
 * @returns 操作结果
 */
export const cancelMeeting = (id: number) => {
  return request.delete(`/api/merchant/oa/meetings/${id}`)
}

/**
 * 获取我的会议列表
 * @param params 查询参数
 * @returns 会议列表
 */
export const getMyMeetings = (params?: MeetingListParams) => {
  return request.get<MeetingListResponse>('/api/merchant/oa/meetings/my', { params })
}

/**
 * 获取我组织的会议列表
 * @param params 查询参数
 * @returns 会议列表
 */
export const getOrganizedMeetings = (params?: MeetingListParams) => {
  return request.get<MeetingListResponse>('/api/merchant/oa/meetings/organized', { params })
}

/**
 * 获取我参与的会议列表
 * @param params 查询参数
 * @returns 会议列表
 */
export const getParticipatedMeetings = (params?: MeetingListParams) => {
  return request.get<MeetingListResponse>('/api/merchant/oa/meetings/participated', { params })
}

/**
 * 获取即将开始的会议
 * @param minutes 提前多少分钟
 * @returns 会议列表
 */
export const getUpcomingMeetings = (minutes: number = 30) => {
  return request.get<Meeting[]>('/api/merchant/oa/meetings/upcoming', {
    params: { minutes }
  })
}

// ==================== 会议预订 API ====================

/**
 * 预订会议室
 * @param data 预订信息
 * @returns 创建后的预订
 */
export const bookMeetingRoom = (data: RoomBookingData) => {
  return request.post<MeetingRoomBooking>('/api/merchant/oa/meeting-rooms/bookings', data)
}

/**
 * 获取预订列表
 * @param params 查询参数
 * @returns 预订列表
 */
export const getBookingList = (params?: BookingQuery) => {
  return request.get<BookingListResponse>('/api/merchant/oa/meeting-rooms/bookings', { params })
}

/**
 * 取消预订
 * @param bookingId 预订 ID
 * @returns 操作结果
 */
export const cancelBooking = (bookingId: number) => {
  return request.delete(`/api/merchant/oa/meeting-rooms/bookings/${bookingId}`)
}

/**
 * 确认预订
 * @param bookingId 预订 ID
 * @returns 操作结果
 */
export const confirmBooking = (bookingId: number) => {
  return request.post(`/api/merchant/oa/meeting-rooms/bookings/${bookingId}/confirm`)
}

// ==================== 会议签到 API ====================

/**
 * 会议签到
 * @param meetingId 会议 ID
 * @returns 操作结果
 */
export const checkIn = (meetingId: number) => {
  return request.post(`/api/merchant/oa/meetings/${meetingId}/check-in`)
}

/**
 * 会议签退
 * @param meetingId 会议 ID
 * @returns 操作结果
 */
export const checkOut = (meetingId: number) => {
  return request.post(`/api/merchant/oa/meetings/${meetingId}/check-out`)
}

/**
 * 获取签到列表
 * @param meetingId 会议 ID
 * @param params 查询参数
 * @returns 签到列表
 */
export const getCheckInList = (meetingId: number, params?: CheckInQuery) => {
  return request.get<CheckInListResponse>(`/api/merchant/oa/meetings/${meetingId}/check-ins`, { params })
}

/**
 * 获取我的签到记录
 * @param meetingId 会议 ID
 * @returns 签到记录
 */
export const getMyCheckIn = (meetingId: number) => {
  return request.get<MeetingCheckIn>(`/api/merchant/oa/meetings/${meetingId}/my-check-in`)
}

// ==================== 会议纪要 API ====================

/**
 * 添加会议纪要
 * @param meetingId 会议 ID
 * @param data 会议纪要
 * @returns 创建后的纪要
 */
export const addMeetingMinutes = (meetingId: number, data: MeetingMinutesData) => {
  return request.post<MeetingMinutes>(`/api/merchant/oa/meetings/${meetingId}/minutes`, data)
}

/**
 * 获取会议纪要
 * @param meetingId 会议 ID
 * @returns 会议纪要
 */
export const getMeetingMinutes = (meetingId: number) => {
  return request.get<MeetingMinutes>(`/api/merchant/oa/meetings/${meetingId}/minutes`)
}

/**
 * 更新会议纪要
 * @param meetingId 会议 ID
 * @param data 会议纪要
 * @returns 更新后的纪要
 */
export const updateMeetingMinutes = (meetingId: number, data: Partial<MeetingMinutesData>) => {
  return request.put<MeetingMinutes>(`/api/merchant/oa/meetings/${meetingId}/minutes`, data)
}

// ==================== 会议统计 API ====================

/**
 * 获取会议统计
 * @param params 查询参数
 * @returns 统计数据
 */
export const getMeetingStats = (params?: { startDate?: string; endDate?: string }) => {
  return request.get<MeetingStats>('/api/merchant/oa/meetings/stats', { params })
}

/**
 * 获取会议室使用统计
 * @param params 查询参数
 * @returns 统计数据
 */
export const getRoomUsageStats = (params?: { startDate?: string; endDate?: string }) => {
  return request.get<MeetingRoom[]>('/api/merchant/oa/meeting-rooms/usage-stats', { params })
}

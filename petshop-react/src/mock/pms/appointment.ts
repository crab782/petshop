import type { Appointment, CalendarAppointment, QueueInfo, AppointmentStats } from '@/api/merchant/pms/appointment'

/**
 * Mock 预约数据
 */
export const mockAppointments: Appointment[] = [
  {
    id: 1,
    userId: 1001,
    userName: '张三',
    userPhone: '13800138001',
    petId: 101,
    petName: '豆豆',
    serviceItemId: 1,
    serviceItemName: '宠物洗澡',
    technicianId: 1,
    technicianName: '张技师',
    appointmentTime: '2024-01-15 10:00:00',
    duration: 60,
    status: 'confirmed',
    source: 'online',
    totalPrice: 198.00,
    queueNumber: 1,
    remark: '第一次来，请多关照',
    createdAt: '2024-01-14 09:00:00',
    updatedAt: '2024-01-14 18:00:00'
  },
  {
    id: 2,
    userId: 1002,
    userName: '李四',
    userPhone: '13800138002',
    petId: 102,
    petName: '咪咪',
    serviceItemId: 2,
    serviceItemName: '宠物美容',
    technicianId: 2,
    technicianName: '李技师',
    appointmentTime: '2024-01-15 11:00:00',
    duration: 90,
    status: 'pending',
    source: 'phone',
    totalPrice: 298.00,
    remark: '需要修毛',
    createdAt: '2024-01-14 10:00:00',
    updatedAt: '2024-01-14 10:00:00'
  },
  {
    id: 3,
    userId: 1003,
    userName: '王五',
    userPhone: '13800138003',
    petId: 103,
    petName: '旺财',
    serviceItemId: 3,
    serviceItemName: '宠物医疗',
    veterinarianId: 3,
    veterinarianName: '王兽医',
    appointmentTime: '2024-01-15 14:00:00',
    duration: 120,
    status: 'checked_in',
    source: 'offline',
    totalPrice: 500.00,
    queueNumber: 2,
    remark: '疫苗注射',
    createdAt: '2024-01-14 11:00:00',
    updatedAt: '2024-01-15 09:00:00'
  },
  {
    id: 4,
    userId: 1004,
    userName: '赵六',
    userPhone: '13800138004',
    petId: 104,
    petName: '小白',
    serviceItemId: 1,
    serviceItemName: '宠物洗澡',
    technicianId: 1,
    technicianName: '张技师',
    appointmentTime: '2024-01-15 15:00:00',
    duration: 60,
    status: 'in_service',
    source: 'online',
    totalPrice: 198.00,
    queueNumber: 3,
    createdAt: '2024-01-14 12:00:00',
    updatedAt: '2024-01-15 10:00:00'
  },
  {
    id: 5,
    userId: 1005,
    userName: '钱七',
    userPhone: '13800138005',
    petId: 105,
    petName: '小黑',
    serviceItemId: 4,
    serviceItemName: '宠物寄养',
    appointmentTime: '2024-01-15 16:00:00',
    duration: 1440,
    status: 'completed',
    source: 'online',
    totalPrice: 380.00,
    remark: '寄养 7 天',
    createdAt: '2024-01-10 09:00:00',
    updatedAt: '2024-01-15 16:00:00'
  },
  {
    id: 6,
    userId: 1006,
    userName: '孙八',
    userPhone: '13800138006',
    petId: 106,
    petName: '花花',
    serviceItemId: 2,
    serviceItemName: '宠物美容',
    appointmentTime: '2024-01-16 10:00:00',
    duration: 90,
    status: 'pending',
    source: 'online',
    totalPrice: 298.00,
    createdAt: '2024-01-15 09:00:00',
    updatedAt: '2024-01-15 09:00:00'
  },
  {
    id: 7,
    userId: 1007,
    userName: '周九',
    userPhone: '13800138007',
    petId: 107,
    petName: '乐乐',
    serviceItemId: 1,
    serviceItemName: '宠物洗澡',
    technicianId: 2,
    technicianName: '李技师',
    appointmentTime: '2024-01-16 11:00:00',
    duration: 60,
    status: 'cancelled',
    source: 'phone',
    totalPrice: 198.00,
    cancelReason: '客户临时有事',
    createdAt: '2024-01-15 10:00:00',
    updatedAt: '2024-01-15 10:30:00'
  }
]

/**
 * Mock 日历数据
 */
export const mockCalendarAppointments: CalendarAppointment[] = [
  {
    id: 1,
    userName: '张三',
    petName: '豆豆',
    serviceItemName: '宠物洗澡',
    appointmentTime: '2024-01-15 10:00:00',
    status: 'confirmed',
    technicianName: '张技师'
  },
  {
    id: 2,
    userName: '李四',
    petName: '咪咪',
    serviceItemName: '宠物美容',
    appointmentTime: '2024-01-15 11:00:00',
    status: 'pending',
    technicianName: '李技师'
  },
  {
    id: 3,
    userName: '王五',
    petName: '旺财',
    serviceItemName: '宠物医疗',
    appointmentTime: '2024-01-15 14:00:00',
    status: 'checked_in',
    technicianName: '王兽医'
  },
  {
    id: 8,
    userName: '吴十',
    petName: '球球',
    serviceItemName: '宠物洗澡',
    appointmentTime: '2024-01-16 09:00:00',
    status: 'confirmed',
    technicianName: '张技师'
  },
  {
    id: 9,
    userName: '郑十一',
    petName: '毛毛',
    serviceItemName: '宠物美容',
    appointmentTime: '2024-01-16 10:00:00',
    status: 'pending',
    technicianName: '李技师'
  }
]

/**
 * Mock 排队数据
 */
export const mockQueueInfo: QueueInfo[] = [
  {
    appointmentId: 3,
    queueNumber: 2,
    userName: '王五',
    petName: '旺财',
    serviceItemName: '宠物医疗',
    appointmentTime: '2024-01-15 14:00:00',
    status: 'checked_in',
    technicianName: '王兽医'
  },
  {
    appointmentId: 4,
    queueNumber: 3,
    userName: '赵六',
    petName: '小白',
    serviceItemName: '宠物洗澡',
    appointmentTime: '2024-01-15 15:00:00',
    status: 'in_service',
    technicianName: '张技师'
  }
]

/**
 * Mock 统计数据
 */
export const mockAppointmentStats: AppointmentStats = {
  totalToday: 5,
  waitingCount: 2,
  inServiceCount: 1,
  completedCount: 1,
  cancelledCount: 1,
  totalRevenue: 1572.00,
  weekGrowth: 15.5,
  monthGrowth: 23.8
}

/**
 * 模拟延迟
 */
const delay = (ms: number = 500) => new Promise(resolve => setTimeout(resolve, ms))

/**
 * Mock API - 获取预约列表
 */
export async function mockGetAppointmentList(params?: any) {
  await delay()
  let result = [...mockAppointments]
  
  if (params?.status && params.status !== 'all') {
    result = result.filter(item => item.status === params.status)
  }
  
  if (params?.keyword) {
    const keyword = params.keyword.toLowerCase()
    result = result.filter(item =>
      item.id.toString().includes(keyword) ||
      item.userName.toLowerCase().includes(keyword) ||
      item.petName.toLowerCase().includes(keyword) ||
      item.serviceItemName.toLowerCase().includes(keyword)
    )
  }
  
  return result
}

/**
 * Mock API - 获取预约详情
 */
export async function mockGetAppointmentDetail(id: number) {
  await delay()
  const appointment = mockAppointments.find(item => item.id === id)
  if (!appointment) {
    throw new Error('预约不存在')
  }
  return appointment
}

/**
 * Mock API - 获取日历数据
 */
export async function mockGetCalendarData(params?: any) {
  void params
  await delay()
  return mockCalendarAppointments
}

/**
 * Mock API - 获取排队数据
 */
export async function mockGetAppointmentQueue() {
  await delay()
  return mockQueueInfo
}

/**
 * Mock API - 获取统计数据
 */
export async function mockGetAppointmentStats(params?: any) {
  void params
  await delay()
  return mockAppointmentStats
}

/**
 * Mock API - 确认预约
 */
export async function mockConfirmAppointment(id: number) {
  await delay()
  const appointment = mockAppointments.find(item => item.id === id)
  if (!appointment) {
    throw new Error('预约不存在')
  }
  appointment.status = 'confirmed'
  appointment.updatedAt = new Date().toISOString()
  return appointment
}

/**
 * Mock API - 取消预约
 */
export async function mockCancelAppointment(id: number, reason: string) {
  await delay()
  const appointment = mockAppointments.find(item => item.id === id)
  if (!appointment) {
    throw new Error('预约不存在')
  }
  appointment.status = 'cancelled'
  appointment.cancelReason = reason
  appointment.updatedAt = new Date().toISOString()
  return appointment
}

/**
 * Mock API - 分配技师
 */
export async function mockAllocateTechnician(id: number, data: any) {
  await delay()
  const appointment = mockAppointments.find(item => item.id === id)
  if (!appointment) {
    throw new Error('预约不存在')
  }
  if (data.technicianId) {
    appointment.technicianId = data.technicianId
    appointment.technicianName = data.technicianName
  }
  if (data.veterinarianId) {
    appointment.veterinarianId = data.veterinarianId
    appointment.veterinarianName = data.veterinarianName
  }
  appointment.updatedAt = new Date().toISOString()
  return appointment
}

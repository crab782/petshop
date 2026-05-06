import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Appointment as ApiAppointment } from '@/api/merchant'
import type { Appointment as UserAppointment } from '@/types'

/**
 * 预约状态类型
 */
export type AppointmentStatus = 
  | 'pending'
  | 'confirmed'
  | 'checked_in'
  | 'in_service'
  | 'completed'
  | 'cancelled'
  | 'no_show'

/**
 * 预约信息接口（兼容商家端和用户端）
 */
export interface Appointment extends ApiAppointment, UserAppointment {
  id: number
  userId?: number
  serviceId: number
  merchantId: number
  serviceName: string
  merchantName: string
  appointmentTime: string
  status: AppointmentStatus
  notes?: string
  totalPrice?: number
  petId?: number
  petName?: string
  userName?: string
  queueNumber?: number
  createdAt?: string
  updatedAt?: string
  [key: string]: any
}

/**
 * 预约统计信息
 */
export interface AppointmentStats {
  totalCount: number
  pendingCount: number
  completedCount: number
  cancelledCount: number
  todayCount: number
  upcomingCount: number
}

/**
 * 预约状态管理 State
 */
export interface AppointmentState {
  currentAppointment: Appointment | null
  appointmentList: Appointment[]
  stats: AppointmentStats | null
  loading: boolean
  filterStatus: AppointmentStatus | 'all'
}

const APPOINTMENT_LIST_KEY = 'appointment_list'
const CURRENT_APPOINTMENT_KEY = 'current_appointment'

export const useAppointmentStore = defineStore('appointment', () => {
  const currentAppointment = ref<Appointment | null>(
    uni.getStorageSync(CURRENT_APPOINTMENT_KEY) || null
  )
  const appointmentList = ref<Appointment[]>(
    uni.getStorageSync(APPOINTMENT_LIST_KEY) || []
  )
  const stats = ref<AppointmentStats | null>(null)
  const loading = ref(false)
  const filterStatus = ref<AppointmentStatus | 'all'>('all')

  /**
   * 获取即将到来的预约
   */
  const upcomingAppointments = computed(() => {
    const now = new Date()
    return appointmentList.value.filter(item => {
      const appointmentTime = new Date(item.appointmentTime)
      return appointmentTime >= now && item.status !== 'cancelled'
    })
  })

  /**
   * 获取历史预约
   */
  const historyAppointments = computed(() => {
    const now = new Date()
    return appointmentList.value.filter(item => {
      const appointmentTime = new Date(item.appointmentTime)
      return appointmentTime < now || item.status === 'cancelled'
    })
  })

  /**
   * 获取今日预约
   */
  const todayAppointments = computed(() => {
    const today = new Date().toISOString().split('T')[0]
    return appointmentList.value.filter(item =>
      item.appointmentTime.startsWith(today)
    )
  })

  /**
   * 获取待确认预约
   */
  const pendingAppointments = computed(() => {
    return appointmentList.value.filter(item =>
      item.status === 'pending' || item.status === 'confirmed'
    )
  })

  /**
   * 过滤后的预约列表
   */
  const filteredAppointments = computed(() => {
    if (filterStatus.value === 'all') {
      return appointmentList.value
    }
    return appointmentList.value.filter(item => item.status === filterStatus.value)
  })

  /**
   * 创建预约
   * @param appointment - 预约信息
   */
  async function createAppointment(appointment: Partial<Appointment>) {
    try {
      const { createAppointment: createApi } = await import('@/api/user')
      const response = await createApi({
        serviceId: appointment.serviceId!,
        petId: appointment.petId!,
        appointmentTime: appointment.appointmentTime!,
        notes: appointment.notes
      })
      
      const newAppointment = response.data as Appointment
      appointmentList.value.unshift(newAppointment)
      uni.setStorageSync(APPOINTMENT_LIST_KEY, appointmentList.value)
      
      return newAppointment
    } catch (error) {
      console.error('创建预约失败:', error)
      throw error
    }
  }

  /**
   * 取消预约
   * @param id - 预约 ID
   * @param reason - 取消原因
   */
  async function cancelAppointment(id: number, reason?: string) {
    try {
      const { cancelAppointment: cancelApi } = await import('@/api/user')
      const response = await cancelApi(id)
      
      const index = appointmentList.value.findIndex(item => item.id === id)
      if (index !== -1) {
        appointmentList.value[index].status = 'cancelled'
        uni.setStorageSync(APPOINTMENT_LIST_KEY, appointmentList.value)
      }
      
      if (currentAppointment.value?.id === id) {
        currentAppointment.value.status = 'cancelled'
        uni.setStorageSync(CURRENT_APPOINTMENT_KEY, currentAppointment.value)
      }
      
      return response
    } catch (error) {
      console.error('取消预约失败:', error)
      throw error
    }
  }

  /**
   * 获取预约列表
   * @param params - 查询参数
   */
  async function fetchAppointmentList(params?: {
    status?: string
    keyword?: string
    page?: number
    pageSize?: number
  }) {
    loading.value = true
    try {
      const { getUserAppointments } = await import('@/api/user')
      const response = await getUserAppointments(params)
      
      if (response.data) {
        appointmentList.value = response.data.data || response.data as any
        uni.setStorageSync(APPOINTMENT_LIST_KEY, appointmentList.value)
      }
      
      return response
    } catch (error) {
      console.error('获取预约列表失败:', error)
      throw error
    } finally {
      loading.value = false
    }
  }

  /**
   * 更新预约状态
   * @param id - 预约 ID
   * @param status - 新状态
   */
  async function updateAppointment(id: number, status: AppointmentStatus) {
    try {
      const { updateAppointmentStatus } = await import('@/api/merchant')
      const response = await updateAppointmentStatus(id, status)
      
      const index = appointmentList.value.findIndex(item => item.id === id)
      if (index !== -1) {
        appointmentList.value[index].status = status
        uni.setStorageSync(APPOINTMENT_LIST_KEY, appointmentList.value)
      }
      
      if (currentAppointment.value?.id === id) {
        currentAppointment.value.status = status
        uni.setStorageSync(CURRENT_APPOINTMENT_KEY, currentAppointment.value)
      }
      
      return response
    } catch (error) {
      console.error('更新预约失败:', error)
      throw error
    }
  }

  /**
   * 设置当前预约
   * @param appointment - 预约信息
   */
  function setCurrentAppointment(appointment: Appointment | null) {
    currentAppointment.value = appointment
    if (appointment) {
      uni.setStorageSync(CURRENT_APPOINTMENT_KEY, appointment)
    } else {
      uni.removeStorageSync(CURRENT_APPOINTMENT_KEY)
    }
  }

  /**
   * 设置预约列表
   * @param list - 预约列表
   */
  function setAppointmentList(list: Appointment[]) {
    appointmentList.value = list
    uni.setStorageSync(APPOINTMENT_LIST_KEY, list)
  }

  /**
   * 添加预约到列表
   * @param appointment - 预约信息
   */
  function addAppointment(appointment: Appointment) {
    appointmentList.value.unshift(appointment)
    uni.setStorageSync(APPOINTMENT_LIST_KEY, appointmentList.value)
  }

  /**
   * 从列表中移除预约
   * @param id - 预约 ID
   */
  function removeAppointment(id: number) {
    const index = appointmentList.value.findIndex(item => item.id === id)
    if (index !== -1) {
      appointmentList.value.splice(index, 1)
      uni.setStorageSync(APPOINTMENT_LIST_KEY, appointmentList.value)
    }
  }

  /**
   * 设置过滤状态
   * @param status - 状态
   */
  function setFilterStatus(status: AppointmentStatus | 'all') {
    filterStatus.value = status
  }

  /**
   * 设置加载状态
   * @param isLoading - 是否加载中
   */
  function setLoading(isLoading: boolean) {
    loading.value = isLoading
  }

  /**
   * 更新预约统计
   * @param newStats - 统计信息
   */
  function updateStats(newStats: AppointmentStats) {
    stats.value = newStats
  }

  /**
   * 清空所有数据
   */
  function clearAll() {
    currentAppointment.value = null
    appointmentList.value = []
    stats.value = null
    loading.value = false
    filterStatus.value = 'all'
    uni.removeStorageSync(CURRENT_APPOINTMENT_KEY)
    uni.removeStorageSync(APPOINTMENT_LIST_KEY)
  }

  return {
    currentAppointment,
    appointmentList,
    stats,
    loading,
    filterStatus,
    upcomingAppointments,
    historyAppointments,
    todayAppointments,
    pendingAppointments,
    filteredAppointments,
    createAppointment,
    cancelAppointment,
    fetchAppointmentList,
    updateAppointment,
    setCurrentAppointment,
    setAppointmentList,
    addAppointment,
    removeAppointment,
    setFilterStatus,
    setLoading,
    updateStats,
    clearAll
  }
})

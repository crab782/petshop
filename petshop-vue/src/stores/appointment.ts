import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import type { 
  Appointment, 
  AppointmentStats as ApiAppointmentStats,
  AppointmentStatus 
} from '@/api/merchant/pms/appointment'

export interface AppointmentStats extends ApiAppointmentStats {
  weekGrowth?: number
  monthGrowth?: number
}

export interface AppointmentState {
  appointments: Appointment[]
  currentAppointment: Appointment | null
  stats: AppointmentStats | null
  loading: boolean
  error: string | null
  filterStatus: AppointmentStatus | 'all'
  searchKeyword: string
  selectedDateRange: [string, string] | null
}

export const useAppointmentStore = defineStore('appointment', () => {
  const appointments = ref<Appointment[]>([])
  const currentAppointment = ref<Appointment | null>(null)
  const stats = ref<AppointmentStats | null>(null)
  const loading = ref(false)
  const error = ref<string | null>(null)
  const filterStatus = ref('all')
  const searchKeyword = ref('')
  const selectedDateRange = ref<[string, string] | null>(null)

  const filteredAppointments = computed(() => {
    let result = [...appointments.value]

    if (filterStatus.value !== 'all') {
      result = result.filter(item => item.status === filterStatus.value)
    }

    if (searchKeyword.value) {
      const keyword = searchKeyword.value.toLowerCase()
      result = result.filter(item =>
        item.id.toString().includes(keyword) ||
        item.userName.toLowerCase().includes(keyword) ||
        item.petName.toLowerCase().includes(keyword) ||
        item.serviceItemName.toLowerCase().includes(keyword)
      )
    }

    if (selectedDateRange.value && selectedDateRange.value[0] && selectedDateRange.value[1]) {
      const startDate = new Date(selectedDateRange.value[0])
      const endDate = new Date(selectedDateRange.value[1])
      endDate.setHours(23, 59, 59, 999)
      result = result.filter(item => {
        const appointmentTime = new Date(item.appointmentTime)
        return appointmentTime >= startDate && appointmentTime <= endDate
      })
    }

    return result
  })

  const todayAppointments = computed(() => {
    const today = new Date().toISOString().split('T')[0]
    return appointments.value.filter(item =>
      item.appointmentTime.startsWith(today)
    )
  })

  const todayStats = computed(() => {
    const today = todayAppointments.value
    return {
      total: today.length,
      waiting: today.filter(item => ['confirmed', 'checked_in'].includes(item.status)).length,
      completed: today.filter(item => item.status === 'completed').length,
      inService: today.filter(item => item.status === 'in_service').length
    }
  })

  const queueCount = computed(() => {
    return appointments.value.filter(item => item.status === 'checked_in').length
  })

  function setAppointments(list: Appointment[]) {
    appointments.value = list
  }

  function addAppointment(appointment: Appointment) {
    appointments.value.unshift(appointment)
  }

  function updateAppointment(id: number, updates: Partial<Appointment>) {
    const index = appointments.value.findIndex(item => item.id === id)
    if (index !== -1) {
      appointments.value[index] = { ...appointments.value[index], ...updates }
    }
  }

  function removeAppointment(id: number) {
    const index = appointments.value.findIndex(item => item.id === id)
    if (index !== -1) {
      appointments.value.splice(index, 1)
    }
  }

  function setCurrentAppointment(appointment: Appointment | null) {
    currentAppointment.value = appointment
  }

  function setStats(newStats: AppointmentStats) {
    stats.value = newStats
  }

  function setLoading(isLoading: boolean) {
    loading.value = isLoading
  }

  function setError(errorMsg: string | null) {
    error.value = errorMsg
  }

  function setFilterStatus(status: string) {
    filterStatus.value = status
  }

  function setSearchKeyword(keyword: string) {
    searchKeyword.value = keyword
  }

  function setDateRange(range: [string, string] | null) {
    selectedDateRange.value = range
  }

  function clearAll() {
    appointments.value = []
    currentAppointment.value = null
    stats.value = null
    loading.value = false
    error.value = null
    filterStatus.value = 'all'
    searchKeyword.value = ''
    selectedDateRange.value = null
  }

  return {
    appointments,
    currentAppointment,
    stats,
    loading,
    error,
    filterStatus,
    searchKeyword,
    selectedDateRange,
    filteredAppointments,
    todayAppointments,
    todayStats,
    queueCount,
    setAppointments,
    addAppointment,
    updateAppointment,
    removeAppointment,
    setCurrentAppointment,
    setStats,
    setLoading,
    setError,
    setFilterStatus,
    setSearchKeyword,
    setDateRange,
    clearAll
  }
})

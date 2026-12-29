import { create } from 'zustand'
import type {
  Appointment,
  AppointmentStats as ApiAppointmentStats,
  AppointmentStatus,
} from '../api/merchant/pms/appointment'

export interface AppointmentStats extends ApiAppointmentStats {
  weekGrowth?: number
  monthGrowth?: number
}

interface AppointmentCore {
  appointments: Appointment[]
  currentAppointment: Appointment | null
  stats: AppointmentStats | null
  loading: boolean
  error: string | null
  filterStatus: AppointmentStatus | 'all'
  searchKeyword: string
  selectedDateRange: [string, string] | null
}

export interface AppointmentState extends AppointmentCore {
  filteredAppointments: Appointment[]
  todayAppointments: Appointment[]
  todayStats: { total: number; waiting: number; completed: number; inService: number }
  queueCount: number
  setAppointments: (list: Appointment[]) => void
  addAppointment: (appointment: Appointment) => void
  updateAppointment: (id: number, updates: Partial<Appointment>) => void
  removeAppointment: (id: number) => void
  setCurrentAppointment: (appointment: Appointment | null) => void
  setStats: (newStats: AppointmentStats) => void
  setLoading: (isLoading: boolean) => void
  setError: (errorMsg: string | null) => void
  setFilterStatus: (status: AppointmentStatus | 'all') => void
  setSearchKeyword: (keyword: string) => void
  setDateRange: (range: [string, string] | null) => void
  clearAll: () => void
}

const core = (state: AppointmentCore): AppointmentCore => ({
  appointments: state.appointments,
  currentAppointment: state.currentAppointment,
  stats: state.stats,
  loading: state.loading,
  error: state.error,
  filterStatus: state.filterStatus,
  searchKeyword: state.searchKeyword,
  selectedDateRange: state.selectedDateRange,
})

/** 对应 Pinia computed 派生属性 */
function derive(state: AppointmentCore) {
  let result = [...state.appointments]

  if (state.filterStatus !== 'all') {
    result = result.filter((item) => item.status === state.filterStatus)
  }

  if (state.searchKeyword) {
    const keyword = state.searchKeyword.toLowerCase()
    result = result.filter(
      (item) =>
        item.id.toString().includes(keyword) ||
        item.userName.toLowerCase().includes(keyword) ||
        item.petName.toLowerCase().includes(keyword) ||
        item.serviceItemName.toLowerCase().includes(keyword)
    )
  }

  if (state.selectedDateRange && state.selectedDateRange[0] && state.selectedDateRange[1]) {
    const startDate = new Date(state.selectedDateRange[0])
    const endDate = new Date(state.selectedDateRange[1])
    endDate.setHours(23, 59, 59, 999)
    result = result.filter((item) => {
      const appointmentTime = new Date(item.appointmentTime)
      return appointmentTime >= startDate && appointmentTime <= endDate
    })
  }

  const today = new Date().toISOString().split('T')[0]
  const todayAppointments = state.appointments.filter((item) =>
    item.appointmentTime.startsWith(today)
  )

  return {
    ...state,
    filteredAppointments: result,
    todayAppointments,
    todayStats: {
      total: todayAppointments.length,
      waiting: todayAppointments.filter((item) =>
        ['confirmed', 'checked_in'].includes(item.status)
      ).length,
      completed: todayAppointments.filter((item) => item.status === 'completed').length,
      inService: todayAppointments.filter((item) => item.status === 'in_service').length,
    },
    queueCount: state.appointments.filter((item) => item.status === 'checked_in').length,
  }
}

/** 对应 Pinia useAppointmentStore('appointment') */
export const useAppointmentStore = create<AppointmentState>()((set, get) => {
  const update = (patch: Partial<AppointmentCore>) =>
    set(derive({ ...core(get()), ...patch }))

  return {
    ...derive({
      appointments: [],
      currentAppointment: null,
      stats: null,
      loading: false,
      error: null,
      filterStatus: 'all',
      searchKeyword: '',
      selectedDateRange: null,
    }),
    setAppointments: (list) => update({ appointments: list }),
    addAppointment: (appointment) =>
      update({ appointments: [appointment, ...get().appointments] }),
    updateAppointment: (id, updates) =>
      update({
        appointments: get().appointments.map((item) =>
          item.id === id ? { ...item, ...updates } : item
        ),
      }),
    removeAppointment: (id) =>
      update({ appointments: get().appointments.filter((item) => item.id !== id) }),
    setCurrentAppointment: (appointment) => update({ currentAppointment: appointment }),
    setStats: (newStats) => update({ stats: newStats }),
    setLoading: (isLoading) => update({ loading: isLoading }),
    setError: (errorMsg) => update({ error: errorMsg }),
    setFilterStatus: (status) => update({ filterStatus: status }),
    setSearchKeyword: (keyword) => update({ searchKeyword: keyword }),
    setDateRange: (range) => update({ selectedDateRange: range }),
    clearAll: () =>
      update({
        appointments: [],
        currentAppointment: null,
        stats: null,
        loading: false,
        error: null,
        filterStatus: 'all',
        searchKeyword: '',
        selectedDateRange: null,
      }),
  }
})

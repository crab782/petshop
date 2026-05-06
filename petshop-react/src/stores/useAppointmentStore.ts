import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Appointment, AppointmentStats } from '../api/user'

interface AppointmentState {
  appointments: Appointment[]
  selectedAppointment: Appointment | null
  stats: AppointmentStats | null
  loading: boolean
  error: string | null
  
  fetchAppointments: (params?: {
    status?: string
    keyword?: string
    startDate?: string
    endDate?: string
    page?: number
    pageSize?: number
  }) => Promise<void>
  
  selectAppointment: (appointment: Appointment | null) => void
  
  createAppointment: (data: {
    serviceId: number
    petId: number
    appointmentTime: string
    notes?: string
  }) => Promise<void>
  
  updateAppointment: (id: number, updates: Partial<Appointment>) => void
  
  cancelAppointment: (id: number) => Promise<void>
  
  fetchStats: () => Promise<void>
  
  clearError: () => void
  
  clearAll: () => void
}

const STORAGE_KEY = 'petshop_appointment_state'

export const useAppointmentStore = create<AppointmentState>()(
  persist(
    (set, get) => ({
      appointments: [],
      selectedAppointment: null,
      stats: null,
      loading: false,
      error: null,

      fetchAppointments: async (params) => {
        set({ loading: true, error: null })
        try {
          const { getUserAppointments } = await import('../api/user')
          const response = await getUserAppointments(params)
          set({ 
            appointments: response.data.data,
            loading: false
          })
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : '获取预约列表失败'
          set({ error: errorMessage, loading: false })
        }
      },

      selectAppointment: (appointment) => {
        set({ selectedAppointment: appointment })
      },

      createAppointment: async (data) => {
        set({ loading: true, error: null })
        try {
          const { createUserAppointment } = await import('../api/user')
          await createUserAppointment(data)
          set({ loading: false })
          await get().fetchAppointments()
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : '创建预约失败'
          set({ error: errorMessage, loading: false })
        }
      },

      updateAppointment: (id, updates) => {
        set((state) => ({
          appointments: state.appointments.map((apt) =>
            apt.id === id ? { ...apt, ...updates } : apt
          ),
          selectedAppointment: state.selectedAppointment?.id === id
            ? { ...state.selectedAppointment, ...updates }
            : state.selectedAppointment,
        }))
      },

      cancelAppointment: async (id) => {
        set({ loading: true, error: null })
        try {
          const { cancelAppointment } = await import('../api/user')
          await cancelAppointment(id)
          get().updateAppointment(id, { status: 'cancelled' })
          set({ loading: false })
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : '取消预约失败'
          set({ error: errorMessage, loading: false })
        }
      },

      fetchStats: async () => {
        try {
          const { getAppointmentStats } = await import('../api/user')
          const stats = await getAppointmentStats()
          set({ stats: stats.data })
        } catch (error) {
          console.error('获取预约统计失败:', error)
        }
      },

      clearError: () => {
        set({ error: null })
      },

      clearAll: () => {
        set({
          appointments: [],
          selectedAppointment: null,
          stats: null,
          loading: false,
          error: null,
        })
      },
    }),
    {
      name: STORAGE_KEY,
      partialize: (state) => ({
        appointments: state.appointments,
        selectedAppointment: state.selectedAppointment,
        stats: state.stats,
      }),
    }
  )
)

export default useAppointmentStore

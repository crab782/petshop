import { create } from 'zustand'
import type {
  CustomerServiceTicket,
  TicketDetail,
  CustomerServiceAgent,
  TicketStats,
  PerformanceStats,
  AgentPerformance,
} from '../../api/admin/crm/customer-service'

interface CustomerServiceCore {
  tickets: CustomerServiceTicket[]
  currentTicket: TicketDetail | null
  agents: CustomerServiceAgent[]
  currentAgent: CustomerServiceAgent | null
  stats: TicketStats | null
  performanceStats: PerformanceStats | null
  agentPerformances: AgentPerformance[]
  loading: boolean
  error: string | null
}

export interface CustomerServiceState extends CustomerServiceCore {
  totalTickets: number
  pendingTickets: number
  unassignedTickets: number
  avgResponseTime: number
  satisfactionRate: number
  setTickets: (data: CustomerServiceTicket[]) => void
  setCurrentTicket: (ticket: TicketDetail | null) => void
  setAgents: (data: CustomerServiceAgent[]) => void
  setCurrentAgent: (agent: CustomerServiceAgent | null) => void
  setStats: (data: TicketStats | null) => void
  setPerformanceStats: (data: PerformanceStats | null) => void
  setAgentPerformances: (data: AgentPerformance[]) => void
  setLoading: (value: boolean) => void
  setError: (value: string | null) => void
  clearError: () => void
}

const core = (state: CustomerServiceCore): CustomerServiceCore => ({
  tickets: state.tickets,
  currentTicket: state.currentTicket,
  agents: state.agents,
  currentAgent: state.currentAgent,
  stats: state.stats,
  performanceStats: state.performanceStats,
  agentPerformances: state.agentPerformances,
  loading: state.loading,
  error: state.error,
})

const derive = (state: CustomerServiceCore) => ({
  ...state,
  totalTickets: state.stats?.totalTickets || 0,
  pendingTickets: state.stats?.pendingTickets || 0,
  unassignedTickets: state.stats?.unassignedTickets || 0,
  avgResponseTime: state.stats?.avgResponseTime || 0,
  satisfactionRate: state.stats?.satisfactionRate || 0,
})

/** 对应 Pinia useCustomerServiceStore('customerService') */
export const useCustomerServiceStore = create<CustomerServiceState>()((set, get) => {
  const update = (patch: Partial<CustomerServiceCore>) =>
    set(derive({ ...core(get()), ...patch }))

  return {
    ...derive({
      tickets: [],
      currentTicket: null,
      agents: [],
      currentAgent: null,
      stats: null,
      performanceStats: null,
      agentPerformances: [],
      loading: false,
      error: null,
    }),
    setTickets: (data) => update({ tickets: data }),
    setCurrentTicket: (ticket) => update({ currentTicket: ticket }),
    setAgents: (data) => update({ agents: data }),
    setCurrentAgent: (agent) => update({ currentAgent: agent }),
    setStats: (data) => update({ stats: data }),
    setPerformanceStats: (data) => update({ performanceStats: data }),
    setAgentPerformances: (data) => update({ agentPerformances: data }),
    setLoading: (value) => update({ loading: value }),
    setError: (value) => update({ error: value }),
    clearError: () => update({ error: null }),
  }
})

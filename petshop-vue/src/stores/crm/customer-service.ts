import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type {
  CustomerServiceTicket,
  TicketDetail,
  CustomerServiceAgent,
  TicketStats,
  PerformanceStats,
  AgentPerformance,
  TicketQueryParams,
  AgentQueryParams
} from '@/api/admin/crm/customer-service'

export const useCustomerServiceStore = defineStore('customerService', () => {
  const tickets = ref<CustomerServiceTicket[]>([])
  const currentTicket = ref<TicketDetail | null>(null)
  const agents = ref<CustomerServiceAgent[]>([])
  const currentAgent = ref<CustomerServiceAgent | null>(null)
  const stats = ref<TicketStats | null>(null)
  const performanceStats = ref<PerformanceStats | null>(null)
  const agentPerformances = ref<AgentPerformance[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)

  const totalTickets = computed(() => stats.value?.totalTickets || 0)
  const pendingTickets = computed(() => stats.value?.pendingTickets || 0)
  const unassignedTickets = computed(() => stats.value?.unassignedTickets || 0)
  const avgResponseTime = computed(() => stats.value?.avgResponseTime || 0)
  const satisfactionRate = computed(() => stats.value?.satisfactionRate || 0)

  function setTickets(data: CustomerServiceTicket[]) {
    tickets.value = data
  }

  function setCurrentTicket(ticket: TicketDetail | null) {
    currentTicket.value = ticket
  }

  function setAgents(data: CustomerServiceAgent[]) {
    agents.value = data
  }

  function setCurrentAgent(agent: CustomerServiceAgent | null) {
    currentAgent.value = agent
  }

  function setStats(data: TicketStats | null) {
    stats.value = data
  }

  function setPerformanceStats(data: PerformanceStats | null) {
    performanceStats.value = data
  }

  function setAgentPerformances(data: AgentPerformance[]) {
    agentPerformances.value = data
  }

  function setLoading(value: boolean) {
    loading.value = value
  }

  function setError(value: string | null) {
    error.value = value
  }

  function clearError() {
    error.value = null
  }

  return {
    tickets,
    currentTicket,
    agents,
    currentAgent,
    stats,
    performanceStats,
    agentPerformances,
    loading,
    error,
    totalTickets,
    pendingTickets,
    unassignedTickets,
    avgResponseTime,
    satisfactionRate,
    setTickets,
    setCurrentTicket,
    setAgents,
    setCurrentAgent,
    setStats,
    setPerformanceStats,
    setAgentPerformances,
    setLoading,
    setError,
    clearError
  }
})

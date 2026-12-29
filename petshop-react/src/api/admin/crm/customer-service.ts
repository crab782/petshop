import request from '../../request'

export interface CustomerServiceTicket {
  id: number
  ticketNo: string
  userId: number
  userName: string
  userPhone?: string
  userEmail?: string
  type: 'consultation' | 'complaint' | 'suggestion' | 'refund' | 'other'
  priority: 'low' | 'medium' | 'high' | 'urgent'
  status: 'pending' | 'assigned' | 'processing' | 'resolved' | 'closed'
  subject: string
  content: string
  agentId?: number
  agentName?: string
  departmentId?: number
  departmentName?: string
  rating?: number
  satisfaction?: number
  createdAt: string
  updatedAt: string
  resolvedAt?: string
  closedAt?: string
}

export interface TicketDetail extends CustomerServiceTicket {
  conversation: Conversation[]
  attachments?: string[]
  tags?: string[]
  logs: TicketLog[]
}

export interface Conversation {
  id: number
  ticketId: number
  senderType: 'user' | 'agent' | 'system'
  senderId?: number
  senderName?: string
  message: string
  attachments?: string[]
  createdAt: string
}

export interface TicketLog {
  id: number
  ticketId: number
  action: 'create' | 'assign' | 'status_change' | 'priority_change' | 'close' | 'reopen'
  operatorId?: number
  operatorName?: string
  oldStatus?: string
  newStatus?: string
  note?: string
  createdAt: string
}

export interface CustomerServiceAgent {
  id: number
  username: string
  realName: string
  email?: string
  phone?: string
  avatar?: string
  status: 'active' | 'inactive' | 'leave'
  role: 'agent' | 'supervisor' | 'manager'
  departmentId?: number
  departmentName?: string
  skills?: string[]
  maxConcurrentTickets?: number
  currentTickets?: number
  createdAt: string
  lastLoginAt?: string
}

export interface AgentPerformance {
  agentId: number
  agentName: string
  totalTickets: number
  resolvedTickets: number
  resolutionRate: number
  avgResponseTime: number
  avgResolutionTime: number
  satisfactionRate: number
  avgRating: number
  period: string
}

export interface PerformanceStats {
  totalTickets: number
  resolvedTickets: number
  avgResponseTime: number
  avgResolutionTime: number
  satisfactionRate: number
  resolutionRate: number
  period: string
}

export interface TicketStats {
  totalTickets: number
  pendingTickets: number
  assignedTickets: number
  processingTickets: number
  resolvedTickets: number
  closedTickets: number
  unassignedTickets: number
  avgResponseTime: number
  avgResolutionTime: number
  satisfactionRate: number
}

export interface PaginationResponse<T> {
  data: T[]
  total: number
  page: number
  pageSize: number
  totalPages: number
}

export interface TicketQueryParams {
  page?: number
  pageSize?: number
  ticketNo?: string
  keyword?: string
  status?: string
  type?: string
  priority?: string
  agentId?: number
  departmentId?: number
  startDate?: string
  endDate?: string
}

export interface AgentQueryParams {
  page?: number
  pageSize?: number
  keyword?: string
  status?: string
  role?: string
  departmentId?: number
}

export interface CreateTicketDto {
  userId: number
  type: string
  priority: string
  subject: string
  content: string
  attachments?: string[]
  tags?: string[]
}

export interface AssignTicketDto {
  agentId: number
  note?: string
}

export interface ProcessTicketDto {
  message: string
  attachments?: string[]
}

export interface UpdateTicketStatusDto {
  status: string
  note?: string
}

export interface CreateAgentDto {
  username: string
  password: string
  realName: string
  email?: string
  phone?: string
  role: string
  departmentId?: number
  skills?: string[]
  maxConcurrentTickets?: number
}

export interface UpdateAgentDto {
  realName?: string
  email?: string
  phone?: string
  role?: string
  departmentId?: number
  skills?: string[]
  maxConcurrentTickets?: number
  status?: string
}

export interface Department {
  id: number
  name: string
  description?: string
  managerId?: number
  managerName?: string
  agentCount?: number
  status: 'active' | 'inactive'
  createdAt: string
}

export const getTicketStats = (params?: any) => {
  return request.get<TicketStats>('/api/admin/crm/tickets/stats', { params })
}

export const getTickets = (params?: TicketQueryParams) => {
  return request.get<PaginationResponse<CustomerServiceTicket>>('/api/admin/crm/tickets', { params })
}

export const getTicketById = (id: number) => {
  return request.get<TicketDetail>(`/api/admin/crm/tickets/${id}`)
}

export const createTicket = (data: CreateTicketDto) => {
  return request.post<CustomerServiceTicket>('/api/admin/crm/tickets', data)
}

export const assignTicket = (id: number, data: AssignTicketDto) => {
  return request.post<TicketDetail>(`/api/admin/crm/tickets/${id}/assign`, data)
}

export const processTicket = (id: number, data: ProcessTicketDto) => {
  return request.post<TicketDetail>(`/api/admin/crm/tickets/${id}/process`, data)
}

export const updateTicketStatus = (id: number, data: UpdateTicketStatusDto) => {
  return request.put<TicketDetail>(`/api/admin/crm/tickets/${id}/status`, data)
}

export const updateTicket = (id: number, data: Partial<CustomerServiceTicket>) => {
  return request.put<TicketDetail>(`/api/admin/crm/tickets/${id}`, data)
}

export const closeTicket = (id: number, note?: string) => {
  return request.post<TicketDetail>(`/api/admin/crm/tickets/${id}/close`, { note })
}

export const reopenTicket = (id: number, note?: string) => {
  return request.post<TicketDetail>(`/api/admin/crm/tickets/${id}/reopen`, { note })
}

export const deleteTicket = (id: number) => {
  return request.delete(`/api/admin/crm/tickets/${id}`)
}

export const getAgents = (params?: AgentQueryParams) => {
  return request.get<PaginationResponse<CustomerServiceAgent>>('/api/admin/crm/agents', { params })
}

export const getAgentById = (id: number) => {
  return request.get<CustomerServiceAgent>(`/api/admin/crm/agents/${id}`)
}

export const createAgent = (data: CreateAgentDto) => {
  return request.post<CustomerServiceAgent>('/api/admin/crm/agents', data)
}

export const updateAgent = (id: number, data: UpdateAgentDto) => {
  return request.put<CustomerServiceAgent>(`/api/admin/crm/agents/${id}`, data)
}

export const deleteAgent = (id: number) => {
  return request.delete(`/api/admin/crm/agents/${id}`)
}

export const updateAgentStatus = (id: number, status: string) => {
  return request.put<CustomerServiceAgent>(`/api/admin/crm/agents/${id}/status`, { status })
}

export const getAgentPerformance = (agentId: number, params?: any) => {
  return request.get<AgentPerformance>(`/api/admin/crm/agents/${agentId}/performance`, { params })
}

export const getAllAgentsPerformance = (params?: any) => {
  return request.get<AgentPerformance[]>('/api/admin/crm/agents/performance', { params })
}

export const getPerformanceStats = (params?: any) => {
  return request.get<PerformanceStats>('/api/admin/crm/performance/stats', { params })
}

export const getPerformanceTrend = (params?: any) => {
  return request.get<any[]>('/api/admin/crm/performance/trend', { params })
}

export const getDepartments = () => {
  return request.get<Department[]>('/api/admin/crm/departments')
}

export const createDepartment = (data: Partial<Department>) => {
  return request.post<Department>('/api/admin/crm/departments', data)
}

export const updateDepartment = (id: number, data: Partial<Department>) => {
  return request.put<Department>(`/api/admin/crm/departments/${id}`, data)
}

export const deleteDepartment = (id: number) => {
  return request.delete(`/api/admin/crm/departments/${id}`)
}

export const exportTickets = (params?: TicketQueryParams) => {
  return request.get('/api/admin/crm/tickets/export', { 
    params,
    responseType: 'blob'
  })
}

export const exportPerformance = (params?: any) => {
  return request.get('/api/admin/crm/performance/export', {
    params,
    responseType: 'blob'
  })
}

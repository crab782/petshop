import request from '../request'

export interface PmsDashboardStats {
  serviceItemStats?: {
    totalServiceItems?: number
    activeServiceItems?: number
    pendingAuditItems?: number
    newItemsThisMonth?: number
  }
  appointmentStats?: {
    totalAppointments?: number
    todayAppointments?: number
    pendingAppointments?: number
    exceptionAppointments?: number
    completionRate?: number
    satisfactionRate?: number
  }
  merchantStats?: {
    totalMerchants?: number
    activeMerchants?: number
    pendingAuditMerchants?: number
    newMerchantsThisMonth?: number
  }
  qualityStats?: {
    totalQualityChecks?: number
    passedChecks?: number
    failedChecks?: number
    passRate?: number
    violationRecords?: number
    pendingSuggestions?: number
  }
  revenueStats?: {
    totalRevenue?: number
    todayRevenue?: number
    monthRevenue?: number
    avgOrderValue?: number
    revenueGrowthRate?: number
  }
  trainingStats?: {
    totalTrainings?: number
    ongoingTrainings?: number
    completedTrainings?: number
    totalParticipants?: number
  }
}

export type PmsDashboardData = PmsDashboardStats

export const getPmsDashboardData = () => {
  return request.get<PmsDashboardStats>('/api/admin/pms/dashboard/stats')
}

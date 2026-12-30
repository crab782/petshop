import { create } from 'zustand'
import type { Report, ReportTemplate } from '../../api/bi/reports'
import {
  getReports,
  getReportDetail,
  createReport,
  updateReport,
  deleteReport,
  getReportTemplates,
  exportReport,
  scheduleReport,
} from '../../api/bi/reports'
import { toList } from '../../views/admin/bi/components/utils'

export interface BiReportsState {
  reports: Report[]
  currentReport: Report | null
  reportTemplates: ReportTemplate[]
  loading: boolean
  fetchReports: (params?: any) => Promise<any>
  fetchReportDetail: (id: number) => Promise<any>
  createNewReport: (data: Partial<Report>) => Promise<any>
  updateExistingReport: (id: number, data: Partial<Report>) => Promise<any>
  removeReport: (id: number) => Promise<void>
  fetchReportTemplates: (params?: any) => Promise<any>
  exportReportFile: (id: number, format: 'excel' | 'pdf' | 'csv') => Promise<Blob>
  scheduleReportGeneration: (id: number, cronExpression: string) => Promise<any>
  resetState: () => void
}

export const useBiReportsStore = create<BiReportsState>()((set, get) => ({
  reports: [],
  currentReport: null,
  reportTemplates: [],
  loading: false,

  fetchReports: async (params) => {
    set({ loading: true })
    try {
      const res = await getReports(params)
      set({ reports: toList(res) as Report[] })
      return res
    } finally {
      set({ loading: false })
    }
  },
  fetchReportDetail: async (id) => {
    set({ loading: true })
    try {
      const res = await getReportDetail(id)
      set({ currentReport: res })
      return res
    } finally {
      set({ loading: false })
    }
  },
  createNewReport: async (data) => {
    const res = await createReport(data)
    set({ reports: [res, ...get().reports] })
    return res
  },
  updateExistingReport: async (id, data) => {
    const res = await updateReport(id, data)
    set({
      reports: get().reports.map((r) => (r.id === id ? res : r)),
      currentReport: get().currentReport?.id === id ? res : get().currentReport,
    })
    return res
  },
  removeReport: async (id) => {
    await deleteReport(id)
    set({ reports: get().reports.filter((r) => r.id !== id) })
  },
  fetchReportTemplates: async (params) => {
    set({ loading: true })
    try {
      const res = await getReportTemplates(params)
      set({ reportTemplates: toList(res) as ReportTemplate[] })
      return res
    } finally {
      set({ loading: false })
    }
  },
  exportReportFile: (id, format) => exportReport(id, format),
  scheduleReportGeneration: (id, cronExpression) => scheduleReport(id, cronExpression),
  resetState: () => set({ reports: [], currentReport: null, reportTemplates: [], loading: false }),
}))

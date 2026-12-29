import { create } from 'zustand'
import type { Report, ReportInstance, ReportTemplate } from '../../api/bi/reports'
import {
  getReports,
  getReportDetail,
  createReport,
  updateReport,
  deleteReport,
  getReportInstances,
  getReportTemplates,
  generateReport,
  downloadReport,
  updateReportFavorite,
} from '../../api/bi/reports'

export interface BiReportsState {
  reports: Report[]
  currentReport: (Report & { isFavorite?: boolean }) | null
  reportInstances: ReportInstance[]
  reportTemplates: ReportTemplate[]
  favorites: number[]
  loading: boolean
  exportProgress: number
  isExporting: boolean
  fetchReports: (params?: any) => Promise<any>
  fetchReportDetail: (id: number) => Promise<any>
  createNewReport: (data: Partial<Report>) => Promise<any>
  updateExistingReport: (id: number, data: Partial<Report>) => Promise<any>
  removeReport: (id: number) => Promise<void>
  fetchReportInstances: (reportId: number, params?: any) => Promise<any>
  fetchReportTemplates: (params?: any) => Promise<any>
  generateNewReport: (id: number, params?: any) => Promise<any>
  downloadReportFile: (reportId: number, instanceId: number) => Promise<any>
  toggleFavorite: (reportId: number) => Promise<void>
  startExport: () => void
  updateExportProgress: (progress: number) => void
  finishExport: () => void
  resetState: () => void
}

/** 对应 Pinia useBiReportsStore('bi-reports') */
export const useBiReportsStore = create<BiReportsState>()((set, get) => ({
  reports: [],
  currentReport: null,
  reportInstances: [],
  reportTemplates: [],
  favorites: [],
  loading: false,
  exportProgress: 0,
  isExporting: false,

  fetchReports: async (params) => {
    set({ loading: true })
    try {
      const res = await getReports(params)
      set({ reports: res.list || [] })
      return res
    } catch (error) {
      console.error('获取报表列表失败:', error)
      throw error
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
    } catch (error) {
      console.error('获取报表详情失败:', error)
      throw error
    } finally {
      set({ loading: false })
    }
  },
  createNewReport: async (data) => {
    try {
      const res = await createReport(data)
      set({ reports: [res, ...get().reports] })
      return res
    } catch (error) {
      console.error('创建报表失败:', error)
      throw error
    }
  },
  updateExistingReport: async (id, data) => {
    try {
      const res = await updateReport(id, data)
      set({
        reports: get().reports.map((r) => (r.id === id ? res : r)),
        currentReport: get().currentReport?.id === id ? res : get().currentReport,
      })
      return res
    } catch (error) {
      console.error('更新报表失败:', error)
      throw error
    }
  },
  removeReport: async (id) => {
    try {
      await deleteReport(id)
      set({
        reports: get().reports.filter((r) => r.id !== id),
        favorites: get().favorites.filter((fid) => fid !== id),
      })
    } catch (error) {
      console.error('删除报表失败:', error)
      throw error
    }
  },
  fetchReportInstances: async (reportId, params) => {
    set({ loading: true })
    try {
      const res = await getReportInstances(reportId, params)
      set({ reportInstances: res.list || [] })
      return res
    } catch (error) {
      console.error('获取报表实例失败:', error)
      throw error
    } finally {
      set({ loading: false })
    }
  },
  fetchReportTemplates: async (params) => {
    set({ loading: true })
    try {
      const res = await getReportTemplates(params)
      set({ reportTemplates: res.list || [] })
      return res
    } catch (error) {
      console.error('获取报表模板失败:', error)
      throw error
    } finally {
      set({ loading: false })
    }
  },
  generateNewReport: async (id, params) => {
    try {
      return await generateReport(id, params)
    } catch (error) {
      console.error('生成报表失败:', error)
      throw error
    }
  },
  downloadReportFile: async (reportId, instanceId) => {
    try {
      const res = await downloadReport(reportId, instanceId)
      const link = document.createElement('a')
      link.href = res.downloadUrl
      link.download = res.fileName
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      return res
    } catch (error) {
      console.error('下载报表失败:', error)
      throw error
    }
  },
  toggleFavorite: async (reportId) => {
    const isFavorite = get().favorites.includes(reportId)
    try {
      await updateReportFavorite(reportId, !isFavorite)
      set({
        favorites: !isFavorite
          ? [...get().favorites, reportId]
          : get().favorites.filter((id) => id !== reportId),
      })
    } catch (error) {
      console.error('更新收藏失败:', error)
      throw error
    }
  },
  startExport: () => set({ isExporting: true, exportProgress: 0 }),
  updateExportProgress: (progress) => set({ exportProgress: progress }),
  finishExport: () => set({ isExporting: false, exportProgress: 0 }),
  resetState: () =>
    set({
      reports: [],
      currentReport: null,
      reportInstances: [],
      reportTemplates: [],
      loading: false,
      exportProgress: 0,
      isExporting: false,
    }),
}))

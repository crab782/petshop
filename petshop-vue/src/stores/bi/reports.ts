import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { Report, ReportInstance, ReportTemplate } from '@/api/bi/reports'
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
} from '@/api/bi/reports'

export const useBiReportsStore = defineStore('bi-reports', () => {
  const reports = ref<Report[]>([])
  const currentReport = ref<Report & { isFavorite?: boolean } | null>(null)
  const reportInstances = ref<ReportInstance[]>([])
  const reportTemplates = ref<ReportTemplate[]>([])
  const favorites = ref<number[]>([])
  const loading = ref(false)
  const exportProgress = ref(0)
  const isExporting = ref(false)

  const fetchReports = async (params?: any) => {
    loading.value = true
    try {
      const res = await getReports(params)
      reports.value = res.list || []
      return res
    } catch (error) {
      console.error('获取报表列表失败:', error)
      throw error
    } finally {
      loading.value = false
    }
  }

  const fetchReportDetail = async (id: number) => {
    loading.value = true
    try {
      const res = await getReportDetail(id)
      currentReport.value = res
      return res
    } catch (error) {
      console.error('获取报表详情失败:', error)
      throw error
    } finally {
      loading.value = false
    }
  }

  const createNewReport = async (data: Partial<Report>) => {
    try {
      const res = await createReport(data)
      reports.value.unshift(res)
      return res
    } catch (error) {
      console.error('创建报表失败:', error)
      throw error
    }
  }

  const updateExistingReport = async (id: number, data: Partial<Report>) => {
    try {
      const res = await updateReport(id, data)
      const index = reports.value.findIndex((r) => r.id === id)
      if (index !== -1) {
        reports.value[index] = res
      }
      if (currentReport.value?.id === id) {
        currentReport.value = res
      }
      return res
    } catch (error) {
      console.error('更新报表失败:', error)
      throw error
    }
  }

  const removeReport = async (id: number) => {
    try {
      await deleteReport(id)
      reports.value = reports.value.filter((r) => r.id !== id)
      favorites.value = favorites.value.filter((fid) => fid !== id)
    } catch (error) {
      console.error('删除报表失败:', error)
      throw error
    }
  }

  const fetchReportInstances = async (reportId: number, params?: any) => {
    loading.value = true
    try {
      const res = await getReportInstances(reportId, params)
      reportInstances.value = res.list || []
      return res
    } catch (error) {
      console.error('获取报表实例失败:', error)
      throw error
    } finally {
      loading.value = false
    }
  }

  const fetchReportTemplates = async (params?: any) => {
    loading.value = true
    try {
      const res = await getReportTemplates(params)
      reportTemplates.value = res.list || []
      return res
    } catch (error) {
      console.error('获取报表模板失败:', error)
      throw error
    } finally {
      loading.value = false
    }
  }

  const generateNewReport = async (id: number, params?: any) => {
    try {
      return await generateReport(id, params)
    } catch (error) {
      console.error('生成报表失败:', error)
      throw error
    }
  }

  const downloadReportFile = async (reportId: number, instanceId: number) => {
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
  }

  const toggleFavorite = async (reportId: number) => {
    const isFavorite = favorites.value.includes(reportId)
    try {
      await updateReportFavorite(reportId, !isFavorite)
      if (!isFavorite) {
        favorites.value.push(reportId)
      } else {
        favorites.value = favorites.value.filter((id) => id !== reportId)
      }
    } catch (error) {
      console.error('更新收藏失败:', error)
      throw error
    }
  }

  const startExport = () => {
    isExporting.value = true
    exportProgress.value = 0
  }

  const updateExportProgress = (progress: number) => {
    exportProgress.value = progress
  }

  const finishExport = () => {
    isExporting.value = false
    exportProgress.value = 0
  }

  const resetState = () => {
    reports.value = []
    currentReport.value = null
    reportInstances.value = []
    reportTemplates.value = []
    loading.value = false
    exportProgress.value = 0
    isExporting.value = false
  }

  return {
    reports,
    currentReport,
    reportInstances,
    reportTemplates,
    favorites,
    loading,
    exportProgress,
    isExporting,
    fetchReports,
    fetchReportDetail,
    createNewReport,
    updateExistingReport,
    removeReport,
    fetchReportInstances,
    fetchReportTemplates,
    generateNewReport,
    downloadReportFile,
    toggleFavorite,
    startExport,
    updateExportProgress,
    finishExport,
    resetState,
  }
})

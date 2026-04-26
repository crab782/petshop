import request from '@/utils/request'

/**
 * 获取 PMS 概览数据
 * @param {Object} params - 查询参数
 * @param {string} params.startDate - 开始日期 (YYYY-MM-DD)
 * @param {string} params.endDate - 结束日期 (YYYY-MM-DD)
 * @returns {Promise}
 */
export function getPmsOverview(params = {}) {
  return request({
    url: '/api/merchant/pms/analysis/overview',
    method: 'get',
    params
  })
}

/**
 * 获取服务量分析
 * @param {Object} params - 查询参数
 * @param {string} params.startDate - 开始日期
 * @param {string} params.endDate - 结束日期
 * @param {string} params.groupBy - 分组方式 (service/technician)
 * @returns {Promise}
 */
export function getServiceVolume(params = {}) {
  return request({
    url: '/api/merchant/pms/analysis/service-volume',
    method: 'get',
    params
  })
}

/**
 * 获取营收分析
 * @param {Object} params - 查询参数
 * @param {string} params.startDate - 开始日期
 * @param {string} params.endDate - 结束日期
 * @returns {Promise}
 */
export function getRevenueAnalysis(params = {}) {
  return request({
    url: '/api/merchant/pms/analysis/revenue',
    method: 'get',
    params
  })
}

/**
 * 获取满意度分析
 * @returns {Promise}
 */
export function getSatisfactionAnalysis() {
  return request({
    url: '/api/merchant/pms/analysis/satisfaction',
    method: 'get'
  })
}

/**
 * 获取技师绩效分析
 * @param {Object} params - 查询参数
 * @param {string} params.startDate - 开始日期
 * @param {string} params.endDate - 结束日期
 * @returns {Promise}
 */
export function getTechnicianPerformance(params = {}) {
  return request({
    url: '/api/merchant/pms/analysis/performance',
    method: 'get',
    params
  })
}

/**
 * 获取项目热度分析
 * @param {Object} params - 查询参数
 * @param {string} params.startDate - 开始日期
 * @param {string} params.endDate - 结束日期
 * @returns {Promise}
 */
export function getPopularityAnalysis(params = {}) {
  return request({
    url: '/api/merchant/pms/analysis/popularity',
    method: 'get',
    params
  })
}

/**
 * 获取趋势分析
 * @param {Object} params - 查询参数
 * @param {string} params.period - 时间周期 (day/week/month)
 * @returns {Promise}
 */
export function getTrendAnalysis(params = {}) {
  return request({
    url: '/api/merchant/pms/analysis/trends',
    method: 'get',
    params
  })
}

/**
 * 获取优化建议
 * @param {Object} params - 查询参数
 * @param {string} params.startDate - 开始日期
 * @param {string} params.endDate - 结束日期
 * @returns {Promise}
 */
export function getOptimizationSuggestions(params = {}) {
  return request({
    url: '/api/merchant/pms/analysis/suggestions',
    method: 'get',
    params
  })
}

/**
 * 获取综合分析数据
 * @param {Object} params - 查询参数
 * @param {string} params.startDate - 开始日期
 * @param {string} params.endDate - 结束日期
 * @returns {Promise}
 */
export function getComprehensiveAnalysis(params = {}) {
  return request({
    url: '/api/merchant/pms/analysis/comprehensive',
    method: 'get',
    params
  })
}

/**
 * 导出分析报表
 * @param {Object} data - 导出参数
 * @param {string} data.startDate - 开始日期
 * @param {string} data.endDate - 结束日期
 * @param {string} data.exportType - 导出类型
 * @param {boolean} data.includeServiceBreakdown - 包含服务明细
 * @param {boolean} data.includeTechnicianBreakdown - 包含技师明细
 * @param {boolean} data.includeTrendAnalysis - 包含趋势分析
 * @returns {Promise<Blob>}
 */
export function exportAnalysisReport(data = {}) {
  return request({
    url: '/api/merchant/pms/analysis/export',
    method: 'post',
    data,
    responseType: 'blob'
  })
}

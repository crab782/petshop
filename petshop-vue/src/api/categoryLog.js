import request from '@/utils/request'

/**
 * 获取操作日志列表
 * @param {Object} params - 查询参数
 * @param {number} params.pageNum - 页码
 * @param {number} params.pageSize - 每页数量
 * @param {string} params.operatorName - 操作人
 * @param {string} params.operationType - 操作类型
 * @param {string} params.operationModule - 操作模块
 * @param {string} params.startDate - 开始日期
 * @param {string} params.endDate - 结束日期
 * @returns {Promise}
 */
export function getCategoryLogs(params) {
  return request({
    url: '/admin/category-log/page',
    method: 'get',
    params
  })
}

/**
 * 获取操作日志详情
 * @param {number} id - 日志 ID
 * @returns {Promise}
 */
export function getCategoryLogDetail(id) {
  return request({
    url: `/admin/category-log/${id}`,
    method: 'get'
  })
}

/**
 * 导出操作日志
 * @param {Object} params - 查询参数
 * @returns {Promise}
 */
export function exportCategoryLogs(params) {
  return request({
    url: '/admin/category-log/export',
    method: 'get',
    params,
    responseType: 'blob'
  })
}

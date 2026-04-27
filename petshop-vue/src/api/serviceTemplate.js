import request from '@/utils/request'

/**
 * 获取服务模板列表
 * @param {Object} params - 查询参数
 * @param {string} params.keyword - 关键字搜索
 * @param {string} params.category - 类目筛选
 * @param {string} params.status - 状态筛选
 * @param {number} params.page - 页码
 * @param {number} params.pageSize - 每页数量
 * @returns {Promise}
 */
export function getServiceTemplates(params) {
  return request({
    url: '/api/service-templates',
    method: 'get',
    params
  })
}

/**
 * 获取服务模板详情
 * @param {number|string} id - 模板 ID
 * @returns {Promise}
 */
export function getServiceTemplateDetail(id) {
  return request({
    url: `/api/service-templates/${id}`,
    method: 'get'
  })
}

/**
 * 创建服务模板
 * @param {Object} data - 模板数据
 * @param {string} data.name - 模板名称
 * @param {string} data.description - 模板描述
 * @param {string} data.category - 适用类目
 * @param {Array} data.serviceItems - 服务项列表
 * @returns {Promise}
 */
export function createServiceTemplate(data) {
  return request({
    url: '/api/service-templates',
    method: 'post',
    data
  })
}

/**
 * 更新服务模板
 * @param {number|string} id - 模板 ID
 * @param {Object} data - 模板数据
 * @returns {Promise}
 */
export function updateServiceTemplate(id, data) {
  return request({
    url: `/api/service-templates/${id}`,
    method: 'put',
    data
  })
}

/**
 * 删除服务模板
 * @param {number|string} id - 模板 ID
 * @returns {Promise}
 */
export function deleteServiceTemplate(id) {
  return request({
    url: `/api/service-templates/${id}`,
    method: 'delete'
  })
}

/**
 * 复制服务模板
 * @param {number|string} id - 模板 ID
 * @returns {Promise}
 */
export function copyServiceTemplate(id) {
  return request({
    url: `/api/service-templates/${id}/copy`,
    method: 'post'
  })
}

/**
 * 启用/禁用服务模板
 * @param {number|string} id - 模板 ID
 * @param {Object} data - 状态数据
 * @param {string} data.status - 状态 'enabled' | 'disabled'
 * @returns {Promise}
 */
export function toggleServiceTemplate(id, data) {
  return request({
    url: `/api/service-templates/${id}/toggle`,
    method: 'patch',
    data
  })
}

/**
 * 获取模板使用统计
 * @param {number|string} id - 模板 ID
 * @returns {Promise}
 */
export function getServiceTemplateUsageStats(id) {
  return request({
    url: `/api/service-templates/${id}/usage-stats`,
    method: 'get'
  })
}

/**
 * 获取可用模板列表
 * @param {Object} params - 查询参数
 * @param {string} params.category - 类目筛选
 * @returns {Promise}
 */
export function getAvailableServiceTemplates(params) {
  return request({
    url: '/api/service-templates/available',
    method: 'get',
    params
  })
}

/**
 * 应用模板创建服务
 * @param {number|string} id - 模板 ID
 * @param {Object} data - 应用数据
 * @param {string} data.merchantId - 商家 ID
 * @param {Object} data.customization - 自定义配置
 * @returns {Promise}
 */
export function applyServiceTemplate(id, data) {
  return request({
    url: `/api/service-templates/${id}/apply`,
    method: 'post',
    data
  })
}

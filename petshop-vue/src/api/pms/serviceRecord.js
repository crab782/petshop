import request from '@/utils/request'

/**
 * 获取服务记录列表
 * @param {Object} params - 查询参数
 * @param {number} params.page - 页码
 * @param {number} params.size - 每页数量
 * @param {string} params.sortBy - 排序字段
 * @param {string} params.sortDir - 排序方向
 * @param {string} params.status - 状态筛选
 * @param {string} params.keyword - 关键字搜索
 */
export function getServiceRecords(params) {
  return request({
    url: '/merchant/pms/service-records',
    method: 'get',
    params
  })
}

/**
 * 创建服务记录
 * @param {Object} data - 服务记录数据
 * @param {number} data.appointmentId - 预约 ID
 * @param {number} data.technicianId - 技师 ID
 * @param {number} data.serviceItemId - 服务项目 ID
 * @param {string} data.startTime - 开始时间
 * @param {string} data.serviceResult - 服务结果
 */
export function createServiceRecord(data) {
  return request({
    url: '/merchant/pms/service-records',
    method: 'post',
    data
  })
}

/**
 * 获取服务记录详情
 * @param {number} id - 记录 ID
 */
export function getServiceRecordDetail(id) {
  return request({
    url: `/merchant/pms/service-records/${id}`,
    method: 'get'
  })
}

/**
 * 更新服务记录
 * @param {number} id - 记录 ID
 * @param {Object} data - 更新数据
 * @param {string} data.endTime - 结束时间
 * @param {string} data.serviceResult - 服务结果
 * @param {Array<string>} data.beforePhotos - 服务前照片
 * @param {Array<string>} data.afterPhotos - 服务后照片
 * @param {number} data.customerSatisfaction - 客户满意度
 */
export function updateServiceRecord(id, data) {
  return request({
    url: `/merchant/pms/service-records/${id}`,
    method: 'put',
    data
  })
}

/**
 * 添加服务反馈
 * @param {number} id - 记录 ID
 * @param {Object} data - 反馈数据
 */
export function addServiceFeedback(id, data) {
  return request({
    url: `/merchant/pms/service-records/${id}/feedback`,
    method: 'post',
    data
  })
}

/**
 * 获取质量检查结果
 * @param {number} id - 记录 ID
 */
export function getQualityChecks(id) {
  return request({
    url: `/merchant/pms/service-records/${id}/quality`,
    method: 'get'
  })
}

/**
 * 创建质量检查
 * @param {number} id - 记录 ID
 * @param {Object} data - 质量检查数据
 */
export function createQualityCheck(id, data) {
  return request({
    url: `/merchant/pms/service-records/${id}/quality`,
    method: 'post',
    data
  })
}

/**
 * 获取服务异常列表
 * @param {Object} params - 查询参数
 */
export function getServiceExceptions(params) {
  return request({
    url: '/merchant/pms/service-exceptions',
    method: 'get',
    params
  })
}

/**
 * 上报服务异常
 * @param {Object} data - 异常数据
 */
export function reportServiceException(data) {
  return request({
    url: '/merchant/pms/service-exceptions',
    method: 'post',
    data
  })
}

/**
 * 处理服务异常
 * @param {number} id - 异常 ID
 * @param {Object} data - 处理数据
 */
export function handleServiceException(id, data) {
  return request({
    url: `/merchant/pms/service-exceptions/${id}`,
    method: 'put',
    data
  })
}

/**
 * 获取服务改进列表
 * @param {Object} params - 查询参数
 */
export function getServiceImprovements(params) {
  return request({
    url: '/merchant/pms/service-improvements',
    method: 'get',
    params
  })
}

/**
 * 创建服务改进
 * @param {Object} data - 改进数据
 */
export function createServiceImprovement(data) {
  return request({
    url: '/merchant/pms/service-improvements',
    method: 'post',
    data
  })
}

/**
 * 更新服务改进
 * @param {number} id - 改进 ID
 * @param {Object} data - 更新数据
 */
export function updateServiceImprovement(id, data) {
  return request({
    url: `/merchant/pms/service-improvements/${id}`,
    method: 'put',
    data
  })
}

/**
 * 获取服务过程统计
 * @param {number} recordId - 记录 ID
 */
export function getServiceProcessStats(recordId) {
  return request({
    url: `/merchant/pms/service-process/${recordId}/stats`,
    method: 'get'
  })
}

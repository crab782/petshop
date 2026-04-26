import request from '@/utils/request'

/**
 * 获取预约列表
 * @param {Object} params - 查询参数
 * @returns {Promise}
 */
export function getAppointmentList(params) {
  return request({
    url: '/merchant/pms/appointments',
    method: 'get',
    params
  })
}

/**
 * 获取预约详情
 * @param {number} id - 预约 ID
 * @returns {Promise}
 */
export function getAppointmentDetail(id) {
  return request({
    url: `/merchant/pms/appointments/${id}`,
    method: 'get'
  })
}

/**
 * 创建预约
 * @param {Object} data - 预约创建数据
 * @returns {Promise}
 */
export function createAppointment(data) {
  return request({
    url: '/merchant/pms/appointments',
    method: 'post',
    data
  })
}

/**
 * 更新预约
 * @param {number} id - 预约 ID
 * @param {Object} data - 预约更新数据
 * @returns {Promise}
 */
export function updateAppointment(id, data) {
  return request({
    url: `/merchant/pms/appointments/${id}`,
    method: 'put',
    data
  })
}

/**
 * 取消预约
 * @param {number} id - 预约 ID
 * @param {string} reason - 取消原因
 * @returns {Promise}
 */
export function cancelAppointment(id, reason) {
  return request({
    url: `/merchant/pms/appointments/${id}`,
    method: 'delete',
    data: { reason }
  })
}

/**
 * 确认预约
 * @param {number} id - 预约 ID
 * @returns {Promise}
 */
export function confirmAppointment(id) {
  return request({
    url: `/merchant/pms/appointments/${id}/confirm`,
    method: 'put'
  })
}

/**
 * 分配技师/兽医
 * @param {number} id - 预约 ID
 * @param {Object} data - 分配数据 { technicianId, veterinarianId }
 * @returns {Promise}
 */
export function allocateTechnician(id, data) {
  return request({
    url: `/merchant/pms/appointments/${id}/allocate`,
    method: 'put',
    data
  })
}

/**
 * 获取预约排队列表
 * @returns {Promise}
 */
export function getAppointmentQueue() {
  return request({
    url: '/merchant/pms/appointments/queue',
    method: 'get'
  })
}

/**
 * 发送预约提醒
 * @param {number} id - 预约 ID
 * @param {Object} data - 提醒数据 { type, content }
 * @returns {Promise}
 */
export function sendReminder(id, data) {
  return request({
    url: `/merchant/pms/appointments/${id}/remind`,
    method: 'put',
    data
  })
}

/**
 * 获取异常预约列表
 * @param {string} status - 异常状态
 * @returns {Promise}
 */
export function getExceptions(status) {
  return request({
    url: '/merchant/pms/appointments/exceptions',
    method: 'get',
    params: { status }
  })
}

/**
 * 上报预约异常
 * @param {number} id - 预约 ID
 * @param {Object} data - 异常数据 { type, description }
 * @returns {Promise}
 */
export function reportException(id, data) {
  return request({
    url: `/merchant/pms/appointments/${id}/exception`,
    method: 'post',
    data
  })
}

/**
 * 获取日历视图数据
 * @param {Object} params - 查询参数 { startDate, endDate, technicianId, status }
 * @returns {Promise}
 */
export function getCalendarData(params) {
  return request({
    url: '/merchant/pms/appointments/calendar',
    method: 'get',
    params
  })
}

/**
 * 获取预约统计
 * @param {Object} params - 查询参数 { startDate, endDate }
 * @returns {Promise}
 */
export function getAppointmentStats(params) {
  return request({
    url: '/merchant/pms/appointments/stats',
    method: 'get',
    params
  })
}

/**
 * 叫号（更新预约状态为服务中）
 * @param {number} id - 预约 ID
 * @returns {Promise}
 */
export function callNumber(id) {
  return updateAppointment(id, { status: 'in_service' })
}

/**
 * 完成服务（更新预约状态为已完成）
 * @param {number} id - 预约 ID
 * @returns {Promise}
 */
export function completeService(id) {
  return updateAppointment(id, { status: 'completed' })
}

/**
 * 开始排队（更新预约状态为排队中）
 * @param {number} id - 预约 ID
 * @returns {Promise}
 */
export function startQueue(id) {
  return updateAppointment(id, { status: 'checked_in' })
}

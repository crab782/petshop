import request from '@/api/request'

export function getTechnicianList(params) {
  return request({
    url: '/api/merchant/pms/technicians',
    method: 'get',
    params
  })
}

export function getTechnicianDetail(id) {
  return request({
    url: `/api/merchant/pms/technicians/${id}`,
    method: 'get'
  })
}

export function createTechnician(data) {
  return request({
    url: '/api/merchant/pms/technicians',
    method: 'post',
    data
  })
}

export function updateTechnician(id, data) {
  return request({
    url: `/api/merchant/pms/technicians/${id}`,
    method: 'put',
    data
  })
}

export function deleteTechnician(id) {
  return request({
    url: `/api/merchant/pms/technicians/${id}`,
    method: 'delete'
  })
}

export function getTechnicianSkills(id) {
  return request({
    url: `/api/merchant/pms/technicians/${id}/skills`,
    method: 'get'
  })
}

export function updateTechnicianSkills(id, data) {
  return request({
    url: `/api/merchant/pms/technicians/${id}/skills`,
    method: 'put',
    data
  })
}

export function getSchedules(params) {
  return request({
    url: '/api/merchant/pms/technicians/schedules',
    method: 'get',
    params
  })
}

export function createSchedule(data) {
  return request({
    url: '/api/merchant/pms/technicians/schedules',
    method: 'post',
    data
  })
}

export function deleteSchedule(id) {
  return request({
    url: `/api/merchant/pms/technicians/schedules/${id}`,
    method: 'delete'
  })
}

export function getLeaves(params) {
  return request({
    url: '/api/merchant/pms/technicians/leaves',
    method: 'get',
    params
  })
}

export function createLeave(data) {
  return request({
    url: '/api/merchant/pms/technicians/leaves',
    method: 'post',
    data
  })
}

export function approveLeave(id, data) {
  return request({
    url: `/api/merchant/pms/technicians/leaves/${id}`,
    method: 'put',
    data
  })
}

export function getTrainings(params) {
  return request({
    url: '/api/merchant/pms/technicians/trainings',
    method: 'get',
    params
  })
}

export function createTraining(data) {
  return request({
    url: '/api/merchant/pms/technicians/trainings',
    method: 'post',
    data
  })
}

export function getAssessments(params) {
  return request({
    url: '/api/merchant/pms/technicians/assessments',
    method: 'get',
    params
  })
}

export function createAssessment(data) {
  return request({
    url: '/api/merchant/pms/technicians/assessments',
    method: 'post',
    data
  })
}

export function getCommissions(params) {
  return request({
    url: '/api/merchant/pms/technicians/commissions',
    method: 'get',
    params
  })
}

export function createCommission(data) {
  return request({
    url: '/api/merchant/pms/technicians/commissions',
    method: 'post',
    data
  })
}

export function createTechnicianLeave(data) {
  return request({ url: '/merchant/pms/technician-leaves', method: 'post', data })
}

export function getTechnicianLeaveRecords() {
  return request({ url: '/merchant/pms/technician-leaves', method: 'get' })
}

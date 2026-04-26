import request from '@/utils/request'

export function createTask(data) {
  return request({
    url: '/merchant/oa/tasks',
    method: 'post',
    data
  })
}

export function getTaskList(params) {
  return request({
    url: '/merchant/oa/tasks',
    method: 'get',
    params
  })
}

export function getTaskDetail(id) {
  return request({
    url: `/merchant/oa/tasks/${id}`,
    method: 'get'
  })
}

export function updateTask(id, data) {
  return request({
    url: `/merchant/oa/tasks/${id}`,
    method: 'put',
    data
  })
}

export function cancelTask(id) {
  return request({
    url: `/merchant/oa/tasks/${id}`,
    method: 'delete'
  })
}

export function updateTaskProgress(id, data) {
  return request({
    url: `/merchant/oa/tasks/${id}/progress`,
    method: 'post',
    data
  })
}

export function completeTask(id) {
  return request({
    url: `/merchant/oa/tasks/${id}/complete`,
    method: 'post'
  })
}

export function getMyTasks(params) {
  return request({
    url: '/merchant/oa/tasks/my',
    method: 'get',
    params
  })
}

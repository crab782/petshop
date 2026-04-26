import request from '@/utils/request'

export function createMeeting(data) {
  return request({
    url: '/merchant/oa/meetings',
    method: 'post',
    data
  })
}

export function getMeetingList(params) {
  return request({
    url: '/merchant/oa/meetings',
    method: 'get',
    params
  })
}

export function getMeetingDetail(id) {
  return request({
    url: `/merchant/oa/meetings/${id}`,
    method: 'get'
  })
}

export function updateMeeting(id, data) {
  return request({
    url: `/merchant/oa/meetings/${id}`,
    method: 'put',
    data
  })
}

export function cancelMeeting(id) {
  return request({
    url: `/merchant/oa/meetings/${id}`,
    method: 'delete'
  })
}

export function addMeetingMinutes(id, data) {
  return request({
    url: `/merchant/oa/meetings/${id}/minutes`,
    method: 'post',
    data
  })
}

export function getMyMeetings(params) {
  return request({
    url: '/merchant/oa/meetings/my',
    method: 'get',
    params
  })
}

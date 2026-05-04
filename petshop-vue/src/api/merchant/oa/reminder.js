import request from '@/api/request'

export function getReminderList(params) {
  return request({
    url: '/merchant/oa/reminders',
    method: 'get',
    params
  })
}

export function getUnreadCount() {
  return request({
    url: '/merchant/oa/reminders/unread-count',
    method: 'get'
  })
}

export function markAsRead(id) {
  return request({
    url: `/merchant/oa/reminders/${id}/read`,
    method: 'post'
  })
}

export function clearReadReminders() {
  return request({
    url: '/merchant/oa/reminders/read',
    method: 'delete'
  })
}

export function deleteReminder(id) {
  return request({
    url: `/merchant/oa/reminders/${id}`,
    method: 'delete'
  })
}

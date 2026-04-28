import { defineStore } from 'pinia'
import { ref } from 'vue'
import { messageApi } from '../api/message'
import type { Message } from '../types'

export const useMessageStore = defineStore('message', () => {
  const unreadCount = ref(0)
  const messages = ref<Message[]>([])

  async function fetchUnreadCount() {
    try {
      const result = await messageApi.getUnreadCount()
      unreadCount.value = result.count
      updateTabBarBadge()
    } catch (error) {
      console.error('fetchUnreadCount error:', error)
    }
  }

  async function fetchMessages(page: number = 1, pageSize: number = 20) {
    try {
      const result = await messageApi.getList({ page, pageSize })
      if (page === 1) {
        messages.value = result.list
      } else {
        messages.value.push(...result.list)
      }
      return result
    } catch (error) {
      throw error
    }
  }

  async function markAsRead(id: number) {
    try {
      await messageApi.markAsRead(id)
      const message = messages.value.find((m) => m.id === id)
      if (message && !message.isRead) {
        message.isRead = true
        unreadCount.value = Math.max(0, unreadCount.value - 1)
        updateTabBarBadge()
      }
    } catch (error) {
      throw error
    }
  }

  async function markAllAsRead() {
    try {
      await messageApi.markAllAsRead()
      messages.value.forEach((m) => (m.isRead = true))
      unreadCount.value = 0
      updateTabBarBadge()
    } catch (error) {
      throw error
    }
  }

  function updateTabBarBadge() {
    if (unreadCount.value > 0) {
      uni.setTabBarBadge({
        index: 3,
        text: unreadCount.value > 99 ? '99+' : String(unreadCount.value),
      })
    } else {
      uni.removeTabBarBadge({ index: 3 })
    }
  }

  return {
    unreadCount,
    messages,
    fetchUnreadCount,
    fetchMessages,
    markAsRead,
    markAllAsRead,
    updateTabBarBadge,
  }
})

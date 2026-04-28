import { defineStore } from 'pinia'
import { ref } from 'vue'
import { isNetworkConnected, showToast } from '../utils/index'

export const useOfflineStore = defineStore('offline', () => {
  const isOnline = ref(true)
  const offlineQueue = ref<any[]>([])

  async function checkNetwork() {
    isOnline.value = await isNetworkConnected()
    if (!isOnline.value) {
      showToast('网络连接已断开', 'none')
    }
  }

  function addToQueue(task: any) {
    offlineQueue.value.push({
      ...task,
      timestamp: Date.now(),
    })
    saveQueue()
  }

  function removeFromQueue(index: number) {
    offlineQueue.value.splice(index, 1)
    saveQueue()
  }

  function saveQueue() {
    try {
      uni.setStorageSync('offlineQueue', JSON.stringify(offlineQueue.value))
    } catch (e) {
      console.error('saveQueue error:', e)
    }
  }

  function loadQueue() {
    try {
      const queue = uni.getStorageSync('offlineQueue')
      if (queue) {
        offlineQueue.value = JSON.parse(queue)
      }
    } catch (e) {
      console.error('loadQueue error:', e)
    }
  }

  async function syncQueue() {
    if (!isOnline.value || offlineQueue.value.length === 0) return

    const queue = [...offlineQueue.value]
    for (let i = 0; i < queue.length; i++) {
      try {
        await executeTask(queue[i])
        removeFromQueue(i)
      } catch (error) {
        console.error('syncQueue error:', error)
      }
    }
  }

  async function executeTask(task: any) {
    // TODO: 执行具体的离线任务
    console.log('executeTask:', task)
  }

  return {
    isOnline,
    offlineQueue,
    checkNetwork,
    addToQueue,
    removeFromQueue,
    saveQueue,
    loadQueue,
    syncQueue,
  }
})

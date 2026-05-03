<template>
  <div class="p-6 bg-gray-50 min-h-[calc(100vh-60px)]">
    <div class="flex justify-between items-center mb-5 bg-white p-5 rounded-lg shadow">
      <div>
        <h1 class="text-2xl text-gray-800 mb-2">排队叫号</h1>
        <div class="text-sm text-gray-500">{{ currentDateTime }}</div>
      </div>
      <div>
        <Button @click="refreshQueue" :disabled="loading" variant="outline" size="icon">
          <RotateCcw class="w-4 h-4" :class="{ 'animate-spin': loading }" />
        </Button>
      </div>
    </div>

    <div v-if="currentCustomer" class="bg-white p-8 rounded-lg shadow mb-5 text-center">
      <div class="text-sm text-gray-500 mb-2">当前服务</div>
      <div class="text-6xl font-bold text-blue-500 mb-5">{{ currentCustomer.queueNumber }}</div>
      <div class="flex justify-center gap-8 mb-5">
        <div class="text-sm">
          <span class="text-gray-500 mr-2">顾客:</span>
          <span>{{ currentCustomer.customerName || '顾客' }}</span>
        </div>
        <div class="text-sm">
          <span class="text-gray-500 mr-2">宠物:</span>
          <span>{{ currentCustomer.petName }}</span>
        </div>
        <div class="text-sm">
          <span class="text-gray-500 mr-2">预约时间:</span>
          <span>{{ formatTime(currentCustomer.appointmentTime) }}</span>
        </div>
      </div>
      <div class="flex justify-center gap-4">
        <Button 
          v-if="currentCustomer.status === 'called'" 
          @click="startService"
          size="lg"
        >
          开始服务
        </Button>
        <Button 
          v-if="currentCustomer.status === 'serving'" 
          @click="completeService"
          variant="success"
          size="lg"
        >
          完成服务
        </Button>
        <Button 
          @click="skipCurrentCustomer"
          variant="outline"
          size="lg"
        >
          跳过
        </Button>
      </div>
    </div>

    <div v-else class="bg-white p-12 rounded-lg shadow mb-5 text-center">
      <div class="text-gray-500 mb-4">暂无服务中的顾客</div>
      <Button @click="callNext">开始叫号</Button>
    </div>

    <div class="mb-5 text-center">
      <Button 
        @click="callNext"
        :disabled="waitingQueue.length === 0"
        size="lg"
        class="w-[200px] h-[60px] text-lg"
      >
        <Bell class="w-5 h-5 mr-2" />
        叫号
      </Button>
    </div>

    <div class="grid grid-cols-3 gap-5 mb-5">
      <div class="bg-white p-4 rounded-lg shadow text-center">
        <div class="text-3xl font-bold text-blue-500 mb-2">{{ statistics.totalWaiting }}</div>
        <div class="text-sm text-gray-500">等待中</div>
      </div>
      <div class="bg-white p-4 rounded-lg shadow text-center">
        <div class="text-3xl font-bold text-blue-500 mb-2">{{ statistics.completedToday }}</div>
        <div class="text-sm text-gray-500">今日完成</div>
      </div>
      <div class="bg-white p-4 rounded-lg shadow text-center">
        <div class="text-3xl font-bold text-blue-500 mb-2">{{ statistics.avgWaitTime }}分钟</div>
        <div class="text-sm text-gray-500">平均等待</div>
      </div>
    </div>

    <div class="bg-white p-5 rounded-lg shadow">
      <div class="flex justify-between items-center mb-5">
        <h2 class="text-lg text-gray-800">等待队列</h2>
        <Badge variant="outline">{{ waitingQueue.length }} 人等待</Badge>
      </div>

      <div v-if="loading" class="flex justify-center items-center p-8">
        <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
      </div>
      
      <div v-else-if="waitingQueue.length === 0" class="text-center text-gray-500 py-8">
        暂无等待顾客
      </div>

      <table v-else class="w-full">
        <thead class="bg-gray-50 border-b">
          <tr>
            <th class="px-4 py-3 text-center text-sm font-medium">排队号</th>
            <th class="px-4 py-3 text-left text-sm font-medium">顾客</th>
            <th class="px-4 py-3 text-left text-sm font-medium">宠物</th>
            <th class="px-4 py-3 text-left text-sm font-medium">预约时间</th>
            <th class="px-4 py-3 text-left text-sm font-medium">签到时间</th>
            <th class="px-4 py-3 text-center text-sm font-medium">签到类型</th>
            <th class="px-4 py-3 text-center text-sm font-medium">状态</th>
            <th class="px-4 py-3 text-center text-sm font-medium">操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="row in waitingQueue" :key="row.id" class="border-b hover:bg-gray-50">
            <td class="px-4 py-3 text-center">
              <span class="text-lg font-bold text-blue-500">{{ row.queueNumber }}</span>
            </td>
            <td class="px-4 py-3">{{ row.customerName || '顾客' }}</td>
            <td class="px-4 py-3">{{ row.petName }}</td>
            <td class="px-4 py-3">{{ formatTime(row.appointmentTime) }}</td>
            <td class="px-4 py-3">{{ formatTime(row.checkInTime) }}</td>
            <td class="px-4 py-3 text-center">
              <Badge :variant="getCheckInTypeVariant(row.checkInType)" size="sm">
                {{ getCheckInTypeText(row.checkInType) }}
              </Badge>
            </td>
            <td class="px-4 py-3 text-center">
              <Badge :variant="row.status === 'waiting' ? 'secondary' : 'default'" size="sm">
                {{ row.status === 'waiting' ? '等待中' : '已叫号' }}
              </Badge>
            </td>
            <td class="px-4 py-3 text-center">
              <div class="flex justify-center gap-2">
                <Button 
                  v-if="row.status === 'called'"
                  size="sm"
                  @click="completeQueueItem(row)"
                >
                  完成
                </Button>
                <Button 
                  variant="outline"
                  size="sm"
                  @click="skipQueueItem(row)"
                >
                  跳过
                </Button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed } from 'vue'
import { toast } from 'sonner'
import { RotateCcw, Bell } from 'lucide-vue-next'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { useMerchantStore } from '@/stores/merchant'
import {
  getWaitingQueue,
  callNext as callNextApi,
  completeService as completeServiceApi,
  skipCustomer as skipCustomerApi
} from '@/api/merchant'

interface QueueItem {
  id: number
  queueNumber: number
  customerName?: string
  petName: string
  appointmentTime: string
  checkInTime: string
  checkInType: 'early' | 'normal' | 'late'
  status: 'waiting' | 'called' | 'serving' | 'completed' | 'skipped'
}

interface Statistics {
  totalWaiting: number
  completedToday: number
  avgWaitTime: number
}

const merchantStore = useMerchantStore()
const loading = ref(false)
const calling = ref(false)
const waitingQueue = ref<QueueItem[]>([])
const statistics = ref<Statistics>({
  totalWaiting: 0,
  completedToday: 0,
  avgWaitTime: 0
})
const currentDateTime = ref('')
let refreshTimer: number | null = null

const currentCustomer = computed(() => {
  return waitingQueue.value.find(item => item.status === 'called' || item.status === 'serving')
})

const updateDateTime = () => {
  const now = new Date()
  const options: Intl.DateTimeFormatOptions = {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    weekday: 'long',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false
  }
  currentDateTime.value = now.toLocaleString('zh-CN', options)
}

const formatTime = (time: string) => {
  if (!time) return '-'
  const date = new Date(time)
  return date.toLocaleString('zh-CN', {
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

const getCheckInTypeVariant = (type: string): 'default' | 'secondary' | 'destructive' | 'outline' => {
  switch (type) {
    case 'early':
      return 'default'
    case 'normal':
      return 'outline'
    case 'late':
      return 'destructive'
    default:
      return 'outline'
  }
}

const getCheckInTypeText = (type: string) => {
  switch (type) {
    case 'early':
      return '提前'
    case 'normal':
      return '准时'
    case 'late':
      return '迟到'
    default:
      return '未知'
  }
}

const fetchQueueData = async () => {
  loading.value = true
  try {
    const merchantId = merchantStore.merchantInfo?.id
    if (!merchantId) {
      toast.warning('请先登录')
      return
    }
    
    const response = await getWaitingQueue(merchantId)
    if (response.data) {
      waitingQueue.value = response.data.queue || []
      statistics.value = {
        totalWaiting: response.data.totalWaiting || 0,
        completedToday: response.data.completedToday || 0,
        avgWaitTime: response.data.avgWaitTime || 0
      }
    }
  } catch (error) {
    console.error('获取排队数据失败:', error)
    toast.error('获取排队数据失败')
  } finally {
    loading.value = false
  }
}

const refreshQueue = () => {
  fetchQueueData()
}

const callNext = async () => {
  calling.value = true
  try {
    const merchantId = merchantStore.merchantInfo?.id
    if (!merchantId) {
      toast.warning('请先登录')
      return
    }

    const response = await callNextApi(merchantId)
    if (response.data) {
      toast.success(`叫号成功，请 ${response.data.queueNumber} 号顾客到服务台`)
      await fetchQueueData()
    }
  } catch (error: any) {
    console.error('叫号失败:', error)
    toast.error(error.response?.data?.message || '叫号失败')
  } finally {
    calling.value = false
  }
}

const startService = () => {
  if (currentCustomer.value) {
    const index = waitingQueue.value.findIndex(item => item.id === currentCustomer.value!.id)
    if (index !== -1) {
      waitingQueue.value[index].status = 'serving'
      toast.success('开始服务')
    }
  }
}

const completeService = async () => {
  if (!currentCustomer.value) return
  
  try {
    const merchantId = merchantStore.merchantInfo?.id
    if (!merchantId) {
      toast.warning('请先登录')
      return
    }

    await completeServiceApi(currentCustomer.value.id, merchantId)
    toast.success('服务完成')
    await fetchQueueData()
  } catch (error: any) {
    console.error('完成服务失败:', error)
    toast.error(error.response?.data?.message || '完成服务失败')
  }
}

const skipCurrentCustomer = async () => {
  if (!currentCustomer.value) return
  
  try {
    const merchantId = merchantStore.merchantInfo?.id
    if (!merchantId) {
      toast.warning('请先登录')
      return
    }

    await skipCustomerApi(currentCustomer.value.id, merchantId)
    toast.success('已跳过该顾客')
    await fetchQueueData()
  } catch (error: any) {
    console.error('跳过失败:', error)
    toast.error(error.response?.data?.message || '跳过失败')
  }
}

const completeQueueItem = async (row: QueueItem) => {
  try {
    const merchantId = merchantStore.merchantInfo?.id
    if (!merchantId) {
      toast.warning('请先登录')
      return
    }

    await completeServiceApi(row.id, merchantId)
    toast.success('服务完成')
    await fetchQueueData()
  } catch (error: any) {
    console.error('完成服务失败:', error)
    toast.error(error.response?.data?.message || '完成服务失败')
  }
}

const skipQueueItem = async (row: QueueItem) => {
  try {
    const merchantId = merchantStore.merchantInfo?.id
    if (!merchantId) {
      toast.warning('请先登录')
      return
    }

    await skipCustomerApi(row.id, merchantId)
    toast.success('已跳过该顾客')
    await fetchQueueData()
  } catch (error: any) {
    console.error('跳过失败:', error)
    toast.error(error.response?.data?.message || '跳过失败')
  }
}

onMounted(() => {
  updateDateTime()
  setInterval(updateDateTime, 1000)
  fetchQueueData()
  
  refreshTimer = window.setInterval(() => {
    fetchQueueData()
  }, 30000)
})

onUnmounted(() => {
  if (refreshTimer) {
    clearInterval(refreshTimer)
  }
})
</script>

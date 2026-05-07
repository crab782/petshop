﻿<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed } from 'vue'
import { toast } from 'sonner'
import { RefreshCw, MapPin } from 'lucide-vue-next'
import { checkIn, getQueueStatus, getCurrentQueue, getTodayAppointment, type AppointmentDetail, type QueueStatus, type CurrentQueue } from '@/api/user'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

const currentTime = ref(new Date())
const loading = ref(false)
const checkInLoading = ref(false)
const todayAppointment = ref<AppointmentDetail | null>(null)
const queueStatus = ref<QueueStatus | null>(null)
const currentQueue = ref<CurrentQueue | null>(null)
const hasCheckedIn = ref(false)

let timeInterval: number | null = null
let queueInterval: number | null = null

const formattedDate = computed(() => {
  const year = currentTime.value.getFullYear()
  const month = String(currentTime.value.getMonth() + 1).padStart(2, '0')
  const day = String(currentTime.value.getDate()).padStart(2, '0')
  const weekDays = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六']
  const weekDay = weekDays[currentTime.value.getDay()]
  return `${year}年${month}月${day}日 ${weekDay}`
})

const formattedTime = computed(() => {
  const hours = String(currentTime.value.getHours()).padStart(2, '0')
  const minutes = String(currentTime.value.getMinutes()).padStart(2, '0')
  const seconds = String(currentTime.value.getSeconds()).padStart(2, '0')
  return `${hours}:${minutes}:${seconds}`
})

const canCheckIn = computed(() => {
  if (!todayAppointment.value) return false
  return todayAppointment.value.status === 'paid' && !hasCheckedIn.value
})

const statusTagType = (status: string): 'warning' | 'success' | 'default' | 'secondary' => {
  const map: Record<string, 'warning' | 'success' | 'default' | 'secondary'> = {
    'pending': 'warning',
    'paid': 'success',
    'checked_in': 'default',
    'completed': 'success',
    'cancelled': 'secondary'
  }
  return map[status] || 'secondary'
}

const statusLabelMap: Record<string, string> = {
  'pending': '待支付',
  'paid': '已支付',
  'checked_in': '已签到',
  'completed': '已完成',
  'cancelled': '已取消'
}

const getStatusLabel = (status: string) => {
  return statusLabelMap[status] || status
}

const updateTime = () => {
  currentTime.value = new Date()
}

const fetchTodayAppointment = async () => {
  loading.value = true
  try {
    const res = await getTodayAppointment()
    todayAppointment.value = res || null
    if (todayAppointment.value && todayAppointment.value.status === 'checked_in') {
      hasCheckedIn.value = true
      await fetchQueueStatus()
    }
  } catch {
    toast.error('获取今日预约信息失败')
  } finally {
    loading.value = false
  }
}

const fetchQueueStatus = async () => {
  if (!todayAppointment.value) return
  try {
    const res = await getQueueStatus(todayAppointment.value.id)
    queueStatus.value = res || null
  } catch {
    toast.error('获取排队状态失败')
  }
}

const fetchCurrentQueue = async () => {
  if (!todayAppointment.value) return
  try {
    const res = await getCurrentQueue(todayAppointment.value.merchantId)
    currentQueue.value = res || null
  } catch {
    toast.error('获取当前排队信息失败')
  }
}

const handleCheckIn = async () => {
  if (!todayAppointment.value) return
  
  checkInLoading.value = true
  try {
    await checkIn(todayAppointment.value.id)
    toast.success('签到成功！')
    hasCheckedIn.value = true
    await fetchQueueStatus()
    await fetchCurrentQueue()
    startQueuePolling()
  } catch (error: any) {
    toast.error(error.message || '签到失败，请重试')
  } finally {
    checkInLoading.value = false
  }
}

const handleRefresh = async () => {
  loading.value = true
  try {
    await fetchTodayAppointment()
    if (hasCheckedIn.value) {
      await fetchQueueStatus()
      await fetchCurrentQueue()
    }
    toast.success('刷新成功')
  } finally {
    loading.value = false
  }
}

const startQueuePolling = () => {
  if (queueInterval) {
    clearInterval(queueInterval)
  }
  queueInterval = window.setInterval(() => {
    fetchQueueStatus()
    fetchCurrentQueue()
  }, 10000)
}

const stopQueuePolling = () => {
  if (queueInterval) {
    clearInterval(queueInterval)
    queueInterval = null
  }
}

onMounted(() => {
  timeInterval = window.setInterval(updateTime, 1000)
  fetchTodayAppointment()
})

onUnmounted(() => {
  if (timeInterval) {
    clearInterval(timeInterval)
  }
  stopQueuePolling()
})
</script>

<template>
  <div class="min-h-screen bg-gradient-to-br from-indigo-500 to-purple-600 px-4 py-8">
    <div class="text-center mb-8 text-white">
      <h1 class="text-3xl font-bold mb-5 drop-shadow-lg">签到排队</h1>
      <div class="bg-white/20 backdrop-blur-md rounded-2xl p-5 inline-block shadow-xl">
        <div class="text-lg font-medium mb-2">{{ formattedDate }}</div>
        <div class="text-4xl font-bold tracking-wider font-mono">{{ formattedTime }}</div>
      </div>
    </div>

    <div v-if="loading" class="flex justify-center py-20">
      <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-white"></div>
    </div>

    <div v-else-if="!todayAppointment" class="max-w-2xl mx-auto bg-white rounded-2xl p-16 shadow-xl text-center">
      <p class="text-gray-500 mb-6">今日暂无预约</p>
      <Button @click="$router.push('/user/services/list')">去预约服务</Button>
    </div>

    <template v-else>
      <div class="max-w-3xl mx-auto space-y-6">
        <Card class="rounded-2xl shadow-xl overflow-hidden">
          <CardHeader class="flex flex-row items-center justify-between pb-3">
            <CardTitle class="text-xl">预约信息</CardTitle>
            <Badge :variant="statusTagType(todayAppointment.status)" class="text-base px-3 py-1">
              {{ getStatusLabel(todayAppointment.status) }}
            </Badge>
          </CardHeader>
          <CardContent>
            <div class="grid gap-4">
              <div class="flex items-center py-3 border-b">
                <span class="text-gray-500 min-w-24 font-medium">服务名称：</span>
                <span class="text-gray-900">{{ todayAppointment.serviceName }}</span>
              </div>
              <div class="flex items-center py-3 border-b">
                <span class="text-gray-500 min-w-24 font-medium">商家名称：</span>
                <span class="text-gray-900">{{ todayAppointment.merchantName }}</span>
              </div>
              <div class="flex items-center py-3 border-b">
                <span class="text-gray-500 min-w-24 font-medium">商家地址：</span>
                <span class="text-gray-900">{{ todayAppointment.merchantAddress }}</span>
              </div>
              <div class="flex items-center py-3 border-b">
                <span class="text-gray-500 min-w-24 font-medium">预约时间：</span>
                <span class="text-gray-900">{{ todayAppointment.appointmentTime }}</span>
              </div>
              <div class="flex items-center py-3 border-b">
                <span class="text-gray-500 min-w-24 font-medium">宠物名称：</span>
                <span class="text-gray-900">{{ todayAppointment.petName }}</span>
              </div>
              <div class="flex items-center py-3">
                <span class="text-gray-500 min-w-24 font-medium">服务价格：</span>
                <span class="text-xl font-bold text-red-500">¥{{ todayAppointment.totalPrice }}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <div v-if="canCheckIn" class="text-center space-y-5 py-10">
          <Button
            size="lg"
            :loading="checkInLoading"
            class="w-52 h-52 rounded-full text-2xl font-bold bg-gradient-to-br from-indigo-500 to-purple-600 shadow-xl hover:shadow-2xl hover:-translate-y-1.5 transition-all"
            @click="handleCheckIn"
          >
            <MapPin class="w-8 h-8 mr-2" />
            立即签到
          </Button>
          <p class="text-white/90 text-sm">请在到达商家后点击签到按钮进行排队</p>
        </div>

        <div v-if="hasCheckedIn && queueStatus" class="space-y-6">
          <Card class="rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 text-white border-0 shadow-xl">
            <CardContent class="text-center py-10">
              <div class="text-lg text-white/90 mb-4">您的排队号码</div>
              <div class="text-8xl font-bold drop-shadow-lg">{{ queueStatus.queueNumber }}</div>
            </CardContent>
          </Card>

          <Card class="rounded-2xl shadow-xl">
            <CardContent class="p-5">
              <div class="grid grid-cols-3 gap-5">
                <div class="text-center">
                  <div class="text-sm text-gray-500 mb-2">当前位置</div>
                  <div class="text-4xl font-bold text-indigo-500">{{ queueStatus.position }}</div>
                  <div class="text-xs text-gray-400 mt-1">位</div>
                </div>
                <div class="text-center">
                  <div class="text-sm text-gray-500 mb-2">预计等待</div>
                  <div class="text-4xl font-bold text-gray-900">{{ queueStatus.estimatedWaitTime }}</div>
                  <div class="text-xs text-gray-400 mt-1">分钟</div>
                </div>
                <div class="text-center">
                  <div class="text-sm text-gray-500 mb-2">前方人数</div>
                  <div class="text-4xl font-bold text-gray-900">{{ queueStatus.peopleAhead }}</div>
                  <div class="text-xs text-gray-400 mt-1">人</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card v-if="currentQueue" class="rounded-2xl bg-gradient-to-br from-pink-400 to-red-500 text-white border-0 shadow-xl">
            <CardContent class="text-center py-8">
              <div class="text-lg text-white/90 mb-3">当前叫号</div>
              <div class="text-5xl font-bold drop-shadow-lg">{{ currentQueue.currentServing }}</div>
            </CardContent>
          </Card>

          <Card class="rounded-2xl shadow-xl">
            <CardContent class="text-center py-5">
              <MapPin class="w-8 h-8 text-indigo-500 mx-auto mb-3" />
              <p class="text-gray-600">请在前一位顾客完成后前往服务</p>
              <p class="text-gray-600 mt-2">排队号码将用于叫号</p>
            </CardContent>
          </Card>
        </div>

        <div v-if="hasCheckedIn" class="text-center space-y-3 pt-8">
          <Button
            variant="outline"
            :loading="loading"
            size="lg"
            class="w-14 h-14 rounded-full bg-white border-2 border-indigo-500 text-indigo-500 hover:bg-indigo-500 hover:text-white transition-all"
            @click="handleRefresh"
          >
            <RefreshCw class="w-5 h-5" />
          </Button>
          <p class="text-white/70 text-xs">点击刷新排队状态</p>
        </div>
      </div>
    </template>
  </div>
</template>

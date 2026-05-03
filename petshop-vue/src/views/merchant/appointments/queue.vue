<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { toast } from 'sonner'
import { Bell, VideoPlay, Check, Skip, RefreshCw, User } from 'lucide-vue-next'
import { getAppointmentQueue, callNumber, completeService } from '@/api/merchant/pms/appointment'
import Button from '@/components/ui/button/Button.vue'
import Card from '@/components/ui/card/Card.vue'
import CardContent from '@/components/ui/card/CardContent.vue'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import Input from '@/components/ui/input/Input.vue'
import dayjs from 'dayjs'

interface QueueItem {
  appointmentId: number
  queueNumber: number
  userName: string
  petName: string
  serviceItemName: string
  appointmentTime: string
  status: string
  technicianName?: string
}

const queueList = ref<QueueItem[]>([])
const loading = ref(false)
const dialogVisible = ref(false)
const currentAppointment = ref<QueueItem | null>(null)
const remark = ref('')

let refreshTimer: number | null = null

const waitingQueue = computed(() => {
  return queueList.value.filter(item => item.status === 'checked_in')
})

const inServiceQueue = computed(() => {
  return queueList.value.filter(item => item.status === 'in_service')
})

const todayCount = computed(() => {
  const today = dayjs().format('YYYY-MM-DD')
  return queueList.value.filter(item =>
    dayjs(item.appointmentTime).format('YYYY-MM-DD') === today
  ).length
})

const fetchQueue = async () => {
  loading.value = true
  try {
    const res = await getAppointmentQueue()
    queueList.value = res || []
  } catch (error) {
    console.error('获取排队列表失败:', error)
    toast.error('获取排队列表失败，请稍后重试')
    queueList.value = []
  } finally {
    loading.value = false
  }
}

const handleCallNumber = async (row: QueueItem) => {
  try {
    await callNumber(row.appointmentId)
    toast.success(`叫号成功，请${row.userName}的宠物${row.petName}开始服务`)
    fetchQueue()
  } catch (error) {
    console.error('叫号失败:', error)
    toast.error('叫号失败，请稍后重试')
  }
}

const handleComplete = async (row: QueueItem) => {
  try {
    await completeService(row.appointmentId)
    toast.success('服务已完成')
    fetchQueue()
  } catch (error) {
    console.error('完成服务失败:', error)
    toast.error('操作失败，请稍后重试')
  }
}

const handleSkip = (row: QueueItem) => {
  currentAppointment.value = row
  remark.value = ''
  dialogVisible.value = true
}

const confirmSkip = async () => {
  if (!currentAppointment.value) return
  toast.success('已跳过该预约')
  dialogVisible.value = false
  currentAppointment.value = null
  fetchQueue()
}

const closeDialog = () => {
  dialogVisible.value = false
  currentAppointment.value = null
  remark.value = ''
}

const startAutoRefresh = () => {
  refreshTimer = window.setInterval(() => {
    fetchQueue()
  }, 10000)
}

const stopAutoRefresh = () => {
  if (refreshTimer) {
    clearInterval(refreshTimer)
    refreshTimer = null
  }
}

onMounted(() => {
  fetchQueue()
  startAutoRefresh()
})

onUnmounted(() => {
  stopAutoRefresh()
})
</script>

<template>
  <div class="p-6 space-y-6">
    <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
      <Card>
        <CardContent class="pt-6 text-center">
          <div class="flex items-center justify-center gap-2 mb-2">
            <User class="h-5 w-5 text-blue-500" />
            <span class="text-sm text-gray-500">今日排队总数</span>
          </div>
          <p class="text-3xl font-semibold text-gray-900">{{ todayCount }}</p>
        </CardContent>
      </Card>
      <Card>
        <CardContent class="pt-6 text-center">
          <div class="flex items-center justify-center gap-2 mb-2">
            <Bell class="h-5 w-5 text-yellow-500" />
            <span class="text-sm text-gray-500">等待中</span>
          </div>
          <p class="text-3xl font-semibold text-yellow-500">{{ waitingQueue.length }}</p>
        </CardContent>
      </Card>
      <Card>
        <CardContent class="pt-6 text-center">
          <div class="flex items-center justify-center gap-2 mb-2">
            <VideoPlay class="h-5 w-5 text-blue-500" />
            <span class="text-sm text-gray-500">服务中</span>
          </div>
          <p class="text-3xl font-semibold text-blue-500">{{ inServiceQueue.length }}</p>
        </CardContent>
      </Card>
    </div>

    <Card>
      <CardContent class="pt-6">
        <div class="flex justify-between items-center mb-4">
          <h3 class="text-lg font-semibold text-gray-900">排队叫号管理</h3>
          <Button variant="outline" size="sm" @click="fetchQueue">
            <RefreshCw class="h-4 w-4 mr-1" />
            刷新
          </Button>
        </div>

        <Tabs default-value="waiting">
          <TabsList class="mb-4">
            <TabsTrigger value="waiting">等待队列</TabsTrigger>
            <TabsTrigger value="in-service">服务中</TabsTrigger>
          </TabsList>

          <TabsContent value="waiting">
            <div class="border rounded-lg overflow-hidden">
              <table class="w-full">
                <thead class="bg-gray-50 border-b">
                  <tr>
                    <th class="px-4 py-3 text-left text-sm font-medium text-gray-500 w-24">排队号</th>
                    <th class="px-4 py-3 text-left text-sm font-medium text-gray-500 w-28">用户名称</th>
                    <th class="px-4 py-3 text-left text-sm font-medium text-gray-500 w-24">宠物名称</th>
                    <th class="px-4 py-3 text-left text-sm font-medium text-gray-500">服务项目</th>
                    <th class="px-4 py-3 text-left text-sm font-medium text-gray-500 w-40">预约时间</th>
                    <th class="px-4 py-3 text-left text-sm font-medium text-gray-500 w-28">技师</th>
                    <th class="px-4 py-3 text-left text-sm font-medium text-gray-500 w-44">操作</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-if="waitingQueue.length === 0 && !loading">
                    <td colspan="7" class="px-4 py-8 text-center text-gray-500">暂无等待叫号的预约</td>
                  </tr>
                  <tr v-for="row in waitingQueue" :key="row.appointmentId" class="border-b hover:bg-gray-50">
                    <td class="px-4 py-3">
                      <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-sm font-medium bg-yellow-100 text-yellow-800">
                        {{ row.queueNumber }}
                      </span>
                    </td>
                    <td class="px-4 py-3 text-sm">{{ row.userName }}</td>
                    <td class="px-4 py-3 text-sm">{{ row.petName }}</td>
                    <td class="px-4 py-3 text-sm">{{ row.serviceItemName }}</td>
                    <td class="px-4 py-3 text-sm">{{ dayjs(row.appointmentTime).format('YYYY-MM-DD HH:mm') }}</td>
                    <td class="px-4 py-3 text-sm">{{ row.technicianName || '-' }}</td>
                    <td class="px-4 py-3">
                      <div class="flex gap-2">
                        <Button variant="default" size="sm" class="bg-green-500 hover:bg-green-600" @click="handleCallNumber(row)">
                          <Bell class="h-4 w-4 mr-1" />
                          叫号
                        </Button>
                        <Button variant="outline" size="sm" @click="handleSkip(row)">
                          <Skip class="h-4 w-4 mr-1" />
                          跳过
                        </Button>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </TabsContent>

          <TabsContent value="in-service">
            <div class="border rounded-lg overflow-hidden">
              <table class="w-full">
                <thead class="bg-gray-50 border-b">
                  <tr>
                    <th class="px-4 py-3 text-left text-sm font-medium text-gray-500 w-24">排队号</th>
                    <th class="px-4 py-3 text-left text-sm font-medium text-gray-500 w-28">用户名称</th>
                    <th class="px-4 py-3 text-left text-sm font-medium text-gray-500 w-24">宠物名称</th>
                    <th class="px-4 py-3 text-left text-sm font-medium text-gray-500">服务项目</th>
                    <th class="px-4 py-3 text-left text-sm font-medium text-gray-500 w-40">预约时间</th>
                    <th class="px-4 py-3 text-left text-sm font-medium text-gray-500 w-28">技师</th>
                    <th class="px-4 py-3 text-left text-sm font-medium text-gray-500 w-32">操作</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-if="inServiceQueue.length === 0 && !loading">
                    <td colspan="7" class="px-4 py-8 text-center text-gray-500">暂无服务中的预约</td>
                  </tr>
                  <tr v-for="row in inServiceQueue" :key="row.appointmentId" class="border-b hover:bg-gray-50">
                    <td class="px-4 py-3">
                      <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
                        {{ row.queueNumber }}
                      </span>
                    </td>
                    <td class="px-4 py-3 text-sm">{{ row.userName }}</td>
                    <td class="px-4 py-3 text-sm">{{ row.petName }}</td>
                    <td class="px-4 py-3 text-sm">{{ row.serviceItemName }}</td>
                    <td class="px-4 py-3 text-sm">{{ dayjs(row.appointmentTime).format('YYYY-MM-DD HH:mm') }}</td>
                    <td class="px-4 py-3 text-sm">{{ row.technicianName || '-' }}</td>
                    <td class="px-4 py-3">
                      <Button variant="default" size="sm" @click="handleComplete(row)">
                        <Check class="h-4 w-4 mr-1" />
                        完成服务
                      </Button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>

    <Dialog :open="dialogVisible" @update:open="dialogVisible = $event">
      <DialogContent>
        <DialogHeader>
          <DialogTitle>跳过排队</DialogTitle>
        </DialogHeader>
        <div class="space-y-4 py-4">
          <div class="space-y-2">
            <label class="text-sm font-medium text-gray-700">跳过原因</label>
            <textarea
              v-model="remark"
              placeholder="请输入跳过原因"
              rows="4"
              class="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            ></textarea>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="closeDialog">取消</Button>
          <Button variant="default" class="bg-yellow-500 hover:bg-yellow-600" @click="confirmSkip">确认跳过</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>

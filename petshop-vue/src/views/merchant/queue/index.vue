<template>
  <div class="queue-page">
    <div class="header-section">
      <div class="header-left">
        <h1>排队叫号</h1>
        <div class="datetime">{{ currentDateTime }}</div>
      </div>
      <div class="header-right">
        <el-button @click="refreshQueue" :loading="loading" circle>
          <el-icon><Refresh /></el-icon>
        </el-button>
      </div>
    </div>

    <div class="current-serving" v-if="currentCustomer">
      <div class="serving-label">当前服务</div>
      <div class="queue-number-large">{{ currentCustomer.queueNumber }}</div>
      <div class="customer-info">
        <div class="info-item">
          <span class="label">顾客:</span>
          <span>{{ currentCustomer.customerName || '顾客' }}</span>
        </div>
        <div class="info-item">
          <span class="label">宠物:</span>
          <span>{{ currentCustomer.petName }}</span>
        </div>
        <div class="info-item">
          <span class="label">预约时间:</span>
          <span>{{ formatTime(currentCustomer.appointmentTime) }}</span>
        </div>
      </div>
      <div class="action-buttons">
        <el-button type="primary" size="large" @click="startService" v-if="currentCustomer.status === 'called'">
          开始服务
        </el-button>
        <el-button type="success" size="large" @click="completeService" v-if="currentCustomer.status === 'serving'">
          完成服务
        </el-button>
        <el-button size="large" @click="skipCurrentCustomer">
          跳过
        </el-button>
      </div>
    </div>

    <div class="current-serving empty" v-else>
      <el-empty description="暂无服务中的顾客">
        <el-button type="primary" @click="callNext">开始叫号</el-button>
      </el-empty>
    </div>

    <div class="call-next-section">
      <el-button 
        type="primary" 
        size="large" 
        class="call-next-btn"
        @click="callNext"
        :loading="calling"
        :disabled="waitingQueue.length === 0"
      >
        <el-icon><Bell /></el-icon>
        叫号
      </el-button>
    </div>

    <div class="statistics-section">
      <el-row :gutter="20">
        <el-col :span="8">
          <el-card shadow="hover" class="stat-card">
            <div class="stat-value">{{ statistics.totalWaiting }}</div>
            <div class="stat-label">等待中</div>
          </el-card>
        </el-col>
        <el-col :span="8">
          <el-card shadow="hover" class="stat-card">
            <div class="stat-value">{{ statistics.completedToday }}</div>
            <div class="stat-label">今日完成</div>
          </el-card>
        </el-col>
        <el-col :span="8">
          <el-card shadow="hover" class="stat-card">
            <div class="stat-value">{{ statistics.avgWaitTime }}分钟</div>
            <div class="stat-label">平均等待</div>
          </el-card>
        </el-col>
      </el-row>
    </div>

    <div class="waiting-queue-section">
      <div class="section-header">
        <h2>等待队列</h2>
        <el-tag type="info">{{ waitingQueue.length }} 人等待</el-tag>
      </div>

      <el-table 
        :data="waitingQueue" 
        v-loading="loading"
        style="width: 100%"
        :empty-text="'暂无等待顾客'"
      >
        <el-table-column prop="queueNumber" label="排队号" width="100" align="center">
          <template #default="{ row }">
            <span class="queue-number">{{ row.queueNumber }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="customerName" label="顾客" width="120">
          <template #default="{ row }">
            {{ row.customerName || '顾客' }}
          </template>
        </el-table-column>
        <el-table-column prop="petName" label="宠物" width="120" />
        <el-table-column prop="appointmentTime" label="预约时间" width="160">
          <template #default="{ row }">
            {{ formatTime(row.appointmentTime) }}
          </template>
        </el-table-column>
        <el-table-column prop="checkInTime" label="签到时间" width="160">
          <template #default="{ row }">
            {{ formatTime(row.checkInTime) }}
          </template>
        </el-table-column>
        <el-table-column prop="checkInType" label="签到类型" width="100" align="center">
          <template #default="{ row }">
            <el-tag 
              :type="getCheckInTypeColor(row.checkInType)"
              size="small"
            >
              {{ getCheckInTypeText(row.checkInType) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100" align="center">
          <template #default="{ row }">
            <el-tag 
              :type="row.status === 'waiting' ? 'warning' : 'success'"
              size="small"
            >
              {{ row.status === 'waiting' ? '等待中' : '已叫号' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="180" align="center">
          <template #default="{ row }">
            <el-button 
              type="primary" 
              size="small" 
              @click="completeQueueItem(row)"
              v-if="row.status === 'called'"
            >
              完成
            </el-button>
            <el-button 
              type="warning" 
              size="small" 
              @click="skipQueueItem(row)"
            >
              跳过
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed } from 'vue'
import { ElMessage, ElNotification } from 'element-plus'
import { Refresh, Bell } from '@element-plus/icons-vue'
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

const getCheckInTypeColor = (type: string) => {
  switch (type) {
    case 'early':
      return 'success'
    case 'normal':
      return 'info'
    case 'late':
      return 'danger'
    default:
      return 'info'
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
      ElMessage.warning('请先登录')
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
    ElMessage.error('获取排队数据失败')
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
      ElMessage.warning('请先登录')
      return
    }

    const response = await callNextApi(merchantId)
    if (response.data) {
      ElNotification({
        title: '叫号成功',
        message: `请 ${response.data.queueNumber} 号顾客到服务台`,
        type: 'success',
        duration: 5000
      })
      await fetchQueueData()
    }
  } catch (error: any) {
    console.error('叫号失败:', error)
    ElMessage.error(error.response?.data?.message || '叫号失败')
  } finally {
    calling.value = false
  }
}

const startService = () => {
  if (currentCustomer.value) {
    const index = waitingQueue.value.findIndex(item => item.id === currentCustomer.value!.id)
    if (index !== -1) {
      waitingQueue.value[index].status = 'serving'
      ElMessage.success('开始服务')
    }
  }
}

const completeService = async () => {
  if (!currentCustomer.value) return
  
  try {
    const merchantId = merchantStore.merchantInfo?.id
    if (!merchantId) {
      ElMessage.warning('请先登录')
      return
    }

    await completeServiceApi(currentCustomer.value.id, merchantId)
    ElMessage.success('服务完成')
    await fetchQueueData()
  } catch (error: any) {
    console.error('完成服务失败:', error)
    ElMessage.error(error.response?.data?.message || '完成服务失败')
  }
}

const skipCurrentCustomer = async () => {
  if (!currentCustomer.value) return
  
  try {
    const merchantId = merchantStore.merchantInfo?.id
    if (!merchantId) {
      ElMessage.warning('请先登录')
      return
    }

    await skipCustomerApi(currentCustomer.value.id, merchantId)
    ElMessage.success('已跳过该顾客')
    await fetchQueueData()
  } catch (error: any) {
    console.error('跳过失败:', error)
    ElMessage.error(error.response?.data?.message || '跳过失败')
  }
}

const completeQueueItem = async (row: QueueItem) => {
  try {
    const merchantId = merchantStore.merchantInfo?.id
    if (!merchantId) {
      ElMessage.warning('请先登录')
      return
    }

    await completeServiceApi(row.id, merchantId)
    ElMessage.success('服务完成')
    await fetchQueueData()
  } catch (error: any) {
    console.error('完成服务失败:', error)
    ElMessage.error(error.response?.data?.message || '完成服务失败')
  }
}

const skipQueueItem = async (row: QueueItem) => {
  try {
    const merchantId = merchantStore.merchantInfo?.id
    if (!merchantId) {
      ElMessage.warning('请先登录')
      return
    }

    await skipCustomerApi(row.id, merchantId)
    ElMessage.success('已跳过该顾客')
    await fetchQueueData()
  } catch (error: any) {
    console.error('跳过失败:', error)
    ElMessage.error(error.response?.data?.message || '跳过失败')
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

<style scoped>
.queue-page {
  padding: 20px;
  background-color: #f5f7fa;
  min-height: calc(100vh - 60px);
}

.header-section {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  background: white;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.header-left h1 {
  margin: 0 0 8px 0;
  font-size: 24px;
  color: #303133;
}

.datetime {
  color: #909399;
  font-size: 14px;
}

.current-serving {
  background: white;
  padding: 30px;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  margin-bottom: 20px;
  text-align: center;
}

.current-serving.empty {
  padding: 60px 30px;
}

.serving-label {
  font-size: 14px;
  color: #909399;
  margin-bottom: 10px;
}

.queue-number-large {
  font-size: 72px;
  font-weight: bold;
  color: #409eff;
  margin-bottom: 20px;
  line-height: 1;
}

.customer-info {
  display: flex;
  justify-content: center;
  gap: 30px;
  margin-bottom: 20px;
}

.info-item {
  font-size: 14px;
}

.info-item .label {
  color: #909399;
  margin-right: 8px;
}

.action-buttons {
  display: flex;
  justify-content: center;
  gap: 15px;
}

.call-next-section {
  margin-bottom: 20px;
  text-align: center;
}

.call-next-btn {
  width: 200px;
  height: 60px;
  font-size: 18px;
}

.statistics-section {
  margin-bottom: 20px;
}

.stat-card {
  text-align: center;
  padding: 10px 0;
}

.stat-value {
  font-size: 32px;
  font-weight: bold;
  color: #409eff;
  margin-bottom: 8px;
}

.stat-label {
  font-size: 14px;
  color: #909399;
}

.waiting-queue-section {
  background: white;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.section-header h2 {
  margin: 0;
  font-size: 18px;
  color: #303133;
}

.queue-number {
  font-size: 18px;
  font-weight: bold;
  color: #409eff;
}
</style>

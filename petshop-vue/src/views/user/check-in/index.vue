<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed } from 'vue'
import { ElMessage } from 'element-plus'
import { Refresh, Location } from '@element-plus/icons-vue'
import { checkIn, getQueueStatus, getCurrentQueue, getTodayAppointment, type AppointmentDetail, type QueueStatus, type CurrentQueue } from '@/api/user'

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

const statusTagType = (status: string) => {
  const map: Record<string, string> = {
    'pending': 'warning',
    'paid': 'success',
    'checked_in': 'primary',
    'completed': 'success',
    'cancelled': 'info'
  }
  return map[status] || 'info'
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
    // request.ts拦截器已解包，res直接是数据对象
    todayAppointment.value = res || null
    if (todayAppointment.value && todayAppointment.value.status === 'checked_in') {
      hasCheckedIn.value = true
      await fetchQueueStatus()
    }
  } catch {
    ElMessage.error('获取今日预约信息失败')
  } finally {
    loading.value = false
  }
}

const fetchQueueStatus = async () => {
  if (!todayAppointment.value) return
  try {
    const res = await getQueueStatus(todayAppointment.value.id)
    // request.ts拦截器已解包，res直接是数据对象
    queueStatus.value = res || null
  } catch {
    ElMessage.error('获取排队状态失败')
  }
}

const fetchCurrentQueue = async () => {
  if (!todayAppointment.value) return
  try {
    const res = await getCurrentQueue(todayAppointment.value.merchantId)
    // request.ts拦截器已解包，res直接是数据对象
    currentQueue.value = res || null
  } catch {
    ElMessage.error('获取当前排队信息失败')
  }
}

const handleCheckIn = async () => {
  if (!todayAppointment.value) return
  
  checkInLoading.value = true
  try {
    await checkIn(todayAppointment.value.id)
    ElMessage.success('签到成功！')
    hasCheckedIn.value = true
    await fetchQueueStatus()
    await fetchCurrentQueue()
    startQueuePolling()
  } catch (error: any) {
    ElMessage.error(error.message || '签到失败，请重试')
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
    ElMessage.success('刷新成功')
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
  <div class="check-in-page">
    <div class="page-header">
      <h1 class="page-title">签到排队</h1>
      <div class="current-time">
        <div class="date">{{ formattedDate }}</div>
        <div class="time">{{ formattedTime }}</div>
      </div>
    </div>

    <div v-loading="loading" class="content-wrapper">
      <div v-if="!todayAppointment" class="no-appointment">
        <el-empty description="今日暂无预约">
          <el-button type="primary" @click="$router.push('/user/services/list')">
            去预约服务
          </el-button>
        </el-empty>
      </div>

      <template v-else>
        <el-card class="appointment-card">
          <template #header>
            <div class="card-header">
              <span class="card-title">预约信息</span>
              <el-tag :type="statusTagType(todayAppointment.status)" size="large">
                {{ getStatusLabel(todayAppointment.status) }}
              </el-tag>
            </div>
          </template>
          
          <div class="appointment-info">
            <div class="info-item">
              <span class="label">服务名称：</span>
              <span class="value">{{ todayAppointment.serviceName }}</span>
            </div>
            <div class="info-item">
              <span class="label">商家名称：</span>
              <span class="value">{{ todayAppointment.merchantName }}</span>
            </div>
            <div class="info-item">
              <span class="label">商家地址：</span>
              <span class="value">{{ todayAppointment.merchantAddress }}</span>
            </div>
            <div class="info-item">
              <span class="label">预约时间：</span>
              <span class="value">{{ todayAppointment.appointmentTime }}</span>
            </div>
            <div class="info-item">
              <span class="label">宠物名称：</span>
              <span class="value">{{ todayAppointment.petName }}</span>
            </div>
            <div class="info-item">
              <span class="label">服务价格：</span>
              <span class="value price">¥{{ todayAppointment.totalPrice }}</span>
            </div>
          </div>
        </el-card>

        <div v-if="canCheckIn" class="check-in-section">
          <el-button
            type="primary"
            size="large"
            :loading="checkInLoading"
            @click="handleCheckIn"
            class="check-in-button"
          >
            <el-icon class="button-icon"><Location /></el-icon>
            立即签到
          </el-button>
          <p class="check-in-tip">请在到达商家后点击签到按钮进行排队</p>
        </div>

        <div v-if="hasCheckedIn && queueStatus" class="queue-section">
          <el-card class="queue-number-card">
            <div class="queue-number">
              <div class="number-label">您的排队号码</div>
              <div class="number-value">{{ queueStatus.queueNumber }}</div>
            </div>
          </el-card>

          <el-card class="queue-status-card">
            <div class="status-grid">
              <div class="status-item">
                <div class="status-label">当前位置</div>
                <div class="status-value highlight">{{ queueStatus.position }}</div>
                <div class="status-unit">位</div>
              </div>
              <div class="status-item">
                <div class="status-label">预计等待</div>
                <div class="status-value">{{ queueStatus.estimatedWaitTime }}</div>
                <div class="status-unit">分钟</div>
              </div>
              <div class="status-item">
                <div class="status-label">前方人数</div>
                <div class="status-value">{{ queueStatus.peopleAhead }}</div>
                <div class="status-unit">人</div>
              </div>
            </div>
          </el-card>

          <el-card v-if="currentQueue" class="current-serving-card">
            <div class="serving-info">
              <div class="serving-label">当前叫号</div>
              <div class="serving-number">{{ currentQueue.currentServing }}</div>
            </div>
          </el-card>

          <el-card class="instructions-card">
            <div class="instructions">
              <el-icon class="instruction-icon"><Location /></el-icon>
              <p class="instruction-text">请在前一位顾客完成后前往服务</p>
              <p class="instruction-text">排队号码将用于叫号</p>
            </div>
          </el-card>
        </div>

        <div v-if="hasCheckedIn" class="refresh-section">
          <el-button
            :icon="Refresh"
            :loading="loading"
            @click="handleRefresh"
            circle
            size="large"
            class="refresh-button"
          />
          <p class="refresh-tip">点击刷新排队状态</p>
        </div>
      </template>
    </div>
  </div>
</template>

<style scoped>
.check-in-page {
  min-height: 100vh;
  padding: 20px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.page-header {
  text-align: center;
  margin-bottom: 30px;
  color: white;
}

.page-title {
  font-size: 32px;
  font-weight: bold;
  margin: 0 0 20px 0;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.2);
}

.current-time {
  background: rgba(255, 255, 255, 0.2);
  backdrop-filter: blur(10px);
  border-radius: 16px;
  padding: 20px;
  display: inline-block;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
}

.date {
  font-size: 18px;
  margin-bottom: 8px;
  font-weight: 500;
}

.time {
  font-size: 36px;
  font-weight: bold;
  font-family: 'Courier New', monospace;
  letter-spacing: 2px;
}

.content-wrapper {
  max-width: 800px;
  margin: 0 auto;
}

.no-appointment {
  background: white;
  border-radius: 16px;
  padding: 60px 20px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
}

.appointment-card {
  margin-bottom: 24px;
  border-radius: 16px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
  overflow: hidden;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-title {
  font-size: 20px;
  font-weight: bold;
  color: #333;
}

.appointment-info {
  display: grid;
  gap: 16px;
}

.info-item {
  display: flex;
  align-items: center;
  padding: 12px 0;
  border-bottom: 1px solid #f0f0f0;
}

.info-item:last-child {
  border-bottom: none;
}

.label {
  font-size: 14px;
  color: #666;
  min-width: 100px;
  font-weight: 500;
}

.value {
  font-size: 16px;
  color: #333;
  flex: 1;
}

.value.price {
  font-size: 20px;
  font-weight: bold;
  color: #ff6b6b;
}

.check-in-section {
  text-align: center;
  margin: 40px 0;
}

.check-in-button {
  width: 200px;
  height: 200px;
  border-radius: 50%;
  font-size: 24px;
  font-weight: bold;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: none;
  box-shadow: 0 10px 40px rgba(102, 126, 234, 0.4);
  transition: all 0.3s ease;
}

.check-in-button:hover {
  transform: translateY(-5px);
  box-shadow: 0 15px 50px rgba(102, 126, 234, 0.5);
}

.button-icon {
  font-size: 32px;
  margin-right: 8px;
}

.check-in-tip {
  margin-top: 20px;
  font-size: 14px;
  color: white;
  opacity: 0.9;
}

.queue-section {
  margin-top: 30px;
}

.queue-number-card {
  margin-bottom: 24px;
  border-radius: 16px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
}

.queue-number {
  text-align: center;
  padding: 40px 20px;
}

.number-label {
  font-size: 18px;
  margin-bottom: 16px;
  opacity: 0.9;
}

.number-value {
  font-size: 80px;
  font-weight: bold;
  line-height: 1;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.2);
}

.queue-status-card {
  margin-bottom: 24px;
  border-radius: 16px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
}

.status-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
  padding: 20px;
}

.status-item {
  text-align: center;
}

.status-label {
  font-size: 14px;
  color: #666;
  margin-bottom: 8px;
}

.status-value {
  font-size: 36px;
  font-weight: bold;
  color: #333;
  line-height: 1;
}

.status-value.highlight {
  color: #667eea;
}

.status-unit {
  font-size: 12px;
  color: #999;
  margin-top: 4px;
}

.current-serving-card {
  margin-bottom: 24px;
  border-radius: 16px;
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
  color: white;
  border: none;
}

.serving-info {
  text-align: center;
  padding: 30px 20px;
}

.serving-label {
  font-size: 16px;
  margin-bottom: 12px;
  opacity: 0.9;
}

.serving-number {
  font-size: 48px;
  font-weight: bold;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.2);
}

.instructions-card {
  margin-bottom: 24px;
  border-radius: 16px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
}

.instructions {
  text-align: center;
  padding: 20px;
}

.instruction-icon {
  font-size: 32px;
  color: #667eea;
  margin-bottom: 12px;
}

.instruction-text {
  font-size: 14px;
  color: #666;
  margin: 8px 0;
  line-height: 1.6;
}

.refresh-section {
  text-align: center;
  margin-top: 30px;
}

.refresh-button {
  background: white;
  border: 2px solid #667eea;
  color: #667eea;
  width: 56px;
  height: 56px;
  transition: all 0.3s ease;
}

.refresh-button:hover {
  background: #667eea;
  color: white;
  transform: rotate(180deg);
}

.refresh-tip {
  margin-top: 12px;
  font-size: 12px;
  color: white;
  opacity: 0.7;
}

@media (max-width: 768px) {
  .check-in-page {
    padding: 16px;
  }

  .page-title {
    font-size: 24px;
  }

  .time {
    font-size: 28px;
  }

  .check-in-button {
    width: 160px;
    height: 160px;
    font-size: 20px;
  }

  .button-icon {
    font-size: 24px;
  }

  .number-value {
    font-size: 60px;
  }

  .status-value {
    font-size: 28px;
  }

  .serving-number {
    font-size: 36px;
  }

  .status-grid {
    grid-template-columns: 1fr;
    gap: 16px;
  }
}
</style>

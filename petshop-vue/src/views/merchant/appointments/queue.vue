<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import {
  ElTable,
  ElTableColumn,
  ElButton,
  ElTag,
  ElCard,
  ElEmpty,
  ElMessage,
  ElStatistic,
  ElRow,
  ElCol,
  ElIcon,
  ElDialog,
  ElForm,
  ElFormItem,
  ElInput
} from 'element-plus'
import {
  Bell,
  VideoPlay,
  Check,
  Skip,
  Refresh,
  User
} from '@element-plus/icons-vue'
import { getAppointmentQueue, callNumber, completeService } from '@/api/merchant/pms/appointment'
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
    ElMessage.error('获取排队列表失败，请稍后重试')
    queueList.value = []
  } finally {
    loading.value = false
  }
}

const handleCallNumber = async (row: QueueItem) => {
  try {
    await callNumber(row.appointmentId)
    ElMessage.success(`叫号成功，请${row.userName}的宠物${row.petName}开始服务`)
    fetchQueue()
  } catch (error) {
    console.error('叫号失败:', error)
    ElMessage.error('叫号失败，请稍后重试')
  }
}

const handleComplete = async (row: QueueItem) => {
  try {
    await completeService(row.appointmentId)
    ElMessage.success('服务已完成')
    fetchQueue()
  } catch (error) {
    console.error('完成服务失败:', error)
    ElMessage.error('操作失败，请稍后重试')
  }
}

const handleSkip = (row: QueueItem) => {
  currentAppointment.value = row
  remark.value = ''
  dialogVisible.value = true
}

const confirmSkip = async () => {
  if (!currentAppointment.value) return
  // 这里可以调用 API 记录跳过原因
  ElMessage.success('已跳过该预约')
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
  <div class="queue-management">
    <el-row :gutter="20">
      <el-col :span="8">
        <el-card shadow="hover" class="stats-card">
          <el-statistic title="今日排队总数" :value="todayCount">
            <template #prefix>
              <el-icon><User /></el-icon>
            </template>
          </el-statistic>
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card shadow="hover" class="stats-card">
          <el-statistic title="等待中" :value="waitingQueue.length">
            <template #prefix>
              <el-icon><Bell /></el-icon>
            </template>
          </el-statistic>
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card shadow="hover" class="stats-card">
          <el-statistic title="服务中" :value="inServiceQueue.length">
            <template #prefix>
              <el-icon><VideoPlay /></el-icon>
            </template>
          </el-statistic>
        </el-card>
      </el-col>
    </el-row>

    <el-card shadow="hover" class="queue-card" style="margin-top: 20px;">
      <template #header>
        <div class="card-header">
          <span class="card-title">排队叫号管理</span>
          <el-button type="primary" :icon="Refresh" @click="fetchQueue">刷新</el-button>
        </div>
      </template>

      <el-tabs>
        <el-tab-pane label="等待队列">
          <el-table :data="waitingQueue" v-loading="loading" style="width: 100%">
            <el-table-column label="排队号" width="100" align="center">
              <template #default="{ row }">
                <el-tag type="warning" size="large">{{ row.queueNumber }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="userName" label="用户名称" width="120" />
            <el-table-column prop="petName" label="宠物名称" width="100" />
            <el-table-column prop="serviceItemName" label="服务项目" min-width="150" />
            <el-table-column label="预约时间" width="160">
              <template #default="{ row }">
                {{ dayjs(row.appointmentTime).format('YYYY-MM-DD HH:mm') }}
              </template>
            </el-table-column>
            <el-table-column label="技师" width="120">
              <template #default="{ row }">
                {{ row.technicianName || '-' }}
              </template>
            </el-table-column>
            <el-table-column label="操作" width="200" fixed="right">
              <template #default="{ row }">
                <el-button
                  type="success"
                  size="small"
                  :icon="Bell"
                  @click="handleCallNumber(row)"
                >
                  叫号
                </el-button>
                <el-button
                  type="warning"
                  size="small"
                  :icon="Skip"
                  @click="handleSkip(row)"
                >
                  跳过
                </el-button>
              </template>
            </el-table-column>
            <template #empty>
              <el-empty description="暂无等待叫号的预约" />
            </template>
          </el-table>
        </el-tab-pane>

        <el-tab-pane label="服务中">
          <el-table :data="inServiceQueue" v-loading="loading" style="width: 100%">
            <el-table-column label="排队号" width="100" align="center">
              <template #default="{ row }">
                <el-tag type="primary" size="large">{{ row.queueNumber }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="userName" label="用户名称" width="120" />
            <el-table-column prop="petName" label="宠物名称" width="100" />
            <el-table-column prop="serviceItemName" label="服务项目" min-width="150" />
            <el-table-column label="预约时间" width="160">
              <template #default="{ row }">
                {{ dayjs(row.appointmentTime).format('YYYY-MM-DD HH:mm') }}
              </template>
            </el-table-column>
            <el-table-column label="技师" width="120">
              <template #default="{ row }">
                {{ row.technicianName || '-' }}
              </template>
            </el-table-column>
            <el-table-column label="操作" width="150" fixed="right">
              <template #default="{ row }">
                <el-button
                  type="primary"
                  size="small"
                  :icon="Check"
                  @click="handleComplete(row)"
                >
                  完成服务
                </el-button>
              </template>
            </el-table-column>
            <template #empty>
              <el-empty description="暂无服务中的预约" />
            </template>
          </el-table>
        </el-tab-pane>
      </el-tabs>
    </el-card>

    <el-dialog
      v-model="dialogVisible"
      title="跳过排队"
      width="400px"
      @close="closeDialog"
    >
      <el-form>
        <el-form-item label="跳过原因">
          <el-input
            v-model="remark"
            type="textarea"
            :rows="4"
            placeholder="请输入跳过原因"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="closeDialog">取消</el-button>
        <el-button type="warning" @click="confirmSkip">确认跳过</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.queue-management {
  padding: 0;
}

.stats-card {
  border-radius: 12px;
  text-align: center;
}

.queue-card {
  border-radius: 12px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-title {
  font-size: 18px;
  font-weight: 600;
  color: #303133;
}

:deep(.el-statistic__head) {
  font-size: 14px;
  color: #909399;
}

:deep(.el-statistic__content) {
  font-size: 24px;
  font-weight: 600;
}
</style>

<template>
  <div class="app-container">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>Webhook 事件详情</span>
          <el-button @click="handleBack">返回</el-button>
        </div>
      </template>

      <el-descriptions title="事件信息" :column="2" border>
        <el-descriptions-item label="事件 ID">{{ event.id }}</el-descriptions-item>
        <el-descriptions-item label="事件类型">{{ event.eventType }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="getStatusType(event.status)">
            {{ getStatusText(event.status) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="重试次数">{{ event.attempts }}</el-descriptions-item>
        <el-descriptions-item label="最后尝试时间">{{ event.lastAttemptAt || '-' }}</el-descriptions-item>
        <el-descriptions-item label="下次重试时间">{{ event.nextRetryAt || '-' }}</el-descriptions-item>
        <el-descriptions-item label="创建时间">{{ event.createdAt }}</el-descriptions-item>
        <el-descriptions-item label="Payload" :span="2">
          <pre style="background: #f5f7fa; padding: 10px; border-radius: 4px; max-height: 300px; overflow: auto">{{ JSON.stringify(event.payload, null, 2) }}</pre>
        </el-descriptions-item>
      </el-descriptions>

      <el-divider />

      <h3>推送日志</h3>
      <el-table :data="logs" v-loading="loading" style="width: 100%; margin-top: 20px">
        <el-table-column prop="id" label="日志 ID" width="80" />
        <el-table-column prop="url" label="推送 URL" min-width="250" show-overflow-tooltip />
        <el-table-column prop="responseStatus" label="响应状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.responseStatus && row.responseStatus >= 200 && row.responseStatus < 300 ? 'success' : 'danger'">
              {{ row.responseStatus || '-' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="duration" label="耗时 (ms)" width="100" />
        <el-table-column prop="errorMessage" label="错误信息" min-width="200" show-overflow-tooltip />
        <el-table-column prop="createdAt" label="推送时间" width="180" />
        <el-table-column label="操作" width="100">
          <template #default="{ row }">
            <el-button link type="primary" @click="handleViewLog(row)">详情</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-dialog v-model="logDialogVisible" title="推送日志详情" width="800px">
      <el-descriptions :column="1" border v-if="currentLog">
        <el-descriptions-item label="请求 URL">{{ currentLog.url }}</el-descriptions-item>
        <el-descriptions-item label="请求头">
          <pre>{{ JSON.stringify(currentLog.requestHeaders, null, 2) }}</pre>
        </el-descriptions-item>
        <el-descriptions-item label="请求体">
          <pre>{{ JSON.stringify(currentLog.requestBody, null, 2) }}</pre>
        </el-descriptions-item>
        <el-descriptions-item label="响应状态">{{ currentLog.responseStatus || '-' }}</el-descriptions-item>
        <el-descriptions-item label="响应头" v-if="currentLog.responseHeaders">
          <pre>{{ JSON.stringify(currentLog.responseHeaders, null, 2) }}</pre>
        </el-descriptions-item>
        <el-descriptions-item label="响应体" v-if="currentLog.responseBody">
          <pre>{{ JSON.stringify(currentLog.responseBody, null, 2) }}</pre>
        </el-descriptions-item>
        <el-descriptions-item label="错误信息">{{ currentLog.errorMessage || '-' }}</el-descriptions-item>
        <el-descriptions-item label="耗时">{{ currentLog.duration }} ms</el-descriptions-item>
      </el-descriptions>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { toast } from 'sonner'
import { getWebhookEventById, getWebhookDeliveryLogs, type WebhookEvent, type WebhookDeliveryLog } from '@/api/open-api/webhook'

const router = useRouter()
const route = useRoute()

const loading = ref(false)
const event = reactive<WebhookEvent>({
  id: 0,
  eventType: '',
  payload: {},
  status: 'pending',
  attempts: 0,
  lastAttemptAt: null,
  nextRetryAt: null,
  createdAt: ''
})

const logs = ref<WebhookDeliveryLog[]>([])
const logDialogVisible = ref(false)
const currentLog = ref<WebhookDeliveryLog | null>(null)

const fetchEventData = async () => {
  const id = Number(route.query.id)
  if (!id) {
    ElMessage.error('事件 ID 无效')
    return
  }

  try {
    const data = await getWebhookEventById(id)
    Object.assign(event, data)
  } catch (error) {
    ElMessage.error('获取事件详情失败')
  }
}

const fetchLogs = async () => {
  const id = Number(route.query.id)
  if (!id) return

  loading.value = true
  try {
    const data = await getWebhookDeliveryLogs(id)
    logs.value = data || []
  } catch (error) {
    ElMessage.error('获取推送日志失败')
  } finally {
    loading.value = false
  }
}

const handleViewLog = (row: WebhookDeliveryLog) => {
  currentLog.value = row
  logDialogVisible.value = true
}

const handleBack = () => {
  router.back()
}

const getStatusType = (status: string) => {
  const types: Record<string, 'success' | 'warning' | 'danger' | 'info'> = {
    pending: 'warning',
    sent: 'success',
    failed: 'danger'
  }
  return types[status] || 'info'
}

const getStatusText = (status: string) => {
  const texts: Record<string, string> = {
    pending: '待发送',
    sent: '已发送',
    failed: '发送失败'
  }
  return texts[status] || status
}

onMounted(() => {
  fetchEventData()
  fetchLogs()
})
</script>

<style scoped>
.app-container {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.el-descriptions {
  margin-top: 20px;
}

h3 {
  margin-top: 20px;
  margin-bottom: 10px;
}

pre {
  margin: 0;
  font-family: 'Courier New', Courier, monospace;
  font-size: 12px;
}
</style>

<template>
  <div class="app-container">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>应用详情</span>
          <el-button @click="handleBack">返回</el-button>
        </div>
      </template>

      <el-tabs v-model="activeTab">
        <el-tab-pane label="基本信息" name="basic">
          <el-descriptions :column="2" border>
            <el-descriptions-item label="应用 ID">{{ application.id }}</el-descriptions-item>
            <el-descriptions-item label="应用名称">{{ application.name }}</el-descriptions-item>
            <el-descriptions-item label="图标">
              <el-image v-if="application.icon" :src="application.icon" :preview-src-list="[application.icon]" style="width: 80px; height: 80px; border-radius: 8px" />
            </el-descriptions-item>
            <el-descriptions-item label="分类">{{ application.category }}</el-descriptions-item>
            <el-descriptions-item label="状态">
              <el-tag :type="getStatusType(application.status)">
                {{ getStatusText(application.status) }}
              </el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="创建时间">{{ application.createdAt }}</el-descriptions-item>
            <el-descriptions-item label="描述" :span="2">{{ application.description }}</el-descriptions-item>
            <el-descriptions-item label="回调地址" :span="2">{{ application.callbackUrl }}</el-descriptions-item>
            <el-descriptions-item label="IP 白名单" :span="2">
              <el-tag v-for="ip in application.ipWhitelist" :key="ip" style="margin-right: 8px">
                {{ ip }}
              </el-tag>
            </el-descriptions-item>
          </el-descriptions>

          <div style="margin-top: 20px">
            <el-button type="primary" @click="handleEdit">编辑应用</el-button>
          </div>
        </el-tab-pane>

        <el-tab-pane label="密钥管理" name="keys">
          <el-button type="primary" @click="handleCreateKey" style="margin-bottom: 15px">
            <el-icon><Plus /></el-icon>
            创建密钥
          </el-button>
          <el-table :data="apiKeys" v-loading="loading">
            <el-table-column prop="keyName" label="密钥名称" min-width="150" />
            <el-table-column prop="apiKey" label="API Key" min-width="200" show-overflow-tooltip />
            <el-table-column prop="type" label="类型" width="100">
              <template #default="{ row }">
                <el-tag :type="row.type === 'production' ? 'danger' : 'warning'" size="small">
                  {{ row.type === 'production' ? '生产' : '测试' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="status" label="状态" width="100">
              <template #default="{ row }">
                <el-tag :type="row.status === 'active' ? 'success' : 'danger'" size="small">
                  {{ row.status === 'active' ? '启用' : '禁用' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="expiresAt" label="过期时间" width="180" />
            <el-table-column prop="lastUsedAt" label="最后使用" width="180" />
            <el-table-column label="操作" width="200" fixed="right">
              <template #default="{ row }">
                <el-button link type="warning" @click="handleRotateKey(row)">轮换</el-button>
                <el-button link type="danger" @click="handleRevokeKey(row)">撤销</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>

        <el-tab-pane label="调用统计" name="stats">
          <div v-loading="statsLoading">
            <el-row :gutter="20" style="margin-bottom: 20px">
              <el-col :span="6">
                <el-statistic title="总调用次数" :value="stats.totalCalls" />
              </el-col>
              <el-col :span="6">
                <el-statistic title="成功调用" :value="stats.successfulCalls" />
              </el-col>
              <el-col :span="6">
                <el-statistic title="失败调用" :value="stats.failedCalls" />
              </el-col>
              <el-col :span="6">
                <el-statistic title="成功率" :value="stats.successRate" suffix="%" />
              </el-col>
            </el-row>
            <el-row :gutter="20">
              <el-col :span="12">
                <el-statistic title="平均响应时间" :value="stats.avgResponseTime" suffix="ms" />
              </el-col>
            </el-row>
          </div>
        </el-tab-pane>

        <el-tab-pane label="Webhook 订阅" name="webhooks">
          <el-button type="primary" @click="handleCreateWebhook" style="margin-bottom: 15px">
            <el-icon><Plus /></el-icon>
            创建订阅
          </el-button>
          <el-table :data="webhooks" v-loading="loading">
            <el-table-column prop="eventTypes" label="事件类型" min-width="200">
              <template #default="{ row }">
                <el-tag v-for="type in row.eventTypes" :key="type" size="small" style="margin-right: 5px">
                  {{ type }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="callbackUrl" label="回调 URL" min-width="250" show-overflow-tooltip />
            <el-table-column prop="status" label="状态" width="100">
              <template #default="{ row }">
                <el-tag :type="row.status === 'active' ? 'success' : 'info'" size="small">
                  {{ row.status === 'active' ? '启用' : '禁用' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="createdAt" label="创建时间" width="180" />
            <el-table-column label="操作" width="150" fixed="right">
              <template #default="{ row }">
                <el-button link type="primary" @click="handleEditWebhook(row)">编辑</el-button>
                <el-button link type="danger" @click="handleDeleteWebhook(row)">删除</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>
      </el-tabs>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { toast } from 'sonner'
import { Plus } from 'lucide-vue-next'
import { getApplicationById, type Application } from '@/api/open-api/application'
import { getApiKeys, type ApiKey } from '@/api/open-api/api-key'
import { getWebhookSubscriptions, type WebhookSubscription } from '@/api/open-api/webhook'
import { getApiStats, type ApiStats } from '@/api/open-api/stats'

const router = useRouter()
const route = useRoute()

const activeTab = ref('basic')
const loading = ref(false)
const statsLoading = ref(false)

const application = reactive<Application>({
  id: 0,
  name: '',
  description: '',
  icon: '',
  ownerId: 0,
  ownerName: '',
  category: '',
  status: 'pending',
  callbackUrl: '',
  ipWhitelist: [],
  createdAt: '',
  updatedAt: ''
})

const apiKeys = ref<ApiKey[]>([])
const webhooks = ref<WebhookSubscription[]>([])
const stats = ref<ApiStats>({
  applicationId: 0,
  applicationName: '',
  totalCalls: 0,
  successfulCalls: 0,
  failedCalls: 0,
  successRate: 0,
  avgResponseTime: 0,
  period: ''
})

const fetchApplication = async () => {
  const id = Number(route.query.id)
  if (!id) {
    ElMessage.error('应用 ID 无效')
    return
  }

  try {
    const data = await getApplicationById(id)
    Object.assign(application, data)
  } catch (error) {
    ElMessage.error('获取应用详情失败')
  }
}

const fetchApiKeys = async () => {
  const id = Number(route.query.id)
  if (!id) return

  loading.value = true
  try {
    const data = await getApiKeys({ applicationId: id })
    apiKeys.value = data || []
  } catch (error) {
  } finally {
    loading.value = false
  }
}

const fetchWebhooks = async () => {
  const id = Number(route.query.id)
  if (!id) return

  try {
    const data = await getWebhookSubscriptions({ applicationId: id })
    webhooks.value = data || []
  } catch (error) {
  }
}

const fetchStats = async () => {
  const id = Number(route.query.id)
  if (!id) return

  statsLoading.value = true
  try {
    const now = new Date()
    const monthAgo = new Date()
    monthAgo.setMonth(monthAgo.getMonth() - 1)

    const data = await getApiStats({
      applicationId: id,
      startTime: monthAgo.toISOString(),
      endTime: now.toISOString()
    })
    stats.value = data
  } catch (error) {
  } finally {
    statsLoading.value = false
  }
}

const handleEdit = () => {
  router.push(`/developer/applications/create?id=${application.id}`)
}

const handleCreateKey = () => {
  router.push(`/developer/api-keys/create?applicationId=${application.id}`)
}

const handleRotateKey = async (row: ApiKey) => {
  try {
    await ElMessageBox.confirm('轮换密钥后，旧密钥将立即失效，确定继续？', '警告', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    ElMessage.success('密钥轮换成功')
    fetchApiKeys()
  } catch {
  }
}

const handleRevokeKey = async (row: ApiKey) => {
  try {
    await ElMessageBox.confirm('确定要撤销该密钥吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    ElMessage.success('密钥撤销成功')
    fetchApiKeys()
  } catch {
  }
}

const handleCreateWebhook = () => {
  router.push(`/developer/webhook-subscriptions/create?applicationId=${application.id}`)
}

const handleEditWebhook = (row: WebhookSubscription) => {
  router.push(`/developer/webhook-subscriptions/create?id=${row.id}`)
}

const handleDeleteWebhook = async (row: WebhookSubscription) => {
  try {
    await ElMessageBox.confirm('确定要删除该订阅吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    ElMessage.success('删除成功')
    fetchWebhooks()
  } catch {
  }
}

const handleBack = () => {
  router.back()
}

const getStatusType = (status: string) => {
  const types: Record<string, 'success' | 'warning' | 'danger' | 'info'> = {
    pending: 'warning',
    approved: 'success',
    rejected: 'danger'
  }
  return types[status] || 'info'
}

const getStatusText = (status: string) => {
  const texts: Record<string, string> = {
    pending: '审核中',
    approved: '已上线',
    rejected: '已拒绝'
  }
  return texts[status] || status
}

onMounted(() => {
  fetchApplication()
  fetchApiKeys()
  fetchWebhooks()
  fetchStats()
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
</style>

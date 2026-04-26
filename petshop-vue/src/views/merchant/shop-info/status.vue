<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import {
  ElCard,
  ElSwitch,
  ElButton,
  ElMessage,
  ElInput,
  ElTag,
  ElDescriptions,
  ElDescriptionsItem,
  ElAlert,
  ElMessageBox,
  type FormInstance
} from 'element-plus'
import { Shop, Clock, Info, Warning } from '@element-plus/icons-vue'
import { useAsync } from '@/composables'
import {
  getMerchantShopStatus,
  updateMerchantShopStatus,
  type MerchantShopStatus
} from '@/api/merchant'

const formRef = ref<FormInstance>()
const statusDescription = ref('')

const shopStatusAsync = useAsync<MerchantShopStatus>(async () => {
  try {
    const result = await getMerchantShopStatus()
    return result
  } catch (error) {
    ElMessage.error('获取店铺状态失败')
    return {
      isOpen: false,
      status: 'closed',
      statusDescription: '',
      lastStatusChange: new Date().toISOString()
    }
  }
})

const loading = computed(() => shopStatusAsync.loading.value)
const shopStatus = computed(() => shopStatusAsync.data.value)

const fetchShopStatus = async () => {
  const result = await shopStatusAsync.execute()
  if (result) {
    statusDescription.value = result.statusDescription || ''
  }
}

const handleToggleStatus = async () => {
  if (!shopStatus.value) return

  const newStatus = shopStatus.value.isOpen ? 'closed' : 'open'
  const actionText = shopStatus.value.isOpen ? '关闭店铺' : '开启店铺'

  try {
    await ElMessageBox.confirm(
      `确定要${actionText}吗？${shopStatus.value.isOpen ? '关闭后顾客将无法下单' : '开启后顾客可以正常下单'}`,
      '提示',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )

    await updateMerchantShopStatus({
      isOpen: !shopStatus.value.isOpen,
      status: newStatus,
      statusDescription: statusDescription.value
    })

    ElMessage.success(`${actionText}成功`)
    await fetchShopStatus()
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error('操作失败，请稍后重试')
    }
  }
}

const handleSetPauseStatus = async () => {
  if (!shopStatus.value) return

  try {
    await ElMessageBox.confirm(
      '确定要暂停营业吗？暂停营业期间顾客将无法下单，但店铺信息仍然可见。',
      '提示',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )

    await updateMerchantShopStatus({
      isOpen: false,
      status: 'paused',
      statusDescription: statusDescription.value
    })

    ElMessage.success('已暂停营业')
    await fetchShopStatus()
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error('操作失败，请稍后重试')
    }
  }
}

const handleSaveDescription = async () => {
  try {
    await updateMerchantShopStatus({
      isOpen: shopStatus.value?.isOpen || false,
      status: shopStatus.value?.status || 'closed',
      statusDescription: statusDescription.value
    })

    ElMessage.success('状态说明保存成功')
  } catch (error) {
    ElMessage.error('保存失败，请稍后重试')
  }
}

const getStatusTagType = (status: string) => {
  const statusMap: Record<string, any> = {
    open: 'success',
    closed: 'info',
    paused: 'warning'
  }
  return statusMap[status] || 'info'
}

const getStatusText = (status: string) => {
  const statusMap: Record<string, string> = {
    open: '营业中',
    closed: '已关闭',
    paused: '暂停营业'
  }
  return statusMap[status] || status
}

const getStatusTip = (status: string) => {
  const tipMap: Record<string, string> = {
    open: '店铺正在营业中，顾客可以正常下单',
    closed: '店铺已关闭，顾客无法下单',
    paused: '店铺暂停营业，顾客无法下单但店铺信息可见'
  }
  return tipMap[status] || ''
}

const formatDate = (dateStr: string) => {
  if (!dateStr) return '-'
  const date = new Date(dateStr)
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

onMounted(() => {
  fetchShopStatus()
})
</script>

<template>
  <div class="shop-status">
    <div class="page-header">
      <h2 class="page-title">店铺状态管理</h2>
    </div>

    <el-row :gutter="20">
      <el-col :span="12">
        <el-card v-loading="loading" class="status-card">
          <template #header>
            <div class="card-header">
              <el-icon><Shop /></el-icon>
              <span>当前状态</span>
            </div>
          </template>

          <div class="status-display">
            <div class="status-icon" :class="shopStatus?.isOpen ? 'open' : 'closed'">
              <el-icon :size="60">
                <Shop />
              </el-icon>
            </div>
            <div class="status-info">
              <div class="status-title">
                <el-tag :type="getStatusTagType(shopStatus?.status || 'closed')" size="large">
                  {{ getStatusText(shopStatus?.status || 'closed') }}
                </el-tag>
              </div>
              <div class="status-description">
                {{ shopStatus?.statusDescription || '暂无状态说明' }}
              </div>
              <div class="status-time">
                <el-icon><Clock /></el-icon>
                <span>上次状态变更：{{ formatDate(shopStatus?.lastStatusChange || '') }}</span>
              </div>
            </div>
          </div>

          <el-divider />

          <div class="status-actions">
            <el-button
              v-if="shopStatus?.isOpen"
              type="danger"
              size="large"
              :loading="loading"
              @click="handleToggleStatus"
            >
              关闭店铺
            </el-button>
            <el-button
              v-else
              type="success"
              size="large"
              :loading="loading"
              @click="handleToggleStatus"
            >
              开启店铺
            </el-button>
            <el-button
              v-if="shopStatus?.status !== 'paused'"
              type="warning"
              size="large"
              :loading="loading"
              @click="handleSetPauseStatus"
            >
              暂停营业
            </el-button>
            <el-button
              v-else
              type="primary"
              size="large"
              :loading="loading"
              @click="handleToggleStatus"
            >
              恢复营业
            </el-button>
          </div>
        </el-card>
      </el-col>

      <el-col :span="12">
        <el-card v-loading="loading" class="status-card">
          <template #header>
            <div class="card-header">
              <el-icon><Info /></el-icon>
              <span>状态说明</span>
            </div>
          </template>

          <div class="status-description-form">
            <el-input
              v-model="statusDescription"
              type="textarea"
              :rows="6"
              placeholder="请输入状态说明，如：休息中、临时有事等"
              :disabled="loading"
              maxlength="200"
              show-word-limit
            />
            <div class="form-actions">
              <el-button
                type="primary"
                :loading="loading"
                @click="handleSaveDescription"
              >
                保存说明
              </el-button>
            </div>
          </div>

          <el-divider />

          <el-alert
            title="状态说明提示"
            type="info"
            :closable="false"
          >
            <template #title>
              <div class="alert-content">
                <el-icon><Info /></el-icon>
                <div>
                  <p>状态说明会在以下场景展示：</p>
                  <ul>
                    <li>店铺首页状态提示</li>
                    <li>用户下单前的提醒</li>
                    <li>系统通知中</li>
                  </ul>
                </div>
              </div>
            </template>
          </el-alert>
        </el-card>
      </el-col>
    </el-row>

    <el-card v-loading="loading" class="status-card mt-4">
      <template #header>
        <div class="card-header">
          <el-icon><Warning /></el-icon>
          <span>状态说明</span>
        </div>
      </template>

      <el-descriptions :column="3" border>
        <el-descriptions-item label="营业中">
          <el-tag type="success">营业中</el-tag>
          <div class="status-tip">
            {{ getStatusTip('open') }}
          </div>
        </el-descriptions-item>
        <el-descriptions-item label="已关闭">
          <el-tag type="info">已关闭</el-tag>
          <div class="status-tip">
            {{ getStatusTip('closed') }}
          </div>
        </el-descriptions-item>
        <el-descriptions-item label="暂停营业">
          <el-tag type="warning">暂停营业</el-tag>
          <div class="status-tip">
            {{ getStatusTip('paused') }}
          </div>
        </el-descriptions-item>
      </el-descriptions>

      <el-divider />

      <div class="status-notes">
        <h4>注意事项：</h4>
        <ul>
          <li>关闭店铺后，顾客将无法在首页和列表页找到您的店铺</li>
          <li>暂停营业期间，店铺信息仍然可见，但无法下单</li>
          <li>状态变更会立即生效，请谨慎操作</li>
          <li>建议在非营业时间关闭店铺，避免顾客投诉</li>
        </ul>
      </div>
    </el-card>
  </div>
</template>

<style scoped>
.shop-status {
  padding: 0;
}

.page-header {
  margin-bottom: 20px;
}

.page-title {
  font-size: 20px;
  font-weight: 600;
  color: #303133;
  margin: 0;
}

.status-card {
  margin-bottom: 20px;
  border-radius: 8px;
}

.card-header {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 600;
  font-size: 16px;
  color: #303133;
}

.status-display {
  display: flex;
  gap: 24px;
  padding: 20px 0;
}

.status-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 120px;
  height: 120px;
  border-radius: 50%;
  background: #f5f7fa;
  color: #909399;
  transition: all 0.3s;
}

.status-icon.open {
  background: #f0f9ff;
  color: #67c23a;
}

.status-icon.closed {
  background: #f4f4f5;
  color: #909399;
}

.status-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 12px;
  justify-content: center;
}

.status-title {
  font-size: 18px;
  font-weight: 600;
  color: #303133;
}

.status-description {
  font-size: 14px;
  color: #606266;
}

.status-time {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: #909399;
}

.status-actions {
  display: flex;
  gap: 12px;
  justify-content: center;
  padding: 20px 0;
}

.status-description-form {
  padding: 20px 0;
}

.form-actions {
  margin-top: 16px;
  display: flex;
  justify-content: flex-end;
}

.alert-content {
  display: flex;
  gap: 12px;
}

.alert-content ul {
  margin: 8px 0 0 20px;
  padding: 0;
}

.alert-content li {
  font-size: 13px;
  color: #606266;
  line-height: 1.8;
}

.status-notes {
  padding: 20px 0;
}

.status-notes h4 {
  margin: 0 0 12px 0;
  color: #303133;
  font-size: 15px;
}

.status-notes ul {
  margin: 0;
  padding-left: 20px;
}

.status-notes li {
  font-size: 14px;
  color: #606266;
  line-height: 2;
}

.status-tip {
  margin-top: 8px;
  font-size: 13px;
  color: #909399;
  line-height: 1.6;
}

.mt-4 {
  margin-top: 20px;
}

:deep(.el-alert__content) {
  width: 100%;
}

:deep(.el-descriptions__label) {
  width: 120px;
}
</style>

<script setup lang="ts">
/**
 * API 密钥管理页面
 * @description 显示 API 密钥列表，支持创建/删除密钥、密钥使用统计
 */

import { ref, onMounted } from 'vue'
import {
  getApiKeys,
  getApiKeyDetail,
  createApiKey,
  updateApiKey,
  deleteApiKey,
  resetApiKey,
  getApplicationList
} from '@/api/admin-openapi'
import type { ApiKey, OpenApiApplication } from '@/api/admin-openapi'
import Card from '@/components/Card.vue'
import Button from '@/components/Button.vue'
import Badge from '@/components/Badge.vue'
import Input from '@/components/Input.vue'
import Select from '@/components/Select.vue'
import Modal from '@/components/Modal.vue'
import Textarea from '@/components/Textarea.vue'

const loading = ref(false)
const keyList = ref<ApiKey[]>([])
const applicationList = ref<OpenApiApplication[]>([])
const total = ref(0)
const page = ref(1)
const pageSize = ref(10)

/**
 * 筛选条件
 */
const filterForm = ref({
  applicationId: '',
  status: ''
})

/**
 * 状态选项
 */
const statusOptions = [
  { label: '全部', value: '' },
  { label: '启用', value: 'active' },
  { label: '禁用', value: 'inactive' }
]

/**
 * 选中密钥
 */
const selectedKey = ref<ApiKey | null>(null)
const showDetailModal = ref(false)
const showNewKeyModal = ref(false)
const showCopyModal = ref(false)

/**
 * 新建密钥表单
 */
const newKeyForm = ref({
  applicationId: '',
  name: '',
  scopes: [] as string[],
  expiresAt: ''
})

/**
 * 新创建的密钥值 (仅显示一次)
 */
const newKeyValue = ref('')

/**
 * 加载应用列表
 */
const loadApplicationList = async () => {
  try {
    const res = await getApplicationList({ page: 1, pageSize: 100, status: 'active' })
    applicationList.value = res.data.list
  } catch (error) {
    console.error('加载应用列表失败:', error)
  }
}

/**
 * 加载密钥列表
 */
const loadKeyList = async () => {
  try {
    loading.value = true
    const params: any = {
      page: page.value,
      pageSize: pageSize.value
    }
    if (filterForm.value.applicationId) {
      params.applicationId = filterForm.value.applicationId
    }
    if (filterForm.value.status) {
      params.status = filterForm.value.status
    }

    const res = await getApiKeys(params)
    keyList.value = res.data.list
    total.value = res.data.total
  } catch (error) {
    console.error('加载密钥列表失败:', error)
    uni.showToast({
      title: '加载失败',
      icon: 'none'
    })
  } finally {
    loading.value = false
  }
}

/**
 * 筛选
 */
const handleFilter = () => {
  page.value = 1
  loadKeyList()
}

/**
 * 重置筛选
 */
const handleFilterReset = () => {
  filterForm.value = {
    applicationId: '',
    status: ''
  }
  page.value = 1
  loadKeyList()
}

/**
 * 打开创建对话框
 */
const handleOpenCreate = () => {
  newKeyForm.value = {
    applicationId: '',
    name: '',
    scopes: [],
    expiresAt: ''
  }
  showNewKeyModal.value = true
}

/**
 * 创建密钥
 */
const handleCreateKey = async () => {
  if (!newKeyForm.value.applicationId || !newKeyForm.value.name) {
    uni.showToast({
      title: '请填写完整信息',
      icon: 'none'
    })
    return
  }

  try {
    loading.value = true
    const res = await createApiKey({
      applicationId: newKeyForm.value.applicationId,
      name: newKeyForm.value.name,
      scopes: newKeyForm.value.scopes,
      expiresAt: newKeyForm.value.expiresAt || undefined
    })

    newKeyValue.value = res.data.key || ''
    showNewKeyModal.value = false
    showCopyModal.value = true

    uni.showToast({
      title: '创建成功',
      icon: 'success'
    })
    loadKeyList()
  } catch (error) {
    console.error('创建密钥失败:', error)
    uni.showToast({
      title: '创建失败',
      icon: 'none'
    })
  } finally {
    loading.value = false
  }
}

/**
 * 复制密钥
 */
const handleCopyKey = () => {
  uni.setClipboardData({
    data: newKeyValue.value,
    success: () => {
      uni.showToast({
        title: '复制成功',
        icon: 'success'
      })
      showCopyModal.value = false
    }
  })
}

/**
 * 查看详情
 */
const handleViewDetail = async (key: ApiKey) => {
  try {
    const res = await getApiKeyDetail(key.id)
    selectedKey.value = res.data
    showDetailModal.value = true
  } catch (error) {
    console.error('加载密钥详情失败:', error)
    uni.showToast({
      title: '加载失败',
      icon: 'none'
    })
  }
}

/**
 * 删除密钥
 */
const handleDelete = async (key: ApiKey) => {
  uni.showModal({
    title: '确认删除',
    content: `确定要删除密钥"${key.name}"吗？此操作不可恢复!`,
    success: async (res) => {
      if (res.confirm) {
        try {
          await deleteApiKey(key.id)
          uni.showToast({
            title: '删除成功',
            icon: 'success'
          })
          loadKeyList()
        } catch (error) {
          console.error('删除密钥失败:', error)
          uni.showToast({
            title: '删除失败',
            icon: 'none'
          })
        }
      }
    }
  })
}

/**
 * 重置密钥
 */
const handleResetKey = async (key: ApiKey) => {
  uni.showModal({
    title: '确认重置',
    content: `确定要重置密钥"${key.name}"吗？原密钥将立即失效!`,
    success: async (res) => {
      if (res.confirm) {
        try {
          const resetRes = await resetApiKey(key.id)
          newKeyValue.value = resetRes.data.key || ''
          showCopyModal.value = true

          uni.showToast({
            title: '重置成功',
            icon: 'success'
          })
          loadKeyList()
        } catch (error) {
          console.error('重置密钥失败:', error)
          uni.showToast({
            title: '重置失败',
            icon: 'none'
          })
        }
      }
    }
  })
}

/**
 * 切换状态
 */
const handleToggleStatus = async (key: ApiKey) => {
  try {
    await updateApiKey(key.id, {
      status: key.status === 'active' ? 'inactive' : 'active'
    })
    uni.showToast({
      title: '操作成功',
      icon: 'success'
    })
    loadKeyList()
  } catch (error) {
    console.error('更新密钥状态失败:', error)
    uni.showToast({
      title: '操作失败',
      icon: 'none'
    })
  }
}

/**
 * 格式化时间
 */
const formatTime = (timeStr?: string) => {
  if (!timeStr) return '-'
  return timeStr
}

/**
 * 格式化调用次数
 */
const formatCallCount = (count: number) => {
  if (count >= 10000) {
    return `${(count / 10000).toFixed(1)}w`
  }
  if (count >= 1000) {
    return `${(count / 1000).toFixed(1)}k`
  }
  return count.toString()
}

onMounted(() => {
  loadApplicationList()
  loadKeyList()
})
</script>

<template>
  <view class="api-key-management-page">
    <!-- 筛选区域 -->
    <Card class="filter-card">
      <view class="filter-form">
        <view class="filter-item">
          <text class="filter-label">应用</text>
          <Select
            :options="applicationList.map(a => ({ label: a.name, value: a.id }))"
            v-model="filterForm.applicationId"
            placeholder="请选择"
          />
        </view>
        <view class="filter-item">
          <text class="filter-label">状态</text>
          <Select
            :options="statusOptions"
            v-model="filterForm.status"
            placeholder="请选择"
          />
        </view>
        <view class="filter-actions">
          <Button type="primary" @click="handleFilter">查询</Button>
          <Button type="default" @click="handleFilterReset">重置</Button>
        </view>
      </view>
    </Card>

    <!-- 操作按钮 -->
    <Card class="action-card">
      <Button type="primary" @click="handleOpenCreate">创建密钥</Button>
    </Card>

    <!-- 密钥列表 -->
    <view class="key-list">
      <view
        v-for="key in keyList"
        :key="key.id"
        class="key-card"
      >
        <view class="key-header">
          <text class="key-title">{{ key.name }}</text>
          <Badge :type="key.status === 'active' ? 'success' : 'default'">
            {{ key.status === 'active' ? '启用' : '禁用' }}
          </Badge>
        </view>
        <view class="key-content">
          <view class="key-row">
            <text class="key-label">应用:</text>
            <text class="key-value">{{ key.applicationName }}</text>
          </view>
          <view class="key-row">
            <text class="key-label">密钥:</text>
            <text class="key-value key-text">{{ key.keyPrefix }}••••••••</text>
          </view>
          <view class="key-row">
            <text class="key-label">调用次数:</text>
            <text class="key-value">{{ formatCallCount(key.callCount) }}</text>
          </view>
          <view class="key-row">
            <text class="key-label">最后使用:</text>
            <text class="key-value">{{ formatTime(key.lastUsedAt) }}</text>
          </view>
          <view v-if="key.expiresAt" class="key-row">
            <text class="key-label">过期时间:</text>
            <text :class="['key-value', key.status === 'active' ? '' : 'expired-text']">
              {{ formatTime(key.expiresAt) }}
            </text>
          </view>
        </view>
        <view class="key-actions">
          <Button type="default" size="small" @click="handleViewDetail(key)">
            详情
          </Button>
          <Button
            v-if="key.status === 'active'"
            type="warning"
            size="small"
            @click="handleToggleStatus(key)"
          >
            禁用
          </Button>
          <Button
            v-if="key.status === 'inactive'"
            type="success"
            size="small"
            @click="handleToggleStatus(key)"
          >
            启用
          </Button>
          <Button type="danger" size="small" @click="handleResetKey(key)">
            重置
          </Button>
          <Button type="danger" size="small" @click="handleDelete(key)">
            删除
          </Button>
        </view>
      </view>

      <!-- 空状态 -->
      <view v-if="keyList.length === 0 && !loading" class="empty-state">
        <text class="empty-text">暂无密钥</text>
      </view>
    </view>

    <!-- 加载状态 -->
    <view v-if="loading" class="loading-more">
      <text>加载中...</text>
    </view>

    <!-- 详情对话框 -->
    <Modal v-model:visible="showDetailModal" title="密钥详情" width="90%">
      <view v-if="selectedKey" class="detail-content">
        <view class="detail-item">
          <text class="detail-label">密钥名称:</text>
          <text class="detail-value">{{ selectedKey.name }}</text>
        </view>
        <view class="detail-item">
          <text class="detail-label">应用:</text>
          <text class="detail-value">{{ selectedKey.applicationName }}</text>
        </view>
        <view class="detail-item">
          <text class="detail-label">密钥前缀:</text>
          <text class="detail-value key-text">{{ selectedKey.keyPrefix }}••••••••</text>
        </view>
        <view class="detail-item">
          <text class="detail-label">状态:</text>
          <Badge :type="selectedKey.status === 'active' ? 'success' : 'default'">
            {{ selectedKey.status === 'active' ? '启用' : '禁用' }}
          </Badge>
        </view>
        <view class="detail-item">
          <text class="detail-label">权限范围:</text>
          <view class="scopes-list">
            <Badge
              v-for="scope in selectedKey.scopes"
              :key="scope"
              type="primary"
              class="scope-badge"
            >
              {{ scope }}
            </Badge>
          </view>
        </view>
        <view class="detail-item">
          <text class="detail-label">调用次数:</text>
          <text class="detail-value">{{ formatCallCount(selectedKey.callCount) }}</text>
        </view>
        <view class="detail-item">
          <text class="detail-label">最后使用:</text>
          <text class="detail-value">{{ formatTime(selectedKey.lastUsedAt) }}</text>
        </view>
        <view class="detail-item" v-if="selectedKey.expiresAt">
          <text class="detail-label">过期时间:</text>
          <text class="detail-value">{{ formatTime(selectedKey.expiresAt) }}</text>
        </view>
        <view class="detail-item">
          <text class="detail-label">创建时间:</text>
          <text class="detail-value">{{ selectedKey.createdAt }}</text>
        </view>
        <view class="detail-item">
          <text class="detail-label">更新时间:</text>
          <text class="detail-value">{{ selectedKey.updatedAt }}</text>
        </view>
      </view>
    </Modal>

    <!-- 新建密钥对话框 -->
    <Modal v-model:visible="showNewKeyModal" title="创建密钥" width="90%">
      <view class="form-content">
        <view class="form-item">
          <text class="form-label">选择应用 *</text>
          <Select
            :options="applicationList.map(a => ({ label: a.name, value: a.id }))"
            v-model="newKeyForm.applicationId"
            placeholder="请选择应用"
          />
        </view>
        <view class="form-item">
          <text class="form-label">密钥名称 *</text>
          <Input v-model="newKeyForm.name" placeholder="请输入密钥名称" />
        </view>
        <view class="form-item">
          <text class="form-label">过期时间</text>
          <Input type="date" v-model="newKeyForm.expiresAt" />
        </view>
        <view class="form-item">
          <text class="form-label">权限范围</text>
          <Textarea
            v-model="newKeyForm.scopes"
            placeholder="请输入权限范围，多个用逗号分隔"
            :rows="3"
          />
        </view>
      </view>
      <view class="modal-footer">
        <Button type="default" @click="showNewKeyModal = false">取消</Button>
        <Button type="primary" @click="handleCreateKey" :loading="loading">创建</Button>
      </view>
    </Modal>

    <!-- 复制密钥对话框 -->
    <Modal v-model:visible="showCopyModal" title="新密钥" width="90%">
      <view class="copy-content">
        <view class="copy-warning">
          <text class="warning-icon">⚠️</text>
          <text class="warning-text">
            密钥仅显示一次，请立即复制并妥善保管，刷新后将无法查看!
          </text>
        </view>
        <view class="copy-box">
          <text class="copy-text">{{ newKeyValue }}</text>
          <Button type="primary" size="small" @click="handleCopyKey">复制</Button>
        </view>
      </view>
      <view class="modal-footer">
        <Button type="primary" @click="showCopyModal = false">我知道了</Button>
      </view>
    </Modal>
  </view>
</template>

<style scoped>
.api-key-management-page {
  padding: 24rpx;
  background-color: #f7f8fa;
  min-height: 100vh;
}

/* 筛选卡片 */
.filter-card {
  margin-bottom: 24rpx;
}

.filter-form {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 24rpx;
}

.filter-item {
  display: flex;
  flex-direction: column;
  gap: 12rpx;
}

.filter-label {
  font-size: 28rpx;
  color: #666666;
}

.filter-actions {
  grid-column: 1 / -1;
  display: flex;
  gap: 16rpx;
}

/* 操作卡片 */
.action-card {
  margin-bottom: 24rpx;
}

/* 密钥列表 */
.key-list {
  display: flex;
  flex-direction: column;
  gap: 24rpx;
}

.key-card {
  background-color: #ffffff;
  border-radius: 16rpx;
  padding: 32rpx;
  box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.05);
}

.key-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24rpx;
}

.key-title {
  font-size: 32rpx;
  font-weight: 600;
  color: #333333;
  flex: 1;
}

.key-content {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
  margin-bottom: 24rpx;
}

.key-row {
  display: flex;
  gap: 16rpx;
}

.key-label {
  font-size: 28rpx;
  color: #999999;
  min-width: 160rpx;
}

.key-value {
  font-size: 28rpx;
  color: #333333;
  flex: 1;
}

.key-text {
  font-family: 'Courier New', monospace;
  font-size: 24rpx;
}

.expired-text {
  color: #ef4444;
  font-weight: 500;
}

.key-actions {
  display: flex;
  gap: 16rpx;
  justify-content: flex-end;
  flex-wrap: wrap;
}

/* 空状态 */
.empty-state {
  text-align: center;
  padding: 80rpx 24rpx;
  background-color: #ffffff;
  border-radius: 16rpx;
}

.empty-text {
  font-size: 28rpx;
  color: #999999;
}

/* 加载状态 */
.loading-more {
  text-align: center;
  padding: 24rpx;
  color: #999999;
  font-size: 28rpx;
}

/* 详情内容 */
.detail-content {
  padding: 24rpx 0;
}

.detail-item {
  margin-bottom: 24rpx;
}

.detail-label {
  display: block;
  font-size: 28rpx;
  color: #999999;
  margin-bottom: 8rpx;
}

.detail-value {
  font-size: 28rpx;
  color: #333333;
  word-break: break-all;
}

.scopes-list {
  display: flex;
  flex-wrap: wrap;
  gap: 12rpx;
}

.scope-badge {
  margin-right: 8rpx;
}

/* 表单内容 */
.form-content {
  padding: 24rpx 0;
}

.form-item {
  margin-bottom: 24rpx;
}

.form-label {
  display: block;
  font-size: 28rpx;
  color: #333333;
  margin-bottom: 12rpx;
  font-weight: 500;
}

/* 复制内容 */
.copy-content {
  padding: 24rpx 0;
}

.copy-warning {
  display: flex;
  align-items: center;
  gap: 16rpx;
  padding: 24rpx;
  background-color: #fff3cd;
  border-radius: 8rpx;
  margin-bottom: 24rpx;
}

.warning-icon {
  font-size: 40rpx;
}

.warning-text {
  font-size: 26rpx;
  color: #856404;
  flex: 1;
}

.copy-box {
  display: flex;
  align-items: center;
  gap: 16rpx;
  padding: 24rpx;
  background-color: #f5f5f5;
  border-radius: 8rpx;
}

.copy-text {
  flex: 1;
  font-family: 'Courier New', monospace;
  font-size: 24rpx;
  color: #333333;
  word-break: break-all;
}

/* 对话框底部 */
.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 16rpx;
  padding-top: 24rpx;
  border-top: 1rpx solid #e0e0e0;
}
</style>

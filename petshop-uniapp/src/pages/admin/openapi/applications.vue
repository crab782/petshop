<script setup lang="ts">
/**
 * 应用管理页面
 * @description 显示应用列表，支持创建/编辑应用、应用详情查看
 */

import { ref, onMounted } from 'vue'
import {
  getApplicationList,
  getApplicationDetail,
  createApplication,
  updateApplication,
  deleteApplication,
  getApplicationScopes
} from '@/api/admin-openapi'
import type { OpenApiApplication } from '@/api/admin-openapi'
import Card from '@/components/Card.vue'
import Button from '@/components/Button.vue'
import Badge from '@/components/Badge.vue'
import Input from '@/components/Input.vue'
import Textarea from '@/components/Textarea.vue'
import Select from '@/components/Select.vue'
import Modal from '@/components/Modal.vue'
import Checkbox from '@/components/Checkbox.vue'

const loading = ref(false)
const applicationList = ref<OpenApiApplication[]>([])
const total = ref(0)
const page = ref(1)
const pageSize = ref(10)

/**
 * 筛选条件
 */
const filterForm = ref({
  type: '',
  status: '',
  keyword: ''
})

/**
 * 类型选项
 */
const typeOptions = [
  { label: '全部', value: '' },
  { label: '内部应用', value: 'internal' },
  { label: '外部应用', value: 'external' }
]

/**
 * 状态选项
 */
const statusOptions = [
  { label: '全部', value: '' },
  { label: '启用', value: 'active' },
  { label: '禁用', value: 'inactive' }
]

/**
 * 可用权限范围
 */
const availableScopes = ref<string[]>([])

/**
 * 选中应用
 */
const selectedApplication = ref<OpenApiApplication | null>(null)
const showDetailModal = ref(false)

/**
 * 编辑/创建表单
 */
const showEditModal = ref(false)
const editForm = ref({
  id: '',
  name: '',
  description: '',
  type: 'internal' as 'internal' | 'external',
  callbackUrl: '',
  scopes: [] as string[],
  status: 'active' as 'active' | 'inactive'
})

/**
 * 获取可用权限范围
 */
const loadScopes = async () => {
  try {
    const res = await getApplicationScopes()
    availableScopes.value = res.data
  } catch (error) {
    console.error('加载权限范围失败:', error)
    // 默认权限范围
    availableScopes.value = [
      'read:users',
      'write:users',
      'read:products',
      'write:products',
      'read:orders',
      'write:orders',
      'read:services',
      'write:services'
    ]
  }
}

/**
 * 加载应用列表
 */
const loadApplicationList = async () => {
  try {
    loading.value = true
    const params: any = {
      page: page.value,
      pageSize: pageSize.value
    }
    if (filterForm.value.type) {
      params.type = filterForm.value.type
    }
    if (filterForm.value.status) {
      params.status = filterForm.value.status
    }
    if (filterForm.value.keyword) {
      params.keyword = filterForm.value.keyword
    }

    const res = await getApplicationList(params)
    applicationList.value = res.data.list
    total.value = res.data.total
  } catch (error) {
    console.error('加载应用列表失败:', error)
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
  loadApplicationList()
}

/**
 * 重置筛选
 */
const handleReset = () => {
  filterForm.value = {
    type: '',
    status: '',
    keyword: ''
  }
  page.value = 1
  loadApplicationList()
}

/**
 * 打开创建对话框
 */
const handleOpenCreate = () => {
  editForm.value = {
    id: '',
    name: '',
    description: '',
    type: 'internal',
    callbackUrl: '',
    scopes: [],
    status: 'active'
  }
  showEditModal.value = true
}

/**
 * 打开编辑对话框
 */
const handleOpenEdit = async (application: OpenApiApplication) => {
  try {
    const res = await getApplicationDetail(application.id)
    const app = res.data
    editForm.value = {
      id: app.id,
      name: app.name,
      description: app.description || '',
      type: app.type,
      callbackUrl: app.callbackUrl || '',
      scopes: app.scopes || [],
      status: app.status
    }
    showEditModal.value = true
  } catch (error) {
    console.error('加载应用详情失败:', error)
    uni.showToast({
      title: '加载失败',
      icon: 'none'
    })
  }
}

/**
 * 保存应用
 */
const handleSaveApplication = async () => {
  if (!editForm.value.name) {
    uni.showToast({
      title: '请输入应用名称',
      icon: 'none'
    })
    return
  }

  try {
    loading.value = true
    const data = {
      name: editForm.value.name,
      description: editForm.value.description,
      type: editForm.value.type,
      callbackUrl: editForm.value.callbackUrl,
      scopes: editForm.value.scopes
    }

    if (editForm.value.id) {
      await updateApplication(editForm.value.id, {
        ...data,
        status: editForm.value.status
      })
    } else {
      await createApplication(data)
    }

    uni.showToast({
      title: '保存成功',
      icon: 'success'
    })
    showEditModal.value = false
    loadApplicationList()
  } catch (error) {
    console.error('保存应用失败:', error)
    uni.showToast({
      title: '保存失败',
      icon: 'none'
    })
  } finally {
    loading.value = false
  }
}

/**
 * 删除应用
 */
const handleDelete = async (application: OpenApiApplication) => {
  uni.showModal({
    title: '确认删除',
    content: `确定要删除应用"${application.name}"吗？`,
    success: async (res) => {
      if (res.confirm) {
        try {
          await deleteApplication(application.id)
          uni.showToast({
            title: '删除成功',
            icon: 'success'
          })
          loadApplicationList()
        } catch (error) {
          console.error('删除应用失败:', error)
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
 * 查看详情
 */
const handleViewDetail = async (application: OpenApiApplication) => {
  try {
    const res = await getApplicationDetail(application.id)
    selectedApplication.value = res.data
    showDetailModal.value = true
  } catch (error) {
    console.error('加载应用详情失败:', error)
    uni.showToast({
      title: '加载失败',
      icon: 'none'
    })
  }
}

/**
 * 切换权限
 */
const handleToggleScope = (scope: string) => {
  const index = editForm.value.scopes.indexOf(scope)
  if (index > -1) {
    editForm.value.scopes.splice(index, 1)
  } else {
    editForm.value.scopes.push(scope)
  }
}

onMounted(() => {
  loadScopes()
  loadApplicationList()
})
</script>

<template>
  <view class="application-management-page">
    <!-- 筛选区域 -->
    <Card class="filter-card">
      <view class="filter-form">
        <view class="filter-item">
          <text class="filter-label">应用类型</text>
          <Select
            :options="typeOptions"
            v-model="filterForm.type"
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
        <view class="filter-item">
          <text class="filter-label">关键词</text>
          <Input v-model="filterForm.keyword" placeholder="搜索应用名称" />
        </view>
        <view class="filter-actions">
          <Button type="primary" @click="handleFilter">查询</Button>
          <Button type="default" @click="handleReset">重置</Button>
        </view>
      </view>
    </Card>

    <!-- 操作按钮 -->
    <Card class="action-card">
      <Button type="primary" @click="handleOpenCreate">创建应用</Button>
    </Card>

    <!-- 应用列表 -->
    <view class="application-list">
      <view
        v-for="app in applicationList"
        :key="app.id"
        class="application-card"
      >
        <view class="app-header">
          <text class="app-title">{{ app.name }}</text>
          <Badge :type="app.status === 'active' ? 'success' : 'default'">
            {{ app.status === 'active' ? '启用' : '禁用' }}
          </Badge>
        </view>
        <view class="app-content">
          <view class="app-row">
            <text class="app-label">类型:</text>
            <text class="app-value">
              {{ app.type === 'internal' ? '内部应用' : '外部应用' }}
            </text>
          </view>
          <view class="app-row" v-if="app.description">
            <text class="app-label">描述:</text>
            <text class="app-value">{{ app.description }}</text>
          </view>
          <view class="app-row">
            <text class="app-label">权限:</text>
            <view class="app-scopes">
              <Badge
                v-for="scope in app.scopes.slice(0, 3)"
                :key="scope"
                type="primary"
                size="small"
                class="scope-badge"
              >
                {{ scope }}
              </Badge>
              <text v-if="app.scopes.length > 3" class="scope-more">
                +{{ app.scopes.length - 3 }}
              </text>
            </view>
          </view>
          <view class="app-row">
            <text class="app-label">创建时间:</text>
            <text class="app-value">{{ app.createdAt }}</text>
          </view>
        </view>
        <view class="app-actions">
          <Button type="default" size="small" @click="handleViewDetail(app)">
            详情
          </Button>
          <Button type="primary" size="small" @click="handleOpenEdit(app)">
            编辑
          </Button>
          <Button type="danger" size="small" @click="handleDelete(app)">
            删除
          </Button>
        </view>
      </view>

      <!-- 空状态 -->
      <view v-if="applicationList.length === 0 && !loading" class="empty-state">
        <text class="empty-text">暂无应用</text>
      </view>
    </view>

    <!-- 加载状态 -->
    <view v-if="loading" class="loading-more">
      <text>加载中...</text>
    </view>

    <!-- 详情对话框 -->
    <Modal v-model:visible="showDetailModal" title="应用详情" width="90%">
      <view v-if="selectedApplication" class="detail-content">
        <view class="detail-item">
          <text class="detail-label">应用名称:</text>
          <text class="detail-value">{{ selectedApplication.name }}</text>
        </view>
        <view class="detail-item">
          <text class="detail-label">类型:</text>
          <text class="detail-value">
            {{ selectedApplication.type === 'internal' ? '内部应用' : '外部应用' }}
          </text>
        </view>
        <view class="detail-item" v-if="selectedApplication.description">
          <text class="detail-label">描述:</text>
          <text class="detail-value">{{ selectedApplication.description }}</text>
        </view>
        <view class="detail-item" v-if="selectedApplication.callbackUrl">
          <text class="detail-label">回调 URL:</text>
          <text class="detail-value">{{ selectedApplication.callbackUrl }}</text>
        </view>
        <view class="detail-item">
          <text class="detail-label">状态:</text>
          <Badge :type="selectedApplication.status === 'active' ? 'success' : 'default'">
            {{ selectedApplication.status === 'active' ? '启用' : '禁用' }}
          </Badge>
        </view>
        <view class="detail-item">
          <text class="detail-label">权限范围:</text>
          <view class="scopes-list">
            <Badge
              v-for="scope in selectedApplication.scopes"
              :key="scope"
              type="primary"
              class="scope-badge"
            >
              {{ scope }}
            </Badge>
          </view>
        </view>
        <view class="detail-item">
          <text class="detail-label">创建人:</text>
          <text class="detail-value">{{ selectedApplication.creatorName }}</text>
        </view>
        <view class="detail-item">
          <text class="detail-label">创建时间:</text>
          <text class="detail-value">{{ selectedApplication.createdAt }}</text>
        </view>
        <view class="detail-item">
          <text class="detail-label">更新时间:</text>
          <text class="detail-value">{{ selectedApplication.updatedAt }}</text>
        </view>
      </view>
    </Modal>

    <!-- 编辑对话框 -->
    <Modal v-model:visible="showEditModal" :title="editForm.id ? '编辑应用' : '创建应用'" width="90%">
      <view class="form-content">
        <view class="form-item">
          <text class="form-label">应用名称 *</text>
          <Input v-model="editForm.name" placeholder="请输入应用名称" />
        </view>
        <view class="form-item">
          <text class="form-label">应用类型 *</text>
          <Select
            :options="[
              { label: '内部应用', value: 'internal' },
              { label: '外部应用', value: 'external' }
            ]"
            v-model="editForm.type"
          />
        </view>
        <view class="form-item">
          <text class="form-label">描述</text>
          <Textarea v-model="editForm.description" placeholder="请输入描述" :rows="3" />
        </view>
        <view class="form-item" v-if="editForm.type === 'external'">
          <text class="form-label">回调 URL</text>
          <Input v-model="editForm.callbackUrl" placeholder="请输入回调 URL" />
        </view>
        <view class="form-item">
          <text class="form-label">权限范围</text>
          <view class="scopes-selector">
            <view
              v-for="scope in availableScopes"
              :key="scope"
              class="scope-item"
              @click="handleToggleScope(scope)"
            >
              <Checkbox :checked="editForm.scopes.includes(scope)" />
              <text class="scope-label">{{ scope }}</text>
            </view>
          </view>
        </view>
        <view v-if="editForm.id" class="form-item">
          <text class="form-label">状态</text>
          <Select
            :options="[
              { label: '启用', value: 'active' },
              { label: '禁用', value: 'inactive' }
            ]"
            v-model="editForm.status"
          />
        </view>
      </view>
      <view class="modal-footer">
        <Button type="default" @click="showEditModal = false">取消</Button>
        <Button type="primary" @click="handleSaveApplication" :loading="loading">保存</Button>
      </view>
    </Modal>
  </view>
</template>

<style scoped>
.application-management-page {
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

/* 应用列表 */
.application-list {
  display: flex;
  flex-direction: column;
  gap: 24rpx;
}

.application-card {
  background-color: #ffffff;
  border-radius: 16rpx;
  padding: 32rpx;
  box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.05);
}

.app-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24rpx;
}

.app-title {
  font-size: 32rpx;
  font-weight: 600;
  color: #333333;
  flex: 1;
}

.app-content {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
  margin-bottom: 24rpx;
}

.app-row {
  display: flex;
  gap: 16rpx;
}

.app-label {
  font-size: 28rpx;
  color: #999999;
  min-width: 160rpx;
}

.app-value {
  font-size: 28rpx;
  color: #333333;
  flex: 1;
}

.app-scopes {
  display: flex;
  align-items: center;
  gap: 8rpx;
  flex-wrap: wrap;
}

.scope-badge {
  margin-right: 8rpx;
}

.scope-more {
  font-size: 24rpx;
  color: #999999;
}

.app-actions {
  display: flex;
  gap: 16rpx;
  justify-content: flex-end;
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

.scopes-selector {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16rpx;
  max-height: 400rpx;
  overflow-y: auto;
}

.scope-item {
  display: flex;
  align-items: center;
  gap: 12rpx;
  padding: 16rpx;
  background-color: #f5f5f5;
  border-radius: 8rpx;
}

.scope-label {
  font-size: 28rpx;
  color: #333333;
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

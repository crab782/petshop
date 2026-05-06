<script setup lang="ts">
/**
 * 流程实例页面
 * @description 显示流程实例列表，支持状态筛选、实例详情查看
 */

import { ref, onMounted } from 'vue'
import {
  getWorkflowInstances,
  getWorkflowInstanceDetail,
  startWorkflowInstance,
  terminateWorkflowInstance,
  cancelWorkflowInstance,
  getWorkflowList
} from '@/api/admin-workflow'
import type { WorkflowInstance, WorkflowDefinition } from '@/api/admin-workflow'
import Card from '@/components/Card.vue'
import Button from '@/components/Button.vue'
import Badge from '@/components/Badge.vue'
import Input from '@/components/Input.vue'
import Select from '@/components/Select.vue'
import Modal from '@/components/Modal.vue'

const loading = ref(false)
const instanceList = ref<WorkflowInstance[]>([])
const workflowList = ref<WorkflowDefinition[]>([])
const total = ref(0)
const page = ref(1)
const pageSize = ref(10)

/**
 * 筛选条件
 */
const filterForm = ref({
  workflowId: '',
  status: '',
  startDate: '',
  endDate: ''
})

/**
 * 状态选项
 */
const statusOptions = [
  { label: '全部', value: '' },
  { label: '进行中', value: 'running' },
  { label: '已完成', value: 'completed' },
  { label: '已终止', value: 'terminated' },
  { label: '已取消', value: 'cancelled' }
]

/**
 * 获取状态标签类型
 */
const getStatusType = (status: string) => {
  const typeMap: Record<string, 'primary' | 'success' | 'warning' | 'danger'> = {
    running: 'primary',
    completed: 'success',
    terminated: 'danger',
    cancelled: 'warning'
  }
  return typeMap[status] || 'default'
}

/**
 * 获取状态文本
 */
const getStatusText = (status: string) => {
  const textMap: Record<string, string> = {
    running: '进行中',
    completed: '已完成',
    terminated: '已终止',
    cancelled: '已取消'
  }
  return textMap[status] || status
}

/**
 * 选中实例
 */
const selectedInstance = ref<WorkflowInstance | null>(null)
const showDetailModal = ref(false)

/**
 * 启动流程表单
 */
const showStartModal = ref(false)
const startForm = ref({
  workflowId: '',
  title: '',
  businessData: ''
})

/**
 * 加载工作流列表
 */
const loadWorkflowList = async () => {
  try {
    const res = await getWorkflowList({ page: 1, pageSize: 100, status: 'active' })
    workflowList.value = res.data.list
  } catch (error) {
    console.error('加载工作流列表失败:', error)
  }
}

/**
 * 加载实例列表
 */
const loadInstanceList = async () => {
  try {
    loading.value = true
    const params: any = {
      page: page.value,
      pageSize: pageSize.value
    }
    if (filterForm.value.workflowId) {
      params.workflowId = filterForm.value.workflowId
    }
    if (filterForm.value.status) {
      params.status = filterForm.value.status
    }
    if (filterForm.value.startDate) {
      params.startDate = filterForm.value.startDate
    }
    if (filterForm.value.endDate) {
      params.endDate = filterForm.value.endDate
    }

    const res = await getWorkflowInstances(params)
    instanceList.value = res.data.list
    total.value = res.data.total
  } catch (error) {
    console.error('加载实例列表失败:', error)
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
  loadInstanceList()
}

/**
 * 重置筛选
 */
const handleReset = () => {
  filterForm.value = {
    workflowId: '',
    status: '',
    startDate: '',
    endDate: ''
  }
  page.value = 1
  loadInstanceList()
}

/**
 * 查看详情
 */
const handleViewDetail = async (instance: WorkflowInstance) => {
  try {
    const res = await getWorkflowInstanceDetail(instance.id)
    selectedInstance.value = res.data
    showDetailModal.value = true
  } catch (error) {
    console.error('加载实例详情失败:', error)
    uni.showToast({
      title: '加载失败',
      icon: 'none'
    })
  }
}

/**
 * 打开启动流程对话框
 */
const handleOpenStartModal = () => {
  startForm.value = {
    workflowId: '',
    title: '',
    businessData: ''
  }
  showStartModal.value = true
}

/**
 * 启动流程
 */
const handleStartWorkflow = async () => {
  if (!startForm.value.workflowId || !startForm.value.title) {
    uni.showToast({
      title: '请填写完整信息',
      icon: 'none'
    })
    return
  }

  try {
    loading.value = true
    let businessData = {}
    if (startForm.value.businessData) {
      try {
        businessData = JSON.parse(startForm.value.businessData)
      } catch (error) {
        uni.showToast({
          title: '业务数据格式错误',
          icon: 'none'
        })
        return
      }
    }

    await startWorkflowInstance({
      workflowId: startForm.value.workflowId,
      title: startForm.value.title,
      businessData
    })

    uni.showToast({
      title: '启动成功',
      icon: 'success'
    })
    showStartModal.value = false
    loadInstanceList()
  } catch (error) {
    console.error('启动流程失败:', error)
    uni.showToast({
      title: '启动失败',
      icon: 'none'
    })
  } finally {
    loading.value = false
  }
}

/**
 * 终止流程
 */
const handleTerminate = async (instanceId: string) => {
  uni.showModal({
    title: '确认终止',
    content: '确定要终止该流程实例吗？',
    success: async (res) => {
      if (res.confirm) {
        try {
          await terminateWorkflowInstance(instanceId, '手动终止')
          uni.showToast({
            title: '终止成功',
            icon: 'success'
          })
          loadInstanceList()
        } catch (error) {
          console.error('终止流程失败:', error)
          uni.showToast({
            title: '终止失败',
            icon: 'none'
          })
        }
      }
    }
  })
}

/**
 * 取消流程
 */
const handleCancel = async (instanceId: string) => {
  uni.showModal({
    title: '确认取消',
    content: '确定要取消该流程实例吗？',
    success: async (res) => {
      if (res.confirm) {
        try {
          await cancelWorkflowInstance(instanceId, '手动取消')
          uni.showToast({
            title: '取消成功',
            icon: 'success'
          })
          loadInstanceList()
        } catch (error) {
          console.error('取消流程失败:', error)
          uni.showToast({
            title: '取消失败',
            icon: 'none'
          })
        }
      }
    }
  })
}

/**
 * 页码变化
 */
const handlePageChange = (newPage: number) => {
  page.value = newPage
  loadInstanceList()
}

/**
 * 下拉刷新
 */
const onRefresh = () => {
  page.value = 1
  loadInstanceList()
}

onMounted(() => {
  loadWorkflowList()
  loadInstanceList()
})
</script>

<template>
  <view class="workflow-instances-page">
    <!-- 筛选区域 -->
    <Card class="filter-card">
      <view class="filter-form">
        <view class="filter-item">
          <text class="filter-label">工作流</text>
          <Select
            :options="workflowList.map(w => ({ label: w.name, value: w.id }))"
            v-model="filterForm.workflowId"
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
          <text class="filter-label">开始日期</text>
          <Input type="date" v-model="filterForm.startDate" />
        </view>
        <view class="filter-item">
          <text class="filter-label">结束日期</text>
          <Input type="date" v-model="filterForm.endDate" />
        </view>
        <view class="filter-actions">
          <Button type="primary" @click="handleFilter">查询</Button>
          <Button type="default" @click="handleReset">重置</Button>
        </view>
      </view>
    </Card>

    <!-- 操作按钮 -->
    <Card class="action-card">
      <Button type="primary" @click="handleOpenStartModal">启动流程</Button>
    </Card>

    <!-- 实例列表 -->
    <view class="instance-list">
      <view
        v-for="instance in instanceList"
        :key="instance.id"
        class="instance-card"
        @click="handleViewDetail(instance)"
      >
        <view class="instance-header">
          <text class="instance-title">{{ instance.title }}</text>
          <Badge :type="getStatusType(instance.status)">
            {{ getStatusText(instance.status) }}
          </Badge>
        </view>
        <view class="instance-content">
          <view class="instance-row">
            <text class="instance-label">工作流:</text>
            <text class="instance-value">{{ instance.workflowName }}</text>
          </view>
          <view class="instance-row">
            <text class="instance-label">发起人:</text>
            <text class="instance-value">{{ instance.starterName }}</text>
          </view>
          <view class="instance-row">
            <text class="instance-label">当前节点:</text>
            <text class="instance-value">{{ instance.currentnodeName || '-' }}</text>
          </view>
          <view class="instance-row">
            <text class="instance-label">开始时间:</text>
            <text class="instance-value">{{ instance.startedAt }}</text>
          </view>
        </view>
        <view class="instance-actions" @click.stop>
          <Button
            v-if="instance.status === 'running'"
            type="warning"
            size="small"
            @click="handleTerminate(instance.id)"
          >
            终止
          </Button>
          <Button
            v-if="instance.status === 'running'"
            type="default"
            size="small"
            @click="handleCancel(instance.id)"
          >
            取消
          </Button>
        </view>
      </view>

      <!-- 空状态 -->
      <view v-if="instanceList.length === 0 && !loading" class="empty-state">
        <text class="empty-text">暂无流程实例</text>
      </view>
    </view>

    <!-- 加载状态 -->
    <view v-if="loading" class="loading-more">
      <text>加载中...</text>
    </view>

    <!-- 详情对话框 -->
    <Modal v-model:visible="showDetailModal" title="流程实例详情" width="90%">
      <view v-if="selectedInstance" class="detail-content">
        <view class="detail-item">
          <text class="detail-label">实例标题:</text>
          <text class="detail-value">{{ selectedInstance.title }}</text>
        </view>
        <view class="detail-item">
          <text class="detail-label">工作流:</text>
          <text class="detail-value">{{ selectedInstance.workflowName }}</text>
        </view>
        <view class="detail-item">
          <text class="detail-label">状态:</text>
          <Badge :type="getStatusType(selectedInstance.status)">
            {{ getStatusText(selectedInstance.status) }}
          </Badge>
        </view>
        <view class="detail-item">
          <text class="detail-label">发起人:</text>
          <text class="detail-value">{{ selectedInstance.starterName }}</text>
        </view>
        <view class="detail-item">
          <text class="detail-label">当前节点:</text>
          <text class="detail-value">{{ selectedInstance.currentnodeName || '-' }}</text>
        </view>
        <view class="detail-item">
          <text class="detail-label">开始时间:</text>
          <text class="detail-value">{{ selectedInstance.startedAt }}</text>
        </view>
        <view class="detail-item" v-if="selectedInstance.endedAt">
          <text class="detail-label">结束时间:</text>
          <text class="detail-value">{{ selectedInstance.endedAt }}</text>
        </view>
        <view class="detail-item" v-if="selectedInstance.businessData">
          <text class="detail-label">业务数据:</text>
          <text class="detail-value">{{ JSON.stringify(selectedInstance.businessData) }}</text>
        </view>
      </view>
    </Modal>

    <!-- 启动流程对话框 -->
    <Modal v-model:visible="showStartModal" title="启动流程" width="90%">
      <view class="form-content">
        <view class="form-item">
          <text class="form-label">选择工作流 *</text>
          <Select
            :options="workflowList.map(w => ({ label: w.name, value: w.id }))"
            v-model="startForm.workflowId"
            placeholder="请选择工作流"
          />
        </view>
        <view class="form-item">
          <text class="form-label">实例标题 *</text>
          <Input v-model="startForm.title" placeholder="请输入标题" />
        </view>
        <view class="form-item">
          <text class="form-label">业务数据 (JSON)</text>
          <Textarea v-model="startForm.businessData" placeholder='例如：{"orderId": "123"}' :rows="4" />
        </view>
      </view>
      <view class="modal-footer">
        <Button type="default" @click="showStartModal = false">取消</Button>
        <Button type="primary" @click="handleStartWorkflow" :loading="loading">启动</Button>
      </view>
    </Modal>
  </view>
</template>

<style scoped>
.workflow-instances-page {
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

/* 实例列表 */
.instance-list {
  display: flex;
  flex-direction: column;
  gap: 24rpx;
}

.instance-card {
  background-color: #ffffff;
  border-radius: 16rpx;
  padding: 32rpx;
  box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.05);
}

.instance-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24rpx;
}

.instance-title {
  font-size: 32rpx;
  font-weight: 600;
  color: #333333;
  flex: 1;
}

.instance-content {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
  margin-bottom: 24rpx;
}

.instance-row {
  display: flex;
  gap: 16rpx;
}

.instance-label {
  font-size: 28rpx;
  color: #999999;
  min-width: 160rpx;
}

.instance-value {
  font-size: 28rpx;
  color: #333333;
  flex: 1;
}

.instance-actions {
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

/* 对话框底部 */
.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 16rpx;
  padding-top: 24rpx;
  border-top: 1rpx solid #e0e0e0;
}
</style>

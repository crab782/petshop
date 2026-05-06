<script setup lang="ts">
/**
 * 流程设计器页面
 * @description 可视化流程设计界面，支持节点拖拽配置、条件分支设置
 */

import { ref, onMounted } from 'vue'
import { getWorkflowDetail, createWorkflow, updateWorkflow, getWorkflowList } from '@/api/admin-workflow'
import type { WorkflowDefinition, WorkflowNode } from '@/api/admin-workflow'
import Card from '@/components/Card.vue'
import Button from '@/components/Button.vue'
import Input from '@/components/Input.vue'
import Textarea from '@/components/Textarea.vue'
import Select from '@/components/Select.vue'
import Modal from '@/components/Modal.vue'

const loading = ref(false)
const showSaveModal = ref(false)
const showNodeConfigModal = ref(false)
const workflowList = ref<WorkflowDefinition[]>([])
const selectedWorkflow = ref<WorkflowDefinition | null>(null)

/**
 * 表单数据
 */
const formData = ref({
  name: '',
  code: '',
  description: '',
  definitionData: ''
})

/**
 * 节点类型选项
 */
const nodeTypeOptions = [
  { label: '开始节点', value: 'start' },
  { label: '结束节点', value: 'end' },
  { label: '任务节点', value: 'task' },
  { label: '审批节点', value: 'approval' },
  { label: '条件节点', value: 'condition' },
  { label: '并行节点', value: 'parallel' }
]

/**
 * 画布数据
 */
const canvasData = ref({
  nodes: [] as WorkflowNode[],
  zoom: 100
})

/**
 * 当前选中的节点
 */
const selectedNode = ref<WorkflowNode | null>(null)

/**
 * 节点配置表单
 */
const nodeConfigForm = ref({
  id: '',
  name: '',
  type: 'task' as WorkflowNode['type'],
  config: {} as Record<string, any>
})

/**
 * 加载工作流列表
 */
const loadWorkflowList = async () => {
  try {
    const res = await getWorkflowList({ page: 1, pageSize: 100 })
    workflowList.value = res.data.list
  } catch (error) {
    console.error('加载工作流列表失败:', error)
    uni.showToast({
      title: '加载失败',
      icon: 'none'
    })
  }
}

/**
 * 选择工作流
 */
const handleSelectWorkflow = (workflow: WorkflowDefinition) => {
  selectedWorkflow.value = workflow
  try {
    const definitionData = JSON.parse(workflow.definitionData)
    canvasData.value.nodes = definitionData.nodes || []
  } catch (error) {
    console.error('解析流程定义失败:', error)
    canvasData.value.nodes = []
  }
}

/**
 * 添加节点
 */
const handleAddNode = (type: WorkflowNode['type']) => {
  const newNode: WorkflowNode = {
    id: `node_${Date.now()}`,
    name: `新${nodeTypeOptions.find(o => o.value === type)?.label || '节点'}`,
    type,
    config: getDefaultNodeConfig(type),
    previousNodes: [],
    nextNodes: []
  }
  canvasData.value.nodes.push(newNode)
  uni.showToast({
    title: '节点已添加',
    icon: 'success'
  })
}

/**
 * 获取节点默认配置
 */
const getDefaultNodeConfig = (type: WorkflowNode['type']) => {
  const defaultConfig: Record<string, any> = {}
  switch (type) {
    case 'task':
    case 'approval':
      defaultConfig.assigneeType = 'user'
      defaultConfig.assignees = []
      defaultConfig.dueDays = 3
      break
    case 'condition':
      defaultConfig.conditions = []
      break
    case 'parallel':
      defaultConfig.branches = []
      break
  }
  return defaultConfig
}

/**
 * 选择节点
 */
const handleSelectNode = (node: WorkflowNode) => {
  selectedNode.value = node
  nodeConfigForm.value = {
    id: node.id,
    name: node.name,
    type: node.type,
    config: node.config || {}
  }
  showNodeConfigModal.value = true
}

/**
 * 删除节点
 */
const handleDeleteNode = (nodeId: string) => {
  uni.showModal({
    title: '确认删除',
    content: '确定要删除该节点吗？',
    success: (res) => {
      if (res.confirm) {
        canvasData.value.nodes = canvasData.value.nodes.filter(n => n.id !== nodeId)
        if (selectedNode.value?.id === nodeId) {
          selectedNode.value = null
        }
        uni.showToast({
          title: '删除成功',
          icon: 'success'
        })
      }
    }
  })
}

/**
 * 保存节点配置
 */
const handleSaveNodeConfig = () => {
  const node = canvasData.value.nodes.find(n => n.id === nodeConfigForm.value.id)
  if (node) {
    node.name = nodeConfigForm.value.name
    node.type = nodeConfigForm.value.type
    node.config = nodeConfigForm.value.config
    uni.showToast({
      title: '保存成功',
      icon: 'success'
    })
  }
  showNodeConfigModal.value = false
}

/**
 * 打开保存对话框
 */
const handleOpenSaveModal = () => {
  if (selectedWorkflow.value) {
    formData.value.name = selectedWorkflow.value.name
    formData.value.code = selectedWorkflow.value.code
    formData.value.description = selectedWorkflow.value.description || ''
  }
  showSaveModal.value = true
}

/**
 * 保存工作流
 */
const handleSaveWorkflow = async () => {
  if (!formData.value.name || !formData.value.code) {
    uni.showToast({
      title: '请填写完整信息',
      icon: 'none'
    })
    return
  }

  try {
    loading.value = true
    const definitionData = JSON.stringify({
      nodes: canvasData.value.nodes
    })

    if (selectedWorkflow.value) {
      await updateWorkflow(selectedWorkflow.value.id, {
        name: formData.value.name,
        description: formData.value.description,
        definitionData
      })
    } else {
      await createWorkflow({
        name: formData.value.name,
        code: formData.value.code,
        description: formData.value.description,
        definitionData
      })
    }

    uni.showToast({
      title: '保存成功',
      icon: 'success'
    })
    showSaveModal.value = false
    loadWorkflowList()
  } catch (error) {
    console.error('保存工作流失败:', error)
    uni.showToast({
      title: '保存失败',
      icon: 'none'
    })
  } finally {
    loading.value = false
  }
}

/**
 * 清空画布
 */
const handleClearCanvas = () => {
  uni.showModal({
    title: '确认清空',
    content: '确定要清空画布吗？',
    success: (res) => {
      if (res.confirm) {
        canvasData.value.nodes = []
        selectedNode.value = null
        uni.showToast({
          title: '已清空',
          icon: 'success'
        })
      }
    }
  })
}

/**
 * 放大
 */
const handleZoomIn = () => {
  if (canvasData.value.zoom < 200) {
    canvasData.value.zoom += 10
  }
}

/**
 * 缩小
 */
const handleZoomOut = () => {
  if (canvasData.value.zoom > 50) {
    canvasData.value.zoom -= 10
  }
}

/**
 * 重置缩放
 */
const handleResetZoom = () => {
  canvasData.value.zoom = 100
}

onMounted(() => {
  loadWorkflowList()
})
</script>

<template>
  <view class="workflow-designer-page">
    <!-- 顶部工具栏 -->
    <Card class="toolbar-card">
      <view class="toolbar">
        <view class="toolbar-section">
          <Select
            :options="workflowList.map(w => ({ label: w.name, value: w.id }))"
            v-model="selectedWorkflow"
            placeholder="选择工作流"
            @change="handleSelectWorkflow"
            style="width: 200px;"
          />
        </view>
        <view class="toolbar-section">
          <Button type="primary" size="small" @click="handleOpenSaveModal">
            保存
          </Button>
          <Button type="default" size="small" @click="handleClearCanvas">
            清空
          </Button>
        </view>
      </view>
    </Card>

    <view class="designer-container">
      <!-- 左侧节点工具箱 -->
      <Card class="toolbox-card" title="节点工具箱">
        <view class="toolbox-list">
          <view
            v-for="option in nodeTypeOptions"
            :key="option.value"
            class="toolbox-item"
            @click="handleAddNode(option.value)"
          >
            <view class="toolbox-icon">
              <text v-if="option.value === 'start'">▶️</text>
              <text v-else-if="option.value === 'end'">⏹️</text>
              <text v-else-if="option.value === 'task'">📝</text>
              <text v-else-if="option.value === 'approval'">✅</text>
              <text v-else-if="option.value === 'condition'">🔀</text>
              <text v-else-if="option.value === 'parallel'">🔷</text>
            </view>
            <view class="toolbox-label">{{ option.label }}</view>
          </view>
        </view>
      </Card>

      <!-- 中间画布 -->
      <Card class="canvas-card" title="流程画布">
        <view class="canvas-toolbar">
          <Button type="default" size="small" @click="handleZoomOut">-</Button>
          <text class="zoom-text">{{ canvasData.zoom }}%</text>
          <Button type="default" size="small" @click="handleZoomIn">+</Button>
          <Button type="default" size="small" @click="handleResetZoom">重置</Button>
        </view>
        <scroll-view scroll-x scroll-y class="canvas-scroll">
          <view class="canvas" :style="{ transform: `scale(${canvasData.zoom / 100})` }">
            <view
              v-for="node in canvasData.nodes"
              :key="node.id"
              :class="['canvas-node', `node-${node.type}`, selectedNode?.id === node.id ? 'selected' : '']"
              @click="handleSelectNode(node)"
            >
              <view class="node-header">
                <text class="node-type-icon">
                  <text v-if="node.type === 'start'">▶️</text>
                  <text v-else-if="node.type === 'end'">⏹️</text>
                  <text v-else-if="node.type === 'task'">📝</text>
                  <text v-else-if="node.type === 'approval'">✅</text>
                  <text v-else-if="node.type === 'condition'">🔀</text>
                  <text v-else-if="node.type === 'parallel'">🔷</text>
                </text>
                <text class="node-name">{{ node.name }}</text>
              </view>
              <view class="node-actions">
                <text class="node-action" @click.stop="handleDeleteNode(node.id)">删除</text>
              </view>
            </view>
            <view v-if="canvasData.nodes.length === 0" class="canvas-empty">
              <text class="empty-text">点击左侧工具箱添加节点</text>
            </view>
          </view>
        </scroll-view>
      </Card>
    </view>

    <!-- 保存对话框 -->
    <Modal v-model:visible="showSaveModal" title="保存工作流" width="90%">
      <view class="form-content">
        <view class="form-item">
          <text class="form-label">工作流名称 *</text>
          <Input v-model="formData.name" placeholder="请输入工作流名称" />
        </view>
        <view class="form-item">
          <text class="form-label">工作流编码 *</text>
          <Input v-model="formData.code" placeholder="请输入工作流编码" />
        </view>
        <view class="form-item">
          <text class="form-label">描述</text>
          <Textarea v-model="formData.description" placeholder="请输入描述" :rows="3" />
        </view>
      </view>
      <view class="modal-footer">
        <Button type="default" @click="showSaveModal = false">取消</Button>
        <Button type="primary" @click="handleSaveWorkflow" :loading="loading">保存</Button>
      </view>
    </Modal>

    <!-- 节点配置对话框 -->
    <Modal v-model:visible="showNodeConfigModal" title="节点配置" width="90%">
      <view class="form-content">
        <view class="form-item">
          <text class="form-label">节点名称</text>
          <Input v-model="nodeConfigForm.name" placeholder="请输入节点名称" />
        </view>
        <view class="form-item">
          <text class="form-label">节点类型</text>
          <Select
            :options="nodeTypeOptions"
            v-model="nodeConfigForm.type"
            disabled
          />
        </view>
        <!-- 任务/审批节点配置 -->
        <view v-if="nodeConfigForm.type === 'task' || nodeConfigForm.type === 'approval'" class="form-section">
          <text class="form-section-title">处理人配置</text>
          <view class="form-item">
            <text class="form-label">处理人类型</text>
            <Select
              :options="[
                { label: '指定用户', value: 'user' },
                { label: '指定角色', value: 'role' },
                { label: '发起人主管', value: 'manager' }
              ]"
              v-model="nodeConfigForm.config.assigneeType"
            />
          </view>
          <view v-if="nodeConfigForm.config.assigneeType === 'user'" class="form-item">
            <text class="form-label">处理人</text>
            <Input v-model="nodeConfigForm.config.assignees" placeholder="输入处理人 ID，多个用逗号分隔" />
          </view>
          <view class="form-item">
            <text class="form-label">处理时限 (天)</text>
            <Input v-model="nodeConfigForm.config.dueDays" type="number" placeholder="请输入天数" />
          </view>
        </view>
        <!-- 条件节点配置 -->
        <view v-if="nodeConfigForm.type === 'condition'" class="form-section">
          <text class="form-section-title">条件配置</text>
          <view class="form-item">
            <text class="form-label">条件表达式</text>
            <Textarea v-model="nodeConfigForm.config.expression" placeholder="请输入条件表达式" :rows="3" />
          </view>
        </view>
      </view>
      <view class="modal-footer">
        <Button type="default" @click="showNodeConfigModal = false">取消</Button>
        <Button type="primary" @click="handleSaveNodeConfig">保存</Button>
      </view>
    </Modal>
  </view>
</template>

<style scoped>
.workflow-designer-page {
  padding: 24rpx;
  background-color: #f7f8fa;
  min-height: 100vh;
}

/* 工具栏卡片 */
.toolbar-card {
  margin-bottom: 24rpx;
}

.toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.toolbar-section {
  display: flex;
  gap: 16rpx;
}

/* 设计器容器 */
.designer-container {
  display: flex;
  flex-direction: column;
  gap: 24rpx;
}

/* 工具箱卡片 */
.toolbox-card {
  background-color: #ffffff;
}

.toolbox-list {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16rpx;
}

.toolbox-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 24rpx;
  background-color: #f5f5f5;
  border-radius: 12rpx;
  transition: all 0.3s ease;
}

.toolbox-item:active {
  background-color: #1989fa20;
  transform: scale(0.95);
}

.toolbox-icon {
  font-size: 48rpx;
  margin-bottom: 8rpx;
}

.toolbox-label {
  font-size: 24rpx;
  color: #666666;
}

/* 画布卡片 */
.canvas-card {
  background-color: #ffffff;
  min-height: 800rpx;
}

.canvas-toolbar {
  display: flex;
  align-items: center;
  gap: 16rpx;
  margin-bottom: 16rpx;
}

.zoom-text {
  font-size: 28rpx;
  color: #666666;
  min-width: 80rpx;
  text-align: center;
}

.canvas-scroll {
  height: 700rpx;
  background-color: #fafafa;
  border-radius: 8rpx;
}

.canvas {
  width: 2000rpx;
  height: 1000rpx;
  background-color: #ffffff;
  background-image: radial-gradient(#e0e0e0 1px, transparent 1px);
  background-size: 40rpx 40rpx;
  position: relative;
  transform-origin: top left;
  transition: transform 0.3s ease;
}

.canvas-node {
  position: absolute;
  min-width: 240rpx;
  padding: 24rpx;
  background-color: #ffffff;
  border: 2rpx solid #e0e0e0;
  border-radius: 12rpx;
  box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.1);
  cursor: pointer;
  transition: all 0.3s ease;
}

.canvas-node:active {
  transform: scale(0.98);
}

.canvas-node.selected {
  border-color: #1989fa;
  box-shadow: 0 0 0 4rpx #1989fa30;
}

.node-start {
  border-left: 6rpx solid #10b981;
}

.node-end {
  border-left: 6rpx solid #ef4444;
}

.node-task {
  border-left: 6rpx solid #3b82f6;
}

.node-approval {
  border-left: 6rpx solid #f59e0b;
}

.node-condition {
  border-left: 6rpx solid #8b5cf6;
}

.node-parallel {
  border-left: 6rpx solid #06b6d4;
}

.node-header {
  display: flex;
  align-items: center;
  gap: 12rpx;
  margin-bottom: 16rpx;
}

.node-type-icon {
  font-size: 32rpx;
}

.node-name {
  font-size: 28rpx;
  font-weight: 600;
  color: #333333;
}

.node-actions {
  display: flex;
  gap: 16rpx;
}

.node-action {
  font-size: 24rpx;
  color: #1989fa;
  padding: 8rpx 16rpx;
  background-color: #1989fa10;
  border-radius: 6rpx;
}

.canvas-empty {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  text-align: center;
}

.empty-text {
  font-size: 28rpx;
  color: #999999;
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

.form-section {
  margin-top: 32rpx;
  padding: 24rpx;
  background-color: #f5f5f5;
  border-radius: 8rpx;
}

.form-section-title {
  display: block;
  font-size: 28rpx;
  color: #666666;
  margin-bottom: 16rpx;
  font-weight: 600;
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

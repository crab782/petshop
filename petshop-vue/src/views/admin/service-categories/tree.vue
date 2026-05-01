<script setup lang="tsx">
import { ref, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Edit, Delete, Plus, MoreFilled } from '@element-plus/icons-vue'

interface ServiceCategory {
  id: number
  name: string
  code: string
  icon?: string
  parentId?: number
  level: number
  sort: number
  hasChildren: boolean
  children?: ServiceCategory[]
}

interface Props {
  data: ServiceCategory[]
  loading: boolean
  expandAll: boolean
}

const props = defineProps<Props>()

interface Emits {
  (e: 'edit', node: ServiceCategory): void
  (e: 'add-child', node: ServiceCategory): void
  (e: 'delete', node: ServiceCategory): void
  (e: 'node-change'): void
}

const emit = defineEmits<Emits>()

const treeRef = ref()
const expandedKeys = ref<number[]>([])
const contextMenuVisible = ref(false)
const contextMenuPosition = ref({ x: 0, y: 0 })
const currentNode = ref<ServiceCategory | null>(null)

const defaultExpandedKeys = ref<number[]>([])

const handleNodeClick = (data: ServiceCategory) => {
  console.log('Node clicked:', data)
}

const handleNodeExpand = (data: ServiceCategory) => {
  if (!expandedKeys.value.includes(data.id)) {
    expandedKeys.value.push(data.id)
  }
}

const handleNodeCollapse = (data: ServiceCategory) => {
  const index = expandedKeys.value.indexOf(data.id)
  if (index > -1) {
    expandedKeys.value.splice(index, 1)
  }
}

const loadNode = async (node: any, resolve: (data: ServiceCategory[]) => void) => {
  if (node.level === 0) {
    resolve(props.data)
    return
  }

  if (!node.data.hasChildren) {
    resolve([])
    return
  }

  try {
    const { getServiceCategoryChildren } = await import('@/api/serviceCategory')
    const data = await getServiceCategoryChildren(node.data.id)
    resolve(data || [])
  } catch (error) {
    ElMessage.error('加载子节点失败')
    resolve([])
  }
}

const handleContextMenu = (event: MouseEvent, data: ServiceCategory) => {
  event.preventDefault()
  event.stopPropagation()
  currentNode.value = data
  contextMenuPosition.value = {
    x: event.clientX,
    y: event.clientY
  }
  contextMenuVisible.value = true
}

const closeContextMenu = () => {
  contextMenuVisible.value = false
  currentNode.value = null
}

const handleEdit = () => {
  if (currentNode.value) {
    emit('edit', currentNode.value)
  }
  closeContextMenu()
}

const handleAddChild = () => {
  if (currentNode.value) {
    emit('add-child', currentNode.value)
  }
  closeContextMenu()
}

const handleDelete = () => {
  if (currentNode.value) {
    emit('delete', currentNode.value)
  }
  closeContextMenu()
}

const handleEditClick = (data: ServiceCategory) => {
  emit('edit', data)
}

const handleAddChildClick = (data: ServiceCategory) => {
  emit('add-child', data)
}

const handleDeleteClick = (data: ServiceCategory) => {
  emit('delete', data)
}

watch(() => props.expandAll, (newVal) => {
  if (newVal) {
    expandAllNodes(props.data)
  } else {
    expandedKeys.value = []
  }
}, { immediate: true })

const expandAllNodes = (nodes: ServiceCategory[]) => {
  nodes.forEach(node => {
    if (node.hasChildren) {
      expandedKeys.value.push(node.id)
      if (node.children && node.children.length > 0) {
        expandAllNodes(node.children)
      }
    }
  })
}

const nodeLabel = (data: ServiceCategory) => {
  return (
    <div class="category-node">
      {data.icon && <el-icon class="category-icon">{data.icon}</el-icon>}
      <span class="category-name">{data.name}</span>
      <span class="category-code">[{data.code}]</span>
      <div class="node-actions">
        <el-button link type="primary" size="small" onClick={() => handleEditClick(data)}>
          <el-icon><Edit /></el-icon>
        </el-button>
        <el-button link type="success" size="small" onClick={() => handleAddChildClick(data)}>
          <el-icon><Plus /></el-icon>
        </el-button>
        <el-button link type="danger" size="small" onClick={() => handleDeleteClick(data)}>
          <el-icon><Delete /></el-icon>
        </el-button>
      </div>
    </div>
  )
}
</script>

<template>
  <div class="category-tree-wrapper">
    <el-tree
      ref="treeRef"
      :data="data"
      :props="{
        children: 'children',
        label: 'name',
        disabled: 'disabled'
      }"
      :load="loadNode"
      lazy
      :expand-on-click-node="false"
      :expanded-keys="expandedKeys"
      node-key="id"
      v-loading="loading"
      @node-click="handleNodeClick"
      @node-expand="handleNodeExpand"
      @node-collapse="handleNodeCollapse"
    >
      <template #default="{ node, data }">
        <div
          class="category-node-wrapper"
          @contextmenu="handleContextMenu($event, data as ServiceCategory)"
        >
          <span class="category-node-content">
            <el-icon v-if="data.icon" class="category-icon">
              <component :is="data.icon" />
            </el-icon>
            <span class="category-name">{{ data.name }}</span>
            <span class="category-code">[{{ data.code }}]</span>
          </span>
          <div class="node-actions">
            <el-button link type="primary" size="small" @click="handleEdit(data as ServiceCategory)">
              <el-icon><Edit /></el-icon>
            </el-button>
            <el-button link type="success" size="small" @click="handleAddChild(data as ServiceCategory)">
              <el-icon><Plus /></el-icon>
            </el-button>
            <el-button link type="danger" size="small" @click="handleDelete(data as ServiceCategory)">
              <el-icon><Delete /></el-icon>
            </el-button>
            <el-button
              link
              type="info"
              size="small"
              class="more-btn"
              @click="handleContextMenu($event, data as ServiceCategory)"
            >
              <el-icon><MoreFilled /></el-icon>
            </el-button>
          </div>
        </div>
      </template>
    </el-tree>

    <div
      v-if="contextMenuVisible"
      class="context-menu"
      :style="{ left: contextMenuPosition.x + 'px', top: contextMenuPosition.y + 'px' }"
      @click.stop
    >
      <el-menu class="context-menu-list">
        <el-menu-item @click="handleEdit">
          <el-icon><Edit /></el-icon>
          <span>编辑</span>
        </el-menu-item>
        <el-menu-item @click="handleAddChild">
          <el-icon><Plus /></el-icon>
          <span>添加子类目</span>
        </el-menu-item>
        <el-menu-item divided @click="handleDelete">
          <el-icon><Delete /></el-icon>
          <span>删除</span>
        </el-menu-item>
      </el-menu>
    </div>

    <div v-if="contextMenuVisible" class="context-menu-overlay" @click="closeContextMenu" />
  </div>
</template>

<style scoped>
.category-tree-wrapper {
  position: relative;
}

.category-node-wrapper {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  padding: 4px 0;
}

.category-node-wrapper:hover {
  background-color: #f5f7fa;
}

.category-node-content {
  display: flex;
  align-items: center;
  gap: 8px;
  flex: 1;
}

.category-icon {
  font-size: 16px;
  color: #409eff;
}

.category-name {
  font-weight: 500;
  color: #303133;
}

.category-code {
  font-size: 12px;
  color: #909399;
}

.node-actions {
  display: flex;
  gap: 4px;
  opacity: 0;
  transition: opacity 0.2s;
}

.category-node-wrapper:hover .node-actions {
  opacity: 1;
}

.more-btn {
  display: none;
}

.context-menu {
  position: fixed;
  z-index: 3000;
  background: #fff;
  border-radius: 4px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
  padding: 8px 0;
}

.context-menu-list {
  border: none;
  width: 160px;
}

.context-menu-list .el-menu-item {
  padding: 8px 16px;
  font-size: 14px;
  display: flex;
  align-items: center;
  gap: 8px;
}

.context-menu-list .el-menu-item:hover {
  background-color: #f5f7fa;
}

.context-menu-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 2999;
}

:deep(.el-tree-node__content) {
  height: auto;
  padding: 4px 0;
}

:deep(.el-tree-node__content:hover) {
  background-color: #f5f7fa;
}
</style>

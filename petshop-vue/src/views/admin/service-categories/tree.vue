<script setup lang="ts">
import { ref, watch, computed } from 'vue'
import { Edit, Delete, Plus, MoreHorizontal } from 'lucide-vue-next'
import { Button } from '@/components/ui/button'
import { useToast } from '@/composables/useToast'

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
const toast = useToast()

const expandedKeys = ref<number[]>([])
const contextMenuVisible = ref(false)
const contextMenuPosition = ref({ x: 0, y: 0 })
const currentNode = ref<ServiceCategory | null>(null)

const handleNodeClick = (data: ServiceCategory) => {
  console.log('Node clicked:', data)
}

const toggleExpand = (node: ServiceCategory) => {
  const index = expandedKeys.value.indexOf(node.id)
  if (index > -1) {
    expandedKeys.value.splice(index, 1)
  } else {
    expandedKeys.value.push(node.id)
  }
}

const isExpanded = (nodeId: number) => {
  return expandedKeys.value.includes(nodeId)
}

const loadNode = async (node: ServiceCategory): Promise<ServiceCategory[]> => {
  if (!node.hasChildren) {
    return []
  }

  try {
    const { getServiceCategoryChildren } = await import('@/api/serviceCategory')
    const data = await getServiceCategoryChildren(node.id)
    return data || []
  } catch (error) {
    toast.error('加载子节点失败')
    return []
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

const localData = ref<ServiceCategory[]>([])

watch(() => props.data, (newData) => {
  localData.value = newData
}, { immediate: true })

const loadChildren = async (node: ServiceCategory) => {
  if (!node.children && node.hasChildren) {
    const children = await loadNode(node)
    node.children = children
  }
  toggleExpand(node)
}
</script>

<template>
  <div class="relative">
    <div v-if="loading" class="flex items-center justify-center py-8">
      <div class="text-gray-500">加载中...</div>
    </div>
    
    <div v-else class="tree-container">
      <div v-for="node in localData" :key="node.id">
        <div
          class="flex items-center justify-between py-1 px-2 hover:bg-gray-100 rounded cursor-pointer group"
          @click="handleNodeClick(node)"
          @contextmenu="handleContextMenu($event, node)"
        >
          <div class="flex items-center gap-2 flex-1">
            <button
              v-if="node.hasChildren"
              @click.stop="loadChildren(node)"
              class="w-4 h-4 flex items-center justify-center text-gray-400 hover:text-gray-600"
            >
              <span v-if="isExpanded(node.id)">−</span>
              <span v-else>+</span>
            </button>
            <span v-else class="w-4"></span>
            
            <span v-if="node.icon" class="text-blue-500">
              <component :is="node.icon" />
            </span>
            <span class="font-medium text-gray-800">{{ node.name }}</span>
            <span class="text-xs text-gray-400">[{{ node.code }}]</span>
          </div>
          
          <div class="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <Button variant="ghost" size="sm" class="h-6 w-6 p-0" @click.stop="handleEditClick(node)">
              <Edit class="w-3 h-3" />
            </Button>
            <Button variant="ghost" size="sm" class="h-6 w-6 p-0 text-green-600" @click.stop="handleAddChildClick(node)">
              <Plus class="w-3 h-3" />
            </Button>
            <Button variant="ghost" size="sm" class="h-6 w-6 p-0 text-red-600" @click.stop="handleDeleteClick(node)">
              <Delete class="w-3 h-3" />
            </Button>
            <Button variant="ghost" size="sm" class="h-6 w-6 p-0" @click.stop="handleContextMenu($event, node)">
              <MoreHorizontal class="w-3 h-3" />
            </Button>
          </div>
        </div>
        
        <div v-if="isExpanded(node.id) && node.children" class="ml-6">
          <div v-for="child in node.children" :key="child.id">
            <div
              class="flex items-center justify-between py-1 px-2 hover:bg-gray-100 rounded cursor-pointer group"
              @click="handleNodeClick(child)"
              @contextmenu="handleContextMenu($event, child)"
            >
              <div class="flex items-center gap-2 flex-1">
                <button
                  v-if="child.hasChildren"
                  @click.stop="loadChildren(child)"
                  class="w-4 h-4 flex items-center justify-center text-gray-400 hover:text-gray-600"
                >
                  <span v-if="isExpanded(child.id)">−</span>
                  <span v-else>+</span>
                </button>
                <span v-else class="w-4"></span>
                
                <span v-if="child.icon" class="text-blue-500">
                  <component :is="child.icon" />
                </span>
                <span class="font-medium text-gray-800">{{ child.name }}</span>
                <span class="text-xs text-gray-400">[{{ child.code }}]</span>
              </div>
              
              <div class="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <Button variant="ghost" size="sm" class="h-6 w-6 p-0" @click.stop="handleEditClick(child)">
                  <Edit class="w-3 h-3" />
                </Button>
                <Button variant="ghost" size="sm" class="h-6 w-6 p-0 text-green-600" @click.stop="handleAddChildClick(child)">
                  <Plus class="w-3 h-3" />
                </Button>
                <Button variant="ghost" size="sm" class="h-6 w-6 p-0 text-red-600" @click.stop="handleDeleteClick(child)">
                  <Delete class="w-3 h-3" />
                </Button>
                <Button variant="ghost" size="sm" class="h-6 w-6 p-0" @click.stop="handleContextMenu($event, child)">
                  <MoreHorizontal class="w-3 h-3" />
                </Button>
              </div>
            </div>
            
            <div v-if="isExpanded(child.id) && child.children" class="ml-6">
              <div v-for="grandChild in child.children" :key="grandChild.id">
                <div
                  class="flex items-center justify-between py-1 px-2 hover:bg-gray-100 rounded cursor-pointer group"
                  @click="handleNodeClick(grandChild)"
                  @contextmenu="handleContextMenu($event, grandChild)"
                >
                  <div class="flex items-center gap-2 flex-1">
                    <span class="w-4"></span>
                    <span v-if="grandChild.icon" class="text-blue-500">
                      <component :is="grandChild.icon" />
                    </span>
                    <span class="font-medium text-gray-800">{{ grandChild.name }}</span>
                    <span class="text-xs text-gray-400">[{{ grandChild.code }}]</span>
                  </div>
                  
                  <div class="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button variant="ghost" size="sm" class="h-6 w-6 p-0" @click.stop="handleEditClick(grandChild)">
                      <Edit class="w-3 h-3" />
                    </Button>
                    <Button variant="ghost" size="sm" class="h-6 w-6 p-0 text-green-600" @click.stop="handleAddChildClick(grandChild)">
                      <Plus class="w-3 h-3" />
                    </Button>
                    <Button variant="ghost" size="sm" class="h-6 w-6 p-0 text-red-600" @click.stop="handleDeleteClick(grandChild)">
                      <Delete class="w-3 h-3" />
                    </Button>
                    <Button variant="ghost" size="sm" class="h-6 w-6 p-0" @click.stop="handleContextMenu($event, grandChild)">
                      <MoreHorizontal class="w-3 h-3" />
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div
      v-if="contextMenuVisible"
      class="fixed z-50 bg-white rounded-lg shadow-lg py-2 min-w-40"
      :style="{ left: contextMenuPosition.x + 'px', top: contextMenuPosition.y + 'px' }"
      @click.stop
    >
      <button
        class="w-full px-4 py-2 text-left text-sm hover:bg-gray-100 flex items-center gap-2"
        @click="handleEdit"
      >
        <Edit class="w-4 h-4" />
        编辑
      </button>
      <button
        class="w-full px-4 py-2 text-left text-sm hover:bg-gray-100 flex items-center gap-2"
        @click="handleAddChild"
      >
        <Plus class="w-4 h-4" />
        添加子类目
      </button>
      <div class="border-t my-1"></div>
      <button
        class="w-full px-4 py-2 text-left text-sm hover:bg-gray-100 flex items-center gap-2 text-red-600"
        @click="handleDelete"
      >
        <Delete class="w-4 h-4" />
        删除
      </button>
    </div>

    <div v-if="contextMenuVisible" class="fixed inset-0 z-40" @click="closeContextMenu" />
  </div>
</template>

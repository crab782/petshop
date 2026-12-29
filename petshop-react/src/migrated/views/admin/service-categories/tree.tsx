// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/service-categories/tree.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, watch, computed } from '@/migration/compat'
import { Edit, Delete, Plus, MoreHorizontal } from '@/migration/compat/icons'
import { Button } from '@/components/ui/button'
import { createToast } from '@/migration/compat/hooks'
import { defineProps, defineEmits } from '@/migration/compat'
const e: any = undefined



export const Tree = TreePage
export default function TreePage() {
  const __vm = useCompatSetup(() => {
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
const toast = createToast()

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
  e.preventDefault()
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

watch(() => props.expandAll, (newVal) => {
  if (newVal) {
    expandAllNodes(props.data)
  } else {
    expandedKeys.value = []
  }
}, { immediate: true })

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

    return { __jsx: () => (
<div className={"vs-94mxxz relative"}><div className={"flex items-center justify-center py-8"}><div className={"text-gray-500"}>加载中...</div></div>
null
<div className={"fixed z-50 bg-white rounded-lg shadow-lg py-2 min-w-40"} onClick={(e) => { e.stopPropagation();  }} style={[{ left: contextMenuPosition.value?.x + 'px', top: contextMenuPosition.value?.y + 'px' }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><button className={"w-full px-4 py-2 text-left text-sm hover:bg-gray-100 flex items-center gap-2"} onClick={handleEdit}><Edit className={"w-4 h-4"} />
 编辑 </button>
<button className={"w-full px-4 py-2 text-left text-sm hover:bg-gray-100 flex items-center gap-2"} onClick={handleAddChild}><Plus className={"w-4 h-4"} />
 添加子类目 </button>
<div className={"border-t my-1"} />
<button className={"w-full px-4 py-2 text-left text-sm hover:bg-gray-100 flex items-center gap-2 text-red-600"} onClick={handleDelete}><Delete className={"w-4 h-4"} />
 删除 </button></div>
<div className={"fixed inset-0 z-40"} onClick={closeContextMenu} /></div>
    ) }
  })
  return __vm.__jsx()
}

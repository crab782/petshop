// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/service-categories/tree.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, watch, computed } from '@/migration/compat'
import { Edit, Delete, Plus, MoreHorizontal } from '@/migration/compat/icons'
import { Button } from '@/components/ui/button'
import { useToast } from '@/migration/compat/composables'
import { defineProps, defineEmits } from '@/migration/compat'
import { DynamicComponent } from '@/migration/compat/jsx'

const loading: any = undefined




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
<div className={"vs-94mxxz relative"}>{loading ? (<div className={"flex items-center justify-center py-8"}><div className={"text-gray-500"}>加载中...</div></div>) : (<div className={"tree-container"}>{(localData.value)?.map((node) => (<div key={node.id}><div className={"flex items-center justify-between py-1 px-2 hover:bg-gray-100 rounded cursor-pointer group"} onClick={(e) => { handleNodeClick(node) }} onContextMenu={(e) => { handleContextMenu(e, node) }}><div className={"flex items-center gap-2 flex-1"}>{node.hasChildren ? (<button className={"w-4 h-4 flex items-center justify-center text-gray-400 hover:text-gray-600"} onClick={(e) => { e.stopPropagation(); loadChildren(node) }}>{isExpanded(node.id) ? (<span >−</span>) : (<span >+</span>)}
null</button>) : (<span className={"w-4"} />)}
null
{node.icon ? (<span className={"text-blue-500"}><DynamicComponent is={node.icon} /></span>) : null}
<span className={"font-medium text-gray-800"}>{node.name}</span>
<span className={"text-xs text-gray-400"}>[
{node.code}
]</span></div>
<div className={"flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity"}><Button className={"h-6 w-6 p-0"} variant={"ghost"} size={"sm"} onClick={(e) => { e.stopPropagation(); handleEditClick(node) }}><Edit className={"w-3 h-3"} /></Button>
<Button className={"h-6 w-6 p-0 text-green-600"} variant={"ghost"} size={"sm"} onClick={(e) => { e.stopPropagation(); handleAddChildClick(node) }}><Plus className={"w-3 h-3"} /></Button>
<Button className={"h-6 w-6 p-0 text-red-600"} variant={"ghost"} size={"sm"} onClick={(e) => { e.stopPropagation(); handleDeleteClick(node) }}><Delete className={"w-3 h-3"} /></Button>
<Button className={"h-6 w-6 p-0"} variant={"ghost"} size={"sm"} onClick={(e) => { e.stopPropagation(); handleContextMenu(e, node) }}><MoreHorizontal className={"w-3 h-3"} /></Button></div></div>
{isExpanded(node.id) && node.children ? (<div className={"ml-6"}>{(node.children)?.map((child) => (<div key={child.id}><div className={"flex items-center justify-between py-1 px-2 hover:bg-gray-100 rounded cursor-pointer group"} onClick={(e) => { handleNodeClick(child) }} onContextMenu={(e) => { handleContextMenu(e, child) }}><div className={"flex items-center gap-2 flex-1"}>{child.hasChildren ? (<button className={"w-4 h-4 flex items-center justify-center text-gray-400 hover:text-gray-600"} onClick={(e) => { e.stopPropagation(); loadChildren(child) }}>{isExpanded(child.id) ? (<span >−</span>) : (<span >+</span>)}
null</button>) : (<span className={"w-4"} />)}
null
{child.icon ? (<span className={"text-blue-500"}><DynamicComponent is={child.icon} /></span>) : null}
<span className={"font-medium text-gray-800"}>{child.name}</span>
<span className={"text-xs text-gray-400"}>[
{child.code}
]</span></div>
<div className={"flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity"}><Button className={"h-6 w-6 p-0"} variant={"ghost"} size={"sm"} onClick={(e) => { e.stopPropagation(); handleEditClick(child) }}><Edit className={"w-3 h-3"} /></Button>
<Button className={"h-6 w-6 p-0 text-green-600"} variant={"ghost"} size={"sm"} onClick={(e) => { e.stopPropagation(); handleAddChildClick(child) }}><Plus className={"w-3 h-3"} /></Button>
<Button className={"h-6 w-6 p-0 text-red-600"} variant={"ghost"} size={"sm"} onClick={(e) => { e.stopPropagation(); handleDeleteClick(child) }}><Delete className={"w-3 h-3"} /></Button>
<Button className={"h-6 w-6 p-0"} variant={"ghost"} size={"sm"} onClick={(e) => { e.stopPropagation(); handleContextMenu(e, child) }}><MoreHorizontal className={"w-3 h-3"} /></Button></div></div>
{isExpanded(child.id) && child.children ? (<div className={"ml-6"}>{(child.children)?.map((grandChild) => (<div key={grandChild.id}><div className={"flex items-center justify-between py-1 px-2 hover:bg-gray-100 rounded cursor-pointer group"} onClick={(e) => { handleNodeClick(grandChild) }} onContextMenu={(e) => { handleContextMenu(e, grandChild) }}><div className={"flex items-center gap-2 flex-1"}><span className={"w-4"} />
{grandChild.icon ? (<span className={"text-blue-500"}><DynamicComponent is={grandChild.icon} /></span>) : null}
<span className={"font-medium text-gray-800"}>{grandChild.name}</span>
<span className={"text-xs text-gray-400"}>[
{grandChild.code}
]</span></div>
<div className={"flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity"}><Button className={"h-6 w-6 p-0"} variant={"ghost"} size={"sm"} onClick={(e) => { e.stopPropagation(); handleEditClick(grandChild) }}><Edit className={"w-3 h-3"} /></Button>
<Button className={"h-6 w-6 p-0 text-green-600"} variant={"ghost"} size={"sm"} onClick={(e) => { e.stopPropagation(); handleAddChildClick(grandChild) }}><Plus className={"w-3 h-3"} /></Button>
<Button className={"h-6 w-6 p-0 text-red-600"} variant={"ghost"} size={"sm"} onClick={(e) => { e.stopPropagation(); handleDeleteClick(grandChild) }}><Delete className={"w-3 h-3"} /></Button>
<Button className={"h-6 w-6 p-0"} variant={"ghost"} size={"sm"} onClick={(e) => { e.stopPropagation(); handleContextMenu(e, grandChild) }}><MoreHorizontal className={"w-3 h-3"} /></Button></div></div></div>))}</div>) : null}</div>))}</div>) : null}</div>))}</div>)}
null
{contextMenuVisible.value ? (<div className={"fixed z-50 bg-white rounded-lg shadow-lg py-2 min-w-40"} onClick={(e) => { e.stopPropagation();  }} style={[{ left: contextMenuPosition.value?.x + 'px', top: contextMenuPosition.value?.y + 'px' }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><button className={"w-full px-4 py-2 text-left text-sm hover:bg-gray-100 flex items-center gap-2"} onClick={handleEdit}><Edit className={"w-4 h-4"} />
 编辑 </button>
<button className={"w-full px-4 py-2 text-left text-sm hover:bg-gray-100 flex items-center gap-2"} onClick={handleAddChild}><Plus className={"w-4 h-4"} />
 添加子类目 </button>
<div className={"border-t my-1"} />
<button className={"w-full px-4 py-2 text-left text-sm hover:bg-gray-100 flex items-center gap-2 text-red-600"} onClick={handleDelete}><Delete className={"w-4 h-4"} />
 删除 </button></div>) : null}
{contextMenuVisible.value ? (<div className={"fixed inset-0 z-40"} onClick={closeContextMenu} />) : null}</div>
    ) }
  })
  return __vm.__jsx()
}

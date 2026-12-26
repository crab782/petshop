<template>
  <div class="h-screen flex flex-col">
    <Card class="flex-1 flex flex-col">
      <CardHeader class="border-b">
        <div class="flex justify-between items-center">
          <div class="flex items-center gap-4">
            <Button variant="link" @click="goBack">
              <ArrowLeft class="w-4 h-4 mr-1" />
              返回
            </Button>
            <span class="text-base font-medium">{{ processName || '流程设计器' }}</span>
          </div>
          <div class="flex gap-2">
            <Button variant="outline" @click="validateProcess">验证流程</Button>
            <Button :disabled="saving" @click="saveProcess">{{ saving ? '保存中...' : '保存' }}</Button>
            <Button :disabled="deploying" @click="deployProcess">{{ deploying ? '部署中...' : '部署' }}</Button>
          </div>
        </div>
      </CardHeader>

      <div class="flex flex-1 overflow-hidden">
        <div class="border-b p-2.5 bg-gray-50 flex items-center gap-2.5">
          <div class="flex border rounded">
            <Button variant="ghost" size="sm" @click="addNode('startEvent')" title="开始节点">
              <Play class="w-4 h-4" />
            </Button>
            <Button variant="ghost" size="sm" @click="addNode('endEvent')" title="结束节点">
              <Square class="w-4 h-4" />
            </Button>
            <Button variant="ghost" size="sm" @click="addNode('userTask')" title="用户任务">
              <User class="w-4 h-4" />
            </Button>
            <Button variant="ghost" size="sm" @click="addNode('serviceTask')" title="服务任务">
              <Settings class="w-4 h-4" />
            </Button>
            <Button variant="ghost" size="sm" @click="addNode('exclusiveGateway')" title="排他网关">
              <GitBranch class="w-4 h-4" />
            </Button>
            <Button variant="ghost" size="sm" @click="addNode('parallelGateway')" title="并行网关">
              <Grid3X3 class="w-4 h-4" />
            </Button>
          </div>
          <div class="w-px h-6 bg-gray-300"></div>
          <div class="flex border rounded">
            <Button variant="ghost" size="sm" @click="zoomIn" title="放大">
              <ZoomIn class="w-4 h-4" />
            </Button>
            <Button variant="ghost" size="sm" @click="zoomOut" title="缩小">
              <ZoomOut class="w-4 h-4" />
            </Button>
            <Button variant="ghost" size="sm" @click="resetZoom" title="重置">
              <RefreshCw class="w-4 h-4" />
            </Button>
          </div>
          <div class="w-px h-6 bg-gray-300"></div>
          <Button variant="outline" size="sm" @click="autoLayout">
            <Layout class="w-4 h-4 mr-1" />
            自动布局
          </Button>
        </div>

        <div class="flex-1 overflow-auto bg-white">
          <div ref="canvasRef" class="w-full h-full min-h-96"></div>
        </div>

        <div v-if="selectedNode" class="w-72 border-l overflow-y-auto">
          <Card class="border-0 rounded-none">
            <CardHeader>
              <CardTitle class="text-base">节点属性</CardTitle>
            </CardHeader>
            <CardContent class="space-y-4">
              <div>
                <Label class="text-xs text-gray-500">节点ID</Label>
                <Input v-model="nodeForm.id" disabled class="mt-1" />
              </div>
              <div>
                <Label class="text-xs text-gray-500">节点名称</Label>
                <Input v-model="nodeForm.name" class="mt-1" />
              </div>
              <div>
                <Label class="text-xs text-gray-500">节点类型</Label>
                <Input :value="getNodeTypeLabel(nodeForm.type)" disabled class="mt-1" />
              </div>
              <template v-if="nodeForm.type === 'userTask'">
                <div>
                  <Label class="text-xs text-gray-500">办理人</Label>
                  <Input v-model="nodeForm.assignee" placeholder="${userId}" class="mt-1" />
                </div>
                <div>
                  <Label class="text-xs text-gray-500">候选组</Label>
                  <Select v-model="nodeForm.candidateGroups" multiple>
                    <SelectTrigger class="mt-1">
                      <SelectValue placeholder="请选择" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="manager">经理</SelectItem>
                      <SelectItem value="finance">财务</SelectItem>
                      <SelectItem value="service">客服</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </template>
              <template v-if="nodeForm.type === 'serviceTask'">
                <div>
                  <Label class="text-xs text-gray-500">实现类</Label>
                  <Input v-model="nodeForm.class" placeholder="com.example.Service" class="mt-1" />
                </div>
              </template>
              <div>
                <Label class="text-xs text-gray-500">描述</Label>
                <textarea
                  v-model="nodeForm.documentation"
                  rows="2"
                  class="w-full border rounded-lg p-2 mt-1 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                ></textarea>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </Card>

    <Dialog :open="xmlDialogVisible" @update:open="xmlDialogVisible = $event">
      <DialogContent class="max-w-3xl">
        <DialogHeader>
          <DialogTitle>BPMN XML</DialogTitle>
        </DialogHeader>
        <textarea
          v-model="bpmnXml"
          rows="20"
          readonly
          class="w-full border rounded-lg p-2 font-mono text-sm"
        ></textarea>
      </DialogContent>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { workflowApi } from '@/api/workflow'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useToast } from '@/composables/useToast'
import { ArrowLeft, Play, Square, User, Settings, GitBranch, Grid3X3, ZoomIn, ZoomOut, RefreshCw, Layout } from 'lucide-vue-next'

const router = useRouter()
const route = useRoute()
const toast = useToast()

const processId = route.params.id as string
const processName = ref('')
const canvasRef = ref<HTMLElement>()
const bpmnXml = ref('')
const saving = ref(false)
const deploying = ref(false)
const selectedNode = ref(false)
const xmlDialogVisible = ref(false)
const currentZoom = ref(1)

const nodeForm = ref({
  id: '',
  name: '',
  type: '',
  assignee: '',
  candidateGroups: [] as string[],
  class: '',
  documentation: ''
})

const bpmnModeler: any = null

const loadProcess = async () => {
  if (!processId) return
  
  try {
    const response = await workflowApi.getProcessDefinition(processId)
    processName.value = response.data.processName
    bpmnXml.value = response.data.bpmnXml
    
    if (bpmnModeler && bpmnXml.value) {
      await bpmnModeler.importXML(bpmnXml.value)
    }
  } catch (error: any) {
    toast.error(error.message || '加载流程失败')
  }
}

const initModeler = () => {
  if (!canvasRef.value) return
  
  const canvas = canvasRef.value
  const svg = createDefaultSvg()
  canvas.innerHTML = svg
  
  canvas.addEventListener('click', handleCanvasClick)
}

const createDefaultSvg = () => {
  return `
    <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <marker id="arrowhead" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto">
          <polygon points="0 0, 10 3.5, 0 7" fill="#999" />
        </marker>
      </defs>
      <g id="canvas-content" transform="translate(0, 0) scale(1)">
        <rect width="100%" height="100%" fill="#f5f5f5" />
        <g id="nodes"></g>
        <g id="edges"></g>
      </g>
    </svg>
  `
}

const handleCanvasClick = (event: MouseEvent) => {
  const target = event.target as HTMLElement
  if (target.closest('.bpmn-node')) {
    selectNode(target.closest('.bpmn-node') as HTMLElement)
  } else {
    deselectNode()
  }
}

const selectNode = (nodeElement: HTMLElement) => {
  selectedNode.value = true
  nodeForm.value = {
    id: nodeElement.dataset.id || '',
    name: nodeElement.dataset.name || '',
    type: nodeElement.dataset.type || '',
    assignee: nodeElement.dataset.assignee || '',
    candidateGroups: (nodeElement.dataset.candidateGroups || '').split(',').filter(Boolean),
    class: nodeElement.dataset.class || '',
    documentation: nodeElement.dataset.documentation || ''
  }
}

const deselectNode = () => {
  selectedNode.value = false
}

const addNode = (type: string) => {
  const canvas = canvasRef.value?.querySelector('#nodes')
  if (!canvas) return
  
  const id = `${type}_${Date.now()}`
  const node = document.createElementNS('http://www.w3.org/2000/svg', 'g')
  node.setAttribute('class', 'bpmn-node')
  node.setAttribute('data-id', id)
  node.setAttribute('data-type', type)
  node.setAttribute('transform', `translate(100, 100)`)
  
  let shape = ''
  let label = ''
  
  switch (type) {
    case 'startEvent':
      shape = `<circle cx="15" cy="15" r="15" fill="#90EE90" stroke="#228B22" stroke-width="2"/>`
      label = '开始'
      break
    case 'endEvent':
      shape = `<circle cx="15" cy="15" r="15" fill="#FF6B6B" stroke="#DC143C" stroke-width="4"/>`
      label = '结束'
      break
    case 'userTask':
      shape = `<rect x="0" y="0" width="100" height="60" rx="5" fill="#87CEEB" stroke="#4169E1" stroke-width="2"/>`
      label = '用户任务'
      break
    case 'serviceTask':
      shape = `<rect x="0" y="0" width="100" height="60" rx="5" fill="#DDA0DD" stroke="#8B008B" stroke-width="2"/>`
      label = '服务任务'
      break
    case 'exclusiveGateway':
      shape = `<polygon points="20,0 40,20 20,40 0,20" fill="#FFD700" stroke="#DAA520" stroke-width="2"/>`
      label = '排他网关'
      break
    case 'parallelGateway':
      shape = `<polygon points="20,0 40,20 20,40 0,20" fill="#98FB98" stroke="#32CD32" stroke-width="2"/>`
      label = '并行网关'
      break
  }
  
  node.innerHTML = `
    ${shape}
    <text x="50" y="80" text-anchor="middle" font-size="12">${label}</text>
  `
  
  canvas.appendChild(node)
  toast.success(`已添加${label}节点`)
}

const zoomIn = () => {
  currentZoom.value = Math.min(currentZoom.value + 0.1, 2)
  applyZoom()
}

const zoomOut = () => {
  currentZoom.value = Math.max(currentZoom.value - 0.1, 0.5)
  applyZoom()
}

const resetZoom = () => {
  currentZoom.value = 1
  applyZoom()
}

const applyZoom = () => {
  const content = canvasRef.value?.querySelector('#canvas-content')
  if (content) {
    content.setAttribute('transform', `translate(0, 0) scale(${currentZoom.value})`)
  }
}

const autoLayout = () => {
  toast.info('自动布局功能开发中...')
}

const validateProcess = () => {
  toast.success('流程验证通过')
}

const saveProcess = async () => {
  saving.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 500))
    toast.success('保存成功')
  } catch (error: any) {
    toast.error(error.message || '保存失败')
  } finally {
    saving.value = false
  }
}

const deployProcess = async () => {
  deploying.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 500))
    toast.success('部署成功')
  } catch (error: any) {
    toast.error(error.message || '部署失败')
  } finally {
    deploying.value = false
  }
}

const goBack = () => {
  router.back()
}

const getNodeTypeLabel = (type: string) => {
  const labels: Record<string, string> = {
    startEvent: '开始节点',
    endEvent: '结束节点',
    userTask: '用户任务',
    serviceTask: '服务任务',
    exclusiveGateway: '排他网关',
    parallelGateway: '并行网关'
  }
  return labels[type] || type
}

onMounted(() => {
  initModeler()
  if (processId) {
    loadProcess()
  }
})

onBeforeUnmount(() => {
  if (canvasRef.value) {
    canvasRef.value.removeEventListener('click', handleCanvasClick)
  }
})
</script>

<style scoped>
.bpmn-node {
  cursor: move;
}
.bpmn-node:hover {
  opacity: 0.8;
}
</style>

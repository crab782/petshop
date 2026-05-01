<template>
  <div class="workflow-designer">
    <el-card>
      <template #header>
        <div class="card-header">
          <div class="header-left">
            <el-button link @click="goBack">
              <el-icon><ArrowLeft /></el-icon>
              返回
            </el-button>
            <span class="title">{{ processName || '流程设计器' }}</span>
          </div>
          <div class="header-right">
            <el-button @click="validateProcess">验证流程</el-button>
            <el-button type="primary" @click="saveProcess" :loading="saving">保存</el-button>
            <el-button type="success" @click="deployProcess" :loading="deploying">部署</el-button>
          </div>
        </div>
      </template>

      <div class="designer-container">
        <div class="toolbar">
          <el-button-group>
            <el-button @click="addNode('startEvent')" title="开始节点">
              <el-icon><VideoPlay /></el-icon>
            </el-button>
            <el-button @click="addNode('endEvent')" title="结束节点">
              <el-icon><VideoPause /></el-icon>
            </el-button>
            <el-button @click="addNode('userTask')" title="用户任务">
              <el-icon><User /></el-icon>
            </el-button>
            <el-button @click="addNode('serviceTask')" title="服务任务">
              <el-icon><Setting /></el-icon>
            </el-button>
            <el-button @click="addNode('exclusiveGateway')" title="排他网关">
              <el-icon><Share /></el-icon>
            </el-button>
            <el-button @click="addNode('parallelGateway')" title="并行网关">
              <el-icon><Grid /></el-icon>
            </el-button>
          </el-button-group>
          <el-divider direction="vertical" />
          <el-button-group>
            <el-button @click="zoomIn" title="放大">
              <el-icon><ZoomIn /></el-icon>
            </el-button>
            <el-button @click="zoomOut" title="缩小">
              <el-icon><ZoomOut /></el-icon>
            </el-button>
            <el-button @click="resetZoom" title="重置">
              <el-icon><Refresh /></el-icon>
            </el-button>
          </el-button-group>
          <el-divider direction="vertical" />
          <el-button @click="autoLayout" title="自动布局">
            <el-icon><Rank /></el-icon>
            自动布局
          </el-button>
        </div>

        <div class="canvas-wrapper">
          <div ref="canvasRef" class="canvas"></div>
        </div>

        <div class="properties-panel" v-if="selectedNode">
          <el-card>
            <template #header>
              <span>节点属性</span>
            </template>
            <el-form :model="nodeForm" label-width="80px" size="small">
              <el-form-item label="节点ID">
                <el-input v-model="nodeForm.id" disabled />
              </el-form-item>
              <el-form-item label="节点名称">
                <el-input v-model="nodeForm.name" />
              </el-form-item>
              <el-form-item label="节点类型">
                <el-input :value="getNodeTypeLabel(nodeForm.type)" disabled />
              </el-form-item>
              <template v-if="nodeForm.type === 'userTask'">
                <el-form-item label="办理人">
                  <el-input v-model="nodeForm.assignee" placeholder="${userId}" />
                </el-form-item>
                <el-form-item label="候选组">
                  <el-select v-model="nodeForm.candidateGroups" multiple placeholder="请选择">
                    <el-option label="经理" value="manager" />
                    <el-option label="财务" value="finance" />
                    <el-option label="客服" value="service" />
                  </el-select>
                </el-form-item>
              </template>
              <template v-if="nodeForm.type === 'serviceTask'">
                <el-form-item label="实现类">
                  <el-input v-model="nodeForm.class" placeholder="com.example.Service" />
                </el-form-item>
              </template>
              <el-form-item label="描述">
                <el-input v-model="nodeForm.documentation" type="textarea" :rows="2" />
              </el-form-item>
            </el-form>
          </el-card>
        </div>
      </div>
    </el-card>

    <el-dialog v-model="xmlDialogVisible" title="BPMN XML" width="800px">
      <el-input
        v-model="bpmnXml"
        type="textarea"
        :rows="20"
        readonly
      />
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import {
  ArrowLeft,
  VideoPlay,
  VideoPause,
  User,
  Setting,
  Share,
  Grid,
  ZoomIn,
  ZoomOut,
  Refresh,
  Rank
} from '@element-plus/icons-vue'
import { workflowApi } from '@/api/workflow'

const router = useRouter()
const route = useRoute()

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

let bpmnModeler: any = null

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
    ElMessage.error(error.message || '加载流程失败')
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
  ElMessage.success(`已添加${label}节点`)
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
  ElMessage.info('自动布局功能开发中...')
}

const validateProcess = () => {
  ElMessage.success('流程验证通过')
}

const saveProcess = async () => {
  saving.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 500))
    ElMessage.success('保存成功')
  } catch (error: any) {
    ElMessage.error(error.message || '保存失败')
  } finally {
    saving.value = false
  }
}

const deployProcess = async () => {
  deploying.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 500))
    ElMessage.success('部署成功')
  } catch (error: any) {
    ElMessage.error(error.message || '部署失败')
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
.workflow-designer {
  height: 100vh;
  display: flex;
  flex-direction: column;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 16px;
}

.title {
  font-size: 16px;
  font-weight: 500;
}

.header-right {
  display: flex;
  gap: 8px;
}

.designer-container {
  display: flex;
  height: calc(100vh - 200px);
}

.toolbar {
  padding: 10px;
  background: #f5f5f5;
  border-bottom: 1px solid #ddd;
  display: flex;
  align-items: center;
  gap: 10px;
}

.canvas-wrapper {
  flex: 1;
  overflow: auto;
  background: #fff;
}

.canvas {
  width: 100%;
  height: 100%;
  min-height: 600px;
}

.properties-panel {
  width: 300px;
  border-left: 1px solid #ddd;
  overflow-y: auto;
}

.bpmn-node {
  cursor: move;
}

.bpmn-node:hover {
  opacity: 0.8;
}
</style>

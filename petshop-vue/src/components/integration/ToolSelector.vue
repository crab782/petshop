<template>
  <div class="tool-selector">
    <el-card class="selector-card">
      <template #header>
        <div class="selector-header">
          <span class="title">工具集成中心</span>
          <el-button @click="refreshTools" :loading="loading">
            <el-icon><Refresh /></el-icon>
            刷新
          </el-button>
        </div>
      </template>

      <div class="tools-grid">
        <el-card
          v-for="tool in availableTools"
          :key="tool.key"
          class="tool-card"
          :class="{ 'tool-disabled': !tool.available }"
          @click="selectTool(tool)"
          shadow="hover"
        >
          <div class="tool-icon">
            <el-icon :size="48">
              <component :is="tool.icon" />
            </el-icon>
          </div>
          <div class="tool-info">
            <h3>{{ tool.name }}</h3>
            <p>{{ tool.description }}</p>
            <el-tag :type="tool.available ? 'success' : 'info'">
              {{ tool.available ? '可用' : '不可用' }}
            </el-tag>
          </div>
        </el-card>
      </div>

      <el-divider>已选工具</el-divider>

      <div v-if="selectedTools.length > 0" class="selected-tools">
        <el-tag
          v-for="tool in selectedTools"
          :key="tool.key"
          closable
          @close="removeTool(tool)"
          size="large"
          class="selected-tag"
        >
          <el-icon><component :is="tool.icon" /></el-icon>
          {{ tool.name }}
        </el-tag>
      </div>
      <el-empty v-else description="暂未选择任何工具" />
    </el-card>

    <el-dialog
      v-model="showToolDialog"
      :title="currentTool?.name"
      width="90%"
      top="5vh"
    >
      <component
        v-if="currentTool"
        :is="currentTool.component"
        :key="currentTool.key"
      />
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, markRaw } from 'vue'
import { ElMessage } from 'element-plus'
import { 
  Refresh, 
  Edit, 
  Document, 
  VideoCamera 
} from '@element-plus/icons-vue'
import axios from 'axios'
import OnlineEditor from './OnlineEditor.vue'
import DocCollaboration from './DocCollaboration.vue'
import VideoEditor from './VideoEditor.vue'

const loading = ref(false)
const availableTools = ref<any[]>([
  {
    key: 'editor:online',
    name: '在线编辑器',
    description: '文档和图片在线编辑工具',
    icon: Edit,
    available: true,
    component: markRaw(OnlineEditor)
  },
  {
    key: 'collaboration:doc',
    name: '文档协作',
    description: '多人实时协作编辑工具',
    icon: Document,
    available: true,
    component: markRaw(DocCollaboration)
  },
  {
    key: 'video:editor',
    name: '视频剪辑',
    description: '在线视频剪辑和编辑工具',
    icon: VideoCamera,
    available: true,
    component: markRaw(VideoEditor)
  }
])
const selectedTools = ref<any[]>([])
const showToolDialog = ref(false)
const currentTool = ref<any>(null)

const refreshTools = async () => {
  loading.value = true
  try {
    const response = await axios.get('/api/integration/tool/available')
    
    if (response.data.success) {
      const availableKeys = response.data.data
      
      availableTools.value.forEach(tool => {
        tool.available = availableKeys.includes(tool.key)
      })
      
      ElMessage.success('工具状态已更新')
    }
  } catch (error: any) {
    ElMessage.error('刷新工具状态失败: ' + error.message)
  } finally {
    loading.value = false
  }
}

const selectTool = (tool: any) => {
  if (!tool.available) {
    ElMessage.warning('该工具当前不可用')
    return
  }
  
  const exists = selectedTools.value.find(t => t.key === tool.key)
  if (exists) {
    currentTool.value = tool
    showToolDialog.value = true
    return
  }
  
  selectedTools.value.push(tool)
  currentTool.value = tool
  showToolDialog.value = true
  ElMessage.success('已选择工具: ' + tool.name)
}

const removeTool = (tool: any) => {
  const index = selectedTools.value.findIndex(t => t.key === tool.key)
  if (index > -1) {
    selectedTools.value.splice(index, 1)
    ElMessage.info('已移除工具: ' + tool.name)
  }
}

onMounted(() => {
  refreshTools()
})
</script>

<style scoped>
.tool-selector {
  padding: 20px;
}

.selector-card {
  min-height: 600px;
}

.selector-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.title {
  font-size: 18px;
  font-weight: bold;
}

.tools-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 20px;
  margin-bottom: 20px;
}

.tool-card {
  cursor: pointer;
  transition: all 0.3s;
}

.tool-card:hover {
  transform: translateY(-5px);
}

.tool-card.tool-disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.tool-card.tool-disabled:hover {
  transform: none;
}

.tool-icon {
  text-align: center;
  padding: 20px;
  color: #409eff;
}

.tool-info {
  text-align: center;
  padding: 10px;
}

.tool-info h3 {
  margin: 0 0 10px 0;
  font-size: 16px;
}

.tool-info p {
  margin: 0 0 10px 0;
  font-size: 14px;
  color: #909399;
}

.selected-tools {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.selected-tag {
  display: flex;
  align-items: center;
  gap: 5px;
  padding: 10px 15px;
  font-size: 14px;
}
</style>

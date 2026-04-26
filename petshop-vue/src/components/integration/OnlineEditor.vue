<template>
  <div class="online-editor">
    <el-card class="editor-card">
      <template #header>
        <div class="editor-header">
          <span class="title">在线编辑器</span>
          <div class="header-actions">
            <el-button-group>
              <el-button 
                :type="editorMode === 'document' ? 'primary' : 'default'"
                @click="switchMode('document')"
              >
                文档编辑
              </el-button>
              <el-button 
                :type="editorMode === 'image' ? 'primary' : 'default'"
                @click="switchMode('image')"
              >
                图片编辑
              </el-button>
            </el-button-group>
            <el-button @click="saveDocument" type="success" :loading="saving">
              保存
            </el-button>
            <el-button @click="exportDocument" type="primary">
              导出
            </el-button>
          </div>
        </div>
      </template>

      <div v-if="editorMode === 'document'" class="document-editor">
        <el-input
          v-model="documentTitle"
          placeholder="请输入文档标题"
          class="title-input"
        />
        <el-select v-model="documentType" placeholder="选择文档类型" class="type-select">
          <el-option label="文本文档" value="txt" />
          <el-option label="Word文档" value="docx" />
          <el-option label="PDF文档" value="pdf" />
        </el-select>
        <el-input
          v-model="documentContent"
          type="textarea"
          :rows="20"
          placeholder="请输入文档内容"
          class="content-input"
        />
      </div>

      <div v-else class="image-editor">
        <el-upload
          class="image-uploader"
          :show-file-list="false"
          :before-upload="beforeImageUpload"
          :http-request="handleImageUpload"
        >
          <img v-if="imageUrl" :src="imageUrl" class="preview-image" />
          <el-icon v-else class="upload-icon"><Plus /></el-icon>
        </el-upload>
        
        <div class="image-controls">
          <el-form label-width="80px">
            <el-form-item label="宽度">
              <el-input-number v-model="imageWidth" :min="100" :max="4000" />
            </el-form-item>
            <el-form-item label="高度">
              <el-input-number v-model="imageHeight" :min="100" :max="4000" />
            </el-form-item>
            <el-form-item label="滤镜">
              <el-select v-model="imageFilter" placeholder="选择滤镜">
                <el-option label="无" value="none" />
                <el-option label="黑白" value="grayscale" />
                <el-option label="复古" value="sepia" />
                <el-option label="模糊" value="blur" />
                <el-option label="亮度" value="brightness" />
              </el-select>
            </el-form-item>
            <el-form-item label="透明度">
              <el-slider v-model="imageOpacity" :min="0" :max="100" />
            </el-form-item>
          </el-form>
          <el-button @click="applyImageEdits" type="primary">应用修改</el-button>
        </div>
      </div>

      <div class="history-section">
        <el-divider>编辑历史</el-divider>
        <el-timeline>
          <el-timeline-item
            v-for="history in editHistory"
            :key="history.version"
            :timestamp="history.modifiedAt"
            placement="top"
          >
            <el-card>
              <p>版本: {{ history.version }}</p>
              <p>操作: {{ history.operation }}</p>
              <el-button 
                size="small" 
                @click="restoreVersion(history.version)"
                :loading="restoring"
              >
                恢复此版本
              </el-button>
            </el-card>
          </el-timeline-item>
        </el-timeline>
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import axios from 'axios'

const editorMode = ref('document')
const documentTitle = ref('')
const documentType = ref('txt')
const documentContent = ref('')
const imageUrl = ref('')
const imageWidth = ref(800)
const imageHeight = ref(600)
const imageFilter = ref('none')
const imageOpacity = ref(100)
const saving = ref(false)
const restoring = ref(false)
const editHistory = ref<any[]>([])
const sessionId = ref('')

const switchMode = (mode: string) => {
  editorMode.value = mode
}

const createDocument = async () => {
  try {
    const response = await axios.post('/api/integration/tool/execute', {
      toolType: 'editor',
      operation: 'create_document',
      params: {
        documentType: documentType.value,
        title: documentTitle.value,
        content: documentContent.value
      }
    })
    
    if (response.data.success) {
      sessionId.value = response.data.data.sessionId
      ElMessage.success('文档创建成功')
      loadHistory()
    }
  } catch (error: any) {
    ElMessage.error('创建文档失败: ' + error.message)
  }
}

const saveDocument = async () => {
  if (!sessionId.value) {
    await createDocument()
    return
  }
  
  saving.value = true
  try {
    const response = await axios.post('/api/integration/tool/execute', {
      toolType: 'editor',
      operation: 'edit_document',
      params: {
        sessionId: sessionId.value,
        content: documentContent.value
      }
    })
    
    if (response.data.success) {
      ElMessage.success('保存成功')
      loadHistory()
    }
  } catch (error: any) {
    ElMessage.error('保存失败: ' + error.message)
  } finally {
    saving.value = false
  }
}

const exportDocument = async () => {
  if (!sessionId.value) {
    ElMessage.warning('请先保存文档')
    return
  }
  
  try {
    const response = await axios.post('/api/integration/tool/execute', {
      toolType: 'editor',
      operation: 'export',
      params: {
        sessionId: sessionId.value,
        format: documentType.value
      }
    })
    
    if (response.data.success) {
      ElMessage.success('导出成功: ' + response.data.data.exportPath)
    }
  } catch (error: any) {
    ElMessage.error('导出失败: ' + error.message)
  }
}

const beforeImageUpload = (file: File) => {
  const isImage = file.type.startsWith('image/')
  const isLt10M = file.size / 1024 / 1024 < 10
  
  if (!isImage) {
    ElMessage.error('只能上传图片文件!')
    return false
  }
  if (!isLt10M) {
    ElMessage.error('图片大小不能超过 10MB!')
    return false
  }
  return true
}

const handleImageUpload = async (options: any) => {
  const formData = new FormData()
  formData.append('file', options.file)
  
  try {
    const uploadResponse = await axios.post('/api/upload', formData)
    imageUrl.value = uploadResponse.data.url
    
    const response = await axios.post('/api/integration/tool/execute', {
      toolType: 'editor',
      operation: 'create_image',
      params: {
        imageUrl: imageUrl.value,
        width: imageWidth.value,
        height: imageHeight.value
      }
    })
    
    if (response.data.success) {
      sessionId.value = response.data.data.sessionId
      ElMessage.success('图片上传成功')
    }
  } catch (error: any) {
    ElMessage.error('上传失败: ' + error.message)
  }
}

const applyImageEdits = async () => {
  if (!sessionId.value) {
    ElMessage.warning('请先上传图片')
    return
  }
  
  try {
    const response = await axios.post('/api/integration/tool/execute', {
      toolType: 'editor',
      operation: 'edit_image',
      params: {
        sessionId: sessionId.value,
        edits: {
          width: imageWidth.value,
          height: imageHeight.value,
          filters: {
            type: imageFilter.value,
            opacity: imageOpacity.value
          }
        }
      }
    })
    
    if (response.data.success) {
      ElMessage.success('修改已应用')
    }
  } catch (error: any) {
    ElMessage.error('应用修改失败: ' + error.message)
  }
}

const loadHistory = async () => {
  if (!sessionId.value) return
  
  try {
    const response = await axios.post('/api/integration/tool/execute', {
      toolType: 'editor',
      operation: 'get_history',
      params: {
        sessionId: sessionId.value
      }
    })
    
    if (response.data.success) {
      editHistory.value = response.data.data.history
    }
  } catch (error: any) {
    console.error('加载历史失败:', error)
  }
}

const restoreVersion = async (version: number) => {
  restoring.value = true
  try {
    const response = await axios.post('/api/integration/tool/execute', {
      toolType: 'editor',
      operation: 'restore_version',
      params: {
        sessionId: sessionId.value,
        version: version
      }
    })
    
    if (response.data.success) {
      documentContent.value = response.data.data.content
      ElMessage.success('版本恢复成功')
      loadHistory()
    }
  } catch (error: any) {
    ElMessage.error('恢复版本失败: ' + error.message)
  } finally {
    restoring.value = false
  }
}

onMounted(() => {
  if (sessionId.value) {
    loadHistory()
  }
})
</script>

<style scoped>
.online-editor {
  padding: 20px;
}

.editor-card {
  min-height: 600px;
}

.editor-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.title {
  font-size: 18px;
  font-weight: bold;
}

.header-actions {
  display: flex;
  gap: 10px;
}

.document-editor {
  margin-top: 20px;
}

.title-input {
  margin-bottom: 10px;
}

.type-select {
  margin-bottom: 10px;
  width: 200px;
}

.content-input {
  margin-top: 10px;
}

.image-editor {
  margin-top: 20px;
}

.image-uploader {
  border: 1px dashed #d9d9d9;
  border-radius: 6px;
  cursor: pointer;
  position: relative;
  overflow: hidden;
  width: 100%;
  height: 400px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.image-uploader:hover {
  border-color: #409eff;
}

.upload-icon {
  font-size: 28px;
  color: #8c939d;
  width: 100%;
  height: 100%;
  text-align: center;
  line-height: 400px;
}

.preview-image {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.image-controls {
  margin-top: 20px;
}

.history-section {
  margin-top: 30px;
}
</style>

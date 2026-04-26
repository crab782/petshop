<template>
  <div class="video-editor">
    <el-card class="editor-card">
      <template #header>
        <div class="editor-header">
          <span class="title">视频剪辑</span>
          <div class="header-actions">
            <el-button @click="createProject" type="primary" v-if="!projectId">
              新建项目
            </el-button>
            <el-button @click="exportVideo" type="success" v-if="projectId" :loading="exporting">
              导出视频
            </el-button>
          </div>
        </div>
      </template>

      <div v-if="projectId" class="editor-content">
        <el-row :gutter="20">
          <el-col :span="6">
            <div class="media-library">
              <el-card>
                <template #header>
                  <div class="library-header">
                    <span>媒体库</span>
                    <el-button size="small" @click="showUploadDialog = true">
                      上传
                    </el-button>
                  </div>
                </template>
                <div class="media-list">
                  <div
                    v-for="clip in videoClips"
                    :key="clip.clipId"
                    class="media-item"
                    draggable="true"
                    @dragstart="dragStart($event, clip)"
                  >
                    <el-icon class="video-icon"><VideoCamera /></el-icon>
                    <div class="media-info">
                      <div class="media-name">{{ clip.fileName }}</div>
                      <div class="media-duration">{{ clip.duration }}s</div>
                    </div>
                  </div>
                </div>
              </el-card>
            </div>
          </el-col>
          
          <el-col :span="18">
            <div class="main-editor">
              <div class="preview-area">
                <div class="video-preview">
                  <el-icon class="preview-icon"><VideoPlay /></el-icon>
                  <p>视频预览区域</p>
                </div>
                <div class="preview-controls">
                  <el-button-group>
                    <el-button @click="playVideo">
                      <el-icon><VideoPlay /></el-icon>
                    </el-button>
                    <el-button @click="pauseVideo">
                      <el-icon><VideoPause /></el-icon>
                    </el-button>
                    <el-button @click="stopVideo">
                      <el-icon><Close /></el-icon>
                    </el-button>
                  </el-button-group>
                  <el-slider v-model="playbackProgress" :max="100" class="progress-slider" />
                </div>
              </div>
              
              <div class="timeline-area">
                <div class="timeline-header">
                  <span>时间轴</span>
                  <el-button-group>
                    <el-button size="small" @click="addTextOverlay">添加文字</el-button>
                    <el-button size="small" @click="addAudioTrack">添加音频</el-button>
                  </el-button-group>
                </div>
                <div 
                  class="timeline-tracks"
                  @drop="dropClip"
                  @dragover.prevent
                >
                  <div class="track video-track">
                    <div class="track-label">视频轨道</div>
                    <div class="track-content">
                      <div
                        v-for="(clip, index) in timelineClips"
                        :key="clip.clipId"
                        class="clip-item"
                        :style="{ left: clip.offset + 'px', width: clip.width + 'px' }"
                        @click="selectClip(clip)"
                      >
                        {{ clip.fileName }}
                      </div>
                    </div>
                  </div>
                  <div class="track audio-track">
                    <div class="track-label">音频轨道</div>
                    <div class="track-content">
                      <div
                        v-for="audio in audioTracks"
                        :key="audio.audioId"
                        class="audio-item"
                      >
                        音频 {{ audio.audioId }}
                      </div>
                    </div>
                  </div>
                  <div class="track text-track">
                    <div class="track-label">文字轨道</div>
                    <div class="track-content">
                      <div
                        v-for="text in textOverlays"
                        :key="text.textId"
                        class="text-item"
                      >
                        {{ text.text }}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </el-col>
        </el-row>
        
        <el-row :gutter="20" style="margin-top: 20px">
          <el-col :span="12">
            <el-card>
              <template #header>
                <span>特效与滤镜</span>
              </template>
              <el-form label-width="80px">
                <el-form-item label="滤镜">
                  <el-select v-model="selectedFilter" placeholder="选择滤镜">
                    <el-option label="无" value="none" />
                    <el-option label="黑白" value="grayscale" />
                    <el-option label="复古" value="vintage" />
                    <el-option label="冷色调" value="cool" />
                    <el-option label="暖色调" value="warm" />
                  </el-select>
                  <el-button @click="applyFilter" type="primary" style="margin-left: 10px">
                    应用
                  </el-button>
                </el-form-item>
                <el-form-item label="特效">
                  <el-select v-model="selectedEffect" placeholder="选择特效">
                    <el-option label="淡入淡出" value="fade" />
                    <el-option label="缩放" value="zoom" />
                    <el-option label="旋转" value="rotate" />
                    <el-option label="模糊" value="blur" />
                  </el-select>
                  <el-button @click="applyEffect" type="primary" style="margin-left: 10px">
                    应用
                  </el-button>
                </el-form-item>
              </el-form>
            </el-card>
          </el-col>
          
          <el-col :span="12">
            <el-card>
              <template #header>
                <span>剪辑工具</span>
              </template>
              <el-form label-width="80px">
                <el-form-item label="开始时间">
                  <el-input-number v-model="trimStart" :min="0" :max="3600" />
                </el-form-item>
                <el-form-item label="结束时间">
                  <el-input-number v-model="trimEnd" :min="0" :max="3600" />
                </el-form-item>
                <el-form-item>
                  <el-button @click="trimSelectedClip" type="primary">
                    裁剪选中片段
                  </el-button>
                </el-form-item>
              </el-form>
            </el-card>
          </el-col>
        </el-row>
      </div>
      
      <div v-else class="no-project">
        <el-empty description="暂无视频项目">
          <el-button type="primary" @click="createProject">创建新项目</el-button>
        </el-empty>
      </div>
    </el-card>

    <el-dialog v-model="showUploadDialog" title="上传视频" width="500px">
      <el-upload
        drag
        action="#"
        :auto-upload="false"
        :on-change="handleFileChange"
        :file-list="uploadFileList"
      >
        <el-icon class="el-icon--upload"><Upload /></el-icon>
        <div class="el-upload__text">
          拖拽视频文件到此处，或<em>点击上传</em>
        </div>
        <template #tip>
          <div class="el-upload__tip">
            支持 mp4/avi/mov/mkv 格式，最大 500MB
          </div>
        </template>
      </el-upload>
      <template #footer>
        <el-button @click="showUploadDialog = false">取消</el-button>
        <el-button type="primary" @click="uploadVideo" :loading="uploading">
          上传
        </el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="showTextDialog" title="添加文字" width="500px">
      <el-form label-width="80px">
        <el-form-item label="文字内容">
          <el-input v-model="textContent" type="textarea" :rows="3" />
        </el-form-item>
        <el-form-item label="开始时间">
          <el-input-number v-model="textStartTime" :min="0" />
        </el-form-item>
        <el-form-item label="结束时间">
          <el-input-number v-model="textEndTime" :min="0" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showTextDialog = false">取消</el-button>
        <el-button type="primary" @click="confirmAddText">确定</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="showExportDialog" title="导出视频" width="500px">
      <el-form label-width="80px">
        <el-form-item label="格式">
          <el-select v-model="exportFormat">
            <el-option label="MP4" value="mp4" />
            <el-option label="AVI" value="avi" />
            <el-option label="MOV" value="mov" />
          </el-select>
        </el-form-item>
        <el-form-item label="质量">
          <el-select v-model="exportQuality">
            <el-option label="高清 1080p" value="high" />
            <el-option label="标清 720p" value="medium" />
            <el-option label="流畅 480p" value="low" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showExportDialog = false">取消</el-button>
        <el-button type="primary" @click="confirmExport" :loading="exporting">
          开始导出
        </el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="showTaskDialog" title="导出进度" width="500px">
      <el-progress :percentage="exportProgress" :status="exportStatus" />
      <p style="margin-top: 20px; text-align: center">
        {{ exportStatus === 'success' ? '导出完成!' : '正在导出...' }}
      </p>
      <template #footer>
        <el-button 
          v-if="exportStatus === 'success'" 
          type="primary" 
          @click="downloadExportedVideo"
        >
          下载视频
        </el-button>
        <el-button @click="showTaskDialog = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { VideoCamera, VideoPlay, VideoPause, Close, Upload } from '@element-plus/icons-vue'
import axios from 'axios'

const projectId = ref('')
const videoClips = ref<any[]>([])
const timelineClips = ref<any[]>([])
const audioTracks = ref<any[]>([])
const textOverlays = ref<any[]>([])
const selectedClip = ref<any>(null)
const playbackProgress = ref(0)
const selectedFilter = ref('none')
const selectedEffect = ref('')
const trimStart = ref(0)
const trimEnd = ref(0)
const showUploadDialog = ref(false)
const showTextDialog = ref(false)
const showExportDialog = ref(false)
const showTaskDialog = ref(false)
const uploadFileList = ref<any[]>([])
const uploading = ref(false)
const exporting = ref(false)
const exportProgress = ref(0)
const exportStatus = ref('')
const exportFormat = ref('mp4')
const exportQuality = ref('high')
const exportTaskId = ref('')
const textContent = ref('')
const textStartTime = ref(0)
const textEndTime = ref(10)

const createProject = async () => {
  try {
    const response = await axios.post('/api/integration/tool/execute', {
      toolType: 'video',
      operation: 'create_project',
      params: {
        projectName: '新建视频项目'
      }
    })
    
    if (response.data.success) {
      projectId.value = response.data.data.projectId
      ElMessage.success('项目创建成功')
    }
  } catch (error: any) {
    ElMessage.error('创建项目失败: ' + error.message)
  }
}

const handleFileChange = (file: any) => {
  uploadFileList.value = [file]
}

const uploadVideo = async () => {
  if (uploadFileList.value.length === 0) {
    ElMessage.warning('请选择视频文件')
    return
  }
  
  uploading.value = true
  try {
    const formData = new FormData()
    formData.append('file', uploadFileList.value[0].raw)
    
    const uploadResponse = await axios.post('/api/upload', formData)
    
    const response = await axios.post('/api/integration/tool/execute', {
      toolType: 'video',
      operation: 'upload',
      params: {
        fileName: uploadFileList.value[0].name,
        fileUrl: uploadResponse.data.url,
        fileSize: uploadFileList.value[0].size,
        duration: 60
      }
    })
    
    if (response.data.success) {
      videoClips.value.push({
        clipId: response.data.data.videoId,
        fileName: response.data.data.fileName,
        duration: response.data.data.duration
      })
      showUploadDialog.value = false
      uploadFileList.value = []
      ElMessage.success('视频上传成功')
    }
  } catch (error: any) {
    ElMessage.error('上传失败: ' + error.message)
  } finally {
    uploading.value = false
  }
}

const dragStart = (event: DragEvent, clip: any) => {
  event.dataTransfer?.setData('clipId', clip.clipId)
}

const dropClip = async (event: DragEvent) => {
  const clipId = event.dataTransfer?.getData('clipId')
  if (!clipId) return
  
  const clip = videoClips.value.find(c => c.clipId === clipId)
  if (clip) {
    timelineClips.value.push({
      ...clip,
      offset: timelineClips.value.length * 150,
      width: clip.duration * 2
    })
    
    try {
      await axios.post('/api/integration/tool/execute', {
        toolType: 'video',
        operation: 'merge',
        params: {
          projectId: projectId.value,
          clipIds: timelineClips.value.map(c => c.clipId)
        }
      })
    } catch (error: any) {
      console.error('合并失败:', error)
    }
  }
}

const selectClip = (clip: any) => {
  selectedClip.value = clip
  trimStart.value = clip.startTime || 0
  trimEnd.value = clip.endTime || clip.duration
}

const trimSelectedClip = async () => {
  if (!selectedClip.value) {
    ElMessage.warning('请先选择要裁剪的片段')
    return
  }
  
  try {
    const response = await axios.post('/api/integration/tool/execute', {
      toolType: 'video',
      operation: 'trim',
      params: {
        projectId: projectId.value,
        clipId: selectedClip.value.clipId,
        startTime: trimStart.value,
        endTime: trimEnd.value
      }
    })
    
    if (response.data.success) {
      ElMessage.success('裁剪成功')
    }
  } catch (error: any) {
    ElMessage.error('裁剪失败: ' + error.message)
  }
}

const applyFilter = async () => {
  try {
    const response = await axios.post('/api/integration/tool/execute', {
      toolType: 'video',
      operation: 'add_filter',
      params: {
        projectId: projectId.value,
        filterType: selectedFilter.value,
        intensity: 100
      }
    })
    
    if (response.data.success) {
      ElMessage.success('滤镜应用成功')
    }
  } catch (error: any) {
    ElMessage.error('应用滤镜失败: ' + error.message)
  }
}

const applyEffect = async () => {
  try {
    const response = await axios.post('/api/integration/tool/execute', {
      toolType: 'video',
      operation: 'add_effect',
      params: {
        projectId: projectId.value,
        effectType: selectedEffect.value,
        params: {},
        startTime: 0,
        endTime: 10
      }
    })
    
    if (response.data.success) {
      ElMessage.success('特效应用成功')
    }
  } catch (error: any) {
    ElMessage.error('应用特效失败: ' + error.message)
  }
}

const addTextOverlay = () => {
  showTextDialog.value = true
}

const confirmAddText = async () => {
  try {
    const response = await axios.post('/api/integration/tool/execute', {
      toolType: 'video',
      operation: 'add_text',
      params: {
        projectId: projectId.value,
        text: textContent.value,
        startTime: textStartTime.value,
        endTime: textEndTime.value,
        style: {}
      }
    })
    
    if (response.data.success) {
      textOverlays.value.push({
        textId: response.data.data.textId,
        text: textContent.value
      })
      showTextDialog.value = false
      ElMessage.success('文字添加成功')
    }
  } catch (error: any) {
    ElMessage.error('添加文字失败: ' + error.message)
  }
}

const addAudioTrack = async () => {
  ElMessage.info('音频上传功能开发中')
}

const exportVideo = () => {
  showExportDialog.value = true
}

const confirmExport = async () => {
  exporting.value = true
  showExportDialog.value = false
  showTaskDialog.value = true
  exportProgress.value = 0
  exportStatus.value = ''
  
  try {
    const response = await axios.post('/api/integration/tool/execute', {
      toolType: 'video',
      operation: 'export',
      params: {
        projectId: projectId.value,
        format: exportFormat.value,
        quality: exportQuality.value
      }
    })
    
    if (response.data.success) {
      exportTaskId.value = response.data.data.taskId
      checkExportStatus()
    }
  } catch (error: any) {
    ElMessage.error('导出失败: ' + error.message)
    exporting.value = false
  }
}

const checkExportStatus = async () => {
  const checkInterval = setInterval(async () => {
    try {
      const response = await axios.post('/api/integration/tool/execute', {
        toolType: 'video',
        operation: 'get_task_status',
        params: {
          taskId: exportTaskId.value
        }
      })
      
      if (response.data.success) {
        const task = response.data.data
        exportProgress.value = task.progress
        
        if (task.status === 'completed') {
          exportStatus.value = 'success'
          clearInterval(checkInterval)
          exporting.value = false
        } else if (task.status === 'failed') {
          exportStatus.value = 'exception'
          clearInterval(checkInterval)
          exporting.value = false
        }
      }
    } catch (error) {
      clearInterval(checkInterval)
      exporting.value = false
    }
  }, 2000)
}

const downloadExportedVideo = () => {
  ElMessage.success('开始下载视频')
}

const playVideo = () => {
  ElMessage.info('播放功能开发中')
}

const pauseVideo = () => {
  ElMessage.info('暂停功能开发中')
}

const stopVideo = () => {
  playbackProgress.value = 0
}

onMounted(() => {
})
</script>

<style scoped>
.video-editor {
  padding: 20px;
}

.editor-card {
  min-height: 800px;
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

.editor-content {
  margin-top: 20px;
}

.media-library {
  height: 100%;
}

.library-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.media-list {
  max-height: 500px;
  overflow-y: auto;
}

.media-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px;
  border: 1px solid #e4e7ed;
  border-radius: 4px;
  margin-bottom: 10px;
  cursor: move;
}

.media-item:hover {
  background-color: #f5f7fa;
}

.video-icon {
  font-size: 24px;
  color: #409eff;
}

.media-info {
  flex: 1;
}

.media-name {
  font-size: 14px;
  font-weight: 500;
}

.media-duration {
  font-size: 12px;
  color: #909399;
}

.main-editor {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.preview-area {
  background: #000;
  border-radius: 4px;
  padding: 20px;
}

.video-preview {
  height: 300px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  color: #fff;
}

.preview-icon {
  font-size: 48px;
  margin-bottom: 10px;
}

.preview-controls {
  margin-top: 15px;
  display: flex;
  align-items: center;
  gap: 15px;
}

.progress-slider {
  flex: 1;
}

.timeline-area {
  background: #f5f7fa;
  border-radius: 4px;
  padding: 15px;
}

.timeline-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
}

.timeline-tracks {
  background: #fff;
  border-radius: 4px;
  padding: 10px;
}

.track {
  display: flex;
  margin-bottom: 10px;
  min-height: 60px;
}

.track-label {
  width: 80px;
  background: #e4e7ed;
  padding: 10px;
  font-size: 12px;
  font-weight: 500;
  display: flex;
  align-items: center;
}

.track-content {
  flex: 1;
  background: #fafafa;
  position: relative;
  min-height: 60px;
}

.clip-item {
  position: absolute;
  background: #409eff;
  color: #fff;
  padding: 5px 10px;
  border-radius: 4px;
  font-size: 12px;
  cursor: pointer;
  top: 10px;
  height: 40px;
  display: flex;
  align-items: center;
}

.audio-item,
.text-item {
  position: absolute;
  background: #67c23a;
  color: #fff;
  padding: 5px 10px;
  border-radius: 4px;
  font-size: 12px;
  top: 10px;
  left: 0;
}

.no-project {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 600px;
}
</style>

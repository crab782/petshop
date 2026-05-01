<template>
  <div class="p-5">
    <Card class="min-h-[800px]">
      <CardHeader class="flex flex-row items-center justify-between">
        <CardTitle>视频剪辑</CardTitle>
        <div class="flex gap-2">
          <Button v-if="!projectId" @click="createProject">新建项目</Button>
          <Button v-if="projectId" variant="success" :disabled="exporting" @click="exportVideo">
            {{ exporting ? '导出中...' : '导出视频' }}
          </Button>
        </div>
      </CardHeader>

      <CardContent v-if="projectId">
        <div class="grid grid-cols-12 gap-5">
          <div class="col-span-3">
            <Card>
              <CardHeader class="flex flex-row items-center justify-between py-3">
                <span class="font-medium">媒体库</span>
                <Button size="sm" @click="showUploadDialog = true">上传</Button>
              </CardHeader>
              <CardContent class="max-h-[500px] overflow-y-auto">
                <div
                  v-for="clip in videoClips"
                  :key="clip.clipId"
                  class="flex items-center gap-2 p-2 border rounded mb-2 cursor-move hover:bg-muted transition-colors"
                  draggable="true"
                  @dragstart="dragStart($event, clip)"
                >
                  <Video class="h-6 w-6 text-primary" />
                  <div class="flex-1">
                    <div class="text-sm font-medium">{{ clip.fileName }}</div>
                    <div class="text-xs text-muted-foreground">{{ clip.duration }}s</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
          
          <div class="col-span-9">
            <div class="flex flex-col gap-5">
              <div class="bg-black rounded p-5">
                <div class="h-[300px] flex flex-col justify-center items-center text-white">
                  <Play class="h-12 w-12 mb-2" />
                  <p>视频预览区域</p>
                </div>
                <div class="mt-4 flex items-center gap-4">
                  <div class="flex gap-1">
                    <Button size="sm" variant="outline" class="text-white border-white/30 hover:bg-white/10" @click="playVideo">
                      <Play class="h-4 w-4" />
                    </Button>
                    <Button size="sm" variant="outline" class="text-white border-white/30 hover:bg-white/10" @click="pauseVideo">
                      <Pause class="h-4 w-4" />
                    </Button>
                    <Button size="sm" variant="outline" class="text-white border-white/30 hover:bg-white/10" @click="stopVideo">
                      <X class="h-4 w-4" />
                    </Button>
                  </div>
                  <input
                    type="range"
                    v-model="playbackProgress"
                    min="0"
                    max="100"
                    class="flex-1 h-2 bg-white/20 rounded-lg appearance-none cursor-pointer"
                  />
                </div>
              </div>
              
              <div class="bg-muted rounded p-4">
                <div class="flex justify-between items-center mb-4">
                  <span class="font-medium">时间轴</span>
                  <div class="flex gap-2">
                    <Button size="sm" variant="outline" @click="addTextOverlay">添加文字</Button>
                    <Button size="sm" variant="outline" @click="addAudioTrack">添加音频</Button>
                  </div>
                </div>
                <div 
                  class="bg-white rounded p-2"
                  @drop="dropClip"
                  @dragover.prevent
                >
                  <div class="flex mb-2 min-h-[60px]">
                    <div class="w-20 bg-muted p-2 text-xs font-medium flex items-center">视频轨道</div>
                    <div class="flex-1 bg-muted/50 relative min-h-[60px]">
                      <div
                        v-for="(clip, index) in timelineClips"
                        :key="clip.clipId"
                        class="absolute bg-primary text-white px-2 py-1 rounded text-xs cursor-pointer top-2 h-10 flex items-center"
                        :style="{ left: clip.offset + 'px', width: clip.width + 'px' }"
                        @click="selectClip(clip)"
                      >
                        {{ clip.fileName }}
                      </div>
                    </div>
                  </div>
                  <div class="flex mb-2 min-h-[60px]">
                    <div class="w-20 bg-muted p-2 text-xs font-medium flex items-center">音频轨道</div>
                    <div class="flex-1 bg-muted/50 relative min-h-[60px]">
                      <div
                        v-for="audio in audioTracks"
                        :key="audio.audioId"
                        class="absolute bg-green-500 text-white px-2 py-1 rounded text-xs top-2 left-0"
                      >
                        音频 {{ audio.audioId }}
                      </div>
                    </div>
                  </div>
                  <div class="flex min-h-[60px]">
                    <div class="w-20 bg-muted p-2 text-xs font-medium flex items-center">文字轨道</div>
                    <div class="flex-1 bg-muted/50 relative min-h-[60px]">
                      <div
                        v-for="text in textOverlays"
                        :key="text.textId"
                        class="absolute bg-green-500 text-white px-2 py-1 rounded text-xs top-2 left-0"
                      >
                        {{ text.text }}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <div class="grid grid-cols-2 gap-5 mt-5">
          <Card>
            <CardHeader class="py-3">
              <span class="font-medium">特效与滤镜</span>
            </CardHeader>
            <CardContent>
              <div class="space-y-4">
                <div class="flex items-center gap-4">
                  <Label class="w-20">滤镜</Label>
                  <Select v-model="selectedFilter">
                    <SelectTrigger class="w-40">
                      <SelectValue placeholder="选择滤镜" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">无</SelectItem>
                      <SelectItem value="grayscale">黑白</SelectItem>
                      <SelectItem value="vintage">复古</SelectItem>
                      <SelectItem value="cool">冷色调</SelectItem>
                      <SelectItem value="warm">暖色调</SelectItem>
                    </SelectContent>
                  </Select>
                  <Button size="sm" @click="applyFilter">应用</Button>
                </div>
                <div class="flex items-center gap-4">
                  <Label class="w-20">特效</Label>
                  <Select v-model="selectedEffect">
                    <SelectTrigger class="w-40">
                      <SelectValue placeholder="选择特效" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="fade">淡入淡出</SelectItem>
                      <SelectItem value="zoom">缩放</SelectItem>
                      <SelectItem value="rotate">旋转</SelectItem>
                      <SelectItem value="blur">模糊</SelectItem>
                    </SelectContent>
                  </Select>
                  <Button size="sm" @click="applyEffect">应用</Button>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader class="py-3">
              <span class="font-medium">剪辑工具</span>
            </CardHeader>
            <CardContent>
              <div class="space-y-4">
                <div class="flex items-center gap-4">
                  <Label class="w-20">开始时间</Label>
                  <Input type="number" v-model="trimStart" :min="0" :max="3600" class="w-32" />
                </div>
                <div class="flex items-center gap-4">
                  <Label class="w-20">结束时间</Label>
                  <Input type="number" v-model="trimEnd" :min="0" :max="3600" class="w-32" />
                </div>
                <Button @click="trimSelectedClip">裁剪选中片段</Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </CardContent>
      
      <CardContent v-else>
        <div class="flex flex-col items-center justify-center min-h-[600px]">
          <FileVideo class="h-16 w-16 text-muted-foreground/50 mb-4" />
          <p class="text-muted-foreground mb-4">暂无视频项目</p>
          <Button @click="createProject">创建新项目</Button>
        </div>
      </CardContent>
    </Card>

    <Dialog :open="showUploadDialog" @update:open="showUploadDialog = $event">
      <DialogContent class="max-w-md">
        <DialogHeader>
          <DialogTitle>上传视频</DialogTitle>
        </DialogHeader>
        <div class="py-4">
          <div 
            class="border-2 border-dashed rounded-lg p-8 text-center cursor-pointer hover:border-primary transition-colors"
            @click="$refs.fileInput?.click()"
          >
            <Upload class="h-12 w-12 mx-auto text-muted-foreground mb-2" />
            <p class="text-muted-foreground">拖拽视频文件到此处，或<em class="text-primary">点击上传</em></p>
            <p class="text-xs text-muted-foreground mt-2">支持 mp4/avi/mov/mkv 格式，最大 500MB</p>
            <input
              ref="fileInput"
              type="file"
              accept="video/*"
              class="hidden"
              @change="handleFileSelect"
            />
          </div>
          <div v-if="uploadFileList.length > 0" class="mt-4 text-sm">
            已选择: {{ uploadFileList[0].name }}
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="showUploadDialog = false">取消</Button>
          <Button :disabled="uploading" @click="uploadVideo">
            {{ uploading ? '上传中...' : '上传' }}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <Dialog :open="showTextDialog" @update:open="showTextDialog = $event">
      <DialogContent class="max-w-md">
        <DialogHeader>
          <DialogTitle>添加文字</DialogTitle>
        </DialogHeader>
        <div class="space-y-4 py-4">
          <div class="space-y-2">
            <Label>文字内容</Label>
            <textarea
              v-model="textContent"
              rows="3"
              class="w-full px-3 py-2 border rounded-md resize-none focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-2">
              <Label>开始时间</Label>
              <Input type="number" v-model="textStartTime" :min="0" />
            </div>
            <div class="space-y-2">
              <Label>结束时间</Label>
              <Input type="number" v-model="textEndTime" :min="0" />
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="showTextDialog = false">取消</Button>
          <Button @click="confirmAddText">确定</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <Dialog :open="showExportDialog" @update:open="showExportDialog = $event">
      <DialogContent class="max-w-md">
        <DialogHeader>
          <DialogTitle>导出视频</DialogTitle>
        </DialogHeader>
        <div class="space-y-4 py-4">
          <div class="space-y-2">
            <Label>格式</Label>
            <Select v-model="exportFormat">
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="mp4">MP4</SelectItem>
                <SelectItem value="avi">AVI</SelectItem>
                <SelectItem value="mov">MOV</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="space-y-2">
            <Label>质量</Label>
            <Select v-model="exportQuality">
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="high">高清 1080p</SelectItem>
                <SelectItem value="medium">标清 720p</SelectItem>
                <SelectItem value="low">流畅 480p</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="showExportDialog = false">取消</Button>
          <Button :disabled="exporting" @click="confirmExport">
            {{ exporting ? '导出中...' : '开始导出' }}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <Dialog :open="showTaskDialog" @update:open="showTaskDialog = $event">
      <DialogContent class="max-w-md">
        <DialogHeader>
          <DialogTitle>导出进度</DialogTitle>
        </DialogHeader>
        <div class="py-4">
          <div class="w-full bg-muted rounded-full h-2 mb-4">
            <div 
              class="bg-primary h-2 rounded-full transition-all duration-300"
              :style="{ width: exportProgress + '%' }"
            />
          </div>
          <p class="text-center text-muted-foreground">
            {{ exportStatus === 'success' ? '导出完成!' : '正在导出...' }}
          </p>
        </div>
        <DialogFooter>
          <Button v-if="exportStatus === 'success'" @click="downloadExportedVideo">下载视频</Button>
          <Button variant="outline" @click="showTaskDialog = false">关闭</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { toast } from 'sonner'
import { Video, Play, Pause, X, Upload, FileVideo } from 'lucide-vue-next'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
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
      toast.success('项目创建成功')
    }
  } catch (error: any) {
    toast.error('创建项目失败: ' + error.message)
  }
}

const handleFileSelect = (event: Event) => {
  const target = event.target as HTMLInputElement
  if (target.files && target.files[0]) {
    uploadFileList.value = [{ name: target.files[0].name, raw: target.files[0], size: target.files[0].size }]
  }
}

const uploadVideo = async () => {
  if (uploadFileList.value.length === 0) {
    toast.warning('请选择视频文件')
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
      toast.success('视频上传成功')
    }
  } catch (error: any) {
    toast.error('上传失败: ' + error.message)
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
    toast.warning('请先选择要裁剪的片段')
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
      toast.success('裁剪成功')
    }
  } catch (error: any) {
    toast.error('裁剪失败: ' + error.message)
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
      toast.success('滤镜应用成功')
    }
  } catch (error: any) {
    toast.error('应用滤镜失败: ' + error.message)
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
      toast.success('特效应用成功')
    }
  } catch (error: any) {
    toast.error('应用特效失败: ' + error.message)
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
      toast.success('文字添加成功')
    }
  } catch (error: any) {
    toast.error('添加文字失败: ' + error.message)
  }
}

const addAudioTrack = async () => {
  toast.info('音频上传功能开发中')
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
    toast.error('导出失败: ' + error.message)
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
  toast.success('开始下载视频')
}

const playVideo = () => {
  toast.info('播放功能开发中')
}

const pauseVideo = () => {
  toast.info('暂停功能开发中')
}

const stopVideo = () => {
  playbackProgress.value = 0
}
</script>

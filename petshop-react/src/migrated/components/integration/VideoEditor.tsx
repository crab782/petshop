// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：components/integration/VideoEditor.vue */
import * as React from 'react'
import { useCompatSetup, __bindRef, __compatRefs } from '@/migration/compat'
import { ref } from '@/migration/compat'
import { toast } from 'sonner'
import { Video, Play, Pause, X, Upload, FileVideo } from '@/migration/compat/icons'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import axios from 'axios'

export const VideoEditor = VideoEditorPage
export default function VideoEditorPage() {
  const __vm = useCompatSetup(() => {
const fileInput = ref<any>(null) /* 自动声明：模板 ref 未在 script 中定义 */
const $refs = __compatRefs({ get fileInput() { return fileInput } })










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

    return { __jsx: () => (
<div className={"vs-1jdo6l p-5"}><Card className={"min-h-[800px]"}><CardHeader className={"flex flex-row items-center justify-between"}><CardTitle >视频剪辑</CardTitle>
<div className={"flex gap-2"}>{!projectId.value ? (<Button onClick={createProject}>新建项目</Button>) : null}
{projectId.value ? (<Button variant={"success"} disabled={exporting.value} onClick={exportVideo}>{exporting.value ? '导出中...' : '导出视频'}</Button>) : null}</div></CardHeader>
{projectId.value ? (<CardContent ><div className={"grid grid-cols-12 gap-5"}><div className={"col-span-3"}><Card ><CardHeader className={"flex flex-row items-center justify-between py-3"}><span className={"font-medium"}>媒体库</span>
<Button size={"sm"} onClick={(e) => { showUploadDialog.value = true }}>上传</Button></CardHeader>
<CardContent className={"max-h-[500px] overflow-y-auto"}>{(videoClips.value)?.map((clip) => (<div className={"flex items-center gap-2 p-2 border rounded mb-2 cursor-move hover:bg-muted transition-colors"} key={clip.clipId} draggable={"true"} onDragStart={(e) => { dragStart(e, clip) }}><Video className={"h-6 w-6 text-primary"} />
<div className={"flex-1"}><div className={"text-sm font-medium"}>{clip.fileName}</div>
<div className={"text-xs text-muted-foreground"}>{clip.duration}
s</div></div></div>))}</CardContent></Card></div>
<div className={"col-span-9"}><div className={"flex flex-col gap-5"}><div className={"bg-black rounded p-5"}><div className={"h-[300px] flex flex-col justify-center items-center text-white"}><Play className={"h-12 w-12 mb-2"} />
<p >视频预览区域</p></div>
<div className={"mt-4 flex items-center gap-4"}><div className={"flex gap-1"}><Button className={"text-white border-white/30 hover:bg-white/10"} size={"sm"} variant={"outline"} onClick={playVideo}><Play className={"h-4 w-4"} /></Button>
<Button className={"text-white border-white/30 hover:bg-white/10"} size={"sm"} variant={"outline"} onClick={pauseVideo}><Pause className={"h-4 w-4"} /></Button>
<Button className={"text-white border-white/30 hover:bg-white/10"} size={"sm"} variant={"outline"} onClick={stopVideo}><X className={"h-4 w-4"} /></Button></div>
<input className={"flex-1 h-2 bg-white/20 rounded-lg appearance-none cursor-pointer"} type={"range"} value={playbackProgress.value ?? ''} onChange={(e) => { playbackProgress.value = e.target.value }} min={"0"} max={"100"} /></div></div>
<div className={"bg-muted rounded p-4"}><div className={"flex justify-between items-center mb-4"}><span className={"font-medium"}>时间轴</span>
<div className={"flex gap-2"}><Button size={"sm"} variant={"outline"} onClick={addTextOverlay}>添加文字</Button>
<Button size={"sm"} variant={"outline"} onClick={addAudioTrack}>添加音频</Button></div></div>
<div className={"bg-white rounded p-2"} onDrop={dropClip} onDragOver={(e) => { e.preventDefault();  }}><div className={"flex mb-2 min-h-[60px]"}><div className={"w-20 bg-muted p-2 text-xs font-medium flex items-center"}>视频轨道</div>
<div className={"flex-1 bg-muted/50 relative min-h-[60px]"}>{(timelineClips.value)?.map((clip, index) => (<div className={"absolute bg-primary text-white px-2 py-1 rounded text-xs cursor-pointer top-2 h-10 flex items-center"} key={clip.clipId} onClick={(e) => { selectClip(clip) }} style={[{ left: clip.offset + 'px', width: clip.width + 'px' }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}>{clip.fileName}</div>))}</div></div>
<div className={"flex mb-2 min-h-[60px]"}><div className={"w-20 bg-muted p-2 text-xs font-medium flex items-center"}>音频轨道</div>
<div className={"flex-1 bg-muted/50 relative min-h-[60px]"}>{(audioTracks.value)?.map((audio) => (<div className={"absolute bg-green-500 text-white px-2 py-1 rounded text-xs top-2 left-0"} key={audio.audioId}> 音频 
{audio.audioId}</div>))}</div></div>
<div className={"flex min-h-[60px]"}><div className={"w-20 bg-muted p-2 text-xs font-medium flex items-center"}>文字轨道</div>
<div className={"flex-1 bg-muted/50 relative min-h-[60px]"}>{(textOverlays.value)?.map((text) => (<div className={"absolute bg-green-500 text-white px-2 py-1 rounded text-xs top-2 left-0"} key={text.textId}>{text.text}</div>))}</div></div></div></div></div></div></div>
<div className={"grid grid-cols-2 gap-5 mt-5"}><Card ><CardHeader className={"py-3"}><span className={"font-medium"}>特效与滤镜</span></CardHeader>
<CardContent ><div className={"space-y-4"}><div className={"flex items-center gap-4"}><Label className={"w-20"}>滤镜</Label>
<Select value={selectedFilter.value} onValueChange={(v) => { selectedFilter.value = v }}><SelectTrigger className={"w-40"}><SelectValue placeholder={"选择滤镜"} /></SelectTrigger>
<SelectContent ><SelectItem value={"none"}>无</SelectItem>
<SelectItem value={"grayscale"}>黑白</SelectItem>
<SelectItem value={"vintage"}>复古</SelectItem>
<SelectItem value={"cool"}>冷色调</SelectItem>
<SelectItem value={"warm"}>暖色调</SelectItem></SelectContent></Select>
<Button size={"sm"} onClick={applyFilter}>应用</Button></div>
<div className={"flex items-center gap-4"}><Label className={"w-20"}>特效</Label>
<Select value={selectedEffect.value} onValueChange={(v) => { selectedEffect.value = v }}><SelectTrigger className={"w-40"}><SelectValue placeholder={"选择特效"} /></SelectTrigger>
<SelectContent ><SelectItem value={"fade"}>淡入淡出</SelectItem>
<SelectItem value={"zoom"}>缩放</SelectItem>
<SelectItem value={"rotate"}>旋转</SelectItem>
<SelectItem value={"blur"}>模糊</SelectItem></SelectContent></Select>
<Button size={"sm"} onClick={applyEffect}>应用</Button></div></div></CardContent></Card>
<Card ><CardHeader className={"py-3"}><span className={"font-medium"}>剪辑工具</span></CardHeader>
<CardContent ><div className={"space-y-4"}><div className={"flex items-center gap-4"}><Label className={"w-20"}>开始时间</Label>
<Input className={"w-32"} type={"number"} value={trimStart.value ?? ''} onChange={(e) => { trimStart.value = e.target?.value ?? e }} min={0} max={3600} /></div>
<div className={"flex items-center gap-4"}><Label className={"w-20"}>结束时间</Label>
<Input className={"w-32"} type={"number"} value={trimEnd.value ?? ''} onChange={(e) => { trimEnd.value = e.target?.value ?? e }} min={0} max={3600} /></div>
<Button onClick={trimSelectedClip}>裁剪选中片段</Button></div></CardContent></Card></div></CardContent>) : (<CardContent ><div className={"flex flex-col items-center justify-center min-h-[600px]"}><FileVideo className={"h-16 w-16 text-muted-foreground/50 mb-4"} />
<p className={"text-muted-foreground mb-4"}>暂无视频项目</p>
<Button onClick={createProject}>创建新项目</Button></div></CardContent>)}
null</Card>
<Dialog open={showUploadDialog.value} onOpenChange={(e) => { showUploadDialog.value = e }}><DialogContent className={"max-w-md"}><DialogHeader ><DialogTitle >上传视频</DialogTitle></DialogHeader>
<div className={"py-4"}><div className={"border-2 border-dashed rounded-lg p-8 text-center cursor-pointer hover:border-primary transition-colors"} onClick={(e) => { $refs.fileInput?.click() }}><Upload className={"h-12 w-12 mx-auto text-muted-foreground mb-2"} />
<p className={"text-muted-foreground"}>拖拽视频文件到此处，或
<em className={"text-primary"}>点击上传</em></p>
<p className={"text-xs text-muted-foreground mt-2"}>支持 mp4/avi/mov/mkv 格式，最大 500MB</p>
<input className={"hidden"} ref={__bindRef(fileInput)} type={"file"} accept={"video/*"} onChange={handleFileSelect} /></div>
{uploadFileList.value?.length > 0 ? (<div className={"mt-4 text-sm"}> 已选择: 
{uploadFileList.value[0].name}</div>) : null}</div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { showUploadDialog.value = false }}>取消</Button>
<Button disabled={uploading.value} onClick={uploadVideo}>{uploading.value ? '上传中...' : '上传'}</Button></DialogFooter></DialogContent></Dialog>
<Dialog open={showTextDialog.value} onOpenChange={(e) => { showTextDialog.value = e }}><DialogContent className={"max-w-md"}><DialogHeader ><DialogTitle >添加文字</DialogTitle></DialogHeader>
<div className={"space-y-4 py-4"}><div className={"space-y-2"}><Label >文字内容</Label>
<textarea className={"w-full px-3 py-2 border rounded-md resize-none focus:outline-none focus:ring-2 focus:ring-primary"} value={textContent.value ?? ''} onChange={(e) => { textContent.value = e.target.value }} rows={"3"} /></div>
<div className={"grid grid-cols-2 gap-4"}><div className={"space-y-2"}><Label >开始时间</Label>
<Input type={"number"} value={textStartTime.value ?? ''} onChange={(e) => { textStartTime.value = e.target?.value ?? e }} min={0} /></div>
<div className={"space-y-2"}><Label >结束时间</Label>
<Input type={"number"} value={textEndTime.value ?? ''} onChange={(e) => { textEndTime.value = e.target?.value ?? e }} min={0} /></div></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { showTextDialog.value = false }}>取消</Button>
<Button onClick={confirmAddText}>确定</Button></DialogFooter></DialogContent></Dialog>
<Dialog open={showExportDialog.value} onOpenChange={(e) => { showExportDialog.value = e }}><DialogContent className={"max-w-md"}><DialogHeader ><DialogTitle >导出视频</DialogTitle></DialogHeader>
<div className={"space-y-4 py-4"}><div className={"space-y-2"}><Label >格式</Label>
<Select value={exportFormat.value} onValueChange={(v) => { exportFormat.value = v }}><SelectTrigger ><SelectValue  /></SelectTrigger>
<SelectContent ><SelectItem value={"mp4"}>MP4</SelectItem>
<SelectItem value={"avi"}>AVI</SelectItem>
<SelectItem value={"mov"}>MOV</SelectItem></SelectContent></Select></div>
<div className={"space-y-2"}><Label >质量</Label>
<Select value={exportQuality.value} onValueChange={(v) => { exportQuality.value = v }}><SelectTrigger ><SelectValue  /></SelectTrigger>
<SelectContent ><SelectItem value={"high"}>高清 1080p</SelectItem>
<SelectItem value={"medium"}>标清 720p</SelectItem>
<SelectItem value={"low"}>流畅 480p</SelectItem></SelectContent></Select></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { showExportDialog.value = false }}>取消</Button>
<Button disabled={exporting.value} onClick={confirmExport}>{exporting.value ? '导出中...' : '开始导出'}</Button></DialogFooter></DialogContent></Dialog>
<Dialog open={showTaskDialog.value} onOpenChange={(e) => { showTaskDialog.value = e }}><DialogContent className={"max-w-md"}><DialogHeader ><DialogTitle >导出进度</DialogTitle></DialogHeader>
<div className={"py-4"}><div className={"w-full bg-muted rounded-full h-2 mb-4"}><div className={"bg-primary h-2 rounded-full transition-all duration-300"} style={[{ width: exportProgress.value + '%' }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></div>
<p className={"text-center text-muted-foreground"}>{exportStatus.value === 'success' ? '导出完成!' : '正在导出...'}</p></div>
<DialogFooter >{exportStatus.value === 'success' ? (<Button onClick={downloadExportedVideo}>下载视频</Button>) : null}
<Button variant={"outline"} onClick={(e) => { showTaskDialog.value = false }}>关闭</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}

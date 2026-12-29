import * as React from 'react'
import { toast } from 'sonner'
import { Video, Play, Pause, X, Upload, FileVideo } from 'lucide-react'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from '@/components/ui/Dialog'
import { executeIntegrationTool } from '@/api/integration'
import { uploadFile } from '@/api/upload'

interface VideoClip {
  clipId: string
  fileName: string
  duration: number
  offset?: number
  width?: number
  startTime?: number
  endTime?: number
}

interface AudioTrack {
  audioId: string
}

interface TextOverlay {
  textId: string
  text: string
}

/** 对应 Vue VideoEditor.vue：媒体库拖拽到时间轴、裁剪/滤镜/特效/文字、导出轮询与下载 */
export const VideoEditor: React.FC = () => {
  const fileInputRef = React.useRef<HTMLInputElement>(null)
  const [projectId, setProjectId] = React.useState('')
  const projectIdRef = React.useRef('')
  projectIdRef.current = projectId
  const [videoClips, setVideoClips] = React.useState<VideoClip[]>([])
  const [timelineClips, setTimelineClips] = React.useState<VideoClip[]>([])
  const timelineClipsRef = React.useRef<VideoClip[]>([])
  timelineClipsRef.current = timelineClips
  const [audioTracks, setAudioTracks] = React.useState<AudioTrack[]>([])
  const [textOverlays, setTextOverlays] = React.useState<TextOverlay[]>([])
  const [selectedClip, setSelectedClip] = React.useState<VideoClip | null>(null)
  const [playbackProgress, setPlaybackProgress] = React.useState(0)
  const [selectedFilter, setSelectedFilter] = React.useState('none')
  const [selectedEffect, setSelectedEffect] = React.useState('')
  const [trimStart, setTrimStart] = React.useState(0)
  const [trimEnd, setTrimEnd] = React.useState(0)
  const [showUploadDialog, setShowUploadDialog] = React.useState(false)
  const [showTextDialog, setShowTextDialog] = React.useState(false)
  const [showExportDialog, setShowExportDialog] = React.useState(false)
  const [showTaskDialog, setShowTaskDialog] = React.useState(false)
  const [uploadFileList, setUploadFileList] = React.useState<File[]>([])
  const [uploading, setUploading] = React.useState(false)
  const [exporting, setExporting] = React.useState(false)
  const [exportProgress, setExportProgress] = React.useState(0)
  const [exportStatus, setExportStatus] = React.useState('')
  const [exportFormat, setExportFormat] = React.useState('mp4')
  const [exportQuality, setExportQuality] = React.useState('high')
  const [exportTaskId, setExportTaskId] = React.useState('')
  const [textContent, setTextContent] = React.useState('')
  const [textStartTime, setTextStartTime] = React.useState(0)
  const [textEndTime, setTextEndTime] = React.useState(10)
  const exportTimerRef = React.useRef<number | null>(null)

  React.useEffect(() => () => {
    if (exportTimerRef.current !== null) window.clearInterval(exportTimerRef.current)
  }, [])

  const createProject = async () => {
    try {
      const response = await executeIntegrationTool({
        toolType: 'video',
        operation: 'create_project',
        params: { projectName: '新建视频项目' },
      })
      if (response.success) {
        setProjectId(response.data?.projectId || '')
        toast.success('项目创建成功')
      }
    } catch (error: any) {
      toast.error('创建项目失败: ' + error.message)
    }
  }

  const uploadVideo = async () => {
    if (uploadFileList.length === 0) {
      toast.warning('请选择视频文件')
      return
    }
    setUploading(true)
    try {
      const file = uploadFileList[0]
      const uploadResponse = await uploadFile(file)
      const response = await executeIntegrationTool({
        toolType: 'video',
        operation: 'upload',
        params: {
          fileName: file.name,
          fileUrl: uploadResponse.url,
          fileSize: file.size,
          duration: 60,
        },
      })
      if (response.success) {
        setVideoClips((prev) => [
          ...prev,
          {
            clipId: response.data?.videoId,
            fileName: response.data?.fileName,
            duration: response.data?.duration,
          },
        ])
        setShowUploadDialog(false)
        setUploadFileList([])
        toast.success('视频上传成功')
      }
    } catch (error: any) {
      toast.error('上传失败: ' + error.message)
    } finally {
      setUploading(false)
    }
  }

  const dragStart = (event: React.DragEvent, clip: VideoClip) => {
    event.dataTransfer.setData('clipId', clip.clipId)
  }

  const dropClip = async (event: React.DragEvent) => {
    event.preventDefault()
    const clipId = event.dataTransfer.getData('clipId')
    if (!clipId) return
    const clip = videoClips.find((item) => item.clipId === clipId)
    if (!clip) return
    const next = [
      ...timelineClipsRef.current,
      {
        ...clip,
        offset: timelineClipsRef.current.length * 150,
        width: clip.duration * 2,
      },
    ]
    timelineClipsRef.current = next
    setTimelineClips(next)
    try {
      await executeIntegrationTool({
        toolType: 'video',
        operation: 'merge',
        params: { projectId: projectIdRef.current, clipIds: next.map((item) => item.clipId) },
      })
    } catch (error) {
      console.error('合并失败:', error)
    }
  }

  const selectClip = (clip: VideoClip) => {
    setSelectedClip(clip)
    setTrimStart(clip.startTime || 0)
    setTrimEnd(clip.endTime || clip.duration)
  }

  const trimSelectedClip = async () => {
    if (!selectedClip) {
      toast.warning('请先选择要裁剪的片段')
      return
    }
    try {
      const response = await executeIntegrationTool({
        toolType: 'video',
        operation: 'trim',
        params: { projectId, clipId: selectedClip.clipId, startTime: trimStart, endTime: trimEnd },
      })
      if (response.success) toast.success('裁剪成功')
    } catch (error: any) {
      toast.error('裁剪失败: ' + error.message)
    }
  }

  const applyFilter = async () => {
    try {
      const response = await executeIntegrationTool({
        toolType: 'video',
        operation: 'add_filter',
        params: { projectId, filterType: selectedFilter, intensity: 100 },
      })
      if (response.success) toast.success('滤镜应用成功')
    } catch (error: any) {
      toast.error('应用滤镜失败: ' + error.message)
    }
  }

  const applyEffect = async () => {
    try {
      const response = await executeIntegrationTool({
        toolType: 'video',
        operation: 'add_effect',
        params: { projectId, effectType: selectedEffect, params: {}, startTime: 0, endTime: 10 },
      })
      if (response.success) toast.success('特效应用成功')
    } catch (error: any) {
      toast.error('应用特效失败: ' + error.message)
    }
  }

  const confirmAddText = async () => {
    try {
      const response = await executeIntegrationTool({
        toolType: 'video',
        operation: 'add_text',
        params: { projectId, text: textContent, startTime: textStartTime, endTime: textEndTime, style: {} },
      })
      if (response.success) {
        setTextOverlays((prev) => [...prev, { textId: response.data?.textId, text: textContent }])
        setShowTextDialog(false)
        toast.success('文字添加成功')
      }
    } catch (error: any) {
      toast.error('添加文字失败: ' + error.message)
    }
  }

  const checkExportStatus = (taskId: string) => {
    if (exportTimerRef.current !== null) window.clearInterval(exportTimerRef.current)
    exportTimerRef.current = window.setInterval(async () => {
      try {
        const response = await executeIntegrationTool({
          toolType: 'video',
          operation: 'get_task_status',
          params: { taskId },
        })
        if (response.success) {
          const task = response.data
          setExportProgress(task.progress || 0)
          if (task.status === 'completed') {
            setExportStatus('success')
            window.clearInterval(exportTimerRef.current!)
            exportTimerRef.current = null
            setExporting(false)
          } else if (task.status === 'failed') {
            setExportStatus('exception')
            window.clearInterval(exportTimerRef.current!)
            exportTimerRef.current = null
            setExporting(false)
          }
        }
      } catch (error) {
        window.clearInterval(exportTimerRef.current!)
        exportTimerRef.current = null
        setExporting(false)
      }
    }, 2000)
  }

  const confirmExport = async () => {
    setExporting(true)
    setShowExportDialog(false)
    setShowTaskDialog(true)
    setExportProgress(0)
    setExportStatus('')
    try {
      const response = await executeIntegrationTool({
        toolType: 'video',
        operation: 'export',
        params: { projectId, format: exportFormat, quality: exportQuality },
      })
      if (response.success) {
        const taskId = response.data?.taskId
        setExportTaskId(taskId)
        checkExportStatus(taskId)
      }
    } catch (error: any) {
      toast.error('导出失败: ' + error.message)
      setExporting(false)
    }
  }

  return (
    <div className="p-5">
      <Card className="min-h-[800px]">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>视频剪辑</CardTitle>
          <div className="flex gap-2">
            {!projectId ? (
              <Button onClick={() => void createProject()}>新建项目</Button>
            ) : (
              <Button disabled={exporting} onClick={() => setShowExportDialog(true)}>
                {exporting ? '导出中...' : '导出视频'}
              </Button>
            )}
          </div>
        </CardHeader>

        {projectId ? (
          <CardContent>
            <div className="grid grid-cols-12 gap-5">
              <div className="col-span-3">
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between py-3">
                    <span className="font-medium">媒体库</span>
                    <Button size="sm" onClick={() => setShowUploadDialog(true)}>上传</Button>
                  </CardHeader>
                  <CardContent className="max-h-[500px] overflow-y-auto">
                    {videoClips.map((clip) => (
                      <div
                        key={clip.clipId}
                        draggable
                        onDragStart={(event) => dragStart(event, clip)}
                        className="flex items-center gap-2 p-2 border rounded mb-2 cursor-move hover:bg-muted transition-colors"
                      >
                        <Video className="h-6 w-6 text-primary" />
                        <div className="flex-1">
                          <div className="text-sm font-medium">{clip.fileName}</div>
                          <div className="text-xs text-muted-foreground">{clip.duration}s</div>
                        </div>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              </div>

              <div className="col-span-9">
                <div className="flex flex-col gap-5">
                  <div className="bg-black rounded p-5">
                    <div className="h-[300px] flex flex-col justify-center items-center text-white">
                      <Play className="h-12 w-12 mb-2" />
                      <p>视频预览区域</p>
                    </div>
                    <div className="mt-4 flex items-center gap-4">
                      <div className="flex gap-1">
                        <Button size="sm" variant="outline" aria-label="播放" className="text-white border-white/30 hover:bg-white/10" onClick={() => toast.info('播放功能开发中')}>
                          <Play className="h-4 w-4" />
                        </Button>
                        <Button size="sm" variant="outline" aria-label="暂停" className="text-white border-white/30 hover:bg-white/10" onClick={() => toast.info('暂停功能开发中')}>
                          <Pause className="h-4 w-4" />
                        </Button>
                        <Button size="sm" variant="outline" aria-label="停止" className="text-white border-white/30 hover:bg-white/10" onClick={() => setPlaybackProgress(0)}>
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                      <input
                        type="range"
                        aria-label="播放进度"
                        min={0}
                        max={100}
                        value={playbackProgress}
                        onChange={(event) => setPlaybackProgress(Number(event.target.value))}
                        className="flex-1 h-2 bg-white/20 rounded-lg appearance-none cursor-pointer"
                      />
                    </div>
                  </div>

                  <div className="bg-muted rounded p-4">
                    <div className="flex justify-between items-center mb-4">
                      <span className="font-medium">时间轴</span>
                      <div className="flex gap-2">
                        <Button size="sm" variant="outline" onClick={() => setShowTextDialog(true)}>添加文字</Button>
                        <Button size="sm" variant="outline" onClick={() => toast.info('音频上传功能开发中')}>添加音频</Button>
                      </div>
                    </div>
                    <div className="bg-white rounded p-2" onDrop={(event) => void dropClip(event)} onDragOver={(event) => event.preventDefault()}>
                      <div className="flex mb-2 min-h-[60px]">
                        <div className="w-20 bg-muted p-2 text-xs font-medium flex items-center">视频轨道</div>
                        <div className="flex-1 bg-muted/50 relative min-h-[60px]">
                          {timelineClips.map((clip) => (
                            <div
                              key={clip.clipId}
                              role="button"
                              tabIndex={0}
                              className="absolute bg-primary text-white px-2 py-1 rounded text-xs cursor-pointer top-2 h-10 flex items-center"
                              style={{ left: `${clip.offset || 0}px`, width: `${clip.width || 0}px` }}
                              onClick={() => selectClip(clip)}
                              onKeyDown={(event) => { if (event.key === 'Enter') selectClip(clip) }}
                            >
                              {clip.fileName}
                            </div>
                          ))}
                        </div>
                      </div>
                      <div className="flex mb-2 min-h-[60px]">
                        <div className="w-20 bg-muted p-2 text-xs font-medium flex items-center">音频轨道</div>
                        <div className="flex-1 bg-muted/50 relative min-h-[60px]">
                          {audioTracks.map((audio) => (
                            <div key={audio.audioId} className="absolute bg-green-500 text-white px-2 py-1 rounded text-xs top-2 left-0">
                              音频 {audio.audioId}
                            </div>
                          ))}
                        </div>
                      </div>
                      <div className="flex min-h-[60px]">
                        <div className="w-20 bg-muted p-2 text-xs font-medium flex items-center">文字轨道</div>
                        <div className="flex-1 bg-muted/50 relative min-h-[60px]">
                          {textOverlays.map((text) => (
                            <div key={text.textId} className="absolute bg-green-500 text-white px-2 py-1 rounded text-xs top-2 left-0">
                              {text.text}
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-5 mt-5">
              <Card>
                <CardHeader className="py-3"><span className="font-medium">特效与滤镜</span></CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center gap-4">
                      <Label className="w-20">滤镜</Label>
                      <Select value={selectedFilter} onValueChange={setSelectedFilter}>
                        <SelectTrigger className="w-40"><SelectValue placeholder="选择滤镜" /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="none">无</SelectItem>
                          <SelectItem value="grayscale">黑白</SelectItem>
                          <SelectItem value="vintage">复古</SelectItem>
                          <SelectItem value="cool">冷色调</SelectItem>
                          <SelectItem value="warm">暖色调</SelectItem>
                        </SelectContent>
                      </Select>
                      <Button size="sm" onClick={() => void applyFilter()}>应用</Button>
                    </div>
                    <div className="flex items-center gap-4">
                      <Label className="w-20">特效</Label>
                      <Select value={selectedEffect} onValueChange={setSelectedEffect}>
                        <SelectTrigger className="w-40"><SelectValue placeholder="选择特效" /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="fade">淡入淡出</SelectItem>
                          <SelectItem value="zoom">缩放</SelectItem>
                          <SelectItem value="rotate">旋转</SelectItem>
                          <SelectItem value="blur">模糊</SelectItem>
                        </SelectContent>
                      </Select>
                      <Button size="sm" onClick={() => void applyEffect()}>应用</Button>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="py-3"><span className="font-medium">剪辑工具</span></CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center gap-4">
                      <Label className="w-20">开始时间</Label>
                      <Input type="number" min={0} max={3600} className="w-32" value={trimStart} onChange={(e) => setTrimStart(Number(e.target.value))} />
                    </div>
                    <div className="flex items-center gap-4">
                      <Label className="w-20">结束时间</Label>
                      <Input type="number" min={0} max={3600} className="w-32" value={trimEnd} onChange={(e) => setTrimEnd(Number(e.target.value))} />
                    </div>
                    <Button onClick={() => void trimSelectedClip()}>裁剪选中片段</Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </CardContent>
        ) : (
          <CardContent>
            <div className="flex flex-col items-center justify-center min-h-[600px]">
              <FileVideo className="h-16 w-16 text-muted-foreground/50 mb-4" />
              <p className="text-muted-foreground mb-4">暂无视频项目</p>
              <Button onClick={() => void createProject()}>创建新项目</Button>
            </div>
          </CardContent>
        )}
      </Card>

      <Dialog open={showUploadDialog} onOpenChange={setShowUploadDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>上传视频</DialogTitle>
            <DialogDescription className="sr-only">选择要上传的视频文件</DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <div
              role="button"
              tabIndex={0}
              className="border-2 border-dashed rounded-lg p-8 text-center cursor-pointer hover:border-primary transition-colors"
              onClick={() => fileInputRef.current?.click()}
              onKeyDown={(event) => { if (event.key === 'Enter') fileInputRef.current?.click() }}
              onDragOver={(event) => event.preventDefault()}
              onDrop={(event) => {
                event.preventDefault()
                const file = event.dataTransfer.files?.[0]
                if (file) setUploadFileList([file])
              }}
            >
              <Upload className="h-12 w-12 mx-auto text-muted-foreground mb-2" />
              <p className="text-muted-foreground">拖拽视频文件到此处，或<em className="text-primary">点击上传</em></p>
              <p className="text-xs text-muted-foreground mt-2">支持 mp4/avi/mov/mkv 格式，最大 500MB</p>
              <input
                ref={fileInputRef}
                type="file"
                accept="video/*"
                className="hidden"
                onChange={(event) => {
                  const file = event.target.files?.[0]
                  if (file) setUploadFileList([file])
                }}
              />
            </div>
            {uploadFileList.length > 0 && <div className="mt-4 text-sm">已选择: {uploadFileList[0].name}</div>}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowUploadDialog(false)}>取消</Button>
            <Button disabled={uploading} onClick={() => void uploadVideo()}>
              {uploading ? '上传中...' : '上传'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={showTextDialog} onOpenChange={setShowTextDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>添加文字</DialogTitle>
            <DialogDescription className="sr-only">设置文字内容与时间范围</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>文字内容</Label>
              <textarea
                rows={3}
                value={textContent}
                onChange={(event) => setTextContent(event.target.value)}
                className="w-full px-3 py-2 border rounded-md resize-none focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>开始时间</Label>
                <Input type="number" min={0} value={textStartTime} onChange={(e) => setTextStartTime(Number(e.target.value))} />
              </div>
              <div className="space-y-2">
                <Label>结束时间</Label>
                <Input type="number" min={0} value={textEndTime} onChange={(e) => setTextEndTime(Number(e.target.value))} />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowTextDialog(false)}>取消</Button>
            <Button onClick={() => void confirmAddText()}>确定</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={showExportDialog} onOpenChange={setShowExportDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>导出视频</DialogTitle>
            <DialogDescription className="sr-only">选择导出格式与画质</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>格式</Label>
              <Select value={exportFormat} onValueChange={setExportFormat}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="mp4">MP4</SelectItem>
                  <SelectItem value="avi">AVI</SelectItem>
                  <SelectItem value="mov">MOV</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>质量</Label>
              <Select value={exportQuality} onValueChange={setExportQuality}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="high">高清 1080p</SelectItem>
                  <SelectItem value="medium">标清 720p</SelectItem>
                  <SelectItem value="low">流畅 480p</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowExportDialog(false)}>取消</Button>
            <Button disabled={exporting} onClick={() => void confirmExport()}>
              {exporting ? '导出中...' : '开始导出'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={showTaskDialog} onOpenChange={setShowTaskDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>导出进度</DialogTitle>
            <DialogDescription className="sr-only">视频导出任务进度</DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <div className="w-full bg-muted rounded-full h-2 mb-4">
              <div className="bg-primary h-2 rounded-full transition-all duration-300" style={{ width: `${exportProgress}%` }} />
            </div>
            <p className="text-center text-muted-foreground">
              {exportStatus === 'success' ? '导出完成!' : '正在导出...'}
            </p>
          </div>
          <DialogFooter>
            {exportStatus === 'success' && (
              <Button onClick={() => toast.success('开始下载视频')}>下载视频</Button>
            )}
            <Button variant="outline" onClick={() => setShowTaskDialog(false)}>关闭</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

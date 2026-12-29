import * as React from 'react'
import { toast } from 'sonner'
import { Plus } from 'lucide-react'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/Select'
import { executeIntegrationTool } from '@/api/integration'
import { uploadFile } from '@/api/upload'

interface EditHistoryItem {
  version: number
  modifiedAt: string
  operation: string
}

/** 对应 Vue OnlineEditor.vue：文档编辑/图片编辑、保存与导出、上传与编辑历史版本恢复 */
export const OnlineEditor: React.FC = () => {
  const imageInputRef = React.useRef<HTMLInputElement>(null)
  const [editorMode, setEditorMode] = React.useState<'document' | 'image'>('document')
  const [documentTitle, setDocumentTitle] = React.useState('')
  const [documentType, setDocumentType] = React.useState('txt')
  const [documentContent, setDocumentContent] = React.useState('')
  const [imageUrl, setImageUrl] = React.useState('')
  const [imageWidth, setImageWidth] = React.useState(800)
  const [imageHeight, setImageHeight] = React.useState(600)
  const [imageFilter, setImageFilter] = React.useState('none')
  const [imageOpacity, setImageOpacity] = React.useState(100)
  const [saving, setSaving] = React.useState(false)
  const [restoring, setRestoring] = React.useState(false)
  const [editHistory, setEditHistory] = React.useState<EditHistoryItem[]>([])
  const [sessionId, setSessionId] = React.useState('')
  const sessionIdRef = React.useRef('')
  sessionIdRef.current = sessionId

  const loadHistory = React.useCallback(async (targetSessionId: string) => {
    if (!targetSessionId) return
    try {
      const response = await executeIntegrationTool({
        toolType: 'editor',
        operation: 'get_history',
        params: { sessionId: targetSessionId },
      })
      if (response.success) setEditHistory(response.data?.history || [])
    } catch (error) {
      console.error('加载历史失败:', error)
    }
  }, [])

  const createDocument = async () => {
    try {
      const response = await executeIntegrationTool({
        toolType: 'editor',
        operation: 'create_document',
        params: { documentType, title: documentTitle, content: documentContent },
      })
      if (response.success) {
        setSessionId(response.data?.sessionId || '')
        toast.success('文档创建成功')
        await loadHistory(response.data?.sessionId || '')
      }
    } catch (error: any) {
      toast.error('创建文档失败: ' + error.message)
    }
  }

  const saveDocument = async () => {
    if (!sessionIdRef.current) {
      await createDocument()
      return
    }
    setSaving(true)
    try {
      const response = await executeIntegrationTool({
        toolType: 'editor',
        operation: 'edit_document',
        params: { sessionId: sessionIdRef.current, content: documentContent },
      })
      if (response.success) {
        toast.success('保存成功')
        await loadHistory(sessionIdRef.current)
      }
    } catch (error: any) {
      toast.error('保存失败: ' + error.message)
    } finally {
      setSaving(false)
    }
  }

  const exportDocument = async () => {
    if (!sessionIdRef.current) {
      toast.warning('请先保存文档')
      return
    }
    try {
      const response = await executeIntegrationTool({
        toolType: 'editor',
        operation: 'export',
        params: { sessionId: sessionIdRef.current, format: documentType },
      })
      if (response.success) toast.success('导出成功: ' + response.data?.exportPath)
    } catch (error: any) {
      toast.error('导出失败: ' + error.message)
    }
  }

  const handleImageSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) {
      toast.error('只能上传图片文件!')
      return
    }
    if (file.size / 1024 / 1024 >= 10) {
      toast.error('图片大小不能超过 10MB!')
      return
    }

    try {
      const uploadResponse = await uploadFile(file)
      const url = uploadResponse.url
      setImageUrl(url)
      const response = await executeIntegrationTool({
        toolType: 'editor',
        operation: 'create_image',
        params: { imageUrl: url, width: imageWidth, height: imageHeight },
      })
      if (response.success) {
        setSessionId(response.data?.sessionId || '')
        toast.success('图片上传成功')
      }
    } catch (error: any) {
      toast.error('上传失败: ' + error.message)
    } finally {
      event.target.value = ''
    }
  }

  const applyImageEdits = async () => {
    if (!sessionIdRef.current) {
      toast.warning('请先上传图片')
      return
    }
    try {
      const response = await executeIntegrationTool({
        toolType: 'editor',
        operation: 'edit_image',
        params: {
          sessionId: sessionIdRef.current,
          edits: {
            width: imageWidth,
            height: imageHeight,
            filters: { type: imageFilter, opacity: imageOpacity },
          },
        },
      })
      if (response.success) toast.success('修改已应用')
    } catch (error: any) {
      toast.error('应用修改失败: ' + error.message)
    }
  }

  const restoreVersion = async (version: number) => {
    setRestoring(true)
    try {
      const response = await executeIntegrationTool({
        toolType: 'editor',
        operation: 'restore_version',
        params: { sessionId: sessionIdRef.current, version },
      })
      if (response.success) {
        setDocumentContent(response.data?.content || '')
        toast.success('版本恢复成功')
        await loadHistory(sessionIdRef.current)
      }
    } catch (error: any) {
      toast.error('恢复版本失败: ' + error.message)
    } finally {
      setRestoring(false)
    }
  }

  React.useEffect(() => {
    if (sessionId) void loadHistory(sessionId)
  }, [sessionId, loadHistory])

  return (
    <div className="p-5">
      <Card className="min-h-[600px]">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>在线编辑器</CardTitle>
          <div className="flex gap-2">
            <div className="flex border rounded-md overflow-hidden">
              <Button
                variant={editorMode === 'document' ? 'default' : 'ghost'}
                className="rounded-none"
                onClick={() => setEditorMode('document')}
              >
                文档编辑
              </Button>
              <Button
                variant={editorMode === 'image' ? 'default' : 'ghost'}
                className="rounded-none border-l"
                onClick={() => setEditorMode('image')}
              >
                图片编辑
              </Button>
            </div>
            <Button disabled={saving} onClick={() => void saveDocument()}>
              {saving ? '保存中...' : '保存'}
            </Button>
            <Button variant="outline" onClick={() => void exportDocument()}>导出</Button>
          </div>
        </CardHeader>

        <CardContent>
          {editorMode === 'document' ? (
            <div className="space-y-4">
              <Input
                value={documentTitle}
                onChange={(event) => setDocumentTitle(event.target.value)}
                placeholder="请输入文档标题"
              />
              <Select value={documentType} onValueChange={setDocumentType}>
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="选择文档类型" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="txt">文本文档</SelectItem>
                  <SelectItem value="docx">Word文档</SelectItem>
                  <SelectItem value="pdf">PDF文档</SelectItem>
                </SelectContent>
              </Select>
              <textarea
                value={documentContent}
                onChange={(event) => setDocumentContent(event.target.value)}
                rows={20}
                placeholder="请输入文档内容"
                className="w-full px-3 py-2 border rounded-md resize-none focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
          ) : (
            <div className="space-y-4">
              <div
                role="button"
                tabIndex={0}
                className="border-2 border-dashed rounded-lg h-[400px] flex items-center justify-center cursor-pointer hover:border-primary transition-colors overflow-hidden"
                onClick={() => imageInputRef.current?.click()}
                onKeyDown={(event) => { if (event.key === 'Enter') imageInputRef.current?.click() }}
              >
                {imageUrl ? (
                  <img src={imageUrl} alt="编辑图片" className="w-full h-full object-contain" />
                ) : (
                  <div className="text-center text-muted-foreground">
                    <Plus className="h-8 w-8 mx-auto mb-2" />
                    <p>点击上传图片</p>
                  </div>
                )}
                <input
                  ref={imageInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(event) => void handleImageSelect(event)}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>宽度</Label>
                  <Input
                    type="number"
                    min={100}
                    max={4000}
                    value={imageWidth}
                    onChange={(event) => setImageWidth(Number(event.target.value))}
                  />
                </div>
                <div className="space-y-2">
                  <Label>高度</Label>
                  <Input
                    type="number"
                    min={100}
                    max={4000}
                    value={imageHeight}
                    onChange={(event) => setImageHeight(Number(event.target.value))}
                  />
                </div>
                <div className="space-y-2">
                  <Label>滤镜</Label>
                  <Select value={imageFilter} onValueChange={setImageFilter}>
                    <SelectTrigger>
                      <SelectValue placeholder="选择滤镜" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">无</SelectItem>
                      <SelectItem value="grayscale">黑白</SelectItem>
                      <SelectItem value="sepia">复古</SelectItem>
                      <SelectItem value="blur">模糊</SelectItem>
                      <SelectItem value="brightness">亮度</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>透明度: {imageOpacity}%</Label>
                  <input
                    type="range"
                    aria-label="透明度"
                    min={0}
                    max={100}
                    value={imageOpacity}
                    onChange={(event) => setImageOpacity(Number(event.target.value))}
                    className="w-full h-2 bg-muted rounded-lg appearance-none cursor-pointer"
                  />
                </div>
              </div>
              <Button onClick={() => void applyImageEdits()}>应用修改</Button>
            </div>
          )}

          <div className="mt-8 pt-6 border-t">
            <h4 className="text-sm font-medium mb-4 text-center text-muted-foreground">编辑历史</h4>
            <div className="space-y-4">
              {editHistory.map((history) => (
                <div
                  key={history.version}
                  className="relative pl-6 pb-4 border-l-2 border-muted last:border-l-0 last:pb-0"
                >
                  <div className="absolute left-[-5px] top-0 w-2 h-2 bg-primary rounded-full" />
                  <div className="text-xs text-muted-foreground mb-1">{history.modifiedAt}</div>
                  <Card className="p-4">
                    <p className="text-sm mb-1">版本: {history.version}</p>
                    <p className="text-sm text-muted-foreground mb-2">操作: {history.operation}</p>
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={restoring}
                      onClick={() => void restoreVersion(history.version)}
                    >
                      {restoring ? '恢复中...' : '恢复此版本'}
                    </Button>
                  </Card>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

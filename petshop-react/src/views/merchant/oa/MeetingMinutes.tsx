import { useState, useCallback, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import { Badge } from '@/components/ui/Badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/Dialog'
import { Dropzone } from '@/components/ui/Dropzone'
import { ArrowLeft, Plus, Search, RefreshCw, Upload, FileText, X } from 'lucide-react'
import ReactQuill from 'react-quill'
import 'react-quill/dist/quill.snow.css'
import { getMeetingList, addMeetingMinutes, type Meeting } from '@/api/merchant/oa/meeting'
import { toast } from 'sonner'

const MeetingMinutes = () => {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [meetingList, setMeetingList] = useState<Meeting[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [keyword, setKeyword] = useState('')
  const [currentMeetingId, setCurrentMeetingId] = useState<number | null>(null)
  const [currentMeetingTheme, setCurrentMeetingTheme] = useState('')
  const [summary, setSummary] = useState('')
  const [attachments, setAttachments] = useState<string[]>([])
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([])

  const quillModules = {
    toolbar: [
      [{ 'header': [1, 2, 3, false] }],
      ['bold', 'italic', 'underline', 'strike'],
      [{ 'list': 'ordered'}, { 'list': 'bullet' }],
      [{ 'color': [] }, { 'background': [] }],
      ['link', 'clean']
    ]
  }

  const quillFormats = [
    'header',
    'bold', 'italic', 'underline', 'strike',
    'list', 'bullet',
    'color', 'background',
    'link'
  ]

  const fetchMeetingList = useCallback(async () => {
    setLoading(true)
    try {
      const res = await getMeetingList({
        page,
        pageSize,
        status: 'completed',
        keyword: keyword || undefined
      })
      setMeetingList(res.list || res.data || [])
      setTotal(res.total || 0)
    } catch (error) {
      console.error('获取会议列表失败:', error)
      toast.error('获取会议列表失败')
    } finally {
      setLoading(false)
    }
  }, [page, pageSize, keyword])

  useEffect(() => {
    void fetchMeetingList()
  }, [fetchMeetingList])

  const handleReset = () => {
    setKeyword('')
    setPage(1)
  }

  const openMinutesDialog = (meeting: Meeting) => {
    setCurrentMeetingId(meeting.id)
    setCurrentMeetingTheme(meeting.theme)
    setSummary('')
    setAttachments([])
    setUploadedFiles([])
    setDialogOpen(true)
  }

  const handleFileUpload = (files: File[]) => {
    setUploadedFiles(prev => [...prev, ...files])
    setAttachments(prev => [...prev, ...files.map(f => f.name)])
    toast.success(`已添加 ${files.length} 个文件`)
  }

  const removeAttachment = (index: number) => {
    setAttachments(prev => prev.filter((_, i) => i !== index))
    setUploadedFiles(prev => prev.filter((_, i) => i !== index))
  }

  const handleSubmit = async () => {
    if (!summary || summary.length < 10) {
      toast.error('会议纪要至少 10 个字符')
      return
    }

    setSubmitting(true)
    try {
      if (currentMeetingId) {
        await addMeetingMinutes(currentMeetingId, {
          summary,
          attachments
        })
        toast.success('提交成功')
        setDialogOpen(false)
        void fetchMeetingList()
      }
    } catch (error: any) {
      console.error('提交会议纪要失败:', error)
      toast.error(error.message || '提交会议纪要失败')
    } finally {
      setSubmitting(false)
    }
  }

  const goBack = () => {
    navigate(-1)
  }

  return (
    <div className="p-6 max-w-[1400px] mx-auto">
      <div className="mb-6">
        <div className="flex items-center gap-4 mb-4">
          <Button variant="ghost" onClick={goBack} className="flex items-center gap-2">
            <ArrowLeft className="w-4 h-4" />
            返回
          </Button>
          <h2 className="text-2xl font-bold">会议纪要</h2>
        </div>
      </div>

      <Card className="shadow-sm mb-6">
        <CardHeader className="pb-3">
          <CardTitle className="text-base">筛选</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <Label>关键字</Label>
              <div className="flex gap-2">
                <Input
                  placeholder="会议主题"
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  className="flex-1"
                />
              </div>
            </div>
            <div className="flex items-end gap-2">
              <Button onClick={fetchMeetingList} variant="outline" size="sm">
                <RefreshCw className="h-4 w-4 mr-2" />
                查询
              </Button>
              <Button onClick={handleReset} variant="outline" size="sm">
                <X className="h-4 w-4 mr-2" />
                重置
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-base">已完成会议列表</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {meetingList.map((meeting) => (
              <div
                key={meeting.id}
                className="flex items-center justify-between p-4 border rounded-md hover:bg-muted transition-colors"
              >
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h4 className="font-medium">{meeting.theme}</h4>
                    <Badge variant="outline">{meeting.status}</Badge>
                  </div>
                  <div className="text-sm text-muted-foreground space-x-4">
                    <span>时间：{new Date(meeting.startTime).toLocaleString('zh-CN')}</span>
                    <span>地点：{meeting.location || '未指定'}</span>
                    <span>主持人：{meeting.hostName || '未指定'}</span>
                  </div>
                </div>
                <Button
                  onClick={() => openMinutesDialog(meeting)}
                  size="sm"
                  className="flex items-center gap-2"
                >
                  <FileText className="w-4 h-4" />
                  填写纪要
                </Button>
              </div>
            ))}
            {meetingList.length === 0 && (
              <div className="text-center text-muted-foreground py-8">
                暂无数据
              </div>
            )}
          </div>

          {/* 分页 */}
          {total > 0 && (
            <div className="flex justify-between items-center mt-4">
              <div className="text-sm text-muted-foreground">
                共 {total} 条
              </div>
              <div className="flex items-center gap-2">
                <select
                  className="border rounded-md px-2 py-1 text-sm"
                  value={pageSize}
                  onChange={(e) => {
                    setPageSize(Number(e.target.value))
                    setPage(1)
                  }}
                >
                  <option value={10}>10 条/页</option>
                  <option value={20}>20 条/页</option>
                  <option value={50}>50 条/页</option>
                </select>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page <= 1}
                  onClick={() => setPage(page - 1)}
                >
                  上一页
                </Button>
                <span className="text-sm text-muted-foreground">
                  {page} / {Math.ceil(total / pageSize)}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page >= Math.ceil(total / pageSize)}
                  onClick={() => setPage(page + 1)}
                >
                  下一页
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* 填写纪要弹窗 */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>填写会议纪要</DialogTitle>
            <DialogDescription>
              会议主题：{currentMeetingTheme}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>
                会议总结 <span className="text-red-500">*</span>
              </Label>
              <ReactQuill
                theme="snow"
                value={summary}
                onChange={setSummary}
                modules={quillModules}
                formats={quillFormats}
                placeholder="请输入会议纪要内容..."
                className="bg-background"
                style={{ height: '200px' }}
              />
              <p className="text-xs text-muted-foreground text-right">
                {summary.replace(/<[^>]*>/g, '').length} 字
              </p>
            </div>

            <div className="space-y-2">
              <Label>附件</Label>
              <Dropzone
                onDrop={handleFileUpload}
                accept={{
                  'application/pdf': ['.pdf'],
                  'image/*': ['.png', '.jpg', '.jpeg'],
                  'application/msword': ['.doc'],
                  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx']
                }}
                maxFiles={10}
              >
                <div className="flex flex-col items-center justify-center p-6 border-2 border-dashed rounded-md">
                  <Upload className="w-8 h-8 text-muted-foreground mb-2" />
                  <p className="text-sm text-muted-foreground">点击或拖拽文件到此处上传</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    支持 PDF、图片、Word 文档，最多 10 个文件
                  </p>
                </div>
              </Dropzone>
              {attachments.length > 0 && (
                <div className="space-y-2 mt-2">
                  {attachments.map((fileName, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between p-2 bg-muted rounded-md"
                    >
                      <div className="flex items-center gap-2">
                        <FileText className="w-4 h-4 text-muted-foreground" />
                        <span className="text-sm">{fileName}</span>
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => removeAttachment(index)}
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              取消
            </Button>
            <Button onClick={handleSubmit} disabled={submitting}>
              {submitting ? '提交中...' : '提交纪要'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default MeetingMinutes

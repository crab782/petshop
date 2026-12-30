import { useState, useEffect, useCallback } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { ArrowLeft, Download, FileText, UserCheck } from 'lucide-react'
import { getDocumentDetail, readDocument as markDocumentAsRead, getDocumentReadRecords, type Document, type DocumentReadRecord } from '@/api/merchant/oa/document'
import { toast } from 'sonner'

const typeNames: Record<string, string> = {
  notice: '通知',
  announcement: '公告',
  policy: '政策',
  report: '报告',
  other: '其他'
}

const statusMap: Record<string, string> = {
  draft: '草稿',
  published: '已发布',
  archived: '已归档'
}

const DocumentDetail = () => {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const [loading, setLoading] = useState(false)
  const [document, setDocument] = useState<Document | null>(null)
  const [readRecords, setReadRecords] = useState<DocumentReadRecord[]>([])
  const [isRead, setIsRead] = useState(false)

  const id = searchParams.get('id')

  const loadDetail = useCallback(async () => {
    if (!id) {
      toast.error('公文 ID 不能为空')
      navigate(-1)
      return
    }

    setLoading(true)
    try {
      const data = await getDocumentDetail(Number(id))
      setDocument(data)
      // 标记为已读
      await markDocumentAsRead(Number(id))
      setIsRead(true)
    } catch (error) {
      console.error('获取公文详情失败:', error)
      toast.error('获取公文详情失败')
    } finally {
      setLoading(false)
    }
  }, [id, navigate])

  const loadReadRecords = useCallback(async () => {
    if (!id) return

    try {
      const data = await getDocumentReadRecords(Number(id))
      setReadRecords(data || [])
    } catch (error) {
      console.error('获取阅读记录失败:', error)
    }
  }, [id])

  useEffect(() => {
    void loadDetail()
    void loadReadRecords()
  }, [loadDetail, loadReadRecords])

  const goBack = () => {
    navigate(-1)
  }

  const formatDate = (date: string) => {
    return new Date(date).toLocaleString('zh-CN')
  }

  const handleDownload = () => {
    if (document?.content) {
      const blob = new Blob([document.content], { type: 'text/plain;charset=utf-8' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `${document.title}.txt`
      a.click()
      URL.revokeObjectURL(url)
      toast.success('下载成功')
    } else {
      toast.info('暂无可下载内容')
    }
  }

  if (loading) {
    return (
      <div className="p-6 max-w-4xl mx-auto">
        <Card>
          <CardContent className="py-12 flex justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (!document) {
    return (
      <div className="p-6 max-w-4xl mx-auto">
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            未找到公文信息
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button variant="ghost" onClick={goBack} className="flex items-center gap-2">
                <ArrowLeft className="w-4 h-4" />
                返回
              </Button>
              <h2 className="text-xl font-semibold">公文详情</h2>
            </div>
            <div className="flex items-center gap-2">
              {isRead && (
                <Badge variant="outline" className="flex items-center gap-1">
                  <UserCheck className="w-3 h-3" />
                  已读
                </Badge>
              )}
              <Button variant="outline" size="sm" onClick={handleDownload}>
                <Download className="w-4 h-4 mr-2" />
                下载
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* 基本信息 */}
          <div className="rounded-lg border overflow-hidden">
            <div className="grid grid-cols-2">
              <div className="flex border-b border-r p-3 bg-muted/50">
                <span className="font-medium w-24">公文 ID</span>
                <span>{document.id}</span>
              </div>
              <div className="flex border-b p-3 bg-muted/50">
                <span className="font-medium w-24">类型</span>
                <Badge variant="outline">{typeNames[document.type] || document.type}</Badge>
              </div>
              <div className="flex border-b border-r p-3 col-span-2">
                <span className="font-medium w-24">标题</span>
                <span className="flex-1 font-medium">{document.title}</span>
              </div>
              <div className="flex border-b border-r p-3">
                <span className="font-medium w-24">发布人</span>
                <span>{document.authorName || document.authorId}</span>
              </div>
              <div className="flex border-b p-3">
                <span className="font-medium w-24">状态</span>
                <Badge variant={document.status === 'published' ? 'default' : 'secondary'}>
                  {statusMap[document.status] || document.status}
                </Badge>
              </div>
              <div className="flex border-b border-r p-3">
                <span className="font-medium w-24">发布时间</span>
                <span>{document.publishedAt ? formatDate(document.publishedAt) : '-'}</span>
              </div>
              <div className="flex border-b p-3">
                <span className="font-medium w-24">创建时间</span>
                <span>{formatDate(document.createdAt)}</span>
              </div>
            </div>
          </div>

          {/* 公文内容 */}
          <div>
            <CardTitle className="text-lg font-semibold mb-4 flex items-center gap-2 border-l-4 border-blue-500 pl-3">
              <FileText className="w-5 h-5" />
              公文内容
            </CardTitle>
            <div className="prose max-w-none p-6 border rounded-lg bg-muted/30 min-h-[300px] whitespace-pre-wrap">
              {document.content || '暂无内容'}
            </div>
          </div>

          {/* 附件 */}
          {document.attachments && document.attachments.length > 0 && (
            <div>
              <CardTitle className="text-lg font-semibold mb-4 flex items-center gap-2 border-l-4 border-blue-500 pl-3">
                附件
              </CardTitle>
              <div className="space-y-2">
                {document.attachments.map((file, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-3 border rounded-md hover:bg-muted transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <FileText className="w-5 h-5 text-muted-foreground" />
                      <span className="text-sm font-medium">{file}</span>
                    </div>
                    <Button variant="outline" size="sm" onClick={handleDownload}>
                      <Download className="w-4 h-4 mr-2" />
                      下载
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 阅读记录 */}
          {readRecords.length > 0 && (
            <div>
              <CardTitle className="text-lg font-semibold mb-4 flex items-center gap-2 border-l-4 border-blue-500 pl-3">
                阅读记录
              </CardTitle>
              <div className="space-y-2">
                {readRecords.map((record, index) => (
                  <div key={index} className="flex items-center justify-between p-3 border rounded-md">
                    <div className="flex items-center gap-3">
                      <UserCheck className="w-4 h-4 text-green-600" />
                      <span className="text-sm">{record.readerName || `用户 ${record.readerId}`}</span>
                    </div>
                    <span className="text-xs text-muted-foreground">
                      {formatDate(record.readAt)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

export default DocumentDetail

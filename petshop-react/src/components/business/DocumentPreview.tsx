import * as React from 'react'
import { toast } from 'sonner'
import {
  X,
  Download,
  Printer,
  ChevronLeft,
  ChevronRight,
  ZoomIn,
  ZoomOut,
  Maximize,
  Search,
  PanelLeftClose,
  PanelLeft,
  Loader2,
  AlertTriangle,
} from 'lucide-react'
import { Button } from '../ui/Button'
import { Input } from '../ui/Input'
import { Badge } from '../ui/Badge'
import { cn } from '@/lib/utils'
import {
  getPreview,
  getThumbnails,
  searchInDocument,
  createPreviewRecord,
  updatePreviewRecord,
  type DocumentPreviewResponse,
  type DocumentThumbnail,
  type DocumentSearchResponse,
} from '@/api/document-preview'

export interface DocumentPreviewProps {
  previewId: number
  previewToken: string
  userId?: number
  userType?: string
  userName?: string
  onClose?: () => void
  onDownload?: () => void
  onPrint?: () => void
}

/** 兼容旧导出名称 */
export type DocumentPreviewData = DocumentPreviewResponse

const formatFileSize = (bytes?: number): string => {
  if (!bytes) return '0 B'
  const units = ['B', 'KB', 'MB', 'GB']
  let i = 0
  let size = bytes
  while (size >= 1024 && i < units.length - 1) {
    size /= 1024
    i++
  }
  return `${size.toFixed(1)} ${units[i]}`
}

const formatDateTime = (dateStr?: string): string => {
  if (!dateStr) return ''
  return new Date(dateStr).toLocaleString('zh-CN')
}

/** 对应 Vue DocumentPreview.vue：iframe 预览、postMessage 翻页/缩放/搜索、缩略图、预览记录与防复制 */
const DocumentPreview: React.FC<DocumentPreviewProps> = ({
  previewId,
  previewToken,
  userId,
  userType,
  userName,
  onClose,
  onDownload,
  onPrint,
}) => {
  const containerRef = React.useRef<HTMLDivElement>(null)
  const iframeRef = React.useRef<HTMLIFrameElement>(null)

  const [loading, setLoading] = React.useState(true)
  const [previewData, setPreviewData] = React.useState<DocumentPreviewResponse | null>(null)
  const [thumbnails, setThumbnails] = React.useState<DocumentThumbnail[]>([])
  const [searchResult, setSearchResult] = React.useState<DocumentSearchResponse | null>(null)
  const [currentPage, setCurrentPage] = React.useState(1)
  const [scale, setScale] = React.useState(1)
  const [searchKeyword, setSearchKeyword] = React.useState('')
  const [showThumbnails, setShowThumbnails] = React.useState(true)
  const [isFullscreen, setIsFullscreen] = React.useState(false)

  const recordIdRef = React.useRef<number | null>(null)
  const startTimeRef = React.useRef<Date | null>(null)
  const currentPageRef = React.useRef(1)
  currentPageRef.current = currentPage
  const allowDownloadRef = React.useRef(false)
  allowDownloadRef.current = Boolean(previewData?.allowDownload)

  const totalPages = previewData?.totalPages || 1
  const previewUrl = previewData?.previewUrl || ''

  const postToIframe = React.useCallback((message: Record<string, unknown>) => {
    iframeRef.current?.contentWindow?.postMessage(message, '*')
  }, [])

  const updateRecord = React.useCallback(async () => {
    if (!recordIdRef.current || !startTimeRef.current) return
    const duration = Math.floor((Date.now() - startTimeRef.current.getTime()) / 1000)
    const recordId = recordIdRef.current
    try {
      await updatePreviewRecord(recordId, { duration, viewedPages: currentPageRef.current })
    } catch (error) {
      console.error('更新预览记录失败', error)
    }
  }, [])

  const loadPreview = React.useCallback(async () => {
    setLoading(true)
    try {
      const data = await getPreview(previewId, previewToken)
      setPreviewData(data)
      setCurrentPage(1)
      if (data?.totalPages) currentPageRef.current = 1

      try {
        const thumbs = await getThumbnails(previewId, 'small')
        setThumbnails(thumbs)
      } catch (error) {
        console.error('加载缩略图失败', error)
      }

      if (userId && userType && userName) {
        try {
          startTimeRef.current = new Date()
          const record = await createPreviewRecord(previewId, userId, userType, userName)
          recordIdRef.current = record.id
        } catch (error) {
          console.error('创建预览记录失败', error)
        }
      }
    } catch (error: any) {
      toast.error(error?.message || '加载预览失败')
    } finally {
      setLoading(false)
    }
  }, [previewId, previewToken, userId, userType, userName])

  React.useEffect(() => {
    void loadPreview()
  }, [loadPreview])

  React.useEffect(() => {
    const preventContextMenu = (event: MouseEvent) => {
      if (!allowDownloadRef.current) event.preventDefault()
    }
    const preventCopy = (event: ClipboardEvent) => {
      if (!allowDownloadRef.current) event.preventDefault()
    }
    const handleFullscreenChange = () => setIsFullscreen(Boolean(document.fullscreenElement))

    document.addEventListener('contextmenu', preventContextMenu)
    document.addEventListener('copy', preventCopy)
    document.addEventListener('fullscreenchange', handleFullscreenChange)
    return () => {
      void updateRecord()
      document.removeEventListener('contextmenu', preventContextMenu)
      document.removeEventListener('copy', preventCopy)
      document.removeEventListener('fullscreenchange', handleFullscreenChange)
    }
  }, [updateRecord])

  const goToPage = (page: number) => {
    setCurrentPage(page)
    postToIframe({ type: 'goToPage', page })
  }

  const prevPage = () => {
    if (currentPage > 1) goToPage(currentPage - 1)
  }

  const nextPage = () => {
    if (currentPage < totalPages) goToPage(currentPage + 1)
  }

  const applyScale = (newScale: number) => {
    setScale(newScale)
    postToIframe({ type: 'setScale', scale: newScale })
  }

  const zoomIn = () => {
    if (scale < 3) applyScale(Math.min(3, scale + 0.25))
  }

  const zoomOut = () => {
    if (scale > 0.5) applyScale(Math.max(0.5, scale - 0.25))
  }

  const toggleFullscreen = () => {
    if (!containerRef.current) return
    if (!isFullscreen) {
      containerRef.current.requestFullscreen?.()
      setIsFullscreen(true)
    } else {
      document.exitFullscreen?.()
      setIsFullscreen(false)
    }
  }

  const handleSearch = async () => {
    if (!searchKeyword.trim()) {
      setSearchResult(null)
      return
    }
    try {
      const result = await searchInDocument(previewId, { keyword: searchKeyword })
      setSearchResult(result)
      if (result.totalMatches > 0) {
        postToIframe({ type: 'search', keyword: searchKeyword })
      }
    } catch (error: any) {
      toast.error(error?.message || '搜索失败')
    }
  }

  const handlePrint = () => {
    iframeRef.current?.contentWindow?.print()
    onPrint?.()
  }

  const handleClose = () => {
    void updateRecord()
    onClose?.()
  }

  return (
    <div ref={containerRef} className="flex flex-col h-full bg-muted/30">
      <div className="flex items-center justify-between px-5 py-3 bg-background border-b">
        <div className="flex items-center gap-3">
          <span className="text-base font-medium">{previewData?.originalFileName || '文档预览'}</span>
          {previewData && (
            <span className="text-xs text-muted-foreground">
              {previewData.fileFormat?.toUpperCase()} · {formatFileSize(previewData.fileSize)}
            </span>
          )}
        </div>
        <div className="flex gap-2">
          {previewData?.allowDownload && (
            <Button variant="outline" size="sm" onClick={onDownload}>
              <Download className="h-4 w-4 mr-1" />
              下载
            </Button>
          )}
          {previewData?.allowPrint && (
            <Button variant="outline" size="sm" onClick={handlePrint}>
              <Printer className="h-4 w-4 mr-1" />
              打印
            </Button>
          )}
          <Button variant="ghost" size="sm" aria-label="关闭预览" onClick={handleClose}>
            <X className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="flex items-center justify-between px-5 py-2 bg-background border-b">
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" aria-label="上一页" disabled={currentPage <= 1} onClick={prevPage}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <div className="flex items-center gap-2 text-sm">
            <input
              type="number"
              aria-label="当前页码"
              value={currentPage}
              min={1}
              max={totalPages}
              onChange={(event) => {
                const page = Number(event.target.value)
                if (page >= 1 && page <= totalPages) goToPage(page)
              }}
              className="w-14 h-8 text-center border rounded"
            />
            <span className="text-muted-foreground">/ {totalPages}</span>
          </div>
          <Button variant="outline" size="sm" aria-label="下一页" disabled={currentPage >= totalPages} onClick={nextPage}>
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" aria-label="缩小" disabled={scale <= 0.5} onClick={zoomOut}>
            <ZoomOut className="h-4 w-4" />
          </Button>
          <select
            aria-label="缩放比例"
            value={scale}
            onChange={(event) => applyScale(Number(event.target.value))}
            className="h-8 px-2 border rounded text-sm"
          >
            <option value={0.5}>50%</option>
            <option value={0.75}>75%</option>
            <option value={1}>100%</option>
            <option value={1.25}>125%</option>
            <option value={1.5}>150%</option>
            <option value={2}>200%</option>
          </select>
          <Button variant="outline" size="sm" aria-label="放大" disabled={scale >= 3} onClick={zoomIn}>
            <ZoomIn className="h-4 w-4" />
          </Button>
          <Button variant="outline" size="sm" aria-label="全屏" onClick={toggleFullscreen}>
            <Maximize className="h-4 w-4" />
          </Button>
        </div>

        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              value={searchKeyword}
              onChange={(event) => setSearchKeyword(event.target.value)}
              onKeyDown={(event) => { if (event.key === 'Enter') void handleSearch() }}
              placeholder="搜索文档内容..."
              className="w-48 pl-8"
            />
          </div>
          {searchResult && (
            <Badge variant="secondary" className="text-xs">
              找到 {searchResult.totalMatches} 个结果
            </Badge>
          )}
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden relative">
        {showThumbnails && (
          <div className="w-44 bg-background border-r flex flex-col">
            <div className="flex items-center justify-between px-3 py-2 border-b">
              <span className="text-sm font-medium">缩略图</span>
              <Button
                variant="ghost"
                size="icon"
                aria-label="收起缩略图"
                className="h-6 w-6"
                onClick={() => setShowThumbnails(false)}
              >
                <PanelLeftClose className="h-4 w-4" />
              </Button>
            </div>
            <div className="flex-1 overflow-y-auto p-2 space-y-2">
              {thumbnails.map((thumb) => (
                <div
                  key={thumb.pageNumber}
                  role="button"
                  tabIndex={0}
                  className={cn(
                    'flex flex-col items-center p-2 border-2 rounded cursor-pointer transition-all',
                    currentPage === thumb.pageNumber
                      ? 'border-primary bg-primary/5'
                      : 'border-transparent hover:bg-muted'
                  )}
                  onClick={() => goToPage(thumb.pageNumber)}
                  onKeyDown={(event) => { if (event.key === 'Enter') goToPage(thumb.pageNumber) }}
                >
                  <img
                    src={thumb.thumbnailUrl}
                    alt={`第${thumb.pageNumber}页`}
                    className="max-w-full border rounded"
                  />
                  <span className="mt-1 text-xs text-muted-foreground">{thumb.pageNumber}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="flex-1 relative overflow-hidden">
          {loading ? (
            <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
              <Loader2 className="h-12 w-12 animate-spin mb-2" />
              <span>文档加载中...</span>
            </div>
          ) : previewUrl ? (
            <iframe
              ref={iframeRef}
              src={previewUrl}
              title="文档预览"
              className="w-full h-full border-none"
              onLoad={() => setLoading(false)}
              onContextMenu={(event) => { if (!previewData?.allowDownload) event.preventDefault() }}
            />
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
              <AlertTriangle className="h-12 w-12 mb-2" />
              <span>文档预览不可用</span>
            </div>
          )}
        </div>

        {!showThumbnails && (
          <Button
            variant="ghost"
            size="icon"
            aria-label="展开缩略图"
            className="absolute left-2 top-1/2 -translate-y-1/2"
            onClick={() => setShowThumbnails(true)}
          >
            <PanelLeft className="h-4 w-4" />
          </Button>
        )}
      </div>

      {previewData && (
        <div className="flex items-center justify-between px-5 py-2 bg-background border-t text-xs text-muted-foreground">
          {previewData.expiredAt && <span>预览有效期至: {formatDateTime(previewData.expiredAt)}</span>}
          {previewData.watermarkText && <span>已添加水印保护</span>}
        </div>
      )}
    </div>
  )
}

export { DocumentPreview }
export default DocumentPreview

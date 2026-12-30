// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：components/DocumentPreview.vue */
import * as React from 'react'
import { useCompatSetup, __bindRef } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, computed, onMounted, onUnmounted, watch } from '@/migration/compat'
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
  AlertTriangle
} from '@/migration/compat/icons'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import type {
  DocumentPreviewResponse,
  DocumentThumbnail,
  DocumentSearchResponse
} from '@/api/document-preview'
import {
  getPreview,
  getThumbnails,
  searchInDocument,
  createPreviewRecord,
  updatePreviewRecord
} from '@/api/document-preview'
import { defineProps, defineEmits } from '@/migration/compat'


export const DocumentPreview = DocumentPreviewPage
export default function DocumentPreviewPage() {
  const __vm = useCompatSetup(() => {
const props = defineProps<{
  previewId: number
  previewToken: string
  userId?: number
  userType?: string
  userName?: string
}>()

const emit = defineEmits<{
  close: []
  download: []
  print: []
}>()

const containerRef = ref<HTMLElement>()
const contentRef = ref<HTMLElement>()
const iframeRef = ref<HTMLIFrameElement>()

const loading = ref(true)
const previewData = ref<DocumentPreviewResponse | null>(null)
const thumbnails = ref<DocumentThumbnail[]>([])
const searchResult = ref<DocumentSearchResponse | null>(null)

const currentPage = ref(1)
const scale = ref(1)
const searchKeyword = ref('')
const showThumbnails = ref(true)
const isFullscreen = ref(false)
const recordId = ref<number | null>(null)
const startTime = ref<Date | null>(null)

const totalPages = computed(() => previewData.value?.totalPages || 1)
const previewUrl = computed(() => previewData.value?.previewUrl || '')

const loadPreview = async () => {
  loading.value = true
  try {
    previewData.value = await getPreview(props.previewId, props.previewToken)
    if (previewData.value?.totalPages) {
      currentPage.value = 1
    }
    await loadThumbnails()
    await createRecord()
  } catch (error: any) {
    toast.error(error.message || '加载预览失败')
  } finally {
    loading.value = false
  }
}

const loadThumbnails = async () => {
  try {
    thumbnails.value = await getThumbnails(props.previewId, 'small')
  } catch (error) {
    console.error('加载缩略图失败', error)
  }
}

const createRecord = async () => {
  if (!props.userId || !props.userType || !props.userName) return

  try {
    startTime.value = new Date()
    const record = await createPreviewRecord(
      props.previewId,
      props.userId,
      props.userType,
      props.userName
    )
    recordId.value = record.id
  } catch (error) {
    console.error('创建预览记录失败', error)
  }
}

const updateRecord = async () => {
  if (!recordId.value || !startTime.value) return

  const duration = Math.floor((new Date().getTime() - startTime.value.getTime()) / 1000)
  try {
    await updatePreviewRecord(recordId.value, {
      duration,
      viewedPages: currentPage.value
    })
  } catch (error) {
    console.error('更新预览记录失败', error)
  }
}

const prevPage = () => {
  if (currentPage.value > 1) {
    currentPage.value--
    handlePageChange(currentPage.value)
  }
}

const nextPage = () => {
  if (currentPage.value < totalPages.value) {
    currentPage.value++
    handlePageChange(currentPage.value)
  }
}

const goToPage = (page: number) => {
  currentPage.value = page
  handlePageChange(page)
}

const handlePageChange = (page: number) => {
  if (iframeRef.value?.contentWindow) {
    iframeRef.value.contentWindow.postMessage({ type: 'goToPage', page }, '*')
  }
}

const zoomIn = () => {
  if (scale.value < 3) {
    scale.value = Math.min(3, scale.value + 0.25)
    applyScale()
  }
}

const zoomOut = () => {
  if (scale.value > 0.5) {
    scale.value = Math.max(0.5, scale.value - 0.25)
    applyScale()
  }
}

const handleScaleChange = (newScale: number) => {
  scale.value = newScale
  applyScale()
}

const applyScale = () => {
  if (iframeRef.value?.contentWindow) {
    iframeRef.value.contentWindow.postMessage({ type: 'setScale', scale: scale.value }, '*')
  }
}

const toggleFullscreen = () => {
  if (!containerRef.value) return

  if (!isFullscreen.value) {
    containerRef.value.requestFullscreen?.()
    isFullscreen.value = true
  } else {
    document.exitFullscreen?.()
    isFullscreen.value = false
  }
}

const handleSearch = async () => {
  if (!searchKeyword.value.trim()) {
    searchResult.value = null
    return
  }

  try {
    searchResult.value = await searchInDocument(props.previewId, {
      keyword: searchKeyword.value
    })
    if (searchResult.value.totalMatches > 0 && iframeRef.value?.contentWindow) {
      iframeRef.value.contentWindow.postMessage({
        type: 'search',
        keyword: searchKeyword.value
      }, '*')
    }
  } catch (error: any) {
    toast.error(error.message || '搜索失败')
  }
}

const handleDownload = () => {
  emit('download')
}

const handlePrint = () => {
  if (iframeRef.value?.contentWindow) {
    iframeRef.value.contentWindow.print()
  }
  emit('print')
}

const handleClose = () => {
  updateRecord()
  emit('close')
}

const handleIframeLoad = () => {
  loading.value = false
}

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
  const date = new Date(dateStr)
  return date.toLocaleString('zh-CN')
}

const preventContextMenu = (e: MouseEvent) => {
  if (!previewData.value?.allowDownload) {
    e.preventDefault()
  }
}

const preventCopy = (e: ClipboardEvent) => {
  if (!previewData.value?.allowDownload) {
    e.preventDefault()
  }
}

onMounted(() => {
  loadPreview()
  document.addEventListener('contextmenu', preventContextMenu)
  document.addEventListener('copy', preventCopy)
})

onUnmounted(() => {
  updateRecord()
  document.removeEventListener('contextmenu', preventContextMenu)
  document.removeEventListener('copy', preventCopy)
})

watch(() => props.previewId, () => {
  loadPreview()
})

    return { __jsx: () => (
<div className={"vs-1cffkd flex flex-col h-full bg-muted/30"} ref={__bindRef(containerRef)}><div className={"flex items-center justify-between px-5 py-3 bg-background border-b"}><div className={"flex items-center gap-3"}><span className={"text-base font-medium"}>{previewData.value?.originalFileName || '文档预览'}</span>
{previewData.value ? (<span className={"text-xs text-muted-foreground"}>{previewData.value?.fileFormat?.toUpperCase()}
 · 
{formatFileSize(previewData.value?.fileSize)}</span>) : null}</div>
<div className={"flex gap-2"}>{previewData.value?.allowDownload ? (<Button variant={"outline"} size={"sm"} onClick={handleDownload}><Download className={"h-4 w-4 mr-1"} />
 下载 </Button>) : null}
{previewData.value?.allowPrint ? (<Button variant={"outline"} size={"sm"} onClick={handlePrint}><Printer className={"h-4 w-4 mr-1"} />
 打印 </Button>) : null}
<Button variant={"ghost"} size={"sm"} onClick={handleClose}><X className={"h-4 w-4"} /></Button></div></div>
<div className={"flex items-center justify-between px-5 py-2 bg-background border-b"}><div className={"flex items-center gap-2"}><Button variant={"outline"} size={"sm"} onClick={prevPage} disabled={currentPage.value <= 1}><ChevronLeft className={"h-4 w-4"} /></Button>
<div className={"flex items-center gap-2 text-sm"}><input className={"w-14 h-8 text-center border rounded"} type={"number"} value={currentPage.value ?? ''} onChange={(e) => { currentPage.value = Number(e.target.value) }} min={1} max={totalPages.value} onChange={(e) => { handlePageChange(currentPage.value) }} />
<span className={"text-muted-foreground"}>/ 
{totalPages.value}</span></div>
<Button variant={"outline"} size={"sm"} onClick={nextPage} disabled={currentPage.value >= totalPages.value}><ChevronRight className={"h-4 w-4"} /></Button></div>
<div className={"flex items-center gap-2"}><Button variant={"outline"} size={"sm"} onClick={zoomOut} disabled={scale.value <= 0.5}><ZoomOut className={"h-4 w-4"} /></Button>
<select className={"h-8 px-2 border rounded text-sm"} value={scale.value} onChange={(e) => { handleScaleChange(Number((e.target as HTMLSelectElement).value)) }}><option value={0.5}>50%</option>
<option value={0.75}>75%</option>
<option value={1}>100%</option>
<option value={1.25}>125%</option>
<option value={1.5}>150%</option>
<option value={2}>200%</option></select>
<Button variant={"outline"} size={"sm"} onClick={zoomIn} disabled={scale.value >= 3}><ZoomIn className={"h-4 w-4"} /></Button>
<Button variant={"outline"} size={"sm"} onClick={toggleFullscreen}><Maximize className={"h-4 w-4"} /></Button></div>
<div className={"flex items-center gap-2"}><div className={"relative"}><Search className={"absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground"} />
<Input className={"w-48 pl-8"} value={searchKeyword.value ?? ''} onChange={(e) => { searchKeyword.value = e.target?.value ?? e }} placeholder={"搜索文档内容..."} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} /></div>
{searchResult.value ? (<Badge className={"text-xs"} variant={"secondary"}> 找到 
{searchResult.value?.totalMatches}
 个结果 </Badge>) : null}</div></div>
<div className={"flex flex-1 overflow-hidden"}><div className={"w-44 bg-background border-r flex flex-col"}><div className={"flex items-center justify-between px-3 py-2 border-b"}><span className={"text-sm font-medium"}>缩略图</span>
<Button className={"h-6 w-6"} variant={"ghost"} size={"icon"} onClick={(e) => { showThumbnails.value = !showThumbnails.value }}><PanelLeftClose className={"h-4 w-4"} /></Button></div>
<div className={"flex-1 overflow-y-auto p-2 space-y-2"}>{(thumbnails.value)?.map((thumb) => (<div key={thumb.pageNumber} onClick={(e) => { goToPage(thumb.pageNumber) }} className={cn("", cn(
              'flex flex-col items-center p-2 border-2 rounded cursor-pointer transition-all',
              currentPage.value === thumb.pageNumber 
                ? 'border-primary bg-primary/5' 
                : 'border-transparent hover:bg-muted'
            ))}><img className={"max-w-full border rounded"} src={thumb.thumbnailUrl} alt={`第${thumb.pageNumber}页`} />
<span className={"mt-1 text-xs text-muted-foreground"}>{thumb.pageNumber}</span></div>))}</div></div>
<div className={"flex-1 relative overflow-hidden"} ref={__bindRef(contentRef)}>{loading.value ? (<div className={"flex flex-col items-center justify-center h-full text-muted-foreground"}><Loader2 className={"h-12 w-12 animate-spin mb-2"} />
<span >文档加载中...</span></div>) : ((previewUrl.value ? (<iframe className={"w-full h-full border-none"} ref={__bindRef(iframeRef)} src={previewUrl.value} onLoad={handleIframeLoad} onContextMenu={(e) => { e.preventDefault();  }} />) : (<div className={"flex flex-col items-center justify-center h-full text-muted-foreground"}><AlertTriangle className={"h-12 w-12 mb-2"} />
<span >文档预览不可用</span></div>)))}
{previewUrl.value ? (<iframe className={"w-full h-full border-none"} ref={__bindRef(iframeRef)} src={previewUrl.value} onLoad={handleIframeLoad} onContextMenu={(e) => { e.preventDefault();  }} />) : (<div className={"flex flex-col items-center justify-center h-full text-muted-foreground"}><AlertTriangle className={"h-12 w-12 mb-2"} />
<span >文档预览不可用</span></div>)}
null</div>
{!showThumbnails.value ? (<Button className={"absolute left-2 top-1/2 -translate-y-1/2"} variant={"ghost"} size={"icon"} onClick={(e) => { showThumbnails.value = true }}><PanelLeft className={"h-4 w-4"} /></Button>) : null}</div>
{previewData.value ? (<div className={"flex items-center justify-between px-5 py-2 bg-background border-t text-xs text-muted-foreground"}>{previewData.value?.expiredAt ? (<span > 预览有效期至: 
{formatDateTime(previewData.value?.expiredAt)}</span>) : null}
{previewData.value?.watermarkText ? (<span > 已添加水印保护 </span>) : null}</div>) : null}</div>
    ) }
  })
  return __vm.__jsx()
}

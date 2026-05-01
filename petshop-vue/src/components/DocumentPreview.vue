<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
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
} from 'lucide-vue-next'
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
</script>

<template>
  <div ref="containerRef" class="flex flex-col h-full bg-muted/30">
    <div class="flex items-center justify-between px-5 py-3 bg-background border-b">
      <div class="flex items-center gap-3">
        <span class="text-base font-medium">{{ previewData?.originalFileName || '文档预览' }}</span>
        <span v-if="previewData" class="text-xs text-muted-foreground">
          {{ previewData.fileFormat?.toUpperCase() }} · {{ formatFileSize(previewData.fileSize) }}
        </span>
      </div>
      <div class="flex gap-2">
        <Button v-if="previewData?.allowDownload" variant="outline" size="sm" @click="handleDownload">
          <Download class="h-4 w-4 mr-1" />
          下载
        </Button>
        <Button v-if="previewData?.allowPrint" variant="outline" size="sm" @click="handlePrint">
          <Printer class="h-4 w-4 mr-1" />
          打印
        </Button>
        <Button variant="ghost" size="sm" @click="handleClose">
          <X class="h-4 w-4" />
        </Button>
      </div>
    </div>

    <div class="flex items-center justify-between px-5 py-2 bg-background border-b">
      <div class="flex items-center gap-2">
        <Button variant="outline" size="sm" @click="prevPage" :disabled="currentPage <= 1">
          <ChevronLeft class="h-4 w-4" />
        </Button>
        <div class="flex items-center gap-2 text-sm">
          <input
            type="number"
            v-model.number="currentPage"
            :min="1"
            :max="totalPages"
            class="w-14 h-8 text-center border rounded"
            @change="handlePageChange(currentPage)"
          />
          <span class="text-muted-foreground">/ {{ totalPages }}</span>
        </div>
        <Button variant="outline" size="sm" @click="nextPage" :disabled="currentPage >= totalPages">
          <ChevronRight class="h-4 w-4" />
        </Button>
      </div>

      <div class="flex items-center gap-2">
        <Button variant="outline" size="sm" @click="zoomOut" :disabled="scale <= 0.5">
          <ZoomOut class="h-4 w-4" />
        </Button>
        <select
          :value="scale"
          @change="handleScaleChange(Number(($event.target as HTMLSelectElement).value))"
          class="h-8 px-2 border rounded text-sm"
        >
          <option :value="0.5">50%</option>
          <option :value="0.75">75%</option>
          <option :value="1">100%</option>
          <option :value="1.25">125%</option>
          <option :value="1.5">150%</option>
          <option :value="2">200%</option>
        </select>
        <Button variant="outline" size="sm" @click="zoomIn" :disabled="scale >= 3">
          <ZoomIn class="h-4 w-4" />
        </Button>
        <Button variant="outline" size="sm" @click="toggleFullscreen">
          <Maximize class="h-4 w-4" />
        </Button>
      </div>

      <div class="flex items-center gap-2">
        <div class="relative">
          <Search class="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            v-model="searchKeyword"
            placeholder="搜索文档内容..."
            class="w-48 pl-8"
            @keyup.enter="handleSearch"
          />
        </div>
        <Badge v-if="searchResult" variant="secondary" class="text-xs">
          找到 {{ searchResult.totalMatches }} 个结果
        </Badge>
      </div>
    </div>

    <div class="flex flex-1 overflow-hidden">
      <div v-show="showThumbnails" class="w-44 bg-background border-r flex flex-col">
        <div class="flex items-center justify-between px-3 py-2 border-b">
          <span class="text-sm font-medium">缩略图</span>
          <Button variant="ghost" size="icon" class="h-6 w-6" @click="showThumbnails = !showThumbnails">
            <PanelLeftClose class="h-4 w-4" />
          </Button>
        </div>
        <div class="flex-1 overflow-y-auto p-2 space-y-2">
          <div
            v-for="thumb in thumbnails"
            :key="thumb.pageNumber"
            :class="cn(
              'flex flex-col items-center p-2 border-2 rounded cursor-pointer transition-all',
              currentPage === thumb.pageNumber 
                ? 'border-primary bg-primary/5' 
                : 'border-transparent hover:bg-muted'
            )"
            @click="goToPage(thumb.pageNumber)"
          >
            <img :src="thumb.thumbnailUrl" :alt="`第${thumb.pageNumber}页`" class="max-w-full border rounded" />
            <span class="mt-1 text-xs text-muted-foreground">{{ thumb.pageNumber }}</span>
          </div>
        </div>
      </div>

      <div ref="contentRef" class="flex-1 relative overflow-hidden">
        <div v-if="loading" class="flex flex-col items-center justify-center h-full text-muted-foreground">
          <Loader2 class="h-12 w-12 animate-spin mb-2" />
          <span>文档加载中...</span>
        </div>
        <iframe
          v-else-if="previewUrl"
          ref="iframeRef"
          :src="previewUrl"
          class="w-full h-full border-none"
          @load="handleIframeLoad"
          @contextmenu.prevent
        />
        <div v-else class="flex flex-col items-center justify-center h-full text-muted-foreground">
          <AlertTriangle class="h-12 w-12 mb-2" />
          <span>文档预览不可用</span>
        </div>
      </div>

      <Button
        v-if="!showThumbnails"
        variant="ghost"
        size="icon"
        class="absolute left-2 top-1/2 -translate-y-1/2"
        @click="showThumbnails = true"
      >
        <PanelLeft class="h-4 w-4" />
      </Button>
    </div>

    <div v-if="previewData" class="flex items-center justify-between px-5 py-2 bg-background border-t text-xs text-muted-foreground">
      <span v-if="previewData.expiredAt">
        预览有效期至: {{ formatDateTime(previewData.expiredAt) }}
      </span>
      <span v-if="previewData.watermarkText">
        已添加水印保护
      </span>
    </div>
  </div>
</template>

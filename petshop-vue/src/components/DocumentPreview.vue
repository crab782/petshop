<template>
  <div class="flex flex-col h-full bg-gray-100" ref="containerRef">
    <div class="flex justify-between items-center px-5 py-3 bg-white border-b border-gray-200">
      <div class="flex items-center gap-3">
        <span class="text-base font-medium text-gray-800">{{ previewData?.originalFileName || '文档预览' }}</span>
        <span class="text-xs text-gray-500" v-if="previewData">
          {{ previewData.fileFormat?.toUpperCase() }} · {{ formatFileSize(previewData.fileSize) }}
        </span>
      </div>
      <div class="flex gap-2">
        <div class="flex gap-1" v-if="previewData?.allowDownload">
          <Button variant="outline" size="sm" @click="handleDownload">
            <Download class="w-4 h-4 mr-1" />
            下载
          </Button>
        </div>
        <div class="flex gap-1" v-if="previewData?.allowPrint">
          <Button variant="outline" size="sm" @click="handlePrint">
            <Printer class="w-4 h-4 mr-1" />
            打印
          </Button>
        </div>
        <Button variant="outline" size="sm" @click="handleClose">
          <X class="w-4 h-4 mr-1" />
          关闭
        </Button>
      </div>
    </div>

    <div class="flex justify-between items-center px-5 py-2 bg-white border-b border-gray-200">
      <div class="flex items-center gap-2">
        <div class="flex items-center gap-1">
          <Button variant="outline" size="sm" @click="prevPage" :disabled="currentPage <= 1">
            <ChevronLeft class="w-4 h-4 mr-1" />
            上一页
          </Button>
          <Input
            v-model="currentPage"
            type="number"
            :min="1"
            :max="totalPages"
            class="w-16 h-9 text-center mx-2"
            @change="handlePageChange"
          />
          <span class="text-sm text-gray-600">/ {{ totalPages }}</span>
          <Button variant="outline" size="sm" @click="nextPage" :disabled="currentPage >= totalPages">
            下一页
            <ChevronRight class="w-4 h-4 ml-1" />
          </Button>
        </div>
      </div>

      <div class="flex items-center gap-2">
        <div class="flex items-center gap-1">
          <Button variant="outline" size="sm" @click="zoomOut" :disabled="scale <= 0.5">
            <ZoomOut class="w-4 h-4 mr-1" />
            缩小
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger as-child>
              <Button variant="outline" size="sm">
                {{ Math.round(scale * 100) }}%
                <ChevronDown class="w-4 h-4 ml-1" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem @select="handleScaleChange(0.5)">50%</DropdownMenuItem>
              <DropdownMenuItem @select="handleScaleChange(0.75)">75%</DropdownMenuItem>
              <DropdownMenuItem @select="handleScaleChange(1)">100%</DropdownMenuItem>
              <DropdownMenuItem @select="handleScaleChange(1.25)">125%</DropdownMenuItem>
              <DropdownMenuItem @select="handleScaleChange(1.5)">150%</DropdownMenuItem>
              <DropdownMenuItem @select="handleScaleChange(2)">200%</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <Button variant="outline" size="sm" @click="zoomIn" :disabled="scale >= 3">
            放大
            <ZoomIn class="w-4 h-4 ml-1" />
          </Button>
        </div>
        <Button variant="outline" size="sm" @click="toggleFullscreen">
          <Maximize class="w-4 h-4 mr-1" />
          全屏
        </Button>
      </div>

      <div class="flex items-center gap-2">
        <div class="relative">
          <Search class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            v-model="searchKeyword"
            placeholder="搜索文档内容..."
            class="w-52 h-9 pl-9"
            @keyup.enter="handleSearch"
          />
        </div>
        <span v-if="searchResult" class="text-xs text-gray-500">
          找到 {{ searchResult.totalMatches }} 个结果
        </span>
      </div>
    </div>

    <div class="flex flex-1 overflow-hidden">
      <div class="w-44 bg-white border-r border-gray-200 flex flex-col" v-show="showThumbnails">
        <div class="flex justify-between items-center px-3 py-3 border-b border-gray-200 text-sm font-medium">
          <span>缩略图</span>
          <Button variant="ghost" size="icon" class="h-8 w-8" @click="showThumbnails = !showThumbnails">
            <ChevronsLeft v-if="showThumbnails" class="w-4 h-4" />
            <ChevronsRight v-else class="w-4 h-4" />
          </Button>
        </div>
        <div class="flex-1 overflow-y-auto p-2">
          <div
            v-for="thumb in thumbnails"
            :key="thumb.pageNumber"
            class="flex flex-col items-center p-2 mb-2 border-2 border-transparent rounded cursor-pointer transition-all hover:bg-gray-50"
            :class="{ 'border-blue-500 bg-blue-50': currentPage === thumb.pageNumber }"
            @click="goToPage(thumb.pageNumber)"
          >
            <img :src="thumb.thumbnailUrl" :alt="`第${thumb.pageNumber}页`" class="max-w-full h-auto border border-gray-200" />
            <span class="mt-1 text-xs text-gray-600">{{ thumb.pageNumber }}</span>
          </div>
        </div>
      </div>

      <div class="flex-1 relative overflow-hidden" ref="contentRef">
        <div v-if="loading" class="flex flex-col justify-center items-center h-full text-gray-500 gap-3">
          <Loader2 class="w-12 h-12 animate-spin" />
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
        <div v-else class="flex flex-col justify-center items-center h-full text-gray-500 gap-3">
          <AlertTriangle class="w-12 h-12" />
          <span>文档预览不可用</span>
        </div>
      </div>
    </div>

    <div class="flex justify-between px-5 py-2 bg-white border-t border-gray-200 text-xs text-gray-500" v-if="previewData">
      <span class="flex items-center gap-1" v-if="previewData.expiredAt">
        预览有效期至: {{ formatDateTime(previewData.expiredAt) }}
      </span>
      <span class="flex items-center gap-1" v-if="previewData.watermarkText">
        已添加水印保护
      </span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { toast } from 'sonner'
import {
  Download,
  Printer,
  X,
  ChevronLeft,
  ChevronRight,
  ZoomIn,
  ZoomOut,
  Maximize,
  Search,
  ChevronsLeft,
  ChevronsRight,
  ChevronDown,
  Loader2,
  AlertTriangle
} from 'lucide-vue-next'
import Button from '@/components/ui/button/Button.vue'
import Input from '@/components/ui/input/Input.vue'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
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

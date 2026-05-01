<template>
  <div class="document-preview-container" ref="containerRef">
    <div class="preview-header">
      <div class="header-left">
        <span class="file-name">{{ previewData?.originalFileName || '文档预览' }}</span>
        <span class="file-info" v-if="previewData">
          {{ previewData.fileFormat?.toUpperCase() }} · {{ formatFileSize(previewData.fileSize) }}
        </span>
      </div>
      <div class="header-right">
        <el-button-group v-if="previewData?.allowDownload">
          <el-button :icon="Download" @click="handleDownload">下载</el-button>
        </el-button-group>
        <el-button-group v-if="previewData?.allowPrint">
          <el-button :icon="Printer" @click="handlePrint">打印</el-button>
        </el-button-group>
        <el-button :icon="Close" @click="handleClose">关闭</el-button>
      </div>
    </div>

    <div class="preview-toolbar">
      <div class="toolbar-left">
        <el-button-group>
          <el-button :icon="ArrowLeft" @click="prevPage" :disabled="currentPage <= 1">上一页</el-button>
          <el-input-number
            v-model="currentPage"
            :min="1"
            :max="totalPages"
            size="small"
            style="width: 100px; margin: 0 8px"
            @change="handlePageChange"
          />
          <span class="page-info">/ {{ totalPages }}</span>
          <el-button :icon="ArrowRight" @click="nextPage" :disabled="currentPage >= totalPages">下一页</el-button>
        </el-button-group>
      </div>

      <div class="toolbar-center">
        <el-button-group>
          <el-button :icon="ZoomOut" @click="zoomOut" :disabled="scale <= 0.5">缩小</el-button>
          <el-dropdown @command="handleScaleChange">
            <el-button>
              {{ Math.round(scale * 100) }}%
              <el-icon class="el-icon--right"><ArrowDown /></el-icon>
            </el-button>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item :command="0.5">50%</el-dropdown-item>
                <el-dropdown-item :command="0.75">75%</el-dropdown-item>
                <el-dropdown-item :command="1">100%</el-dropdown-item>
                <el-dropdown-item :command="1.25">125%</el-dropdown-item>
                <el-dropdown-item :command="1.5">150%</el-dropdown-item>
                <el-dropdown-item :command="2">200%</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
          <el-button :icon="ZoomIn" @click="zoomIn" :disabled="scale >= 3">放大</el-button>
        </el-button-group>
        <el-button :icon="FullScreen" @click="toggleFullscreen">全屏</el-button>
      </div>

      <div class="toolbar-right">
        <el-input
          v-model="searchKeyword"
          placeholder="搜索文档内容..."
          :prefix-icon="Search"
          clearable
          style="width: 200px"
          @keyup.enter="handleSearch"
        >
          <template #append>
            <el-button :icon="Search" @click="handleSearch" />
          </template>
        </el-input>
        <span v-if="searchResult" class="search-result">
          找到 {{ searchResult.totalMatches }} 个结果
        </span>
      </div>
    </div>

    <div class="preview-body">
      <div class="thumbnail-sidebar" v-show="showThumbnails">
        <div class="sidebar-header">
          <span>缩略图</span>
          <el-button text :icon="showThumbnails ? DArrowLeft : DArrowRight" @click="showThumbnails = !showThumbnails" />
        </div>
        <div class="thumbnail-list">
          <div
            v-for="thumb in thumbnails"
            :key="thumb.pageNumber"
            class="thumbnail-item"
            :class="{ active: currentPage === thumb.pageNumber }"
            @click="goToPage(thumb.pageNumber)"
          >
            <img :src="thumb.thumbnailUrl" :alt="`第${thumb.pageNumber}页`" />
            <span class="page-number">{{ thumb.pageNumber }}</span>
          </div>
        </div>
      </div>

      <div class="preview-content" ref="contentRef">
        <div v-if="loading" class="loading-container">
          <el-icon class="is-loading" :size="48"><Loading /></el-icon>
          <span>文档加载中...</span>
        </div>
        <iframe
          v-else-if="previewUrl"
          ref="iframeRef"
          :src="previewUrl"
          class="preview-iframe"
          @load="handleIframeLoad"
          @contextmenu.prevent
        />
        <div v-else class="error-container">
          <el-icon :size="48"><Warning /></el-icon>
          <span>文档预览不可用</span>
        </div>
      </div>
    </div>

    <div class="preview-footer" v-if="previewData">
      <span class="expire-info" v-if="previewData.expiredAt">
        预览有效期至: {{ formatDateTime(previewData.expiredAt) }}
      </span>
      <span class="watermark-info" v-if="previewData.watermarkText">
        已添加水印保护
      </span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import {
  ElMessage,
  ElButton,
  ElButtonGroup,
  ElInput,
  ElInputNumber,
  ElDropdown,
  ElDropdownMenu,
  ElDropdownItem,
  ElIcon
} from 'element-plus'
import {
  Close,
  Download,
  Printer,
  ArrowLeft,
  ArrowRight,
  ZoomIn,
  ZoomOut,
  FullScreen,
  Search,
  DArrowLeft,
  DArrowRight,
  ArrowDown,
  Loading,
  Warning
} from '@element-plus/icons-vue'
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
    ElMessage.error(error.message || '加载预览失败')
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
    ElMessage.error(error.message || '搜索失败')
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

<style scoped>
.document-preview-container {
  display: flex;
  flex-direction: column;
  height: 100%;
  background-color: #f5f7fa;
}

.preview-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 20px;
  background-color: #fff;
  border-bottom: 1px solid #e4e7ed;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.file-name {
  font-size: 16px;
  font-weight: 500;
  color: #303133;
}

.file-info {
  font-size: 12px;
  color: #909399;
}

.header-right {
  display: flex;
  gap: 8px;
}

.preview-toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 20px;
  background-color: #fff;
  border-bottom: 1px solid #e4e7ed;
}

.toolbar-left,
.toolbar-center,
.toolbar-right {
  display: flex;
  align-items: center;
  gap: 8px;
}

.page-info {
  font-size: 14px;
  color: #606266;
}

.search-result {
  font-size: 12px;
  color: #909399;
  margin-left: 8px;
}

.preview-body {
  display: flex;
  flex: 1;
  overflow: hidden;
}

.thumbnail-sidebar {
  width: 180px;
  background-color: #fff;
  border-right: 1px solid #e4e7ed;
  display: flex;
  flex-direction: column;
}

.sidebar-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px;
  border-bottom: 1px solid #e4e7ed;
  font-size: 14px;
  font-weight: 500;
}

.thumbnail-list {
  flex: 1;
  overflow-y: auto;
  padding: 8px;
}

.thumbnail-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 8px;
  margin-bottom: 8px;
  border: 2px solid transparent;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.2s;
}

.thumbnail-item:hover {
  background-color: #f5f7fa;
}

.thumbnail-item.active {
  border-color: #409eff;
  background-color: #ecf5ff;
}

.thumbnail-item img {
  max-width: 100%;
  height: auto;
  border: 1px solid #e4e7ed;
}

.thumbnail-item .page-number {
  margin-top: 4px;
  font-size: 12px;
  color: #606266;
}

.preview-content {
  flex: 1;
  position: relative;
  overflow: hidden;
}

.loading-container,
.error-container {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  height: 100%;
  color: #909399;
  gap: 12px;
}

.preview-iframe {
  width: 100%;
  height: 100%;
  border: none;
}

.preview-footer {
  display: flex;
  justify-content: space-between;
  padding: 8px 20px;
  background-color: #fff;
  border-top: 1px solid #e4e7ed;
  font-size: 12px;
  color: #909399;
}

.expire-info,
.watermark-info {
  display: flex;
  align-items: center;
  gap: 4px;
}
</style>

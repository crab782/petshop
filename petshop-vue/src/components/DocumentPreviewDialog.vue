<template>
  <el-dialog
    v-model="visible"
    :title="title"
    :width="dialogWidth"
    :fullscreen="fullscreen"
    :close-on-click-modal="false"
    :close-on-press-escape="true"
    destroy-on-close
    @close="handleClose"
  >
    <DocumentPreview
      v-if="previewId && previewToken"
      :preview-id="previewId"
      :preview-token="previewToken"
      :user-id="userId"
      :user-type="userType"
      :user-name="userName"
      @close="handleClose"
      @download="handleDownload"
      @print="handlePrint"
    />
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { ElDialog, ElMessage } from 'element-plus'
import DocumentPreview from './DocumentPreview.vue'
import type { DocumentPreviewRequest, DocumentPreviewResponse } from '@/api/document-preview'
import { createPreview } from '@/api/document-preview'

const props = defineProps<{
  modelValue: boolean
  documentId?: number
  documentType?: string
  filePath?: string
  fileName?: string
  userId?: number
  userType?: string
  userName?: string
  watermarkText?: string
  allowDownload?: boolean
  allowPrint?: boolean
}>()

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  download: []
  print: []
}>()

const visible = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value)
})

const title = computed(() => props.fileName || '文档预览')
const dialogWidth = computed(() => fullscreen.value ? '100%' : '90%')
const fullscreen = ref(false)

const previewId = ref<number | null>(null)
const previewToken = ref<string>('')
const loading = ref(false)

const initPreview = async () => {
  if (!props.documentId || !props.documentType || !props.filePath || !props.fileName) {
    ElMessage.warning('缺少必要的文档信息')
    return
  }

  loading.value = true
  try {
    const request: DocumentPreviewRequest = {
      documentId: props.documentId,
      documentType: props.documentType,
      filePath: props.filePath,
      originalFileName: props.fileName,
      watermarkText: props.watermarkText,
      allowDownload: props.allowDownload ?? false,
      allowPrint: props.allowPrint ?? false,
      generateThumbnail: true,
      thumbnailResolutions: ['small', 'medium']
    }

    const response: DocumentPreviewResponse = await createPreview(request)
    previewId.value = response.previewId
    previewToken.value = response.previewToken
  } catch (error: any) {
    ElMessage.error(error.message || '创建预览失败')
    visible.value = false
  } finally {
    loading.value = false
  }
}

const handleClose = () => {
  visible.value = false
  previewId.value = null
  previewToken.value = ''
}

const handleDownload = () => {
  emit('download')
}

const handlePrint = () => {
  emit('print')
}

watch(visible, (newVal) => {
  if (newVal && !previewId.value) {
    initPreview()
  }
})
</script>

<style scoped>
:deep(.el-dialog__body) {
  padding: 0;
  height: 80vh;
}

:deep(.el-dialog.is-fullscreen .el-dialog__body) {
  height: calc(100vh - 54px);
}
</style>

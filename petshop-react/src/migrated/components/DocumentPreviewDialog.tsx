// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：components/DocumentPreviewDialog.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, computed, watch } from '@/migration/compat'
import { toast } from 'sonner'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { DocumentPreview } from '@/components/business/DocumentPreview'
import type { DocumentPreviewRequest, DocumentPreviewResponse } from '@/api/document-preview'
import { createPreview } from '@/api/document-preview'
import { defineProps, defineEmits } from '@/migration/compat'
const userId: any = undefined
const userType: any = undefined
const userName: any = undefined



export const DocumentPreviewDialog = DocumentPreviewDialogPage
export default function DocumentPreviewDialogPage() {
  const __vm = useCompatSetup(() => {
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
const fullscreen = ref(false)

const previewId = ref<number | null>(null)
const previewToken = ref<string>('')
const loading = ref(false)

const initPreview = async () => {
  if (!props.documentId || !props.documentType || !props.filePath || !props.fileName) {
    toast.warning('缺少必要的文档信息')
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
    toast.error(error.message || '创建预览失败')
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

    return { __jsx: () => (
<Dialog className={"vs-rumzj9"} open={visible.value} onOpenChange={(e) => { visible.value = e }}><DialogContent onInteractOutside={(e) => { e.preventDefault() }} className={cn("", [
        'p-0 gap-0',
        fullscreen.value ? 'max-w-full w-full h-screen' : 'max-w-[90vw] h-[80vh]'
      ])}><DialogHeader className={"sr-only"}><DialogTitle >{title.value}</DialogTitle></DialogHeader>
{previewId.value && previewToken.value ? (<DocumentPreview previewId={previewId.value} previewToken={previewToken.value} userId={userId} userType={userType} userName={userName} onClose={handleClose} onDownload={handleDownload} onPrint={handlePrint} />) : null}</DialogContent></Dialog>
    ) }
  })
  return __vm.__jsx()
}

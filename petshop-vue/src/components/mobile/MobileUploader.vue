<script setup lang="ts">
import { ref, computed } from 'vue'
import { cn } from '@/lib/utils'

interface FileItem {
  id: string
  name: string
  size: number
  type: string
  url?: string
  file?: File
  status: 'pending' | 'uploading' | 'done' | 'failed'
  progress?: number
  preview?: string
}

interface Props {
  modelValue?: FileItem[]
  multiple?: boolean
  maxCount?: number
  maxSize?: number
  accept?: string
  disabled?: boolean
  capture?: 'camera' | 'album' | ''
  showPreview?: boolean
  deletable?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: () => [],
  multiple: false,
  maxCount: 1,
  maxSize: 10 * 1024 * 1024,
  accept: 'image/*',
  disabled: false,
  capture: '',
  showPreview: true,
  deletable: true,
})

const emit = defineEmits<{
  (e: 'update:modelValue', value: FileItem[]): void
  (e: 'upload', file: File): Promise<string | void>
  (e: 'delete', item: FileItem, index: number): void
  (e: 'preview', item: FileItem, index: number): void
  (e: 'oversize', file: File): void
  (e: 'overcount'): void
}>()

const inputRef = ref<HTMLInputElement | null>(null)
const fileList = ref<FileItem[]>([...props.modelValue])

const showUploadButton = computed(() => {
  if (props.multiple) {
    return fileList.value.length < props.maxCount
  }
  return fileList.value.length === 0
})

const formatSize = (bytes: number): string => {
  if (bytes < 1024) return `${bytes}B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)}KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)}MB`
}

const isImage = (type: string): boolean => {
  return type.startsWith('image/')
}

const generateId = (): string => {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
}

const handleTriggerUpload = () => {
  if (props.disabled) return
  inputRef.value?.click()
}

const handleFileChange = async (event: Event) => {
  const target = event.target as HTMLInputElement
  const files = target.files
  if (!files || files.length === 0) return

  const newFiles = Array.from(files)

  if (props.multiple && fileList.value.length + newFiles.length > props.maxCount) {
    emit('overcount')
    target.value = ''
    return
  }

  for (const file of newFiles) {
    if (file.size > props.maxSize) {
      emit('oversize', file)
      continue
    }

    const item: FileItem = {
      id: generateId(),
      name: file.name,
      size: file.size,
      type: file.type,
      file,
      status: 'pending',
    }

    if (isImage(file.type)) {
      item.preview = URL.createObjectURL(file)
    }

    if (!props.multiple) {
      fileList.value = [item]
    } else {
      fileList.value.push(item)
    }

    await uploadFile(item)
  }

  emit('update:modelValue', fileList.value)
  target.value = ''
}

const uploadFile = async (item: FileItem) => {
  if (!item.file) return

  item.status = 'uploading'
  item.progress = 0

  try {
    const result = await emit('upload', item.file)
    if (typeof result === 'string') {
      item.url = result
    }
    item.status = 'done'
    item.progress = 100
  } catch {
    item.status = 'failed'
  }
}

const handleDelete = (index: number) => {
  const item = fileList.value[index]
  if (item.preview) {
    URL.revokeObjectURL(item.preview)
  }
  emit('delete', item, index)
  fileList.value.splice(index, 1)
  emit('update:modelValue', fileList.value)
}

const handlePreview = (item: FileItem, index: number) => {
  emit('preview', item, index)
}

const handleRetry = async (index: number) => {
  const item = fileList.value[index]
  if (item.file) {
    await uploadFile(item)
  }
}

const uploadButtonClasses = computed(() =>
  cn(
    'flex flex-col items-center justify-center',
    'w-[80px] h-[80px] rounded-lg border-2 border-dashed border-input',
    'bg-background hover:bg-accent/50 transition-colors',
    'touch-manipulation',
    props.disabled && 'opacity-50 cursor-not-allowed'
  )
)
</script>

<template>
  <div class="mobile-uploader">
    <div class="flex flex-wrap gap-3">
      <div
        v-for="(item, index) in fileList"
        :key="item.id"
        class="relative w-[80px] h-[80px] rounded-lg overflow-hidden bg-muted"
      >
        <img
          v-if="showPreview && item.preview"
          :src="item.preview"
          :alt="item.name"
          class="w-full h-full object-cover cursor-pointer"
          @click="handlePreview(item, index)"
        />
        <div
          v-else
          class="w-full h-full flex items-center justify-center bg-muted cursor-pointer"
          @click="handlePreview(item, index)"
        >
          <svg class="w-8 h-8 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
        </div>

        <div
          v-if="item.status === 'uploading'"
          class="absolute inset-0 bg-black/50 flex items-center justify-center"
        >
          <div class="text-white text-sm">{{ item.progress || 0 }}%</div>
        </div>

        <div
          v-if="item.status === 'failed'"
          class="absolute inset-0 bg-destructive/80 flex items-center justify-center cursor-pointer"
          @click="handleRetry(index)"
        >
          <svg class="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
        </div>

        <button
          v-if="deletable && !disabled"
          class="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/60 flex items-center justify-center touch-manipulation"
          @click.stop="handleDelete(index)"
        >
          <svg class="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        <div v-if="item.status === 'done'" class="absolute bottom-0 left-0 right-0 bg-black/40 py-0.5">
          <p class="text-xs text-white truncate px-1 text-center">{{ item.name }}</p>
        </div>
      </div>

      <div v-if="showUploadButton" :class="uploadButtonClasses" @click="handleTriggerUpload">
        <svg class="w-8 h-8 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
        </svg>
      </div>
    </div>

    <input
      ref="inputRef"
      type="file"
      :accept="accept"
      :multiple="multiple"
      :capture="capture || undefined"
      class="hidden"
      :disabled="disabled"
      @change="handleFileChange"
    />
  </div>
</template>

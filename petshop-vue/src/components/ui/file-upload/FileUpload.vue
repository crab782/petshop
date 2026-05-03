<script setup lang="ts">
import { ref, computed } from 'vue'
import { Upload, X, File as FileIcon } from 'lucide-vue-next'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'

interface Props {
  modelValue?: File | null
  accept?: string
  multiple?: boolean
  maxSize?: number
  disabled?: boolean
  class?: string
}

const props = withDefaults(defineProps<Props>(), {
  accept: '*',
  multiple: false,
  maxSize: 10 * 1024 * 1024,
  disabled: false
})

const emit = defineEmits<{
  'update:modelValue': [value: File | File[] | null]
  'change': [value: File | File[] | null]
}>()

const isDragging = ref(false)
const uploadedFiles = ref<File[]>([])
const fileInputRef = ref<HTMLInputElement>()

const hasFiles = computed(() => uploadedFiles.value.length > 0)

const handleDragOver = (event: DragEvent) => {
  event.preventDefault()
  if (!props.disabled) {
    isDragging.value = true
  }
}

const handleDragLeave = (event: DragEvent) => {
  event.preventDefault()
  isDragging.value = false
}

const handleDrop = (event: DragEvent) => {
  event.preventDefault()
  isDragging.value = false
  
  if (props.disabled || !event.dataTransfer?.files) return
  
  const files = Array.from(event.dataTransfer.files)
  handleFiles(files)
}

const handleClick = () => {
  if (props.disabled) return
  fileInputRef.value?.click()
}

const handleFileChange = (event: Event) => {
  const target = event.target as HTMLInputElement
  if (!target.files) return
  
  const files = Array.from(target.files)
  handleFiles(files)
  
  target.value = ''
}

const handleFiles = (files: File[]) => {
  const validFiles = files.filter(file => {
    if (file.size > props.maxSize) {
      console.error(`File ${file.name} exceeds max size of ${props.maxSize} bytes`)
      return false
    }
    return true
  })
  
  if (props.multiple) {
    uploadedFiles.value = [...uploadedFiles.value, ...validFiles]
    emit('update:modelValue', uploadedFiles.value)
    emit('change', uploadedFiles.value)
  } else {
    const file = validFiles[0] || null
    uploadedFiles.value = file ? [file] : []
    emit('update:modelValue', file)
    emit('change', file)
  }
}

const removeFile = (index: number) => {
  uploadedFiles.value.splice(index, 1)
  emit('update:modelValue', props.multiple ? uploadedFiles.value : (uploadedFiles.value[0] || null))
  emit('change', props.multiple ? uploadedFiles.value : (uploadedFiles.value[0] || null))
}

const formatFileSize = (bytes: number) => {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i]
}

const wrapperClass = computed(() => cn('w-full', props.class))

const dropZoneClass = computed(() =>
  cn(
    'relative flex flex-col items-center justify-center rounded-lg border-2 border-dashed p-8 text-center transition-colors',
    isDragging.value ? 'border-primary bg-primary/5' : 'border-border',
    props.disabled && 'cursor-not-allowed opacity-50'
  )
)
</script>

<template>
  <div :class="wrapperClass">
    <div
      :class="dropZoneClass"
      @dragover="handleDragOver"
      @dragleave="handleDragLeave"
      @drop="handleDrop"
      @click="handleClick"
    >
      <input
        ref="fileInputRef"
        type="file"
        :accept="accept"
        :multiple="multiple"
        :disabled="disabled"
        class="hidden"
        @change="handleFileChange"
      />
      
      <Upload class="h-10 w-10 text-muted-foreground" />
      <p class="mt-2 text-sm text-muted-foreground">
        拖拽文件到此处或点击上传
      </p>
      <p class="mt-1 text-xs text-muted-foreground">
        支持的文件类型：{{ accept === '*' ? '所有文件' : accept }}
      </p>
      <p class="mt-1 text-xs text-muted-foreground">
        最大文件大小：{{ formatFileSize(maxSize) }}
      </p>
    </div>
    
    <div v-if="hasFiles" class="mt-4 space-y-2">
      <div
        v-for="(file, index) in uploadedFiles"
        :key="index"
        class="flex items-center justify-between rounded-md border bg-muted p-3"
      >
        <div class="flex items-center gap-3">
          <FileIcon class="h-5 w-5 text-muted-foreground" />
          <div>
            <p class="text-sm font-medium">{{ file.name }}</p>
            <p class="text-xs text-muted-foreground">{{ formatFileSize(file.size) }}</p>
          </div>
        </div>
        <Button
          v-if="!disabled"
          variant="ghost"
          size="sm"
          @click.stop="removeFile(index)"
        >
          <X class="h-4 w-4" />
        </Button>
      </div>
    </div>
  </div>
</template>

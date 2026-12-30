// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：components/ui/file-upload/FileUpload.vue */
import * as React from 'react'
import { useCompatSetup, __bindRef } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, computed } from '@/migration/compat'
import { Upload, X, File as FileIcon } from '@/migration/compat/icons'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { withDefaults, defineProps, defineEmits } from '@/migration/compat'
const accept: any = undefined
const multiple: any = undefined
const disabled: any = undefined
const maxSize: any = undefined



export const FileUpload = FileUploadPage
export default function FileUploadPage() {
  const __vm = useCompatSetup(() => {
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

    return { __jsx: () => (
<div className={cn("vs-p3g01n", wrapperClass.value)}><div onDragOver={handleDragOver} onDragLeave={handleDragLeave} onDrop={handleDrop} onClick={handleClick} className={cn("", dropZoneClass.value)}><input className={"hidden"} ref={__bindRef(fileInputRef)} type={"file"} accept={accept} multiple={multiple} disabled={disabled} onChange={handleFileChange} />
<Upload className={"h-10 w-10 text-muted-foreground"} />
<p className={"mt-2 text-sm text-muted-foreground"}> 拖拽文件到此处或点击上传 </p>
<p className={"mt-1 text-xs text-muted-foreground"}> 支持的文件类型：
{accept === '*' ? '所有文件' : accept}</p>
<p className={"mt-1 text-xs text-muted-foreground"}> 最大文件大小：
{formatFileSize(maxSize)}</p></div>
{hasFiles.value ? (<div className={"mt-4 space-y-2"}>{(uploadedFiles.value)?.map((file, index) => (<div className={"flex items-center justify-between rounded-md border bg-muted p-3"} key={index}><div className={"flex items-center gap-3"}><FileIcon className={"h-5 w-5 text-muted-foreground"} />
<div ><p className={"text-sm font-medium"}>{file.name}</p>
<p className={"text-xs text-muted-foreground"}>{formatFileSize(file.size)}</p></div></div>
{!disabled ? (<Button variant={"ghost"} size={"sm"} onClick={(e) => { e.stopPropagation(); removeFile(index) }}><X className={"h-4 w-4"} /></Button>) : null}</div>))}</div>) : null}</div>
    ) }
  })
  return __vm.__jsx()
}

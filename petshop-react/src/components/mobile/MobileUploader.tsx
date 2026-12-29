import * as React from 'react'
import { Plus, X, RotateCw, FileText } from 'lucide-react'
import { cn } from '@/lib/utils'
import { toast } from 'sonner'

export interface MobileUploaderFileItem {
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

export interface MobileUploaderProps {
  value?: MobileUploaderFileItem[]
  modelValue?: MobileUploaderFileItem[]
  onChange?: (value: MobileUploaderFileItem[]) => void
  /** 对应 Vue emit('upload')：返回上传后的文件 URL 或 void */
  onUpload?: (file: File) => Promise<string | void>
  onDelete?: (item: MobileUploaderFileItem, index: number) => void
  onPreview?: (item: MobileUploaderFileItem, index: number) => void
  onOversize?: (file: File) => void
  onOvercount?: () => void
  multiple?: boolean
  maxCount?: number
  maxSize?: number
  accept?: string
  disabled?: boolean
  capture?: 'camera' | 'album' | ''
  showPreview?: boolean
  deletable?: boolean
  className?: string
}

const formatSize = (bytes: number): string => {
  if (bytes < 1024) return `${bytes}B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)}KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)}MB`
}

const generateId = (): string => `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`

/** 对应 Vue MobileUploader.vue：移动端图片/文件上传、预览、上传状态、失败重试、数量与大小限制 */
export const MobileUploader: React.FC<MobileUploaderProps> = ({
  value,
  modelValue,
  onChange,
  onUpload,
  onDelete,
  onPreview,
  onOversize,
  onOvercount,
  multiple = false,
  maxCount = 1,
  maxSize = 10 * 1024 * 1024,
  accept = 'image/*',
  disabled = false,
  capture = '',
  showPreview = true,
  deletable = true,
  className,
}) => {
  const inputRef = React.useRef<HTMLInputElement>(null)
  const [internalFiles, setInternalFiles] = React.useState<MobileUploaderFileItem[]>([])
  const controlled = value !== undefined || modelValue !== undefined
  const fileList = controlled ? (value ?? modelValue ?? []) : internalFiles
  const fileListRef = React.useRef(fileList)
  fileListRef.current = fileList

  const updateFiles = React.useCallback(
    (next: MobileUploaderFileItem[]) => {
      if (!controlled) setInternalFiles(next)
      onChange?.(next)
    },
    [controlled, onChange]
  )

  /** 函数式更新避免连续上传时基于过期数组计算 */
  const patchItem = React.useCallback(
    (id: string, patch: Partial<MobileUploaderFileItem>) => {
      const next = fileListRef.current.map((item) => (item.id === id ? { ...item, ...patch } : item))
      fileListRef.current = next
      updateFiles(next)
    },
    [updateFiles]
  )

  const uploadFile = React.useCallback(
    async (item: MobileUploaderFileItem) => {
      if (!item.file) return
      patchItem(item.id, { status: 'uploading', progress: 0 })
      try {
        const result = await onUpload?.(item.file)
        patchItem(item.id, {
          url: typeof result === 'string' ? result : item.url,
          status: 'done',
          progress: 100,
        })
      } catch (error) {
        patchItem(item.id, { status: 'failed' })
        toast.error(error instanceof Error ? error.message : '上传失败')
      }
    },
    [onUpload, patchItem]
  )

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const target = event.target
    const files = target.files
    if (!files || files.length === 0) return

    const newFiles = Array.from(files)
    if (multiple && fileListRef.current.length + newFiles.length > maxCount) {
      onOvercount?.()
      target.value = ''
      return
    }

    const next = [...fileListRef.current]
    for (const file of newFiles) {
      if (file.size > maxSize) {
        onOversize?.(file)
        continue
      }

      const item: MobileUploaderFileItem = {
        id: generateId(),
        name: file.name,
        size: file.size,
        type: file.type,
        file,
        status: 'pending',
        preview: file.type.startsWith('image/') ? URL.createObjectURL(file) : undefined,
      }

      if (!multiple) {
        next.splice(0, next.length, item)
      } else {
        next.push(item)
      }
      fileListRef.current = next
      updateFiles(next)
      await uploadFile(item)
    }

    target.value = ''
  }

  const handleDelete = (index: number) => {
    const item = fileListRef.current[index]
    if (!item) return
    if (item.preview) URL.revokeObjectURL(item.preview)
    onDelete?.(item, index)
    const next = fileListRef.current.filter((_, i) => i !== index)
    fileListRef.current = next
    updateFiles(next)
  }

  const handleRetry = (index: number) => {
    const item = fileListRef.current[index]
    if (item?.file) void uploadFile(item)
  }

  const showUploadButton = multiple ? fileList.length < maxCount : fileList.length === 0

  return (
    <div className={cn('mobile-uploader', className)}>
      <div className="flex flex-wrap gap-3">
        {fileList.map((item, index) => (
          <div
            key={item.id}
            className="relative w-[80px] h-[80px] rounded-lg overflow-hidden bg-muted"
          >
            {showPreview && item.preview ? (
              <img
                src={item.preview}
                alt={item.name}
                className="w-full h-full object-cover cursor-pointer"
                onClick={() => onPreview?.(item, index)}
              />
            ) : (
              <div
                className="w-full h-full flex items-center justify-center bg-muted cursor-pointer"
                onClick={() => onPreview?.(item, index)}
              >
                <FileText className="w-8 h-8 text-muted-foreground" />
              </div>
            )}

            {item.status === 'uploading' && (
              <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                <span className="text-white text-sm">{item.progress || 0}%</span>
              </div>
            )}

            {item.status === 'failed' && (
              <button
                type="button"
                aria-label={`重试上传 ${item.name}`}
                className="absolute inset-0 bg-destructive/80 flex items-center justify-center cursor-pointer"
                onClick={() => handleRetry(index)}
              >
                <RotateCw className="w-6 h-6 text-white" />
              </button>
            )}

            {deletable && !disabled && (
              <button
                type="button"
                aria-label={`删除 ${item.name}`}
                className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/60 flex items-center justify-center touch-manipulation"
                onClick={(event) => {
                  event.stopPropagation()
                  handleDelete(index)
                }}
              >
                <X className="w-3 h-3 text-white" />
              </button>
            )}

            {item.status === 'done' && (
              <div className="absolute bottom-0 left-0 right-0 bg-black/40 py-0.5">
                <p className="text-xs text-white truncate px-1 text-center">{item.name}</p>
              </div>
            )}
            {item.status === 'done' && <span className="sr-only">{formatSize(item.size)}</span>}
          </div>
        ))}

        {showUploadButton && (
          <button
            type="button"
            aria-label="选择上传文件"
            disabled={disabled}
            className={cn(
              'flex flex-col items-center justify-center',
              'w-[80px] h-[80px] rounded-lg border-2 border-dashed border-input',
              'bg-background hover:bg-accent/50 transition-colors touch-manipulation',
              disabled && 'opacity-50 cursor-not-allowed'
            )}
            onClick={() => { if (!disabled) inputRef.current?.click() }}
          >
            <Plus className="w-8 h-8 text-muted-foreground" />
          </button>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        capture={capture === 'camera' ? 'user' : undefined}
        className="hidden"
        disabled={disabled}
        onChange={handleFileChange}
      />
    </div>
  )
}

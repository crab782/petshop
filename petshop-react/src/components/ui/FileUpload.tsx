import * as React from 'react'
import { File as FileIcon, Upload, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { formatFileSize } from '@/utils/format'
import { Button } from './Button'

export interface FileUploadProps {
  value?: File | File[] | null
  modelValue?: File | File[] | null
  onChange?: (value: File | File[] | null) => void
  accept?: string
  multiple?: boolean
  maxSize?: number
  disabled?: boolean
  className?: string
}

/** 对应 Vue FileUpload.vue：拖拽/点击上传、大小过滤、文件列表移除，v-model → value + onChange */
const FileUpload = React.forwardRef<HTMLDivElement, FileUploadProps>(
  (
    {
      value,
      modelValue,
      onChange,
      accept = '*',
      multiple = false,
      maxSize = 10 * 1024 * 1024,
      disabled = false,
      className,
    },
    ref
  ) => {
    const [isDragging, setIsDragging] = React.useState(false)
    const [internalFiles, setInternalFiles] = React.useState<File[]>([])
    const inputRef = React.useRef<HTMLInputElement>(null)

    const controlled = value !== undefined || modelValue !== undefined
    const current = value ?? modelValue
    const uploadedFiles: File[] = React.useMemo(() => {
      if (controlled) {
        if (Array.isArray(current)) return current
        return current ? [current] : []
      }
      return internalFiles
    }, [controlled, current, internalFiles])

    const emitFiles = React.useCallback((files: File[]) => {
      const result = multiple ? files : (files[0] || null)
      if (!controlled) setInternalFiles(files)
      onChange?.(result)
    }, [controlled, multiple, onChange])

    const handleFiles = React.useCallback((files: File[]) => {
      const validFiles = files.filter((file) => {
        if (file.size > maxSize) {
          console.error(`File ${file.name} exceeds max size of ${maxSize} bytes`)
          return false
        }
        return true
      })
      const next = multiple ? [...uploadedFiles, ...validFiles] : (validFiles[0] ? [validFiles[0]] : [])
      emitFiles(next)
    }, [maxSize, multiple, uploadedFiles, emitFiles])

    const handleDragOver = (event: React.DragEvent) => {
      event.preventDefault()
      if (!disabled) setIsDragging(true)
    }

    const handleDragLeave = (event: React.DragEvent) => {
      event.preventDefault()
      setIsDragging(false)
    }

    const handleDrop = (event: React.DragEvent) => {
      event.preventDefault()
      setIsDragging(false)
      if (disabled || !event.dataTransfer?.files) return
      handleFiles(Array.from(event.dataTransfer.files))
    }

    const removeFile = (index: number) => {
      const next = uploadedFiles.filter((_, i) => i !== index)
      emitFiles(next)
    }

    return (
      <div ref={ref} className={cn('w-full', className)}>
        <div
          className={cn(
            'relative flex flex-col items-center justify-center rounded-lg border-2 border-dashed p-8 text-center transition-colors',
            isDragging ? 'border-primary bg-primary/5' : 'border-border',
            disabled && 'cursor-not-allowed opacity-50'
          )}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => { if (!disabled) inputRef.current?.click() }}
        >
          <input
            ref={inputRef}
            type="file"
            accept={accept}
            multiple={multiple}
            disabled={disabled}
            className="hidden"
            onChange={(event) => {
              const files = event.target.files
              if (files) handleFiles(Array.from(files))
              event.target.value = ''
            }}
          />
          <Upload className="h-10 w-10 text-muted-foreground" />
          <p className="mt-2 text-sm text-muted-foreground">拖拽文件到此处或点击上传</p>
          <p className="mt-1 text-xs text-muted-foreground">
            支持的文件类型：{accept === '*' ? '所有文件' : accept}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            最大文件大小：{formatFileSize(maxSize)}
          </p>
        </div>

        {uploadedFiles.length > 0 && (
          <div className="mt-4 space-y-2">
            {uploadedFiles.map((file, index) => (
              <div
                key={`${file.name}-${index}`}
                className="flex items-center justify-between rounded-md border bg-muted p-3"
              >
                <div className="flex items-center gap-3">
                  <FileIcon className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium">{file.name}</p>
                    <p className="text-xs text-muted-foreground">{formatFileSize(file.size)}</p>
                  </div>
                </div>
                {!disabled && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={(event) => {
                      event.stopPropagation()
                      removeFile(index)
                    }}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    )
  }
)
FileUpload.displayName = 'FileUpload'

export { FileUpload }

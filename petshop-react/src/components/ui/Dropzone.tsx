import { useCallback, useState } from 'react'
import { useDropzone, type DropzoneOptions } from 'react-dropzone'
import { Upload, File, X } from 'lucide-react'
import { Button } from './Button'

interface DropzoneProps extends DropzoneOptions {
  children?: React.ReactNode
  onDrop: (files: File[]) => void
  onRemove?: (index: number) => void
  uploadedFiles?: File[]
  className?: string
}

export const Dropzone = ({
  children,
  onDrop,
  onRemove,
  uploadedFiles,
  className = '',
  ...dropzoneOptions
}: DropzoneProps) => {
  const [previewFiles, setPreviewFiles] = useState<File[]>([])

  const onDropCallback = useCallback((acceptedFiles: File[]) => {
    setPreviewFiles(prev => [...prev, ...acceptedFiles])
    onDrop(acceptedFiles)
  }, [onDrop])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop: onDropCallback,
    ...dropzoneOptions
  })

  const handleRemoveFile = (index: number) => {
    setPreviewFiles(prev => prev.filter((_, i) => i !== index))
    onRemove?.(index)
  }

  return (
    <div className={className}>
      <div
        {...getRootProps()}
        className={`border-2 border-dashed rounded-md p-6 cursor-pointer transition-colors ${
          isDragActive
            ? 'border-primary bg-primary/5'
            : 'border-muted-foreground/25 hover:border-primary/50'
        }`}
      >
        <input {...getInputProps()} />
        {children || (
          <div className="flex flex-col items-center justify-center">
            <Upload className="w-8 h-8 text-muted-foreground mb-2" />
            <p className="text-sm text-muted-foreground">
              {isDragActive ? '释放文件以上传' : '点击或拖拽文件到此处上传'}
            </p>
          </div>
        )}
      </div>
      {previewFiles.length > 0 && (
        <div className="space-y-2 mt-2">
          {previewFiles.map((file, index) => (
            <div
              key={index}
              className="flex items-center justify-between p-2 bg-muted rounded-md"
            >
              <div className="flex items-center gap-2">
                <File className="w-4 h-4 text-muted-foreground" />
                <span className="text-sm truncate max-w-[300px]">{file.name}</span>
                <span className="text-xs text-muted-foreground">
                  ({(file.size / 1024).toFixed(1)} KB)
                </span>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => handleRemoveFile(index)}
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

import * as React from 'react'
import { toast } from 'sonner'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '../ui/Dialog'
import DocumentPreview from './DocumentPreview'
import { createPreview, type DocumentPreviewRequest, type DocumentPreviewResponse } from '@/api/document-preview'

export interface DocumentPreviewDialogProps {
  open: boolean
  modelValue?: boolean
  onOpenChange?: (open: boolean) => void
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
  fullscreen?: boolean
  onDownload?: () => void
  onPrint?: () => void
  onClose?: () => void
}

/** 对应 Vue DocumentPreviewDialog.vue：v-model → open + onOpenChange，watch(visible) → useEffect */
export function DocumentPreviewDialog({
  open,
  modelValue,
  onOpenChange,
  documentId,
  documentType,
  filePath,
  fileName,
  userId,
  userType,
  userName,
  watermarkText,
  allowDownload = false,
  allowPrint = false,
  fullscreen = false,
  onDownload,
  onPrint,
  onClose,
}: DocumentPreviewDialogProps) {
  const visible = open ?? modelValue ?? false
  const [previewId, setPreviewId] = React.useState<number | null>(null)
  const [previewToken, setPreviewToken] = React.useState('')
  const [loading, setLoading] = React.useState(false)

  const setVisible = React.useCallback((next: boolean) => {
    onOpenChange?.(next)
    if (!next) onClose?.()
  }, [onOpenChange, onClose])

  const initPreview = React.useCallback(async () => {
    if (!documentId || !documentType || !filePath || !fileName) {
      toast.warning('缺少必要的文档信息')
      return
    }

    setLoading(true)
    try {
      const request: DocumentPreviewRequest = {
        documentId,
        documentType,
        filePath,
        originalFileName: fileName,
        watermarkText,
        allowDownload,
        allowPrint,
        generateThumbnail: true,
        thumbnailResolutions: ['small', 'medium'],
      }
      const response: DocumentPreviewResponse = await createPreview(request)
      setPreviewId(response.previewId)
      setPreviewToken(response.previewToken)
    } catch (error: any) {
      toast.error(error?.message || '创建预览失败')
      setVisible(false)
    } finally {
      setLoading(false)
    }
  }, [documentId, documentType, filePath, fileName, watermarkText, allowDownload, allowPrint, setVisible])

  React.useEffect(() => {
    if (visible && !previewId && !loading) {
      void initPreview()
    }
    if (!visible) {
      setPreviewId(null)
      setPreviewToken('')
    }
  }, [visible, previewId, loading, initPreview])

  const handleClose = () => {
    setVisible(false)
    setPreviewId(null)
    setPreviewToken('')
  }

  return (
    <Dialog open={visible} onOpenChange={setVisible}>
      <DialogContent
        className={fullscreen ? 'p-0 gap-0 max-w-full w-full h-screen' : 'p-0 gap-0 max-w-[90vw] h-[80vh]'}
        onInteractOutside={(event) => event.preventDefault()}
      >
        <DialogHeader className="sr-only">
          <DialogTitle>{fileName || '文档预览'}</DialogTitle>
          <DialogDescription>文档预览内容</DialogDescription>
        </DialogHeader>
        {previewId && previewToken ? (
          <DocumentPreview
            previewId={previewId}
            previewToken={previewToken}
            userId={userId}
            userType={userType}
            userName={userName}
            onClose={handleClose}
            onDownload={onDownload}
            onPrint={onPrint}
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
            正在准备预览...
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}

export default DocumentPreviewDialog

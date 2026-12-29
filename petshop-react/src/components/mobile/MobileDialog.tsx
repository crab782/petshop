import * as React from 'react'
import { cn } from '@/lib/utils'

export interface MobileDialogProps {
  /** Vue v-model:visible 对应 visible + onVisibleChange */
  visible?: boolean
  /** open + onOpenChange 别名 */
  open?: boolean
  onVisibleChange?: (visible: boolean) => void
  onOpenChange?: (open: boolean) => void
  onConfirm?: () => void
  onCancel?: () => void
  onClose?: () => void
  title?: string
  content?: string
  showConfirm?: boolean
  showCancel?: boolean
  confirmText?: string
  cancelText?: string
  closeOnClickOverlay?: boolean
  swipeToClose?: boolean
  position?: 'center' | 'bottom'
  children?: React.ReactNode
}

/** 对应 Vue MobileDialog.vue：visible/confirm/cancel/close、底部滑动关闭与 body 滚动锁定 */
export const MobileDialog = ({
  visible,
  open,
  onVisibleChange,
  onOpenChange,
  onConfirm,
  onCancel,
  onClose,
  title = '',
  content = '',
  showConfirm = true,
  showCancel = true,
  confirmText = '确定',
  cancelText = '取消',
  closeOnClickOverlay = true,
  swipeToClose = true,
  position = 'center',
  children,
}: MobileDialogProps) => {
  const isVisible = visible ?? open ?? false
  const [isDragging, setIsDragging] = React.useState(false)
  const [dragOffset, setDragOffset] = React.useState(0)
  const startY = React.useRef(0)

  const close = React.useCallback(() => {
    onVisibleChange?.(false)
    onOpenChange?.(false)
    onClose?.()
  }, [onVisibleChange, onOpenChange, onClose])

  React.useEffect(() => {
    if (!isVisible) return
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previous
    }
  }, [isVisible])

  const handleTouchStart = (event: React.TouchEvent) => {
    if (!swipeToClose || position !== 'bottom') return
    setIsDragging(true)
    startY.current = event.touches[0]?.clientY ?? 0
  }

  const handleTouchMove = (event: React.TouchEvent) => {
    if (!isDragging) return
    const currentY = event.touches[0]?.clientY ?? startY.current
    setDragOffset(currentY - startY.current)
  }

  const handleTouchEnd = () => {
    if (!isDragging) return
    if (dragOffset > 100) close()
    setIsDragging(false)
    setDragOffset(0)
  }

  const handleConfirm = () => {
    onConfirm?.()
    close()
  }

  const handleCancel = () => {
    onCancel?.()
    close()
  }

  const transformStyle =
    position === 'bottom' && isDragging
      ? { transform: `translateY(${Math.max(0, dragOffset)}px)` }
      : undefined

  return (
    <div className="mobile-dialog">
      <div
        className={cn(
          'fixed inset-0 bg-black/50 z-50 transition-opacity duration-300',
          isVisible ? 'opacity-100' : 'opacity-0 pointer-events-none'
        )}
        onClick={() => {
          if (closeOnClickOverlay) close()
        }}
      />

      <div
        className={cn(
          'fixed z-50 bg-background rounded-xl overflow-hidden shadow-lg transition-all duration-300',
          position === 'center'
            ? cn(
                'left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[85%] max-w-[320px]',
                isVisible ? 'opacity-100 scale-100' : 'opacity-0 scale-95 pointer-events-none'
              )
            : cn(
                'bottom-0 left-0 right-0 rounded-b-none rounded-t-2xl',
                isVisible ? 'translate-y-0' : 'translate-y-full'
              )
        )}
        style={transformStyle}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        {position === 'bottom' && (
          <div className="flex justify-center pt-3 pb-1">
            <div className="w-10 h-1 rounded-full bg-muted" />
          </div>
        )}

        {title && (
          <div className="px-6 py-4 text-center border-b border-border">
            <h3 className="text-lg font-medium text-foreground">{title}</h3>
          </div>
        )}

        <div className="px-6 py-4">
          {children ?? (
            content && (
              <p className="text-base text-muted-foreground text-center leading-relaxed">{content}</p>
            )
          )}
        </div>

        {(showConfirm || showCancel) && (
          <div className="flex border-t border-border">
            {showCancel && (
              <button
                type="button"
                className="flex-1 py-4 text-base text-muted-foreground active:bg-accent/50 transition-colors touch-manipulation border-r border-border"
                onClick={handleCancel}
              >
                {cancelText}
              </button>
            )}
            {showConfirm && (
              <button
                type="button"
                className="flex-1 py-4 text-base text-primary font-medium active:bg-accent/50 transition-colors touch-manipulation"
                onClick={handleConfirm}
              >
                {confirmText}
              </button>
            )}
          </div>
        )}

        {position === 'bottom' && <div className="h-[env(safe-area-inset-bottom)]" />}
      </div>
    </div>
  )
}

export default MobileDialog

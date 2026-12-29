import * as React from 'react'
import { createPortal } from 'react-dom'
import { cn } from '@/lib/utils'

export type MobileDrawerPosition = 'left' | 'right' | 'top' | 'bottom'

export interface MobileDrawerProps {
  /** Vue v-model:visible 对应 visible + onVisibleChange */
  visible?: boolean
  open?: boolean
  onVisibleChange?: (visible: boolean) => void
  onOpenChange?: (open: boolean) => void
  onOpen?: () => void
  onClose?: () => void
  position?: MobileDrawerPosition
  width?: string
  height?: string
  showMask?: boolean
  closable?: boolean
  maskClosable?: boolean
  zIndex?: number
  children?: React.ReactNode
}

const positionClasses: Record<MobileDrawerPosition, string> = {
  left: 'left-0 top-0',
  right: 'right-0 top-0',
  top: 'left-0 top-0',
  bottom: 'left-0 bottom-0',
}

const hiddenClasses: Record<MobileDrawerPosition, string> = {
  left: '-translate-x-full',
  right: 'translate-x-full',
  top: '-translate-y-full',
  bottom: 'translate-y-full',
}

/** 对应 Vue MobileDrawer.vue：Teleport → createPortal，触摸滑动关闭，body 滚动锁定 */
export const MobileDrawer = ({
  visible,
  open,
  onVisibleChange,
  onOpenChange,
  onOpen,
  onClose,
  position = 'left',
  width = '280px',
  height = '100vh',
  showMask = true,
  closable = true,
  maskClosable = true,
  zIndex = 1000,
  children,
}: MobileDrawerProps) => {
  const isVisible = visible ?? open ?? false
  const touchStart = React.useRef({ x: 0, y: 0, dragging: false })

  const close = React.useCallback(() => {
    onVisibleChange?.(false)
    onOpenChange?.(false)
    onClose?.()
  }, [onVisibleChange, onOpenChange, onClose])

  React.useEffect(() => {
    if (!isVisible) return
    onOpen?.()
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previous
    }
    // onOpen 仅在打开状态变化时触发
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isVisible])

  const handleTouchStart = (event: React.TouchEvent) => {
    const touch = event.touches[0]
    if (!touch) return
    touchStart.current = { x: touch.clientX, y: touch.clientY, dragging: true }
  }

  const handleTouchMove = (event: React.TouchEvent) => {
    if (!touchStart.current.dragging) return
    const touch = event.touches[0]
    if (!touch) return
    const diffX = touch.clientX - touchStart.current.x
    const diffY = touch.clientY - touchStart.current.y
    const shouldClose =
      (position === 'left' && diffX < -50) ||
      (position === 'right' && diffX > 50) ||
      (position === 'top' && diffY < -50) ||
      (position === 'bottom' && diffY > 50)
    if (shouldClose) {
      touchStart.current.dragging = false
      close()
    }
  }

  const handleTouchEnd = () => {
    touchStart.current.dragging = false
  }

  const drawerStyle: React.CSSProperties = {
    zIndex,
    ...(position === 'left' || position === 'right'
      ? { width, height: '100vh' }
      : { width: '100vw', height }),
  }

  return createPortal(
    <>
      {showMask && (
        <div
          className={cn(
            'fixed inset-0 bg-black/50 transition-opacity duration-300',
            isVisible ? 'opacity-100' : 'opacity-0 pointer-events-none'
          )}
          style={{ zIndex }}
          onClick={() => {
            if (maskClosable) close()
          }}
        />
      )}

      <aside
        className={cn(
          'fixed bg-background shadow-xl transition-transform duration-300 ease-in-out dark:bg-background',
          positionClasses[position],
          isVisible ? 'translate-x-0 translate-y-0' : hiddenClasses[position]
        )}
        style={drawerStyle}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        <div className="h-full overflow-y-auto">{children}</div>

        {closable && (
          <button
            type="button"
            onClick={close}
            className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-full hover:bg-accent transition-colors"
            aria-label="关闭"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        )}
      </aside>
    </>,
    document.body
  )
}

export default MobileDrawer

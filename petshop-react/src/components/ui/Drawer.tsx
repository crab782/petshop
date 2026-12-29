import * as React from 'react'
import * as DialogPrimitive from '@radix-ui/react-dialog'
import { X } from 'lucide-react'
import { cn } from '@/lib/utils'

export type DrawerPlacement = 'left' | 'right' | 'top' | 'bottom'

export interface DrawerProps {
  open?: boolean
  /** Vue MobileDrawer v-model:visible 兼容别名 */
  visible?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  onOpen?: () => void
  onClose?: () => void
  placement?: DrawerPlacement
  position?: DrawerPlacement
  width?: string
  height?: string
  showMask?: boolean
  closable?: boolean
  maskClosable?: boolean
  closeOnPressEscape?: boolean
  zIndex?: number
  title?: React.ReactNode
  footer?: React.ReactNode
  className?: string
  contentClassName?: string
  children?: React.ReactNode
}

const placementClasses: Record<DrawerPlacement, string> = {
  left: 'left-0 top-0 h-full',
  right: 'right-0 top-0 h-full',
  top: 'left-0 top-0 w-full',
  bottom: 'left-0 bottom-0 w-full',
}

/**
 * 对应 Vue MobileDrawer.vue 与 OaMessageCenter 抽屉：
 * Radix Dialog + Teleport(createPortal) + 触摸滑动关闭 + body 滚动锁定。
 */
export const Drawer = React.forwardRef<HTMLDivElement, DrawerProps>(
  (
    {
      open,
      visible,
      defaultOpen = false,
      onOpenChange,
      onOpen,
      onClose,
      placement,
      position,
      width = '280px',
      height = '100vh',
      showMask = true,
      closable = true,
      maskClosable = true,
      closeOnPressEscape = true,
      zIndex = 1000,
      title,
      footer,
      className,
      contentClassName,
      children,
    },
    ref
  ) => {
    const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen)
    const isControlled = open !== undefined || visible !== undefined
    const currentOpen = open ?? visible ?? uncontrolledOpen
    const side: DrawerPlacement = placement || position || 'left'

    const touchStart = React.useRef({ x: 0, y: 0, dragging: false })
    const previousOverflow = React.useRef<string | null>(null)

    const handleOpenChange = React.useCallback(
      (next: boolean) => {
        if (!isControlled) setUncontrolledOpen(next)
        onOpenChange?.(next)
        if (!next) onClose?.()
      },
      [isControlled, onOpenChange, onClose]
    )

    React.useEffect(() => {
      if (!currentOpen) return
      onOpen?.()
      previousOverflow.current = document.body.style.overflow
      document.body.style.overflow = 'hidden'
      return () => {
        document.body.style.overflow = previousOverflow.current ?? ''
      }
      // onOpen 仅在打开状态变化时触发
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [currentOpen])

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
        (side === 'left' && diffX < -50) ||
        (side === 'right' && diffX > 50) ||
        (side === 'top' && diffY < -50) ||
        (side === 'bottom' && diffY > 50)
      if (shouldClose) {
        touchStart.current.dragging = false
        handleOpenChange(false)
      }
    }

    const handleTouchEnd = () => {
      touchStart.current.dragging = false
    }

    const sizeStyle: React.CSSProperties = {
      zIndex,
      ...(side === 'left' || side === 'right'
        ? { width, height: '100vh' }
        : { width: '100vw', height }),
    }

    return (
      <DialogPrimitive.Root open={currentOpen} onOpenChange={handleOpenChange}>
        <DialogPrimitive.Portal container={typeof document !== 'undefined' ? document.body : undefined}>
          {showMask && (
            <DialogPrimitive.Overlay
              style={{ zIndex: zIndex - 1 }}
              className={cn(
                'fixed inset-0 bg-black/50 transition-opacity duration-300',
                className
              )}
            />
          )}
          <DialogPrimitive.Content
            ref={ref}
            style={sizeStyle}
            onInteractOutside={(event) => {
              if (!showMask || !maskClosable) event.preventDefault()
            }}
            onEscapeKeyDown={(event) => {
              if (!closeOnPressEscape) event.preventDefault()
            }}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
            className={cn(
              'fixed bg-background shadow-xl transition-transform duration-300 ease-in-out outline-none',
              placementClasses[side],
              contentClassName
            )}
          >
            {title ? (
              <DialogPrimitive.Title className="text-lg font-semibold px-6 pt-6 pb-2">
                {title}
              </DialogPrimitive.Title>
            ) : (
              <DialogPrimitive.Title className="sr-only">抽屉</DialogPrimitive.Title>
            )}
            <DialogPrimitive.Description className="sr-only">抽屉内容</DialogPrimitive.Description>

            <div className="h-full overflow-y-auto">{children}</div>

            {footer && <div className="border-t px-6 py-4">{footer}</div>}

            {closable && (
              <DialogPrimitive.Close
                type="button"
                aria-label="关闭"
                className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-full hover:bg-accent transition-colors"
              >
                <X className="w-5 h-5" />
              </DialogPrimitive.Close>
            )}
          </DialogPrimitive.Content>
        </DialogPrimitive.Portal>
      </DialogPrimitive.Root>
    )
  }
)
Drawer.displayName = 'Drawer'

export const DrawerHeader = ({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
  <div className={cn('flex flex-col space-y-1.5 p-6', className)} {...props} />
)

export const DrawerFooter = ({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
  <div className={cn('flex justify-end gap-2 p-6 pt-0', className)} {...props} />
)

export default Drawer

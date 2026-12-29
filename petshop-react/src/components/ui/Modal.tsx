import * as React from 'react'
import * as DialogPrimitive from '@radix-ui/react-dialog'
import { X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from './Button'

export interface ModalProps {
  /** 受控打开状态（与 Vue Dialog :open / React onOpenChange 对齐） */
  open?: boolean
  /** Ant Design 兼容别名 */
  visible?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** 用户点击遮罩、ESC、关闭按钮或取消按钮时触发 */
  onCancel?: () => void
  /** 点击确定按钮时触发；返回 Promise 时自动进入 loading 并在完成后关闭 */
  onOk?: () => boolean | void | Promise<boolean | void>
  /** 关闭动画结束后触发，可用于重置表单状态 */
  afterClose?: () => void
  title?: React.ReactNode
  /** 传 null 隐藏默认底部按钮 */
  footer?: React.ReactNode | null
  width?: number | string
  className?: string
  contentClassName?: string
  closable?: boolean
  maskClosable?: boolean
  closeOnPressEscape?: boolean
  destroyOnClose?: boolean
  confirmLoading?: boolean
  okText?: React.ReactNode
  cancelText?: React.ReactNode
  okButtonProps?: React.ButtonHTMLAttributes<HTMLButtonElement>
  cancelButtonProps?: React.ButtonHTMLAttributes<HTMLButtonElement>
  children?: React.ReactNode
}

/**
 * 统一 Modal：基于 Radix Dialog 实现，兼容 Vue Dialog v-model:open 与 AntD Modal API。
 */
export const Modal = React.forwardRef<HTMLDivElement, ModalProps>(
  (
    {
      open,
      visible,
      defaultOpen = false,
      onOpenChange,
      onCancel,
      onOk,
      afterClose,
      title,
      footer,
      width = 520,
      className,
      contentClassName,
      closable = true,
      maskClosable = true,
      closeOnPressEscape = true,
      destroyOnClose = true,
      confirmLoading,
      okText = '确定',
      cancelText = '取消',
      okButtonProps,
      cancelButtonProps,
      children,
    },
    ref
  ) => {
    const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen)
    const isControlled = open !== undefined || visible !== undefined
    const currentOpen = open ?? visible ?? uncontrolledOpen
    const [asyncLoading, setAsyncLoading] = React.useState(false)
    const loading = confirmLoading ?? asyncLoading
    const mountedRef = React.useRef(true)
    const currentOpenRef = React.useRef(currentOpen)
    currentOpenRef.current = currentOpen

    React.useEffect(() => {
      mountedRef.current = true
      return () => {
        mountedRef.current = false
      }
    }, [])

    const emitClose = React.useCallback(
      (notifyCancel: boolean) => {
        if (!currentOpenRef.current) return
        if (!isControlled) setUncontrolledOpen(false)
        onOpenChange?.(false)
        if (notifyCancel) onCancel?.()
        afterClose?.()
      },
      [isControlled, onOpenChange, onCancel, afterClose]
    )

    const handleOpenChange = React.useCallback(
      (next: boolean) => {
        if (!next) {
          emitClose(true)
          return
        }
        if (!isControlled) setUncontrolledOpen(true)
        onOpenChange?.(true)
      },
      [isControlled, onOpenChange, emitClose]
    )

    const handleOk = async () => {
      if (loading) return
      try {
        const result = onOk?.()
        if (result === false) return
        if (result && typeof (result as Promise<any>).then === 'function') {
          if (mountedRef.current) setAsyncLoading(true)
          const resolved = await result
          if (!mountedRef.current) return
          if (resolved === false) return
        }
        emitClose(false)
      } finally {
        if (mountedRef.current) setAsyncLoading(false)
      }
    }

    const widthStyle = React.useMemo(
      () => ({
        width: typeof width === 'number' ? `${width}px` : width,
        maxWidth: 'calc(100vw - 2rem)',
      }),
      [width]
    )

    return (
      <DialogPrimitive.Root open={currentOpen} onOpenChange={handleOpenChange}>
        <DialogPrimitive.Portal>
          <DialogPrimitive.Overlay
            className={cn(
              'fixed inset-0 z-50 bg-black/50 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0',
              className
            )}
          />
          <DialogPrimitive.Content
            ref={ref}
            style={widthStyle}
            onInteractOutside={(event) => {
              if (!maskClosable) event.preventDefault()
            }}
            onEscapeKeyDown={(event) => {
              if (!closeOnPressEscape) event.preventDefault()
            }}
            className={cn(
              'fixed left-[50%] top-[50%] z-50 grid max-h-[85vh] translate-x-[-50%] translate-y-[-50%] gap-4 overflow-y-auto rounded-lg border bg-background p-6 shadow-lg duration-200 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95',
              contentClassName
            )}
          >
            {(title || closable) && (
              <div className="flex items-start justify-between gap-4">
                {title ? (
                  <DialogPrimitive.Title className="text-lg font-semibold leading-none tracking-tight">
                    {title}
                  </DialogPrimitive.Title>
                ) : (
                  <DialogPrimitive.Title className="sr-only">对话框</DialogPrimitive.Title>
                )}
                {closable && (
                  <DialogPrimitive.Close
                    type="button"
                    aria-label="关闭"
                    className="rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
                  >
                    <X className="h-4 w-4" />
                  </DialogPrimitive.Close>
                )}
              </div>
            )}
            <DialogPrimitive.Description className="sr-only">对话框内容</DialogPrimitive.Description>

            {!destroyOnClose || currentOpen ? (
              <React.Fragment key={currentOpen ? 'modal-open' : 'modal-closed'}>
                {children}
              </React.Fragment>
            ) : null}

            {footer !== null && (
              <div className="flex justify-end gap-2">
                {footer ?? (
                  <>
                    <Button variant="outline" onClick={() => handleOpenChange(false)} {...cancelButtonProps}>
                      {cancelText}
                    </Button>
                    <Button loading={loading} onClick={handleOk} {...okButtonProps}>
                      {okText}
                    </Button>
                  </>
                )}
              </div>
            )}
          </DialogPrimitive.Content>
        </DialogPrimitive.Portal>
      </DialogPrimitive.Root>
    )
  }
)
Modal.displayName = 'Modal'

export default Modal

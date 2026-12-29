import * as React from 'react'
import * as PopoverPrimitive from '@radix-ui/react-popover'
import { cn } from '@/lib/utils'

interface PopoverCloseContextValue {
  close: () => void
}

const PopoverCloseContext = React.createContext<PopoverCloseContextValue | null>(null)

export interface PopoverProps extends PopoverPrimitive.PopoverProps {}

/** 受控/非受控打开关闭，并向内部表单提供 close 回调 */
const Popover = ({ children, defaultOpen, open, onOpenChange, ...props }: PopoverProps) => {
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen ?? false)
  const isControlled = open !== undefined
  const currentOpen = isControlled ? open : uncontrolledOpen

  const handleOpenChange = React.useCallback(
    (next: boolean) => {
      if (!isControlled) setUncontrolledOpen(next)
      onOpenChange?.(next)
    },
    [isControlled, onOpenChange]
  )

  const close = React.useCallback(() => handleOpenChange(false), [handleOpenChange])

  return (
    <PopoverCloseContext.Provider value={{ close }}>
      <PopoverPrimitive.Root {...props} defaultOpen={defaultOpen} open={currentOpen} onOpenChange={handleOpenChange}>
        {children}
      </PopoverPrimitive.Root>
    </PopoverCloseContext.Provider>
  )
}
Popover.displayName = 'Popover'

const PopoverTrigger = PopoverPrimitive.Trigger
const PopoverAnchor = PopoverPrimitive.Anchor
const PopoverClose = PopoverPrimitive.Close

export interface PopoverContentProps
  extends Omit<React.ComponentPropsWithoutRef<typeof PopoverPrimitive.Content>, 'children'> {
  /** 支持 render prop，将关闭回调传给表单等内部内容 */
  children?: React.ReactNode | ((context: { close: () => void }) => React.ReactNode)
}

const PopoverContent = React.forwardRef<
  React.ElementRef<typeof PopoverPrimitive.Content>,
  PopoverContentProps
>(({ className, align = 'center', sideOffset = 4, children, ...props }, ref) => {
  const closeContext = React.useContext(PopoverCloseContext)
  const close = closeContext?.close ?? (() => {})

  return (
    <PopoverPrimitive.Portal>
      <PopoverPrimitive.Content
        ref={ref}
        align={align}
        sideOffset={sideOffset}
        className={cn(
          'z-50 w-72 rounded-md border bg-popover p-4 text-popover-foreground shadow-md outline-none data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95',
          className
        )}
        {...props}
      >
        {typeof children === 'function' ? children({ close }) : children}
      </PopoverPrimitive.Content>
    </PopoverPrimitive.Portal>
  )
})
PopoverContent.displayName = PopoverPrimitive.Content.displayName

export { Popover, PopoverTrigger, PopoverContent, PopoverAnchor, PopoverClose }

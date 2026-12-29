import * as React from 'react'
import { cn } from '@/lib/utils'
import { Dialog, DialogContent, DialogHeader, DialogFooter, DialogTitle, DialogDescription } from './Dialog'
import { Button, type ButtonProps } from './Button'

interface AlertDialogContextValue {
  open: boolean
  setOpen: (open: boolean) => void
}

const AlertDialogContext = React.createContext<AlertDialogContextValue | null>(null)

export interface AlertDialogProps {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  children?: React.ReactNode
}

/** 对应 Vue AlertDialog.vue：provide('alertDialogOpen'/'alertDialogSetOpen') → Context */
function AlertDialog({ open, defaultOpen = false, onOpenChange, children }: AlertDialogProps) {
  const [internalOpen, setInternalOpen] = React.useState(defaultOpen)
  const isControlled = open !== undefined
  const currentOpen = isControlled ? open : internalOpen

  const setOpen = React.useCallback((next: boolean) => {
    if (!isControlled) setInternalOpen(next)
    onOpenChange?.(next)
  }, [isControlled, onOpenChange])

  const context = React.useMemo(
    () => ({ open: currentOpen, setOpen }),
    [currentOpen, setOpen]
  )

  return (
    <AlertDialogContext.Provider value={context}>
      <Dialog open={currentOpen} onOpenChange={setOpen}>
        {children}
      </Dialog>
    </AlertDialogContext.Provider>
  )
}

const AlertDialogContent = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <DialogContent
      ref={ref}
      className={cn('sm:max-w-[425px]', className)}
      onInteractOutside={(event) => event.preventDefault()}
      {...props}
    />
  )
)
AlertDialogContent.displayName = 'AlertDialogContent'

function AlertDialogHeader({ className, children, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <DialogHeader className={className} {...props}>
      <DialogTitle>{children}</DialogTitle>
    </DialogHeader>
  )
}

function AlertDialogFooter(props: React.HTMLAttributes<HTMLDivElement>) {
  return <DialogFooter {...props} />
}

function AlertDialogTitle(props: React.HTMLAttributes<HTMLHeadingElement>) {
  return <DialogTitle {...props} />
}

function AlertDialogDescription(props: React.HTMLAttributes<HTMLParagraphElement>) {
  return <DialogDescription className={cn('text-sm text-muted-foreground', props.className)} {...props} />
}

function AlertDialogAction({ onClick, ...props }: ButtonProps) {
  const context = React.useContext(AlertDialogContext)
  return (
    <Button
      {...props}
      onClick={(event) => {
        onClick?.(event)
        context?.setOpen(false)
      }}
    />
  )
}

function AlertDialogCancel({ onClick, ...props }: ButtonProps) {
  const context = React.useContext(AlertDialogContext)
  return (
    <Button
      variant="outline"
      {...props}
      onClick={(event) => {
        onClick?.(event)
        context?.setOpen(false)
      }}
    />
  )
}

export {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
}

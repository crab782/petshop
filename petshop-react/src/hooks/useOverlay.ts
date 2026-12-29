import { useCallback, useState } from 'react'

export interface UseOverlayOptions<TData = unknown> {
  defaultOpen?: boolean
  initialData?: TData
  onOpen?: (data?: TData) => void
  onClose?: () => void
  /** 关闭时清空携带的数据（默认 true，等价于 Vue 弹窗关闭时 resetForm） */
  resetDataOnClose?: boolean
}

/**
 * 对应 Vue 弹窗常见模式：
 * const visible = ref(false)
 * const formData = reactive({})
 * const openDialog = (row) => { Object.assign(formData, row); visible.value = true }
 * const closeDialog = () => { visible.value = false; resetForm() }
 */
export function useOverlay<TData = unknown>(options: UseOverlayOptions<TData> = {}) {
  const {
    defaultOpen = false,
    initialData,
    onOpen,
    onClose,
    resetDataOnClose = true,
  } = options

  const [open, setOpen] = useState(defaultOpen)
  const [data, setData] = useState<TData | undefined>(initialData)

  const openOverlay = useCallback(
    (nextData?: TData) => {
      if (nextData !== undefined) setData(nextData)
      setOpen(true)
      onOpen?.(nextData)
    },
    [onOpen]
  )

  const closeOverlay = useCallback(() => {
    setOpen(false)
    if (resetDataOnClose) setData(undefined)
    onClose?.()
  }, [onClose, resetDataOnClose])

  const toggleOverlay = useCallback(
    (nextData?: TData) => {
      if (open) closeOverlay()
      else openOverlay(nextData)
    },
    [open, closeOverlay, openOverlay]
  )

  const onOpenChange = useCallback(
    (next: boolean) => {
      if (next) openOverlay()
      else closeOverlay()
    },
    [openOverlay, closeOverlay]
  )

  return {
    open,
    data,
    setData,
    openOverlay,
    closeOverlay,
    toggleOverlay,
    onOpenChange,
  }
}

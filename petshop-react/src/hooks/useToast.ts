import { useCallback, useSyncExternalStore } from 'react'

export type ToastType = 'success' | 'error' | 'warning' | 'info'

export interface ToastOptions {
  id: number
  message: string
  type: ToastType
  duration?: number
}

interface UseToastReturn {
  toasts: ToastOptions[]
  success: (message: string, duration?: number) => void
  error: (message: string, duration?: number) => void
  warning: (message: string, duration?: number) => void
  info: (message: string, duration?: number) => void
  removeToast: (id: number) => void
}

/**
 * 对应 Vue useToast：模块级共享 toasts 状态，所有调用 useToast() 的组件共享同一队列。
 * React 侧使用 useSyncExternalStore 订阅外部 store，避免各组件实例各自持有一份副本。
 */
let toasts: ToastOptions[] = []
let toastId = 0
const listeners = new Set<() => void>()
const timers = new Map<number, ReturnType<typeof setTimeout>>()

function emit(): void {
  listeners.forEach((listener) => listener())
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

function getSnapshot(): ToastOptions[] {
  return toasts
}

function removeToast(id: number): void {
  const timer = timers.get(id)
  if (timer !== undefined) {
    clearTimeout(timer)
    timers.delete(id)
  }
  toasts = toasts.filter((toast) => toast.id !== id)
  emit()
}

function addToast(
  message: string,
  type: ToastType,
  duration?: number
): void {
  const id = toastId++
  const resolvedDuration = duration || 3000
  const toast: ToastOptions = { id, message, type, duration: resolvedDuration }

  toasts = [...toasts, toast]
  emit()

  const timer = setTimeout(() => {
    timers.delete(id)
    toasts = toasts.filter((item) => item.id !== id)
    emit()
  }, resolvedDuration)
  timers.set(id, timer)
}

export function useToast(): UseToastReturn {
  const state = useSyncExternalStore(subscribe, getSnapshot, getSnapshot)

  const success = useCallback((message: string, duration?: number): void => {
    addToast(message, 'success', duration)
  }, [])

  const error = useCallback((message: string, duration?: number): void => {
    addToast(message, 'error', duration)
  }, [])

  const warning = useCallback((message: string, duration?: number): void => {
    addToast(message, 'warning', duration)
  }, [])

  const info = useCallback((message: string, duration?: number): void => {
    addToast(message, 'info', duration)
  }, [])

  const remove = useCallback((id: number): void => {
    removeToast(id)
  }, [])

  return {
    toasts: state,
    success,
    error,
    warning,
    info,
    removeToast: remove
  }
}

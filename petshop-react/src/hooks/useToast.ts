import { useState, useCallback } from 'react'

interface ToastOptions {
  id: number
  message: string
  type: 'success' | 'error' | 'warning' | 'info'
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

let toastId = 0

export function useToast(): UseToastReturn {
  const [toasts, setToasts] = useState<ToastOptions[]>([])

  const addToast = useCallback((message: string, type: 'success' | 'error' | 'warning' | 'info', duration?: number): void => {
    const id = toastId++
    const toast: ToastOptions = {
      id,
      message,
      type,
      duration: duration || 3000
    }

    setToasts(prev => [...prev, toast])

    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id))
    }, toast.duration)
  }, [])

  const removeToast = useCallback((id: number): void => {
    setToasts(prev => prev.filter(t => t.id !== id))
  }, [])

  const success = useCallback((message: string, duration?: number): void => {
    addToast(message, 'success', duration)
  }, [addToast])

  const error = useCallback((message: string, duration?: number): void => {
    addToast(message, 'error', duration)
  }, [addToast])

  const warning = useCallback((message: string, duration?: number): void => {
    addToast(message, 'warning', duration)
  }, [addToast])

  const info = useCallback((message: string, duration?: number): void => {
    addToast(message, 'info', duration)
  }, [addToast])

  return {
    toasts,
    success,
    error,
    warning,
    info,
    removeToast
  }
}

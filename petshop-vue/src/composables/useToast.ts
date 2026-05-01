import { ref } from 'vue'

interface ToastOptions {
  message: string
  type: 'success' | 'error' | 'warning' | 'info'
  duration?: number
}

const toasts = ref<ToastOptions[]>([])
let toastId = 0

const addToast = (options: ToastOptions) => {
  const id = toastId++
  toasts.value.push({ ...options })
  
  setTimeout(() => {
    const index = toasts.value.findIndex((t, i) => i === toasts.value.length - 1)
    if (index > -1) {
      toasts.value.splice(index, 1)
    }
  }, options.duration || 3000)
}

export function useToast() {
  const success = (message: string) => {
    addToast({ message, type: 'success' })
  }
  
  const error = (message: string) => {
    addToast({ message, type: 'error' })
  }
  
  const warning = (message: string) => {
    addToast({ message, type: 'warning' })
  }
  
  const info = (message: string) => {
    addToast({ message, type: 'info' })
  }
  
  return {
    toasts,
    success,
    error,
    warning,
    info
  }
}

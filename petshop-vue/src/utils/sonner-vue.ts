import { createVNode, defineComponent, h, reactive, render } from 'vue'

export interface ToastOptions {
  duration?: number
  description?: string
}

type ToastType = 'success' | 'error' | 'warning' | 'info' | 'loading' | 'default'

interface ToastItem {
  id: number
  type: ToastType
  message: string
  description?: string
}

const colors: Record<ToastType, string> = {
  success: '#16a34a',
  error: '#dc2626',
  warning: '#d97706',
  info: '#2563eb',
  loading: '#64748b',
  default: '#334155',
}

const state = reactive<{ items: ToastItem[] }>({ items: [] })
let container: HTMLElement | null = null
let nextId = 1

const ToastContainer = defineComponent({
  name: 'SonnerVueToastContainer',
  setup() {
    return () =>
      h(
        'div',
        {
          'data-sonner-toaster': 'true',
          style: {
            position: 'fixed',
            top: '20px',
            right: '20px',
            zIndex: '9999',
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
            maxWidth: '360px',
            pointerEvents: 'none',
          },
        },
        state.items.map((item) =>
          h(
            'div',
            {
              key: item.id,
              role: 'status',
              style: {
                padding: '10px 16px',
                borderRadius: '8px',
                background: '#fff',
                color: '#1e293b',
                borderLeft: `4px solid ${colors[item.type]}`,
                boxShadow: '0 4px 16px rgba(0, 0, 0, 0.12)',
                fontSize: '14px',
                lineHeight: '1.5',
              },
            },
            [
              h('div', item.message),
              item.description ? h('div', { style: { color: '#64748b', fontSize: '12px' } }, item.description) : null,
            ]
          )
        )
      )
  },
})

function ensureContainer() {
  if (typeof document === 'undefined' || !document.body) return
  if (!container || !container.isConnected) {
    container = document.createElement('div')
    container.setAttribute('data-sonner-vue-root', 'true')
    document.body.appendChild(container)
    render(createVNode(ToastContainer), container)
  }
}

export function dismiss(id?: number) {
  if (id === undefined) {
    state.items.splice(0, state.items.length)
    return
  }
  const index = state.items.findIndex((item) => item.id === id)
  if (index > -1) state.items.splice(index, 1)
}

function addToast(type: ToastType, message: string, options?: ToastOptions): number {
  const id = nextId++
  ensureContainer()
  state.items.push({ id, type, message, description: options?.description })
  if (state.items.length > 5) state.items.shift()
  const duration = options?.duration ?? 3000
  if (duration > 0) setTimeout(() => dismiss(id), duration)
  return id
}

export const toast = {
  success: (message: string, options?: ToastOptions) => addToast('success', message, options),
  error: (message: string, options?: ToastOptions) => addToast('error', message, options),
  warning: (message: string, options?: ToastOptions) => addToast('warning', message, options),
  info: (message: string, options?: ToastOptions) => addToast('info', message, options),
  message: (message: string, options?: ToastOptions) => addToast('default', message, options),
  loading: (message: string, options?: ToastOptions) =>
    addToast('loading', message, { duration: 0, ...options }),
  dismiss,
  promise: async <T>(
    promise: Promise<T>,
    messages: { loading?: string; success: string | ((data: T) => string); error: string | ((err: unknown) => string) }
  ): Promise<T> => {
    const id = messages.loading ? addToast('loading', messages.loading, { duration: 0 }) : undefined
    try {
      const data = await promise
      if (id !== undefined) dismiss(id)
      const successText = typeof messages.success === 'function' ? messages.success(data) : messages.success
      addToast('success', successText)
      return data
    } catch (err) {
      if (id !== undefined) dismiss(id)
      const errorText = typeof messages.error === 'function' ? messages.error(err) : messages.error
      addToast('error', errorText)
      throw err
    }
  },
}

export default toast

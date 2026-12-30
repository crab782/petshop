import { computed, reactive, ref, watch, type Ref } from './reactivity'

/** Vue usePagination 的非 Hook 兼容实现，供生成组件在 setup 中调用 */
export function usePagination(defaultPage = 1, defaultPageSize = 10) {
  const page = ref<number>(defaultPage)
  const pageSize = ref<number>(defaultPageSize)
  const total = ref<number>(0)
  const totalPages = computed(() => Math.max(1, Math.ceil(total.value / pageSize.value)))
  const hasNextPage = computed(() => page.value < totalPages.value)
  const hasPrevPage = computed(() => page.value > 1)

  const setPage = (newPage: number): void => {
    page.value = Math.max(1, Math.min(newPage, totalPages.value))
  }
  const setPageSize = (newSize: number): void => {
    pageSize.value = Math.max(1, newSize)
    page.value = 1
  }
  const setTotal = (newTotal: number): void => {
    total.value = Math.max(0, newTotal)
    if (page.value > totalPages.value) page.value = totalPages.value
  }
  const nextPage = (): void => { if (hasNextPage.value) page.value++ }
  const prevPage = (): void => { if (hasPrevPage.value) page.value-- }
  const firstPage = (): void => { page.value = 1 }
  const lastPage = (): void => { page.value = totalPages.value }
  const reset = (): void => {
    page.value = defaultPage
    pageSize.value = defaultPageSize
    total.value = 0
  }

  return {
    page, pageSize, total, totalPages, hasNextPage, hasPrevPage,
    setPage, setPageSize, setTotal, nextPage, prevPage, firstPage, lastPage, reset,
  }
}

/** Vue useSearch 的非 Hook 兼容实现 */
export function useSearch(debounceMs = 300) {
  const keyword = ref<string>('')
  const filters = ref<Record<string, any>>({})
  const debouncedKeyword = ref<string>('')
  let timeoutId: ReturnType<typeof setTimeout> | null = null

  watch(keyword, (newValue) => {
    if (timeoutId) clearTimeout(timeoutId)
    timeoutId = setTimeout(() => { debouncedKeyword.value = newValue }, debounceMs)
  })

  const setKeyword = (value: string): void => { keyword.value = value }
  const setFilter = (key: string, value: any): void => {
    filters.value = { ...filters.value, [key]: value }
  }
  const removeFilter = (key: string): void => {
    const next = { ...filters.value }
    delete next[key]
    filters.value = next
  }
  const clearFilters = (): void => { filters.value = {} }
  const reset = (): void => {
    if (timeoutId) clearTimeout(timeoutId)
    keyword.value = ''
    debouncedKeyword.value = ''
    filters.value = {}
  }

  return { keyword, filters, debouncedKeyword, setKeyword, setFilter, removeFilter, clearFilters, reset }
}

/** Vue useForm 的非 Hook 兼容实现 */
export function useForm<T extends Record<string, any>>(initialData: T) {
  const formData = reactive<T>({ ...initialData })
  const errors = ref<Record<string, string>>({})
  const isSubmitting = ref<boolean>(false)
  const isValid = ref<boolean>(true)

  const setFieldValue = (field: keyof T, value: any): void => {
    (formData as T)[field] = value
    if (errors.value[field as string]) {
      const next = { ...errors.value }
      delete next[field as string]
      errors.value = next
    }
  }
  const setFieldError = (field: keyof T, error: string): void => {
    errors.value = { ...errors.value, [field]: error }
    isValid.value = false
  }
  const clearErrors = (): void => {
    errors.value = {}
    isValid.value = true
  }
  const validate = (rules: Record<keyof T, (value: any) => string | null>): boolean => {
    clearErrors()
    const nextErrors: Record<string, string> = {}
    for (const field in rules) {
      const error = rules[field]((formData as T)[field])
      if (error) nextErrors[field] = error
    }
    errors.value = nextErrors
    isValid.value = Object.keys(nextErrors).length === 0
    return isValid.value
  }
  const handleSubmit = async (submitFn: (data: T) => Promise<void>): Promise<void> => {
    if (isSubmitting.value) return
    isSubmitting.value = true
    try {
      await submitFn({ ...(formData as T) } as T)
    } finally {
      isSubmitting.value = false
    }
  }
  const reset = (newInitialData?: Partial<T>): void => {
    Object.assign(formData, { ...initialData, ...(newInitialData || {}) })
    errors.value = {}
    isValid.value = true
    isSubmitting.value = false
  }

  return {
    formData, errors, isSubmitting, isValid,
    setFieldValue, setFieldError, clearErrors, validate, handleSubmit, reset,
  }
}

export interface ToastItem {
  id: number
  message: string
  type: 'success' | 'error' | 'warning' | 'info'
  duration?: number
}

let toastId = 0
const toastQueue: Ref<ToastItem[]> = ref([])
const toastTimers = new Map<number, ReturnType<typeof setTimeout>>()

function removeToast(id: number): void {
  const timer = toastTimers.get(id)
  if (timer) clearTimeout(timer)
  toastTimers.delete(id)
  toastQueue.value = toastQueue.value.filter((item) => item.id !== id)
}

function addToast(message: string, type: ToastItem['type'], duration = 3000): void {
  const id = toastId++
  toastQueue.value = [...toastQueue.value, { id, message, type, duration }]
  toastTimers.set(id, setTimeout(() => removeToast(id), duration))
}

/** Vue useToast 的非 Hook 兼容实现 */
export function useToast() {
  return {
    toasts: toastQueue,
    success: (message: string, duration?: number) => addToast(message, 'success', duration),
    error: (message: string, duration?: number) => addToast(message, 'error', duration),
    warning: (message: string, duration?: number) => addToast(message, 'warning', duration),
    info: (message: string, duration?: number) => addToast(message, 'info', duration),
    removeToast,
  }
}

/** 非 Hook 命名别名，避免在 Vue setup 回调中触发 rules-of-hooks 误报 */
export const createPagination = usePagination
export const createSearch = useSearch
export const createForm = useForm
export const createToast = useToast

export { useAsync } from './useAsync'

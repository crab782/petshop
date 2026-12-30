/**
 * Vue 组合式函数的 compat 实现（基于 compat 响应式 cell 订阅，不使用 React hooks）。
 *
 * 背景：生成的页面把 useAsync/useForm/usePagination 调用嵌在 useCompatSetup 的 setup 闭包内，
 * setup 仅在首次渲染执行一次。若这些组合式基于 React hooks，其 hooks 只在首次渲染注册，
 * 更新渲染时 hook 数量变化即违反 Rules of Hooks（"change in the order of Hooks" → 崩溃）。
 * 改用 compat ref（cell 订阅 + forceUpdate）后，setup 闭包内不含任何 React hooks，
 * 更新渲染 hook 数量恒定，且 .value 读取语义与 Vue 完全一致。
 *
 * 接口逐一对齐 petshop-vue/src/composables/{useAsync,useForm,usePagination,useSearch}.ts。
 */
import { computed, onMounted, reactive, ref } from './reactivity'

/** useToast：与 petshop-vue/src/composables/useToast.ts 对齐（全局 toasts 列表 + 自动过期） */
interface ToastOptions {
  message: string
  type: 'success' | 'error' | 'warning' | 'info'
  duration?: number
}

const toasts = ref<ToastOptions[]>([])
let toastId = 0

const addToast = (options: ToastOptions): void => {
  const id = toastId++
  toasts.value = [...toasts.value, { ...options, id } as any]
  setTimeout(() => {
    toasts.value = toasts.value.filter((t: any) => t.id !== id)
  }, options.duration || 3000)
}

export function useToast(): any {
  const success = (message: string): void => addToast({ message, type: 'success' })
  const error = (message: string): void => addToast({ message, type: 'error' })
  const warning = (message: string): void => addToast({ message, type: 'warning' })
  const info = (message: string): void => addToast({ message, type: 'info' })
  return { toasts, success, error, warning, info }
}

type Refish<T> = { value: T }

export interface UseAsyncReturn<T> {
  data: Refish<T | null>
  loading: Refish<boolean>
  error: Refish<Error | null>
  execute: (...args: any[]) => Promise<T | null>
  reset: () => void
}

export function useAsync<T = any>(asyncFn?: (...args: any[]) => Promise<T>, initialValue?: T | null): UseAsyncReturn<T> {
  const data = ref<T | null>((initialValue ?? null) as T | null)
  const loading = ref<boolean>(false)
  const error = ref<Error | null>(null)
  const fnRef = { current: asyncFn }

  const execute = async (...args: any[]): Promise<T | null> => {
    loading.value = true
    error.value = null
    try {
      const fn = fnRef.current
      if (!fn) return null
      const result = await fn(...args)
      data.value = result as T
      return result as T
    } catch (e: any) {
      error.value = e instanceof Error ? e : new Error(String(e))
      return null
    } finally {
      loading.value = false
    }
  }

  const reset = (): void => {
    data.value = (initialValue ?? null) as T | null
    loading.value = false
    error.value = null
  }

  return { data, loading, error, execute, reset }
}

export interface UseFormReturn<T extends Record<string, any>> {
  formData: T
  errors: Refish<Record<string, string>>
  isSubmitting: Refish<boolean>
  isValid: Refish<boolean>
  setFieldValue: (field: keyof T, value: any) => void
  setFieldError: (field: keyof T, error: string) => void
  clearErrors: () => void
  validate: (rules: Record<keyof T, (value: any) => string | null>) => boolean
  handleSubmit: (submitFn: (data: T) => Promise<void>) => Promise<void>
  reset: (newInitialData?: Partial<T>) => void
}

export function useForm<T extends Record<string, any>>(initialData: T): UseFormReturn<T> {
  const initial = { ...initialData }
  const formData = reactive<T>({ ...initialData }) as T
  const errors = ref<Record<string, string>>({})
  const isSubmitting = ref<boolean>(false)
  const isValid = ref<boolean>(true)

  const clearErrors = (): void => {
    errors.value = {}
    isValid.value = true
  }

  const setFieldValue = (field: keyof T, value: any): void => {
    ;(formData as T)[field] = value
    if (errors.value[field as string]) {
      const next = { ...errors.value }
      delete next[field as string]
      errors.value = next
    }
  }

  const setFieldError = (field: keyof T, error: string): void => {
    errors.value = { ...errors.value, [field as string]: error }
    isValid.value = false
  }

  const validate = (rules: Record<keyof T, (value: any) => string | null>): boolean => {
    clearErrors()
    let valid = true
    for (const field in rules) {
      const rule = rules[field]
      const value = (formData as T)[field]
      const message = rule(value)
      if (message) {
        errors.value = { ...errors.value, [field as string]: message }
        valid = false
      }
    }
    isValid.value = valid
    return valid
  }

  const handleSubmit = async (submitFn: (data: T) => Promise<void>): Promise<void> => {
    if (isSubmitting.value) return
    isSubmitting.value = true
    try {
      const data = { ...(formData as T) } as T
      await submitFn(data)
    } finally {
      isSubmitting.value = false
    }
  }

  const reset = (newInitialData?: Partial<T>): void => {
    const data = newInitialData ? { ...initial, ...newInitialData } : initial
    Object.keys(initial).forEach((k) => {
      ;(formData as any)[k] = (data as any)[k]
    })
    clearErrors()
    isSubmitting.value = false
  }

  return {
    formData,
    errors,
    isSubmitting,
    isValid,
    setFieldValue,
    setFieldError,
    clearErrors,
    validate,
    handleSubmit,
    reset,
  }
}

type FetchDataFn<P, L> = (params: P) => Promise<{ list?: L[]; total?: number; [k: string]: any } | L[]>

interface UsePaginationOptions<P, L> {
  fetchData?: FetchDataFn<P, L>
  pageSize?: number
  immediate?: boolean
  defaultParams?: P
}

export interface UsePaginationOptionsReturn<P, L> {
  loading: Refish<boolean>
  data: Refish<L[]>
  total: Refish<number>
  page: Refish<number>
  size: Refish<number>
  loadData: (params?: Partial<P>) => Promise<void>
  setPage: (p: number) => void
  setSize: (s: number) => void
  setTotal: (t: number) => void
  search: (params?: Partial<P>) => Promise<void>
  reset: () => void
  [k: string]: any
}

/**
 * 选项式 usePagination（页面用法：usePagination<P, L>({ fetchData, pageSize, immediate })）。
 * 返回 ref 语义的 loading/data/total/page/size/loadData。
 */
export function usePagination<P extends Record<string, any> = Record<string, any>, L = any>(
  options: UsePaginationOptions<P, L>
): UsePaginationOptionsReturn<P, L>

/** 位置式 usePagination（页面用法：usePagination(1, 10)），返回 ref 语义的分页状态。 */
export function usePagination(defaultPage?: number, defaultPageSize?: number): {
  page: Refish<number>
  pageSize: Refish<number>
  total: Refish<number>
  totalPages: Refish<number>
  hasNextPage: Refish<boolean>
  hasPrevPage: Refish<boolean>
  setPage: (p: number) => void
  setPageSize: (s: number) => void
  setTotal: (t: number) => void
  nextPage: () => void
  prevPage: () => void
  firstPage: () => void
  lastPage: () => void
  reset: () => void
}

export function usePagination(...args: any[]): any {
  // 选项式：第一参数为对象且带 fetchData（页面 { fetchData, pageSize, immediate } 用法）
  if (args.length === 1 && args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) {
    const options = args[0] as UsePaginationOptions<any, any>
    const pageSize = Math.max(1, options.pageSize ?? 10)
    const page = ref<number>(1)
    const size = ref<number>(pageSize)
    const total = ref<number>(0)
    const data = ref<any[]>([])
    const loading = ref<boolean>(false)
    const extraParams = ref<Record<string, any>>({ ...(options.defaultParams ?? {}) })

    const loadData = async (params?: Partial<any>): Promise<void> => {
      if (!options.fetchData) return
      loading.value = true
      try {
        const merged = { ...extraParams.value, page: page.value, size: size.value, ...(params ?? {}) } as any
        const response = await options.fetchData(merged)
        if (Array.isArray(response)) {
          data.value = response
          total.value = response.length
        } else {
          data.value = (response?.list ?? []) as any[]
          total.value = response?.total ?? 0
        }
      } finally {
        loading.value = false
      }
    }

    const setPage = (p: number): void => {
      page.value = Math.max(1, p)
    }
    const setSize = (s: number): void => {
      size.value = Math.max(1, s)
      page.value = 1
    }
    const setTotal = (t: number): void => {
      total.value = Math.max(0, t)
    }
    const search = async (params?: Partial<any>): Promise<void> => {
      page.value = 1
      if (params) extraParams.value = { ...extraParams.value, ...params }
      await loadData()
    }
    const reset = (): void => {
      page.value = 1
      size.value = pageSize
      total.value = 0
      data.value = []
      loading.value = false
    }

    // immediate：与 Vue 行为一致，挂载后自动拉取（compat onMounted 注册到 mountedFns，effect 阶段执行）
    if (options.immediate) {
      onMounted(() => {
        void loadData()
      })
    }

    return {
      loading,
      data,
      total,
      page,
      size,
      loadData,
      setPage,
      setSize,
      setTotal,
      search,
      reset,
    }
  }

  // 位置式：对齐 petshop-vue/src/composables/usePagination.ts
  const defaultPage = typeof args[0] === 'number' ? args[0] : 1
  const defaultPageSize = typeof args[1] === 'number' ? args[1] : 10
  const page = ref<number>(defaultPage)
  const pageSize = ref<number>(defaultPageSize)
  const total = ref<number>(0)

  const totalPages = computed<number>(() => Math.max(1, Math.ceil(total.value / pageSize.value)))
  const hasNextPage = computed<boolean>(() => page.value < totalPages.value)
  const hasPrevPage = computed<boolean>(() => page.value > 1)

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
  const nextPage = (): void => {
    if (hasNextPage.value) page.value = page.value + 1
  }
  const prevPage = (): void => {
    if (hasPrevPage.value) page.value = page.value - 1
  }
  const firstPage = (): void => {
    page.value = 1
  }
  const lastPage = (): void => {
    page.value = totalPages.value
  }
  const reset = (): void => {
    page.value = defaultPage
    pageSize.value = defaultPageSize
    total.value = 0
  }

  return {
    page,
    pageSize,
    total,
    totalPages,
    hasNextPage,
    hasPrevPage,
    setPage,
    setPageSize,
    setTotal,
    nextPage,
    prevPage,
    firstPage,
    lastPage,
    reset,
  }
}

/** useSearch：与 petshop-vue/src/composables/useSearch.ts 对齐 */
export function useSearch(debounceMs = 300): any {
  const keyword = ref<string>('')
  const filters = ref<Record<string, string>>({})
  const debouncedKeyword = ref<string>('')
  let timeoutId: any = null

  const setKeyword = (value: string): void => {
    keyword.value = value
    if (timeoutId) {
      clearTimeout(timeoutId)
      timeoutId = null
    }
    timeoutId = setTimeout(() => {
      debouncedKeyword.value = value
      timeoutId = null
    }, debounceMs)
  }
  const setFilter = (key: string, value: string): void => {
    filters.value = { ...filters.value, [key]: value }
  }
  const removeFilter = (key: string): void => {
    const next = { ...filters.value }
    delete next[key]
    filters.value = next
  }
  const clearFilters = (): void => {
    filters.value = {}
  }
  const reset = (): void => {
    keyword.value = ''
    debouncedKeyword.value = ''
    filters.value = {}
  }

  return { keyword, filters, debouncedKeyword, setKeyword, setFilter, removeFilter, clearFilters, reset }
}

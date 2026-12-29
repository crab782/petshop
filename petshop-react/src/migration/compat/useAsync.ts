import { ref } from './reactivity'

/** 与 Vue useAsync 语义一致：data/loading/error 均为响应式 ref，支持 .value 读写 */
export function useAsync<T>(
  asyncFn: (...args: any[]) => Promise<T>,
  initialValue?: T
) {
  const data = ref<T | null>(initialValue ?? null)
  const loading = ref<boolean>(false)
  const error = ref<Error | null>(null)

  const execute = async (...args: any[]): Promise<T | null> => {
    loading.value = true
    error.value = null
    try {
      const result = await asyncFn(...args)
      data.value = result
      return result
    } catch (e) {
      error.value = e instanceof Error ? e : new Error(String(e))
      return null
    } finally {
      loading.value = false
    }
  }

  const reset = (): void => {
    data.value = initialValue ?? null
    loading.value = false
    error.value = null
  }

  return { data, loading, error, execute, reset }
}

/** 非 Hook 命名别名，避免在 Vue setup 回调中触发 rules-of-hooks 误报 */
export const createAsync = useAsync

import { useCallback, useEffect, useRef, useState } from 'react'

interface UseAsyncReturn<T> {
  data: T | null
  loading: boolean
  error: Error | null
  execute: (...args: any[]) => Promise<T | null>
  reset: () => void
}

/**
 * 对应 Vue useAsync：持有异步请求状态，并在组件卸载后忽略过期的状态更新。
 * 通过 ref 持有最新 asyncFn，避免回调身份随每次渲染变化。
 */
export function useAsync<T>(
  asyncFn: (...args: any[]) => Promise<T>,
  initialValue?: T
): UseAsyncReturn<T> {
  const [data, setData] = useState<T | null>(initialValue ?? null)
  const [loading, setLoading] = useState<boolean>(false)
  const [error, setError] = useState<Error | null>(null)

  const asyncFnRef = useRef(asyncFn)
  const initialValueRef = useRef(initialValue)
  const mountedRef = useRef(true)

  useEffect(() => {
    asyncFnRef.current = asyncFn
  }, [asyncFn])

  useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
    }
  }, [])

  const execute = useCallback(async (...args: any[]): Promise<T | null> => {
    setLoading(true)
    setError(null)

    try {
      const result = await asyncFnRef.current(...args)
      if (mountedRef.current) {
        setData(result)
      }
      return result
    } catch (e) {
      const normalizedError = e instanceof Error ? e : new Error(String(e))
      if (mountedRef.current) {
        setError(normalizedError)
      }
      return null
    } finally {
      if (mountedRef.current) {
        setLoading(false)
      }
    }
  }, [])

  const reset = useCallback((): void => {
    setData(initialValueRef.current ?? null)
    setLoading(false)
    setError(null)
  }, [])

  return {
    data,
    loading,
    error,
    execute,
    reset
  }
}

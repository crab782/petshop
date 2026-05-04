import { useState, useCallback } from 'react'

interface UseAsyncReturn<T> {
  data: T | null
  loading: boolean
  error: Error | null
  execute: (...args: any[]) => Promise<T | null>
  reset: () => void
}

export function useAsync<T>(
  asyncFn: (...args: any[]) => Promise<T>,
  initialValue?: T
): UseAsyncReturn<T> {
  const [data, setData] = useState<T | null>(initialValue ?? null)
  const [loading, setLoading] = useState<boolean>(false)
  const [error, setError] = useState<Error | null>(null)

  const execute = useCallback(async (...args: any[]): Promise<T | null> => {
    setLoading(true)
    setError(null)

    try {
      const result = await asyncFn(...args)
      setData(result)
      return result
    } catch (e) {
      setError(e instanceof Error ? e : new Error(String(e)))
      return null
    } finally {
      setLoading(false)
    }
  }, [asyncFn])

  const reset = useCallback((): void => {
    setData(initialValue ?? null)
    setLoading(false)
    setError(null)
  }, [initialValue])

  return {
    data,
    loading,
    error,
    execute,
    reset
  }
}

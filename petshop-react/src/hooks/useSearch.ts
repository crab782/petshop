import { useCallback, useEffect, useRef, useState } from 'react'

interface UseSearchReturn {
  keyword: string
  filters: Record<string, any>
  debouncedKeyword: string
  setKeyword: (value: string) => void
  setFilter: (key: string, value: any) => void
  removeFilter: (key: string) => void
  clearFilters: () => void
  reset: () => void
}

/**
 * 对应 Vue useSearch：watch(keyword) 仅在 keyword 变化时启动防抖定时器，
 * React 侧通过 useEffect 清理函数取消过期定时器，并在 reset 时同步记录 prevKeyword。
 */
export function useSearch(debounceMs = 300): UseSearchReturn {
  const [keyword, setKeywordState] = useState<string>('')
  const [filters, setFilters] = useState<Record<string, any>>({})
  const [debouncedKeyword, setDebouncedKeyword] = useState<string>('')

  const prevKeywordRef = useRef<string>(keyword)

  useEffect(() => {
    if (prevKeywordRef.current === keyword) return
    prevKeywordRef.current = keyword

    const timeoutId = setTimeout(() => {
      setDebouncedKeyword(keyword)
    }, debounceMs)

    return () => {
      clearTimeout(timeoutId)
    }
  }, [keyword, debounceMs])

  const setKeyword = useCallback((value: string): void => {
    setKeywordState(value)
  }, [])

  const setFilter = useCallback((key: string, value: any): void => {
    setFilters((prev) => ({
      ...prev,
      [key]: value
    }))
  }, [])

  const removeFilter = useCallback((key: string): void => {
    setFilters((prev) => {
      const nextFilters = { ...prev }
      delete nextFilters[key]
      return nextFilters
    })
  }, [])

  const clearFilters = useCallback((): void => {
    setFilters({})
  }, [])

  const reset = useCallback((): void => {
    prevKeywordRef.current = ''
    setKeywordState('')
    setDebouncedKeyword('')
    setFilters({})
  }, [])

  return {
    keyword,
    filters,
    debouncedKeyword,
    setKeyword,
    setFilter,
    removeFilter,
    clearFilters,
    reset
  }
}

import { useState, useCallback, useEffect, useRef } from 'react'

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

export function useSearch(debounceMs = 300): UseSearchReturn {
  const [keyword, setKeywordState] = useState<string>('')
  const [filters, setFilters] = useState<Record<string, any>>({})
  const [debouncedKeyword, setDebouncedKeyword] = useState<string>('')
  
  const timeoutIdRef = useRef<number | null>(null)

  useEffect(() => {
    if (timeoutIdRef.current) {
      clearTimeout(timeoutIdRef.current)
    }
    
    timeoutIdRef.current = setTimeout(() => {
      setDebouncedKeyword(keyword)
    }, debounceMs)

    return () => {
      if (timeoutIdRef.current) {
        clearTimeout(timeoutIdRef.current)
      }
    }
  }, [keyword, debounceMs])

  const setKeyword = useCallback((value: string): void => {
    setKeywordState(value)
  }, [])

  const setFilter = useCallback((key: string, value: any): void => {
    setFilters(prev => ({
      ...prev,
      [key]: value
    }))
  }, [])

  const removeFilter = useCallback((key: string): void => {
    setFilters(prev => {
      const newFilters = { ...prev }
      delete newFilters[key]
      return newFilters
    })
  }, [])

  const clearFilters = useCallback((): void => {
    setFilters({})
  }, [])

  const reset = useCallback((): void => {
    setKeywordState('')
    setDebouncedKeyword('')
    setFilters({})
    if (timeoutIdRef.current) {
      clearTimeout(timeoutIdRef.current)
      timeoutIdRef.current = null
    }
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

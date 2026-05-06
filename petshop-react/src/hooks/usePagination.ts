import { useState, useCallback, useMemo } from 'react'

interface PaginationState {
  current: number
  pageSize: number
  total: number
}

interface UsePaginationReturn {
  page: number
  pageSize: number
  total: number
  totalPages: number
  hasNextPage: boolean
  hasPrevPage: boolean
  pagination: PaginationState
  setPage: (newPage: number) => void
  setPageSize: (newSize: number) => void
  setTotal: (newTotal: number) => void
  setPagination: (pagination: Partial<PaginationState> | ((prev: PaginationState) => PaginationState)) => void
  nextPage: () => void
  prevPage: () => void
  firstPage: () => void
  lastPage: () => void
  reset: () => void
}

export function usePagination(defaultPage = 1, defaultPageSize = 10): UsePaginationReturn {
  const [page, setPageState] = useState<number>(defaultPage)
  const [pageSize, setPageSizeState] = useState<number>(defaultPageSize)
  const [total, setTotalState] = useState<number>(0)

  const totalPages = useMemo<number>(() => {
    return Math.max(1, Math.ceil(total / pageSize))
  }, [total, pageSize])

  const hasNextPage = useMemo<boolean>(() => {
    return page < totalPages
  }, [page, totalPages])

  const hasPrevPage = useMemo<boolean>(() => {
    return page > 1
  }, [page])

  const pagination = useMemo<PaginationState>(() => ({
    current: page,
    pageSize,
    total
  }), [page, pageSize, total])

  const setPage = useCallback((newPage: number): void => {
    const validPage = Math.max(1, Math.min(newPage, totalPages))
    setPageState(validPage)
  }, [totalPages])

  const setPageSize = useCallback((newSize: number): void => {
    const validSize = Math.max(1, newSize)
    setPageSizeState(validSize)
    setPageState(1)
  }, [])

  const setTotal = useCallback((newTotal: number): void => {
    const validTotal = Math.max(0, newTotal)
    setTotalState(validTotal)
    setPageState(prev => {
      const newTotalPages = Math.max(1, Math.ceil(validTotal / pageSize))
      return prev > newTotalPages ? newTotalPages : prev
    })
  }, [pageSize])

  const setPagination = useCallback((newPagination: Partial<PaginationState> | ((prev: PaginationState) => PaginationState)): void => {
    const currentState = { current: page, pageSize, total }
    const updates = typeof newPagination === 'function' 
      ? newPagination(currentState) 
      : newPagination
    
    if (updates.current !== undefined) {
      setPageState(updates.current)
    }
    if (updates.pageSize !== undefined) {
      setPageSizeState(updates.pageSize)
    }
    if (updates.total !== undefined) {
      setTotalState(updates.total)
    }
  }, [page, pageSize, total])

  const nextPage = useCallback((): void => {
    if (hasNextPage) {
      setPageState(prev => prev + 1)
    }
  }, [hasNextPage])

  const prevPage = useCallback((): void => {
    if (hasPrevPage) {
      setPageState(prev => prev - 1)
    }
  }, [hasPrevPage])

  const firstPage = useCallback((): void => {
    setPageState(1)
  }, [])

  const lastPage = useCallback((): void => {
    setPageState(totalPages)
  }, [totalPages])

  const reset = useCallback((): void => {
    setPageState(defaultPage)
    setPageSizeState(defaultPageSize)
    setTotalState(0)
  }, [defaultPage, defaultPageSize])

  return {
    page,
    pageSize,
    total,
    totalPages,
    hasNextPage,
    hasPrevPage,
    pagination,
    setPage,
    setPageSize,
    setTotal,
    setPagination,
    nextPage,
    prevPage,
    firstPage,
    lastPage,
    reset
  }
}

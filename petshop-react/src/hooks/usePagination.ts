import { useCallback, useMemo, useRef, useState } from 'react'

interface PaginationState {
  current: number
  pageSize: number
  total: number
}

interface InternalPaginationState {
  page: number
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

const getTotalPages = (total: number, pageSize: number): number =>
  Math.max(1, Math.ceil(total / pageSize))

/**
 * 对应 Vue usePagination：computed 派生项改为 useMemo，ref 改为单一 state + ref 镜像。
 * 通过 ref 同步提交，使同一事件内连续调用 setTotal / nextPage 时读取到最新值，与 Vue 的同步 ref 语义一致。
 */
export function usePagination(defaultPage = 1, defaultPageSize = 10): UsePaginationReturn {
  const [state, setState] = useState<InternalPaginationState>({
    page: defaultPage,
    pageSize: defaultPageSize,
    total: 0
  })
  const stateRef = useRef<InternalPaginationState>(state)
  stateRef.current = state

  const commit = useCallback((next: InternalPaginationState): void => {
    stateRef.current = next
    setState(next)
  }, [])

  const { page, pageSize, total } = state
  const totalPages = useMemo(() => getTotalPages(total, pageSize), [total, pageSize])
  const hasNextPage = useMemo(() => page < totalPages, [page, totalPages])
  const hasPrevPage = useMemo(() => page > 1, [page])
  const pagination = useMemo<PaginationState>(() => ({
    current: page,
    pageSize,
    total
  }), [page, pageSize, total])

  const setPage = useCallback((newPage: number): void => {
    const current = stateRef.current
    const maxPage = getTotalPages(current.total, current.pageSize)
    commit({
      ...current,
      page: Math.max(1, Math.min(newPage, maxPage))
    })
  }, [commit])

  const setPageSize = useCallback((newSize: number): void => {
    const current = stateRef.current
    commit({
      ...current,
      pageSize: Math.max(1, newSize),
      page: 1
    })
  }, [commit])

  const setTotal = useCallback((newTotal: number): void => {
    const current = stateRef.current
    const validTotal = Math.max(0, newTotal)
    const maxPage = getTotalPages(validTotal, current.pageSize)
    commit({
      ...current,
      total: validTotal,
      page: current.page > maxPage ? maxPage : current.page
    })
  }, [commit])

  const setPagination = useCallback((
    next: Partial<PaginationState> | ((prev: PaginationState) => PaginationState)
  ): void => {
    const current = stateRef.current
    const currentView: PaginationState = {
      current: current.page,
      pageSize: current.pageSize,
      total: current.total
    }
    const updates = typeof next === 'function' ? next(currentView) : next
    const nextPageSize = Math.max(1, updates.pageSize ?? current.pageSize)
    const nextTotal = Math.max(0, updates.total ?? current.total)
    const maxPage = getTotalPages(nextTotal, nextPageSize)
    const requestedPage = updates.current ?? current.page

    commit({
      page: Math.max(1, Math.min(requestedPage, maxPage)),
      pageSize: nextPageSize,
      total: nextTotal
    })
  }, [commit])

  const nextPage = useCallback((): void => {
    const current = stateRef.current
    if (current.page < getTotalPages(current.total, current.pageSize)) {
      commit({ ...current, page: current.page + 1 })
    }
  }, [commit])

  const prevPage = useCallback((): void => {
    const current = stateRef.current
    if (current.page > 1) {
      commit({ ...current, page: current.page - 1 })
    }
  }, [commit])

  const firstPage = useCallback((): void => {
    const current = stateRef.current
    commit({ ...current, page: 1 })
  }, [commit])

  const lastPage = useCallback((): void => {
    const current = stateRef.current
    commit({ ...current, page: getTotalPages(current.total, current.pageSize) })
  }, [commit])

  const reset = useCallback((): void => {
    commit({ page: defaultPage, pageSize: defaultPageSize, total: 0 })
  }, [commit, defaultPage, defaultPageSize])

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

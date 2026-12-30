import { useState, useEffect, useRef, useCallback } from 'react'

interface UseListPerformanceOptions<T> {
  fetchData: (page: number, pageSize: number) => Promise<{ data: T[]; total: number }>
  initialPageSize?: number
  enableVirtualScroll?: boolean
  itemHeight?: number // 虚拟滚动时每个项目的高度（像素）
}

interface UseListPerformanceReturn<T> {
  // 数据
  items: T[]
  total: number
  page: number
  pageSize: number
  loading: boolean

  // 虚拟滚动相关
  virtualItems?: T[]
  scrollTop?: number
  containerHeight?: number

  // 方法
  setPage: (page: number) => void
  setPageSize: (pageSize: number) => void
  refresh: () => Promise<void>
  handleScroll?: (e: React.UIEvent<HTMLDivElement>) => void
}

/**
 * 列表性能优化 Hook
 * 支持分页加载和虚拟滚动
 */
export function useListPerformance<T>({
  fetchData,
  initialPageSize = 10,
  enableVirtualScroll = false,
  itemHeight = 50
}: UseListPerformanceOptions<T>): UseListPerformanceReturn<T> {
  const [items, setItems] = useState<T[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(initialPageSize)
  const [loading, setLoading] = useState(false)

  // 虚拟滚动相关
  const [scrollTop, setScrollTop] = useState(0)
  const containerRef = useRef<HTMLDivElement>(null)
  const [containerHeight, setContainerHeight] = useState(400)

  // 加载数据
  const loadData = useCallback(async () => {
    setLoading(true)
    try {
      const result = await fetchData(page, pageSize)
      setItems(result.data)
      setTotal(result.total)
    } catch (error) {
      console.error('加载数据失败:', error)
      setItems([])
    } finally {
      setLoading(false)
    }
  }, [fetchData, page, pageSize])

  useEffect(() => {
    loadData()
  }, [loadData])

  // 测量容器高度
  useEffect(() => {
    if (containerRef.current) {
      const resizeObserver = new ResizeObserver((entries) => {
        entries.forEach((entry) => {
          setContainerHeight(entry.contentRect.height)
        })
      })
      resizeObserver.observe(containerRef.current)
      return () => resizeObserver.disconnect()
    }
  }, [])

  // 虚拟滚动计算
  const virtualItems = enableVirtualScroll ? (() => {
    const startIndex = Math.floor(scrollTop / itemHeight)
    const visibleCount = Math.ceil(containerHeight / itemHeight) + 5 // 多渲染 5 个作为缓冲
    const endIndex = Math.min(startIndex + visibleCount, items.length)
    return items.slice(startIndex, endIndex)
  })() : undefined

  // 滚动处理
  const handleScroll = useCallback((e: React.UIEvent<HTMLDivElement>) => {
    if (!enableVirtualScroll) return
    setScrollTop(e.currentTarget.scrollTop)
    
    // 滚动到底部时加载更多
    const { scrollTop, scrollHeight, clientHeight } = e.currentTarget
    if (scrollTop + clientHeight >= scrollHeight - 100 && page * pageSize < total) {
      setPage((prev) => prev + 1)
    }
  }, [enableVirtualScroll, page, pageSize, total])

  // 刷新
  const refresh = useCallback(async () => {
    setPage(1)
    await loadData()
  }, [loadData])

  return {
    items,
    total,
    page,
    pageSize,
    loading,
    virtualItems,
    scrollTop,
    containerHeight,
    setPage,
    setPageSize,
    refresh,
    handleScroll: enableVirtualScroll ? handleScroll : undefined
  }
}

export default useListPerformance

import * as React from 'react'

export interface MobileInfiniteScrollHandle {
  check: () => void
}

export interface MobileInfiniteScrollProps {
  disabled?: boolean
  loading?: boolean
  finished?: boolean
  immediate?: boolean
  threshold?: number
  onLoad?: () => void
  children?: React.ReactNode
}

/** 对应 Vue MobileInfiniteScroll.vue：defineExpose → useImperativeHandle，watch(loading) → useEffect */
export const MobileInfiniteScroll = React.forwardRef<MobileInfiniteScrollHandle, MobileInfiniteScrollProps>(
  (
    {
      disabled = false,
      loading = false,
      finished = false,
      immediate = false,
      threshold = 100,
      onLoad,
      children,
    },
    ref
  ) => {
    const containerRef = React.useRef<HTMLDivElement>(null)
    const isLoadingRef = React.useRef(false)
    const onLoadRef = React.useRef(onLoad)
    onLoadRef.current = onLoad

    React.useEffect(() => {
      if (!loading) isLoadingRef.current = false
    }, [loading])

    const checkScroll = React.useCallback(() => {
      if (disabled || loading || finished || isLoadingRef.current) return
      const container = containerRef.current
      if (!container) return
      const { scrollTop, scrollHeight, clientHeight } = container
      if (scrollHeight - scrollTop - clientHeight <= threshold) {
        isLoadingRef.current = true
        onLoadRef.current?.()
      }
    }, [disabled, loading, finished, threshold])

    React.useEffect(() => {
      if (immediate) checkScroll()
    }, [immediate, checkScroll])

    React.useImperativeHandle(ref, () => ({ check: checkScroll }), [checkScroll])

    return (
      <div ref={containerRef} className="overflow-auto" onScroll={checkScroll}>
        {children}
        <div className="py-4 flex items-center justify-center">
          {loading ? (
            <div className="flex items-center gap-2 text-muted-foreground">
              <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              <span className="text-sm">加载中...</span>
            </div>
          ) : finished ? (
            <div className="text-muted-foreground text-sm">没有更多了</div>
          ) : null}
        </div>
      </div>
    )
  }
)
MobileInfiniteScroll.displayName = 'MobileInfiniteScroll'

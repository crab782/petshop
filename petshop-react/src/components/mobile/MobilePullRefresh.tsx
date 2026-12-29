import * as React from 'react'
import { cn } from '@/lib/utils'

type RefreshStatus = 'normal' | 'pulling' | 'loosing' | 'loading' | 'success'

export interface MobilePullRefreshProps {
  disabled?: boolean
  pullingText?: string
  loosingText?: string
  loadingText?: string
  successText?: string
  successDuration?: number
  onRefresh?: () => void | Promise<void>
  children?: React.ReactNode
}

const THRESHOLD = 60

/** 对应 Vue MobilePullRefresh.vue：touchmove 非 passive 监听通过 useEffect 注册并在卸载时清理 */
export function MobilePullRefresh({
  disabled = false,
  pullingText = '下拉刷新',
  loosingText = '释放刷新',
  loadingText = '加载中...',
  successText = '刷新成功',
  successDuration = 500,
  onRefresh,
  children,
}: MobilePullRefreshProps) {
  const containerRef = React.useRef<HTMLDivElement>(null)
  const [translateY, setTranslateY] = React.useState(0)
  const startYRef = React.useRef(0)
  const isDraggingRef = React.useRef(false)
  const [isDragging, setIsDragging] = React.useState(false)
  const [status, setStatus] = React.useState<RefreshStatus>('normal')
  const isLoadingRef = React.useRef(false)
  const successTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null)

  const distance = Math.max(0, -translateY)
  const statusText: Record<RefreshStatus, string> = {
    normal: '',
    pulling: pullingText,
    loosing: loosingText,
    loading: loadingText,
    success: successText,
  }

  React.useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const handleTouchMove = (e: TouchEvent) => {
      if (!isDraggingRef.current || disabled || isLoadingRef.current) return
      const deltaY = e.touches[0].clientY - startYRef.current
      if (deltaY > 0) {
        e.preventDefault()
        setTranslateY(-deltaY * 0.5)
        const nextDistance = Math.min(THRESHOLD * 2, deltaY * 0.5)
        setStatus(nextDistance >= THRESHOLD ? 'loosing' : 'pulling')
      }
    }

    container.addEventListener('touchmove', handleTouchMove, { passive: false })
    return () => container.removeEventListener('touchmove', handleTouchMove)
  }, [disabled])

  React.useEffect(() => () => {
    if (successTimerRef.current) clearTimeout(successTimerRef.current)
  }, [])

  const handleTouchStart = (e: React.TouchEvent) => {
    if (disabled || isLoadingRef.current) return
    const scrollTop = containerRef.current?.scrollTop || 0
    if (scrollTop > 0) return
    startYRef.current = e.touches[0].clientY
    isDraggingRef.current = true
    setIsDragging(true)
  }

  const handleTouchEnd = async () => {
    if (!isDraggingRef.current || disabled) return
    isDraggingRef.current = false
    setIsDragging(false)

    if (distance >= THRESHOLD) {
      setStatus('loading')
      isLoadingRef.current = true
      setTranslateY(-THRESHOLD)
      try {
        await onRefresh?.()
        setStatus('success')
        successTimerRef.current = setTimeout(() => {
          setTranslateY(0)
          setStatus('normal')
        }, successDuration)
      } catch (error) {
        console.error('Refresh failed:', error)
        setTranslateY(0)
        setStatus('normal')
      } finally {
        isLoadingRef.current = false
      }
    } else {
      setTranslateY(0)
      setStatus('normal')
    }
  }

  const indicatorStyle: React.CSSProperties = {
    height: `${distance}px`,
    transition: isDragging ? 'none' : 'height 0.3s ease-out',
  }

  return (
    <div className="relative overflow-hidden">
      <div
        className="absolute top-0 left-0 right-0 flex items-center justify-center overflow-hidden"
        style={indicatorStyle}
      >
        <div className="flex flex-col items-center text-muted-foreground">
          {status === 'loading' ? (
            <svg className="animate-spin h-6 w-6 mb-2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
          ) : status === 'success' ? (
            <svg className="h-6 w-6 mb-2 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
            </svg>
          ) : (
            <svg
              className={cn('h-6 w-6 mb-2 transition-transform duration-300', status === 'loosing' && 'rotate-180')}
              fill="none" stroke="currentColor" viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
            </svg>
          )}
          <span className="text-sm">{statusText[status]}</span>
        </div>
      </div>

      <div
        ref={containerRef}
        className="transition-transform duration-300"
        style={{ transform: `translateY(${distance}px)` }}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        {children}
      </div>
    </div>
  )
}

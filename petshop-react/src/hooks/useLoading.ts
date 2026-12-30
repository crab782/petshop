import { useState, useEffect, useCallback, useRef } from 'react'

interface UseLoadingOptions {
  delay?: number // 延迟显示 loading 的时间（毫秒）
  minDuration?: number // 最小显示时间（毫秒）
}

interface UseLoadingReturn {
  isLoading: boolean
  startLoading: () => void
  stopLoading: () => void
  setLoading: (loading: boolean) => void
}

/**
 * 加载状态优化 Hook
 * 避免闪烁，提供平滑的加载体验
 */
export function useLoading({
  delay = 200,
  minDuration = 300
}: UseLoadingOptions = {}): UseLoadingReturn {
  const [isLoading, setIsLoading] = useState(false)
  const [showLoading, setShowLoading] = useState(false)
  const startTimeRef = useRef<number | null>(null)
  const timerRef = useRef<NodeJS.Timeout | null>(null)

  // 启动加载
  const startLoading = useCallback(() => {
    startTimeRef.current = Date.now()
    
    // 延迟显示 loading，避免闪烁
    timerRef.current = setTimeout(() => {
      setIsLoading(true)
      setShowLoading(true)
    }, delay)
  }, [delay])

  // 停止加载
  const stopLoading = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current)
      timerRef.current = null
    }

    if (startTimeRef.current) {
      const elapsed = Date.now() - startTimeRef.current
      const remaining = minDuration - elapsed

      if (remaining > 0) {
        // 确保最小显示时间
        setTimeout(() => {
          setIsLoading(false)
          setShowLoading(false)
          startTimeRef.current = null
        }, remaining)
      } else {
        setIsLoading(false)
        setShowLoading(false)
        startTimeRef.current = null
      }
    }
  }, [minDuration])

  // 直接设置加载状态
  const setLoading = useCallback((loading: boolean) => {
    if (loading) {
      startLoading()
    } else {
      stopLoading()
    }
  }, [startLoading, stopLoading])

  // 清理定时器
  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current)
      }
    }
  }, [])

  return {
    isLoading: showLoading,
    startLoading,
    stopLoading,
    setLoading
  }
}

export default useLoading

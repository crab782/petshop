import * as React from 'react'
import * as echarts from 'echarts'

export interface UseLazyChartOptions {
  option?: echarts.EChartsOption
  /** 是否使用 svg 渲染器，等同 Vue v-lazy-chart.svg */
  svg?: boolean
  /** 禁用动画，等同 Vue v-lazy-chart.noAnimation */
  noAnimation?: boolean
  /** 进入视口时的回调 */
  onReady?: (chart: echarts.ECharts) => void
  onError?: (error: unknown) => void
}

export interface UseLazyChartResult {
  containerRef: React.RefObject<HTMLDivElement>
  chart: echarts.ECharts | null
  ready: boolean
  resize: () => void
  dispose: () => void
}

const SKELETON_STYLE_ID = 'skeleton-animation-style'

function ensureSkeletonStyle(): void {
  if (!document.getElementById(SKELETON_STYLE_ID)) {
    const style = document.createElement('style')
    style.id = SKELETON_STYLE_ID
    style.textContent = `
      @keyframes skeleton-loading {
        0% { background-position: 200% 0; }
        100% { background-position: -200% 0; }
      }
    `
    document.head.appendChild(style)
  }
}

function createSkeleton(el: HTMLElement): void {
  ensureSkeletonStyle()
  el.style.position = 'relative'
  el.style.overflow = 'hidden'
  const skeleton = document.createElement('div')
  skeleton.className = 'chart-skeleton'
  skeleton.style.cssText = `
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
    background-size: 200% 100%;
    animation: skeleton-loading 1.5s infinite;
    display: flex;
    align-items: center;
    justify-content: center;
  `
  el.appendChild(skeleton)
}

function removeSkeleton(el: HTMLElement): void {
  el.querySelector('.chart-skeleton')?.remove()
}

/**
 * 对应 Vue directives/lazyChart.ts：
 * IntersectionObserver 进入视口后初始化 ECharts，支持骨架屏、svg/noAnimation modifiers 与 ResizeObserver 自适应。
 */
export function useLazyChart({
  option,
  svg = false,
  noAnimation = false,
  onReady,
  onError,
}: UseLazyChartOptions = {}): UseLazyChartResult {
  const containerRef = React.useRef<HTMLDivElement>(null)
  const chartRef = React.useRef<echarts.ECharts | null>(null)
  const optionRef = React.useRef(option)
  const onReadyRef = React.useRef(onReady)
  const onErrorRef = React.useRef(onError)
  optionRef.current = option
  onReadyRef.current = onReady
  onErrorRef.current = onError
  const [ready, setReady] = React.useState(false)

  const initChart = React.useCallback(() => {
    const el = containerRef.current
    if (!el || chartRef.current) return
    try {
      removeSkeleton(el)
      const chart = echarts.init(el, undefined, {
        renderer: svg ? 'svg' : 'canvas',
        devicePixelRatio: window.devicePixelRatio,
      })
      chartRef.current = chart
      const currentOption = optionRef.current
      if (currentOption) {
        chart.setOption({
          ...currentOption,
          animation: noAnimation ? false : currentOption.animation,
          progressive: currentOption.progressive || 1000,
          large: currentOption.large || true,
        })
      }
      setReady(true)
      onReadyRef.current?.(chart)
    } catch (error) {
      console.error('Failed to initialize chart:', error)
      el.textContent = ''
      const errorNode = document.createElement('div')
      errorNode.style.cssText = 'color: #f56c6c; text-align: center; padding: 20px;'
      errorNode.textContent = '图表加载失败'
      el.appendChild(errorNode)
      onErrorRef.current?.(error)
    }
  }, [svg, noAnimation])

  React.useEffect(() => {
    const el = containerRef.current
    if (!el) return
    createSkeleton(el)

    let observer: IntersectionObserver | null = null
    if (typeof IntersectionObserver === 'undefined') {
      initChart()
    } else {
      observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              initChart()
              observer?.unobserve(entry.target)
            }
          })
        },
        { rootMargin: '50px', threshold: 0.1 }
      )
      observer.observe(el)
    }

    let resizeObserver: ResizeObserver | null = null
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(() => {
        chartRef.current?.resize()
      })
      resizeObserver.observe(el)
    }

    return () => {
      observer?.disconnect()
      resizeObserver?.disconnect()
      chartRef.current?.dispose()
      chartRef.current = null
    }
  }, [initChart])

  React.useEffect(() => {
    if (chartRef.current && option) {
      chartRef.current.setOption(option, { notMerge: false })
    }
  }, [option])

  const resize = React.useCallback(() => chartRef.current?.resize(), [])
  const dispose = React.useCallback(() => {
    chartRef.current?.dispose()
    chartRef.current = null
    setReady(false)
  }, [])

  return { containerRef, chart: chartRef.current, ready, resize, dispose }
}

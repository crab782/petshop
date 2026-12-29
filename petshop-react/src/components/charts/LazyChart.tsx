import * as React from 'react'
import type * as echarts from 'echarts'
import { useLazyChart } from '@/hooks/useLazyChart'
import { cn } from '@/lib/utils'

export interface LazyChartHandle {
  chart: echarts.ECharts | null
  resize: () => void
  dispose: () => void
}

export interface LazyChartProps {
  option?: echarts.EChartsOption
  /** 对应 Vue v-lazy-chart.svg */
  svg?: boolean
  /** 对应 Vue v-lazy-chart.noAnimation */
  noAnimation?: boolean
  width?: string
  height?: string
  className?: string
  onReady?: (chart: echarts.ECharts) => void
  onError?: (error: unknown) => void
}

/** 对应 Vue v-lazy-chart 指令的组件化实现 */
export const LazyChart = React.forwardRef<LazyChartHandle, LazyChartProps>(
  ({ option, svg, noAnimation, width = '100%', height = '400px', className, onReady, onError }, ref) => {
    const { containerRef, chart, ready, resize, dispose } = useLazyChart({ option, svg, noAnimation, onReady, onError })

    React.useImperativeHandle(ref, () => ({ chart, resize, dispose }), [chart, resize, dispose])

    return (
      <div
        ref={containerRef}
        data-ready={ready ? 'true' : 'false'}
        className={cn('lazy-chart', className)}
        style={{ width, height }}
      />
    )
  }
)
LazyChart.displayName = 'LazyChart'

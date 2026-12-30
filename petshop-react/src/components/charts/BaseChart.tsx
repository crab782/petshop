/* eslint-disable react-refresh/only-export-components */
import * as React from 'react'
import * as echarts from 'echarts'
import { cn } from '@/lib/utils'

export interface BaseChartProps {
  option?: echarts.EChartsOption
  chartType?: string
  data?: unknown
  title?: string
  width?: string
  height?: string
  autoResize?: boolean
  theme?: string
  className?: string
  onChartClick?: (params: unknown) => void
  onChartReady?: (chart: echarts.ECharts) => void
}

export interface BaseChartHandle {
  chart: echarts.ECharts | null
  resize: () => void
  update: () => void
  dispose: () => void
}

function generateOption(chartType: string, data: any, title?: string): echarts.EChartsOption {
  const baseOption: echarts.EChartsOption = {
    title: title ? { text: title, left: 'center' } : undefined,
    tooltip: { trigger: chartType === 'pie' ? 'item' : 'axis' },
    legend: { orient: 'horizontal', bottom: 0 },
    grid: { left: '3%', right: '4%', bottom: '15%', top: '10%', containLabel: true },
  }

  switch (chartType) {
    case 'line':
      return {
        ...baseOption,
        xAxis: { type: 'category', data: data?.xAxis || [] },
        yAxis: { type: 'value' },
        series: [{ type: 'line', data: data?.series || [], smooth: true, areaStyle: { opacity: 0.3 } }],
      }
    case 'bar':
      return {
        ...baseOption,
        xAxis: { type: 'category', data: data?.categories || [] },
        yAxis: { type: 'value' },
        series: [{ type: 'bar', data: data?.values || [], itemStyle: { borderRadius: [4, 4, 0, 0] } }],
      }
    case 'pie':
      return {
        ...baseOption,
        series: [{
          type: 'pie',
          radius: ['40%', '70%'],
          center: ['50%', '50%'],
          data: data || [],
          emphasis: { itemStyle: { shadowBlur: 10, shadowOffsetX: 0, shadowColor: 'rgba(0, 0, 0, 0.5)' } },
          label: { show: true, formatter: '{b}: {d}%' },
        }],
      }
    case 'funnel':
      return {
        ...baseOption,
        series: [{
          type: 'funnel',
          left: '10%', top: 60, bottom: 60, width: '80%',
          min: 0, max: 100, minSize: '0%', maxSize: '100%',
          sort: 'descending', gap: 2,
          label: { show: true, position: 'inside' },
          data: data || [],
        }],
      }
    case 'radar':
      return {
        ...baseOption,
        radar: { indicator: data?.indicators || [], center: ['50%', '55%'], radius: '65%' },
        series: [{
          type: 'radar',
          data: [{ value: data?.values || [], name: title || '', areaStyle: { opacity: 0.3 } }],
        }],
      }
    case 'gauge':
      return {
        series: [{
          type: 'gauge',
          center: ['50%', '60%'], radius: '80%',
          detail: { formatter: '{value}', fontSize: 24 },
          data: [{ value: data?.value || 0, name: data?.name || '' }],
          axisLine: { lineStyle: { width: 20, color: [[0.3, '#67e0e3'], [0.7, '#37a2da'], [1, '#fd666d']] } },
        }],
      }
    case 'scatter':
      return {
        ...baseOption,
        xAxis: { type: 'value', name: 'X' },
        yAxis: { type: 'value', name: 'Y' },
        series: [{ type: 'scatter', symbolSize: 10, data: data || [] }],
      }
    case 'heatmap':
      return {
        ...baseOption,
        xAxis: {
          type: 'category',
          data: Array.from({ length: 24 }, (_, i) => `${i}:00`),
          splitArea: { show: true },
        },
        yAxis: {
          type: 'category',
          data: ['周一', '周二', '周三', '周四', '周五', '周六', '周日'],
          splitArea: { show: true },
        },
        visualMap: { min: 0, max: 100, calculable: true, orient: 'horizontal', left: 'center', bottom: '5%' },
        series: [{
          type: 'heatmap',
          data: (data || []).map(([x, y, value]: number[]) => [x, y, value]),
          label: { show: false },
          emphasis: { itemStyle: { shadowBlur: 10, shadowColor: 'rgba(0, 0, 0, 0.5)' } },
        }],
      }
    default:
      return baseOption
  }
}

/** 对应 Vue BaseChart.vue：onMounted/onUnmounted → useEffect，defineExpose → useImperativeHandle */
export const BaseChart = React.forwardRef<BaseChartHandle, BaseChartProps>(
  (
    {
      option,
      chartType,
      data,
      title,
      width = '100%',
      height = '400px',
      autoResize = true,
      theme = 'default',
      className,
      onChartClick,
      onChartReady,
    },
    ref
  ) => {
    const chartRef = React.useRef<HTMLDivElement>(null)
    const instanceRef = React.useRef<echarts.ECharts | null>(null)
    const onClickRef = React.useRef(onChartClick)
    const onReadyRef = React.useRef(onChartReady)
    onClickRef.current = onChartClick
    onReadyRef.current = onChartReady

    const chartOption = React.useMemo<echarts.EChartsOption>(() => {
      if (option) return option
      if (!data) return {}
      return generateOption(chartType || 'line', data, title)
    }, [option, chartType, data, title])

    React.useEffect(() => {
      if (!chartRef.current) return
      const chart = echarts.init(chartRef.current, theme)
      instanceRef.current = chart
      chart.on('click', (params) => onClickRef.current?.(params))
      onReadyRef.current?.(chart)

      const resize = () => chart.resize()
      if (autoResize) window.addEventListener('resize', resize)

      return () => {
        if (autoResize) window.removeEventListener('resize', resize)
        chart.dispose()
        instanceRef.current = null
      }
    }, [theme, autoResize])

    React.useEffect(() => {
      instanceRef.current?.setOption(chartOption, true)
    }, [chartOption])

    React.useImperativeHandle(ref, () => ({
      get chart() { return instanceRef.current },
      resize: () => instanceRef.current?.resize(),
      update: () => instanceRef.current?.setOption(chartOption, true),
      dispose: () => {
        instanceRef.current?.dispose()
        instanceRef.current = null
      },
    }), [chartOption])

    return (
      <div
        ref={chartRef}
        className={cn('base-chart', className)}
        style={{ width, height, minHeight: 300 }}
      />
    )
  }
)
BaseChart.displayName = 'BaseChart'

export { generateOption }

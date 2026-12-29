import * as React from 'react'
import * as echarts from 'echarts'

export interface EventTrendChartProps {
  data?: { dates?: string[]; counts?: number[] } | null
}

/** 对应 Vue analytics/EventTrendChart.vue */
export function EventTrendChart({ data }: EventTrendChartProps) {
  const chartRef = React.useRef<HTMLDivElement>(null)
  const instanceRef = React.useRef<echarts.ECharts | null>(null)

  React.useEffect(() => {
    if (!chartRef.current) return
    const chart = echarts.init(chartRef.current)
    instanceRef.current = chart
    const resize = () => chart.resize()
    window.addEventListener('resize', resize)
    return () => {
      window.removeEventListener('resize', resize)
      chart.dispose()
      instanceRef.current = null
    }
  }, [])

  React.useEffect(() => {
    instanceRef.current?.setOption({
      tooltip: { trigger: 'axis' },
      xAxis: { type: 'category', data: data?.dates || [] },
      yAxis: { type: 'value' },
      series: [{
        name: '事件数',
        type: 'line',
        data: data?.counts || [],
        smooth: true,
        itemStyle: { color: '#409EFF' },
      }],
    }, true)
  }, [data])

  return <div ref={chartRef} style={{ width: '100%', height: 300 }} />
}

import * as React from 'react'
import * as echarts from 'echarts'

export interface EventDistributionChartProps {
  data?: { eventsByName?: Record<string, number> } | null
}

/** 对应 Vue analytics/EventDistributionChart.vue */
export function EventDistributionChart({ data }: EventDistributionChartProps) {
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
    const pieData = Object.entries(data?.eventsByName || {}).map(([name, count]) => ({ name, value: count }))
    instanceRef.current?.setOption({
      tooltip: { trigger: 'item', formatter: '{a} <br/>{b}: {c} ({d}%)' },
      legend: { orient: 'vertical', left: 'left' },
      series: [{
        name: '事件类型',
        type: 'pie',
        radius: '50%',
        data: pieData,
        emphasis: { itemStyle: { shadowBlur: 10, shadowOffsetX: 0, shadowColor: 'rgba(0, 0, 0, 0.5)' } },
      }],
    }, true)
  }, [data])

  return <div ref={chartRef} style={{ width: '100%', height: 300 }} />
}

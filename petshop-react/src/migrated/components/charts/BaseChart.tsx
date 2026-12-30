// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：components/charts/BaseChart.vue */
import * as React from 'react'
import { useCompatSetup, __bindRef } from '@/migration/compat'
import { ref, onMounted, onUnmounted, watch, computed } from '@/migration/compat'
import * as echarts from 'echarts'
import './BaseChart.migrated.css'
import { withDefaults, defineProps, defineEmits, defineExpose } from '@/migration/compat'
const BaseChartPage: any = undefined
const width: any = undefined
const height: any = undefined



export const BaseChart = BaseChartPage
export default React.forwardRef(function BaseChartPage(_props, __exposeRef) {
  const __vm = useCompatSetup(() => {
interface Props {
  option?: echarts.EChartsOption
  chartType?: string
  data?: unknown
  title?: string
  width?: string
  height?: string
  autoResize?: boolean
  theme?: string
}

const props = withDefaults(defineProps<Props>(), {
  width: '100%',
  height: '400px',
  autoResize: true,
  theme: 'default'
})

const emit = defineEmits<{
  (e: 'chartClick', params: unknown): void
  (e: 'chartReady', chart: echarts.ECharts): void
}>()

const chartRef = ref<HTMLDivElement>()
let chart: echarts.ECharts | null = null

const chartOption = computed(() => {
  if (props.option) {
    return props.option
  }

  if (!props.data) {
    return {}
  }

  return generateOption(props.chartType || 'line', props.data, props.title)
})

function generateOption(chartType: string, data: unknown, title?: string): echarts.EChartsOption {
  const baseOption: echarts.EChartsOption = {
    title: title ? { text: title, left: 'center' } : undefined,
    tooltip: {
      trigger: chartType === 'pie' ? 'item' : 'axis'
    },
    legend: {
      orient: 'horizontal',
      bottom: 0
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '15%',
      top: '10%',
      containLabel: true
    }
  }

  switch (chartType) {
    case 'line':
      return {
        ...baseOption,
        xAxis: {
          type: 'category',
          data: (data as { xAxis: string[] }).xAxis || []
        },
        yAxis: {
          type: 'value'
        },
        series: [{
          type: 'line',
          data: (data as { series: number[] }).series || [],
          smooth: true,
          areaStyle: { opacity: 0.3 }
        }]
      }

    case 'bar':
      return {
        ...baseOption,
        xAxis: {
          type: 'category',
          data: (data as { categories: string[] }).categories || []
        },
        yAxis: {
          type: 'value'
        },
        series: [{
          type: 'bar',
          data: (data as { values: number[] }).values || [],
          itemStyle: { borderRadius: [4, 4, 0, 0] }
        }]
      }

    case 'pie':
      return {
        ...baseOption,
        series: [{
          type: 'pie',
          radius: ['40%', '70%'],
          center: ['50%', '50%'],
          data: data as { name: string; value: number }[],
          emphasis: {
            itemStyle: {
              shadowBlur: 10,
              shadowOffsetX: 0,
              shadowColor: 'rgba(0, 0, 0, 0.5)'
            }
          },
          label: {
            show: true,
            formatter: '{b}: {d}%'
          }
        }]
      }

    case 'funnel':
      return {
        ...baseOption,
        series: [{
          type: 'funnel',
          left: '10%',
          top: 60,
          bottom: 60,
          width: '80%',
          min: 0,
          max: 100,
          minSize: '0%',
          maxSize: '100%',
          sort: 'descending',
          gap: 2,
          label: {
            show: true,
            position: 'inside'
          },
          data: data as { name: string; value: number }[]
        }]
      }

    case 'radar':
      const radarData = data as { indicators: { name: string; max: number }[]; values: number[] }
      return {
        ...baseOption,
        radar: {
          indicator: radarData?.indicators || [],
          center: ['50%', '55%'],
          radius: '65%'
        },
        series: [{
          type: 'radar',
          data: [{
            value: radarData?.values || [],
            name: title || '',
            areaStyle: { opacity: 0.3 }
          }]
        }]
      }

    case 'gauge':
      const gaugeData = data as { value: number; name: string }
      return {
        series: [{
          type: 'gauge',
          center: ['50%', '60%'],
          radius: '80%',
          detail: {
            formatter: '{value}',
            fontSize: 24
          },
          data: [{
            value: gaugeData?.value || 0,
            name: gaugeData?.name || ''
          }],
          axisLine: {
            lineStyle: {
              width: 20,
              color: [
                [0.3, '#67e0e3'],
                [0.7, '#37a2da'],
                [1, '#fd666d']
              ]
            }
          }
        }]
      }

    case 'scatter':
      const scatterData = data as number[][]
      return {
        ...baseOption,
        xAxis: { type: 'value', name: 'X' },
        yAxis: { type: 'value', name: 'Y' },
        series: [{
          type: 'scatter',
          symbolSize: 10,
          data: scatterData || []
        }]
      }

    case 'heatmap':
      const heatmapData = data as number[][]
      const hours = Array.from({ length: 24 }, (_, i) => i + ':00')
      const days = ['周一', '周二', '周三', '周四', '周五', '周六', '周日']
      return {
        ...baseOption,
        xAxis: {
          type: 'category',
          data: hours,
          splitArea: { show: true }
        },
        yAxis: {
          type: 'category',
          data: days,
          splitArea: { show: true }
        },
        visualMap: {
          min: 0,
          max: 100,
          calculable: true,
          orient: 'horizontal',
          left: 'center',
          bottom: '5%'
        },
        series: [{
          type: 'heatmap',
          data: heatmapData?.map(([x, y, value]) => [x, y, value]) || [],
          label: { show: false },
          emphasis: {
            itemStyle: { shadowBlur: 10, shadowColor: 'rgba(0, 0, 0, 0.5)' }
          }
        }]
      }

    default:
      return baseOption
  }
}

function initChart() {
  if (!chartRef.value) return

  chart = echarts.init(chartRef.value, props.theme)
  chart.setOption(chartOption.value)

  chart.on('click', (params) => {
    emit('chartClick', params)
  })

  emit('chartReady', chart)
}

function updateChart() {
  if (!chart) return
  chart.setOption(chartOption.value, true)
}

function resizeChart() {
  if (!chart) return
  chart.resize()
}

function disposeChart() {
  if (!chart) return
  chart.dispose()
  chart = null
}

watch(chartOption, () => {
  updateChart()
}, { deep: true })

onMounted(() => {
  initChart()

  if (props.autoResize) {
    window.addEventListener('resize', resizeChart)
  }
})

onUnmounted(() => {
  if (props.autoResize) {
    window.removeEventListener('resize', resizeChart)
  }
  disposeChart()
})

defineExpose({ get chart() { return chart }, resize: resizeChart, update: updateChart, dispose: disposeChart })

    return { __jsx: () => (
<div className={"vs-u7ryv7 base-chart"} ref={__bindRef(chartRef)} style={[{ width: width, height: height }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} />
    ) }
  })
  // defineExpose 暴露的对象通过 ref 提供给父组件（对应 Vue 组件实例 ref）
  React.useImperativeHandle(__exposeRef, () => __vm.__exposed || {}, [])
  return __vm.__jsx()
})

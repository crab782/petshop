// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：components/analytics/EventDistributionChart.vue */
import * as React from 'react'
import { useCompatSetup, __bindRef } from '@/migration/compat'
import { ref, onMounted, watch } from '@/migration/compat'
import * as echarts from 'echarts'
import { defineProps } from '@/migration/compat'


export const EventDistributionChart = EventDistributionChartPage
export default function EventDistributionChartPage() {
  const __vm = useCompatSetup(() => {
const props = defineProps<{
  data: any
}>()

const chartRef = ref<HTMLElement>()
let chart: echarts.ECharts | null = null

const initChart = () => {
  if (!chartRef.value) return
  
  chart = echarts.init(chartRef.value)
  
  const pieData = Object.entries(props.data?.eventsByName || {}).map(([name, count]) => ({
    name,
    value: count
  }))
  
  const option = {
    tooltip: {
      trigger: 'item',
      formatter: '{a} <br/>{b}: {c} ({d}%)'
    },
    legend: {
      orient: 'vertical',
      left: 'left'
    },
    series: [
      {
        name: '事件类型',
        type: 'pie',
        radius: '50%',
        data: pieData,
        emphasis: {
          itemStyle: {
            shadowBlur: 10,
            shadowOffsetX: 0,
            shadowColor: 'rgba(0, 0, 0, 0.5)'
          }
        }
      }
    ]
  }
  
  chart.setOption(option)
}

watch(() => props.data, () => {
  initChart()
}, { deep: true })

onMounted(() => {
  initChart()
})

    return { __jsx: () => (
<div className={"vs-7ghppp"} ref={__bindRef(chartRef)} style={["width: 100%; height: 300px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} />
    ) }
  })
  return __vm.__jsx()
}

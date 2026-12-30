// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：components/analytics/EventTrendChart.vue */
import * as React from 'react'
import { __bindRef, useCompatSetup } from '@/migration/compat'
import { ref, onMounted, watch } from '@/migration/compat'
import * as echarts from 'echarts'
import { defineProps } from '@/migration/compat'


export const EventTrendChart = EventTrendChartPage
export default function EventTrendChartPage() {
  const __vm = useCompatSetup(() => {
const props = defineProps<{
  data: any
}>()

const chartRef = ref<HTMLElement>()
let chart: echarts.ECharts | null = null

const initChart = () => {
  if (!chartRef.value) return
  
  chart = echarts.init(chartRef.value)
  
  const option = {
    tooltip: {
      trigger: 'axis'
    },
    xAxis: {
      type: 'category',
      data: props.data?.dates || []
    },
    yAxis: {
      type: 'value'
    },
    series: [
      {
        name: '事件数',
        type: 'line',
        data: props.data?.counts || [],
        smooth: true,
        itemStyle: {
          color: '#409EFF'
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
<div ref={__bindRef(chartRef)} className={"vs-fylmtk"} style={["width: 100%; height: 300px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} />
    ) }
  })
  return __vm.__jsx()
}

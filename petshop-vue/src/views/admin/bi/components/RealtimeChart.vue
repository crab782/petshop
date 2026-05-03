<script setup lang="ts">
import { ref, watch, onMounted, onUnmounted, onDeactivated } from 'vue'
import type { EChartsOption } from 'echarts'
import * as echarts from 'echarts'
import Card from '@/components/ui/card/Card.vue'
import CardHeader from '@/components/ui/card/CardHeader.vue'
import CardTitle from '@/components/ui/card/CardTitle.vue'
import CardContent from '@/components/ui/card/CardContent.vue'

interface ChartDataPoint {
  name?: string
  value: any
  time?: string
  [key: string]: any
}

interface Props {
  chartType: 'line' | 'bar' | 'area'
  data: ChartDataPoint[]
  title?: string
  options?: EChartsOption
  height?: string
  showLegend?: boolean
  showGrid?: boolean
  enableZoom?: boolean
  autoResize?: boolean
  loading?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  title: '',
  options: () => ({}),
  height: '350px',
  showLegend: true,
  showGrid: true,
  enableZoom: true,
  autoResize: true,
  loading: false
})

const emit = defineEmits<{
  dataZoom: [range: { start: number; end: number }]
  click: [data: ChartDataPoint]
}>()

const chartRef = ref<HTMLElement | null>(null)
let chartInstance: echarts.ECharts | null = null
const containerRef = ref<HTMLElement | null>(null)

const defaultOption = ref<EChartsOption>({
  tooltip: {
    trigger: 'axis',
    axisPointer: {
      type: 'cross'
    }
  },
  grid: {
    left: '3%',
    right: '4%',
    bottom: '3%',
    top: '10%',
    containLabel: true
  },
  xAxis: {
    type: 'category',
    boundaryGap: false,
    data: []
  },
  yAxis: {
    type: 'value',
    scale: true
  },
  dataZoom: [
    {
      type: 'slider',
      show: true,
      start: 0,
      end: 100,
      bottom: 10
    },
    {
      type: 'inside',
      start: 0,
      end: 100
    }
  ],
  series: []
})

const getSeriesConfig = () => {
  if (props.chartType === 'line') {
    return {
      type: 'line' as const,
      smooth: true,
      symbol: 'circle',
      symbolSize: 8,
      lineStyle: {
        width: 3
      },
      areaStyle: {
        opacity: 0
      }
    }
  }
  
  if (props.chartType === 'area') {
    return {
      type: 'line' as const,
      smooth: true,
      symbol: 'circle',
      symbolSize: 8,
      lineStyle: {
        width: 3
      },
      areaStyle: {
        opacity: 0.3
      }
    }
  }
  
  return {
    type: 'bar' as const,
    barWidth: '60%',
    itemStyle: {
      borderRadius: [4, 4, 0, 0]
    }
  }
}

const initChart = () => {
  if (!chartRef.value) return
  
  chartInstance = echarts.init(chartRef.value)
  
  const option: EChartsOption = {
    ...defaultOption.value,
    ...props.options,
    legend: props.showLegend ? {
      show: true,
      bottom: 0,
      ...props.options?.legend
    } : {
      show: false
    },
    grid: props.showGrid ? {
      ...defaultOption.value.grid,
      ...props.options?.grid
    } : {
      left: 0,
      right: 0,
      bottom: 0,
      top: 0
    },
    dataZoom: props.enableZoom ? {
      ...defaultOption.value.dataZoom,
      ...props.options?.dataZoom
    } : undefined,
    series: props.options?.series || [{
      ...getSeriesConfig(),
      data: []
    }]
  }
  
  chartInstance.setOption(option)
  
  chartInstance.on('click', (params: any) => {
    emit('click', params.data)
  })
  
  chartInstance.on('dataZoom', (params: any) => {
    const start = params.start || 0
    const end = params.end || 100
    emit('dataZoom', { start, end })
  })
}

const updateChart = () => {
  if (!chartInstance || !props.data || props.data.length === 0) return
  
  const timeData = props.data.map(item => item.time || item.name || '')
  const valueData = props.data.map(item => item.value)
  
  const seriesConfig = {
    ...getSeriesConfig(),
    data: valueData
  }
  
  const option: EChartsOption = {
    xAxis: {
      data: timeData
    },
    series: props.options?.series || [seriesConfig]
  }
  
  chartInstance.setOption(option)
}

const resizeChart = () => {
  chartInstance?.resize()
}

watch(() => props.data, () => {
  updateChart()
}, { deep: true })

watch(() => props.options, () => {
  initChart()
  updateChart()
}, { deep: true })

watch(() => props.loading, (newVal) => {
  if (chartInstance && newVal) {
    chartInstance.showLoading()
  } else if (chartInstance) {
    chartInstance.hideLoading()
  }
})

onMounted(() => {
  initChart()
  updateChart()
  
  if (props.autoResize) {
    window.addEventListener('resize', resizeChart)
  }
})

onUnmounted(() => {
  if (chartInstance) {
    chartInstance.dispose()
    chartInstance = null
  }
  
  if (props.autoResize) {
    window.removeEventListener('resize', resizeChart)
  }
})

onDeactivated(() => {
  if (chartInstance) {
    chartInstance.hideLoading()
  }
})

defineExpose({
  resize: resizeChart,
  getInstance: () => chartInstance
})
</script>

<template>
  <Card class="transition-shadow hover:shadow-lg">
    <CardHeader v-if="title">
      <div class="flex justify-between items-center">
        <CardTitle class="text-base font-semibold text-gray-800">{{ title }}</CardTitle>
        <slot name="header-actions"></slot>
      </div>
    </CardHeader>
    
    <CardContent>
      <div ref="containerRef" class="relative w-full" :style="{ height }">
        <div ref="chartRef" class="w-full h-full"></div>
        <div
          v-if="loading"
          class="absolute inset-0 flex items-center justify-center bg-white/50"
        >
          <div class="flex items-center gap-2 text-muted-foreground">
            <svg class="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            <span>加载中...</span>
          </div>
        </div>
      </div>
      
      <slot name="footer"></slot>
    </CardContent>
  </Card>
</template>

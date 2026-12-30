// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/bi/components/RegionHeatmap.vue */
import * as React from 'react'
import { useCompatSetup, __bindRef } from '@/migration/compat'

import { ref, watch, onMounted, onUnmounted, computed } from '@/migration/compat'
import { Map, ArrowLeft, Loader2 } from '@/migration/compat/icons'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import type { EChartsOption } from 'echarts'
import * as echarts from 'echarts'
import { withDefaults, defineProps, defineEmits, defineExpose } from '@/migration/compat'
const RegionHeatmapPage: any = undefined
const title: any = undefined
const loading: any = undefined
const data: any = undefined



export const RegionHeatmap = RegionHeatmapPage
export default React.forwardRef(function RegionHeatmapPage(_props, __exposeRef) {
  const __vm = useCompatSetup(() => {
interface RegionDataPoint {
  name: string
  value: number
  code?: string
  level?: 'province' | 'city' | 'district'
  children?: RegionDataPoint[]
}

interface Props {
  data: RegionDataPoint[]
  regionLevel?: 'province' | 'city' | 'district'
  metricType?: 'revenue' | 'orders' | 'users' | 'appointments'
  title?: string
  height?: string
  loading?: boolean
  enableDrillDown?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  regionLevel: 'province',
  metricType: 'revenue',
  title: '',
  height: '500px',
  loading: false,
  enableDrillDown: true
})

const emit = defineEmits<{
  regionClick: [region: RegionDataPoint]
  drillDown: [region: RegionDataPoint]
  drillUp: []
}>()

const chartRef = ref<HTMLElement | null>(null)
let chartInstance: echarts.ECharts | null = null
const currentLevel = ref<'province' | 'city' | 'district'>('province')
const currentRegionCode = ref<string>('china')
const regionStack = ref<string[]>([])

const colorMap = {
  revenue: ['#313695', '#4575b4', '#74add1', '#abd9e9', '#e0f3f8', '#ffffbf', '#fee090', '#fdae61', '#f46d43', '#d73027', '#a50026'],
  orders: ['#f7fbff', '#deebf7', '#c6dbef', '#9ecae1', '#6baed6', '#4292c6', '#2171b5', '#08519c', '#08306b'],
  users: ['#fff7fb', '#ece7f2', '#d0d1e6', '#a6bddb', '#74a9cf', '#3690c0', '#0570b0', '#045a8d', '#023858'],
  appointments: ['#f7fcf5', '#e5f5e0', '#c7e9c0', '#a1d99b', '#74c476', '#41ab5d', '#238b45', '#006d2c', '#00441b']
}

const metricTitleMap = {
  revenue: '营收',
  orders: '订单数',
  users: '用户数',
  appointments: '预约数'
}

const getOption = computed((): EChartsOption => {
  return {
    tooltip: {
      trigger: 'item',
      formatter: (params: any) => {
        if (!params.value) return `${params.name}: 无数据`
        const value = Array.isArray(params.value) ? params.value[1] : params.value
        return `${params.name}<br/>${metricTitleMap[props.metricType]}: ${value}`
      }
    },
    visualMap: {
      min: 0,
      max: getMaxValue(),
      left: 'left',
      bottom: '20',
      text: ['高', '低'],
      calculable: true,
      inRange: {
        color: colorMap[props.metricType]
      },
      textStyle: {
        color: '#333'
      }
    },
    geo: {
      map: currentRegionCode.value === 'china' ? 'china' : currentRegionCode.value,
      roam: true,
      zoom: 1.2,
      label: {
        show: currentLevel.value === 'province',
        color: '#333',
        fontSize: 10
      },
      itemStyle: {
        areaColor: '#f3f3f3',
        borderColor: '#999',
        borderWidth: 1
      },
      emphasis: {
        itemStyle: {
          areaColor: '#2a333d'
        },
        label: {
          color: '#fff'
        }
      },
      select: {
        itemStyle: {
          areaColor: '#E8E8E8'
        }
      }
    },
    series: [
      {
        name: metricTitleMap[props.metricType],
        type: 'heatmap',
        coordinateSystem: 'geo',
        data: prepareHeatmapData(),
        emphasis: {
          itemStyle: {
            areaColor: '#2a333d'
          }
        }
      }
    ]
  }
})

const getMaxValue = () => {
  if (!props.data || props.data.length === 0) return 100
  const max = Math.max(...props.data.map(item => item.value))
  return max || 100
}

const prepareHeatmapData = () => {
  if (!props.data) return []
  return props.data.map(item => ({
    name: item.name,
    value: item.value
  }))
}

const initChart = () => {
  if (!chartRef.value) return
  
  chartInstance = echarts.init(chartRef.value)
  chartInstance.setOption(getOption.value)
  
  chartInstance.on('click', (params: any) => {
    const regionData = props.data.find(item => item.name === params.name)
    if (regionData) {
      emit('regionClick', regionData)
      
      if (props.enableDrillDown && regionData.children && regionData.children.length > 0) {
        drillDown(regionData)
      }
    }
  })
}

const drillDown = (region: RegionDataPoint) => {
  if (!region.children || region.children.length === 0) {
    return
  }
  
  regionStack.value.push(currentRegionCode.value)
  currentRegionCode.value = region.code || region.name
  currentLevel.value = region.level || 'city'
  
  emit('drillDown', region)
  
  if (chartInstance) {
    chartInstance.dispose()
    chartInstance = echarts.init(chartRef.value)
    chartInstance.setOption(getOption.value)
  }
}

const drillUp = () => {
  if (regionStack.value.length === 0) {
    return
  }
  
  const prevCode = regionStack.value.pop() || 'china'
  currentRegionCode.value = prevCode
  currentLevel.value = prevCode === 'china' ? 'province' : 'city'
  
  emit('drillUp')
  
  if (chartInstance) {
    chartInstance.dispose()
    chartInstance = echarts.init(chartRef.value)
    chartInstance.setOption(getOption.value)
  }
}

const resizeChart = () => {
  chartInstance?.resize()
}

watch(() => props.data, () => {
  if (chartInstance) {
    chartInstance.dispose()
    chartInstance = echarts.init(chartRef.value)
    chartInstance.setOption(getOption.value)
  }
}, { deep: true })

watch(() => props.metricType, () => {
  if (chartInstance) {
    chartInstance.setOption(getOption.value)
  }
})

onMounted(() => {
  initChart()
  
    const __compatWindowListener1 = resizeChart
    const __compatWindowListener1 = __compatWindowListener1
  window.addEventListener('resize', __compatWindowListener1)
  onUnmounted(() => window.removeEventListener('resize', __compatWindowListener1))
  onUnmounted(() => window.removeEventListener('resize', __compatWindowListener1))
})

onUnmounted(() => {
  if (chartInstance) {
    chartInstance.dispose()
    chartInstance = null
  }
  
  window.removeEventListener('resize', resizeChart)
})

defineExpose({ resize: resizeChart, get drillUp() { return drillUp }, getCurrentLevel: () => currentLevel.value, getCurrentRegionCode: () => currentRegionCode.value })

    return { __jsx: () => (
<Card className={"vs-voq3e1 region-heatmap-card transition-all hover:shadow-lg"}>{title ? (<CardHeader ><div className={"flex justify-between items-center"}><CardTitle className={"text-base font-semibold text-gray-900"}>{title}</CardTitle>
<div className={"flex items-center gap-2"}>{currentLevel.value !== 'province' ? (<Badge variant={"secondary"}> 当前层级：
{currentLevel.value === 'city' ? '城市' : currentLevel.value === 'district' ? '区县' : '省份'}</Badge>) : null}
{regionStack.value?.length > 0 ? (<Button size={"sm"} onClick={drillUp}><ArrowLeft className={"w-4 h-4 mr-1"} />
 返回上一级 </Button>) : null}</div></div></CardHeader>) : null}
<CardContent ><div className={"relative"} style={[{ height }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><div className={"w-full h-full"} ref={__bindRef(chartRef)} />
{loading ? (<div className={"absolute inset-0 flex items-center justify-center bg-white/80"}><Loader2 className={"w-6 h-6 animate-spin text-gray-400"} /></div>) : null}</div>
{!loading && data.length === 0 ? (<div className={"text-center py-10 text-gray-500"}> 暂无区域数据 </div>) : null}</CardContent></Card>
    ) }
  })
  // defineExpose 暴露的对象通过 ref 提供给父组件（对应 Vue 组件实例 ref）
  React.useImperativeHandle(__exposeRef, () => __vm.__exposed || {}, [])
  return __vm.__jsx()
})

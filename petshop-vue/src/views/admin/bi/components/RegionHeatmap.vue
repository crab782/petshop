<script setup lang="ts">
import { ref, watch, onMounted, onUnmounted, computed } from 'vue'
import { ElCard, ElLoading, ElMessage } from 'element-plus'
import type { EChartsOption } from 'echarts'
import * as echarts from 'echarts'
import 'echarts/maps/china'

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
    ElMessage.warning('该区域暂无下级数据')
    return
  }
  
  regionStack.push(currentRegionCode.value)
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
    ElMessage.info('已经是最顶层级')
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
  
  window.addEventListener('resize', resizeChart)
})

onUnmounted(() => {
  if (chartInstance) {
    chartInstance.dispose()
    chartInstance = null
  }
  
  window.removeEventListener('resize', resizeChart)
})

defineExpose({
  resize: resizeChart,
  drillUp,
  getCurrentLevel: () => currentLevel.value,
  getCurrentRegionCode: () => currentRegionCode.value
})
</script>

<template>
  <ElCard class="region-heatmap-card" shadow="hover">
    <template v-if="title" #header>
      <div class="chart-header">
        <span class="chart-title">{{ title }}</span>
        <div class="header-actions">
          <el-tag v-if="currentLevel !== 'province'" type="info" size="small" class="mr-2">
            当前层级：{{ currentLevel === 'city' ? '城市' : currentLevel === 'district' ? '区县' : '省份' }}
          </el-tag>
          <el-button
            v-if="regionStack.length > 0"
            type="primary"
            size="small"
            @click="drillUp"
          >
            返回上一级
          </el-button>
        </div>
      </div>
    </template>
    
    <div class="chart-container" :style="{ height }">
      <div ref="chartRef" class="chart-wrapper"></div>
      <ElLoading v-if="loading" :visible="loading" />
    </div>
    
    <div v-if="!loading && data.length === 0" class="empty-data">
      <el-empty description="暂无区域数据" />
    </div>
  </ElCard>
</template>

<style scoped>
.region-heatmap-card {
  border-radius: 8px;
  transition: all 0.3s ease;
}

.region-heatmap-card:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.chart-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.chart-title {
  font-size: 16px;
  font-weight: 600;
  color: #333;
}

.header-actions {
  display: flex;
  gap: 8px;
  align-items: center;
}

.mr-2 {
  margin-right: 8px;
}

.chart-container {
  position: relative;
  width: 100%;
  height: 100%;
}

.chart-wrapper {
  width: 100%;
  height: 100%;
}

.empty-data {
  padding: 40px 0;
}
</style>

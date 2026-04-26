<template>
  <div class="region-heatmap">
    <el-card class="header-card">
      <div class="header-content">
        <div class="title-section">
          <h2>区域热力图</h2>
        </div>
        <div class="filter-section">
          <el-radio-group v-model="timeDimension" size="default">
            <el-radio-button label="realtime">实时</el-radio-button>
            <el-radio-button label="today">今日</el-radio-button>
            <el-radio-button label="week">本周</el-radio-button>
            <el-radio-button label="custom">自定义</el-radio-button>
          </el-radio-group>
          
          <el-date-picker
            v-if="timeDimension === 'custom'"
            v-model="customDateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            size="default"
            style="margin-left: 12px"
          />
          
          <el-select
            v-model="dataType"
            placeholder="选择数据类型"
            size="default"
            style="margin-left: 12px; width: 150px"
          >
            <el-option label="订单量" value="orders" />
            <el-option label="销售额" value="sales" />
            <el-option label="用户数" value="users" />
            <el-option label="商品数" value="products" />
          </el-select>
        </div>
      </div>
    </el-card>

    <el-row :gutter="16">
      <el-col :xs="24" :lg="18">
        <el-card class="map-card">
          <template #header>
            <div class="card-header">
              <span>{{ getMapTitle() }}</span>
              <el-tag size="small">{{ currentLevel }}</el-tag>
            </div>
          </template>
          <div ref="mapChartRef" class="map-container"></div>
        </el-card>
      </el-col>

      <el-col :xs="24" :lg="6">
        <el-card class="anomaly-card">
          <template #header>
            <span>异常检测</span>
          </template>
          
          <el-alert
            v-for="anomaly in anomalies"
            :key="anomaly.region"
            :title="anomaly.region"
            :type="getAnomalyType(anomaly.surgePercentage)"
            :closable="false"
            style="margin-bottom: 12px"
          >
            <template #default>
              <div class="anomaly-content">
                <div class="anomaly-metric">
                  <span class="label">指标:</span>
                  <span class="value">{{ anomaly.metric }}</span>
                </div>
                <div class="anomaly-surge">
                  <span class="label">涨幅:</span>
                  <span class="value surge" :class="{ 'highlight': anomaly.surgePercentage > 300 }">
                    +{{ anomaly.surgePercentage }}%
                  </span>
                </div>
                <div class="anomaly-analysis">
                  <span class="label">分析:</span>
                  <span class="value">{{ anomaly.analysis }}</span>
                </div>
              </div>
            </template>
          </el-alert>
          
          <el-empty v-if="anomalies.length === 0" description="暂无异常数据" />
        </el-card>

        <el-card class="stats-card" style="margin-top: 16px">
          <template #header>
            <span>区域统计</span>
          </template>
          <el-descriptions :column="1" size="small">
            <el-descriptions-item label="最高值区域">
              {{ stats.topRegion || '-' }}
            </el-descriptions-item>
            <el-descriptions-item label="最高值">
              {{ formatNumber(stats.topValue) }}
            </el-descriptions-item>
            <el-descriptions-item label="最低值区域">
              {{ stats.bottomRegion || '-' }}
            </el-descriptions-item>
            <el-descriptions-item label="最低值">
              {{ formatNumber(stats.bottomValue) }}
            </el-descriptions-item>
            <el-descriptions-item label="平均值">
              {{ formatNumber(stats.average) }}
            </el-descriptions-item>
            <el-descriptions-item label="总计">
              {{ formatNumber(stats.total) }}
            </el-descriptions-item>
          </el-descriptions>
        </el-card>
      </el-col>
    </el-row>

    <el-dialog v-model="regionDetailVisible" :title="selectedRegion" width="600px">
      <el-descriptions :column="2" border>
        <el-descriptions-item label="区域名称">{{ selectedRegion }}</el-descriptions-item>
        <el-descriptions-item label="数据值">{{ formatNumber(selectedRegionData.value) }}</el-descriptions-item>
        <el-descriptions-item label="环比增长">{{ selectedRegionData.growth }}%</el-descriptions-item>
        <el-descriptions-item label="订单量">{{ formatNumber(selectedRegionData.orders) }}</el-descriptions-item>
        <el-descriptions-item label="销售额">¥{{ formatNumber(selectedRegionData.sales) }}</el-descriptions-item>
        <el-descriptions-item label="用户数">{{ formatNumber(selectedRegionData.users) }}</el-descriptions-item>
      </el-descriptions>
      
      <div ref="regionChartRef" class="region-chart-container" style="margin-top: 20px"></div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, onUnmounted, watch } from 'vue'
import { ElMessage } from 'element-plus'
import * as echarts from 'echarts'
import type { ECharts } from 'echarts'
import 'echarts/map/js/china.js'

interface Anomaly {
  region: string
  metric: string
  surgePercentage: number
  analysis: string
}

interface RegionStats {
  topRegion: string
  topValue: number
  bottomRegion: string
  bottomValue: number
  average: number
  total: number
}

interface RegionData {
  name: string
  value: number
  growth: number
  orders: number
  sales: number
  users: number
}

const mapChartRef = ref<HTMLElement>()
const regionChartRef = ref<HTMLElement>()
let mapChart: ECharts | null = null
let regionChart: ECharts | null = null

const timeDimension = ref('realtime')
const customDateRange = ref<[Date, Date] | null>(null)
const dataType = ref('orders')
const currentLevel = ref('province')
const selectedProvince = ref('')

const anomalies = ref<Anomaly[]>([])
const stats = reactive<RegionStats>({
  topRegion: '',
  topValue: 0,
  bottomRegion: '',
  bottomValue: 0,
  average: 0,
  total: 0
})

const regionDetailVisible = ref(false)
const selectedRegion = ref('')
const selectedRegionData = reactive<RegionData>({
  name: '',
  value: 0,
  growth: 0,
  orders: 0,
  sales: 0,
  users: 0
})

const getMapTitle = () => {
  const typeMap: Record<string, string> = {
    orders: '订单量',
    sales: '销售额',
    users: '用户数',
    products: '商品数'
  }
  const timeMap: Record<string, string> = {
    realtime: '实时',
    today: '今日',
    week: '本周',
    custom: '自定义'
  }
  return `${timeMap[timeDimension.value]}${typeMap[dataType.value]}热力图`
}

const getAnomalyType = (surgePercentage: number) => {
  if (surgePercentage > 500) return 'error'
  if (surgePercentage > 300) return 'warning'
  return 'info'
}

const formatNumber = (num: number) => {
  return num.toLocaleString('zh-CN', { maximumFractionDigits: 2 })
}

const generateMockData = () => {
  const provinces = [
    '广东', '北京', '上海', '江苏', '浙江', '山东', '河南', '四川',
    '湖北', '湖南', '河北', '福建', '安徽', '辽宁', '陕西', '江西',
    '重庆', '云南', '广西', '山西', '天津', '贵州', '吉林', '新疆',
    '甘肃', '海南', '内蒙古', '宁夏', '青海', '西藏', '黑龙江'
  ]
  
  return provinces.map(province => {
    const baseValue = Math.random() * 10000
    return {
      name: province,
      value: Math.floor(baseValue),
      growth: (Math.random() * 100 - 30).toFixed(2),
      orders: Math.floor(baseValue * 0.8),
      sales: Math.floor(baseValue * 100),
      users: Math.floor(baseValue * 0.5)
    }
  })
}

const generateAnomalies = (data: RegionData[]) => {
  const anomalies: Anomaly[] = []
  
  data.forEach(region => {
    const surgePercentage = Math.floor(Math.random() * 600) - 100
    if (surgePercentage > 200) {
      anomalies.push({
        region: region.name,
        metric: dataType.value === 'orders' ? '订单量' : 
                dataType.value === 'sales' ? '销售额' :
                dataType.value === 'users' ? '用户数' : '商品数',
        surgePercentage: surgePercentage,
        analysis: surgePercentage > 300 
          ? '受促销活动影响，出现销售高峰'
          : '区域需求增长，建议增加库存'
      })
    }
  })
  
  return anomalies.sort((a, b) => b.surgePercentage - a.surgePercentage).slice(0, 5)
}

const calculateStats = (data: RegionData[]) => {
  const sorted = [...data].sort((a, b) => b.value - a.value)
  const total = data.reduce((sum, item) => sum + item.value, 0)
  
  stats.topRegion = sorted[0]?.name || ''
  stats.topValue = sorted[0]?.value || 0
  stats.bottomRegion = sorted[sorted.length - 1]?.name || ''
  stats.bottomValue = sorted[sorted.length - 1]?.value || 0
  stats.average = total / data.length
  stats.total = total
}

const initMapChart = () => {
  if (!mapChartRef.value) return
  
  mapChart = echarts.init(mapChartRef.value)
  
  const option = {
    tooltip: {
      trigger: 'item',
      formatter: (params: any) => {
        if (!params.value) return params.name + ': 无数据'
        return `${params.name}<br/>${dataType.value === 'sales' ? '¥' : ''}${formatNumber(params.value)}<br/>环比：${params.data.growth}%`
      }
    },
    visualMap: {
      min: 0,
      max: 10000,
      left: 'left',
      top: 'bottom',
      text: ['高', '低'],
      calculable: true,
      inRange: {
        color: ['#e0ffff', '#006edd']
      },
      textStyle: {
        color: '#333'
      }
    },
    geo: {
      map: 'china',
      roam: true,
      zoom: 1.2,
      label: {
        show: false
      },
      itemStyle: {
        areaColor: '#f3f3f3',
        borderColor: '#666',
        borderWidth: 1
      },
      emphasis: {
        itemStyle: {
          areaColor: '#2a333d'
        },
        label: {
          show: true,
          color: '#fff'
        }
      }
    },
    series: [
      {
        name: dataType.value,
        type: 'map',
        geoIndex: 0,
        data: [] as any[]
      }
    ]
  }
  
  mapChart.setOption(option)
  
  mapChart.on('click', (params: any) => {
    if (params.componentType === 'series') {
      handleRegionClick(params)
    }
  })
  
  window.addEventListener('resize', () => {
    mapChart?.resize()
  })
}

const initRegionChart = () => {
  if (!regionChartRef.value) return
  
  regionChart = echarts.init(regionChartRef.value)
  
  const option = {
    title: {
      text: '趋势分析',
      left: 'center'
    },
    tooltip: {
      trigger: 'axis'
    },
    xAxis: {
      type: 'category',
      data: ['周一', '周二', '周三', '周四', '周五', '周六', '周日']
    },
    yAxis: {
      type: 'value'
    },
    series: [
      {
        name: '数值',
        type: 'bar',
        data: [] as number[],
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: '#83bff6' },
            { offset: 1, color: '#188df0' }
          ])
        }
      }
    ]
  }
  
  regionChart.setOption(option)
}

const handleRegionClick = (params: any) => {
  selectedRegion.value = params.name
  selectedRegionData.name = params.name
  selectedRegionData.value = params.value
  selectedRegionData.growth = params.data.growth
  selectedRegionData.orders = params.data.orders
  selectedRegionData.sales = params.data.sales
  selectedRegionData.users = params.data.users
  
  regionDetailVisible.value = true
  
  if (regionChart) {
    const trendData = Array.from({ length: 7 }, () => Math.floor(Math.random() * params.value * 0.3))
    regionChart.setOption({
      series: [{
        data: trendData
      }]
    })
  }
}

const updateMapData = () => {
  const data = generateMockData()
  
  anomalies.value = generateAnomalies(data)
  calculateStats(data)
  
  if (mapChart) {
    mapChart.setOption({
      series: [{
        data: data.map(item => ({
          name: item.name,
          value: item.value,
          growth: item.growth,
          orders: item.orders,
          sales: item.sales,
          users: item.users
        }))
      }]
    })
  }
}

watch([timeDimension, dataType], () => {
  updateMapData()
})

onMounted(() => {
  initMapChart()
  initRegionChart()
  updateMapData()
})

onUnmounted(() => {
  if (mapChart) {
    mapChart.dispose()
  }
  if (regionChart) {
    regionChart.dispose()
  }
})
</script>

<style scoped lang="scss">
.region-heatmap {
  padding: 20px;
  
  .header-card {
    margin-bottom: 20px;
    
    .header-content {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 12px;
      
      .title-section {
        h2 {
          margin: 0;
          font-size: 24px;
          font-weight: 600;
        }
      }
      
      .filter-section {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 12px;
      }
    }
  }
  
  .map-card {
    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    
    .map-container {
      height: 600px;
      width: 100%;
    }
  }
  
  .anomaly-card {
    .anomaly-content {
      .anomaly-metric,
      .anomaly-surge,
      .anomaly-analysis {
        margin-bottom: 8px;
        display: flex;
        gap: 8px;
        
        .label {
          color: #666;
          font-size: 13px;
        }
        
        .value {
          font-weight: 500;
          
          &.surge {
            color: #f56c6c;
            
            &.highlight {
              font-size: 16px;
              font-weight: bold;
            }
          }
        }
      }
    }
  }
  
  .region-chart-container {
    height: 300px;
    width: 100%;
  }
}
</style>

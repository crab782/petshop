<template>
  <div class="shop-statistics-container">
    <el-card class="header-card">
      <div class="header-content">
        <div>
          <h2 class="page-title">店铺统计</h2>
          <p class="page-description">平台店铺数据分析与趋势</p>
        </div>
        <el-button @click="$router.back()">
          <el-icon><Back /></el-icon>
          返回
        </el-button>
      </div>
    </el-card>

    <el-card class="filter-card">
      <div class="filter-content">
        <el-form :inline="true">
          <el-form-item label="日期范围">
            <el-date-picker
              v-model="dateRange"
              type="daterange"
              range-separator="至"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              value-format="YYYY-MM-DD"
              @change="loadData"
            />
          </el-form-item>
          <el-form-item label="地区筛选">
            <el-select v-model="regionFilter" placeholder="全部地区" clearable @change="loadData">
              <el-option label="北京市" value="北京市" />
              <el-option label="上海市" value="上海市" />
              <el-option label="广东省" value="广东省" />
              <el-option label="浙江省" value="浙江省" />
              <el-option label="江苏省" value="江苏省" />
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="loadData">
              <el-icon><Search /></el-icon>
              查询
            </el-button>
            <el-button type="success" @click="handleExport">
              <el-icon><Download /></el-icon>
              导出报表
            </el-button>
          </el-form-item>
        </el-form>
      </div>
    </el-card>

    <el-row :gutter="20" class="chart-row">
      <el-col :span="24">
        <el-card class="chart-card">
          <template #header>
            <span class="card-title">店铺增长趋势</span>
          </template>
          <div ref="trendChartRef" class="chart-container"></div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" class="chart-row">
      <el-col :span="12">
        <el-card class="chart-card">
          <template #header>
            <span class="card-title">店铺状态分布</span>
          </template>
          <div ref="statusChartRef" class="chart-container"></div>
          <div class="status-legend">
            <div class="legend-item" v-for="item in statusLegend" :key="item.name">
              <span class="dot" :style="{ backgroundColor: item.color }"></span>
              <span class="label">{{ item.name }}</span>
              <span class="value">{{ item.value }} 家</span>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card class="chart-card">
          <template #header>
            <span class="card-title">店铺地区分布 TOP10</span>
          </template>
          <div ref="regionChartRef" class="chart-container"></div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" class="chart-row">
      <el-col :span="24">
        <el-card class="chart-card">
          <template #header>
            <span class="card-title">店铺活跃度统计</span>
          </template>
          <div class="activity-stats">
            <el-row :gutter="20">
              <el-col :span="6">
                <div class="activity-item">
                  <div class="activity-label">营业中店铺</div>
                  <div class="activity-value operating">{{ shopActivity.operating }}</div>
                  <div class="activity-rate">占比 {{ shopActivity.operatingRate }}%</div>
                </div>
              </el-col>
              <el-col :span="6">
                <div class="activity-item">
                  <div class="activity-label">休息中店铺</div>
                  <div class="activity-value resting">{{ shopActivity.resting }}</div>
                  <div class="activity-rate">占比 {{ shopActivity.restingRate }}%</div>
                </div>
              </el-col>
              <el-col :span="6">
                <div class="activity-item">
                  <div class="activity-label">今日新增</div>
                  <div class="activity-value new">{{ shopActivity.newToday }}</div>
                  <div class="activity-rate">较昨日 {{ shopActivity.growthRate }}%</div>
                </div>
              </el-col>
              <el-col :span="6">
                <div class="activity-item">
                  <div class="activity-label">平均评分</div>
                  <div class="activity-value rating">
                    <el-rate v-model="shopActivity.avgRating" disabled />
                  </div>
                  <div class="activity-rate">{{ shopActivity.avgRating.toFixed(1) }} 分</div>
                </div>
              </el-col>
            </el-row>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" class="chart-row">
      <el-col :span="24">
        <el-card class="chart-card">
          <template #header>
            <span class="card-title">店铺数据表格</span>
          </template>
          <el-table :data="tableData" style="width: 100%" max-height="400">
            <el-table-column prop="date" label="日期" width="120" />
            <el-table-column prop="newShops" label="新增店铺" width="100" />
            <el-table-column prop="activeShops" label="活跃店铺" width="100" />
            <el-table-column label="活跃率">
              <template #default="{ row }">
                <el-progress
                  :percentage="calculateActivityRate(row)"
                  :color="activityColor"
                />
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, computed } from 'vue'
import { ElMessage } from 'element-plus'
import * as echarts from 'echarts'
import type { EChartsOption } from 'echarts'
import {
  getShopTrend,
  getShopStatusDistribution,
  getShopRegionDistribution,
  exportShopData,
  type ShopTrendData,
  type ShopStatusDistribution,
  type ShopRegionDistribution
} from '@/api/admin/dataStatistics'
import { Back, Search, Download } from '@element-plus/icons-vue'

const dateRange = ref<[string, string]>()
const regionFilter = ref<string>('')
const trendChartRef = ref<HTMLElement>()
const statusChartRef = ref<HTMLElement>()
const regionChartRef = ref<HTMLElement>()

let trendChart: echarts.ECharts | null = null
let statusChart: echarts.ECharts | null = null
let regionChart: echarts.ECharts | null = null

const trendData = ref<ShopTrendData[]>([])
const statusDistribution = ref<ShopStatusDistribution>({
  operating: 0,
  resting: 0,
  closed: 0
})
const regionDistribution = ref<ShopRegionDistribution>([])

const tableData = ref<ShopTrendData[]>([])

const shopActivity = ref({
  operating: 0,
  resting: 0,
  newToday: 0,
  operatingRate: 0,
  restingRate: 0,
  growthRate: 0,
  avgRating: 4.5
})

const statusLegend = computed(() => [
  { name: '营业中', value: statusDistribution.value.operating, color: '#67C23A' },
  { name: '休息中', value: statusDistribution.value.resting, color: '#E6A23C' },
  { name: '已关闭', value: statusDistribution.value.closed, color: '#909399' }
])

const activityColor = [{ color: '#67C23A', percentage: 50 }]

const formatNumber = (num: number): string => {
  return num.toLocaleString('zh-CN')
}

const calculateActivityRate = (row: ShopTrendData): number => {
  if (row.newShops === 0) return 0
  return Math.round((row.activeShops / row.newShops) * 100)
}

const loadData = async () => {
  if (!dateRange.value) {
    const endDate = new Date()
    const startDate = new Date()
    startDate.setDate(startDate.getDate() - 7)
    dateRange.value = [
      startDate.toISOString().split('T')[0],
      endDate.toISOString().split('T')[0]
    ]
  }
  
  await loadTrendData()
  await loadStatusDistribution()
  await loadRegionDistribution()
}

const loadTrendData = async () => {
  if (!trendChartRef.value || !dateRange.value) return
  
  try {
    const [startDate, endDate] = dateRange.value
    
    trendData.value = await getShopTrend({
      startDate,
      endDate
    })
    
    tableData.value = trendData.value
    
    initTrendChart()
  } catch (error) {
    ElMessage.error('加载店铺趋势数据失败')
  }
}

const loadStatusDistribution = async () => {
  if (!statusChartRef.value) return
  
  try {
    statusDistribution.value = await getShopStatusDistribution()
    
    const total = statusDistribution.value.operating + 
                  statusDistribution.value.resting + 
                  statusDistribution.value.closed
    
    shopActivity.value = {
      operating: statusDistribution.value.operating,
      resting: statusDistribution.value.resting,
      newToday: trendData.value[trendData.value.length - 1]?.newShops || 0,
      operatingRate: total ? ((statusDistribution.value.operating / total) * 100).toFixed(1) : 0,
      restingRate: total ? ((statusDistribution.value.resting / total) * 100).toFixed(1) : 0,
      growthRate: 5.2,
      avgRating: 4.5
    }
    
    initStatusChart()
  } catch (error) {
    ElMessage.error('加载店铺状态分布失败')
  }
}

const loadRegionDistribution = async () => {
  if (!regionChartRef.value) return
  
  try {
    regionDistribution.value = await getShopRegionDistribution()
    
    initRegionChart()
  } catch (error) {
    ElMessage.error('加载店铺地区分布失败')
  }
}

const initTrendChart = () => {
  if (!trendChartRef.value) return
  
  if (!trendChart) {
    trendChart = echarts.init(trendChartRef.value)
  }
  
  const option: EChartsOption = {
    tooltip: {
      trigger: 'axis'
    },
    legend: {
      data: ['新增店铺', '活跃店铺']
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: trendData.value.map(item => item.date)
    },
    yAxis: {
      type: 'value'
    },
    series: [
      {
        name: '新增店铺',
        type: 'bar',
        data: trendData.value.map(item => item.newShops),
        itemStyle: { color: '#409EFF' }
      },
      {
        name: '活跃店铺',
        type: 'line',
        smooth: true,
        data: trendData.value.map(item => item.activeShops),
        itemStyle: { color: '#67C23A' },
        lineStyle: { width: 3 }
      }
    ]
  }
  
  trendChart.setOption(option)
}

const initStatusChart = () => {
  if (!statusChartRef.value) return
  
  if (!statusChart) {
    statusChart = echarts.init(statusChartRef.value)
  }
  
  const option: EChartsOption = {
    tooltip: {
      trigger: 'item',
      formatter: '{b}: {c} 家 ({d}%)'
    },
    legend: {
      orient: 'vertical',
      left: 'left'
    },
    series: [
      {
        name: '店铺状态',
        type: 'pie',
        radius: '60%',
        data: [
          {
            value: statusDistribution.value.operating,
            name: '营业中',
            itemStyle: { color: '#67C23A' }
          },
          {
            value: statusDistribution.value.resting,
            name: '休息中',
            itemStyle: { color: '#E6A23C' }
          },
          {
            value: statusDistribution.value.closed,
            name: '已关闭',
            itemStyle: { color: '#909399' }
          }
        ],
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
  
  statusChart.setOption(option)
}

const initRegionChart = () => {
  if (!regionChartRef.value) return
  
  if (!regionChart) {
    regionChart = echarts.init(regionChartRef.value)
  }
  
  const sortedRegions = [...regionDistribution.value]
    .sort((a, b) => b.count - a.count)
    .slice(0, 10)
  
  const option: EChartsOption = {
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' }
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'value'
    },
    yAxis: {
      type: 'category',
      data: sortedRegions.map(item => item.region).reverse()
    },
    series: [
      {
        name: '店铺数',
        type: 'bar',
        data: sortedRegions.map(item => item.count).reverse(),
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 1, 0, [
            { offset: 0, color: '#83bff6' },
            { offset: 0.5, color: '#188df0' },
            { offset: 1, color: '#188df0' }
          ])
        },
        label: {
          show: true,
          position: 'right',
          formatter: '{c}'
        }
      }
    ]
  }
  
  regionChart.setOption(option)
}

const handleExport = async () => {
  if (!dateRange.value) {
    ElMessage.warning('请选择日期范围')
    return
  }
  
  try {
    const [startDate, endDate] = dateRange.value
    
    const blob = await exportShopData({
      startDate,
      endDate
    })
    
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `店铺统计报表_${startDate}_${endDate}.xlsx`
    link.click()
    window.URL.revokeObjectURL(url)
    
    ElMessage.success('导出成功')
  } catch (error) {
    ElMessage.error('导出失败')
  }
}

const handleResize = () => {
  trendChart?.resize()
  statusChart?.resize()
  regionChart?.resize()
}

onMounted(() => {
  const endDate = new Date()
  const startDate = new Date()
  startDate.setDate(startDate.getDate() - 7)
  dateRange.value = [
    startDate.toISOString().split('T')[0],
    endDate.toISOString().split('T')[0]
  ]
  
  loadData()
  window.addEventListener('resize', handleResize)
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', handleResize)
  trendChart?.dispose()
  statusChart?.dispose()
  regionChart?.dispose()
})
</script>

<style scoped lang="scss">
.shop-statistics-container {
  padding: 20px;
  
  .header-card {
    margin-bottom: 20px;
    
    .header-content {
      display: flex;
      justify-content: space-between;
      align-items: center;
      
      .page-title {
        font-size: 24px;
        font-weight: bold;
        margin: 0 0 8px 0;
        color: #303133;
      }
      
      .page-description {
        font-size: 14px;
        color: #909399;
        margin: 0;
      }
    }
  }
  
  .filter-card {
    margin-bottom: 20px;
    
    .filter-content {
      .el-form {
        display: flex;
        flex-wrap: wrap;
        gap: 12px;
      }
    }
  }
  
  .chart-row {
    margin-bottom: 20px;
    
    .chart-card {
      .card-title {
        font-size: 16px;
        font-weight: bold;
        color: #303133;
      }
      
      .chart-container {
        height: 350px;
        width: 100%;
      }
      
      .status-legend {
        margin-top: 20px;
        padding: 16px;
        background: #f5f7fa;
        border-radius: 4px;
        
        .legend-item {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 8px 0;
          border-bottom: 1px solid #e4e7ed;
          
          &:last-child {
            border-bottom: none;
          }
          
          .dot {
            width: 12px;
            height: 12px;
            border-radius: 50%;
            flex-shrink: 0;
          }
          
          .label {
            flex: 1;
            font-size: 14px;
            color: #606266;
          }
          
          .value {
            font-size: 14px;
            font-weight: bold;
            color: #303133;
          }
        }
      }
      
      .activity-stats {
        padding: 20px;
        
        .activity-item {
          text-align: center;
          padding: 20px;
          background: #f5f7fa;
          border-radius: 8px;
          
          .activity-label {
            font-size: 14px;
            color: #909399;
            margin-bottom: 12px;
          }
          
          .activity-value {
            font-size: 32px;
            font-weight: bold;
            margin-bottom: 8px;
            
            &.operating {
              color: #67C23A;
            }
            
            &.resting {
              color: #E6A23C;
            }
            
            &.new {
              color: #409EFF;
            }
            
            &.rating {
              font-size: 24px;
            }
          }
          
          .activity-rate {
            font-size: 12px;
            color: #909399;
          }
        }
      }
    }
  }
}
</style>

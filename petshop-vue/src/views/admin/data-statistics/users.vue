<template>
  <div class="user-statistics-container">
    <el-card class="header-card">
      <div class="header-content">
        <div>
          <h2 class="page-title">用户统计</h2>
          <p class="page-description">平台用户数据分析与趋势</p>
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
            <span class="card-title">用户增长趋势</span>
          </template>
          <div ref="trendChartRef" class="chart-container"></div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" class="chart-row">
      <el-col :span="8">
        <el-card class="chart-card">
          <template #header>
            <span class="card-title">用户活跃统计</span>
          </template>
          <div class="active-stats">
            <div class="stat-item">
              <div class="stat-label">日活跃用户 (DAU)</div>
              <div class="stat-value">{{ formatNumber(activeData.dau) }}</div>
            </div>
            <div class="stat-item">
              <div class="stat-label">周活跃用户 (WAU)</div>
              <div class="stat-value">{{ formatNumber(activeData.wau) }}</div>
            </div>
            <div class="stat-item">
              <div class="stat-label">月活跃用户 (MAU)</div>
              <div class="stat-value">{{ formatNumber(activeData.mau) }}</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card class="chart-card">
          <template #header>
            <span class="card-title">用户留存率</span>
          </template>
          <div ref="retentionChartRef" class="chart-container"></div>
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card class="chart-card">
          <template #header>
            <span class="card-title">用户性别分布</span>
          </template>
          <div ref="genderChartRef" class="chart-container"></div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" class="chart-row">
      <el-col :span="12">
        <el-card class="chart-card">
          <template #header>
            <span class="card-title">用户年龄分布</span>
          </template>
          <div ref="ageChartRef" class="chart-container"></div>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card class="chart-card">
          <template #header>
            <span class="card-title">用户地区分布 TOP10</span>
          </template>
          <div ref="regionChartRef" class="chart-container"></div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" class="chart-row">
      <el-col :span="24">
        <el-card class="chart-card">
          <template #header>
            <span class="card-title">用户数据表格</span>
          </template>
          <el-table :data="tableData" style="width: 100%" max-height="400">
            <el-table-column prop="date" label="日期" width="120" />
            <el-table-column prop="newUsers" label="新增用户" width="100" />
            <el-table-column prop="activeUsers" label="活跃用户" width="100" />
            <el-table-column label="增长率">
              <template #default="{ row, $index }">
                <span :class="{ 'growth-up': calculateGrowth(row, $index) >= 0, 'growth-down': calculateGrowth(row, $index) < 0 }">
                  {{ calculateGrowth(row, $index) >= 0 ? '+' : '' }}{{ calculateGrowth(row, $index) }}%
                </span>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { ElMessage } from 'element-plus'
import * as echarts from 'echarts'
import type { EChartsOption } from 'echarts'
import {
  getUserTrend,
  getUserActiveData,
  getUserRetentionData,
  getUserDistribution,
  exportUserData,
  type UserTrendData,
  type UserActiveData,
  type UserRetentionData,
  type UserDistribution
} from '@/api/admin/dataStatistics'
import { Back, Search, Download } from '@element-plus/icons-vue'

const dateRange = ref<[string, string]>()
const trendChartRef = ref<HTMLElement>()
const retentionChartRef = ref<HTMLElement>()
const genderChartRef = ref<HTMLElement>()
const ageChartRef = ref<HTMLElement>()
const regionChartRef = ref<HTMLElement>()

let trendChart: echarts.ECharts | null = null
let retentionChart: echarts.ECharts | null = null
let genderChart: echarts.ECharts | null = null
let ageChart: echarts.ECharts | null = null
let regionChart: echarts.ECharts | null = null

const trendData = ref<UserTrendData[]>([])
const activeData = ref<UserActiveData>({
  dau: 0,
  wau: 0,
  mau: 0
})
const retentionData = ref<UserRetentionData>({
  day1: 0,
  day3: 0,
  day7: 0,
  day14: 0,
  day30: 0
})
const distributionData = ref<UserDistribution>({
  region: [],
  age: [],
  gender: []
})

const tableData = ref<UserTrendData[]>([])

const formatNumber = (num: number): string => {
  return num.toLocaleString('zh-CN')
}

const calculateGrowth = (row: UserTrendData, index: number): number => {
  if (index === 0 || trendData.value[index - 1]?.activeUsers === 0) return 0
  const prev = trendData.value[index - 1]?.activeUsers || 0
  return Math.round(((row.activeUsers - prev) / prev) * 100)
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
  await loadActiveData()
  await loadRetentionData()
  await loadDistributionData()
}

const loadTrendData = async () => {
  if (!trendChartRef.value || !dateRange.value) return
  
  try {
    const [startDate, endDate] = dateRange.value
    
    trendData.value = await getUserTrend({
      startDate,
      endDate
    })
    
    tableData.value = trendData.value
    
    initTrendChart()
  } catch (error) {
    ElMessage.error('加载用户趋势数据失败')
  }
}

const loadActiveData = async () => {
  try {
    activeData.value = await getUserActiveData()
  } catch (error) {
    ElMessage.error('加载用户活跃数据失败')
  }
}

const loadRetentionData = async () => {
  if (!retentionChartRef.value || !dateRange.value) return
  
  try {
    const [startDate, endDate] = dateRange.value
    
    retentionData.value = await getUserRetentionData({
      startDate,
      endDate
    })
    
    initRetentionChart()
  } catch (error) {
    ElMessage.error('加载用户留存数据失败')
  }
}

const loadDistributionData = async () => {
  try {
    distributionData.value = await getUserDistribution({ type: 'all' })
    
    initGenderChart()
    initAgeChart()
    initRegionChart()
  } catch (error) {
    ElMessage.error('加载用户分布数据失败')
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
      data: ['新增用户', '活跃用户']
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
        name: '新增用户',
        type: 'bar',
        data: trendData.value.map(item => item.newUsers),
        itemStyle: { color: '#409EFF' }
      },
      {
        name: '活跃用户',
        type: 'line',
        smooth: true,
        data: trendData.value.map(item => item.activeUsers),
        itemStyle: { color: '#67C23A' },
        lineStyle: { width: 3 }
      }
    ]
  }
  
  trendChart.setOption(option)
}

const initRetentionChart = () => {
  if (!retentionChartRef.value) return
  
  if (!retentionChart) {
    retentionChart = echarts.init(retentionChartRef.value)
  }
  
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
      type: 'category',
      data: ['次日', '3 日', '7 日', '14 日', '30 日']
    },
    yAxis: {
      type: 'value',
      axisLabel: {
        formatter: '{value}%'
      }
    },
    series: [
      {
        name: '留存率',
        type: 'bar',
        data: [
          retentionData.value.day1,
          retentionData.value.day3,
          retentionData.value.day7,
          retentionData.value.day14,
          retentionData.value.day30
        ],
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: '#83bff6' },
            { offset: 0.5, color: '#188df0' },
            { offset: 1, color: '#188df0' }
          ])
        },
        label: {
          show: true,
          position: 'top',
          formatter: '{c}%'
        }
      }
    ]
  }
  
  retentionChart.setOption(option)
}

const initGenderChart = () => {
  if (!genderChartRef.value) return
  
  if (!genderChart) {
    genderChart = echarts.init(genderChartRef.value)
  }
  
  const option: EChartsOption = {
    tooltip: {
      trigger: 'item',
      formatter: '{b}: {c} ({d}%)'
    },
    series: [
      {
        name: '性别分布',
        type: 'pie',
        radius: ['40%', '70%'],
        data: distributionData.value.gender.map(item => ({
          value: item.value,
          name: item.name,
          itemStyle: {
            color: item.name === '男' ? '#409EFF' : '#F56C6C'
          }
        })),
        emphasis: {
          itemStyle: {
            shadowBlur: 10,
            shadowOffsetX: 0,
            shadowColor: 'rgba(0, 0, 0, 0.5)'
          }
        },
        label: {
          formatter: '{b}: {d}%'
        }
      }
    ]
  }
  
  genderChart.setOption(option)
}

const initAgeChart = () => {
  if (!ageChartRef.value) return
  
  if (!ageChart) {
    ageChart = echarts.init(ageChartRef.value)
  }
  
  const option: EChartsOption = {
    tooltip: {
      trigger: 'item',
      formatter: '{b}: {c} ({d}%)'
    },
    legend: {
      orient: 'vertical',
      left: 'left'
    },
    series: [
      {
        name: '年龄分布',
        type: 'pie',
        radius: '60%',
        data: distributionData.value.age.map((item, index) => ({
          value: item.value,
          name: item.name,
          itemStyle: {
            color: ['#409EFF', '#67C23A', '#E6A23C', '#F56C6C', '#909399'][index % 5]
          }
        })),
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
  
  ageChart.setOption(option)
}

const initRegionChart = () => {
  if (!regionChartRef.value) return
  
  if (!regionChart) {
    regionChart = echarts.init(regionChartRef.value)
  }
  
  const sortedRegions = [...distributionData.value.region]
    .sort((a, b) => b.value - a.value)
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
      data: sortedRegions.map(item => item.name).reverse()
    },
    series: [
      {
        name: '用户数',
        type: 'bar',
        data: sortedRegions.map(item => item.value).reverse(),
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
    
    const blob = await exportUserData({
      startDate,
      endDate
    })
    
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `用户统计报表_${startDate}_${endDate}.xlsx`
    link.click()
    window.URL.revokeObjectURL(url)
    
    ElMessage.success('导出成功')
  } catch (error) {
    ElMessage.error('导出失败')
  }
}

const handleResize = () => {
  trendChart?.resize()
  retentionChart?.resize()
  genderChart?.resize()
  ageChart?.resize()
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
  retentionChart?.dispose()
  genderChart?.dispose()
  ageChart?.dispose()
  regionChart?.dispose()
})
</script>

<style scoped lang="scss">
.user-statistics-container {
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
        height: 300px;
        width: 100%;
      }
      
      .active-stats {
        padding: 20px;
        
        .stat-item {
          text-align: center;
          padding: 20px 0;
          border-bottom: 1px solid #e4e7ed;
          
          &:last-child {
            border-bottom: none;
          }
          
          .stat-label {
            font-size: 14px;
            color: #909399;
            margin-bottom: 12px;
          }
          
          .stat-value {
            font-size: 32px;
            font-weight: bold;
            color: #409EFF;
          }
        }
      }
    }
  }
  
  .growth-up {
    color: #67C23A;
    font-weight: bold;
  }
  
  .growth-down {
    color: #F56C6C;
    font-weight: bold;
  }
}
</style>

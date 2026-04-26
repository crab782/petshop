<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue'
import { ElMessage } from 'element-plus'
import * as echarts from 'echarts'
import type { EChartsOption } from 'echarts'
import {
  getExceptionStatistics,
  getExceptionTrend,
  getExceptionTypeDistribution,
  getExceptionModuleDistribution,
  type ExceptionStatistics,
  type ExceptionTrendData,
  type ExceptionTypeDistribution,
  type ExceptionModuleDistribution
} from '@/api/admin/exception-management'

const loading = ref(false)
const statistics = ref<ExceptionStatistics | null>(null)
const trendData = ref<ExceptionTrendData[]>([])
const typeDistribution = ref<ExceptionTypeDistribution[]>([])
const moduleDistribution = ref<ExceptionModuleDistribution[]>([])

// 日期范围选择
const dateRange = reactive({
  startDate: new Date(new Date().setMonth(new Date().getMonth() - 1)).toISOString().split('T')[0],
  endDate: new Date().toISOString().split('T')[0]
})

// 时间维度选择
const timeDimension = ref<'day' | 'week' | 'month'>('day')

// 图表实例
let trendChart: echarts.ECharts | null = null
let typeChart: echarts.ECharts | null = null
let moduleChart: echarts.ECharts | null = null

// 统计卡片数据
const statCards = computed(() => {
  if (!statistics.value) return []
  
  return [
    {
      title: '异常总数',
      value: statistics.value.totalCount,
      suffix: '个',
      icon: 'fa fa-exclamation-triangle',
      color: '#409EFF',
      bgColor: 'rgba(64, 158, 255, 0.1)'
    },
    {
      title: '待处理',
      value: statistics.value.pendingCount,
      suffix: '个',
      icon: 'fa fa-clock',
      color: '#E6A23C',
      bgColor: 'rgba(230, 162, 60, 0.1)'
    },
    {
      title: '处理中',
      value: statistics.value.processingCount,
      suffix: '个',
      icon: 'fa fa-spinner',
      color: '#409EFF',
      bgColor: 'rgba(64, 158, 255, 0.1)'
    },
    {
      title: '已解决',
      value: statistics.value.resolvedCount,
      suffix: '个',
      icon: 'fa fa-check-circle',
      color: '#67C23A',
      bgColor: 'rgba(103, 194, 58, 0.1)'
    },
    {
      title: '解决率',
      value: statistics.value.resolutionRate,
      suffix: '%',
      icon: 'fa fa-chart-line',
      color: '#909399',
      bgColor: 'rgba(144, 147, 153, 0.1)'
    },
    {
      title: '平均解决时长',
      value: statistics.value.avgResolutionTime,
      suffix: '小时',
      icon: 'fa fa-hourglass-half',
      color: '#F56C6C',
      bgColor: 'rgba(245, 108, 108, 0.1)'
    }
  ]
})

// 级别统计卡片
const levelCards = computed(() => {
  if (!statistics.value) return []
  
  return [
    {
      title: '严重',
      value: statistics.value.criticalCount,
      color: '#F56C6C',
      bgColor: 'rgba(245, 108, 108, 0.1)'
    },
    {
      title: '主要',
      value: statistics.value.majorCount,
      color: '#E6A23C',
      bgColor: 'rgba(230, 162, 60, 0.1)'
    },
    {
      title: '次要',
      value: statistics.value.minorCount,
      color: '#409EFF',
      bgColor: 'rgba(64, 158, 255, 0.1)'
    },
    {
      title: '警告',
      value: statistics.value.warningCount,
      color: '#909399',
      bgColor: 'rgba(144, 147, 153, 0.1)'
    },
    {
      title: '提示',
      value: statistics.value.infoCount,
      color: '#67C23A',
      bgColor: 'rgba(103, 194, 58, 0.1)'
    }
  ]
})

// 获取统计数据
const fetchStatistics = async () => {
  loading.value = true
  try {
    statistics.value = await getExceptionStatistics({
      startDate: dateRange.startDate,
      endDate: dateRange.endDate
    })
  } catch (error) {
    ElMessage.error('获取统计数据失败')
    console.error('Error fetching statistics:', error)
  } finally {
    loading.value = false
  }
}

// 获取趋势数据
const fetchTrendData = async () => {
  try {
    trendData.value = await getExceptionTrend({
      startDate: dateRange.startDate,
      endDate: dateRange.endDate,
      type: timeDimension.value
    })
    renderTrendChart()
  } catch (error) {
    console.error('Error fetching trend data:', error)
  }
}

// 获取类型分布
const fetchTypeDistribution = async () => {
  try {
    typeDistribution.value = await getExceptionTypeDistribution({
      startDate: dateRange.startDate,
      endDate: dateRange.endDate
    })
    renderTypeChart()
  } catch (error) {
    console.error('Error fetching type distribution:', error)
  }
}

// 获取模块分布
const fetchModuleDistribution = async () => {
  try {
    moduleDistribution.value = await getExceptionModuleDistribution({
      startDate: dateRange.startDate,
      endDate: dateRange.endDate
    })
    renderModuleChart()
  } catch (error) {
    console.error('Error fetching module distribution:', error)
  }
}

// 渲染趋势图表
const renderTrendChart = () => {
  if (!trendChart) return
  
  const dates = trendData.value.map((item) => item.date)
  const counts = trendData.value.map((item) => item.count)
  const resolvedCounts = trendData.value.map((item) => item.resolvedCount)
  
  const option: EChartsOption = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      }
    },
    legend: {
      data: ['异常数量', '解决数量']
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: dates,
      axisLabel: {
        rotate: timeDimension.value === 'day' ? 45 : 0
      }
    },
    yAxis: {
      type: 'value'
    },
    series: [
      {
        name: '异常数量',
        type: 'bar',
        data: counts,
        itemStyle: {
          color: '#409EFF'
        }
      },
      {
        name: '解决数量',
        type: 'line',
        data: resolvedCounts,
        itemStyle: {
          color: '#67C23A'
        },
        smooth: true
      }
    ]
  }
  
  trendChart.setOption(option)
}

// 渲染类型分布图表
const renderTypeChart = () => {
  if (!typeChart) return
  
  const types = typeDistribution.value.map((item) => {
    const typeMap: Record<string, string> = {
      system: '系统异常',
      business: '业务异常',
      data: '数据异常',
      security: '安全异常',
      performance: '性能异常',
      other: '其他异常'
    }
    return typeMap[item.type] || item.type
  })
  const percentages = typeDistribution.value.map((item) => item.percentage)
  
  const option: EChartsOption = {
    tooltip: {
      trigger: 'item',
      formatter: '{b}: {c}个 ({d}%)'
    },
    legend: {
      orient: 'vertical',
      left: 'left'
    },
    series: [
      {
        name: '异常类型',
        type: 'pie',
        radius: '50%',
        data: typeDistribution.value.map((item, index) => ({
          value: item.count,
          name: types[index]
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
  
  typeChart.setOption(option)
}

// 渲染模块分布图表
const renderModuleChart = () => {
  if (!moduleChart) return
  
  const modules = moduleDistribution.value.map((item) => item.module)
  const counts = moduleDistribution.value.map((item) => item.count)
  
  const option: EChartsOption = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      }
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
      data: modules
    },
    series: [
      {
        name: '异常数量',
        type: 'bar',
        data: counts,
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
          formatter: '{c}个'
        }
      }
    ]
  }
  
  moduleChart.setOption(option)
}

// 初始化图表
const initCharts = () => {
  const trendChartDom = document.getElementById('trend-chart')
  const typeChartDom = document.getElementById('type-chart')
  const moduleChartDom = document.getElementById('module-chart')
  
  if (trendChartDom) {
    trendChart = echarts.init(trendChartDom)
  }
  if (typeChartDom) {
    typeChart = echarts.init(typeChartDom)
  }
  if (moduleChartDom) {
    moduleChart = echarts.init(moduleChartDom)
  }
}

// 调整图表大小
const resizeCharts = () => {
  trendChart?.resize()
  typeChart?.resize()
  moduleChart?.resize()
}

// 查询
const handleSearch = () => {
  fetchAllData()
}

// 重置日期范围
const handleResetDate = () => {
  dateRange.startDate = new Date(new Date().setMonth(new Date().getMonth() - 1)).toISOString().split('T')[0]
  dateRange.endDate = new Date().toISOString().split('T')[0]
  fetchAllData()
}

// 获取所有数据
const fetchAllData = async () => {
  await Promise.all([
    fetchStatistics(),
    fetchTrendData(),
    fetchTypeDistribution(),
    fetchModuleDistribution()
  ])
}

onMounted(() => {
  initCharts()
  fetchAllData()
  window.addEventListener('resize', resizeCharts)
})

onUnmounted(() => {
  window.removeEventListener('resize', resizeCharts)
  trendChart?.dispose()
  typeChart?.dispose()
  moduleChart?.dispose()
})
</script>

<template>
  <div class="exception-statistics-page">
    <el-card shadow="hover" class="filter-card">
      <template #header>
        <div class="card-header">
          <span class="card-title">数据筛选</span>
        </div>
      </template>

      <el-form :inline="true">
        <el-form-item label="开始日期">
          <el-date-picker
            v-model="dateRange.startDate"
            type="date"
            placeholder="选择开始日期"
            value-format="YYYY-MM-DD"
            style="width: 180px"
          />
        </el-form-item>

        <el-form-item label="结束日期">
          <el-date-picker
            v-model="dateRange.endDate"
            type="date"
            placeholder="选择结束日期"
            value-format="YYYY-MM-DD"
            style="width: 180px"
          />
        </el-form-item>

        <el-form-item label="时间维度">
          <el-radio-group v-model="timeDimension">
            <el-radio-button label="day">按天</el-radio-button>
            <el-radio-button label="week">按周</el-radio-button>
            <el-radio-button label="month">按月</el-radio-button>
          </el-radio-group>
        </el-form-item>

        <el-form-item>
          <el-button type="primary" @click="handleSearch">
            <i class="fa fa-search"></i>
            查询
          </el-button>
          <el-button @click="handleResetDate">
            <i class="fa fa-redo"></i>
            重置
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <div v-loading="loading" class="statistics-content">
      <!-- 统计卡片 -->
      <div class="stat-cards">
        <el-card
          v-for="(card, index) in statCards"
          :key="index"
          shadow="hover"
          class="stat-card"
        >
          <div class="stat-card-content">
            <div class="stat-icon" :style="{ backgroundColor: card.bgColor }">
              <i :class="card.icon" :style="{ color: card.color }"></i>
            </div>
            <div class="stat-info">
              <div class="stat-title">{{ card.title }}</div>
              <div class="stat-value">
                {{ card.value }}
                <span class="stat-suffix">{{ card.suffix }}</span>
              </div>
            </div>
          </div>
        </el-card>
      </div>

      <!-- 级别统计 -->
      <el-card shadow="hover" class="level-card">
        <template #header>
          <div class="card-header">
            <i class="fa fa-exclamation-circle"></i>
            <span class="card-title">异常级别分布</span>
          </div>
        </template>

        <div class="level-cards">
          <div
            v-for="(card, index) in levelCards"
            :key="index"
            class="level-card-item"
            :style="{ backgroundColor: card.bgColor }"
          >
            <div class="level-value" :style="{ color: card.color }">{{ card.value }}</div>
            <div class="level-title">{{ card.title }}</div>
          </div>
        </div>
      </el-card>

      <!-- 趋势图表 -->
      <el-row :gutter="24">
        <el-col :span="16">
          <el-card shadow="hover" class="chart-card">
            <template #header>
              <div class="card-header">
                <i class="fa fa-line-chart"></i>
                <span class="card-title">异常趋势图</span>
              </div>
            </template>

            <div id="trend-chart" class="chart"></div>
          </el-card>
        </el-col>

        <el-col :span="8">
          <el-card shadow="hover" class="chart-card">
            <template #header>
              <div class="card-header">
                <i class="fa fa-pie-chart"></i>
                <span class="card-title">异常类型分布</span>
              </div>
            </template>

            <div id="type-chart" class="chart"></div>
          </el-card>
        </el-col>
      </el-row>

      <!-- 模块分布图表 -->
      <el-card shadow="hover" class="chart-card">
        <template #header>
          <div class="card-header">
            <i class="fa fa-bar-chart"></i>
            <span class="card-title">异常模块分布</span>
          </div>
        </template>

        <div id="module-chart" class="chart-large"></div>
      </el-card>
    </div>
  </div>
</template>

<style scoped>
.exception-statistics-page {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.filter-card,
.level-card,
.chart-card {
  border-radius: 8px;
  overflow: hidden;
}

.card-header {
  display: flex;
  align-items: center;
  gap: 8px;
}

.card-header i {
  color: var(--el-color-primary);
}

.card-title {
  font-size: 16px;
  font-weight: bold;
  color: #333333;
}

.statistics-content {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.stat-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
}

.stat-card {
  border-radius: 8px;
  overflow: hidden;
}

.stat-card-content {
  display: flex;
  align-items: center;
  gap: 16px;
}

.stat-icon {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.stat-icon i {
  font-size: 28px;
}

.stat-info {
  flex: 1;
}

.stat-title {
  font-size: 14px;
  color: #666666;
  margin-bottom: 8px;
}

.stat-value {
  font-size: 24px;
  font-weight: bold;
  color: #333333;
}

.stat-suffix {
  font-size: 14px;
  color: #999999;
  margin-left: 4px;
}

.level-cards {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 16px;
}

.level-card-item {
  padding: 20px;
  border-radius: 8px;
  text-align: center;
  transition: all 0.3s ease;
}

.level-card-item:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.level-value {
  font-size: 28px;
  font-weight: bold;
  margin-bottom: 8px;
}

.level-title {
  font-size: 14px;
  color: #666666;
}

.chart {
  height: 400px;
  width: 100%;
}

.chart-large {
  height: 500px;
  width: 100%;
}

@media (max-width: 1200px) {
  .level-cards {
    grid-template-columns: repeat(3, 1fr);
  }
}

@media (max-width: 768px) {
  .level-cards {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .stat-cards {
    grid-template-columns: repeat(2, 1fr);
  }
}
</style>

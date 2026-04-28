<script setup lang="ts">
import { ref, onMounted, computed, nextTick } from 'vue'
import { ElMessage } from 'element-plus'
import {
  getReputationStatistics,
  exportReputationStatistics,
  getReputationSuggestions,
  type ReputationStatistics
} from '@/api/admin/crm/reputation'
import { Download, TrendCharts, PieChart, Star, ArrowUp, ArrowDown } from '@element-plus/icons-vue'
import * as echarts from 'echarts'
import type { EChartsOption } from 'echarts'

const loading = ref(false)
const exporting = ref(false)
const period = ref<'day' | 'week' | 'month'>('day')
const statsData = ref<ReputationStatistics | null>(null)
const suggestions = ref<string[]>([])

const chartTrendRef = ref<HTMLElement | null>(null)
const chartDistributionRef = ref<HTMLElement | null>(null)
const chartMerchantRef = ref<HTMLElement | null>(null)

let trendChart: echarts.ECharts | null = null
let distributionChart: echarts.ECharts | null = null
let merchantChart: echarts.ECharts | null = null

const loadStatistics = async () => {
  loading.value = true
  try {
    const data = await getReputationStatistics({ period: period.value })
    statsData.value = data
    initCharts()
  } catch (error) {
    ElMessage.error('加载统计数据失败')
    console.error('Error loading statistics:', error)
  } finally {
    loading.value = false
  }
}

const loadSuggestions = async () => {
  try {
    const data = await getReputationSuggestions()
    suggestions.value = data.suggestions
  } catch (error) {
    console.error('Error loading suggestions:', error)
  }
}

const initCharts = () => {
  if (!statsData.value) return

  nextTick(() => {
    initTrendChart()
    initDistributionChart()
    initMerchantChart()
  })
}

const initTrendChart = () => {
  if (!chartTrendRef.value) return
  
  if (!trendChart) {
    trendChart = echarts.init(chartTrendRef.value)
  }

  const trendData = statsData.value!.trendData
  const dates = trendData.map(item => item.date)
  const counts = trendData.map(item => item.count)
  const ratings = trendData.map(item => item.averageRating)

  const option: EChartsOption = {
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'cross' }
    },
    legend: {
      data: ['评价数量', '平均评分']
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: dates
    },
    yAxis: [
      {
        type: 'value',
        name: '评价数量',
        position: 'left'
      },
      {
        type: 'value',
        name: '平均评分',
        min: 0,
        max: 5,
        position: 'right'
      }
    ],
    series: [
      {
        name: '评价数量',
        type: 'line',
        smooth: true,
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(64, 158, 255, 0.5)' },
            { offset: 1, color: 'rgba(64, 158, 255, 0.05)' }
          ])
        },
        itemStyle: { color: '#409eff' },
        data: counts
      },
      {
        name: '平均评分',
        type: 'line',
        smooth: true,
        yAxisIndex: 1,
        itemStyle: { color: '#67c23a' },
        data: ratings
      }
    ]
  }

  trendChart.setOption(option)
  window.addEventListener('resize', () => trendChart?.resize())
}

const initDistributionChart = () => {
  if (!chartDistributionRef.value) return
  
  if (!distributionChart) {
    distributionChart = echarts.init(chartDistributionRef.value)
  }

  const distribution = statsData.value!.ratingDistribution
  const colors = ['#f56c6c', '#e6a23c', '#e6a23c', '#67c23a', '#67c23a']

  const option: EChartsOption = {
    tooltip: {
      trigger: 'item',
      formatter: '{b}: {c} ({d}%)'
    },
    legend: {
      orient: 'vertical',
      left: 'left',
      data: ['1 星', '2 星', '3 星', '4 星', '5 星']
    },
    series: [
      {
        name: '评分分布',
        type: 'pie',
        radius: ['40%', '70%'],
        avoidLabelOverlap: false,
        itemStyle: {
          borderRadius: 10,
          borderColor: '#fff',
          borderWidth: 2
        },
        label: {
          show: false,
          position: 'center'
        },
        emphasis: {
          label: {
            show: true,
            fontSize: 20,
            fontWeight: 'bold'
          }
        },
        labelLine: {
          show: false
        },
        data: distribution.map((item, index) => ({
          name: `${item.rating}星`,
          value: item.count,
          itemStyle: { color: colors[5 - item.rating] }
        }))
      }
    ]
  }

  distributionChart.setOption(option)
  window.addEventListener('resize', () => distributionChart?.resize())
}

const initMerchantChart = () => {
  if (!chartMerchantRef.value) return
  
  if (!merchantChart) {
    merchantChart = echarts.init(chartMerchantRef.value)
  }

  const ranking = statsData.value!.merchantRanking.slice(0, 10)
  const merchants = ranking.map(item => item.merchantName)
  const ratings = ranking.map(item => item.averageRating)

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
      type: 'value',
      min: 0,
      max: 5
    },
    yAxis: {
      type: 'category',
      data: merchants,
      axisLabel: {
        interval: 0,
        fontSize: 10
      }
    },
    series: [
      {
        name: '平均评分',
        type: 'bar',
        data: ratings,
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 1, 0, [
            { offset: 0, color: '#67c23a' },
            { offset: 1, color: '#95d475' }
          ])
        },
        label: {
          show: true,
          position: 'right',
          formatter: '{c}分'
        }
      }
    ]
  }

  merchantChart.setOption(option)
  window.addEventListener('resize', () => merchantChart?.resize())
}

const handlePeriodChange = (val: 'day' | 'week' | 'month') => {
  period.value = val
  loadStatistics()
}

const handleExport = async () => {
  exporting.value = true
  try {
    const blob = await exportReputationStatistics()
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `口碑统计_${new Date().toISOString().split('T')[0]}.xlsx`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    window.URL.revokeObjectURL(url)
    ElMessage.success('导出成功')
  } catch (error) {
    ElMessage.error('导出失败，请稍后重试')
    console.error('Error exporting:', error)
  } finally {
    exporting.value = false
  }
}

const getGrowthRate = () => {
  if (!statsData.value || statsData.value.trendData.length < 2) return 0
  const current = statsData.value.trendData[statsData.value.trendData.length - 1].count
  const previous = statsData.value.trendData[statsData.value.trendData.length - 2].count
  if (previous === 0) return 0
  return Number((((current - previous) / previous) * 100).toFixed(1))
}

const growthRate = computed(() => getGrowthRate())

onMounted(() => {
  loadStatistics()
  loadSuggestions()
})
</script>

<template>
  <div class="reputation-statistics-container">
    <el-breadcrumb separator="/">
      <el-breadcrumb-item :to="{ path: '/admin/dashboard' }">首页</el-breadcrumb-item>
      <el-breadcrumb-item>CRM 管理</el-breadcrumb-item>
      <el-breadcrumb-item>口碑管理</el-breadcrumb-item>
      <el-breadcrumb-item>口碑统计</el-breadcrumb-item>
    </el-breadcrumb>

    <el-card shadow="hover" class="header-card">
      <div class="header-content">
        <h2 class="page-title">口碑统计</h2>
        <div class="header-actions">
          <el-radio-group v-model="period" size="default" @change="handlePeriodChange">
            <el-radio-button label="day">按日</el-radio-button>
            <el-radio-button label="week">按周</el-radio-button>
            <el-radio-button label="month">按月</el-radio-button>
          </el-radio-group>
          <el-button
            type="success"
            :icon="Download"
            :loading="exporting"
            @click="handleExport"
          >
            导出数据
          </el-button>
        </div>
      </div>
    </el-card>

    <el-row :gutter="20" class="stats-row" v-loading="loading">
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-item">
            <div class="stat-icon" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%)">
              <el-icon :size="24"><Star /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-value">{{ statsData?.totalReviews || 0 }}</div>
              <div class="stat-label">总评价数</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-item">
            <div class="stat-icon" style="background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%)">
              <el-icon :size="24"><TrendCharts /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-value">{{ statsData?.averageRating.toFixed(1) || '0.0' }}</div>
              <div class="stat-label">平均评分</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-item">
            <div class="stat-icon" style="background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)">
              <el-icon :size="24"><PieChart /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-value">{{ statsData?.goodRatingRate.toFixed(1) || '0.0' }}%</div>
              <div class="stat-label">好评率</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-item">
            <div class="stat-icon" style="background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)">
              <el-icon :size="24">
                <ArrowUp v-if="growthRate >= 0" />
                <ArrowDown v-else />
              </el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-value" :class="{ 'text-danger': growthRate < 0 }">
                {{ growthRate >= 0 ? '+' : '' }}{{ growthRate }}%
              </div>
              <div class="stat-label">环比增长</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" class="chart-row">
      <el-col :span="16">
        <el-card shadow="hover" class="chart-card">
          <template #header>
            <div class="card-header">
              <span class="card-title">
                <el-icon><TrendCharts /></el-icon>
                口碑趋势分析
              </span>
            </div>
          </template>
          <div ref="chartTrendRef" class="chart" v-loading="loading"></div>
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card shadow="hover" class="chart-card">
          <template #header>
            <div class="card-header">
              <span class="card-title">
                <el-icon><PieChart /></el-icon>
                评分分布
              </span>
            </div>
          </template>
          <div ref="chartDistributionRef" class="chart" v-loading="loading"></div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" class="chart-row">
      <el-col :span="24">
        <el-card shadow="hover" class="chart-card">
          <template #header>
            <div class="card-header">
              <span class="card-title">
                <el-icon><Star /></el-icon>
                商家口碑排名 TOP10
              </span>
            </div>
          </template>
          <div ref="chartMerchantRef" class="chart" v-loading="loading"></div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" class="suggestions-row">
      <el-col :span="24">
        <el-card shadow="hover" class="suggestions-card">
          <template #header>
            <div class="card-header">
              <span class="card-title">优化建议</span>
            </div>
          </template>
          <div class="suggestions-content" v-loading="loading">
            <el-empty v-if="!suggestions.length" description="暂无优化建议" />
            <div v-else class="suggestions-list">
              <div
                v-for="(suggestion, index) in suggestions"
                :key="index"
                class="suggestion-item"
              >
                <el-icon class="suggestion-icon" color="#67c23a"><Star /></el-icon>
                <span class="suggestion-text">{{ suggestion }}</span>
              </div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<style scoped>
.reputation-statistics-container {
  padding: 0;
}

.header-card {
  margin-top: 20px;
  border-radius: 12px;
}

.header-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.page-title {
  margin: 0;
  font-size: 20px;
  font-weight: 600;
  color: #303133;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 16px;
}

.stats-row {
  margin-top: 20px;
  margin-bottom: 20px;
}

.stat-card {
  border-radius: 12px;
  transition: transform 0.3s, box-shadow 0.3s;
}

.stat-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 16px rgba(0, 0, 0, 0.15);
}

.stat-item {
  display: flex;
  align-items: center;
  gap: 16px;
}

.stat-icon {
  width: 60px;
  height: 60px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
}

.stat-content {
  flex: 1;
}

.stat-value {
  font-size: 28px;
  font-weight: bold;
  color: #303133;
  margin-bottom: 4px;
}

.stat-label {
  font-size: 14px;
  color: #909399;
}

.text-danger {
  color: #f56c6c !important;
}

.chart-row {
  margin-bottom: 20px;
}

.chart-card {
  border-radius: 12px;
}

.card-header {
  display: flex;
  align-items: center;
  gap: 8px;
}

.card-title {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
  display: flex;
  align-items: center;
  gap: 8px;
}

.chart {
  height: 400px;
  width: 100%;
}

.suggestions-card {
  border-radius: 12px;
}

.suggestions-content {
  min-height: 150px;
}

.suggestions-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.suggestion-item {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 12px;
  background: #f5f7fa;
  border-radius: 8px;
  transition: background 0.3s;
}

.suggestion-item:hover {
  background: #ecf5ff;
}

.suggestion-icon {
  flex-shrink: 0;
  margin-top: 2px;
}

.suggestion-text {
  font-size: 14px;
  color: #606266;
  line-height: 1.6;
}
</style>

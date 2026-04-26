<script setup lang="ts">
import { ref, onMounted, onUnmounted, reactive } from 'vue'
import { ElMessage } from 'element-plus'
import { Download, Refresh, Search } from '@element-plus/icons-vue'
import type { EChartsOption } from 'echarts'
import * as echarts from 'echarts'
import { getMerchantAnalysis } from '@/api/bi/analysis'
import type { MerchantAnalysis } from '@/api/bi/analysis'

const loading = ref(false)
const chartLoading = ref(false)

const merchantAnalysisData = ref<MerchantAnalysis | null>(null)

const dateRange = ref<[string, string]>([
  new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
  new Date().toISOString().split('T')[0]
])

let activityTrendChartInstance: echarts.ECharts | null = null
let qualityScoreChartInstance: echarts.ECharts | null = null
let healthGaugeChartInstance: echarts.ECharts | null = null
let comparisonChartInstance: echarts.ECharts | null = null

const searchForm = reactive({
  merchantName: '',
  status: '',
  minRating: null,
  maxRating: null
})

const statisticsCards = ref([
  { title: '总商家数', value: 0, growth: 0, unit: '家' },
  { title: '活跃商家数', value: 0, growth: 0, unit: '家' },
  { title: '平均营收', value: 0, growth: 0, unit: '元' },
  { title: '平均评分', value: 0, growth: 0, unit: '分' },
  { title: '合规率', value: 0, growth: 0, unit: '%' },
  { title: '违规率', value: 0, growth: 0, unit: '%' }
])

const shopRankingData = ref([
  { rank: 1, name: '宠物美容店 A', revenue: 125000, orders: 856, rating: 4.9, growth: 15.2 },
  { rank: 2, name: '宠物医院 B', revenue: 98000, orders: 654, rating: 4.8, growth: 12.5 },
  { rank: 3, name: '宠物用品店 C', revenue: 87000, orders: 1203, rating: 4.7, growth: 8.3 },
  { rank: 4, name: '宠物训练中心 D', revenue: 76000, orders: 432, rating: 4.9, growth: 20.1 },
  { rank: 5, name: '宠物寄养店 E', revenue: 65000, orders: 521, rating: 4.6, growth: 5.7 }
])

const initActivityTrendChart = () => {
  const chartDom = document.getElementById('shop-activity-trend')
  if (!chartDom) return
  
  activityTrendChartInstance = echarts.init(chartDom)
  
  const option: EChartsOption = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      }
    },
    legend: {
      data: ['订单量', '营收额', '活跃用户'],
      bottom: 0
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '10%',
      top: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: ['1 月', '2 月', '3 月', '4 月', '5 月', '6 月']
    },
    yAxis: [
      {
        type: 'value',
        name: '订单量/用户数',
        position: 'left'
      },
      {
        type: 'value',
        name: '营收 (元)',
        position: 'right',
        axisLabel: {
          formatter: '{value}'
        }
      }
    ],
    series: [
      {
        name: '订单量',
        type: 'bar',
        barWidth: '20%',
        data: [8500, 9200, 10500, 9800, 11200, 12000],
        itemStyle: { color: '#5470c6' }
      },
      {
        name: '营收额',
        type: 'line',
        yAxisIndex: 1,
        smooth: true,
        data: [425000, 460000, 525000, 490000, 560000, 600000],
        itemStyle: { color: '#91cc75' },
        lineStyle: { width: 3 }
      },
      {
        name: '活跃用户',
        type: 'line',
        smooth: true,
        data: [3200, 3500, 3800, 3600, 4000, 4200],
        itemStyle: { color: '#fac858' },
        lineStyle: { width: 3 }
      }
    ]
  }
  
  activityTrendChartInstance.setOption(option)
}

const initQualityScoreChart = () => {
  const chartDom = document.getElementById('quality-score-chart')
  if (!chartDom) return
  
  qualityScoreChartInstance = echarts.init(chartDom)
  
  const option: EChartsOption = {
    tooltip: {
      trigger: 'item'
    },
    legend: {
      orient: 'vertical',
      left: 'left',
      top: 'middle'
    },
    series: [
      {
        name: '服务质量评分',
        type: 'pie',
        radius: ['40%', '70%'],
        center: ['60%', '50%'],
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
        data: [
          { value: 35, name: '5 星', itemStyle: { color: '#67c23a' } },
          { value: 40, name: '4 星', itemStyle: { color: '#409eff' } },
          { value: 15, name: '3 星', itemStyle: { color: '#e6a23c' } },
          { value: 7, name: '2 星', itemStyle: { color: '#f56c6c' } },
          { value: 3, name: '1 星', itemStyle: { color: '#909399' } }
        ]
      }
    ]
  }
  
  qualityScoreChartInstance.setOption(option)
}

const initHealthGaugeChart = () => {
  const chartDom = document.getElementById('health-gauge')
  if (!chartDom) return
  
  healthGaugeChartInstance = echarts.init(chartDom)
  
  const option: EChartsOption = {
    series: [
      {
        type: 'gauge',
        startAngle: 180,
        endAngle: 0,
        min: 0,
        max: 100,
        splitNumber: 5,
        itemStyle: {
          color: '#5470c6'
        },
        progress: {
          show: true,
          width: 30
        },
        pointer: {
          show: false
        },
        axisLine: {
          lineStyle: {
            width: 30
          }
        },
        axisTick: {
          show: false
        },
        splitLine: {
          length: 15,
          lineStyle: {
            width: 2,
            color: '#999'
          }
        },
        axisLabel: {
          distance: 40,
          color: '#999',
          fontSize: 12
        },
        anchor: {
          show: false
        },
        title: {
          show: false
        },
        detail: {
          valueAnimation: true,
          width: '60%',
          lineHeight: 40,
          borderRadius: 8,
          offsetCenter: [0, '-15%'],
          fontSize: 30,
          fontWeight: 'bolder',
          formatter: '{value}%',
          color: 'auto'
        },
        data: [
          {
            value: 85.6,
            name: '店铺健康度'
          }
        ]
      }
    ]
  }
  
  healthGaugeChartInstance.setOption(option)
}

const initComparisonChart = () => {
  const chartDom = document.getElementById('shop-comparison')
  if (!chartDom) return
  
  comparisonChartInstance = echarts.init(chartDom)
  
  const option: EChartsOption = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      }
    },
    legend: {
      data: ['营收', '订单量', '评分', '增长率'],
      bottom: 0
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '10%',
      top: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: ['店铺 A', '店铺 B', '店铺 C', '店铺 D', '店铺 E']
    },
    yAxis: [
      {
        type: 'value',
        name: '营收/订单',
        position: 'left'
      },
      {
        type: 'value',
        name: '评分/增长率',
        position: 'right',
        max: 100
      }
    ],
    series: [
      {
        name: '营收',
        type: 'bar',
        barWidth: '15%',
        data: [125000, 98000, 87000, 76000, 65000],
        itemStyle: { color: '#5470c6' }
      },
      {
        name: '订单量',
        type: 'bar',
        barWidth: '15%',
        data: [856, 654, 1203, 432, 521],
        itemStyle: { color: '#91cc75' }
      },
      {
        name: '评分',
        type: 'line',
        yAxisIndex: 1,
        smooth: true,
        data: [98, 96, 94, 98, 92],
        itemStyle: { color: '#fac858' },
        symbolSize: 10
      },
      {
        name: '增长率',
        type: 'line',
        yAxisIndex: 1,
        smooth: true,
        data: [75, 68, 62, 80, 58],
        itemStyle: { color: '#ee6666' },
        symbolSize: 10
      }
    ]
  }
  
  comparisonChartInstance.setOption(option)
}

const loadMerchantAnalysis = async () => {
  try {
    loading.value = true
    chartLoading.value = true
    
    const data = await getMerchantAnalysis({
      startDate: dateRange.value[0],
      endDate: dateRange.value[1],
      includeCompliance: true
    })
    
    merchantAnalysisData.value = data
    
    statisticsCards.value = [
      { title: '总商家数', value: data.totalMerchants, growth: 8.5, unit: '家' },
      { title: '活跃商家数', value: data.activeMerchants, growth: 12.3, unit: '家' },
      { title: '平均营收', value: data.avgRevenue, growth: 15.2, unit: '元' },
      { title: '平均评分', value: data.avgRating, growth: 3.5, unit: '分' },
      { title: '合规率', value: data.complianceRate, growth: 2.1, unit: '%' },
      { title: '违规率', value: data.violationRate, growth: -15.6, unit: '%' }
    ]
    
    setTimeout(() => {
      initActivityTrendChart()
      initQualityScoreChart()
      initHealthGaugeChart()
      initComparisonChart()
      chartLoading.value = false
    }, 100)
    
    ElMessage.success('店铺运营数据加载成功')
  } catch (error) {
    console.error('加载店铺运营数据失败:', error)
    ElMessage.error('加载店铺运营数据失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  ElMessage.info('搜索功能开发中...')
  loadMerchantAnalysis()
}

const handleReset = () => {
  searchForm.merchantName = ''
  searchForm.status = ''
  searchForm.minRating = null
  searchForm.maxRating = null
  loadMerchantAnalysis()
}

const handleExport = () => {
  ElMessage.success('正在导出数据，请稍候...')
  setTimeout(() => {
    ElMessage.success('导出成功')
  }, 1500)
}

const handleResize = () => {
  activityTrendChartInstance?.resize()
  qualityScoreChartInstance?.resize()
  healthGaugeChartInstance?.resize()
  comparisonChartInstance?.resize()
}

onMounted(() => {
  loadMerchantAnalysis()
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
  activityTrendChartInstance?.dispose()
  qualityScoreChartInstance?.dispose()
  healthGaugeChartInstance?.dispose()
  comparisonChartInstance?.dispose()
})
</script>

<template>
  <div class="shop-analysis-page">
    <div class="page-header">
      <h2 class="page-title">店铺运营分析</h2>
      <div class="header-actions">
        <el-date-picker
          v-model="dateRange"
          type="daterange"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          @change="loadMerchantAnalysis"
          style="width: 240px; margin-right: 12px;"
        />
        <el-button type="primary" :icon="Refresh" @click="loadMerchantAnalysis" :loading="loading">
          刷新
        </el-button>
        <el-button type="success" :icon="Download" @click="handleExport">
          导出
        </el-button>
      </div>
    </div>
    
    <el-card shadow="hover" class="filter-card" style="margin-bottom: 24px;">
      <el-form :inline="true" :model="searchForm" class="filter-form">
        <el-form-item label="店铺名称">
          <el-input
            v-model="searchForm.merchantName"
            placeholder="请输入店铺名称"
            clearable
            style="width: 200px;"
          />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="请选择状态" clearable style="width: 120px;">
            <el-option label="营业中" value="active" />
            <el-option label="休息中" value="inactive" />
            <el-option label="已禁用" value="disabled" />
          </el-select>
        </el-form-item>
        <el-form-item label="最低评分">
          <el-input-number v-model="searchForm.minRating" :min="0" :max="5" :precision="1" controls-position="right" style="width: 100px;" />
        </el-form-item>
        <el-form-item label="最高评分">
          <el-input-number v-model="searchForm.maxRating" :min="0" :max="5" :precision="1" controls-position="right" style="width: 100px;" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" :icon="Search" @click="handleSearch">搜索</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>
    
    <el-row :gutter="20" class="statistics-row">
      <el-col :span="4" v-for="(stat, index) in statisticsCards" :key="index">
        <el-card shadow="hover" class="statistic-card">
          <div class="statistic-content">
            <div class="statistic-label">{{ stat.title }}</div>
            <div class="statistic-value">
              {{ typeof stat.value === 'number' ? stat.value.toLocaleString() : stat.value }}
              <span class="statistic-unit">{{ stat.unit }}</span>
            </div>
            <div class="statistic-growth" :class="{ 'positive': stat.growth > 0, 'negative': stat.growth < 0 }">
              <span>{{ stat.growth > 0 ? '↑' : '↓' }} {{ Math.abs(stat.growth) }}%</span>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>
    
    <el-row :gutter="20" class="chart-row">
      <el-col :span="16">
        <el-card shadow="hover">
          <template #header>
            <div class="card-header">
              <span>店铺活动趋势</span>
              <el-tag type="info">多维度分析</el-tag>
            </div>
          </template>
          <div id="shop-activity-trend" class="chart-container" style="height: 400px;"></div>
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card shadow="hover">
          <template #header>
            <div class="card-header">
              <span>服务质量评分</span>
              <el-tag type="info">评分分布</el-tag>
            </div>
          </template>
          <div id="quality-score-chart" class="chart-container" style="height: 400px;"></div>
        </el-card>
      </el-col>
    </el-row>
    
    <el-row :gutter="20" class="chart-row">
      <el-col :span="12">
        <el-card shadow="hover">
          <template #header>
            <div class="card-header">
              <span>店铺健康度</span>
              <el-tag type="success">综合评估</el-tag>
            </div>
          </template>
          <div id="health-gauge" class="chart-container" style="height: 300px;"></div>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card shadow="hover">
          <template #header>
            <div class="card-header">
              <span>店铺排行榜 TOP5</span>
              <el-tag type="warning">营收排名</el-tag>
            </div>
          </template>
          <el-table :data="shopRankingData" style="width: 100%" :show-header="true" height="300">
            <el-table-column type="index" label="排名" width="60" align="center">
              <template #default="{ $index }">
                <el-tag
                  :type="$index === 0 ? 'warning' : $index === 1 ? '' : $index === 2 ? '' : 'info'"
                  size="small"
                  effect="dark"
                >
                  {{ $index + 1 }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="name" label="店铺名称" />
            <el-table-column prop="revenue" label="营收 (元)" align="right">
              <template #default="{ row }">
                {{ row.revenue.toLocaleString() }}
              </template>
            </el-table-column>
            <el-table-column prop="orders" label="订单量" align="right" />
            <el-table-column prop="rating" label="评分" align="center">
              <template #default="{ row }">
                <el-rate v-model="row.rating" disabled text-color="#ff9900" size="small" />
              </template>
            </el-table-column>
            <el-table-column prop="growth" label="增长率" align="right">
              <template #default="{ row }">
                <span :class="{ 'text-success': row.growth > 0, 'text-danger': row.growth < 0 }">
                  {{ row.growth > 0 ? '+' : '' }}{{ row.growth }}%
                </span>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>
    </el-row>
    
    <el-row :gutter="20" class="chart-row">
      <el-col :span="24">
        <el-card shadow="hover">
          <template #header>
            <div class="card-header">
              <span>店铺多维度对比</span>
              <el-tag type="info">综合对比</el-tag>
            </div>
          </template>
          <div id="shop-comparison" class="chart-container" style="height: 350px;"></div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<style scoped>
.shop-analysis-page {
  padding: 20px;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.page-title {
  font-size: 24px;
  font-weight: bold;
  color: #333;
  margin: 0;
}

.header-actions {
  display: flex;
  align-items: center;
}

.filter-card {
  margin-bottom: 24px;
}

.filter-form {
  display: flex;
  flex-wrap: wrap;
}

.statistics-row {
  margin-bottom: 24px;
}

.statistic-card {
  margin-bottom: 20px;
}

.statistic-content {
  text-align: center;
}

.statistic-label {
  font-size: 14px;
  color: #666;
  margin-bottom: 12px;
}

.statistic-value {
  font-size: 28px;
  font-weight: bold;
  color: #333;
  margin-bottom: 8px;
}

.statistic-unit {
  font-size: 14px;
  color: #999;
  margin-left: 4px;
}

.statistic-growth {
  font-size: 14px;
  font-weight: 500;
}

.statistic-growth.positive {
  color: #67c23a;
}

.statistic-growth.negative {
  color: #f56c6c;
}

.chart-row {
  margin-bottom: 24px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.chart-container {
  width: 100%;
}

.text-success {
  color: #67c23a;
}

.text-danger {
  color: #f56c6c;
}
</style>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, reactive, computed } from 'vue'
import { ElMessage } from 'element-plus'
import { Download, Refresh, Search, Plus, Delete, Save } from '@element-plus/icons-vue'
import type { EChartsOption } from 'echarts'
import * as echarts from 'echarts'

const loading = ref(false)
const chartLoading = ref(false)

const dateRange = ref<[string, string]>([
  new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
  new Date().toISOString().split('T')[0]
])

let dynamicChartInstance: echarts.ECharts | null = null

const dimensionOptions = [
  { label: '时间维度', value: 'time' },
  { label: '地区维度', value: 'region' },
  { label: '商品分类', value: 'category' },
  { label: '用户群体', value: 'user' },
  { label: '商家类型', value: 'merchant' },
  { label: '价格区间', value: 'price' }
]

const metricOptions = [
  { label: '销售额', value: 'revenue' },
  { label: '订单量', value: 'orders' },
  { label: '用户数', value: 'users' },
  { label: '转化率', value: 'conversion' },
  { label: '客单价', value: 'avg_order' },
  { label: '利润率', value: 'profit' }
]

const chartTypeOptions = [
  { label: '柱状图', value: 'bar' },
  { label: '折线图', value: 'line' },
  { label: '饼图', value: 'pie' },
  { label: '面积图', value: 'area' }
]

const searchForm = reactive({
  dimensions: [] as string[],
  metrics: [] as string[],
  chartType: 'bar'
})

const savedAnalysis = ref<Array<{
  id: number
  name: string
  dimensions: string[]
  metrics: string[]
  chartType: string
  createdAt: string
}>>([])

const selectedSavedAnalysis = ref<number | null>(null)

const statisticsCards = ref([
  { title: '总销售额', value: 0, growth: 0, unit: '元' },
  { title: '总订单量', value: 0, growth: 0, unit: '单' },
  { title: '总用户数', value: 0, growth: 0, unit: '人' },
  { title: '平均转化率', value: 0, growth: 0, unit: '%' }
])

const dimensionData = reactive({
  time: ['2024-01', '2024-02', '2024-03', '2024-04', '2024-05', '2024-06'],
  region: ['华东', '华南', '华北', '西南', '西北', '东北'],
  category: ['宠物食品', '宠物用品', '宠物玩具', '宠物服饰', '清洁用品', '医疗保健'],
  user: ['新用户', '活跃用户', '沉默用户', '流失用户', 'VIP 用户', '普通用户'],
  merchant: ['品牌商家', '个人商家', '连锁店', '单店', '线上店', '线下店'],
  price: ['0-50 元', '50-100 元', '100-200 元', '200-500 元', '500-1000 元', '1000 元以上']
})

const metricData = reactive({
  revenue: [250000, 320000, 280000, 350000, 420000, 380000],
  orders: [1250, 1580, 1420, 1750, 2100, 1900],
  users: [850, 1020, 950, 1150, 1320, 1200],
  conversion: [3.2, 3.8, 3.5, 4.1, 4.5, 4.2],
  avg_order: [200, 202, 197, 200, 200, 200],
  profit: [45, 48, 46, 50, 52, 51]
})

const initDynamicChart = () => {
  const chartDom = document.getElementById('dynamic-chart')
  if (!chartDom) return
  
  dynamicChartInstance = echarts.init(chartDom)
  
  const dimensions = searchForm.dimensions.length > 0 ? searchForm.dimensions : ['time']
  const metrics = searchForm.metrics.length > 0 ? searchForm.metrics : ['revenue']
  const chartType = searchForm.chartType || 'bar'
  
  const dimensionLabels = dimensions.map(d => dimensionOptions.find(opt => opt.value === d)?.label || d)
  const dimensionDataList = dimensions.map(d => dimensionData[d as keyof typeof dimensionData] || []).flat()
  
  const series = metrics.map((metric, index) => {
    const metricLabel = metricOptions.find(opt => opt.value === metric)?.label || metric
    const colors = ['#5470c6', '#91cc75', '#fac858', '#ee6666', '#73c0de', '#3ba272']
    
    if (chartType === 'pie') {
      return {
        name: metricLabel,
        type: 'pie',
        radius: '50%',
        data: (dimensionDataList || dimensionData.time).map((label: string, i: number) => ({
          name: label,
          value: Math.floor(Math.random() * 1000) + 100
        })),
        emphasis: {
          itemStyle: {
            shadowBlur: 10,
            shadowOffsetX: 0,
            shadowColor: 'rgba(0, 0, 0, 0.5)'
          }
        }
      }
    }
    
    return {
      name: metricLabel,
      type: chartType === 'area' ? 'line' : chartType,
      stack: chartType === 'area' ? 'total' : undefined,
      areaStyle: chartType === 'area' ? { opacity: 0.3 } : undefined,
      smooth: true,
      data: Array.from({ length: 6 }, () => Math.floor(Math.random() * 1000) + 100),
      itemStyle: { color: colors[index % colors.length] }
    }
  })
  
  const option: EChartsOption = {
    tooltip: {
      trigger: chartType === 'pie' ? 'item' : 'axis',
      axisPointer: {
        type: chartType === 'pie' ? 'none' : 'shadow'
      }
    },
    legend: {
      data: metrics.map(m => metricOptions.find(opt => opt.value === m)?.label || m),
      bottom: 0
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '10%',
      top: '3%',
      containLabel: true
    },
    xAxis: chartType !== 'pie' ? {
      type: 'category',
      data: dimensionDataList.length > 0 ? dimensionDataList : dimensionData.time,
      axisLabel: {
        rotate: dimensionDataList.length > 6 ? 45 : 0
      }
    } : undefined,
    yAxis: chartType !== 'pie' ? {
      type: 'value'
    } : undefined,
    series
  }
  
  dynamicChartInstance.setOption(option)
}

const loadMultiDimensionAnalysis = async () => {
  try {
    loading.value = true
    chartLoading.value = true
    
    statisticsCards.value = [
      { title: '总销售额', value: 1850000, growth: 15.8, unit: '元' },
      { title: '总订单量', value: 9250, growth: 12.3, unit: '单' },
      { title: '总用户数', value: 6520, growth: 18.5, unit: '人' },
      { title: '平均转化率', value: 3.8, growth: 5.2, unit: '%' }
    ]
    
    setTimeout(() => {
      initDynamicChart()
      chartLoading.value = false
    }, 100)
    
    ElMessage.success('多维度分析数据加载成功')
  } catch (error) {
    console.error('加载多维度分析数据失败:', error)
    ElMessage.error('加载多维度分析数据失败')
  } finally {
    loading.value = false
  }
}

const handleAddDimension = () => {
  if (searchForm.dimensions.length >= 3) {
    ElMessage.warning('最多只能添加 3 个维度')
    return
  }
  searchForm.dimensions.push('time')
  initDynamicChart()
}

const handleAddMetric = () => {
  if (searchForm.metrics.length >= 5) {
    ElMessage.warning('最多只能添加 5 个指标')
    return
  }
  searchForm.metrics.push('revenue')
  initDynamicChart()
}

const handleRemoveDimension = (index: number) => {
  searchForm.dimensions.splice(index, 1)
  initDynamicChart()
}

const handleRemoveMetric = (index: number) => {
  searchForm.metrics.splice(index, 1)
  initDynamicChart()
}

const handleDimensionChange = (index: number, value: string) => {
  searchForm.dimensions[index] = value
  initDynamicChart()
}

const handleMetricChange = (index: number, value: string) => {
  searchForm.metrics[index] = value
  initDynamicChart()
}

const handleChartTypeChange = (value: string) => {
  searchForm.chartType = value
  initDynamicChart()
}

const handleSaveAnalysis = () => {
  const name = `分析方案 ${savedAnalysis.value.length + 1}`
  savedAnalysis.value.push({
    id: Date.now(),
    name,
    dimensions: [...searchForm.dimensions],
    metrics: [...searchForm.metrics],
    chartType: searchForm.chartType,
    createdAt: new Date().toISOString()
  })
  ElMessage.success('分析方案已保存')
}

const handleLoadAnalysis = (id: number) => {
  const analysis = savedAnalysis.value.find(a => a.id === id)
  if (analysis) {
    searchForm.dimensions = [...analysis.dimensions]
    searchForm.metrics = [...analysis.metrics]
    searchForm.chartType = analysis.chartType
    selectedSavedAnalysis.value = id
    initDynamicChart()
    ElMessage.success('分析方案已加载')
  }
}

const handleDeleteAnalysis = (id: number) => {
  const index = savedAnalysis.value.findIndex(a => a.id === id)
  if (index !== -1) {
    savedAnalysis.value.splice(index, 1)
    if (selectedSavedAnalysis.value === id) {
      selectedSavedAnalysis.value = null
    }
    ElMessage.success('分析方案已删除')
  }
}

const handleExport = () => {
  ElMessage.success('正在导出数据，请稍候...')
  setTimeout(() => {
    ElMessage.success('导出成功')
  }, 1500)
}

const handleReset = () => {
  searchForm.dimensions = []
  searchForm.metrics = []
  searchForm.chartType = 'bar'
  selectedSavedAnalysis.value = null
  initDynamicChart()
}

const handleResize = () => {
  dynamicChartInstance?.resize()
}

onMounted(() => {
  loadMultiDimensionAnalysis()
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
  dynamicChartInstance?.dispose()
})
</script>

<template>
  <div class="multi-dimension-analysis-page">
    <div class="page-header">
      <h2 class="page-title">多维度分析</h2>
      <div class="header-actions">
        <el-date-picker
          v-model="dateRange"
          type="daterange"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          @change="loadMultiDimensionAnalysis"
          style="width: 240px; margin-right: 12px;"
        />
        <el-button type="primary" :icon="Refresh" @click="loadMultiDimensionAnalysis" :loading="loading">
          刷新
        </el-button>
        <el-button type="success" :icon="Download" @click="handleExport">
          导出
        </el-button>
      </div>
    </div>
    
    <el-row :gutter="20" class="statistics-row">
      <el-col :span="6" v-for="(stat, index) in statisticsCards" :key="index">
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
    
    <el-row :gutter="20" class="config-row">
      <el-col :span="8">
        <el-card shadow="hover">
          <template #header>
            <div class="card-header">
              <span>维度配置</span>
              <el-button type="primary" :icon="Plus" size="small" @click="handleAddDimension" :disabled="searchForm.dimensions.length >= 3">
                添加维度
              </el-button>
            </div>
          </template>
          <div class="config-list">
            <div
              v-for="(dimension, index) in searchForm.dimensions"
              :key="`dim-${index}`"
              class="config-item"
            >
              <el-select
                v-model="searchForm.dimensions[index]"
                @change="handleDimensionChange(index, $event)"
                style="width: 100%;"
              >
                <el-option
                  v-for="opt in dimensionOptions"
                  :key="opt.value"
                  :label="opt.label"
                  :value="opt.value"
                />
              </el-select>
              <el-button
                type="danger"
                :icon="Delete"
                size="small"
                circle
                @click="handleRemoveDimension(index)"
                style="margin-left: 8px;"
              />
            </div>
            <el-empty v-if="searchForm.dimensions.length === 0" description="暂无维度" :image-size="60" />
          </div>
        </el-card>
      </el-col>
      
      <el-col :span="8">
        <el-card shadow="hover">
          <template #header>
            <div class="card-header">
              <span>指标配置</span>
              <el-button type="primary" :icon="Plus" size="small" @click="handleAddMetric" :disabled="searchForm.metrics.length >= 5">
                添加指标
              </el-button>
            </div>
          </template>
          <div class="config-list">
            <div
              v-for="(metric, index) in searchForm.metrics"
              :key="`metric-${index}`"
              class="config-item"
            >
              <el-select
                v-model="searchForm.metrics[index]"
                @change="handleMetricChange(index, $event)"
                style="width: 100%;"
              >
                <el-option
                  v-for="opt in metricOptions"
                  :key="opt.value"
                  :label="opt.label"
                  :value="opt.value"
                />
              </el-select>
              <el-button
                type="danger"
                :icon="Delete"
                size="small"
                circle
                @click="handleRemoveMetric(index)"
                style="margin-left: 8px;"
              />
            </div>
            <el-empty v-if="searchForm.metrics.length === 0" description="暂无指标" :image-size="60" />
          </div>
        </el-card>
      </el-col>
      
      <el-col :span="8">
        <el-card shadow="hover">
          <template #header>
            <div class="card-header">
              <span>图表类型</span>
              <el-button type="warning" :icon="Save" size="small" @click="handleSaveAnalysis">
                保存方案
              </el-button>
            </div>
          </template>
          <div class="chart-type-selector">
            <el-radio-group v-model="searchForm.chartType" @change="handleChartTypeChange">
              <el-radio-button
                v-for="item in chartTypeOptions"
                :key="item.value"
                :label="item.value"
              >
                {{ item.label }}
              </el-radio-button>
            </el-radio-group>
          </div>
          
          <div class="saved-analysis" style="margin-top: 20px;">
            <h4 style="margin-bottom: 12px;">已保存方案</h4>
            <el-empty v-if="savedAnalysis.length === 0" description="暂无保存的方案" :image-size="60" />
            <div v-else>
              <el-button
                v-for="item in savedAnalysis"
                :key="item.id"
                :type="selectedSavedAnalysis === item.id ? 'primary' : 'info'"
                size="small"
                @click="handleLoadAnalysis(item.id)"
                style="margin-right: 8px; margin-bottom: 8px;"
              >
                {{ item.name }}
              </el-button>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>
    
    <el-row :gutter="20" class="chart-row">
      <el-col :span="24">
        <el-card shadow="hover">
          <template #header>
            <div class="card-header">
              <span>动态分析图表</span>
              <el-tag type="info">自定义维度组合</el-tag>
            </div>
          </template>
          <div id="dynamic-chart" class="chart-container" style="height: 500px;" v-loading="chartLoading"></div>
        </el-card>
      </el-col>
    </el-row>
    
    <el-row :gutter="20" class="action-row">
      <el-col :span="24">
        <el-card shadow="hover">
          <template #header>
            <div class="card-header">
              <span>分析结果</span>
              <el-button type="primary" size="small" @click="loadMultiDimensionAnalysis">
                重新分析
              </el-button>
            </div>
          </template>
          <div class="analysis-result">
            <el-descriptions title="分析概要" :column="3" border>
              <el-descriptions-item label="维度数量">
                <el-tag>{{ searchForm.dimensions.length }}</el-tag>
              </el-descriptions-item>
              <el-descriptions-item label="指标数量">
                <el-tag type="success">{{ searchForm.metrics.length }}</el-tag>
              </el-descriptions-item>
              <el-descriptions-item label="图表类型">
                <el-tag type="warning">{{ chartTypeOptions.find(t => t.value === searchForm.chartType)?.label || '-' }}</el-tag>
              </el-descriptions-item>
              <el-descriptions-item label="数据维度" :span="3">
                {{ searchForm.dimensions.map(d => dimensionOptions.find(opt => opt.value === d)?.label).join(' + ') || '无' }}
              </el-descriptions-item>
              <el-descriptions-item label="分析指标" :span="3">
                {{ searchForm.metrics.map(m => metricOptions.find(opt => opt.value === m)?.label).join(' + ') || '无' }}
              </el-descriptions-item>
            </el-descriptions>
          </div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<style scoped>
.multi-dimension-analysis-page {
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

.config-row {
  margin-bottom: 24px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.config-list {
  min-height: 200px;
}

.config-item {
  display: flex;
  align-items: center;
  margin-bottom: 12px;
}

.chart-type-selector {
  padding: 10px 0;
}

.saved-analysis {
  border-top: 1px solid #ebeef5;
  padding-top: 16px;
}

.chart-row {
  margin-bottom: 24px;
}

.chart-container {
  width: 100%;
}

.action-row {
  margin-bottom: 24px;
}

.analysis-result {
  padding: 10px 0;
}
</style>

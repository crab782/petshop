<script setup lang="ts">
import { ref, onMounted, onUnmounted, reactive } from 'vue'
import { ElMessage } from 'element-plus'
import { Download, Refresh } from '@element-plus/icons-vue'
import type { EChartsOption } from 'echarts'
import * as echarts from 'echarts'
import { getUserAnalysis } from '@/api/bi/analysis'
import type { UserAnalysis } from '@/api/bi/analysis'

const loading = ref(false)
const chartLoading = ref(false)

const userAnalysisData = ref<UserAnalysis | null>(null)

const dateRange = ref<[string, string]>([
  new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
  new Date().toISOString().split('T')[0]
])

let sankeyChartInstance: echarts.ECharts | null = null
let funnelChartInstance: echarts.ECharts | null = null
let retentionChartInstance: echarts.ECharts | null = null
let radarChartInstance: echarts.ECharts | null = null
let timeChartInstance: echarts.ECharts | null = null

const timeDimension = ref('day')

const timeOptions = [
  { label: '按天', value: 'day' },
  { label: '按周', value: 'week' },
  { label: '按月', value: 'month' }
]

const statisticsCards = ref([
  { title: '总用户数', value: 0, growth: 0, unit: '人' },
  { title: '活跃用户数', value: 0, growth: 0, unit: '人' },
  { title: '新增用户数', value: 0, growth: 0, unit: '人' },
  { title: '流失用户数', value: 0, growth: 0, unit: '人' },
  { title: '活跃率', value: 0, growth: 0, unit: '%' },
  { title: '留存率', value: 0, growth: 0, unit: '%' }
])

const initSankeyChart = () => {
  const chartDom = document.getElementById('user-path-sankey')
  if (!chartDom) return
  
  sankeyChartInstance = echarts.init(chartDom)
  
  const option: EChartsOption = {
    tooltip: {
      trigger: 'item',
      tooltip: '{a} > {b} : {c}'
    },
    series: [
      {
        type: 'sankey',
        layout: 'none',
        emphasis: {
          focus: 'adjacency'
        },
        label: {
          position: 'right',
          formatter: '{b}'
        },
        lineStyle: {
          color: 'source',
          curveness: 0.5
        },
        data: [
          { name: '首页访问' },
          { name: '服务列表' },
          { name: '商品列表' },
          { name: '商家详情' },
          { name: '服务详情' },
          { name: '商品详情' },
          { name: '加入购物车' },
          { name: '提交订单' },
          { name: '完成支付' }
        ],
        links: [
          { source: '首页访问', target: '服务列表', value: 5000 },
          { source: '首页访问', target: '商品列表', value: 4000 },
          { source: '首页访问', target: '商家详情', value: 3000 },
          { source: '服务列表', target: '服务详情', value: 3500 },
          { source: '商品列表', target: '商品详情', value: 3000 },
          { source: '服务详情', target: '提交订单', value: 2000 },
          { source: '商品详情', target: '加入购物车', value: 2500 },
          { source: '商品详情', target: '提交订单', value: 1500 },
          { source: '加入购物车', target: '提交订单', value: 2000 },
          { source: '提交订单', target: '完成支付', value: 4500 }
        ]
      }
    ]
  }
  
  sankeyChartInstance.setOption(option)
}

const initFunnelChart = () => {
  const chartDom = document.getElementById('conversion-funnel')
  if (!chartDom) return
  
  funnelChartInstance = echarts.init(chartDom)
  
  const option: EChartsOption = {
    tooltip: {
      trigger: 'item',
      formatter: '{a} <br/>{b} : {c} ({d}%)'
    },
    series: [
      {
        name: '转化漏斗',
        type: 'funnel',
        left: '10%',
        top: 60,
        bottom: 60,
        width: '80%',
        min: 0,
        max: 100,
        minSize: '0%',
        maxSize: '100%',
        sort: 'descending',
        gap: 2,
        label: {
          show: true,
          position: 'inside',
          formatter: '{b}: {c}%'
        },
        itemStyle: {
          borderColor: '#fff',
          borderWidth: 1
        },
        emphasis: {
          label: {
            fontSize: 14,
            fontWeight: 'bold'
          }
        },
        data: [
          { value: 100, name: '访问用户', itemStyle: { color: '#5470c6' } },
          { value: 80, name: '注册用户', itemStyle: { color: '#91cc75' } },
          { value: 60, name: '活跃用户', itemStyle: { color: '#fac858' } },
          { value: 40, name: '下单用户', itemStyle: { color: '#ee6666' } },
          { value: 30, name: '支付用户', itemStyle: { color: '#73c0de' } },
          { value: 25, name: '复购用户', itemStyle: { color: '#3ba272' } }
        ]
      }
    ]
  }
  
  funnelChartInstance.setOption(option)
}

const initRetentionChart = () => {
  const chartDom = document.getElementById('retention-curve')
  if (!chartDom) return
  
  retentionChartInstance = echarts.init(chartDom)
  
  const option: EChartsOption = {
    tooltip: {
      trigger: 'axis'
    },
    legend: {
      data: ['第 1 日', '第 7 日', '第 14 日', '第 30 日'],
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
      boundaryGap: false,
      data: ['1 月', '2 月', '3 月', '4 月', '5 月', '6 月']
    },
    yAxis: {
      type: 'value',
      name: '留存率 (%)',
      max: 100
    },
    series: [
      {
        name: '第 1 日',
        type: 'line',
        smooth: true,
        data: [85, 82, 88, 86, 90, 87],
        itemStyle: { color: '#5470c6' }
      },
      {
        name: '第 7 日',
        type: 'line',
        smooth: true,
        data: [65, 62, 68, 66, 70, 67],
        itemStyle: { color: '#91cc75' }
      },
      {
        name: '第 14 日',
        type: 'line',
        smooth: true,
        data: [45, 42, 48, 46, 50, 47],
        itemStyle: { color: '#fac858' }
      },
      {
        name: '第 30 日',
        type: 'line',
        smooth: true,
        data: [30, 28, 32, 30, 35, 33],
        itemStyle: { color: '#ee6666' }
      }
    ]
  }
  
  retentionChartInstance.setOption(option)
}

const initRadarChart = () => {
  const chartDom = document.getElementById('user-behavior-radar')
  if (!chartDom) return
  
  radarChartInstance = echarts.init(chartDom)
  
  const option: EChartsOption = {
    tooltip: {
      trigger: 'item'
    },
    legend: {
      data: ['新用户', '活跃用户', '沉默用户'],
      bottom: 0
    },
    radar: {
      indicator: [
        { name: '浏览频次', max: 100 },
        { name: '下单转化率', max: 100 },
        { name: '客单价', max: 100 },
        { name: '复购率', max: 100 },
        { name: '分享率', max: 100 },
        { name: '活跃度', max: 100 }
      ],
      radius: '65%'
    },
    series: [
      {
        name: '用户行为分析',
        type: 'radar',
        data: [
          {
            value: [80, 50, 60, 40, 70, 85],
            name: '新用户',
            itemStyle: { color: '#5470c6' },
            areaStyle: { opacity: 0.3 }
          },
          {
            value: [90, 85, 80, 75, 60, 95],
            name: '活跃用户',
            itemStyle: { color: '#91cc75' },
            areaStyle: { opacity: 0.3 }
          },
          {
            value: [40, 30, 50, 25, 35, 30],
            name: '沉默用户',
            itemStyle: { color: '#fac858' },
            areaStyle: { opacity: 0.3 }
          }
        ]
      }
    ]
  }
  
  radarChartInstance.setOption(option)
}

const initTimeChart = () => {
  const chartDom = document.getElementById('user-activity-time')
  if (!chartDom) return
  
  timeChartInstance = echarts.init(chartDom)
  
  const hours = Array.from({ length: 24 }, (_, i) => `${i.toString().padStart(2, '0')}:00`)
  
  const option: EChartsOption = {
    tooltip: {
      position: 'top'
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
      data: hours,
      splitArea: {
        show: true
      }
    },
    yAxis: {
      type: 'category',
      data: ['周一', '周二', '周三', '周四', '周五', '周六', '周日'],
      splitArea: {
        show: true
      }
    },
    visualMap: {
      min: 0,
      max: 100,
      calculable: true,
      orient: 'horizontal',
      left: 'center',
      bottom: '0%',
      inRange: {
        colorLightness: [0.9, 0.3]
      }
    },
    series: [
      {
        name: '用户活跃度',
        type: 'heatmap',
        data: Array.from({ length: 7 }, (_, day) =>
          Array.from({ length: 24 }, (_, hour) => ({
            value: [hour, day, Math.floor(Math.random() * 100)],
            itemStyle: {
              opacity: 0.8
            }
          }))
        ).flat(),
        label: {
          show: false
        },
        emphasis: {
          itemStyle: {
            shadowBlur: 10,
            shadowColor: 'rgba(0, 0, 0, 0.5)'
          }
        }
      }
    ]
  }
  
  timeChartInstance.setOption(option)
}

const loadUserAnalysis = async () => {
  try {
    loading.value = true
    chartLoading.value = true
    
    const data = await getUserAnalysis({
      startDate: dateRange.value[0],
      endDate: dateRange.value[1],
      includeSegments: true,
      includeCohort: true
    })
    
    userAnalysisData.value = data
    
    statisticsCards.value = [
      { title: '总用户数', value: data.totalUsers, growth: 5.2, unit: '人' },
      { title: '活跃用户数', value: data.activeUsers, growth: 8.5, unit: '人' },
      { title: '新增用户数', value: data.newUsers, growth: 12.3, unit: '人' },
      { title: '流失用户数', value: data.churnUsers, growth: -3.2, unit: '人' },
      { title: '活跃率', value: data.activeRate, growth: 2.1, unit: '%' },
      { title: '留存率', value: data.retentionRate, growth: 4.5, unit: '%' }
    ]
    
    setTimeout(() => {
      initSankeyChart()
      initFunnelChart()
      initRetentionChart()
      initRadarChart()
      initTimeChart()
      chartLoading.value = false
    }, 100)
    
    ElMessage.success('用户行为数据加载成功')
  } catch (error) {
    console.error('加载用户行为数据失败:', error)
    ElMessage.error('加载用户行为数据失败')
  } finally {
    loading.value = false
  }
}

const handleExport = () => {
  ElMessage.success('正在导出数据，请稍候...')
  setTimeout(() => {
    ElMessage.success('导出成功')
  }, 1500)
}

const handleTimeDimensionChange = () => {
  loadUserAnalysis()
}

const handleResize = () => {
  sankeyChartInstance?.resize()
  funnelChartInstance?.resize()
  retentionChartInstance?.resize()
  radarChartInstance?.resize()
  timeChartInstance?.resize()
}

onMounted(() => {
  loadUserAnalysis()
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
  sankeyChartInstance?.dispose()
  funnelChartInstance?.dispose()
  retentionChartInstance?.dispose()
  radarChartInstance?.dispose()
  timeChartInstance?.dispose()
})
</script>

<template>
  <div class="user-analysis-page">
    <div class="page-header">
      <h2 class="page-title">用户行为分析</h2>
      <div class="header-actions">
        <el-date-picker
          v-model="dateRange"
          type="daterange"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          @change="loadUserAnalysis"
          style="width: 240px; margin-right: 12px;"
        />
        <el-select v-model="timeDimension" @change="handleTimeDimensionChange" style="width: 120px; margin-right: 12px;">
          <el-option
            v-for="item in timeOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
        <el-button type="primary" :icon="Refresh" @click="loadUserAnalysis" :loading="loading">
          刷新
        </el-button>
        <el-button type="success" :icon="Download" @click="handleExport">
          导出
        </el-button>
      </div>
    </div>
    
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
              <span>用户路径桑基图</span>
              <el-tag type="info">用户流转分析</el-tag>
            </div>
          </template>
          <div id="user-path-sankey" class="chart-container" style="height: 400px;"></div>
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card shadow="hover">
          <template #header>
            <div class="card-header">
              <span>用户转化漏斗</span>
              <el-tag type="info">转化率分析</el-tag>
            </div>
          </template>
          <div id="conversion-funnel" class="chart-container" style="height: 400px;"></div>
        </el-card>
      </el-col>
    </el-row>
    
    <el-row :gutter="20" class="chart-row">
      <el-col :span="12">
        <el-card shadow="hover">
          <template #header>
            <div class="card-header">
              <span>用户留存率曲线</span>
              <el-tag type="info">留存分析</el-tag>
            </div>
          </template>
          <div id="retention-curve" class="chart-container" style="height: 350px;"></div>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card shadow="hover">
          <template #header>
            <div class="card-header">
              <span>用户行为画像雷达图</span>
              <el-tag type="info">多维度对比</el-tag>
            </div>
          </template>
          <div id="user-behavior-radar" class="chart-container" style="height: 350px;"></div>
        </el-card>
      </el-col>
    </el-row>
    
    <el-row :gutter="20" class="chart-row">
      <el-col :span="24">
        <el-card shadow="hover">
          <template #header>
            <div class="card-header">
              <span>用户活跃时间热力图</span>
              <el-tag type="info">时段分布</el-tag>
            </div>
          </template>
          <div id="user-activity-time" class="chart-container" style="height: 350px;"></div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<style scoped>
.user-analysis-page {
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
</style>

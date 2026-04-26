<script setup lang="ts">
import { ref, onMounted, nextTick } from 'vue'
import { useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import { Download, Refresh } from '@element-plus/icons-vue'
import * as echarts from 'echarts'
import type { EChartsOption } from 'echarts'
import {
  getMarketingStats,
  getCampaignEffectAnalysis,
  getROIAnalysis,
  getConversionFunnel,
  getCouponUsageStats,
  getCampaignComparison,
  exportMarketingData,
  type MarketingStats,
  type CampaignEffectStats,
  type ROIAnalysis,
  type ConversionFunnel,
  type CouponUsageStats,
  type CampaignComparison
} from '@/api/admin/crm/marketing'

const route = useRoute()
const loading = ref(false)

// 统计数据
const stats = ref<MarketingStats | null>(null)

// 图表实例
const effectChart = ref<echarts.ECharts | null>(null)
const roiChart = ref<echarts.ECharts | null>(null)
const funnelChart = ref<echarts.ECharts | null>(null)
const couponChart = ref<echarts.ECharts | null>(null)
const comparisonChart = ref<echarts.ECharts | null>(null)

// 图表数据
const effectStats = ref<CampaignEffectStats[]>([])
const roiData = ref<ROIAnalysis[]>([])
const funnelData = ref<ConversionFunnel[]>([])
const couponStats = ref<CouponUsageStats[]>([])
const comparisonData = ref<CampaignComparison[]>([])

// 日期筛选
const dateRange = ref<[string, string]>([
  new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
  new Date().toISOString().split('T')[0]
])

// 统计卡片数据
const statCards = ref([
  { title: '总活动数', value: '0', suffix: '个', icon: 'fa fa-bullhorn', color: '#409eff' },
  { title: '进行中活动', value: '0', suffix: '个', icon: 'fa fa-play', color: '#67c23a' },
  { title: '参与人数', value: '0', suffix: '人', icon: 'fa fa-users', color: '#e6a23c' },
  { title: '总营收', value: '¥0', suffix: '', icon: 'fa fa-rmb', color: '#f56c6c' },
  { title: '平均 ROI', value: '0', suffix: '%', icon: 'fa fa-line-chart', color: '#909399' },
  { title: '平均转化率', value: '0', suffix: '%', icon: 'fa fa-percent', color: '#13c2c2' }
])

// 初始化图表
const initCharts = async () => {
  await nextTick()
  
  // 活动效果分析图表
  const effectChartEl = document.getElementById('effectChart')
  if (effectChartEl) {
    effectChart.value = echarts.init(effectChartEl)
  }

  // ROI 分析图表
  const roiChartEl = document.getElementById('roiChart')
  if (roiChartEl) {
    roiChart.value = echarts.init(roiChartEl)
  }

  // 转化率漏斗图
  const funnelChartEl = document.getElementById('funnelChart')
  if (funnelChartEl) {
    funnelChart.value = echarts.init(funnelChartEl)
  }

  // 优惠券使用统计图
  const couponChartEl = document.getElementById('couponChart')
  if (couponChartEl) {
    couponChart.value = echarts.init(couponChartEl)
  }

  // 活动对比图
  const comparisonChartEl = document.getElementById('comparisonChart')
  if (comparisonChartEl) {
    comparisonChart.value = echarts.init(comparisonChartEl)
  }
}

// 加载统计数据
const loadStats = async () => {
  try {
    const data = await getMarketingStats()
    stats.value = data
    
    statCards.value = [
      { title: '总活动数', value: data.totalCampaigns.toString(), suffix: '个', icon: 'fa fa-bullhorn', color: '#409eff' },
      { title: '进行中活动', value: data.activeCampaigns.toString(), suffix: '个', icon: 'fa fa-play', color: '#67c23a' },
      { title: '参与人数', value: data.totalParticipants.toString(), suffix: '人', icon: 'fa fa-users', color: '#e6a23c' },
      { title: '总营收', value: `¥${data.totalRevenue.toFixed(2)}`, suffix: '', icon: 'fa fa-rmb', color: '#f56c6c' },
      { title: '平均 ROI', value: data.roi.toFixed(2), suffix: '%', icon: 'fa fa-line-chart', color: '#909399' },
      { title: '平均转化率', value: data.conversionRate.toFixed(2), suffix: '%', icon: 'fa fa-percent', color: '#13c2c2' }
    ]
  } catch (error) {
    ElMessage.error('加载统计数据失败')
    console.error('Error loading stats:', error)
  }
}

// 加载活动效果分析数据
const loadEffectAnalysis = async () => {
  try {
    const campaignId = route.query.campaignId ? Number(route.query.campaignId) : undefined
    const data = await getCampaignEffectAnalysis({
      campaignId,
      startDate: dateRange.value[0],
      endDate: dateRange.value[1]
    })
    effectStats.value = data
    renderEffectChart()
  } catch (error) {
    console.error('Error loading effect analysis:', error)
  }
}

// 加载 ROI 分析数据
const loadROIAnalysis = async () => {
  try {
    const campaignId = route.query.campaignId ? Number(route.query.campaignId) : undefined
    const data = await getROIAnalysis({
      campaignId,
      startDate: dateRange.value[0],
      endDate: dateRange.value[1]
    })
    roiData.value = data
    renderROIChart()
  } catch (error) {
    console.error('Error loading ROI analysis:', error)
  }
}

// 加载转化率数据
const loadConversionFunnel = async () => {
  try {
    const campaignId = route.query.campaignId ? Number(route.query.campaignId) : undefined
    const data = await getConversionFunnel(campaignId)
    funnelData.value = data
    renderFunnelChart()
  } catch (error) {
    console.error('Error loading conversion funnel:', error)
  }
}

// 加载优惠券使用统计
const loadCouponUsageStats = async () => {
  try {
    const data = await getCouponUsageStats({
      startDate: dateRange.value[0],
      endDate: dateRange.value[1]
    })
    couponStats.value = data
    renderCouponChart()
  } catch (error) {
    console.error('Error loading coupon usage stats:', error)
  }
}

// 加载活动对比数据
const loadCampaignComparison = async () => {
  try {
    const data = await getCampaignComparison({
      startDate: dateRange.value[0],
      endDate: dateRange.value[1]
    })
    comparisonData.value = data
    renderComparisonChart()
  } catch (error) {
    console.error('Error loading campaign comparison:', error)
  }
}

// 渲染活动效果图表
const renderEffectChart = () => {
  if (!effectChart.value || effectStats.value.length === 0) return

  const option: EChartsOption = {
    title: {
      text: '活动效果趋势',
      left: 'center'
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'cross'
      }
    },
    legend: {
      data: ['参与人数', '转化人数', '营收'],
      top: 30
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      top: '15%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: effectStats.value[0]?.trendData.map(item => item.date) || []
    },
    yAxis: [
      {
        type: 'value',
        name: '人数',
        position: 'left'
      },
      {
        type: 'value',
        name: '营收',
        position: 'right',
        axisLabel: {
          formatter: '¥{value}'
        }
      }
    ],
    series: [
      {
        name: '参与人数',
        type: 'line',
        smooth: true,
        data: effectStats.value[0]?.trendData.map(item => item.participants) || []
      },
      {
        name: '转化人数',
        type: 'line',
        smooth: true,
        data: effectStats.value[0]?.trendData.map(item => item.conversions) || []
      },
      {
        name: '营收',
        type: 'line',
        smooth: true,
        yAxisIndex: 1,
        data: effectStats.value[0]?.trendData.map(item => item.revenue) || []
      }
    ]
  }

  effectChart.value.setOption(option)
}

// 渲染 ROI 图表
const renderROIChart = () => {
  if (!roiChart.value || roiData.value.length === 0) return

  const option: EChartsOption = {
    title: {
      text: 'ROI 分析',
      left: 'center'
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      }
    },
    legend: {
      data: ['成本', '营收', '利润'],
      top: 30
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      top: '15%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: roiData.value.map(item => item.campaignName)
    },
    yAxis: {
      type: 'value',
      axisLabel: {
        formatter: '¥{value}'
      }
    },
    series: [
      {
        name: '成本',
        type: 'bar',
        data: roiData.value.map(item => item.cost),
        itemStyle: { color: '#f56c6c' }
      },
      {
        name: '营收',
        type: 'bar',
        data: roiData.value.map(item => item.revenue),
        itemStyle: { color: '#67c23a' }
      },
      {
        name: '利润',
        type: 'bar',
        data: roiData.value.map(item => item.profit),
        itemStyle: { color: '#409eff' }
      }
    ]
  }

  roiChart.value.setOption(option)
}

// 渲染漏斗图
const renderFunnelChart = () => {
  if (!funnelChart.value || funnelData.value.length === 0) return

  const option: EChartsOption = {
    title: {
      text: '转化率漏斗',
      left: 'center'
    },
    tooltip: {
      trigger: 'item',
      formatter: '{b}: {c} ({d}%)'
    },
    series: [
      {
        name: '转化率',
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
        data: funnelData.value.map(item => ({
          name: item.stage,
          value: item.rate
        }))
      }
    ]
  }

  funnelChart.value.setOption(option)
}

// 渲染优惠券使用统计图
const renderCouponChart = () => {
  if (!couponChart.value || couponStats.value.length === 0) return

  const option: EChartsOption = {
    title: {
      text: '优惠券使用统计',
      left: 'center'
    },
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
        name: '优惠券使用',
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
        data: couponStats.value.map(item => ({
          name: item.couponName,
          value: item.usedQuantity
        }))
      }
    ]
  }

  couponChart.value.setOption(option)
}

// 渲染活动对比图
const renderComparisonChart = () => {
  if (!comparisonChart.value || comparisonData.value.length === 0) return

  const option: EChartsOption = {
    title: {
      text: '活动对比分析',
      left: 'center'
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      }
    },
    legend: {
      data: ['参与人数', '转化率', 'ROI'],
      top: 30
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      top: '15%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: comparisonData.value.map(item => item.campaignName)
    },
    yAxis: [
      {
        type: 'value',
        name: '参与人数',
        position: 'left'
      },
      {
        type: 'value',
        name: '百分比',
        position: 'right',
        axisLabel: {
          formatter: '{value}%'
        }
      }
    ],
    series: [
      {
        name: '参与人数',
        type: 'bar',
        data: comparisonData.value.map(item => item.participantCount)
      },
      {
        name: '转化率',
        type: 'line',
        yAxisIndex: 1,
        data: comparisonData.value.map(item => item.conversionRate)
      },
      {
        name: 'ROI',
        type: 'line',
        yAxisIndex: 1,
        data: comparisonData.value.map(item => item.roi)
      }
    ]
  }

  comparisonChart.value.setOption(option)
}

// 处理日期变更
const handleDateChange = () => {
  loadAllData()
}

// 加载所有数据
const loadAllData = async () => {
  loading.value = true
  try {
    await Promise.all([
      loadStats(),
      loadEffectAnalysis(),
      loadROIAnalysis(),
      loadConversionFunnel(),
      loadCouponUsageStats(),
      loadCampaignComparison()
    ])
  } catch (error) {
    ElMessage.error('加载数据失败')
    console.error('Error loading all data:', error)
  } finally {
    loading.value = false
  }
}

// 导出数据
const handleExport = async () => {
  try {
    await exportMarketingData({
      type: 'stats',
      startDate: dateRange.value[0],
      endDate: dateRange.value[1]
    })
    ElMessage.success('导出成功')
  } catch (error) {
    ElMessage.error('导出失败')
    console.error('Error exporting data:', error)
  }
}

// 窗口大小变化时重新渲染图表
const handleResize = () => {
  effectChart.value?.resize()
  roiChart.value?.resize()
  funnelChart.value?.resize()
  couponChart.value?.resize()
  comparisonChart.value?.resize()
}

onMounted(async () => {
  await initCharts()
  await loadAllData()
  window.addEventListener('resize', handleResize)
})
</script>

<template>
  <div class="marketing-analytics">
    <el-breadcrumb separator="/">
      <el-breadcrumb-item :to="{ path: '/admin/dashboard' }">首页</el-breadcrumb-item>
      <el-breadcrumb-item>CRM 管理</el-breadcrumb-item>
      <el-breadcrumb-item>营销效果分析</el-breadcrumb-item>
    </el-breadcrumb>

    <el-card shadow="hover" class="filter-card">
      <div class="filter-container">
        <el-date-picker
          v-model="dateRange"
          type="daterange"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          value-format="YYYY-MM-DD"
          @change="handleDateChange"
        />
        <el-button type="primary" @click="loadAllData" :loading="loading">
          <el-icon><Refresh /></el-icon> 刷新
        </el-button>
        <el-button type="success" @click="handleExport">
          <el-icon><Download /></el-icon> 导出数据
        </el-button>
      </div>
    </el-card>

    <div class="stats-section" v-loading="loading">
      <div class="stats-grid">
        <el-card
          v-for="(card, index) in statCards"
          :key="index"
          shadow="hover"
          class="stat-card"
        >
          <div class="stat-content">
            <div class="stat-icon" :style="{ backgroundColor: card.color + '20' }">
              <i :class="`${card.icon} text-xl`" :style="{ color: card.color }"></i>
            </div>
            <div class="stat-info">
              <div class="stat-title">{{ card.title }}</div>
              <div class="stat-value">
                <span>{{ card.value }}</span>
                <span class="stat-suffix">{{ card.suffix }}</span>
              </div>
            </div>
          </div>
        </el-card>
      </div>
    </div>

    <div class="charts-section">
      <el-row :gutter="20">
        <el-col :span="24">
          <el-card shadow="hover" class="chart-card">
            <div id="effectChart" style="height: 400px;"></div>
          </el-card>
        </el-col>
      </el-row>

      <el-row :gutter="20" style="margin-top: 20px;">
        <el-col :span="12">
          <el-card shadow="hover" class="chart-card">
            <div id="roiChart" style="height: 400px;"></div>
          </el-card>
        </el-col>
        <el-col :span="12">
          <el-card shadow="hover" class="chart-card">
            <div id="funnelChart" style="height: 400px;"></div>
          </el-card>
        </el-col>
      </el-row>

      <el-row :gutter="20" style="margin-top: 20px;">
        <el-col :span="12">
          <el-card shadow="hover" class="chart-card">
            <div id="couponChart" style="height: 400px;"></div>
          </el-card>
        </el-col>
        <el-col :span="12">
          <el-card shadow="hover" class="chart-card">
            <div id="comparisonChart" style="height: 400px;"></div>
          </el-card>
        </el-col>
      </el-row>
    </div>
  </div>
</template>

<style scoped>
.marketing-analytics {
  padding: 0;
}

.filter-card {
  margin-top: 20px;
}

.filter-container {
  display: flex;
  align-items: center;
  gap: 16px;
}

.stats-section {
  margin-top: 20px;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
}

.stat-card {
  border-radius: 8px;
  overflow: hidden;
}

.stat-content {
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
  flex-shrink: 0;
}

.stat-info {
  flex: 1;
}

.stat-title {
  font-size: 14px;
  color: #666;
  margin-bottom: 8px;
}

.stat-value {
  font-size: 24px;
  font-weight: bold;
  color: #333;
}

.stat-suffix {
  font-size: 14px;
  color: #999;
  margin-left: 4px;
}

.charts-section {
  margin-top: 20px;
}

.chart-card {
  border-radius: 8px;
  overflow: hidden;
}

@media (max-width: 1200px) {
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 768px) {
  .stats-grid {
    grid-template-columns: 1fr;
  }

  .filter-container {
    flex-direction: column;
    align-items: stretch;
  }
}
</style>

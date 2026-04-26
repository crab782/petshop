<script setup lang="ts">
import { ref, onMounted, onUnmounted, reactive } from 'vue'
import { ElMessage } from 'element-plus'
import { Download, Refresh, Search } from '@element-plus/icons-vue'
import type { EChartsOption } from 'echarts'
import * as echarts from 'echarts'

const loading = ref(false)
const chartLoading = ref(false)

const dateRange = ref<[string, string]>([
  new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
  new Date().toISOString().split('T')[0]
])

let participationChartInstance: echarts.ECharts | null = null
let conversionFunnelInstance: echarts.ECharts | null = null
let roiChartInstance: echarts.ECharts | null = null
let channelRadarInstance: echarts.ECharts | null = null

const searchForm = reactive({
  campaignName: '',
  campaignType: '',
  status: '',
  channel: ''
})

const campaignTypeOptions = [
  { label: '全部', value: '' },
  { label: '满减活动', value: 'discount' },
  { label: '新用户优惠', value: 'new_user' },
  { label: '节日促销', value: 'festival' },
  { label: '会员专享', value: 'vip' },
  { label: '限时抢购', value: 'flash_sale' }
]

const statusOptions = [
  { label: '全部', value: '' },
  { label: '进行中', value: 'active' },
  { label: '已结束', value: 'ended' },
  { label: '未开始', value: 'pending' }
]

const channelOptions = [
  { label: '全部', value: '' },
  { label: '微信', value: 'wechat' },
  { label: '支付宝', value: 'alipay' },
  { label: '微博', value: 'weibo' },
  { label: '抖音', value: 'douyin' },
  { label: '官网', value: 'website' }
]

const statisticsCards = ref([
  { title: '活动总数', value: 0, growth: 0, unit: '个' },
  { title: '参与用户数', value: 0, growth: 0, unit: '人' },
  { title: '总转化率', value: 0, growth: 0, unit: '%' },
  { title: '总 ROI', value: 0, growth: 0, unit: '' },
  { title: '活动收入', value: 0, growth: 0, unit: '元' },
  { title: '平均获客成本', value: 0, growth: 0, unit: '元' }
])

const campaignComparisonData = ref([
  {
    name: '双 11 大促',
    type: '节日促销',
    channel: '全渠道',
    participants: 15680,
    conversionRate: 25.6,
    revenue: 1256000,
    cost: 180000,
    roi: 6.98,
    status: 'ended'
  },
  {
    name: '新用户专享',
    type: '新用户优惠',
    channel: '微信',
    participants: 8520,
    conversionRate: 32.5,
    revenue: 425000,
    cost: 85000,
    roi: 5.0,
    status: 'active'
  },
  {
    name: '会员日特惠',
    type: '会员专享',
    channel: '官网',
    participants: 5240,
    conversionRate: 45.2,
    revenue: 520000,
    cost: 65000,
    roi: 8.0,
    status: 'active'
  },
  {
    name: '春节特惠',
    type: '节日促销',
    channel: '全渠道',
    participants: 12350,
    conversionRate: 28.3,
    revenue: 985000,
    cost: 150000,
    roi: 6.57,
    status: 'ended'
  },
  {
    name: '限时秒杀',
    type: '限时抢购',
    channel: '抖音',
    participants: 9860,
    conversionRate: 38.5,
    revenue: 658000,
    cost: 98000,
    roi: 6.71,
    status: 'active'
  }
])

const initParticipationChart = () => {
  const chartDom = document.getElementById('participation-stats')
  if (!chartDom) return
  
  participationChartInstance = echarts.init(chartDom)
  
  const option: EChartsOption = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      }
    },
    legend: {
      data: ['参与人数', '转化人数', '活动数量'],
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
        name: '人数',
        position: 'left'
      },
      {
        type: 'value',
        name: '活动数量',
        position: 'right'
      }
    ],
    series: [
      {
        name: '参与人数',
        type: 'bar',
        barWidth: '20%',
        data: [8500, 9200, 10500, 9800, 11200, 12000],
        itemStyle: { color: '#5470c6' }
      },
      {
        name: '转化人数',
        type: 'bar',
        barWidth: '20%',
        data: [3200, 3500, 3800, 3600, 4000, 4200],
        itemStyle: { color: '#91cc75' }
      },
      {
        name: '活动数量',
        type: 'line',
        smooth: true,
        data: [12, 15, 18, 14, 20, 22],
        itemStyle: { color: '#fac858' },
        lineStyle: { width: 3 }
      }
    ]
  }
  
  participationChartInstance.setOption(option)
}

const initConversionFunnel = () => {
  const chartDom = document.getElementById('conversion-funnel')
  if (!chartDom) return
  
  conversionFunnelInstance = echarts.init(chartDom)
  
  const option: EChartsOption = {
    tooltip: {
      trigger: 'item',
      formatter: '{a} <br/>{b} : {c}人 ({d}%)'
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
          formatter: '{b}: {c}人\n{d}%',
          fontSize: 12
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
          { value: 100, name: '活动曝光', itemStyle: { color: '#5470c6' } },
          { value: 65, name: '点击活动', itemStyle: { color: '#91cc75' } },
          { value: 45, name: '参与活动', itemStyle: { color: '#fac858' } },
          { value: 30, name: '加入购物车', itemStyle: { color: '#ee6666' } },
          { value: 25, name: '提交订单', itemStyle: { color: '#73c0de' } },
          { value: 22, name: '完成支付', itemStyle: { color: '#3ba272' } }
        ]
      }
    ]
  }
  
  conversionFunnelInstance.setOption(option)
}

const initRoiChart = () => {
  const chartDom = document.getElementById('roi-comparison')
  if (!chartDom) return
  
  roiChartInstance = echarts.init(chartDom)
  
  const option: EChartsOption = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      }
    },
    legend: {
      data: ['活动收入', '活动成本', 'ROI'],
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
      data: ['双 11 大促', '新用户专享', '会员日特惠', '春节特惠', '限时秒杀', '618 大促']
    },
    yAxis: [
      {
        type: 'value',
        name: '金额 (元)',
        position: 'left'
      },
      {
        type: 'value',
        name: 'ROI',
        position: 'right',
        max: 10
      }
    ],
    series: [
      {
        name: '活动收入',
        type: 'bar',
        barWidth: '20%',
        stack: 'total',
        data: [1256000, 425000, 520000, 985000, 658000, 1125000],
        itemStyle: { color: '#67c23a' }
      },
      {
        name: '活动成本',
        type: 'bar',
        barWidth: '20%',
        stack: 'total',
        data: [180000, 85000, 65000, 150000, 98000, 165000],
        itemStyle: { color: '#f56c6c' }
      },
      {
        name: 'ROI',
        type: 'line',
        yAxisIndex: 1,
        smooth: true,
        data: [6.98, 5.0, 8.0, 6.57, 6.71, 6.82],
        itemStyle: { color: '#409eff' },
        symbolSize: 10,
        lineStyle: { width: 3 },
        markLine: {
          data: [
            { yAxis: 5, name: '盈亏平衡线' }
          ],
          lineStyle: {
            color: '#e6a23c',
            type: 'dashed'
          }
        }
      }
    ]
  }
  
  roiChartInstance.setOption(option)
}

const initChannelRadar = () => {
  const chartDom = document.getElementById('channel-radar')
  if (!chartDom) return
  
  channelRadarInstance = echarts.init(chartDom)
  
  const option: EChartsOption = {
    tooltip: {
      trigger: 'item'
    },
    legend: {
      data: ['微信', '支付宝', '微博', '抖音', '官网'],
      bottom: 0
    },
    radar: {
      indicator: [
        { name: '曝光量', max: 100 },
        { name: '点击率', max: 100 },
        { name: '参与率', max: 100 },
        { name: '转化率', max: 100 },
        { name: 'ROI', max: 100 },
        { name: '用户满意度', max: 100 }
      ],
      radius: '65%'
    },
    series: [
      {
        name: '渠道效果对比',
        type: 'radar',
        data: [
          {
            value: [90, 85, 80, 75, 85, 90],
            name: '微信',
            itemStyle: { color: '#5470c6' },
            areaStyle: { opacity: 0.3 }
          },
          {
            value: [75, 70, 65, 80, 75, 85],
            name: '支付宝',
            itemStyle: { color: '#91cc75' },
            areaStyle: { opacity: 0.3 }
          },
          {
            value: [85, 75, 70, 65, 70, 75],
            name: '微博',
            itemStyle: { color: '#fac858' },
            areaStyle: { opacity: 0.3 }
          },
          {
            value: [95, 90, 85, 80, 75, 80],
            name: '抖音',
            itemStyle: { color: '#ee6666' },
            areaStyle: { opacity: 0.3 }
          },
          {
            value: [70, 80, 85, 90, 90, 95],
            name: '官网',
            itemStyle: { color: '#73c0de' },
            areaStyle: { opacity: 0.3 }
          }
        ]
      }
    ]
  }
  
  channelRadarInstance.setOption(option)
}

const loadMarketingAnalysis = async () => {
  try {
    loading.value = true
    chartLoading.value = true
    
    statisticsCards.value = [
      { title: '活动总数', value: 156, growth: 12.5, unit: '个' },
      { title: '参与用户数', value: 58620, growth: 18.3, unit: '人' },
      { title: '总转化率', value: 32.5, growth: 5.2, unit: '%' },
      { title: '总 ROI', value: 6.8, growth: 15.6, unit: '' },
      { title: '活动收入', value: 4585000, growth: 22.5, unit: '元' },
      { title: '平均获客成本', value: 85.5, growth: -8.2, unit: '元' }
    ]
    
    setTimeout(() => {
      initParticipationChart()
      initConversionFunnel()
      initRoiChart()
      initChannelRadar()
      chartLoading.value = false
    }, 100)
    
    ElMessage.success('营销效果数据加载成功')
  } catch (error) {
    console.error('加载营销效果数据失败:', error)
    ElMessage.error('加载营销效果数据失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  ElMessage.info('搜索功能开发中...')
  loadMarketingAnalysis()
}

const handleReset = () => {
  searchForm.campaignName = ''
  searchForm.campaignType = ''
  searchForm.status = ''
  searchForm.channel = ''
  loadMarketingAnalysis()
}

const handleExport = () => {
  ElMessage.success('正在导出数据，请稍候...')
  setTimeout(() => {
    ElMessage.success('导出成功')
  }, 1500)
}

const handleResize = () => {
  participationChartInstance?.resize()
  conversionFunnelInstance?.resize()
  roiChartInstance?.resize()
  channelRadarInstance?.resize()
}

onMounted(() => {
  loadMarketingAnalysis()
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
  participationChartInstance?.dispose()
  conversionFunnelInstance?.dispose()
  roiChartInstance?.dispose()
  channelRadarInstance?.dispose()
})
</script>

<template>
  <div class="marketing-analysis-page">
    <div class="page-header">
      <h2 class="page-title">营销效果分析</h2>
      <div class="header-actions">
        <el-date-picker
          v-model="dateRange"
          type="daterange"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          @change="loadMarketingAnalysis"
          style="width: 240px; margin-right: 12px;"
        />
        <el-button type="primary" :icon="Refresh" @click="loadMarketingAnalysis" :loading="loading">
          刷新
        </el-button>
        <el-button type="success" :icon="Download" @click="handleExport">
          导出
        </el-button>
      </div>
    </div>
    
    <el-card shadow="hover" class="filter-card" style="margin-bottom: 24px;">
      <el-form :inline="true" :model="searchForm" class="filter-form">
        <el-form-item label="活动名称">
          <el-input
            v-model="searchForm.campaignName"
            placeholder="请输入活动名称"
            clearable
            style="width: 200px;"
          />
        </el-form-item>
        <el-form-item label="活动类型">
          <el-select v-model="searchForm.campaignType" placeholder="请选择" clearable style="width: 120px;">
            <el-option
              v-for="item in campaignTypeOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="请选择" clearable style="width: 100px;">
            <el-option
              v-for="item in statusOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="渠道">
          <el-select v-model="searchForm.channel" placeholder="请选择" clearable style="width: 100px;">
            <el-option
              v-for="item in channelOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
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
              <span>活动参与统计</span>
              <el-tag type="info">趋势分析</el-tag>
            </div>
          </template>
          <div id="participation-stats" class="chart-container" style="height: 400px;"></div>
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card shadow="hover">
          <template #header>
            <div class="card-header">
              <span>转化漏斗</span>
              <el-tag type="warning">转化分析</el-tag>
            </div>
          </template>
          <div id="conversion-funnel" class="chart-container" style="height: 400px;"></div>
        </el-card>
      </el-col>
    </el-row>
    
    <el-row :gutter="20" class="chart-row">
      <el-col :span="16">
        <el-card shadow="hover">
          <template #header>
            <div class="card-header">
              <span>ROI 对比分析</span>
              <el-tag type="success">投入产出比</el-tag>
            </div>
          </template>
          <div id="roi-comparison" class="chart-container" style="height: 350px;"></div>
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card shadow="hover">
          <template #header>
            <div class="card-header">
              <span>渠道效果雷达图</span>
              <el-tag type="primary">多维度对比</el-tag>
            </div>
          </template>
          <div id="channel-radar" class="chart-container" style="height: 350px;"></div>
        </el-card>
      </el-col>
    </el-row>
    
    <el-row :gutter="20" class="chart-row">
      <el-col :span="24">
        <el-card shadow="hover">
          <template #header>
            <div class="card-header">
              <span>活动对比表</span>
              <el-tag type="info">综合对比</el-tag>
            </div>
          </template>
          <el-table :data="campaignComparisonData" style="width: 100%" :show-header="true">
            <el-table-column prop="name" label="活动名称" fixed width="120" />
            <el-table-column prop="type" label="活动类型" width="100">
              <template #default="{ row }">
                <el-tag size="small" type="info">{{ row.type }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="channel" label="渠道" width="80" />
            <el-table-column prop="participants" label="参与人数" align="right" width="100">
              <template #default="{ row }">
                {{ row.participants.toLocaleString() }}
              </template>
            </el-table-column>
            <el-table-column prop="conversionRate" label="转化率" align="right" width="90">
              <template #default="{ row }">
                <span :class="{ 'text-success': row.conversionRate > 30, 'text-warning': row.conversionRate > 20 && row.conversionRate <= 30, 'text-danger': row.conversionRate <= 20 }">
                  {{ row.conversionRate }}%
                </span>
              </template>
            </el-table-column>
            <el-table-column prop="revenue" label="收入 (元)" align="right" width="120">
              <template #default="{ row }">
                {{ row.revenue.toLocaleString() }}
              </template>
            </el-table-column>
            <el-table-column prop="cost" label="成本 (元)" align="right" width="100">
              <template #default="{ row }">
                {{ row.cost.toLocaleString() }}
              </template>
            </el-table-column>
            <el-table-column prop="roi" label="ROI" align="right" width="80">
              <template #default="{ row }">
                <el-tag :type="row.roi >= 7 ? 'success' : row.roi >= 5 ? 'warning' : 'danger'" size="small">
                  {{ row.roi }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="status" label="状态" align="center" width="80">
              <template #default="{ row }">
                <el-tag :type="row.status === 'active' ? 'success' : row.status === 'ended' ? 'info' : 'warning'" size="small">
                  {{ row.status === 'active' ? '进行中' : row.status === 'ended' ? '已结束' : '未开始' }}
                </el-tag>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<style scoped>
.marketing-analysis-page {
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

.text-warning {
  color: #e6a23c;
}

.text-danger {
  color: #f56c6c;
}
</style>

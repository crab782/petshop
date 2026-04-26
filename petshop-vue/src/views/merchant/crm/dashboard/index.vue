<script setup lang="ts">
import { ref, computed, onMounted, nextTick } from 'vue'
import {
  ElCard, ElRow, ElCol, ElTable, ElTableColumn, ElTag, ElProgress,
  ElMessage, Breadcrumb, BreadcrumbItem, ElSelect, ElOption
} from 'element-plus'
import {
  User, Money, ShoppingBag, TrendCharts, Star, ArrowUp, ArrowDown,
  Goods, Calendar, Clock
} from '@element-plus/icons-vue'
import {
  getCustomerStats, getMemberLevels, getMarketingStats,
  getRepurchaseStats, getSurveyStats,
  type CustomerStats, type MemberLevel, type MarketingStats,
  type RepurchaseStats, type SurveyStats
} from '@/api/crm'
import { useAsync } from '@/composables/useAsync'
import * as echarts from 'echarts'
import type { EChartsOption } from 'echarts'

const customerStats = ref<CustomerStats | null>(null)
const memberLevels = ref<MemberLevel[]>([])
const marketingStats = ref<MarketingStats | null>(null)
const repurchaseStats = ref<RepurchaseStats | null>(null)

const growthChartRef = ref<HTMLElement | null>(null)
const levelChartRef = ref<HTMLElement | null>(null)
const satisfactionChartRef = ref<HTMLElement | null>(null)
const repurchaseChartRef = ref<HTMLElement | null>(null)

let growthChart: echarts.ECharts | null = null
let levelChart: echarts.ECharts | null = null
let satisfactionChart: echarts.ECharts | null = null
let repurchaseChart: echarts.ECharts | null = null

const timeRange = ref('week')

const { loading: customerLoading, execute: fetchCustomerStats } = useAsync(getCustomerStats)
const { loading: levelLoading, execute: fetchLevels } = useAsync(getMemberLevels)
const { loading: marketingLoading, execute: fetchMarketingStats } = useAsync(getMarketingStats)
const { loading: repurchaseLoading, execute: fetchRepurchaseStats } = useAsync(getRepurchaseStats)

// 模拟客户增长数据
const customerGrowthData = ref([
  { date: '2024-01-01', newCustomers: 120, activeCustomers: 850 },
  { date: '2024-01-08', newCustomers: 135, activeCustomers: 890 },
  { date: '2024-01-15', newCustomers: 128, activeCustomers: 920 },
  { date: '2024-01-22', newCustomers: 145, activeCustomers: 960 },
  { date: '2024-01-29', newCustomers: 158, activeCustomers: 1020 },
  { date: '2024-02-05', newCustomers: 172, activeCustomers: 1080 },
  { date: '2024-02-12', newCustomers: 165, activeCustomers: 1150 }
])

// 模拟满意度数据
const satisfactionData = ref([
  { month: '1 月', satisfaction: 4.5 },
  { month: '2 月', satisfaction: 4.6 },
  { month: '3 月', satisfaction: 4.4 },
  { month: '4 月', satisfaction: 4.7 },
  { month: '5 月', satisfaction: 4.8 },
  { month: '6 月', satisfaction: 4.9 }
])

const initGrowthChart = () => {
  if (!growthChartRef.value) return
  
  if (!growthChart) {
    growthChart = echarts.init(growthChartRef.value)
  }

  const option: EChartsOption = {
    tooltip: {
      trigger: 'axis'
    },
    legend: {
      data: ['新增客户', '活跃客户'],
      top: 0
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
      data: customerGrowthData.value.map(item => item.date.substring(5))
    },
    yAxis: {
      type: 'value'
    },
    series: [
      {
        name: '新增客户',
        type: 'line',
        smooth: true,
        data: customerGrowthData.value.map(item => item.newCustomers),
        itemStyle: { color: '#409EFF' },
        areaStyle: { opacity: 0.3 }
      },
      {
        name: '活跃客户',
        type: 'line',
        smooth: true,
        data: customerGrowthData.value.map(item => item.activeCustomers),
        itemStyle: { color: '#67C23A' },
        areaStyle: { opacity: 0.3 }
      }
    ]
  }

  growthChart.setOption(option)
}

const initLevelChart = () => {
  if (!levelChartRef.value) return
  
  if (!levelChart) {
    levelChart = echarts.init(levelChartRef.value)
  }

  const option: EChartsOption = {
    title: {
      text: '会员等级分布',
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
        name: '会员等级',
        type: 'pie',
        radius: '60%',
        data: memberLevels.value.map((level, index) => ({
          value: Math.floor(Math.random() * 500) + 100,
          name: level.name,
          itemStyle: {
            color: ['#409EFF', '#67C23A', '#E6A23C', '#F56C6C'][index % 4]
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

  levelChart.setOption(option)
}

const initSatisfactionChart = () => {
  if (!satisfactionChartRef.value) return
  
  if (!satisfactionChart) {
    satisfactionChart = echarts.init(satisfactionChartRef.value)
  }

  const option: EChartsOption = {
    tooltip: {
      trigger: 'axis'
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: satisfactionData.value.map(item => item.month)
    },
    yAxis: {
      type: 'value',
      min: 4,
      max: 5
    },
    series: [
      {
        name: '满意度',
        type: 'line',
        smooth: true,
        data: satisfactionData.value.map(item => item.satisfaction),
        itemStyle: { color: '#F56C6C' },
        areaStyle: { opacity: 0.3 }
      }
    ]
  }

  satisfactionChart.setOption(option)
}

const initRepurchaseChart = () => {
  if (!repurchaseChartRef.value) return
  
  if (!repurchaseChart) {
    repurchaseChart = echarts.init(repurchaseChartRef.value)
  }

  const option: EChartsOption = {
    title: {
      text: '复购率趋势',
      left: 'center'
    },
    tooltip: {
      trigger: 'axis'
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: ['周一', '周二', '周三', '周四', '周五', '周六', '周日']
    },
    yAxis: {
      type: 'value',
      axisLabel: {
        formatter: '{value}%'
      }
    },
    series: [
      {
        name: '复购率',
        type: 'bar',
        data: [35, 38, 42, 40, 45, 52, 48],
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: '#83bff6' },
            { offset: 1, color: '#188df0' }
          ])
        }
      }
    ]
  }

  repurchaseChart.setOption(option)
}

const handleResize = () => {
  growthChart?.resize()
  levelChart?.resize()
  satisfactionChart?.resize()
  repurchaseChart?.resize()
}

const fetchAllData = async () => {
  const customerStatsResult = await fetchCustomerStats()
  if (customerStatsResult) {
    customerStats.value = customerStatsResult
  }

  const levelsResult = await fetchLevels()
  if (levelsResult) {
    memberLevels.value = levelsResult
    nextTick(() => {
      initLevelChart()
    })
  }

  const marketingStatsResult = await fetchMarketingStats()
  if (marketingStatsResult) {
    marketingStats.value = marketingStatsResult
  }

  const repurchaseStatsResult = await fetchRepurchaseStats()
  if (repurchaseStatsResult) {
    repurchaseStats.value = repurchaseStatsResult
  }

  nextTick(() => {
    initGrowthChart()
    initSatisfactionChart()
    initRepurchaseChart()
  })

  if (customerLoading.error.value) {
    ElMessage.error('获取 CRM 数据失败')
  }
}

const marketingCampaigns = ref([
  { id: 1, name: '新年大促', type: 'discount', participants: 1250, revenue: 45800, roi: 3.2 },
  { id: 2, name: '会员日', type: 'points', participants: 890, revenue: 32500, roi: 2.8 },
  { id: 3, name: '满减活动', type: 'coupon', participants: 2100, revenue: 68900, roi: 4.1 },
  { id: 4, name: '拼团活动', type: 'groupbuy', participants: 1580, revenue: 52300, roi: 3.5 }
])

const handleTimeRangeChange = () => {
  fetchAllData()
}

onMounted(() => {
  fetchAllData()
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  growthChart?.dispose()
  levelChart?.dispose()
  satisfactionChart?.dispose()
  repurchaseChart?.dispose()
  window.removeEventListener('resize', handleResize)
})
</script>

<template>
  <div class="crm-dashboard">
    <el-breadcrumb separator="/">
      <el-breadcrumb-item :to="{ path: '/merchant/home' }">商家首页</el-breadcrumb-item>
      <el-breadcrumb-item>CRM 数据看板</el-breadcrumb-item>
    </el-breadcrumb>

    <el-card shadow="hover" class="title-card">
      <template #header>
        <div class="card-header">
          <span class="page-title">CRM 数据看板</span>
          <el-select v-model="timeRange" size="default" @change="handleTimeRangeChange">
            <el-option label="最近 7 天" value="week" />
            <el-option label="最近 30 天" value="month" />
            <el-option label="最近 90 天" value="quarter" />
          </el-select>
        </div>
      </template>
    </el-card>

    <el-row :gutter="16" class="stats-cards" v-loading="customerLoading">
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-icon-wrapper customer-icon">
            <el-icon class="stat-icon"><User /></el-icon>
          </div>
          <div class="stat-content">
            <div class="stat-label">客户总数</div>
            <div class="stat-value">{{ customerStats?.totalCustomers || 0 }}</div>
            <div class="stat-subtitle">
              <el-tag size="small" type="success">
                <el-icon><ArrowUp /></el-icon>
                {{ customerStats?.newCustomersThisMonth || 0 }} 本月新增
              </el-tag>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-icon-wrapper member-icon">
            <el-icon class="stat-icon"><ShoppingBag /></el-icon>
          </div>
          <div class="stat-content">
            <div class="stat-label">会员总数</div>
            <div class="stat-value">{{ customerStats?.activeCustomers || 0 }}</div>
            <div class="stat-subtitle">活跃会员</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-icon-wrapper marketing-icon">
            <el-icon class="stat-icon"><TrendCharts /></el-icon>
          </div>
          <div class="stat-content">
            <div class="stat-label">本月营收</div>
            <div class="stat-value">¥{{ (marketingStats?.totalRevenue || 0).toLocaleString() }}</div>
            <div class="stat-subtitle">
              ROI: {{ (marketingStats?.roi || 0).toFixed(2) }}
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-icon-wrapper repurchase-icon">
            <el-icon class="stat-icon"><Goods /></el-icon>
          </div>
          <div class="stat-content">
            <div class="stat-label">复购率</div>
            <div class="stat-value">{{ ((repurchaseStats?.totalRepurchaseRate || 0) * 100).toFixed(1) }}%</div>
            <div class="stat-subtitle">平均复购周期：{{ repurchaseStats?.avgRepurchaseCycle || 0 }}天</div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="16" class="charts-row">
      <el-col :span="12">
        <el-card shadow="hover" class="chart-card">
          <template #header>
            <span class="card-title">客户增长趋势</span>
          </template>
          <div ref="growthChartRef" class="chart"></div>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card shadow="hover" class="chart-card">
          <template #header>
            <span class="card-title">会员等级分布</span>
          </template>
          <div ref="levelChartRef" class="chart"></div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="16" class="charts-row">
      <el-col :span="12">
        <el-card shadow="hover" class="chart-card">
          <template #header>
            <span class="card-title">客户满意度趋势</span>
          </template>
          <div ref="satisfactionChartRef" class="chart"></div>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card shadow="hover" class="chart-card">
          <template #header>
            <span class="card-title">周复购率</span>
          </template>
          <div ref="repurchaseChartRef" class="chart"></div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="16">
      <el-col :span="16">
        <el-card shadow="hover" class="table-card">
          <template #header>
            <span class="card-title">营销活动效果排行</span>
          </template>
          <el-table :data="marketingCampaigns" stripe>
            <el-table-column prop="name" label="活动名称" min-width="150" />
            <el-table-column prop="type" label="活动类型" width="100">
              <template #default="{ row }">
                <el-tag size="small">
                  {{ row.type === 'discount' ? '折扣' : row.type === 'points' ? '积分' : row.type === 'coupon' ? '优惠券' : '拼团' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="participants" label="参与人数" width="100" align="center" />
            <el-table-column prop="revenue" label="营收" width="100" align="center">
              <template #default="{ row }">
                ¥{{ (row.revenue / 10000).toFixed(1) }}万
              </template>
            </el-table-column>
            <el-table-column prop="roi" label="ROI" width="80" align="center">
              <template #default="{ row }">
                <el-tag :type="row.roi >= 3 ? 'success' : 'primary'" size="small">
                  {{ row.roi.toFixed(1) }}
                </el-tag>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card shadow="hover" class="info-card">
          <template #header>
            <span class="card-title">客户统计</span>
          </template>
          <el-descriptions :column="1" border>
            <el-descriptions-item label="今日新增">
              {{ customerStats?.newCustomersToday || 0 }}
            </el-descriptions-item>
            <el-descriptions-item label="本周新增">
              {{ customerStats?.newCustomersThisWeek || 0 }}
            </el-descriptions-item>
            <el-descriptions-item label="本月新增">
              {{ customerStats?.newCustomersThisMonth || 0 }}
            </el-descriptions-item>
            <el-descriptions-item label="活跃客户">
              {{ customerStats?.activeCustomers || 0 }}
            </el-descriptions-item>
            <el-descriptions-item label="沉睡客户">
              {{ customerStats?.inactiveCustomers || 0 }}
            </el-descriptions-item>
            <el-descriptions-item label="高价值客户">
              {{ customerStats?.highValueCustomers || 0 }}
            </el-descriptions-item>
            <el-descriptions-item label="流失风险">
              <el-tag type="danger" size="small">
                {{ customerStats?.churnRiskCustomers || 0 }}
              </el-tag>
            </el-descriptions-item>
          </el-descriptions>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<style scoped>
.crm-dashboard {
  padding: 20px;
}

.title-card {
  margin-bottom: 16px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.page-title {
  font-size: 18px;
  font-weight: bold;
}

.stats-cards {
  margin-bottom: 16px;
}

.stat-card {
  position: relative;
  padding: 20px;
}

.stat-icon-wrapper {
  position: absolute;
  top: 20px;
  right: 20px;
  width: 60px;
  height: 60px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0.2;
}

.stat-icon-wrapper.customer-icon {
  background-color: #409eff;
}

.stat-icon-wrapper.member-icon {
  background-color: #67c23a;
}

.stat-icon-wrapper.marketing-icon {
  background-color: #e6a23c;
}

.stat-icon-wrapper.repurchase-icon {
  background-color: #f56c6c;
}

.stat-icon {
  font-size: 32px;
}

.stat-content {
  padding-right: 60px;
}

.stat-label {
  font-size: 14px;
  color: #909399;
  margin-bottom: 8px;
}

.stat-value {
  font-size: 28px;
  font-weight: bold;
  color: #303133;
  margin-bottom: 8px;
}

.stat-subtitle {
  font-size: 12px;
  color: #909399;
}

.charts-row {
  margin-bottom: 16px;
}

.chart-card,
.table-card,
.info-card {
  margin-bottom: 16px;
}

.card-title {
  font-size: 16px;
  font-weight: bold;
}

.chart {
  height: 300px;
  width: 100%;
}
</style>

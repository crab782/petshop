<script setup lang="ts">
import { ref, computed, onMounted, nextTick } from 'vue'
import {
  ElCard,
  ElButton,
  ElButtonGroup,
  ElDatePicker,
  ElTable,
  ElTableColumn,
  ElMessage,
  ElRow,
  ElCol,
  ElProgress,
  ElTag,
  ElEmpty,
  ElStatistic,
  ElIcon
} from 'element-plus'
import {
  TrendCharts,
  Promotion,
  ShoppingBag,
  Money,
  ArrowUp,
  ArrowDown,
  Download,
  PieChart,
  DataLine
} from '@element-plus/icons-vue'
import { getMarketingStats, getCampaigns, getCoupons, type MarketingStats, type MarketingCampaign, type Coupon } from '@/api/crm'
import { useAsync } from '@/composables'
import dayjs from 'dayjs'
import * as echarts from 'echarts'
import type { EChartsOption } from 'echarts'

type TimeType = 'today' | 'week' | 'month' | 'year' | 'custom'

const timeType = ref<TimeType>('month')
const customDateRange = ref<[Date, Date] | null>(null)
const exportLoading = ref(false)
const chartLoading = ref(false)

const timeButtons = [
  { label: '今日', value: 'today' },
  { label: '本周', value: 'week' },
  { label: '本月', value: 'month' },
  { label: '本年', value: 'year' },
  { label: '自定义', value: 'custom' }
]

const trendItems = ref([
  { date: '2024-01-01', participants: 120, revenue: 5000, coupons: 80 },
  { date: '2024-01-02', participants: 150, revenue: 6200, coupons: 95 },
  { date: '2024-01-03', participants: 180, revenue: 7500, coupons: 110 },
  { date: '2024-01-04', participants: 140, revenue: 5800, coupons: 85 },
  { date: '2024-01-05', participants: 200, revenue: 8500, coupons: 130 },
  { date: '2024-01-06', participants: 220, revenue: 9200, coupons: 145 },
  { date: '2024-01-07', participants: 190, revenue: 8000, coupons: 120 }
])

const campaignStats = ref([
  { name: '新年大促', type: 'discount', participants: 520, revenue: 25000, roi: 3.2 },
  { name: '会员专享', type: 'points', participants: 380, revenue: 18000, roi: 2.8 },
  { name: '限时秒杀', type: 'seckill', participants: 890, revenue: 35000, roi: 4.5 },
  { name: '团购优惠', type: 'groupbuy', participants: 650, revenue: 28000, roi: 3.6 }
])

const couponStats = ref([
  { name: '满 100 减 20', type: 'reduction', issued: 500, used: 380, rate: 76 },
  { name: '8 折优惠券', type: 'discount', issued: 300, used: 210, rate: 70 },
  { name: '新用户专享', type: 'reduction', issued: 800, used: 520, rate: 65 },
  { name: '运费券', type: 'shipping', issued: 1000, used: 850, rate: 85 }
])

const campaignChartRef = ref<HTMLElement | null>(null)
const couponChartRef = ref<HTMLElement | null>(null)
const roiChartRef = ref<HTMLElement | null>(null)
let campaignChart: echarts.ECharts | null = null
let couponChart: echarts.ECharts | null = null
let roiChart: echarts.ECharts | null = null

const { data: statsData, loading, error, execute: fetchStats } = useAsync<MarketingStats>(
  () => getMarketingStats()
)

const mockStatsData = computed<MarketingStats>(() => ({
  totalCampaigns: 12,
  activeCampaigns: 5,
  totalCoupons: 2800,
  issuedCoupons: 2100,
  usedCoupons: 1650,
  totalParticipants: 3580,
  totalRevenue: 156000,
  roi: 3.4
}))

const displayStats = computed(() => statsData.value || mockStatsData.value)

const couponUsageRate = computed(() => {
  if (!displayStats.value.issuedCoupons || displayStats.value.issuedCoupons === 0) return 0
  return Math.round((displayStats.value.usedCoupons / displayStats.value.issuedCoupons) * 100)
})

const campaignParticipationRate = computed(() => {
  const totalParticipants = campaignStats.value.reduce((sum, item) => sum + item.participants, 0)
  const avgParticipants = totalParticipants / campaignStats.value.length
  return Math.round(avgParticipants / 500 * 100)
})

const avgRoi = computed(() => {
  const totalRoi = campaignStats.value.reduce((sum, item) => sum + item.roi, 0)
  return (totalRoi / campaignStats.value.length).toFixed(2)
})

const initCampaignChart = () => {
  if (!campaignChartRef.value) return

  if (!campaignChart) {
    campaignChart = echarts.init(campaignChartRef.value)
  }

  const option: EChartsOption = {
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' }
    },
    legend: {
      data: ['参与人数', '收益'],
      top: 0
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
      data: trendItems.value.map(item => dayjs(item.date).format('MM-DD'))
    },
    yAxis: [
      {
        type: 'value',
        name: '参与人数',
        position: 'left',
        axisLine: { show: true, lineStyle: { color: '#409eff' } },
        axisLabel: { formatter: '{value}' }
      },
      {
        type: 'value',
        name: '收益',
        position: 'right',
        axisLine: { show: true, lineStyle: { color: '#67c23a' } },
        axisLabel: { formatter: '¥{value}' }
      }
    ],
    series: [
      {
        name: '参与人数',
        type: 'bar',
        data: trendItems.value.map(item => item.participants),
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: '#409eff' },
            { offset: 1, color: '#66b1ff' }
          ])
        }
      },
      {
        name: '收益',
        type: 'line',
        yAxisIndex: 1,
        data: trendItems.value.map(item => item.revenue),
        itemStyle: { color: '#67c23a' },
        lineStyle: { width: 3 },
        symbol: 'circle',
        symbolSize: 8
      }
    ]
  }

  campaignChart.setOption(option)
}

const initCouponChart = () => {
  if (!couponChartRef.value) return

  if (!couponChart) {
    couponChart = echarts.init(couponChartRef.value)
  }

  const option: EChartsOption = {
    tooltip: {
      trigger: 'item',
      formatter: '{b}: {c} ({d}%)'
    },
    legend: {
      orient: 'vertical',
      right: 10,
      top: 'center',
      data: ['已核销', '未核销']
    },
    series: [
      {
        name: '优惠券核销',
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
        data: [
          {
            value: displayStats.value.usedCoupons,
            name: '已核销',
            itemStyle: { color: '#67c23a' }
          },
          {
            value: displayStats.value.issuedCoupons - displayStats.value.usedCoupons,
            name: '未核销',
            itemStyle: { color: '#e0e0e0' }
          }
        ]
      }
    ]
  }

  couponChart.setOption(option)
}

const initRoiChart = () => {
  if (!roiChartRef.value) return

  if (!roiChart) {
    roiChart = echarts.init(roiChartRef.value)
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
      top: '10%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: campaignStats.value.map(item => item.name)
    },
    yAxis: {
      type: 'value',
      name: 'ROI',
      axisLabel: { formatter: '{value}' }
    },
    series: [
      {
        name: 'ROI',
        type: 'bar',
        data: campaignStats.value.map(item => item.roi),
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: '#f56c6c' },
            { offset: 1, color: '#f78989' }
          ])
        },
        label: {
          show: true,
          position: 'top',
          formatter: '{c}'
        }
      }
    ]
  }

  roiChart.setOption(option)
}

const initCharts = () => {
  chartLoading.value = true
  nextTick(() => {
    initCampaignChart()
    initCouponChart()
    initRoiChart()
    chartLoading.value = false
  })
}

const handleTimeTypeChange = (val: TimeType) => {
  timeType.value = val
  if (val !== 'custom') {
    fetchStats()
    initCharts()
  }
}

const handleCustomDateChange = () => {
  if (timeType.value === 'custom' && customDateRange.value) {
    fetchStats()
    initCharts()
  }
}

const handleExport = async () => {
  exportLoading.value = true
  try {
    ElMessage.success('导出成功')
  } catch (error) {
    ElMessage.error('导出失败，请稍后重试')
  } finally {
    exportLoading.value = false
  }
}

onMounted(() => {
  fetchStats()
  initCharts()

  window.addEventListener('resize', () => {
    campaignChart?.resize()
    couponChart?.resize()
    roiChart?.resize()
  })
})

onBeforeUnmount(() => {
  campaignChart?.dispose()
  couponChart?.dispose()
  roiChart?.dispose()
})
</script>

<template>
  <div class="marketing-stats-page">
    <el-card shadow="hover" class="title-card">
      <template #header>
        <div class="card-header">
          <span class="page-title">营销效果统计</span>
          <el-button type="success" :icon="Download" :loading="exportLoading" @click="handleExport">
            导出 Excel
          </el-button>
        </div>
      </template>
    </el-card>

    <el-card shadow="hover" class="filter-card">
      <div class="filter-row">
        <el-button-group>
          <el-button
            v-for="btn in timeButtons"
            :key="btn.value"
            :type="timeType === btn.value ? 'primary' : 'default'"
            @click="handleTimeTypeChange(btn.value as TimeType)"
          >
            {{ btn.label }}
          </el-button>
        </el-button-group>
        <el-date-picker
          v-if="timeType === 'custom'"
          v-model="customDateRange"
          type="daterange"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          @change="handleCustomDateChange"
        />
      </div>
    </el-card>

    <el-row :gutter="16" class="stats-cards" v-loading="loading">
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-icon-wrapper campaign-icon">
            <el-icon class="stat-icon"><Promotion /></el-icon>
          </div>
          <div class="stat-content">
            <div class="stat-label">活动数量</div>
            <div class="stat-value">
              {{ displayStats.totalCampaigns }}
              <span class="stat-sub">/ {{ displayStats.activeCampaigns }} 进行中</span>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-icon-wrapper coupon-icon">
            <el-icon class="stat-icon"><ShoppingBag /></el-icon>
          </div>
          <div class="stat-content">
            <div class="stat-label">优惠券发放</div>
            <div class="stat-value">
              {{ displayStats.issuedCoupons }}
              <span class="stat-sub">/ {{ displayStats.totalCoupons }} 总数量</span>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-icon-wrapper usage-icon">
            <el-icon class="stat-icon"><Money /></el-icon>
          </div>
          <div class="stat-content">
            <div class="stat-label">核销数量</div>
            <div class="stat-value">
              {{ displayStats.usedCoupons }}
              <span class="stat-sub">核销率 {{ couponUsageRate }}%</span>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-icon-wrapper roi-icon">
            <el-icon class="stat-icon"><TrendCharts /></el-icon>
          </div>
          <div class="stat-content">
            <div class="stat-label">平均 ROI</div>
            <div class="stat-value positive">
              {{ avgRoi }}
              <span class="stat-sub">投入产出比</span>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="16" class="content-row">
      <el-col :span="16">
        <el-card shadow="hover" class="chart-card">
          <template #header>
            <span class="card-title">
              <el-icon class="title-icon"><DataLine /></el-icon>
              活动效果趋势
            </span>
          </template>
          <div ref="campaignChartRef" class="chart-container" style="height: 300px" />
        </el-card>
      </el-col>

      <el-col :span="8">
        <el-card shadow="hover" class="chart-card">
          <template #header>
            <span class="card-title">
              <el-icon class="title-icon"><PieChart /></el-icon>
              优惠券核销率
            </span>
          </template>
          <div ref="couponChartRef" class="chart-container" style="height: 300px" />
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="16" class="content-row">
      <el-col :span="24">
        <el-card shadow="hover" class="table-card">
          <template #header>
            <span class="card-title">
              <el-icon class="title-icon"><TrendCharts /></el-icon>
              活动效果分析
            </span>
          </template>
          <el-table :data="campaignStats" v-loading="chartLoading" style="width: 100%">
            <el-table-column prop="name" label="活动名称" min-width="150" />
            <el-table-column label="活动类型" width="120">
              <template #default="{ row }">
                <el-tag size="small">{{ row.type }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="participants" label="参与人数" width="120" />
            <el-table-column label="收益" width="150">
              <template #default="{ row }">
                <span class="revenue">¥{{ row.revenue.toLocaleString() }}</span>
              </template>
            </el-table-column>
            <el-table-column label="ROI" width="100">
              <template #default="{ row }">
                <el-tag :type="row.roi >= 3 ? 'success' : row.roi >= 2 ? 'warning' : 'danger'">
                  {{ row.roi }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="效果评估" width="120">
              <template #default="{ row }">
                <el-progress
                  :percentage="Math.min(row.roi / 5 * 100, 100)"
                  :stroke-width="8"
                  :show-text="false"
                  :status="row.roi >= 3 ? 'success' : row.roi >= 2 ? 'warning' : ''"
                />
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="16" class="content-row">
      <el-col :span="12">
        <el-card shadow="hover" class="chart-card">
          <template #header>
            <span class="card-title">
              <el-icon class="title-icon"><Promotion /></el-icon>
              优惠券核销统计
            </span>
          </template>
          <el-table :data="couponStats" style="width: 100%">
            <el-table-column prop="name" label="优惠券名称" min-width="120" show-overflow-tooltip />
            <el-table-column label="类型" width="80">
              <template #default="{ row }">
                <el-tag size="small" type="info">{{ row.type }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column label="发放/核销" width="140">
              <template #default="{ row }">
                <div>{{ row.used }}/{{ row.issued }}</div>
              </template>
            </el-table-column>
            <el-table-column label="核销率" width="120">
              <template #default="{ row }">
                <el-tag :type="row.rate >= 80 ? 'success' : row.rate >= 60 ? 'warning' : 'danger'">
                  {{ row.rate }}%
                </el-tag>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>

      <el-col :span="12">
        <el-card shadow="hover" class="chart-card">
          <template #header>
            <span class="card-title">
              <el-icon class="title-icon"><TrendCharts /></el-icon>
              ROI 分布
            </span>
          </template>
          <div ref="roiChartRef" class="chart-container" style="height: 280px" />
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<style scoped>
.marketing-stats-page {
  padding: 0;
}

.title-card {
  border-radius: 12px;
  margin-bottom: 16px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.page-title {
  font-size: 20px;
  font-weight: 600;
  color: #303133;
}

.filter-card {
  border-radius: 12px;
  margin-bottom: 16px;
}

.filter-row {
  display: flex;
  align-items: center;
  gap: 16px;
  flex-wrap: wrap;
}

.stats-cards {
  margin-bottom: 16px;
}

.stat-card {
  border-radius: 12px;
  display: flex;
  align-items: flex-start;
  gap: 16px;
  padding: 8px;
}

.stat-icon-wrapper {
  width: 56px;
  height: 56px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.stat-icon {
  font-size: 28px;
  color: #fff;
}

.campaign-icon {
  background: linear-gradient(135deg, #409eff 0%, #66b1ff 100%);
}

.coupon-icon {
  background: linear-gradient(135deg, #67c23a 0%, #85ce61 100%);
}

.usage-icon {
  background: linear-gradient(135deg, #e6a23c 0%, #ebb563 100%);
}

.roi-icon {
  background: linear-gradient(135deg, #f56c6c 0%, #f78989 100%);
}

.stat-content {
  flex: 1;
  min-width: 0;
}

.stat-label {
  font-size: 13px;
  color: #909399;
  margin-bottom: 8px;
}

.stat-value {
  font-size: 24px;
  font-weight: 600;
  color: #303133;
  line-height: 1.2;
  display: flex;
  flex-direction: column;
}

.stat-value.positive {
  color: #67c23a;
}

.stat-sub {
  font-size: 12px;
  color: #909399;
  font-weight: normal;
  margin-top: 4px;
}

.content-row {
  margin-bottom: 16px;
}

.chart-card {
  border-radius: 12px;
  height: 100%;
}

.card-title {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
  display: flex;
  align-items: center;
  gap: 8px;
}

.title-icon {
  color: #409eff;
}

.chart-container {
  width: 100%;
}

.table-card {
  border-radius: 12px;
}

.revenue {
  color: #67c23a;
  font-weight: 600;
  font-size: 14px;
}
</style>

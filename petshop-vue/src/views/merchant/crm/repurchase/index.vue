<script setup lang="ts">
import { ref, computed, onMounted, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import {
  ElCard, ElTable, ElTableColumn, ElButton, ElTag, ElRow, ElCol,
  ElMessage, ElEmpty, Breadcrumb, BreadcrumbItem, BreadcrumbSeparator
} from 'element-plus'
import {
  TrendCharts, ShoppingBag, User, ArrowUp, ArrowDown, Money
} from '@element-plus/icons-vue'
import {
  getRepurchaseStats, getRepurchaseTrends, getRepurchaseCustomers,
  type RepurchaseStats, type RepurchaseTrend, type RepurchaseCustomer
} from '@/api/crm'
import { useAsync } from '@/composables/useAsync'
import * as echarts from 'echarts'
import type { EChartsOption } from 'echarts'

const router = useRouter()

const statsData = ref<RepurchaseStats | null>(null)
const trendData = ref<RepurchaseTrend[]>([])
const highValueCustomers = ref<RepurchaseCustomer[]>([])
const churnRiskCustomers = ref<RepurchaseCustomer[]>([])

const { loading: statsLoading, execute: fetchStats } = useAsync(getRepurchaseStats)
const { loading: trendLoading, execute: fetchTrends } = useAsync(() => getRepurchaseTrends({}))
const { loading: customersLoading, execute: fetchCustomers } = useAsync(() => getRepurchaseCustomers({ limit: 10 }))

const chartRef = ref<HTMLElement | null>(null)
let trendChart: echarts.ECharts | null = null

const initChart = () => {
  if (!chartRef.value) return
  
  if (!trendChart) {
    trendChart = echarts.init(chartRef.value)
  }

  const option: EChartsOption = {
    title: {
      text: '复购趋势分析',
      left: 'center'
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'cross'
      }
    },
    legend: {
      data: ['复购数量', '复购率'],
      top: 30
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
      data: trendData.value.map(item => item.date)
    },
    yAxis: [
      {
        type: 'value',
        name: '复购数量',
        position: 'left'
      },
      {
        type: 'value',
        name: '复购率 (%)',
        position: 'right',
        axisLabel: {
          formatter: '{value}%'
        }
      }
    ],
    series: [
      {
        name: '复购数量',
        type: 'line',
        smooth: true,
        areaStyle: {
          opacity: 0.3
        },
        data: trendData.value.map(item => item.repurchaseCount),
        itemStyle: {
          color: '#409EFF'
        }
      },
      {
        name: '复购率',
        type: 'line',
        smooth: true,
        yAxisIndex: 1,
        data: trendData.value.map(item => item.repurchaseRate),
        itemStyle: {
          color: '#67C23A'
        }
      }
    ]
  }

  trendChart.setOption(option)
}

const handleResize = () => {
  trendChart?.resize()
}

const fetchAllData = async () => {
  const stats = await fetchStats()
  if (stats) {
    statsData.value = stats
  }

  const trends = await fetchTrends()
  if (trends) {
    trendData.value = trends
    nextTick(() => {
      initChart()
    })
  }

  const customers = await fetchCustomers()
  if (customers) {
    highValueCustomers.value = customers.slice(0, 5)
  }

  if (statsLoading.error.value) {
    ElMessage.error('获取复购数据失败')
  }
}

const repurchaseRateDisplay = computed(() => {
  if (!statsData.value) return 0
  return (statsData.value.totalRepurchaseRate * 100).toFixed(1)
})

const avgCycleDisplay = computed(() => {
  if (!statsData.value) return 0
  return statsData.value.avgRepurchaseCycle.toFixed(1)
})

const handleViewMore = (path: string) => {
  router.push(path)
}

onMounted(() => {
  fetchAllData()
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  trendChart?.dispose()
  window.removeEventListener('resize', handleResize)
})
</script>

<template>
  <div class="repurchase-page">
    <el-breadcrumb separator="/">
      <el-breadcrumb-item :to="{ path: '/merchant/home' }">商家首页</el-breadcrumb-item>
      <el-breadcrumb-item>CRM 管理</el-breadcrumb-item>
      <el-breadcrumb-item>复购管理</el-breadcrumb-item>
    </el-breadcrumb>

    <el-card shadow="hover" class="title-card">
      <template #header>
        <div class="card-header">
          <span class="page-title">复购管理</span>
        </div>
      </template>
    </el-card>

    <el-row :gutter="16" class="stats-cards" v-loading="statsLoading">
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-icon-wrapper repurchase-icon">
            <el-icon class="stat-icon"><TrendCharts /></el-icon>
          </div>
          <div class="stat-content">
            <div class="stat-label">总复购率</div>
            <div class="stat-value">{{ repurchaseRateDisplay }}%</div>
            <div class="stat-subtitle">客户复购比例</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-icon-wrapper cycle-icon">
            <el-icon class="stat-icon"><ShoppingBag /></el-icon>
          </div>
          <div class="stat-content">
            <div class="stat-label">平均复购周期</div>
            <div class="stat-value">{{ avgCycleDisplay }}</div>
            <div class="stat-subtitle">天</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-icon-wrapper revenue-icon">
            <el-icon class="stat-icon"><Money /></el-icon>
          </div>
          <div class="stat-content">
            <div class="stat-label">本月复购收入</div>
            <div class="stat-value">¥0.00</div>
            <div class="stat-subtitle">复购贡献</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-icon-wrapper customer-icon">
            <el-icon class="stat-icon"><User /></el-icon>
          </div>
          <div class="stat-content">
            <div class="stat-label">高复购客户</div>
            <div class="stat-value">{{ highValueCustomers.length }}</div>
            <div class="stat-subtitle">优质客户数</div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="16" class="charts-row">
      <el-col :span="16">
        <el-card shadow="hover" class="chart-card" v-loading="trendLoading">
          <template #header>
            <div class="card-header">
              <span class="card-title">复购趋势分析</span>
              <el-button type="primary" size="small" @click="handleViewMore('/merchant/crm/repurchase')">
                查看详情
              </el-button>
            </div>
          </template>
          <div ref="chartRef" class="trend-chart"></div>
        </el-card>
      </el-col>

      <el-col :span="8">
        <el-card shadow="hover" class="list-card" v-loading="customersLoading">
          <template #header>
            <div class="card-header">
              <span class="card-title">高复购客户 TOP5</span>
              <el-button type="primary" size="small" @click="handleViewMore('/merchant/crm/repurchase')">
                查看更多
              </el-button>
            </div>
          </template>
          <el-table :data="highValueCustomers" size="small" :show-header="true">
            <el-table-column prop="customerName" label="客户" min-width="100" />
            <el-table-column prop="orderCount" label="订单数" width="70" align="center" />
            <el-table-column prop="repurchaseRate" label="复购率" width="80" align="center">
              <template #default="{ row }">
                <el-tag size="small" type="success">
                  {{ (row.repurchaseRate * 100).toFixed(0) }}%
                </el-tag>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>
    </el-row>

    <el-card shadow="hover" class="warning-card">
      <template #header>
        <div class="card-header">
          <span class="card-title">流失客户预警</span>
          <el-button type="warning" size="small" @click="handleViewMore('/merchant/crm/repurchase/reminders')">
            发送提醒
          </el-button>
        </div>
      </template>
      <el-empty v-if="!churnRiskCustomers.length" description="暂无流失风险客户" />
      <el-table v-else :data="churnRiskCustomers" stripe>
        <el-table-column prop="customerName" label="客户" width="120" />
        <el-table-column prop="phone" label="联系方式" width="150" />
        <el-table-column prop="lastOrderTime" label="最后消费时间" width="160" />
        <el-table-column prop="orderCount" label="历史订单" width="80" align="center" />
        <el-table-column prop="totalConsumption" label="累计消费" width="100" align="center">
          <template #default="{ row }">
            ¥{{ row.totalConsumption.toFixed(2) }}
          </template>
        </el-table-column>
        <el-table-column label="风险等级" width="100" align="center">
          <template #default="{ row }">
            <el-tag size="small" type="danger">高风险</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" size="small">发送优惠券</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<style scoped>
.repurchase-page {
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

.stat-icon-wrapper.repurchase-icon {
  background-color: #409eff;
}

.stat-icon-wrapper.cycle-icon {
  background-color: #67c23a;
}

.stat-icon-wrapper.revenue-icon {
  background-color: #e6a23c;
}

.stat-icon-wrapper.customer-icon {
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
  margin-bottom: 4px;
}

.stat-subtitle {
  font-size: 12px;
  color: #909399;
}

.charts-row {
  margin-bottom: 16px;
}

.chart-card,
.list-card {
  margin-bottom: 16px;
}

.card-title {
  font-size: 16px;
  font-weight: bold;
}

.trend-chart {
  height: 350px;
  width: 100%;
}

.warning-card {
  min-height: 400px;
}
</style>

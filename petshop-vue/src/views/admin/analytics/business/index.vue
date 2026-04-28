<template>
  <div class="business-stats-container">
    <div class="page-header">
      <h2>业务统计分析</h2>
      <div class="header-actions">
        <el-date-picker
          v-model="dateRange"
          type="daterange"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          @change="fetchData"
        />
        <el-select v-model="metricType" placeholder="指标类型" clearable @change="fetchData">
          <el-option label="全部" value="" />
          <el-option label="订单" value="order" />
          <el-option label="收入" value="revenue" />
          <el-option label="服务" value="service" />
        </el-select>
        <el-button type="primary" @click="exportReport">导出报表</el-button>
      </div>
    </div>

    <div v-loading="loading" class="page-content">
      <div class="summary-cards">
        <StatCard title="总订单数" :value="stats?.summary?.totalOrders || 0" unit="单" />
        <StatCard title="总收入" :value="stats?.summary?.totalRevenue || 0" unit="元" :formatter="formatMoney" />
        <StatCard title="完成订单" :value="stats?.summary?.completedOrders || 0" unit="单" />
        <StatCard title="取消订单" :value="stats?.summary?.cancelledOrders || 0" unit="单" />
        <StatCard title="新增用户" :value="stats?.summary?.newUsers || 0" unit="人" />
        <StatCard title="活跃用户" :value="stats?.summary?.activeUsers || 0" unit="人" />
        <StatCard title="转化率" :value="(stats?.summary?.conversionRate || 0) * 100" unit="%" :formatter="formatPercent" />
        <StatCard title="客单价" :value="stats?.summary?.avgOrderValue || 0" unit="元" :formatter="formatMoney" />
      </div>

      <el-row :gutter="20">
        <el-col :span="16">
          <el-card>
            <template #header>
              <span>每日趋势</span>
            </template>
            <BaseChart chart-type="line" :data="dailyTrendData" height="350px" />
          </el-card>
        </el-col>
        <el-col :span="8">
          <el-card>
            <template #header>
              <span>分类占比</span>
            </template>
            <BaseChart chart-type="pie" :data="categoryData" height="350px" />
          </el-card>
        </el-col>
      </el-row>

      <el-card class="table-card">
        <template #header>
          <span>店铺排行</span>
        </template>
        <el-table :data="stats?.shopStats || []" stripe>
          <el-table-column prop="shopId" label="店铺ID" width="100" />
          <el-table-column prop="shopName" label="店铺名称" />
          <el-table-column prop="orderCount" label="订单数" width="120" />
          <el-table-column prop="revenue" label="收入" width="150">
            <template #default="{ row }">
              {{ formatMoney(row.revenue) }} 元
            </template>
          </el-table-column>
          <el-table-column prop="avgRating" label="评分" width="100">
            <template #default="{ row }">
              <el-rate :model-value="row.avgRating" disabled show-score text-color="#ff9900" />
            </template>
          </el-table-column>
        </el-table>
      </el-card>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import BaseChart from '@/components/charts/BaseChart.vue'
import StatCard from '@/components/charts/StatCard.vue'
import { getBusinessStats, exportReportToExcel, downloadFile, type BusinessStats } from '@/api/analytics'

const loading = ref(false)
const dateRange = ref<[Date, Date]>([
  new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
  new Date()
])
const metricType = ref('')
const stats = ref<BusinessStats>()

const dailyTrendData = computed(() => {
  if (!stats.value?.dailyStats) return { xAxis: [], series: [] }
  return {
    xAxis: stats.value.dailyStats.map(s => s.date),
    series: stats.value.dailyStats.map(s => s.revenue)
  }
})

const categoryData = computed(() => {
  if (!stats.value?.categoryStats) return []
  return stats.value.categoryStats.map(c => ({
    name: c.categoryName,
    value: c.revenue
  }))
})

function formatMoney(value: number | string): string {
  const num = typeof value === 'string' ? parseFloat(value) : value
  if (num >= 10000) {
    return (num / 10000).toFixed(1) + '万'
  }
  return num.toLocaleString()
}

function formatPercent(value: number | string): string {
  const num = typeof value === 'string' ? parseFloat(value) : value
  return num.toFixed(2)
}

async function fetchData() {
  loading.value = true
  try {
    const [start, end] = dateRange.value
    const response = await getBusinessStats(
      start.toISOString().split('T')[0],
      end.toISOString().split('T')[0],
      metricType.value
    )
    stats.value = response.data
  } catch (error) {
    console.error('Failed to fetch business stats:', error)
  } finally {
    loading.value = false
  }
}

async function exportReport() {
  try {
    const [start, end] = dateRange.value
    const blob = await exportReportToExcel(1, {
      startDate: start.toISOString().split('T')[0],
      endDate: end.toISOString().split('T')[0]
    })
    downloadFile(blob.data, 'business_stats_report.xlsx')
  } catch (error) {
    console.error('Failed to export report:', error)
  }
}

onMounted(() => {
  fetchData()
})
</script>

<style scoped>
.business-stats-container {
  padding: 20px;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.page-header h2 {
  margin: 0;
  font-size: 20px;
  color: #303133;
}

.header-actions {
  display: flex;
  gap: 12px;
}

.summary-cards {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
  margin-bottom: 20px;
}

.table-card {
  margin-top: 20px;
}

@media (max-width: 1200px) {
  .summary-cards {
    grid-template-columns: repeat(2, 1fr);
  }
}
</style>

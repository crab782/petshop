<template>
  <div class="service-analysis-container">
    <div class="page-header">
      <h2>服务数据分析</h2>
      <div class="header-actions">
        <el-date-picker
          v-model="dateRange"
          type="daterange"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          @change="fetchData"
        />
        <el-button type="primary" @click="exportReport">导出报表</el-button>
      </div>
    </div>

    <div v-loading="loading" class="page-content">
      <div class="summary-cards">
        <StatCard title="总预约数" :value="stats?.summary?.totalBookings || 0" unit="次" />
        <StatCard title="完成预约" :value="stats?.summary?.completedBookings || 0" unit="次" />
        <StatCard title="取消预约" :value="stats?.summary?.cancelledBookings || 0" unit="次" />
        <StatCard title="爽约数" :value="stats?.summary?.noShowBookings || 0" unit="次" />
        <StatCard title="总收入" :value="stats?.summary?.totalRevenue || 0" unit="元" :formatter="formatMoney" />
        <StatCard title="平均评分" :value="stats?.summary?.avgRating || 0" unit="分" :formatter="formatRating" />
        <StatCard title="客户满意度" :value="stats?.summary?.customerSatisfaction || 0" unit="分" :formatter="formatRating" />
        <StatCard title="准时率" :value="stats?.summary?.onTimeRate || 0" unit="%" :formatter="formatPercent" />
      </div>

      <el-row :gutter="20">
        <el-col :span="12">
          <el-card>
            <template #header>
              <span>服务满意度雷达图</span>
            </template>
            <BaseChart chart-type="radar" :data="satisfactionData" height="350px" />
          </el-card>
        </el-col>
        <el-col :span="12">
          <el-card>
            <template #header>
              <span>预约时段分布</span>
            </template>
            <BaseChart chart-type="bar" :data="timeSlotData" height="350px" />
          </el-card>
        </el-col>
      </el-row>

      <el-card class="table-card">
        <template #header>
          <span>热门服务排行</span>
        </template>
        <el-table :data="stats?.topServices || []" stripe>
          <el-table-column prop="serviceId" label="服务ID" width="100" />
          <el-table-column prop="serviceName" label="服务名称" />
          <el-table-column prop="bookingCount" label="预约数" width="100" />
          <el-table-column prop="revenue" label="收入" width="150">
            <template #default="{ row }">
              {{ formatMoney(row.revenue) }} 元
            </template>
          </el-table-column>
          <el-table-column prop="avgRating" label="评分" width="150">
            <template #default="{ row }">
              <el-rate :model-value="row.avgRating" disabled show-score text-color="#ff9900" />
            </template>
          </el-table-column>
          <el-table-column prop="satisfaction" label="满意度" width="100">
            <template #default="{ row }">
              {{ formatRating(row.satisfaction) }} 分
            </template>
          </el-table-column>
        </el-table>
      </el-card>

      <el-card class="table-card">
        <template #header>
          <span>技师业绩统计</span>
        </template>
        <el-table :data="stats?.technicianStats || []" stripe>
          <el-table-column prop="technicianId" label="技师ID" width="100" />
          <el-table-column prop="technicianName" label="技师姓名" />
          <el-table-column prop="serviceCount" label="服务次数" width="100" />
          <el-table-column prop="revenue" label="收入" width="150">
            <template #default="{ row }">
              {{ formatMoney(row.revenue) }} 元
            </template>
          </el-table-column>
          <el-table-column prop="avgRating" label="评分" width="150">
            <template #default="{ row }">
              <el-rate :model-value="row.avgRating" disabled show-score text-color="#ff9900" />
            </template>
          </el-table-column>
          <el-table-column prop="commission" label="提成" width="120">
            <template #default="{ row }">
              {{ formatMoney(row.commission) }} 元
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
import { getServiceAnalysis, exportReportToExcel, downloadFile, type ServiceAnalysis } from '@/api/analytics'

const loading = ref(false)
const dateRange = ref<[Date, Date]>([
  new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
  new Date()
])
const stats = ref<ServiceAnalysis>()

const satisfactionData = computed(() => {
  return {
    indicators: [
      { name: '服务态度', max: 5 },
      { name: '专业水平', max: 5 },
      { name: '响应速度', max: 5 },
      { name: '价格合理', max: 5 },
      { name: '环境整洁', max: 5 }
    ],
    values: [4.5, 4.3, 4.2, 4.4, 4.6]
  }
})

const timeSlotData = computed(() => {
  if (!stats.value?.timeSlotStats) {
    return {
      categories: ['9:00', '10:00', '11:00', '12:00', '14:00', '15:00', '16:00', '17:00', '18:00'],
      values: [15, 25, 30, 20, 35, 40, 30, 25, 20]
    }
  }
  return {
    categories: stats.value.timeSlotStats.map(t => t.timeSlot),
    values: stats.value.timeSlotStats.map(t => t.bookingCount)
  }
})

function formatMoney(value: number | string): string {
  const num = typeof value === 'string' ? parseFloat(value) : value
  if (num >= 10000) {
    return (num / 10000).toFixed(1) + '万'
  }
  return num.toLocaleString()
}

function formatRating(value: number | string): string {
  const num = typeof value === 'string' ? parseFloat(value) : value
  return num.toFixed(1)
}

function formatPercent(value: number | string): string {
  const num = typeof value === 'string' ? parseFloat(value) : value
  return num.toFixed(1)
}

async function fetchData() {
  loading.value = true
  try {
    const [start, end] = dateRange.value
    const response = await getServiceAnalysis(
      start.toISOString().split('T')[0],
      end.toISOString().split('T')[0]
    )
    stats.value = response.data
  } catch (error) {
    console.error('Failed to fetch service analysis:', error)
  } finally {
    loading.value = false
  }
}

async function exportReport() {
  try {
    const [start, end] = dateRange.value
    const blob = await exportReportToExcel(3, {
      startDate: start.toISOString().split('T')[0],
      endDate: end.toISOString().split('T')[0]
    })
    downloadFile(blob.data, 'service_analysis_report.xlsx')
  } catch (error) {
    console.error('Failed to export report:', error)
  }
}

onMounted(() => {
  fetchData()
})
</script>

<style scoped>
.service-analysis-container {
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

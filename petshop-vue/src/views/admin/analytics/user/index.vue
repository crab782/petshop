<template>
  <div class="user-analysis-container">
    <div class="page-header">
      <h2>用户行为分析</h2>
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
        <StatCard title="总用户数" :value="stats?.summary?.totalUsers || 0" unit="人" />
        <StatCard title="新增用户" :value="stats?.summary?.newUsers || 0" unit="人" />
        <StatCard title="活跃用户" :value="stats?.summary?.activeUsers || 0" unit="人" />
        <StatCard title="回头客" :value="stats?.summary?.returningUsers || 0" unit="人" />
        <StatCard title="平均会话时长" :value="stats?.summary?.avgSessionDuration || 0" unit="秒" />
        <StatCard title="跳出率" :value="(stats?.summary?.bounceRate || 0)" unit="%" :formatter="formatPercent" />
      </div>

      <el-row :gutter="20">
        <el-col :span="12">
          <el-card>
            <template #header>
              <span>用户活跃热力图</span>
            </template>
            <BaseChart chart-type="heatmap" :data="heatmapData" height="350px" />
          </el-card>
        </el-col>
        <el-col :span="12">
          <el-card>
            <template #header>
              <span>转化漏斗</span>
            </template>
            <BaseChart chart-type="funnel" :data="funnelData" height="350px" />
          </el-card>
        </el-col>
      </el-row>

      <el-row :gutter="20" style="margin-top: 20px;">
        <el-col :span="12">
          <el-card>
            <template #header>
              <span>地区分布</span>
            </template>
            <BaseChart chart-type="pie" :data="regionData" height="350px" />
          </el-card>
        </el-col>
        <el-col :span="12">
          <el-card>
            <template #header>
              <span>设备分布</span>
            </template>
            <BaseChart chart-type="pie" :data="deviceData" height="350px" />
          </el-card>
        </el-col>
      </el-row>

      <el-card class="table-card">
        <template #header>
          <span>每日用户统计</span>
        </template>
        <el-table :data="stats?.dailyStats || []" stripe max-height="400">
          <el-table-column prop="date" label="日期" width="120" />
          <el-table-column prop="pageViews" label="页面浏览量" width="120" />
          <el-table-column prop="uniqueVisitors" label="独立访客" width="100" />
          <el-table-column prop="sessions" label="会话数" width="100" />
          <el-table-column prop="newUsers" label="新用户" width="100" />
          <el-table-column prop="activeUsers" label="活跃用户" width="100" />
        </el-table>
      </el-card>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import BaseChart from '@/components/charts/BaseChart.vue'
import StatCard from '@/components/charts/StatCard.vue'
import { getUserAnalysis, exportReportToExcel, downloadFile, type UserAnalysis } from '@/api/analytics'

const loading = ref(false)
const dateRange = ref<[Date, Date]>([
  new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
  new Date()
])
const stats = ref<UserAnalysis>()

const heatmapData = computed(() => {
  if (!stats.value?.hourlyActivity) {
    const data: number[][] = []
    for (let i = 0; i < 24; i++) {
      for (let j = 0; j < 7; j++) {
        data.push([i, j, Math.floor(Math.random() * 100)])
      }
    }
    return data
  }
  return stats.value.hourlyActivity.map(a => [a.hour, a.dayOfWeek - 1, a.activeCount])
})

const funnelData = computed(() => {
  if (!stats.value?.funnel?.steps) {
    return [
      { name: '访问', value: 10000 },
      { name: '浏览', value: 8000 },
      { name: '加购', value: 5000 },
      { name: '下单', value: 3000 },
      { name: '支付', value: 2000 }
    ]
  }
  return stats.value.funnel.steps.map(s => ({
    name: s.stepName,
    value: s.userCount
  }))
})

const regionData = computed(() => {
  if (!stats.value?.regionStats) return []
  return stats.value.regionStats.map(r => ({
    name: r.region,
    value: r.userCount
  }))
})

const deviceData = computed(() => {
  if (!stats.value?.deviceStats) return []
  return stats.value.deviceStats.map(d => ({
    name: d.deviceType,
    value: d.userCount
  }))
})

function formatPercent(value: number | string): string {
  const num = typeof value === 'string' ? parseFloat(value) : value
  return num.toFixed(2)
}

async function fetchData() {
  loading.value = true
  try {
    const [start, end] = dateRange.value
    const response = await getUserAnalysis(
      start.toISOString().split('T')[0],
      end.toISOString().split('T')[0]
    )
    stats.value = response.data
  } catch (error) {
    console.error('Failed to fetch user analysis:', error)
  } finally {
    loading.value = false
  }
}

async function exportReport() {
  try {
    const [start, end] = dateRange.value
    const blob = await exportReportToExcel(2, {
      startDate: start.toISOString().split('T')[0],
      endDate: end.toISOString().split('T')[0]
    })
    downloadFile(blob.data, 'user_analysis_report.xlsx')
  } catch (error) {
    console.error('Failed to export report:', error)
  }
}

onMounted(() => {
  fetchData()
})
</script>

<style scoped>
.user-analysis-container {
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
  grid-template-columns: repeat(6, 1fr);
  gap: 16px;
  margin-bottom: 20px;
}

.table-card {
  margin-top: 20px;
}

@media (max-width: 1400px) {
  .summary-cards {
    grid-template-columns: repeat(3, 1fr);
  }
}

@media (max-width: 768px) {
  .summary-cards {
    grid-template-columns: repeat(2, 1fr);
  }
}
</style>

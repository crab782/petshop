<script setup lang="ts">
import { ref } from 'vue'
import { TrendCharts, DataAnalysis, User, Money } from '@element-plus/icons-vue'

const stats = ref({
  totalAppointments: 1258,
  completedAppointments: 1180,
  totalRevenue: 458900,
  avgSatisfaction: 4.8
})

const chartOptions = {
  x: ['周一', '周二', '周三', '周四', '周五', '周六', '周日'],
  appointments: [120, 132, 101, 134, 90, 230, 210],
  revenue: [220, 182, 191, 234, 290, 330, 310]
}
</script>

<template>
  <div class="pms-analysis-overview">
    <!-- 统计卡片 -->
    <el-row :gutter="16" class="mb-4">
      <el-col :span="6">
        <el-card shadow="hover">
          <div class="stat-card">
            <div class="stat-icon bg-blue-100 text-blue-600">
              <el-icon :size="32"><TrendCharts /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-label">本月预约总数</div>
              <div class="stat-value">{{ stats.totalAppointments }}</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover">
          <div class="stat-card">
            <div class="stat-icon bg-green-100 text-green-600">
              <el-icon :size="32"><DataAnalysis /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-label">本月完成数</div>
              <div class="stat-value">{{ stats.completedAppointments }}</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover">
          <div class="stat-card">
            <div class="stat-icon bg-yellow-100 text-yellow-600">
              <el-icon :size="32"><Money /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-label">本月总收入</div>
              <div class="stat-value">¥{{ (stats.totalRevenue / 10000).toFixed(2) }}万</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover">
          <div class="stat-card">
            <div class="stat-icon bg-purple-100 text-purple-600">
              <el-icon :size="32"><User /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-label">平均评分</div>
              <div class="stat-value">{{ stats.avgSatisfaction }}</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 趋势图表 -->
    <el-row :gutter="16">
      <el-col :span="12">
        <el-card shadow="never">
          <template #header>
            <span class="title">预约趋势</span>
          </template>
          <div class="chart-placeholder">
            <div class="chart-bar" v-for="(value, index) in chartOptions.appointments" :key="index" :style="{ height: `${value * 2}px` }">
              {{ chartOptions.x[index] }}
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card shadow="never">
          <template #header>
            <span class="title">营收趋势</span>
          </template>
          <div class="chart-placeholder">
            <div class="chart-bar" v-for="(value, index) in chartOptions.revenue" :key="index" :style="{ height: `${value}px` }">
              {{ chartOptions.x[index] }}
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<style scoped>
.pms-analysis-overview {
  padding: 0;
}

.stat-card {
  display: flex;
  align-items: center;
  gap: 16px;
}

.stat-icon {
  width: 64px;
  height: 64px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.stat-info {
  flex: 1;
}

.stat-label {
  font-size: 14px;
  color: #909399;
  margin-bottom: 8px;
}

.stat-value {
  font-size: 24px;
  font-weight: 600;
  color: #303133;
}

.title {
  font-size: 16px;
  font-weight: 600;
}

.chart-placeholder {
  display: flex;
  align-items: flex-end;
  justify-content: space-around;
  height: 300px;
  padding: 16px;
  gap: 8px;
}

.chart-bar {
  flex: 1;
  background: linear-gradient(180deg, #409EFF 0%, #79bbff 100%);
  border-radius: 4px 4px 0 0;
  min-height: 20px;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  padding-bottom: 8px;
  color: white;
  font-size: 12px;
  transition: all 0.3s ease;
}

.chart-bar:hover {
  opacity: 0.8;
  transform: translateY(-2px);
}
</style>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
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
  ElEmpty,
  ElProgress
} from 'element-plus'
import { 
  Download, 
  TrendCharts, 
  PieChart, 
  Money, 
  ShoppingCart,
  Calendar,
  ArrowUp,
  ArrowDown
} from '@element-plus/icons-vue'
import { getRevenueAnalysis, exportAnalysisReport } from '@/api/pms/pmsAnalysis'
import { useAsync } from '@/composables'
import dayjs from 'dayjs'
import type { EChartsOption } from 'echarts'
import VChart from 'vue-echarts'

type TimeType = 'today' | 'week' | 'month' | 'year' | 'custom'

const timeType = ref<TimeType>('month')
const customDateRange = ref<[Date, Date] | null>(null)
const exportLoading = ref(false)

const timeButtons = [
  { label: '今日', value: 'today' },
  { label: '本周', value: 'week' },
  { label: '本月', value: 'month' },
  { label: '本年', value: 'year' },
  { label: '自定义', value: 'custom' }
]

const query = computed(() => {
  if (timeType.value === 'custom' && customDateRange.value) {
    return {
      startDate: dayjs(customDateRange.value[0]).format('YYYY-MM-DD'),
      endDate: dayjs(customDateRange.value[1]).format('YYYY-MM-DD')
    }
  }
  
  let startDate
  const endDate = dayjs()
  
  switch (timeType.value) {
    case 'today':
      startDate = endDate
      break
    case 'week':
      startDate = endDate.subtract(7, 'day')
      break
    case 'year':
      startDate = endDate.subtract(1, 'year')
      break
    default:
      startDate = endDate.subtract(30, 'day')
  }
  
  return {
    startDate: startDate.format('YYYY-MM-DD'),
    endDate: endDate.format('YYYY-MM-DD')
  }
})

const { 
  data: revenueData, 
  loading, 
  error, 
  execute: fetchRevenue 
} = useAsync(() => getRevenueAnalysis(query.value))

watch(error, (newError) => {
  if (newError) {
    ElMessage.error('获取营收分析失败')
  }
})

const handleTimeTypeChange = (val: TimeType) => {
  timeType.value = val
  if (val !== 'custom') {
    fetchRevenue()
  }
}

const handleCustomDateChange = () => {
  if (timeType.value === 'custom' && customDateRange.value) {
    fetchRevenue()
  }
}

const handleExport = async () => {
  if (!revenueData.value) {
    ElMessage.warning('没有可导出的数据')
    return
  }
  exportLoading.value = true
  try {
    const blob = await exportAnalysisReport({
      startDate: query.value.startDate,
      endDate: query.value.endDate,
      exportType: 'revenue',
      includeServiceBreakdown: true,
      includeTechnicianBreakdown: true,
      includeTrendAnalysis: true
    })
    const url = window.URL.createObjectURL(new Blob([blob]))
    const link = document.createElement('a')
    link.href = url
    link.download = `营收分析_${dayjs().format('YYYY-MM-DD')}.txt`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    window.URL.revokeObjectURL(url)
    ElMessage.success('导出成功')
  } catch (error) {
    ElMessage.error('导出失败，请稍后重试')
  } finally {
    exportLoading.value = false
  }
}

const revenueTrendData = computed(() => {
  if (!revenueData.value?.dailyRevenue) return []
  const items = Object.entries(revenueData.value.dailyRevenue).slice(-7)
  return items.map(([date, amount]) => ({
    date,
    amount: Number(amount),
    label: dayjs(date).format('MM-DD')
  }))
})

const maxRevenueValue = computed(() => {
  if (!revenueTrendData.value.length) return 1
  return Math.max(...revenueTrendData.value.map(item => item.amount), 1)
})

const revenueTrendChartOption = computed<EChartsOption>(() => {
  if (!revenueTrendData.value.length) {
    return {}
  }

  return {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      }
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
      data: revenueTrendData.value.map(item => item.label),
      axisLabel: {
        interval: 0
      }
    },
    yAxis: {
      type: 'value',
      axisLabel: {
        formatter: '¥{value}'
      }
    },
    series: [
      {
        name: '营收',
        type: 'bar',
        barWidth: '60%',
        data: revenueTrendData.value.map(item => item.amount),
        itemStyle: {
          color: new (window as any).echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: '#67c23a' },
            { offset: 1, color: '#85ce61' }
          ]),
          borderRadius: [4, 4, 0, 0]
        }
      }
    ]
  }
})

const revenueCompositionChartOption = computed<EChartsOption>(() => {
  if (!revenueData.value?.serviceBreakdown?.length) {
    return {}
  }

  const data = revenueData.value.serviceBreakdown.slice(0, 6)
  
  return {
    tooltip: {
      trigger: 'item',
      formatter: '{b}: ¥{c} ({d}%)'
    },
    legend: {
      orient: 'vertical',
      right: '5%',
      top: 'middle'
    },
    series: [
      {
        name: '营收构成',
        type: 'pie',
        radius: ['40%', '70%'],
        center: ['35%', '50%'],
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
            fontSize: 14,
            fontWeight: 'bold'
          }
        },
        labelLine: {
          show: false
        },
        data: data.map((item, index) => ({
          name: item.name,
          value: Number(item.revenue),
          itemStyle: {
            color: ['#409eff', '#67c23a', '#e6a23c', '#f56c6c', '#909399', '#a8a2a2'][index]
          }
        }))
      }
    ]
  }
})

const growthRate = computed(() => {
  if (!revenueData.value || !revenueData.value.dailyRevenue) return { value: 0, isPositive: true }
  const values = Object.values(revenueData.value.dailyRevenue)
  if (values.length < 2) return { value: 0, isPositive: true }
  
  const last = Number(values[values.length - 1])
  const prev = Number(values[values.length - 2])
  
  if (prev === 0) return { value: 0, isPositive: true }
  
  const rate = ((last - prev) / prev) * 100
  return {
    value: Math.abs(rate).toFixed(1),
    isPositive: rate >= 0
  }
})

onMounted(() => {
  fetchRevenue()
})
</script>

<template>
  <div class="revenue-analysis">
    <el-card shadow="hover" class="title-card">
      <template #header>
        <div class="card-header">
          <div class="title-wrapper">
            <el-icon class="title-icon"><Money /></el-icon>
            <span class="page-title">营收分析</span>
          </div>
          <el-button 
            type="success" 
            :icon="Download" 
            :loading="exportLoading"
            @click="handleExport"
          >
            导出 Excel
          </el-button>
        </div>
      </template>
    </el-card>

    <el-card shadow="hover" class="filter-card">
      <div class="filter-row">
        <span class="filter-label">时间筛选：</span>
        <el-button-group>
          <el-button
            v-for="btn in timeButtons"
            :key="btn.value"
            :type="timeType === btn.value ? 'primary' : 'default'"
            size="small"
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
          size="small"
          @change="handleCustomDateChange"
        />
      </div>
    </el-card>

    <el-row :gutter="16" class="stats-cards" v-loading="loading">
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-icon revenue-icon">
            <el-icon><Money /></el-icon>
          </div>
          <div class="stat-content">
            <div class="stat-label">总收入</div>
            <div class="stat-value">¥{{ (revenueData?.totalRevenue || 0).toFixed(2) }}</div>
            <div class="stat-sub">
              <span>服务收入 ¥{{ (revenueData?.serviceRevenue || 0).toFixed(2) }}</span>
            </div>
          </div>
        </el-card>
      </el-col>

      <el-col :span="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-icon order-icon">
            <el-icon><ShoppingCart /></el-icon>
          </div>
          <div class="stat-content">
            <div class="stat-label">订单数</div>
            <div class="stat-value">{{ revenueData?.totalOrders || 0 }}</div>
          </div>
        </el-card>
      </el-col>

      <el-col :span="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-icon avg-icon">
            <el-icon><TrendCharts /></el-icon>
          </div>
          <div class="stat-content">
            <div class="stat-label">平均客单价</div>
            <div class="stat-value">¥{{ (revenueData?.averageOrderValue || 0).toFixed(2) }}</div>
          </div>
        </el-card>
      </el-col>

      <el-col :span="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-icon growth-icon">
            <el-icon v-if="growthRate.isPositive"><ArrowUp /></el-icon>
            <el-icon v-else><ArrowDown /></el-icon>
          </div>
          <div class="stat-content">
            <div class="stat-label">日环比</div>
            <div class="stat-value" :class="growthRate.isPositive ? 'positive' : 'negative'">
              {{ growthRate.isPositive ? '+' : '-' }}{{ growthRate.value }}%
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="16" class="content-row">
      <el-col :span="14">
        <el-card shadow="hover" class="chart-card">
          <template #header>
            <div class="card-title">
              <el-icon class="title-icon"><TrendCharts /></el-icon>
              <span>营收趋势</span>
            </div>
          </template>
          <div class="chart-container" v-loading="loading">
            <v-chart
              v-if="revenueTrendData.length > 0"
              :option="revenueTrendChartOption"
              autoresize
              :style="{ height: '300px' }"
            />
            <el-empty v-else description="暂无营收数据" />
          </div>
        </el-card>
      </el-col>

      <el-col :span="10">
        <el-card shadow="hover" class="chart-card">
          <template #header>
            <div class="card-title">
              <el-icon class="title-icon"><PieChart /></el-icon>
              <span>收入构成</span>
            </div>
          </template>
          <div class="chart-container" v-loading="loading">
            <v-chart
              v-if="revenueData?.serviceBreakdown?.length"
              :option="revenueCompositionChartOption"
              autoresize
              :style="{ height: '300px' }"
            />
            <el-empty v-else description="暂无构成数据" />
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-card shadow="hover" class="table-card">
      <template #header>
        <div class="card-title">
          <el-icon class="title-icon"><Money /></el-icon>
          <span>服务项目收入明细</span>
        </div>
      </template>
      <el-table
        :data="revenueData?.serviceBreakdown"
        v-loading="loading"
        style="width: 100%"
      >
        <el-table-column type="index" label="排名" width="80">
          <template #default="{ $index }">
            <el-tag :type="$index < 3 ? 'danger' : 'info'" size="small">
              {{ $index + 1 }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="name" label="服务名称" min-width="150" />
        <el-table-column prop="orderCount" label="订单数" width="100" />
        <el-table-column label="收入" width="150">
          <template #default="{ row }">
            <span class="amount">¥{{ (Number(row.revenue) || 0).toFixed(2) }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="percentage" label="占比" width="100">
          <template #default="{ row }">
            {{ (row.percentage || 0).toFixed(1) }}%
          </template>
        </el-table-column>
        <el-table-column label="收入进度" min-width="200">
          <template #default="{ row }">
            <el-progress 
              :percentage="row.percentage || 0" 
              :stroke-width="12"
              :show-text="false"
              color="#67c23a"
            />
          </template>
        </el-table-column>
      </el-table>
      <el-empty v-if="!revenueData?.serviceBreakdown?.length" description="暂无数据" />
    </el-card>

    <el-card shadow="hover" class="update-card">
      <div class="update-info">
        <el-icon class="update-icon"><Calendar /></el-icon>
        <span class="update-text">
          数据更新时间：{{ dayjs().format('YYYY-MM-DD HH:mm:ss') }}
        </span>
      </div>
    </el-card>
  </div>
</template>

<style scoped>
.revenue-analysis {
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

.title-wrapper {
  display: flex;
  align-items: center;
  gap: 12px;
}

.title-icon {
  color: #67c23a;
  font-size: 24px;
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

.filter-label {
  font-size: 14px;
  color: #606266;
  font-weight: 500;
}

.stats-cards {
  margin-bottom: 16px;
}

.stat-card {
  border-radius: 12px;
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 8px;
}

.stat-icon {
  width: 64px;
  height: 64px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.stat-icon .el-icon {
  font-size: 32px;
  color: #fff;
}

.revenue-icon {
  background: linear-gradient(135deg, #67c23a 0%, #85ce61 100%);
}

.order-icon {
  background: linear-gradient(135deg, #409eff 0%, #66b1ff 100%);
}

.avg-icon {
  background: linear-gradient(135deg, #e6a23c 0%, #ebb563 100%);
}

.growth-icon {
  background: linear-gradient(135deg, #f56c6c 0%, #f78989 100%);
}

.stat-content {
  flex: 1;
  min-width: 0;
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

.stat-value.positive {
  color: #67c23a;
}

.stat-value.negative {
  color: #f56c6c;
}

.stat-sub {
  display: flex;
  gap: 12px;
  margin-top: 8px;
  font-size: 12px;
  color: #606266;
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

.chart-container {
  height: 300px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.table-card {
  border-radius: 12px;
  margin-bottom: 16px;
}

.amount {
  font-weight: 600;
  color: #67c23a;
}

.update-card {
  border-radius: 12px;
}

.update-info {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: #606266;
}

.update-icon {
  color: #67c23a;
}
</style>

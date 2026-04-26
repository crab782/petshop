<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { 
  ElCard, ElButton, ElButtonGroup, ElDatePicker, ElTable, ElTableColumn, 
  ElMessage, ElRow, ElCol, ElEmpty, ElTag, ElProgress
} from 'element-plus'
import { Download, TrendCharts, Ranking, Money, Calendar, User } from '@element-plus/icons-vue'
import { getTechnicianPerformance, exportAnalysisReport } from '@/api/pms/pmsAnalysis'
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
  let startDate, endDate = dayjs()
  switch (timeType.value) {
    case 'today': startDate = endDate; break
    case 'week': startDate = endDate.subtract(7, 'day'); break
    case 'year': startDate = endDate.subtract(1, 'year'); break
    default: startDate = endDate.subtract(30, 'day')
  }
  return { startDate: startDate.format('YYYY-MM-DD'), endDate: endDate.format('YYYY-MM-DD') }
})

const { data: performanceData, loading, error, execute: fetchPerformance } = useAsync(() => getTechnicianPerformance(query.value))

watch(error, () => { if (error.value) ElMessage.error('获取技师绩效分析失败') })

const handleTimeTypeChange = (val: TimeType) => {
  timeType.value = val
  if (val !== 'custom') fetchPerformance()
}

const handleCustomDateChange = () => {
  if (timeType.value === 'custom' && customDateRange.value) fetchPerformance()
}

const handleExport = async () => {
  exportLoading.value = true
  try {
    const blob = await exportAnalysisReport({
      startDate: query.value.startDate, endDate: query.value.endDate,
      exportType: 'performance', includeServiceBreakdown: false,
      includeTechnicianBreakdown: true, includeTrendAnalysis: false
    })
    const url = window.URL.createObjectURL(new Blob([blob]))
    const link = document.createElement('a')
    link.href = url
    link.download = `技师绩效_${dayjs().format('YYYY-MM-DD')}.txt`
    document.body.appendChild(link); link.click(); document.body.removeChild(link)
    window.URL.revokeObjectURL(url)
    ElMessage.success('导出成功')
  } catch (error) {
    ElMessage.error('导出失败')
  } finally {
    exportLoading.value = false
  }
}

const performanceChartOption = computed<EChartsOption>(() => {
  if (!performanceData.value?.technicians?.length) return {}
  const data = performanceData.value.technicians.slice(0, 8)
  return {
    tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
    grid: { left: '3%', right: '4%', bottom: '3%', top: '10%', containLabel: true },
    xAxis: { type: 'category', data: data.map(t => t.technicianName), axisLabel: { interval: 0, rotate: 30 } },
    yAxis: { type: 'value' },
    series: [{
      name: '服务量', type: 'bar', barWidth: '50%',
      data: data.map(t => t.serviceCount),
      itemStyle: { color: new (window as any).echarts.graphic.LinearGradient(0, 0, 0, 1, [{ offset: 0, color: '#409eff' }, { offset: 1, color: '#66b1ff' }]), borderRadius: [4, 4, 0, 0] }
    }]
  }
})

const revenueChartOption = computed<EChartsOption>(() => {
  if (!performanceData.value?.technicians?.length) return {}
  const data = performanceData.value.technicians.slice(0, 8)
  return {
    tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
    grid: { left: '3%', right: '4%', bottom: '3%', top: '10%', containLabel: true },
    xAxis: { type: 'category', data: data.map(t => t.technicianName), axisLabel: { interval: 0, rotate: 30 } },
    yAxis: { type: 'value', axisLabel: { formatter: '¥{value}' } },
    series: [{
      name: '收入贡献', type: 'bar', barWidth: '50%',
      data: data.map(t => Number(t.revenueContribution)),
      itemStyle: { color: new (window as any).echarts.graphic.LinearGradient(0, 0, 0, 1, [{ offset: 0, color: '#67c23a' }, { offset: 1, color: '#85ce61' }]), borderRadius: [4, 4, 0, 0] }
    }]
  }
})

onMounted(() => { fetchPerformance() })
</script>

<template>
  <div class="performance-analysis">
    <el-card shadow="hover" class="title-card">
      <template #header>
        <div class="card-header">
          <div class="title-wrapper">
            <el-icon class="title-icon"><User /></el-icon>
            <span class="page-title">技师绩效分析</span>
          </div>
          <el-button type="success" :icon="Download" :loading="exportLoading" @click="handleExport">导出 Excel</el-button>
        </div>
      </template>
    </el-card>

    <el-card shadow="hover" class="filter-card">
      <div class="filter-row">
        <span class="filter-label">时间筛选：</span>
        <el-button-group>
          <el-button v-for="btn in timeButtons" :key="btn.value" :type="timeType === btn.value ? 'primary' : 'default'" size="small" @click="handleTimeTypeChange(btn.value as TimeType)">{{ btn.label }}</el-button>
        </el-button-group>
        <el-date-picker v-if="timeType === 'custom'" v-model="customDateRange" type="daterange" range-separator="至" start-placeholder="开始日期" end-placeholder="结束日期" size="small" @change="handleCustomDateChange" />
      </div>
    </el-card>

    <el-row :gutter="16" class="content-row">
      <el-col :span="12">
        <el-card shadow="hover" class="chart-card">
          <template #header>
            <div class="card-title">
              <el-icon class="title-icon"><Ranking /></el-icon>
              <span>技师服务量排行</span>
            </div>
          </template>
          <div class="chart-container" v-loading="loading">
            <v-chart v-if="performanceData?.technicians?.length" :option="performanceChartOption" autoresize :style="{ height: '300px' }" />
            <el-empty v-else description="暂无数据" />
          </div>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card shadow="hover" class="chart-card">
          <template #header>
            <div class="card-title">
              <el-icon class="title-icon"><Money /></el-icon>
              <span>技师收入贡献</span>
            </div>
          </template>
          <div class="chart-container" v-loading="loading">
            <v-chart v-if="performanceData?.technicians?.length" :option="revenueChartOption" autoresize :style="{ height: '300px' }" />
            <el-empty v-else description="暂无数据" />
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-card shadow="hover" class="table-card">
      <template #header>
        <div class="card-title">
          <el-icon class="title-icon"><TrendCharts /></el-icon>
          <span>技师绩效明细</span>
        </div>
      </template>
      <el-table :data="performanceData?.technicians" v-loading="loading" style="width: 100%">
        <el-table-column type="index" label="排名" width="80">
          <template #default="{ $index }">
            <el-tag :type="$index < 3 ? 'danger' : 'info'" size="small">{{ $index + 1 }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="technicianName" label="技师" min-width="120" />
        <el-table-column prop="serviceCount" label="服务量" width="100" />
        <el-table-column label="收入贡献" width="150">
          <template #default="{ row }">
            <span class="amount">¥{{ (Number(row.revenueContribution) || 0).toFixed(2) }}</span>
          </template>
        </el-table-column>
        <el-table-column label="平均评分" width="120">
          <template #default="{ row }">
            <el-rate v-model="row.averageRating" disabled size="small" />
          </template>
        </el-table-column>
        <el-table-column prop="completionRate" label="完成率" width="100">
          <template #default="{ row }">
            {{ (row.completionRate || 0).toFixed(1) }}%
          </template>
        </el-table-column>
        <el-table-column label="绩效进度" min-width="200">
          <template #default="{ row }">
            <el-progress :percentage="(row.completionRate || 0)" :stroke-width="12" :show-text="false" :color="row.averageRating >= 4.5 ? '#67c23a' : row.averageRating >= 4 ? '#409eff' : '#e6a23c'" />
          </template>
        </el-table-column>
      </el-table>
      <el-empty v-if="!performanceData?.technicians?.length" description="暂无数据" />
    </el-card>

    <el-card shadow="hover" class="update-card">
      <div class="update-info">
        <el-icon class="update-icon"><Calendar /></el-icon>
        <span class="update-text">数据更新时间：{{ dayjs().format('YYYY-MM-DD HH:mm:ss') }}</span>
      </div>
    </el-card>
  </div>
</template>

<style scoped>
.performance-analysis { padding: 0; }
.title-card { border-radius: 12px; margin-bottom: 16px; }
.card-header { display: flex; justify-content: space-between; align-items: center; }
.title-wrapper { display: flex; align-items: center; gap: 12px; }
.title-icon { color: #409eff; font-size: 24px; }
.page-title { font-size: 20px; font-weight: 600; color: #303133; }
.filter-card { border-radius: 12px; margin-bottom: 16px; }
.filter-row { display: flex; align-items: center; gap: 16px; flex-wrap: wrap; }
.filter-label { font-size: 14px; color: #606266; font-weight: 500; }
.content-row { margin-bottom: 16px; }
.chart-card { border-radius: 12px; height: 100%; }
.card-title { font-size: 16px; font-weight: 600; color: #303133; display: flex; align-items: center; gap: 8px; }
.chart-container { height: 300px; display: flex; align-items: center; justify-content: center; }
.table-card { border-radius: 12px; margin-bottom: 16px; }
.amount { font-weight: 600; color: #67c23a; }
.update-card { border-radius: 12px; }
.update-info { display: flex; align-items: center; gap: 8px; font-size: 13px; color: #606266; }
.update-icon { color: #67c23a; }
</style>

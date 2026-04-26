<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { 
  ElCard, ElButton, ElButtonGroup, ElDatePicker, ElTable, ElTableColumn, 
  ElMessage, ElRow, ElCol, ElEmpty, ElTag, ElProgress
} from 'element-plus'
import { Download, TrendCharts, Fire, Calendar, Ranking, Money } from '@element-plus/icons-vue'
import { getPopularityAnalysis, exportAnalysisReport } from '@/api/pms/pmsAnalysis'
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

const { data: popularityData, loading, error, execute: fetchPopularity } = useAsync(() => getPopularityAnalysis(query.value))

watch(error, () => { if (error.value) ElMessage.error('获取项目热度分析失败') })

const handleTimeTypeChange = (val: TimeType) => {
  timeType.value = val
  if (val !== 'custom') fetchPopularity()
}

const handleCustomDateChange = () => {
  if (timeType.value === 'custom' && customDateRange.value) fetchPopularity()
}

const handleExport = async () => {
  exportLoading.value = true
  try {
    const blob = await exportAnalysisReport({
      startDate: query.value.startDate, endDate: query.value.endDate,
      exportType: 'popularity', includeServiceBreakdown: true,
      includeTechnicianBreakdown: false, includeTrendAnalysis: false
    })
    const url = window.URL.createObjectURL(new Blob([blob]))
    const link = document.createElement('a')
    link.href = url
    link.download = `项目热度_${dayjs().format('YYYY-MM-DD')}.txt`
    document.body.appendChild(link); link.click(); document.body.removeChild(link)
    window.URL.revokeObjectURL(url)
    ElMessage.success('导出成功')
  } catch (error) {
    ElMessage.error('导出失败')
  } finally {
    exportLoading.value = false
  }
}

const popularityChartOption = computed<EChartsOption>(() => {
  if (!popularityData.value?.services?.length) return {}
  const data = popularityData.value.services.slice(0, 10)
  return {
    tooltip: { trigger: 'item' },
    grid: { left: '3%', right: '4%', bottom: '3%', top: '10%', containLabel: true },
    xAxis: { type: 'value', name: '热度评分' },
    yAxis: { type: 'category', data: data.map(s => s.serviceName).reverse() },
    series: [{
      type: 'bar', barWidth: '60%',
      data: data.map((item, index) => ({
        value: item.popularityScore,
        itemStyle: {
          color: new (window as any).echarts.graphic.LinearGradient(0, 0, 1, 0, [
            { offset: 0, color: '#f56c6c' },
            { offset: 0.5, color: '#e6a23c' },
            { offset: 1, color: '#409eff' }
          ])
        }
      })).reverse(),
      label: { show: true, position: 'right', formatter: '{c}分' }
    }]
  }
})

const appointmentChartOption = computed<EChartsOption>(() => {
  if (!popularityData.value?.services?.length) return {}
  const data = popularityData.value.services.slice(0, 8)
  return {
    tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
    grid: { left: '3%', right: '4%', bottom: '3%', top: '10%', containLabel: true },
    xAxis: { type: 'category', data: data.map(s => s.serviceName), axisLabel: { interval: 0, rotate: 30 } },
    yAxis: { type: 'value' },
    series: [{
      name: '预约量', type: 'bar', barWidth: '50%',
      data: data.map(s => s.appointmentCount),
      itemStyle: { color: new (window as any).echarts.graphic.LinearGradient(0, 0, 0, 1, [{ offset: 0, color: '#409eff' }, { offset: 1, color: '#66b1ff' }]), borderRadius: [4, 4, 0, 0] }
    }]
  }
})

onMounted(() => { fetchPopularity() })
</script>

<template>
  <div class="popularity-analysis">
    <el-card shadow="hover" class="title-card">
      <template #header>
        <div class="card-header">
          <div class="title-wrapper">
            <el-icon class="title-icon"><Fire /></el-icon>
            <span class="page-title">项目热度分析</span>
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
      <el-col :span="14">
        <el-card shadow="hover" class="chart-card">
          <template #header>
            <div class="card-title">
              <el-icon class="title-icon"><Fire /></el-icon>
              <span>服务项目热度排行</span>
            </div>
          </template>
          <div class="chart-container" v-loading="loading">
            <v-chart v-if="popularityData?.services?.length" :option="popularityChartOption" autoresize :style="{ height: '350px' }" />
            <el-empty v-else description="暂无数据" />
          </div>
        </el-card>
      </el-col>
      <el-col :span="10">
        <el-card shadow="hover" class="chart-card">
          <template #header>
            <div class="card-title">
              <el-icon class="title-icon"><Ranking /></el-icon>
              <span>预约量统计</span>
            </div>
          </template>
          <div class="chart-container" v-loading="loading">
            <v-chart v-if="popularityData?.services?.length" :option="appointmentChartOption" autoresize :style="{ height: '350px' }" />
            <el-empty v-else description="暂无数据" />
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-card shadow="hover" class="table-card">
      <template #header>
        <div class="card-title">
          <el-icon class="title-icon"><TrendCharts /></el-icon>
          <span>项目热度明细</span>
        </div>
      </template>
      <el-table :data="popularityData?.services" v-loading="loading" style="width: 100%">
        <el-table-column type="index" label="热度排名" width="100">
          <template #default="{ row, $index }">
            <el-tag :type="row.ranking <= 3 ? 'danger' : 'info'" size="small">
              NO.{{ row.ranking }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="serviceName" label="服务名称" min-width="150" />
        <el-table-column prop="appointmentCount" label="预约量" width="100" />
        <el-table-column label="收入" width="150">
          <template #default="{ row }">
            <span class="amount">¥{{ (Number(row.revenue) || 0).toFixed(2) }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="repeatRate" label="复购率" width="100">
          <template #default="{ row }">
            {{ (row.repeatRate || 0).toFixed(1) }}%
          </template>
        </el-table-column>
        <el-table-column prop="popularityScore" label="热度评分" width="100">
          <template #default="{ row }">
            <span class="score">{{ (row.popularityScore || 0).toFixed(1) }}</span>
          </template>
        </el-table-column>
        <el-table-column label="热度进度" min-width="200">
          <template #default="{ row, $index }">
            <el-progress 
              :percentage="(row.popularityScore || 0) * 10" 
              :stroke-width="12"
              :show-text="false"
              :color="row.ranking <= 3 ? '#f56c6c' : row.ranking <= 5 ? '#e6a23c' : '#409eff'"
            />
          </template>
        </el-table-column>
      </el-table>
      <el-empty v-if="!popularityData?.services?.length" description="暂无数据" />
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
.popularity-analysis { padding: 0; }
.title-card { border-radius: 12px; margin-bottom: 16px; }
.card-header { display: flex; justify-content: space-between; align-items: center; }
.title-wrapper { display: flex; align-items: center; gap: 12px; }
.title-icon { color: #f56c6c; font-size: 24px; }
.page-title { font-size: 20px; font-weight: 600; color: #303133; }
.filter-card { border-radius: 12px; margin-bottom: 16px; }
.filter-row { display: flex; align-items: center; gap: 16px; flex-wrap: wrap; }
.filter-label { font-size: 14px; color: #606266; font-weight: 500; }
.content-row { margin-bottom: 16px; }
.chart-card { border-radius: 12px; height: 100%; }
.card-title { font-size: 16px; font-weight: 600; color: #303133; display: flex; align-items: center; gap: 8px; }
.chart-container { height: 350px; display: flex; align-items: center; justify-content: center; }
.table-card { border-radius: 12px; margin-bottom: 16px; }
.amount { font-weight: 600; color: #67c23a; }
.score { font-weight: 600; color: #f56c6c; }
.update-card { border-radius: 12px; }
.update-info { display: flex; align-items: center; gap: 8px; font-size: 13px; color: #606266; }
.update-icon { color: #67c23a; }
</style>

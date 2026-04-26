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
  ElTag
} from 'element-plus'
import { 
  Download, 
  TrendCharts, 
  PieChart, 
  Ranking,
  Calendar 
} from '@element-plus/icons-vue'
import { getServiceVolume, exportAnalysisReport } from '@/api/pms/pmsAnalysis'
import { useAsync } from '@/composables'
import dayjs from 'dayjs'
import type { EChartsOption } from 'echarts'
import VChart from 'vue-echarts'

type TimeType = 'today' | 'week' | 'month' | 'year' | 'custom'
type GroupByType = 'service' | 'technician'

const timeType = ref<TimeType>('month')
const groupBy = ref<GroupByType>('service')
const customDateRange = ref<[Date, Date] | null>(null)
const exportLoading = ref(false)

const timeButtons = [
  { label: '今日', value: 'today' },
  { label: '本周', value: 'week' },
  { label: '本月', value: 'month' },
  { label: '本年', value: 'year' },
  { label: '自定义', value: 'custom' }
]

const groupButtons = [
  { label: '按服务', value: 'service' },
  { label: '按技师', value: 'technician' }
]

const query = computed(() => {
  const baseQuery: any = {
    groupBy: groupBy.value
  }
  
  if (timeType.value === 'custom' && customDateRange.value) {
    baseQuery.startDate = dayjs(customDateRange.value[0]).format('YYYY-MM-DD')
    baseQuery.endDate = dayjs(customDateRange.value[1]).format('YYYY-MM-DD')
  } else {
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
    
    baseQuery.startDate = startDate.format('YYYY-MM-DD')
    baseQuery.endDate = endDate.format('YYYY-MM-DD')
  }
  
  return baseQuery
})

const { 
  data: statsData, 
  loading, 
  error, 
  execute: fetchStats 
} = useAsync(() => getServiceVolume(query.value))

watch(error, (newError) => {
  if (newError) {
    ElMessage.error('获取服务量分析失败')
  }
})

const handleTimeTypeChange = (val: TimeType) => {
  timeType.value = val
  if (val !== 'custom') {
    fetchStats()
  }
}

const handleCustomDateChange = () => {
  if (timeType.value === 'custom' && customDateRange.value) {
    fetchStats()
  }
}

const handleGroupChange = (val: GroupByType) => {
  groupBy.value = val
  fetchStats()
}

const handleExport = async () => {
  if (!statsData.value) {
    ElMessage.warning('没有可导出的数据')
    return
  }
  exportLoading.value = true
  try {
    const blob = await exportAnalysisReport({
      startDate: query.value.startDate,
      endDate: query.value.endDate,
      exportType: 'service-volume',
      includeServiceBreakdown: groupBy.value === 'service',
      includeTechnicianBreakdown: groupBy.value === 'technician',
      includeTrendAnalysis: false
    })
    const url = window.URL.createObjectURL(new Blob([blob]))
    const link = document.createElement('a')
    link.href = url
    link.download = `服务量分析_${dayjs().format('YYYY-MM-DD')}.txt`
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

const trendData = computed(() => {
  if (!statsData.value?.dailyVolume) return []
  const items = Object.entries(statsData.value.dailyVolume).slice(-7)
  return items.map(([date, count]) => ({
    date,
    count,
    label: dayjs(date).format('MM-DD')
  }))
})

const maxTrendValue = computed(() => {
  if (!trendData.value.length) return 1
  return Math.max(...trendData.value.map(item => item.count), 1)
})

const serviceVolumeChartOption = computed<EChartsOption>(() => {
  if (!statsData.value?.serviceBreakdown?.length) {
    return {}
  }

  const data = statsData.value.serviceBreakdown.slice(0, 5)
  
  return {
    tooltip: {
      trigger: 'item',
      formatter: '{b}: {c} ({d}%)'
    },
    legend: {
      orient: 'vertical',
      right: '5%',
      top: 'middle'
    },
    series: [
      {
        name: '服务量',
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
            fontSize: 16,
            fontWeight: 'bold'
          }
        },
        labelLine: {
          show: false
        },
        data: data.map((item, index) => ({
          name: item.serviceName,
          value: item.volume,
          itemStyle: {
            color: ['#409eff', '#67c23a', '#e6a23c', '#f56c6c', '#909399'][index]
          }
        }))
      }
    ]
  }
})

const technicianVolumeChartOption = computed<EChartsOption>(() => {
  if (!statsData.value?.technicianBreakdown?.length) {
    return {}
  }

  const data = statsData.value.technicianBreakdown.slice(0, 5)
  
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
      data: data.map(item => item.technicianName),
      axisLabel: {
        interval: 0,
        rotate: 30
      }
    },
    yAxis: {
      type: 'value'
    },
    series: [
      {
        name: '服务量',
        type: 'bar',
        barWidth: '50%',
        data: data.map(item => item.volume),
        itemStyle: {
          color: new (window as any).echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: '#409eff' },
            { offset: 1, color: '#66b1ff' }
          ]),
          borderRadius: [4, 4, 0, 0]
        }
      }
    ]
  }
})

onMounted(() => {
  fetchStats()
})
</script>

<template>
  <div class="service-volume-analysis">
    <el-card shadow="hover" class="title-card">
      <template #header>
        <div class="card-header">
          <div class="title-wrapper">
            <el-icon class="title-icon"><TrendCharts /></el-icon>
            <span class="page-title">服务量分析</span>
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
        <div class="filter-group">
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
        <div class="filter-group">
          <span class="filter-label">分组方式：</span>
          <el-button-group>
            <el-button
              v-for="btn in groupButtons"
              :key="btn.value"
              :type="groupBy === btn.value ? 'primary' : 'default'"
              size="small"
              @click="handleGroupChange(btn.value as GroupByType)"
            >
              {{ btn.label }}
            </el-button>
          </el-button-group>
        </div>
      </div>
    </el-card>

    <el-row :gutter="16" class="stats-cards" v-loading="loading">
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-content">
            <div class="stat-label">总服务量</div>
            <div class="stat-value">{{ statsData?.totalVolume || 0 }}</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-content">
            <div class="stat-label">已完成</div>
            <div class="stat-value completed">{{ statsData?.completedVolume || 0 }}</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-content">
            <div class="stat-label">已取消</div>
            <div class="stat-value cancelled">{{ statsData?.cancelledVolume || 0 }}</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-content">
            <div class="stat-label">完成率</div>
            <div class="stat-value rate">{{ (statsData?.completionRate || 0).toFixed(1) }}%</div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="16" class="content-row">
      <el-col :span="12">
        <el-card shadow="hover" class="chart-card">
          <template #header>
            <div class="card-title">
              <el-icon class="title-icon"><PieChart /></el-icon>
              <span>{{ groupBy === 'service' ? '服务项目占比' : '技师服务量占比' }}</span>
            </div>
          </template>
          <div class="chart-container" v-loading="loading">
            <v-chart
              v-if="groupBy === 'service' && statsData?.serviceBreakdown?.length"
              :option="serviceVolumeChartOption"
              autoresize
              :style="{ height: '300px' }"
            />
            <v-chart
              v-else-if="groupBy === 'technician' && statsData?.technicianBreakdown?.length"
              :option="technicianVolumeChartOption"
              autoresize
              :style="{ height: '300px' }"
            />
            <el-empty v-else description="暂无数据" />
          </div>
        </el-card>
      </el-col>

      <el-col :span="12">
        <el-card shadow="hover" class="chart-card">
          <template #header>
            <div class="card-title">
              <el-icon class="title-icon"><TrendCharts /></el-icon>
              <span>服务量趋势</span>
            </div>
          </template>
          <div class="trend-chart" v-loading="loading">
            <div v-if="trendData.length > 0" class="trend-bars">
              <div v-for="item in trendData" :key="item.date" class="trend-item">
                <div class="bar-wrapper">
                  <div
                    class="bar"
                    :style="{ height: `${(item.count / maxTrendValue) * 150}px` }"
                  />
                </div>
                <div class="bar-label">{{ item.label }}</div>
                <div class="bar-value">{{ item.count }}</div>
              </div>
            </div>
            <el-empty v-else description="暂无趋势数据" />
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-card shadow="hover" class="table-card">
      <template #header>
        <div class="card-title">
          <el-icon class="title-icon"><Ranking /></el-icon>
          <span>{{ groupBy === 'service' ? '服务项目明细' : '技师服务明细' }}</span>
        </div>
      </template>
      <el-table
        :data="groupBy === 'service' ? statsData?.serviceBreakdown : statsData?.technicianBreakdown"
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
        <el-table-column 
          :prop="groupBy === 'service' ? 'serviceName' : 'technicianName'" 
          :label="groupBy === 'service' ? '服务名称' : '技师'" 
          min-width="150" 
        />
        <el-table-column prop="volume" label="服务量" width="120" />
        <el-table-column prop="percentage" label="占比" width="120">
          <template #default="{ row }">
            {{ (row.percentage || 0).toFixed(1) }}%
          </template>
        </el-table-column>
        <el-table-column label="进度条" min-width="200">
          <template #default="{ row }">
            <el-progress 
              :percentage="row.percentage || 0" 
              :stroke-width="12"
              :show-text="false"
              :color="groupBy === 'service' ? '#409eff' : '#67c23a'"
            />
          </template>
        </el-table-column>
      </el-table>
      <el-empty v-if="groupBy === 'service' ? !statsData?.serviceBreakdown?.length : !statsData?.technicianBreakdown?.length" description="暂无数据" />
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
.service-volume-analysis {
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
  color: #409eff;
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
  gap: 24px;
  flex-wrap: wrap;
}

.filter-group {
  display: flex;
  align-items: center;
  gap: 8px;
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
  padding: 20px;
  text-align: center;
}

.stat-label {
  font-size: 14px;
  color: #909399;
  margin-bottom: 12px;
}

.stat-value {
  font-size: 32px;
  font-weight: 600;
  color: #303133;
}

.stat-value.completed {
  color: #67c23a;
}

.stat-value.cancelled {
  color: #f56c6c;
}

.stat-value.rate {
  color: #e6a23c;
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

.trend-chart {
  padding: 20px 0;
}

.trend-bars {
  display: flex;
  align-items: flex-end;
  justify-content: space-around;
  height: 200px;
  gap: 16px;
}

.trend-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  flex: 1;
}

.bar-wrapper {
  width: 40px;
  height: 150px;
  display: flex;
  align-items: flex-end;
  justify-content: center;
}

.bar {
  width: 100%;
  background: linear-gradient(180deg, #409eff 0%, #66b1ff 100%);
  border-radius: 4px 4px 0 0;
  transition: height 0.3s ease;
  min-height: 4px;
}

.bar-label {
  margin-top: 8px;
  font-size: 12px;
  color: #909399;
}

.bar-value {
  margin-top: 4px;
  font-size: 14px;
  font-weight: 600;
  color: #303133;
}

.table-card {
  border-radius: 12px;
  margin-bottom: 16px;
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

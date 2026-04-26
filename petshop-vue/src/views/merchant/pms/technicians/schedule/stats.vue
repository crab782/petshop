<template>
  <div class="schedule-stats-page">
    <div class="page-header">
      <h2 class="page-title">排班统计报表</h2>
      <div class="header-actions">
        <el-date-picker
          v-model="dateRange"
          type="daterange"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          format="YYYY-MM-DD"
          value-format="YYYY-MM-DD"
          @change="handleDateRangeChange"
        />
        <el-button type="primary" @click="exportReport">
          <el-icon><Download /></el-icon>
          导出报表
        </el-button>
      </div>
    </div>

    <el-row :gutter="20" class="overview-cards">
      <el-col :span="6">
        <el-card shadow="hover">
          <div class="stat-card">
            <div class="stat-header">
              <span class="stat-label">总排班次数</span>
              <el-tag type="primary">次数</el-tag>
            </div>
            <div class="stat-value">{{ stats.totalSchedules }}</div>
            <div class="stat-trend">
              <span :class="trendClass(totalSchedulesTrend)">
                {{ formatTrend(totalSchedulesTrend) }}
              </span>
              <span class="trend-label">较上期</span>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover">
          <div class="stat-card">
            <div class="stat-header">
              <span class="stat-label">总工时</span>
              <el-tag type="success">小时</el-tag>
            </div>
            <div class="stat-value">{{ stats.totalWorkHours }}</div>
            <div class="stat-trend">
              <span :class="trendClass(totalWorkHoursTrend)">
                {{ formatTrend(totalWorkHoursTrend) }}
              </span>
              <span class="trend-label">较上期</span>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover">
          <div class="stat-card">
            <div class="stat-header">
              <span class="stat-label">人均工时</span>
              <el-tag type="warning">小时</el-tag>
            </div>
            <div class="stat-value">{{ stats.avgWorkHours }}</div>
            <div class="stat-trend">
              <span :class="trendClass(avgWorkHoursTrend)">
                {{ formatTrend(avgWorkHoursTrend) }}
              </span>
              <span class="trend-label">较上期</span>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover">
          <div class="stat-card">
            <div class="stat-header">
              <span class="stat-label">平均利用率</span>
              <el-tag type="danger">%</el-tag>
            </div>
            <div class="stat-value">{{ stats.utilizationRate }}%</div>
            <div class="stat-trend">
              <span :class="trendClass(utilizationRateTrend)">
                {{ formatTrend(utilizationRateTrend) }}
              </span>
              <span class="trend-label">较上期</span>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" class="charts-section">
      <el-col :span="12">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>技师工时统计</span>
            </div>
          </template>
          <div ref="technicianChartRef" class="chart-container"></div>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>利用率分析</span>
            </div>
          </template>
          <div ref="utilizationChartRef" class="chart-container"></div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" class="trend-section">
      <el-col :span="24">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>工时趋势</span>
              <el-radio-group v-model="trendType" size="small" @change="renderTrendChart">
                <el-radio-button label="day">按日</el-radio-button>
                <el-radio-button label="week">按周</el-radio-button>
              </el-radio-group>
            </div>
          </template>
          <div ref="trendChartRef" class="chart-container-large"></div>
        </el-card>
      </el-col>
    </el-row>

    <el-card class="table-section">
      <template #header>
        <div class="card-header">
          <span>技师排班明细</span>
        </div>
      </template>

      <el-table :data="stats.byTechnician" border style="width: 100%">
        <el-table-column prop="technicianId" label="技师 ID" width="80" />
        <el-table-column prop="technicianName" label="技师姓名" width="120" />
        <el-table-column prop="totalSchedules" label="排班次数" width="100" sortable>
          <template #default="{ row }">
            <el-tag :type="getCountTagType(row.totalSchedules)">
              {{ row.totalSchedules }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="totalWorkHours" label="总工时" width="100" sortable>
          <template #default="{ row }">
            <span class="highlight">{{ row.totalWorkHours }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="avgWorkHours" label="人均工时" width="100" sortable />
        <el-table-column prop="utilizationRate" label="利用率" width="120" sortable>
          <template #default="{ row }">
            <el-progress
              :percentage="parseFloat(row.utilizationRate)"
              :color="getProgressColor(row.utilizationRate)"
              :format="(val: number) => `${val}%`"
            />
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <el-button
              type="primary"
              link
              @click="viewTechnicianDetail(row.technicianId)"
            >
              查看详情
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { Download } from '@element-plus/icons-vue'
import * as echarts from 'echarts'
import type { EChartsOption } from 'echarts'
import dayjs from 'dayjs'
import { getScheduleStats, type ScheduleStats, type TechnicianStats } from '@/api/pms/technician-schedule'

const router = useRouter()
const loading = ref(false)
const dateRange = ref<[string, string]>([
  dayjs().startOf('month').format('YYYY-MM-DD'),
  dayjs().endOf('month').format('YYYY-MM-DD')
])

const stats = ref<ScheduleStats>({
  totalSchedules: 0,
  totalWorkHours: 0,
  avgWorkHours: 0,
  utilizationRate: 0,
  byTechnician: [],
  byDate: []
})

const trendType = ref<'day' | 'week'>('day')
const technicianChartRef = ref<HTMLElement>()
const utilizationChartRef = ref<HTMLElement>()
const trendChartRef = ref<HTMLElement>()

let technicianChart: echarts.ECharts | null = null
let utilizationChart: echarts.ECharts | null = null
let trendChart: echarts.ECharts | null = null

const totalSchedulesTrend = ref(0)
const totalWorkHoursTrend = ref(0)
const avgWorkHoursTrend = ref(0)
const utilizationRateTrend = ref(0)

const fetchStats = async () => {
  loading.value = true
  try {
    const [startDate, endDate] = dateRange.value
    const res = await getScheduleStats(startDate, endDate)
    stats.value = res
    
    calculateTrends()
    renderTechnicianChart()
    renderUtilizationChart()
    renderTrendChart()
  } catch (error) {
    console.error('获取统计数据失败:', error)
    ElMessage.error('获取统计数据失败')
  } finally {
    loading.value = false
  }
}

const calculateTrends = () => {
  // 模拟趋势计算（实际应该对比上一期数据）
  totalSchedulesTrend.value = Math.random() * 20 - 10
  totalWorkHoursTrend.value = Math.random() * 15 - 8
  avgWorkHoursTrend.value = Math.random() * 10 - 5
  utilizationRateTrend.value = Math.random() * 12 - 6
}

const formatTrend = (value: number) => {
  const prefix = value >= 0 ? '+' : ''
  return `${prefix}${value.toFixed(1)}%`
}

const trendClass = (value: number) => {
  return value >= 0 ? 'trend-up' : 'trend-down'
}

const getCountTagType = (count: number) => {
  if (count >= 20) return 'success'
  if (count >= 10) return 'primary'
  if (count >= 5) return 'warning'
  return 'info'
}

const getProgressColor = (percentage: number | string) => {
  const val = typeof percentage === 'string' ? parseFloat(percentage) : percentage
  if (val >= 80) return '#67C23A'
  if (val >= 60) return '#409EFF'
  if (val >= 40) return '#E6A23C'
  return '#F56C6C'
}

const renderTechnicianChart = () => {
  if (!technicianChartRef.value) return
  
  if (!technicianChart) {
    technicianChart = echarts.init(technicianChartRef.value)
  }
  
  const names = stats.value.byTechnician.map(t => t.technicianName)
  const hours = stats.value.byTechnician.map(t => t.totalWorkHours)
  
  const option: EChartsOption = {
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' }
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: names,
      axisLabel: {
        interval: 0,
        rotate: 30
      }
    },
    yAxis: {
      type: 'value',
      name: '工时'
    },
    series: [
      {
        name: '总工时',
        type: 'bar',
        data: hours,
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: '#83bff6' },
            { offset: 0.5, color: '#188df0' },
            { offset: 1, color: '#188df0' }
          ])
        },
        label: {
          show: true,
          position: 'top'
        }
      }
    ]
  }
  
  technicianChart.setOption(option)
}

const renderUtilizationChart = () => {
  if (!utilizationChartRef.value) return
  
  if (!utilizationChart) {
    utilizationChart = echarts.init(utilizationChartRef.value)
  }
  
  const data = stats.value.byTechnician.map(t => ({
    name: t.technicianName,
    value: t.utilizationRate
  }))
  
  const option: EChartsOption = {
    tooltip: {
      trigger: 'item',
      formatter: '{b}: {c}%'
    },
    legend: {
      orient: 'vertical',
      left: 'left'
    },
    series: [
      {
        name: '利用率',
        type: 'pie',
        radius: '50%',
        data: data,
        emphasis: {
          itemStyle: {
            shadowBlur: 10,
            shadowOffsetX: 0,
            shadowColor: 'rgba(0, 0, 0, 0.5)'
          }
        },
        label: {
          formatter: '{b}: {d}%'
        }
      }
    ]
  }
  
  utilizationChart.setOption(option)
}

const renderTrendChart = () => {
  if (!trendChartRef.value) return
  
  if (!trendChart) {
    trendChart = echarts.init(trendChartRef.value)
  }
  
  let dates: string[] = []
  let hours: number[] = []
  
  if (trendType.value === 'day') {
    dates = stats.value.byDate.map(d => dayjs(d.date).format('MM-DD'))
    hours = stats.value.byDate.map(d => d.totalWorkHours)
  } else {
    // 按周聚合
    const weekData: Record<string, number> = {}
    stats.value.byDate.forEach(d => {
      const week = dayjs(d.date).week().toString()
      weekData[week] = (weekData[week] || 0) + d.totalWorkHours
    })
    dates = Object.keys(weekData).map(w => `第${w}周`)
    hours = Object.values(weekData)
  }
  
  const option: EChartsOption = {
    tooltip: {
      trigger: 'axis'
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
      data: dates
    },
    yAxis: {
      type: 'value',
      name: '工时'
    },
    series: [
      {
        name: '总工时',
        type: 'line',
        smooth: true,
        data: hours,
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(64, 158, 255, 0.5)' },
            { offset: 1, color: 'rgba(64, 158, 255, 0.05)' }
          ])
        },
        itemStyle: {
          color: '#409EFF'
        }
      }
    ]
  }
  
  trendChart.setOption(option)
}

const handleDateRangeChange = () => {
  fetchStats()
}

const exportReport = () => {
  ElMessage.success('报表导出功能开发中...')
}

const viewTechnicianDetail = (technicianId: number) => {
  router.push(`/merchant/pms/technicians/schedule?technicianId=${technicianId}`)
}

const resizeCharts = () => {
  technicianChart?.resize()
  utilizationChart?.resize()
  trendChart?.resize()
}

onMounted(() => {
  fetchStats()
  window.addEventListener('resize', resizeCharts)
})

onUnmounted(() => {
  window.removeEventListener('resize', resizeCharts)
  technicianChart?.dispose()
  utilizationChart?.dispose()
  trendChart?.dispose()
})
</script>

<style scoped lang="scss">
.schedule-stats-page {
  padding: 20px;
  
  .page-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;
    
    .page-title {
      font-size: 20px;
      font-weight: 600;
      color: #303133;
      margin: 0;
    }
    
    .header-actions {
      display: flex;
      gap: 10px;
      align-items: center;
    }
  }
  
  .overview-cards {
    margin-bottom: 20px;
    
    .stat-card {
      .stat-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 15px;
        
        .stat-label {
          font-size: 14px;
          color: #909399;
        }
      }
      
      .stat-value {
        font-size: 32px;
        font-weight: bold;
        color: #303133;
        margin-bottom: 10px;
      }
      
      .stat-trend {
        display: flex;
        align-items: center;
        gap: 5px;
        font-size: 14px;
        
        .trend-up {
          color: #67C23A;
          font-weight: 500;
        }
        
        .trend-down {
          color: #F56C6C;
          font-weight: 500;
        }
        
        .trend-label {
          color: #909399;
          font-weight: normal;
        }
      }
    }
  }
  
  .charts-section {
    margin-bottom: 20px;
    
    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    
    .chart-container {
      height: 300px;
      width: 100%;
    }
  }
  
  .trend-section {
    margin-bottom: 20px;
    
    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    
    .chart-container-large {
      height: 400px;
      width: 100%;
    }
  }
  
  .table-section {
    .highlight {
      color: #409EFF;
      font-weight: 500;
    }
  }
}
</style>

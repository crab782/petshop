<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue'
import { ElMessage } from 'element-plus'
import * as echarts from 'echarts'
import type { EChartsOption } from 'echarts'
import {
  getPerformanceStats,
  getAllAgentsPerformance,
  getPerformanceTrend,
  exportPerformance
} from '@/api/admin/crm/customer-service'

const loading = ref(false)
const exportLoading = ref(false)
const stats = ref<any>({
  totalTickets: 0,
  resolvedTickets: 0,
  avgResponseTime: 0,
  avgResolutionTime: 0,
  satisfactionRate: 0,
  resolutionRate: 0
})

const agentPerformances = ref<any[]>([])
const performanceTrend = ref<any[]>([])
const dateRange = ref('week')

const chartRefs = {
 接待量: null as echarts.ECharts | null,
  responseTime: null as echarts.ECharts | null,
  satisfaction: null as echarts.ECharts | null,
  resolution: null as echarts.ECharts | null,
  trend: null as echarts.ECharts | null
}

const periodOptions = [
  { label: '本周', value: 'week' },
  { label: '本月', value: 'month' },
  { label: '本季度', value: 'quarter' },
  { label: '本年', value: 'year' }
]

const fetchPerformanceStats = async () => {
  try {
    const response = await getPerformanceStats({ period: dateRange.value })
    stats.value = response.data
  } catch (error) {
    console.error('Error fetching performance stats:', error)
  }
}

const fetchAgentPerformances = async () => {
  try {
    const response = await getAllAgentsPerformance({ period: dateRange.value })
    agentPerformances.value = response.data
    initAgentBarChart()
    initSatisfactionRadarChart()
  } catch (error) {
    ElMessage.error('获取客服绩效数据失败')
    console.error('Error fetching agent performances:', error)
  }
}

const fetchPerformanceTrend = async () => {
  try {
    const response = await getPerformanceTrend({ period: dateRange.value })
    performanceTrend.value = response.data
    initTrendLineChart()
    initResolutionPieChart()
  } catch (error) {
    console.error('Error fetching performance trend:', error)
  }
}

const initAgentBarChart = () => {
  const chartDom = document.getElementById('agent-bar-chart')
  if (!chartDom) return
  
  chartRefs.接待量 = echarts.init(chartDom)
  
  const option: EChartsOption = {
    title: {
      text: '客服接待量统计',
      left: 'center'
    },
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
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: agentPerformances.value.map(a => a.agentName),
      axisLabel: {
        interval: 0,
        rotate: 30
      }
    },
    yAxis: {
      type: 'value',
      name: '工单数'
    },
    series: [
      {
        name: '总工单数',
        type: 'bar',
        data: agentPerformances.value.map(a => a.totalTickets),
        itemStyle: {
          color: '#409eff'
        }
      },
      {
        name: '已解决',
        type: 'bar',
        data: agentPerformances.value.map(a => a.resolvedTickets),
        itemStyle: {
          color: '#67c23a'
        }
      }
    ]
  }
  
  chartRefs.接待量.setOption(option)
  window.addEventListener('resize', () => chartRefs.接待量?.resize())
}

const initResponseTimeLineChart = () => {
  const chartDom = document.getElementById('response-time-chart')
  if (!chartDom) return
  
  chartRefs.responseTime = echarts.init(chartDom)
  
  const option: EChartsOption = {
    title: {
      text: '平均响应时间趋势',
      left: 'center'
    },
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
      data: performanceTrend.value.map((t: any) => t.date)
    },
    yAxis: {
      type: 'value',
      name: '分钟'
    },
    series: [
      {
        name: '平均响应时间',
        type: 'line',
        data: performanceTrend.value.map((t: any) => t.avgResponseTime),
        smooth: true,
        itemStyle: {
          color: '#e6a23c'
        },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(230, 162, 60, 0.3)' },
            { offset: 1, color: 'rgba(230, 162, 60, 0.05)' }
          ])
        }
      }
    ]
  }
  
  chartRefs.responseTime.setOption(option)
  window.addEventListener('resize', () => chartRefs.responseTime?.resize())
}

const initSatisfactionRadarChart = () => {
  const chartDom = document.getElementById('satisfaction-radar-chart')
  if (!chartDom) return
  
  chartRefs.satisfaction = echarts.init(chartDom)
  
  const topAgents = agentPerformances.value.slice(0, 5)
  
  const option: EChartsOption = {
    title: {
      text: '客服满意度评分',
      left: 'center'
    },
    tooltip: {
      trigger: 'item'
    },
    radar: {
      indicator: topAgents.map(a => ({ name: a.agentName, max: 5 })),
      radius: '65%'
    },
    series: [
      {
        name: '满意度评分',
        type: 'radar',
        data: [
          {
            value: topAgents.map(a => a.avgRating || a.satisfactionRate / 20),
            name: '平均评分',
            itemStyle: {
              color: '#f56c6c'
            },
            areaStyle: {
              color: 'rgba(245, 108, 108, 0.3)'
            }
          }
        ]
      }
    ]
  }
  
  chartRefs.satisfaction.setOption(option)
  window.addEventListener('resize', () => chartRefs.satisfaction?.resize())
}

const initResolutionPieChart = () => {
  const chartDom = document.getElementById('resolution-pie-chart')
  if (!chartDom) return
  
  chartRefs.resolution = echarts.init(chartDom)
  
  const option: EChartsOption = {
    title: {
      text: '解决率统计',
      left: 'center'
    },
    tooltip: {
      trigger: 'item',
      formatter: '{b}: {c} ({d}%)'
    },
    legend: {
      orient: 'vertical',
      left: 'left'
    },
    series: [
      {
        name: '工单状态',
        type: 'pie',
        radius: '50%',
        data: [
          { value: stats.value.resolvedTickets, name: '已解决' },
          { value: stats.value.totalTickets - stats.value.resolvedTickets, name: '未解决' }
        ],
        emphasis: {
          itemStyle: {
            shadowBlur: 10,
            shadowOffsetX: 0,
            shadowColor: 'rgba(0, 0, 0, 0.5)'
          }
        },
        itemStyle: {
          color: (params: any) => {
            const colors = ['#67c23a', '#909399']
            return colors[params.dataIndex]
          }
        }
      }
    ]
  }
  
  chartRefs.resolution.setOption(option)
  window.addEventListener('resize', () => chartRefs.resolution?.resize())
}

const initTrendLineChart = () => {
  const chartDom = document.getElementById('trend-line-chart')
  if (!chartDom) return
  
  chartRefs.trend = echarts.init(chartDom)
  
  const option: EChartsOption = {
    title: {
      text: '绩效趋势分析',
      left: 'center'
    },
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
      data: performanceTrend.value.map((t: any) => t.date)
    },
    yAxis: [
      {
        type: 'value',
        name: '工单数',
        position: 'left'
      },
      {
        type: 'value',
        name: '满意度%',
        position: 'right',
        max: 100
      }
    ],
    series: [
      {
        name: '总工单数',
        type: 'line',
        data: performanceTrend.value.map((t: any) => t.totalTickets),
        smooth: true,
        itemStyle: {
          color: '#409eff'
        }
      },
      {
        name: '解决率',
        type: 'line',
        yAxisIndex: 1,
        data: performanceTrend.value.map((t: any) => t.resolutionRate),
        smooth: true,
        itemStyle: {
          color: '#67c23a'
        }
      },
      {
        name: '满意度',
        type: 'line',
        yAxisIndex: 1,
        data: performanceTrend.value.map((t: any) => t.satisfactionRate),
        smooth: true,
        itemStyle: {
          color: '#e6a23c'
        }
      }
    ]
  }
  
  chartRefs.trend.setOption(option)
  window.addEventListener('resize', () => chartRefs.trend?.resize())
}

const handlePeriodChange = () => {
  fetchPerformanceStats()
  fetchAgentPerformances()
  fetchPerformanceTrend()
}

const handleExport = async () => {
  exportLoading.value = true
  try {
    const response = await exportPerformance({ period: dateRange.value })
    const blob = new Blob([response.data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `客服绩效报表_${new Date().toISOString().split('T')[0]}.xlsx`
    link.click()
    window.URL.revokeObjectURL(url)
    ElMessage.success('导出成功')
  } catch (error) {
    ElMessage.error('导出失败')
    console.error('Error exporting performance:', error)
  } finally {
    exportLoading.value = false
  }
}

const formatTime = (minutes: number) => {
  if (minutes < 60) {
    return `${minutes.toFixed(1)}分钟`
  }
  return `${(minutes / 60).toFixed(1)}小时`
}

const formatPercent = (value: number) => {
  return `${value.toFixed(1)}%`
}

onMounted(() => {
  loading.value = true
  Promise.all([
    fetchPerformanceStats(),
    fetchAgentPerformances(),
    fetchPerformanceTrend()
  ]).finally(() => {
    loading.value = false
  })
  
  window.addEventListener('beforeunload', () => {
    Object.values(chartRefs).forEach(chart => chart?.dispose())
  })
})
</script>

<template>
  <div class="customer-service-performance" v-loading="loading">
    <div class="header-section">
      <div class="header-title">
        <h2>客服绩效分析</h2>
      </div>
      <div class="header-actions">
        <el-select v-model="dateRange" @change="handlePeriodChange" style="width: 150px">
          <el-option
            v-for="option in periodOptions"
            :key="option.value"
            :label="option.label"
            :value="option.value"
          />
        </el-select>
        <el-button :loading="exportLoading" type="primary" @click="handleExport">
          <i class="fas fa-download"></i>
          导出报表
        </el-button>
      </div>
    </div>

    <div class="stats-section">
      <el-row :gutter="16">
        <el-col :span="4">
          <el-card shadow="hover" class="stat-card">
            <div class="stat-content">
              <div class="stat-icon bg-blue-500/20">
                <i class="fas fa-ticket-alt text-blue-500"></i>
              </div>
              <div class="stat-info">
                <div class="stat-value">{{ stats.totalTickets }}</div>
                <div class="stat-label">总工单数</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="4">
          <el-card shadow="hover" class="stat-card">
            <div class="stat-content">
              <div class="stat-icon bg-green-500/20">
                <i class="fas fa-check-circle text-green-500"></i>
              </div>
              <div class="stat-info">
                <div class="stat-value">{{ stats.resolvedTickets }}</div>
                <div class="stat-label">已解决</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="4">
          <el-card shadow="hover" class="stat-card">
            <div class="stat-content">
              <div class="stat-icon bg-orange-500/20">
                <i class="fas fa-clock text-orange-500"></i>
              </div>
              <div class="stat-info">
                <div class="stat-value">{{ formatTime(stats.avgResponseTime) }}</div>
                <div class="stat-label">平均响应</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="4">
          <el-card shadow="hover" class="stat-card">
            <div class="stat-content">
              <div class="stat-icon bg-purple-500/20">
                <i class="fas fa-hourglass-half text-purple-500"></i>
              </div>
              <div class="stat-info">
                <div class="stat-value">{{ formatTime(stats.avgResolutionTime) }}</div>
                <div class="stat-label">平均解决</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="4">
          <el-card shadow="hover" class="stat-card">
            <div class="stat-content">
              <div class="stat-icon bg-cyan-500/20">
                <i class="fas fa-percentage text-cyan-500"></i>
              </div>
              <div class="stat-info">
                <div class="stat-value">{{ formatPercent(stats.resolutionRate) }}</div>
                <div class="stat-label">解决率</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="4">
          <el-card shadow="hover" class="stat-card">
            <div class="stat-content">
              <div class="stat-icon bg-red-500/20">
                <i class="fas fa-smile text-red-500"></i>
              </div>
              <div class="stat-info">
                <div class="stat-value">{{ formatPercent(stats.satisfactionRate) }}</div>
                <div class="stat-label">满意度</div>
              </div>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </div>

    <div class="charts-section">
      <el-row :gutter="20">
        <el-col :span="12">
          <el-card shadow="hover" class="chart-card">
            <div id="agent-bar-chart" style="height: 300px"></div>
          </el-card>
        </el-col>
        <el-col :span="12">
          <el-card shadow="hover" class="chart-card">
            <div id="resolution-pie-chart" style="height: 300px"></div>
          </el-card>
        </el-col>
      </el-row>

      <el-row :gutter="20" style="margin-top: 20px">
        <el-col :span="12">
          <el-card shadow="hover" class="chart-card">
            <div id="response-time-chart" style="height: 300px"></div>
          </el-card>
        </el-col>
        <el-col :span="12">
          <el-card shadow="hover" class="chart-card">
            <div id="satisfaction-radar-chart" style="height: 300px"></div>
          </el-card>
        </el-col>
      </el-row>

      <el-row style="margin-top: 20px">
        <el-col :span="24">
          <el-card shadow="hover" class="chart-card">
            <div id="trend-line-chart" style="height: 350px"></div>
          </el-card>
        </el-col>
      </el-row>
    </div>

    <el-card shadow="hover" class="table-card" style="margin-top: 20px">
      <template #header>
        <div class="card-header">
          <span class="card-title">客服绩效排名</span>
        </div>
      </template>
      <el-table :data="agentPerformances" style="width: 100%" stripe>
        <el-table-column type="index" label="排名" width="80" />
        <el-table-column prop="agentName" label="客服" width="120" />
        <el-table-column prop="totalTickets" label="总工单数" width="100" align="right" />
        <el-table-column prop="resolvedTickets" label="已解决" width="100" align="right" />
        <el-table-column prop="resolutionRate" label="解决率" width="100" align="right">
          <template #default="{ row }">
            {{ formatPercent(row.resolutionRate) }}
          </template>
        </el-table-column>
        <el-table-column prop="avgResponseTime" label="平均响应" width="100" align="right">
          <template #default="{ row }">
            {{ formatTime(row.avgResponseTime) }}
          </template>
        </el-table-column>
        <el-table-column prop="avgResolutionTime" label="平均解决" width="100" align="right">
          <template #default="{ row }">
            {{ formatTime(row.avgResolutionTime) }}
          </template>
        </el-table-column>
        <el-table-column prop="avgRating" label="平均评分" width="100" align="right">
          <template #default="{ row }">
            {{ (row.avgRating || 0).toFixed(1) }} / 5.0
          </template>
        </el-table-column>
        <el-table-column prop="satisfactionRate" label="满意度" width="100" align="right">
          <template #default="{ row }">
            {{ formatPercent(row.satisfactionRate) }}
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<style scoped>
.customer-service-performance {
  padding: 20px;
}

.header-section {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.header-title h2 {
  margin: 0;
  font-size: 24px;
  color: #333;
}

.header-actions {
  display: flex;
  gap: 12px;
}

.stats-section {
  margin-bottom: 20px;
}

.stat-card {
  border-radius: 8px;
  overflow: hidden;
}

.stat-content {
  display: flex;
  align-items: center;
  gap: 16px;
}

.stat-icon {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.stat-info {
  flex: 1;
}

.stat-value {
  font-size: 24px;
  font-weight: bold;
  color: #333;
  line-height: 1;
  margin-bottom: 4px;
}

.stat-label {
  font-size: 14px;
  color: #999;
}

.charts-section {
  margin-bottom: 20px;
}

.chart-card {
  border-radius: 8px;
  overflow: hidden;
}

.table-card {
  border-radius: 8px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-title {
  font-size: 16px;
  font-weight: 600;
  color: #333;
}

:deep(.el-table th) {
  background-color: #f5f7fa;
  color: #606266;
  font-weight: 600;
}

:deep(.el-table td) {
  text-align: right;
}

:deep(.el-table td:first-child),
:deep(.el-table th:first-child) {
  text-align: center;
}

:deep(.el-table td:nth-child(2)),
:deep(.el-table th:nth-child(2)) {
  text-align: left;
}
</style>

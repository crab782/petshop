<template>
  <div class="app-container">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>API 调用统计</span>
          <el-button type="primary" @click="handleExport">
            <el-icon><Download /></el-icon>
            导出数据
          </el-button>
        </div>
      </template>

      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="应用">
          <el-select v-model="searchForm.applicationId" placeholder="选择应用" clearable>
            <el-option
              v-for="app in applications"
              :key="app.id"
              :label="app.name"
              :value="app.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="时间范围">
          <el-date-picker
            v-model="dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            @change="handleDateChange"
          />
        </el-form-item>
        <el-form-item label="粒度">
          <el-select v-model="searchForm.granularity" placeholder="选择统计粒度">
            <el-option label="小时" value="hour" />
            <el-option label="天" value="day" />
            <el-option label="周" value="week" />
            <el-option label="月" value="month" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">
            <el-icon><Search /></el-icon>
            查询
          </el-button>
        </el-form-item>
      </el-form>

      <el-row :gutter="20" style="margin-bottom: 30px">
        <el-col :span="6">
          <el-statistic title="总调用次数" :value="stats.totalCalls">
            <template #suffix>
              <el-tag type="success" style="margin-left: 10px">
                <el-icon><Top /></el-icon>
                {{ stats.successfulCalls }}
              </el-tag>
            </template>
          </el-statistic>
        </el-col>
        <el-col :span="6">
          <el-statistic title="成功调用" :value="stats.successfulCalls" />
        </el-col>
        <el-col :span="6">
          <el-statistic title="失败调用" :value="stats.failedCalls" />
        </el-col>
        <el-col :span="6">
          <el-statistic title="成功率" :value="stats.successRate" suffix="%" />
        </el-col>
      </el-row>

      <el-row :gutter="20" style="margin-bottom: 30px">
        <el-col :span="12">
          <el-statistic title="平均响应时间" :value="stats.avgResponseTime" suffix="ms" />
        </el-col>
      </el-row>

      <el-row :gutter="20">
        <el-col :span="24">
          <el-card>
            <template #header>
              <span>调用趋势</span>
            </template>
            <div ref="trendChartRef" style="height: 400px"></div>
          </el-card>
        </el-col>
      </el-row>

      <el-row :gutter="20" style="margin-top: 20px">
        <el-col :span="12">
          <el-card>
            <template #header>
              <span>状态码分布</span>
            </template>
            <div ref="statusCodeChartRef" style="height: 300px"></div>
          </el-card>
        </el-col>
        <el-col :span="12">
          <el-card>
            <template #header>
              <span>Top 接口</span>
            </template>
            <div ref="endpointChartRef" style="height: 300px"></div>
          </el-card>
        </el-col>
      </el-row>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { toast } from 'sonner'
import { Search, Download, TrendingUp } from 'lucide-vue-next'
import { getMyApplications, type Application } from '@/api/open-api/application'
import { getApiStats, getApiStatsTrend, getApiStatsByStatusCode, getApiStatsByEndpoint, type ApiStats } from '@/api/open-api/stats'
import * as echarts from 'echarts'

const applications = ref<Application[]>([])
const trendChartRef = ref<HTMLElement>()
const statusCodeChartRef = ref<HTMLElement>()
const endpointChartRef = ref<HTMLElement>()

const searchForm = reactive({
  applicationId: undefined as number | undefined,
  granularity: 'day' as 'hour' | 'day' | 'week' | 'month',
  startTime: '',
  endTime: ''
})

const dateRange = ref<[Date, Date] | null>(null)

const stats = ref<ApiStats>({
  applicationId: 0,
  applicationName: '',
  totalCalls: 0,
  successfulCalls: 0,
  failedCalls: 0,
  successRate: 0,
  avgResponseTime: 0,
  period: ''
})

const fetchApplications = async () => {
  try {
    const data = await getMyApplications({})
    applications.value = data || []
  } catch (error) {
  }
}

const fetchStats = async () => {
  if (!searchForm.startTime || !searchForm.endTime) return

  try {
    const params = {
      ...searchForm,
      startTime: searchForm.startTime,
      endTime: searchForm.endTime
    }
    const data = await getApiStats(params)
    stats.value = data
  } catch (error) {
    ElMessage.error('获取统计数据失败')
  }
}

const fetchTrendData = async () => {
  if (!searchForm.startTime || !searchForm.endTime) return

  try {
    const params = {
      ...searchForm,
      startTime: searchForm.startTime,
      endTime: searchForm.endTime
    }
    const data = await getApiStatsTrend(params)
    renderTrendChart(data)
  } catch (error) {
  }
}

const fetchStatusCodeData = async () => {
  if (!searchForm.startTime || !searchForm.endTime) return

  try {
    const params = {
      ...searchForm,
      startTime: searchForm.startTime,
      endTime: searchForm.endTime
    }
    const data = await getApiStatsByStatusCode(params)
    renderStatusCodeChart(data)
  } catch (error) {
  }
}

const fetchEndpointData = async () => {
  if (!searchForm.startTime || !searchForm.endTime) return

  try {
    const params = {
      ...searchForm,
      startTime: searchForm.startTime,
      endTime: searchForm.endTime
    }
    const data = await getApiStatsByEndpoint(params)
    renderEndpointChart(data)
  } catch (error) {
  }
}

const renderTrendChart = (data: any[]) => {
  if (!trendChartRef.value) return

  const chart = echarts.init(trendChartRef.value)
  const option = {
    tooltip: {
      trigger: 'axis'
    },
    legend: {
      data: ['调用次数', '成功率']
    },
    xAxis: {
      type: 'category',
      data: data.map(item => item.date)
    },
    yAxis: [
      {
        type: 'value',
        name: '调用次数'
      },
      {
        type: 'value',
        name: '成功率 (%)',
        min: 0,
        max: 100
      }
    ],
    series: [
      {
        name: '调用次数',
        type: 'bar',
        data: data.map(item => item.calls)
      },
      {
        name: '成功率',
        type: 'line',
        yAxisIndex: 1,
        data: data.map(item => item.successRate)
      }
    ]
  }
  chart.setOption(option)
}

const renderStatusCodeChart = (data: any[]) => {
  if (!statusCodeChartRef.value) return

  const chart = echarts.init(statusCodeChartRef.value)
  const option = {
    tooltip: {
      trigger: 'item'
    },
    legend: {
      orient: 'vertical',
      left: 'left'
    },
    series: [
      {
        name: '状态码分布',
        type: 'pie',
        radius: '50%',
        data: data.map(item => ({
          name: item.statusCode.toString(),
          value: item.count
        })),
        emphasis: {
          itemStyle: {
            shadowBlur: 10,
            shadowOffsetX: 0,
            shadowColor: 'rgba(0, 0, 0, 0.5)'
          }
        }
      }
    ]
  }
  chart.setOption(option)
}

const renderEndpointChart = (data: any[]) => {
  if (!endpointChartRef.value) return

  const chart = echarts.init(endpointChartRef.value)
  const top5 = data.sort((a, b) => b.calls - a.calls).slice(0, 5)
  
  const option = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      }
    },
    xAxis: {
      type: 'value'
    },
    yAxis: {
      type: 'category',
      data: top5.map(item => `${item.method} ${item.endpoint}`)
    },
    series: [
      {
        name: '调用次数',
        type: 'bar',
        data: top5.map(item => item.calls)
      }
    ]
  }
  chart.setOption(option)
}

const handleSearch = () => {
  fetchStats()
  fetchTrendData()
  fetchStatusCodeData()
  fetchEndpointData()
}

const handleDateChange = (value: [Date, Date] | null) => {
  if (value) {
    searchForm.startTime = value[0].toISOString()
    searchForm.endTime = value[1].toISOString()
  }
}

const handleExport = () => {
  ElMessage.info('导出功能开发中')
}

onMounted(() => {
  fetchApplications()
  
  const now = new Date()
  const monthAgo = new Date()
  monthAgo.setMonth(monthAgo.getMonth() - 1)
  dateRange.value = [monthAgo, now]
  searchForm.startTime = monthAgo.toISOString()
  searchForm.endTime = now.toISOString()
  
  handleSearch()
  
  window.addEventListener('resize', () => {
    if (trendChartRef.value) {
      echarts.getInstanceByDom(trendChartRef.value)?.resize()
    }
    if (statusCodeChartRef.value) {
      echarts.getInstanceByDom(statusCodeChartRef.value)?.resize()
    }
    if (endpointChartRef.value) {
      echarts.getInstanceByDom(endpointChartRef.value)?.resize()
    }
  })
})
</script>

<style scoped>
.app-container {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.search-form {
  margin-bottom: 20px;
}
</style>

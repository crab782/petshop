<script setup lang="ts">
import { ref, reactive, onMounted, onBeforeUnmount } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Download, Refresh, Calendar, TrendCharts, PieChart, BarChart } from '@element-plus/icons-vue'
import type { EChartsOption } from 'echarts'
import VChart from 'vue-echarts'
import {
  getAppointmentOverview,
  getAppointmentTrend,
  getAppointmentMonitors
} from '@/api/pms/appointment-control'

// 统计数据
const overviewData = reactive({
  totalAppointments: 0,
  pendingConfirm: 0,
  completed: 0,
  cancelled: 0,
  completionRate: 0,
  cancellationRate: 0,
  revenue: 0
})

// 时间范围选择
const dateRange = ref<[Date, Date]>([
  new Date(new Date().setDate(new Date().getDate() - 30)),
  new Date()
])

// 时间单位
const timeUnit = ref<'day' | 'week' | 'month'>('day')

// 加载状态
const loading = ref(false)
const chartLoading = ref(false)

// 趋势图表数据
const trendChartData = ref<EChartsOption>({
  title: {
    text: '预约趋势分析',
    left: 'center'
  },
  tooltip: {
    trigger: 'axis',
    axisPointer: {
      type: 'shadow'
    }
  },
  legend: {
    data: ['预约总数', '已完成', '已取消', '待确认'],
    top: '10%'
  },
  grid: {
    left: '3%',
    right: '4%',
    bottom: '3%',
    top: '20%',
    containLabel: true
  },
  xAxis: {
    type: 'category',
    data: [] as string[],
    axisLabel: {
      rotate: 45
    }
  },
  yAxis: {
    type: 'value'
  },
  series: [
    {
      name: '预约总数',
      type: 'line',
      smooth: true,
      data: [] as number[],
      itemStyle: {
        color: '#409EFF'
      }
    },
    {
      name: '已完成',
      type: 'line',
      smooth: true,
      data: [] as number[],
      itemStyle: {
        color: '#67C23A'
      }
    },
    {
      name: '已取消',
      type: 'line',
      smooth: true,
      data: [] as number[],
      itemStyle: {
        color: '#F56C6C'
      }
    },
    {
      name: '待确认',
      type: 'line',
      smooth: true,
      data: [] as number[],
      itemStyle: {
        color: '#E6A23C'
      }
    }
  ]
})

// 预约类型分布饼图
const typePieChartData = ref<EChartsOption>({
  title: {
    text: '预约类型分布',
    left: 'center'
  },
  tooltip: {
    trigger: 'item',
    formatter: '{a} <br/>{b}: {c} ({d}%)'
  },
  legend: {
    orient: 'vertical',
    left: 'left',
    top: 'middle'
  },
  series: [
    {
      name: '预约类型',
      type: 'pie',
      radius: '60%',
      data: [
        { value: 0, name: '服务预约' },
        { value: 0, name: '商品预约' },
        { value: 0, name: '医疗预约' },
        { value: 0, name: '美容预约' }
      ] as Array<{ value: number; name: string }>,
      emphasis: {
        itemStyle: {
          shadowBlur: 10,
          shadowOffsetX: 0,
          shadowColor: 'rgba(0, 0, 0, 0.5)'
        }
      },
      itemStyle: {
        color: (params: any) => {
          const colors = ['#409EFF', '#67C23A', '#F56C6C', '#E6A23C']
          return colors[params.dataIndex % colors.length]
        }
      }
    }
  ]
})

// 商家预约排名柱状图
const merchantRankChartData = ref<EChartsOption>({
  title: {
    text: '商家预约排名 TOP10',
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
    top: '15%',
    containLabel: true
  },
  xAxis: {
    type: 'value'
  },
  yAxis: {
    type: 'category',
    data: [] as string[],
    axisLabel: {
      interval: 0,
      rotate: 0
    }
  },
  series: [
    {
      name: '预约数量',
      type: 'bar',
      data: [] as number[],
      itemStyle: {
        color: new echarts.graphic.LinearGradient(0, 0, 1, 0, [
          { offset: 0, color: '#83bff6' },
          { offset: 0.5, color: '#188df0' },
          { offset: 1, color: '#188df0' }
        ])
      },
      label: {
        show: true,
        position: 'right'
      }
    }
  ]
})

// 格式化日期
const formatDate = (date: Date): string => {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

// 格式化数字（带千分位）
const formatNumber = (num: number): string => {
  return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')
}

// 格式化金额
const formatCurrency = (amount: number): string => {
  return `¥${amount.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`
}

// 加载概览数据
const loadOverviewData = async () => {
  loading.value = true
  try {
    const params = {
      startDate: formatDate(dateRange.value[0]),
      endDate: formatDate(dateRange.value[1])
    }
    const res = await getAppointmentOverview(params)
    if (res.code === 200 && res.data) {
      overviewData.totalAppointments = res.data.totalMonth
      overviewData.pendingConfirm = res.data.pendingMonth
      overviewData.completed = res.data.completedMonth
      overviewData.cancelled = res.data.cancelledMonth
      overviewData.completionRate = res.data.completionRate
      overviewData.cancellationRate = res.data.cancellationRate
      overviewData.revenue = res.data.revenueMonth
    }
  } catch (error) {
    ElMessage.error('加载概览数据失败')
    console.error('加载概览数据失败:', error)
  } finally {
    loading.value = false
  }
}

// 加载趋势数据
const loadTrendData = async () => {
  chartLoading.value = true
  try {
    const params = {
      startDate: formatDate(dateRange.value[0]),
      endDate: formatDate(dateRange.value[1]),
      timeUnit: timeUnit.value
    }
    const res = await getAppointmentTrend(params)
    if (res.code === 200 && res.data) {
      const dates = res.data.map(item => item.date)
      const totals = res.data.map(item => item.total)
      const completed = res.data.map(item => item.completed)
      const cancelled = res.data.map(item => item.cancelled)
      const pending = res.data.map(item => item.pending)

      trendChartData.value.xAxis!.data = dates
      trendChartData.value.series![0].data = totals
      trendChartData.value.series![1].data = completed
      trendChartData.value.series![2].data = cancelled
      trendChartData.value.series![3].data = pending
    }
  } catch (error) {
    ElMessage.error('加载趋势数据失败')
    console.error('加载趋势数据失败:', error)
  } finally {
    chartLoading.value = false
  }
}

// 加载商家排名数据
const loadMerchantRankData = async () => {
  try {
    const res = await getAppointmentMonitors({
      page: 1,
      pageSize: 10
    })
    if (res.code === 200 && res.data) {
      const merchants = res.data
        .sort((a, b) => b.totalAppointments - a.totalAppointments)
        .slice(0, 10)

      merchantRankChartData.value.yAxis!.data = merchants.map(m => m.merchantName)
      merchantRankChartData.value.series![0].data = merchants.map(m => m.totalAppointments)
    }
  } catch (error) {
    ElMessage.error('加载商家排名数据失败')
    console.error('加载商家排名数据失败:', error)
  }
}

// 加载预约类型分布数据
const loadTypeDistributionData = async () => {
  try {
    // 模拟数据，实际应从 API 获取
    const typeData = [
      { value: 120, name: '服务预约' },
      { value: 80, name: '商品预约' },
      { value: 60, name: '医疗预约' },
      { value: 40, name: '美容预约' }
    ]
    typePieChartData.value.series![0].data = typeData
  } catch (error) {
    console.error('加载类型分布数据失败:', error)
  }
}

// 刷新所有数据
const refreshAllData = () => {
  loadOverviewData()
  loadTrendData()
  loadMerchantRankData()
  loadTypeDistributionData()
  ElMessage.success('数据已刷新')
}

// 导出 Excel
const exportToExcel = () => {
  ElMessageBox.confirm('确定要导出当前数据为 Excel 吗？', '导出确认', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'info'
  }).then(() => {
    // 模拟导出，实际应调用后端导出接口
    setTimeout(() => {
      ElMessage.success('导出成功')
    }, 1000)
  }).catch(() => {
    // 取消导出
  })
}

// 时间范围变化处理
const onDateRangeChange = () => {
  loadOverviewData()
  loadTrendData()
}

// 时间单位变化处理
const onTimeUnitChange = () => {
  loadTrendData()
}

onMounted(() => {
  loadOverviewData()
  loadTrendData()
  loadMerchantRankData()
  loadTypeDistributionData()
})
</script>

<template>
  <div class="appointment-overview">
    <!-- 页面头部 -->
    <div class="page-header">
      <div class="header-left">
        <h2>预约数据汇总</h2>
        <p>PMS 系统 - 预约全局数据概览与分析</p>
      </div>
      <div class="header-right">
        <el-date-picker
          v-model="dateRange"
          type="daterange"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          value-format="YYYY-MM-DD"
          @change="onDateRangeChange"
          :disabled="loading"
        />
        <el-select
          v-model="timeUnit"
          placeholder="时间单位"
          style="width: 100px; margin-left: 10px"
          @change="onTimeUnitChange"
          :disabled="loading"
        >
          <el-option label="按日" value="day" />
          <el-option label="按周" value="week" />
          <el-option label="按月" value="month" />
        </el-select>
        <el-button
          type="primary"
          :icon="Refresh"
          :loading="loading"
          @click="refreshAllData"
          style="margin-left: 10px"
        >
          刷新
        </el-button>
        <el-button
          type="success"
          :icon="Download"
          @click="exportToExcel"
          style="margin-left: 10px"
        >
          导出
        </el-button>
      </div>
    </div>

    <!-- 数据概览卡片 -->
    <el-row :gutter="20" class="stats-row">
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card total-card">
          <div class="stat-icon">
            <el-icon :size="40"><Calendar /></el-icon>
          </div>
          <div class="stat-content">
            <div class="stat-title">总预约数</div>
            <div class="stat-value">{{ formatNumber(overviewData.totalAppointments) }}</div>
            <div class="stat-detail">
              <span>待确认：{{ formatNumber(overviewData.pendingConfirm) }}</span>
            </div>
          </div>
        </el-card>
      </el-col>

      <el-col :span="6">
        <el-card shadow="hover" class="stat-card completed-card">
          <div class="stat-icon">
            <el-icon :size="40"><TrendCharts /></el-icon>
          </div>
          <div class="stat-content">
            <div class="stat-title">已完成</div>
            <div class="stat-value">{{ formatNumber(overviewData.completed) }}</div>
            <div class="stat-detail">
              <span>完成率：{{ overviewData.completionRate.toFixed(2) }}%</span>
            </div>
          </div>
        </el-card>
      </el-col>

      <el-col :span="6">
        <el-card shadow="hover" class="stat-card cancelled-card">
          <div class="stat-icon">
            <el-icon :size="40"><PieChart /></el-icon>
          </div>
          <div class="stat-content">
            <div class="stat-title">已取消</div>
            <div class="stat-value">{{ formatNumber(overviewData.cancelled) }}</div>
            <div class="stat-detail">
              <span>取消率：{{ overviewData.cancellationRate.toFixed(2) }}%</span>
            </div>
          </div>
        </el-card>
      </el-col>

      <el-col :span="6">
        <el-card shadow="hover" class="stat-card revenue-card">
          <div class="stat-icon">
            <el-icon :size="40"><BarChart /></el-icon>
          </div>
          <div class="stat-content">
            <div class="stat-title">营收总额</div>
            <div class="stat-value">{{ formatCurrency(overviewData.revenue) }}</div>
            <div class="stat-detail">
              <span>统计周期内</span>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 图表区域 -->
    <el-row :gutter="20" class="charts-row">
      <!-- 预约趋势图 -->
      <el-col :span="24">
        <el-card shadow="always">
          <template #header>
            <div class="card-header">
              <el-icon><TrendCharts /></el-icon>
              <span>预约趋势分析</span>
            </div>
          </template>
          <v-chart
            :option="trendChartData"
            :loading="chartLoading"
            autoresize
            style="height: 400px"
          />
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" class="charts-row">
      <!-- 预约类型分布 -->
      <el-col :span="12">
        <el-card shadow="always">
          <template #header>
            <div class="card-header">
              <el-icon><PieChart /></el-icon>
              <span>预约类型分布</span>
            </div>
          </template>
          <v-chart
            :option="typePieChartData"
            :loading="chartLoading"
            autoresize
            style="height: 350px"
          />
        </el-card>
      </el-col>

      <!-- 商家预约排名 -->
      <el-col :span="12">
        <el-card shadow="always">
          <template #header>
            <div class="card-header">
              <el-icon><BarChart /></el-icon>
              <span>商家预约排名</span>
            </div>
          </template>
          <v-chart
            :option="merchantRankChartData"
            :loading="chartLoading"
            autoresize
            style="height: 350px"
          />
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<style scoped lang="scss">
.appointment-overview {
  padding: 20px;

  .page-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;

    .header-left {
      h2 {
        margin: 0 0 5px 0;
        font-size: 24px;
        color: #303133;
      }

      p {
        margin: 0;
        color: #909399;
        font-size: 14px;
      }
    }

    .header-right {
      display: flex;
      align-items: center;
    }
  }

  .stats-row {
    margin-bottom: 20px;

    .stat-card {
      display: flex;
      align-items: center;
      padding: 20px;
      border-radius: 8px;
      transition: all 0.3s;

      &:hover {
        transform: translateY(-5px);
        box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
      }

      .stat-icon {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 80px;
        height: 80px;
        border-radius: 50%;
        margin-right: 20px;
      }

      .stat-content {
        flex: 1;

        .stat-title {
          font-size: 14px;
          color: #909399;
          margin-bottom: 8px;
        }

        .stat-value {
          font-size: 32px;
          font-weight: bold;
          color: #303133;
          margin-bottom: 8px;
        }

        .stat-detail {
          display: flex;
          gap: 15px;
          font-size: 12px;
          color: #909399;
        }
      }
    }

    .total-card .stat-icon {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
    }

    .completed-card .stat-icon {
      background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);
      color: white;
    }

    .cancelled-card .stat-icon {
      background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
      color: white;
    }

    .revenue-card .stat-icon {
      background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
      color: white;
    }
  }

  .charts-row {
    margin-bottom: 20px;

    .card-header {
      display: flex;
      align-items: center;
      gap: 8px;
      font-weight: bold;
      font-size: 16px;
    }
  }
}
</style>

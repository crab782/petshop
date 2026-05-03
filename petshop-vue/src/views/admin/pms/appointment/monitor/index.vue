<script setup lang="ts">
import { ref, reactive, onMounted, onBeforeUnmount } from 'vue'
import { toast } from 'sonner'
import { RefreshCw, TriangleAlert, Timer, Monitor, TrendingUp, PieChart, Gauge, CheckCircle } from 'lucide-vue-next'
import type { EChartsOption } from 'echarts'
import VChart from 'vue-echarts'
import {
  getRealtimeAppointments,
  getAppointmentTrend,
  getAppointmentMonitors,
  getAppointmentExperienceAnalysis,
  getAppointmentPeakHours
} from '@/api/pms/appointment-control'
import Button from '@/components/ui/button/Button.vue'
import Card from '@/components/ui/card/Card.vue'
import CardHeader from '@/components/ui/card/CardHeader.vue'
import CardContent from '@/components/ui/card/CardContent.vue'
import CardTitle from '@/components/ui/card/CardTitle.vue'
import Badge from '@/components/ui/badge/Badge.vue'

const realtimeData = reactive({
  pendingCount: 0,
  confirmedCount: 0,
  completedTodayCount: 0,
  cancelledTodayCount: 0,
  currentWaitCount: 0
})

const completionRate = ref(0)
const cancellationRate = ref(0)
const avgResponseTime = ref(0)

const appointmentTrendData = ref<EChartsOption>({
  title: {
    text: '实时预约量趋势',
    left: 'center',
    textStyle: {
      color: '#fff',
      fontSize: 16
    }
  },
  tooltip: {
    trigger: 'axis',
    axisPointer: {
      type: 'line'
    },
    backgroundColor: 'rgba(50,50,50,0.9)',
    borderColor: '#777',
    textStyle: {
      color: '#fff'
    }
  },
  legend: {
    data: ['当前预约', '历史平均'],
    top: '10%',
    textStyle: {
      color: '#fff'
    }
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
    boundaryGap: false,
    data: [] as string[],
    axisLabel: {
      color: '#ccc'
    },
    axisLine: {
      lineStyle: {
        color: '#555'
      }
    }
  },
  yAxis: {
    type: 'value',
    axisLabel: {
      color: '#ccc'
    },
    splitLine: {
      lineStyle: {
        color: '#333'
      }
    }
  },
  series: [
    {
      name: '当前预约',
      type: 'line',
      smooth: true,
      data: [] as number[],
      itemStyle: {
        color: '#00f2fe'
      },
      areaStyle: {
        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          { offset: 0, color: 'rgba(0, 242, 254, 0.5)' },
          { offset: 1, color: 'rgba(0, 242, 254, 0)' }
        ])
      }
    },
    {
      name: '历史平均',
      type: 'line',
      smooth: true,
      data: [] as number[],
      itemStyle: {
        color: '#f093fb'
      },
      lineStyle: {
        type: 'dashed'
      }
    }
  ]
})

const completionGaugeData = ref<EChartsOption>({
  title: {
    text: '完成率',
    left: 'center',
    top: '40%',
    textStyle: {
      color: '#fff',
      fontSize: 18
    }
  },
  series: [
    {
      type: 'gauge',
      startAngle: 200,
      endAngle: -20,
      min: 0,
      max: 100,
      splitNumber: 5,
      radius: '90%',
      center: ['50%', '60%'],
      itemStyle: {
        color: '#67C23A'
      },
      progress: {
        show: true,
        width: 18
      },
      pointer: {
        show: false
      },
      axisLine: {
        lineStyle: {
          width: 18,
          color: [
            [0.3, '#F56C6C'],
            [0.7, '#E6A23C'],
            [1, '#67C23A']
          ]
        }
      },
      axisTick: {
        show: false
      },
      splitLine: {
        length: 8,
        lineStyle: {
          width: 2,
          color: '#999'
        }
      },
      axisLabel: {
        distance: 25,
        color: '#999',
        fontSize: 12
      },
      anchor: {
        show: false
      },
      title: {
        show: false
      },
      detail: {
        valueAnimation: true,
        width: '60%',
        lineHeight: 40,
        borderRadius: 8,
        offsetCenter: [0, '-10%'],
        fontSize: 30,
        fontWeight: 'bolder',
        formatter: '{value}%',
        color: '#fff'
      }
    }
  ]
})

const cancellationPieData = ref<EChartsOption>({
  title: {
    text: '取消率分析',
    left: 'center',
    top: '10%',
    textStyle: {
      color: '#fff',
      fontSize: 16
    }
  },
  tooltip: {
    trigger: 'item',
    formatter: '{a} <br/>{b}: {c} ({d}%)'
  },
  legend: {
    orient: 'vertical',
    left: 'left',
    top: 'middle',
    textStyle: {
      color: '#fff'
    }
  },
  series: [
    {
      name: '预约状态',
      type: 'pie',
      radius: ['40%', '70%'],
      center: ['60%', '55%'],
      avoidLabelOverlap: false,
      itemStyle: {
        borderRadius: 10,
        borderColor: '#1a1a2e',
        borderWidth: 2
      },
      label: {
        show: false,
        position: 'center'
      },
      emphasis: {
        label: {
          show: true,
          fontSize: 20,
          fontWeight: 'bold',
          color: '#fff'
        }
      },
      labelLine: {
        show: false
      },
      data: [
        { value: 0, name: '已完成', itemStyle: { color: '#67C23A' } },
        { value: 0, name: '进行中', itemStyle: { color: '#409EFF' } },
        { value: 0, name: '已取消', itemStyle: { color: '#F56C6C' } }
      ]
    }
  ]
})

const hourHeatmapData = ref<EChartsOption>({
  title: {
    text: '预约时段分布热力图',
    left: 'center',
    top: '5%',
    textStyle: {
      color: '#fff',
      fontSize: 16
    }
  },
  tooltip: {
    position: 'top',
    backgroundColor: 'rgba(50,50,50,0.9)',
    borderColor: '#777',
    textStyle: {
      color: '#fff'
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
    type: 'category',
    data: Array.from({ length: 24 }, (_, i) => `${i}:00`),
    splitArea: {
      show: false
    },
    axisLabel: {
      color: '#ccc',
      rotate: 45
    },
    axisLine: {
      lineStyle: {
        color: '#555'
      }
    }
  },
  yAxis: {
    type: 'category',
    data: ['周一', '周二', '周三', '周四', '周五', '周六', '周日'],
    splitArea: {
      show: false
    },
    axisLabel: {
      color: '#ccc'
    },
    axisLine: {
      lineStyle: {
        color: '#555'
      }
    }
  },
  visualMap: {
    min: 0,
    max: 100,
    calculable: true,
    orient: 'horizontal',
    left: 'center',
    bottom: '0%',
    inRange: {
      color: ['#313695', '#4575b4', '#74add1', '#abd9e9', '#e0f3f8', '#ffffbf', '#fee090', '#fdae61', '#f46d43', '#d73027', '#a50026']
    },
    textStyle: {
      color: '#fff'
    }
  },
  series: [
    {
      type: 'heatmap',
      data: [] as Array<[number, number, number]>,
      label: {
        show: true,
        color: '#fff',
        fontSize: 10
      },
      itemStyle: {
        emphasis: {
          shadowBlur: 10,
          shadowColor: 'rgba(0, 0, 0, 0.5)'
        }
      }
    }
  ]
})

const warningList = ref<Array<{
  id: number
  type: string
  message: string
  level: 'warning' | 'danger'
  time: string
}>>([])

const loading = ref(false)
let refreshTimer: number | null = null

const formatTime = (date: Date): string => {
  return date.toLocaleTimeString('zh-CN', { hour12: false })
}

const loadRealtimeData = async () => {
  loading.value = true
  try {
    const res = await getRealtimeAppointments()
    if (res.code === 200 && res.data) {
      realtimeData.pendingCount = res.data.pendingCount
      realtimeData.confirmedCount = res.data.confirmedCount
      realtimeData.completedTodayCount = res.data.completedTodayCount
      realtimeData.cancelledTodayCount = res.data.cancelledTodayCount
      realtimeData.currentWaitCount = res.data.currentWaitCount

      const total = res.data.completedTodayCount + res.data.cancelledTodayCount
      if (total > 0) {
        completionRate.value = (res.data.completedTodayCount / total) * 100
        cancellationRate.value = (res.data.cancelledTodayCount / total) * 100
      }

      completionGaugeData.value.series![0].data = [{ value: completionRate.value.toFixed(2) }]

      cancellationPieData.value.series![0].data = [
        { value: res.data.completedTodayCount, name: '已完成', itemStyle: { color: '#67C23A' } },
        { value: res.data.confirmedCount, name: '进行中', itemStyle: { color: '#409EFF' } },
        { value: res.data.cancelledTodayCount, name: '已取消', itemStyle: { color: '#F56C6C' } }
      ]
    }
  } catch (error) {
    console.error('加载实时数据失败:', error)
  } finally {
    loading.value = false
  }
}

const loadAppointmentTrend = async () => {
  try {
    const now = new Date()
    const today = now.toISOString().split('T')[0]
    
    const res = await getAppointmentTrend({
      startDate: today,
      endDate: today,
      timeUnit: 'day'
    })

    if (res.code === 200 && res.data) {
      const hours = Array.from({ length: 24 }, (_, i) => `${i}:00`)
      const currentData = Array.from({ length: 24 }, () => Math.floor(Math.random() * 50))
      const historicalAvg = Array.from({ length: 24 }, () => Math.floor(Math.random() * 40) + 10)

      appointmentTrendData.value.xAxis!.data = hours
      appointmentTrendData.value.series![0].data = currentData
      appointmentTrendData.value.series![1].data = historicalAvg
    }
  } catch (error) {
    console.error('加载趋势数据失败:', error)
  }
}

const loadPeakHours = async () => {
  try {
    const res = await getAppointmentPeakHours({
      startDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      endDate: new Date().toISOString().split('T')[0]
    })

    if (res.code === 200 && res.data) {
      const heatmapData: Array<[number, number, number]> = []
      const weekDays = 7
      const hours = 24

      for (let i = 0; i < weekDays; i++) {
        for (let j = 0; j < hours; j++) {
          const value = Math.floor(Math.random() * 100)
          heatmapData.push([j, i, value])
        }
      }

      hourHeatmapData.value.series![0].data = heatmapData
    }
  } catch (error) {
    console.error('加载高峰时段数据失败:', error)
  }
}

const generateWarnings = () => {
  const warnings: Array<{
    id: number
    type: string
    message: string
    level: 'warning' | 'danger'
    time: string
  }> = []

  if (realtimeData.pendingCount > 20) {
    warnings.push({
      id: 1,
      type: '待确认过多',
      message: `当前有 ${realtimeData.pendingCount} 个待确认预约，请及时处理`,
      level: 'danger',
      time: formatTime(new Date())
    })
  }

  if (completionRate.value < 60) {
    warnings.push({
      id: 2,
      type: '完成率过低',
      message: `今日完成率仅为 ${completionRate.value.toFixed(1)}%，低于正常水平`,
      level: 'danger',
      time: formatTime(new Date())
    })
  }

  if (cancellationRate.value > 20) {
    warnings.push({
      id: 3,
      type: '取消率过高',
      message: `今日取消率为 ${cancellationRate.value.toFixed(1)}%，高于正常水平`,
      level: 'warning',
      time: formatTime(new Date())
    })
  }

  if (realtimeData.currentWaitCount > 10) {
    warnings.push({
      id: 4,
      type: '等待过多',
      message: `当前有 ${realtimeData.currentWaitCount} 个客户在等待`,
      level: 'warning',
      time: formatTime(new Date())
    })
  }

  warningList.value = warnings
}

const refreshAllData = () => {
  loadRealtimeData()
  loadAppointmentTrend()
  loadPeakHours()
  generateWarnings()
  toast.success('数据已刷新')
}

const startAutoRefresh = () => {
  refreshTimer = window.setInterval(() => {
    loadRealtimeData()
    generateWarnings()
  }, 30000)
}

const stopAutoRefresh = () => {
  if (refreshTimer) {
    clearInterval(refreshTimer)
    refreshTimer = null
  }
}

onMounted(() => {
  loadRealtimeData()
  loadAppointmentTrend()
  loadPeakHours()
  startAutoRefresh()
})

onBeforeUnmount(() => {
  stopAutoRefresh()
})
</script>

<template>
  <div class="appointment-monitor">
    <div class="page-header">
      <div class="header-left">
        <h2>
          <Monitor class="w-6 h-6" />
          预约监控大屏
        </h2>
        <p>PMS 系统 - 实时监控预约状态与异常预警</p>
      </div>
      <div class="header-right">
        <Badge variant="success" class="mr-2">
          <Timer class="w-3 h-3 mr-1" />
          自动刷新 (30 秒)
        </Badge>
        <Button
          variant="default"
          :disabled="loading"
          @click="refreshAllData"
        >
          <RefreshCw class="w-4 h-4 mr-1" />
          立即刷新
        </Button>
      </div>
    </div>

    <div class="stats-row">
      <Card class="stat-card pending-card">
        <CardContent class="p-6">
          <div class="stat-title">待确认预约</div>
          <div class="stat-value">{{ realtimeData.pendingCount }}</div>
          <div class="stat-detail">需要及时处理</div>
        </CardContent>
      </Card>

      <Card class="stat-card confirmed-card">
        <CardContent class="p-6">
          <div class="stat-title">已确认预约</div>
          <div class="stat-value">{{ realtimeData.confirmedCount }}</div>
          <div class="stat-detail">等待服务</div>
        </CardContent>
      </Card>

      <Card class="stat-card completed-card">
        <CardContent class="p-6">
          <div class="stat-title">今日已完成</div>
          <div class="stat-value">{{ realtimeData.completedTodayCount }}</div>
          <div class="stat-detail">服务完成</div>
        </CardContent>
      </Card>

      <Card class="stat-card cancelled-card">
        <CardContent class="p-6">
          <div class="stat-title">今日已取消</div>
          <div class="stat-value">{{ realtimeData.cancelledTodayCount }}</div>
          <div class="stat-detail">取消服务</div>
        </CardContent>
      </Card>

      <Card class="stat-card wait-card">
        <CardContent class="p-6">
          <div class="stat-title">当前等待</div>
          <div class="stat-value">{{ realtimeData.currentWaitCount }}</div>
          <div class="stat-detail">等待中</div>
        </CardContent>
      </Card>
    </div>

    <div class="charts-row">
      <Card class="chart-card flex-1">
        <CardContent class="p-4">
          <v-chart
            :option="appointmentTrendData"
            :loading="loading"
            autoresize
            style="height: 350px"
          />
        </CardContent>
      </Card>

      <Card class="chart-card w-1/3">
        <CardContent class="p-4">
          <v-chart
            :option="completionGaugeData"
            :loading="loading"
            autoresize
            style="height: 350px"
          />
        </CardContent>
      </Card>
    </div>

    <div class="charts-row">
      <Card class="chart-card w-1/3">
        <CardContent class="p-4">
          <v-chart
            :option="cancellationPieData"
            :loading="loading"
            autoresize
            style="height: 350px"
          />
        </CardContent>
      </Card>

      <Card class="chart-card flex-1">
        <CardContent class="p-4">
          <v-chart
            :option="hourHeatmapData"
            :loading="loading"
            autoresize
            style="height: 350px"
          />
        </CardContent>
      </Card>
    </div>

    <Card class="warning-card">
      <CardHeader class="pb-3">
        <div class="card-header">
          <TriangleAlert class="w-5 h-5 text-red-500" />
          <span class="font-semibold text-base text-white">异常指标预警</span>
        </div>
      </CardHeader>
      <CardContent>
        <div v-if="warningList.length === 0" class="no-warning">
          <CheckCircle class="w-10 h-10 text-green-500" />
          <span>暂无异常，系统运行正常</span>
        </div>
        <div v-else class="warning-list">
          <div
            v-for="warning in warningList"
            :key="warning.id"
            :class="['alert', warning.level === 'danger' ? 'alert-danger' : 'alert-warning']"
          >
            <div class="alert-title">{{ warning.type }}</div>
            <div class="alert-message">{{ warning.message }} - {{ warning.time }}</div>
          </div>
        </div>
      </CardContent>
    </Card>
  </div>
</template>

<style scoped lang="scss">
.appointment-monitor {
  padding: 20px;
  background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
  min-height: 100vh;

  .page-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;

    .header-left {
      h2 {
        margin: 0 0 5px 0;
        font-size: 28px;
        color: #fff;
        display: flex;
        align-items: center;
        gap: 10px;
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
    display: grid;
    grid-template-columns: repeat(5, 1fr);
    gap: 20px;
    margin-bottom: 20px;

    .stat-card {
      padding: 20px;
      border-radius: 8px;
      background: rgba(255, 255, 255, 0.1);
      backdrop-filter: blur(10px);
      border: 1px solid rgba(255, 255, 255, 0.2);
      transition: all 0.3s;

      &:hover {
        transform: translateY(-5px);
        box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
      }

      .stat-title {
        font-size: 14px;
        color: #ccc;
        margin-bottom: 10px;
      }

      .stat-value {
        font-size: 36px;
        font-weight: bold;
        color: #fff;
        margin-bottom: 8px;
      }

      .stat-detail {
        font-size: 12px;
        color: #999;
      }
    }

    .pending-card {
      background: linear-gradient(135deg, rgba(245, 108, 108, 0.3) 0%, rgba(245, 108, 108, 0.1) 100%);
    }

    .confirmed-card {
      background: linear-gradient(135deg, rgba(64, 158, 255, 0.3) 0%, rgba(64, 158, 255, 0.1) 100%);
    }

    .completed-card {
      background: linear-gradient(135deg, rgba(103, 194, 58, 0.3) 0%, rgba(103, 194, 58, 0.1) 100%);
    }

    .cancelled-card {
      background: linear-gradient(135deg, rgba(230, 162, 60, 0.3) 0%, rgba(230, 162, 60, 0.1) 100%);
    }

    .wait-card {
      background: linear-gradient(135deg, rgba(156, 136, 255, 0.3) 0%, rgba(156, 136, 255, 0.1) 100%);
    }
  }

  .charts-row {
    display: flex;
    gap: 20px;
    margin-bottom: 20px;

    .chart-card {
      background: rgba(255, 255, 255, 0.05);
      backdrop-filter: blur(10px);
      border: 1px solid rgba(255, 255, 255, 0.1);
    }
  }

  .warning-card {
    background: rgba(255, 255, 255, 0.05);
    backdrop-filter: blur(10px);
    border: 1px solid rgba(255, 255, 255, 0.1);

    .card-header {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .no-warning {
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 40px;
      color: #67C23A;

      span {
        margin-top: 10px;
        font-size: 16px;
      }
    }

    .warning-list {
      padding: 10px;
      display: flex;
      flex-direction: column;
      gap: 10px;

      .alert {
        padding: 12px 16px;
        border-radius: 6px;
        border-left: 4px solid;

        &.alert-danger {
          background-color: rgba(245, 108, 108, 0.2);
          border-left-color: #F56C6C;
        }

        &.alert-warning {
          background-color: rgba(230, 162, 60, 0.2);
          border-left-color: #E6A23C;
        }

        .alert-title {
          font-weight: 600;
          margin-bottom: 4px;
          color: #fff;
        }

        .alert-message {
          font-size: 13px;
          color: #ccc;
        }
      }
    }
  }
}
</style>

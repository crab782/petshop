<script setup lang="ts">
import { ref, onMounted, nextTick } from 'vue'
import { ElMessage } from 'element-plus'
import * as echarts from 'echarts'
import type { EChartsOption } from 'echarts'
import { useMemberStore } from '@/stores/member'
import type {
  MemberStats,
  MemberTrend,
  RepurchaseStats,
  ConsumptionStats,
  PointsStats,
  ActivityStats
} from '@/api/admin/crm'

const memberStore = useMemberStore()

const loading = ref(false)
const memberStats = ref<MemberStats | null>(null)
const repurchaseStats = ref<RepurchaseStats | null>(null)
const consumptionStats = ref<ConsumptionStats | null>(null)
const pointsStats = ref<PointsStats | null>(null)
const activityStats = ref<ActivityStats | null>(null)
const memberTrends = ref<MemberTrend[]>([])

const levelDistributionChart = ref<HTMLElement | null>(null)
const trendChart = ref<HTMLElement | null>(null)
const repurchaseChart = ref<HTMLElement | null>(null)
const consumptionChart = ref<HTMLElement | null>(null)
const pointsChart = ref<HTMLElement | null>(null)
const activityChart = ref<HTMLElement | null>(null)

const dateRange = ref<[Date, Date]>([
  new Date(new Date().getTime() - 30 * 24 * 60 * 60 * 1000),
  new Date()
])

const formatDate = (date: Date) => {
  return date.toISOString().split('T')[0]
}

const initLevelDistributionChart = () => {
  if (!levelDistributionChart.value || !memberStats.value) return
  
  const chart = echarts.init(levelDistributionChart.value)
  
  const option: EChartsOption = {
    title: {
      text: '会员等级分布',
      left: 'center'
    },
    tooltip: {
      trigger: 'item',
      formatter: '{b}: {c} ({d}%)'
    },
    legend: {
      orient: 'vertical',
      left: 'left',
      top: 'middle'
    },
    series: [
      {
        type: 'pie',
        radius: '60%',
        data: memberStats.value.levelDistribution.map(item => ({
          value: item.count,
          name: item.levelName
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
  
  window.addEventListener('resize', () => {
    chart.resize()
  })
}

const initTrendChart = () => {
  if (!trendChart.value || memberTrends.value.length === 0) return
  
  const chart = echarts.init(trendChart.value)
  
  const dates = memberTrends.value.map(item => item.date)
  const totalData = memberTrends.value.map(item => item.totalMembers)
  const newData = memberTrends.value.map(item => item.newMembers)
  const activeData = memberTrends.value.map(item => item.activeMembers)
  
  const option: EChartsOption = {
    title: {
      text: '会员趋势分析',
      left: 'center'
    },
    tooltip: {
      trigger: 'axis'
    },
    legend: {
      data: ['总会员数', '新增会员', '活跃会员'],
      top: '10%'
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
      type: 'value'
    },
    series: [
      {
        name: '总会员数',
        type: 'line',
        data: totalData,
        smooth: true,
        itemStyle: { color: '#409EFF' }
      },
      {
        name: '新增会员',
        type: 'line',
        data: newData,
        smooth: true,
        itemStyle: { color: '#67C23A' }
      },
      {
        name: '活跃会员',
        type: 'line',
        data: activeData,
        smooth: true,
        itemStyle: { color: '#E6A23C' }
      }
    ]
  }
  
  chart.setOption(option)
  
  window.addEventListener('resize', () => {
    chart.resize()
  })
}

const initRepurchaseChart = () => {
  if (!repurchaseChart.value || !repurchaseStats.value) return
  
  const chart = echarts.init(repurchaseChart.value)
  
  const option: EChartsOption = {
    title: {
      text: '续费率统计',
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
      data: ['月度续费率', '季度续费率', '年度续费率', '平均复购周期']
    },
    yAxis: {
      type: 'value',
      axisLabel: {
        formatter: '{value}%'
      }
    },
    series: [
      {
        name: '续费率',
        type: 'bar',
        barWidth: '40%',
        data: [
          repurchaseStats.value.monthRepurchaseRate * 100,
          repurchaseStats.value.quarterRepurchaseRate * 100,
          repurchaseStats.value.yearRepurchaseRate * 100,
          repurchaseStats.value.avgRepurchaseCycle
        ],
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: '#83bff6' },
            { offset: 0.5, color: '#188df0' },
            { offset: 1, color: '#188df0' }
          ])
        }
      }
    ]
  }
  
  chart.setOption(option)
  
  window.addEventListener('resize', () => {
    chart.resize()
  })
}

const initConsumptionChart = () => {
  if (!consumptionChart.value || !consumptionStats.value) return
  
  const chart = echarts.init(consumptionChart.value)
  
  const option: EChartsOption = {
    title: {
      text: '会员消费统计',
      left: 'center'
    },
    tooltip: {
      trigger: 'item'
    },
    legend: {
      orient: 'vertical',
      left: 'left',
      top: 'middle'
    },
    series: [
      {
        name: '消费金额',
        type: 'pie',
        radius: ['40%', '70%'],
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
            fontSize: 20,
            fontWeight: 'bold'
          }
        },
        labelLine: {
          show: false
        },
        data: [
          { value: consumptionStats.value.totalConsumption, name: '总消费' },
          { value: consumptionStats.value.monthConsumption, name: '本月消费' }
        ]
      }
    ]
  }
  
  chart.setOption(option)
  
  window.addEventListener('resize', () => {
    chart.resize()
  })
}

const initPointsChart = () => {
  if (!pointsChart.value || !pointsStats.value) return
  
  const chart = echarts.init(pointsChart.value)
  
  const option: EChartsOption = {
    title: {
      text: '积分统计',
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
      data: ['总积分', '可用积分', '已用积分', '今日获得', '今日消耗']
    },
    yAxis: {
      type: 'value'
    },
    series: [
      {
        name: '积分',
        type: 'bar',
        barWidth: '40%',
        data: [
          pointsStats.value.totalPoints,
          pointsStats.value.availablePoints,
          pointsStats.value.usedPoints,
          pointsStats.value.todayEarned,
          pointsStats.value.todaySpent
        ],
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: '#00f2fe' },
            { offset: 1, color: '#4facfe' }
          ])
        }
      }
    ]
  }
  
  chart.setOption(option)
  
  window.addEventListener('resize', () => {
    chart.resize()
  })
}

const initActivityChart = () => {
  if (!activityChart.value || !activityStats.value) return
  
  const chart = echarts.init(activityChart.value)
  
  const option: EChartsOption = {
    title: {
      text: '会员活跃度分析',
      left: 'center'
    },
    tooltip: {
      trigger: 'item',
      formatter: '{b}: {c} ({d}%)'
    },
    legend: {
      orient: 'vertical',
      left: 'left',
      top: 'middle'
    },
    series: [
      {
        type: 'pie',
        radius: '60%',
        data: activityStats.value.activityDistribution.map(item => ({
          value: item.count,
          name: item.level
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
  
  window.addEventListener('resize', () => {
    chart.resize()
  })
}

const loadAllStats = async () => {
  loading.value = true
  try {
    // 获取会员统计
    const statsResponse = await memberStore.getMemberStats()
    memberStats.value = statsResponse.data?.data || null
    
    // 获取会员趋势
    const trendsResponse = await memberStore.getMemberTrends({
      startDate: formatDate(dateRange.value[0]),
      endDate: formatDate(dateRange.value[1])
    })
    memberTrends.value = trendsResponse.data || []
    
    // 获取续费率统计
    const repurchaseResponse = await memberStore.getRepurchaseStats()
    repurchaseStats.value = repurchaseResponse.data?.data || null
    
    // 获取消费统计
    const consumptionResponse = await memberStore.getConsumptionStats()
    consumptionStats.value = consumptionResponse.data?.data || null
    
    // 获取积分统计
    const pointsResponse = await memberStore.getPointsStats()
    pointsStats.value = pointsResponse.data?.data || null
    
    // 获取活跃度统计
    const activityResponse = await memberStore.getActivityStats()
    activityStats.value = activityResponse.data?.data || null
    
    // 等待 DOM 更新后初始化图表
    await nextTick()
    initLevelDistributionChart()
    initTrendChart()
    initRepurchaseChart()
    initConsumptionChart()
    initPointsChart()
    initActivityChart()
  } catch (error) {
    ElMessage.error('加载统计数据失败')
    console.error('Error loading stats:', error)
  } finally {
    loading.value = false
  }
}

const handleDateRangeChange = () => {
  loadAllStats()
}

onMounted(() => {
  loadAllStats()
})
</script>

<template>
  <div class="member-statistics">
    <el-breadcrumb separator="/">
      <el-breadcrumb-item :to="{ path: '/admin/dashboard' }">首页</el-breadcrumb-item>
      <el-breadcrumb-item>会员管理</el-breadcrumb-item>
      <el-breadcrumb-item>会员统计</el-breadcrumb-item>
    </el-breadcrumb>

    <el-card shadow="hover" class="stats-card" v-loading="loading">
      <template #header>
        <div class="card-header">
          <h2 class="card-title">会员概览</h2>
          <el-date-picker
            v-model="dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            @change="handleDateRangeChange"
            style="width: 240px"
          />
        </div>
      </template>

      <div class="stats-grid">
        <el-card shadow="hover" class="stat-item">
          <div class="stat-content">
            <div class="stat-value">{{ memberStats?.totalMembers || 0 }}</div>
            <div class="stat-label">总会员数</div>
          </div>
        </el-card>
        <el-card shadow="hover" class="stat-item">
          <div class="stat-content">
            <div class="stat-value">{{ memberStats?.activeMembers || 0 }}</div>
            <div class="stat-label">活跃会员</div>
          </div>
        </el-card>
        <el-card shadow="hover" class="stat-item">
          <div class="stat-content">
            <div class="stat-value">{{ memberStats?.inactiveMembers || 0 }}</div>
            <div class="stat-label">不活跃会员</div>
          </div>
        </el-card>
        <el-card shadow="hover" class="stat-item">
          <div class="stat-content">
            <div class="stat-value">{{ memberStats?.frozenMembers || 0 }}</div>
            <div class="stat-label">冻结会员</div>
          </div>
        </el-card>
        <el-card shadow="hover" class="stat-item">
          <div class="stat-content">
            <div class="stat-value">{{ memberStats?.todayNewMembers || 0 }}</div>
            <div class="stat-label">今日新增</div>
          </div>
        </el-card>
        <el-card shadow="hover" class="stat-item">
          <div class="stat-content">
            <div class="stat-value">{{ memberStats?.weekNewMembers || 0 }}</div>
            <div class="stat-label">本周新增</div>
          </div>
        </el-card>
        <el-card shadow="hover" class="stat-item">
          <div class="stat-content">
            <div class="stat-value">{{ memberStats?.monthNewMembers || 0 }}</div>
            <div class="stat-label">本月新增</div>
          </div>
        </el-card>
      </div>
    </el-card>

    <div class="charts-grid">
      <el-card shadow="hover" class="chart-card">
        <div ref="levelDistributionChart" class="chart-container"></div>
      </el-card>

      <el-card shadow="hover" class="chart-card">
        <div ref="trendChart" class="chart-container"></div>
      </el-card>

      <el-card shadow="hover" class="chart-card">
        <div ref="repurchaseChart" class="chart-container"></div>
      </el-card>

      <el-card shadow="hover" class="chart-card">
        <div ref="consumptionChart" class="chart-container"></div>
      </el-card>

      <el-card shadow="hover" class="chart-card">
        <div ref="pointsChart" class="chart-container"></div>
      </el-card>

      <el-card shadow="hover" class="chart-card">
        <div ref="activityChart" class="chart-container"></div>
      </el-card>
    </div>

    <el-card shadow="hover" class="detail-card">
      <template #header>
        <h2 class="card-title">详细统计</h2>
      </template>

      <el-descriptions title="续费率统计" :column="3" border>
        <el-descriptions-item label="总续费率">
          {{ ((repurchaseStats?.totalRepurchaseRate || 0) * 100).toFixed(2) }}%
        </el-descriptions-item>
        <el-descriptions-item label="月度续费率">
          {{ ((repurchaseStats?.monthRepurchaseRate || 0) * 100).toFixed(2) }}%
        </el-descriptions-item>
        <el-descriptions-item label="季度续费率">
          {{ ((repurchaseStats?.quarterRepurchaseRate || 0) * 100).toFixed(2) }}%
        </el-descriptions-item>
        <el-descriptions-item label="年度续费率">
          {{ ((repurchaseStats?.yearRepurchaseRate || 0) * 100).toFixed(2) }}%
        </el-descriptions-item>
        <el-descriptions-item label="平均复购周期">
          {{ repurchaseStats?.avgRepurchaseCycle || 0 }} 天
        </el-descriptions-item>
      </el-descriptions>

      <el-descriptions title="消费统计" :column="3" border style="margin-top: 20px">
        <el-descriptions-item label="总消费金额">
          ¥{{ consumptionStats?.totalConsumption?.toFixed(2) || '0.00' }}
        </el-descriptions-item>
        <el-descriptions-item label="本月消费金额">
          ¥{{ consumptionStats?.monthConsumption?.toFixed(2) || '0.00' }}
        </el-descriptions-item>
        <el-descriptions-item label="平均客单价">
          ¥{{ consumptionStats?.avgOrderValue?.toFixed(2) || '0.00' }}
        </el-descriptions-item>
      </el-descriptions>

      <el-descriptions title="积分统计" :column="3" border style="margin-top: 20px">
        <el-descriptions-item label="总积分">
          {{ pointsStats?.totalPoints || 0 }}
        </el-descriptions-item>
        <el-descriptions-item label="可用积分">
          {{ pointsStats?.availablePoints || 0 }}
        </el-descriptions-item>
        <el-descriptions-item label="已用积分">
          {{ pointsStats?.usedPoints || 0 }}
        </el-descriptions-item>
        <el-descriptions-item label="今日获得">
          {{ pointsStats?.todayEarned || 0 }}
        </el-descriptions-item>
        <el-descriptions-item label="今日消耗">
          {{ pointsStats?.todaySpent || 0 }}
        </el-descriptions-item>
        <el-descriptions-item label="过期积分">
          {{ pointsStats?.expiredPoints || 0 }}
        </el-descriptions-item>
      </el-descriptions>
    </el-card>
  </div>
</template>

<style scoped>
.member-statistics {
  padding: 0;
}

.stats-card {
  margin-top: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-title {
  font-size: 18px;
  font-weight: bold;
  margin: 0;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
  margin-top: 16px;
}

.stat-item {
  border-radius: 8px;
  overflow: hidden;
}

.stat-content {
  text-align: center;
  padding: 20px;
}

.stat-value {
  font-size: 32px;
  font-weight: bold;
  color: #409EFF;
  margin-bottom: 8px;
}

.stat-label {
  font-size: 14px;
  color: #909399;
}

.charts-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
  gap: 20px;
  margin-top: 20px;
}

.chart-card {
  border-radius: 8px;
  overflow: hidden;
}

.chart-container {
  height: 300px;
  width: 100%;
}

.detail-card {
  margin-top: 20px;
}

@media (max-width: 1200px) {
  .charts-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 768px) {
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .card-header {
    flex-direction: column;
    gap: 12px;
  }
}
</style>

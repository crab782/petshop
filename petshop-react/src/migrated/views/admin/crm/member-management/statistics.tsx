// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/crm/member-management/statistics.vue */
import * as React from 'react'
import { useCompatSetup, __bindRef , onUnmounted } from '@/migration/compat'
import { ElBreadcrumb, ElBreadcrumbItem, ElCard, ElDatePicker, ElDescriptions, ElDescriptionsItem } from '@/migration/compat/element'
import { ref, onMounted, nextTick } from '@/migration/compat'
import { toast } from 'sonner'
import * as echarts from 'echarts'
import type { EChartsOption } from 'echarts'
import { getMemberStore } from '@/migration/compat/stores'
import type {
  MemberStats,
  MemberTrend,
  RepurchaseStats,
  ConsumptionStats,
  PointsStats,
  ActivityStats
} from '@/api/admin/crm'
import './statistics.migrated.css'

export const Statistics = StatisticsPage
export default function StatisticsPage() {
  const __vm = useCompatSetup(() => {
const memberStore = getMemberStore()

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
  
    const __compatWindowListener6 = () => {
      chart.resize()
    }
    const __compatWindowListener6 = __compatWindowListener6
  window.addEventListener('resize', __compatWindowListener6)
  onUnmounted(() => window.removeEventListener('resize', __compatWindowListener6))
  onUnmounted(() => window.removeEventListener('resize', __compatWindowListener6))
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
  
    const __compatWindowListener5 = () => {
      chart.resize()
    }
    const __compatWindowListener5 = __compatWindowListener5
  window.addEventListener('resize', __compatWindowListener5)
  onUnmounted(() => window.removeEventListener('resize', __compatWindowListener5))
  onUnmounted(() => window.removeEventListener('resize', __compatWindowListener5))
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
  
    const __compatWindowListener4 = () => {
      chart.resize()
    }
    const __compatWindowListener4 = __compatWindowListener4
  window.addEventListener('resize', __compatWindowListener4)
  onUnmounted(() => window.removeEventListener('resize', __compatWindowListener4))
  onUnmounted(() => window.removeEventListener('resize', __compatWindowListener4))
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
  
    const __compatWindowListener3 = () => {
      chart.resize()
    }
    const __compatWindowListener3 = __compatWindowListener3
  window.addEventListener('resize', __compatWindowListener3)
  onUnmounted(() => window.removeEventListener('resize', __compatWindowListener3))
  onUnmounted(() => window.removeEventListener('resize', __compatWindowListener3))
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
  
    const __compatWindowListener2 = () => {
      chart.resize()
    }
    const __compatWindowListener2 = __compatWindowListener2
  window.addEventListener('resize', __compatWindowListener2)
  onUnmounted(() => window.removeEventListener('resize', __compatWindowListener2))
  onUnmounted(() => window.removeEventListener('resize', __compatWindowListener2))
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
  
    const __compatWindowListener1 = () => {
      chart.resize()
    }
    const __compatWindowListener1 = __compatWindowListener1
  window.addEventListener('resize', __compatWindowListener1)
  onUnmounted(() => window.removeEventListener('resize', __compatWindowListener1))
  onUnmounted(() => window.removeEventListener('resize', __compatWindowListener1))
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
    toast.error('加载统计数据失败')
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

    return { __jsx: () => (
<div className={"vs-255xd9 member-statistics"}><ElBreadcrumb separator={"/"}><ElBreadcrumbItem to={{ path: '/admin/dashboard' }}>首页</ElBreadcrumbItem>
<ElBreadcrumbItem >会员管理</ElBreadcrumbItem>
<ElBreadcrumbItem >会员统计</ElBreadcrumbItem></ElBreadcrumb>
<ElCard className={"stats-card"} shadow={"hover"} loading={loading.value} vSlotHeader={() => (<><div className={"card-header"}><h2 className={"card-title"}>会员概览</h2>
<ElDatePicker type={"daterange"} range-separator={"至"} start-placeholder={"开始日期"} end-placeholder={"结束日期"} onChange={handleDateRangeChange} style={["width: 240px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></div></>)}><div className={"stats-grid"}><ElCard className={"stat-item"} shadow={"hover"}><div className={"stat-content"}><div className={"stat-value"}>{memberStats.value?.totalMembers || 0}</div>
<div className={"stat-label"}>总会员数</div></div></ElCard>
<ElCard className={"stat-item"} shadow={"hover"}><div className={"stat-content"}><div className={"stat-value"}>{memberStats.value?.activeMembers || 0}</div>
<div className={"stat-label"}>活跃会员</div></div></ElCard>
<ElCard className={"stat-item"} shadow={"hover"}><div className={"stat-content"}><div className={"stat-value"}>{memberStats.value?.inactiveMembers || 0}</div>
<div className={"stat-label"}>不活跃会员</div></div></ElCard>
<ElCard className={"stat-item"} shadow={"hover"}><div className={"stat-content"}><div className={"stat-value"}>{memberStats.value?.frozenMembers || 0}</div>
<div className={"stat-label"}>冻结会员</div></div></ElCard>
<ElCard className={"stat-item"} shadow={"hover"}><div className={"stat-content"}><div className={"stat-value"}>{memberStats.value?.todayNewMembers || 0}</div>
<div className={"stat-label"}>今日新增</div></div></ElCard>
<ElCard className={"stat-item"} shadow={"hover"}><div className={"stat-content"}><div className={"stat-value"}>{memberStats.value?.weekNewMembers || 0}</div>
<div className={"stat-label"}>本周新增</div></div></ElCard>
<ElCard className={"stat-item"} shadow={"hover"}><div className={"stat-content"}><div className={"stat-value"}>{memberStats.value?.monthNewMembers || 0}</div>
<div className={"stat-label"}>本月新增</div></div></ElCard></div></ElCard>
<div className={"charts-grid"}><ElCard className={"chart-card"} shadow={"hover"}><div className={"chart-container"} ref={__bindRef(levelDistributionChart)} /></ElCard>
<ElCard className={"chart-card"} shadow={"hover"}><div className={"chart-container"} ref={__bindRef(trendChart)} /></ElCard>
<ElCard className={"chart-card"} shadow={"hover"}><div className={"chart-container"} ref={__bindRef(repurchaseChart)} /></ElCard>
<ElCard className={"chart-card"} shadow={"hover"}><div className={"chart-container"} ref={__bindRef(consumptionChart)} /></ElCard>
<ElCard className={"chart-card"} shadow={"hover"}><div className={"chart-container"} ref={__bindRef(pointsChart)} /></ElCard>
<ElCard className={"chart-card"} shadow={"hover"}><div className={"chart-container"} ref={__bindRef(activityChart)} /></ElCard></div>
<ElCard className={"detail-card"} shadow={"hover"} vSlotHeader={() => (<><h2 className={"card-title"}>详细统计</h2></>)}><ElDescriptions title={"续费率统计"} column={3} border={true}><ElDescriptionsItem label={"总续费率"}>{((repurchaseStats.value?.totalRepurchaseRate || 0) * 100).toFixed(2)}
% </ElDescriptionsItem>
<ElDescriptionsItem label={"月度续费率"}>{((repurchaseStats.value?.monthRepurchaseRate || 0) * 100).toFixed(2)}
% </ElDescriptionsItem>
<ElDescriptionsItem label={"季度续费率"}>{((repurchaseStats.value?.quarterRepurchaseRate || 0) * 100).toFixed(2)}
% </ElDescriptionsItem>
<ElDescriptionsItem label={"年度续费率"}>{((repurchaseStats.value?.yearRepurchaseRate || 0) * 100).toFixed(2)}
% </ElDescriptionsItem>
<ElDescriptionsItem label={"平均复购周期"}>{repurchaseStats.value?.avgRepurchaseCycle || 0}
 天 </ElDescriptionsItem></ElDescriptions>
<ElDescriptions title={"消费统计"} column={3} border={true} style={["margin-top: 20px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><ElDescriptionsItem label={"总消费金额"}> ¥
{consumptionStats.value?.totalConsumption?.toFixed(2) || '0.00'}</ElDescriptionsItem>
<ElDescriptionsItem label={"本月消费金额"}> ¥
{consumptionStats.value?.monthConsumption?.toFixed(2) || '0.00'}</ElDescriptionsItem>
<ElDescriptionsItem label={"平均客单价"}> ¥
{consumptionStats.value?.avgOrderValue?.toFixed(2) || '0.00'}</ElDescriptionsItem></ElDescriptions>
<ElDescriptions title={"积分统计"} column={3} border={true} style={["margin-top: 20px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><ElDescriptionsItem label={"总积分"}>{pointsStats.value?.totalPoints || 0}</ElDescriptionsItem>
<ElDescriptionsItem label={"可用积分"}>{pointsStats.value?.availablePoints || 0}</ElDescriptionsItem>
<ElDescriptionsItem label={"已用积分"}>{pointsStats.value?.usedPoints || 0}</ElDescriptionsItem>
<ElDescriptionsItem label={"今日获得"}>{pointsStats.value?.todayEarned || 0}</ElDescriptionsItem>
<ElDescriptionsItem label={"今日消耗"}>{pointsStats.value?.todaySpent || 0}</ElDescriptionsItem>
<ElDescriptionsItem label={"过期积分"}>{pointsStats.value?.expiredPoints || 0}</ElDescriptionsItem></ElDescriptions></ElCard></div>
    ) }
  })
  return __vm.__jsx()
}

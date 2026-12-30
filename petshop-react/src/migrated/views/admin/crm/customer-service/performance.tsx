// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/crm/customer-service/performance.vue */
import * as React from 'react'
import { useCompatSetup , onUnmounted } from '@/migration/compat'
import { ElButton, ElCard, ElCol, ElOption, ElRow, ElSelect, ElTable, ElTableColumn } from '@/migration/compat/element'
import { ref, reactive, onMounted, computed } from '@/migration/compat'
import { toast } from 'sonner'
import * as echarts from 'echarts'
import type { EChartsOption } from 'echarts'
import {
  getPerformanceStats,
  getAllAgentsPerformance,
  getPerformanceTrend,
  exportPerformance
} from '@/api/admin/crm/customer-service'
import './performance.migrated.css'

export const Performance = PerformancePage
export default function PerformancePage() {
  const __vm = useCompatSetup(() => {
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
    toast.error('获取客服绩效数据失败')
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
    const __compatWindowListener6 = () => chartRefs.接待量?.resize()
    const __compatWindowListener6 = __compatWindowListener6
  window.addEventListener('resize', __compatWindowListener6)
  onUnmounted(() => window.removeEventListener('resize', __compatWindowListener6))
  onUnmounted(() => window.removeEventListener('resize', __compatWindowListener6))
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
    const __compatWindowListener5 = () => chartRefs.responseTime?.resize()
    const __compatWindowListener5 = __compatWindowListener5
  window.addEventListener('resize', __compatWindowListener5)
  onUnmounted(() => window.removeEventListener('resize', __compatWindowListener5))
  onUnmounted(() => window.removeEventListener('resize', __compatWindowListener5))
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
    const __compatWindowListener4 = () => chartRefs.satisfaction?.resize()
    const __compatWindowListener4 = __compatWindowListener4
  window.addEventListener('resize', __compatWindowListener4)
  onUnmounted(() => window.removeEventListener('resize', __compatWindowListener4))
  onUnmounted(() => window.removeEventListener('resize', __compatWindowListener4))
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
    const __compatWindowListener3 = () => chartRefs.resolution?.resize()
    const __compatWindowListener3 = __compatWindowListener3
  window.addEventListener('resize', __compatWindowListener3)
  onUnmounted(() => window.removeEventListener('resize', __compatWindowListener3))
  onUnmounted(() => window.removeEventListener('resize', __compatWindowListener3))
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
    const __compatWindowListener2 = () => chartRefs.trend?.resize()
    const __compatWindowListener2 = __compatWindowListener2
  window.addEventListener('resize', __compatWindowListener2)
  onUnmounted(() => window.removeEventListener('resize', __compatWindowListener2))
  onUnmounted(() => window.removeEventListener('resize', __compatWindowListener2))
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
    toast.success('导出成功')
  } catch (error) {
    toast.error('导出失败')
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
  
    const __compatWindowListener1 = () => {
      Object.values(chartRefs).forEach(chart => chart?.dispose())
    }
    const __compatWindowListener1 = __compatWindowListener1
  window.addEventListener('beforeunload', __compatWindowListener1)
  onUnmounted(() => window.removeEventListener('beforeunload', __compatWindowListener1))
  onUnmounted(() => window.removeEventListener('beforeunload', __compatWindowListener1))
})

    return { __jsx: () => (
<div className={"vs-rnb72w customer-service-performance"} loading={loading.value}><div className={"header-section"}><div className={"header-title"}><h2 >客服绩效分析</h2></div>
<div className={"header-actions"}><ElSelect onChange={handlePeriodChange} style={["width: 150px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}>{(periodOptions)?.map((option) => (<ElOption key={option.value} label={option.label} value={option.value} />))}</ElSelect>
<ElButton loading={exportLoading.value} type={"primary"} onClick={handleExport}><i className={"fas fa-download"} />
 导出报表 </ElButton></div></div>
<div className={"stats-section"}><ElRow gutter={16}><ElCol span={4}><ElCard className={"stat-card"} shadow={"hover"}><div className={"stat-content"}><div className={"stat-icon bg-blue-500/20"}><i className={"fas fa-ticket-alt text-blue-500"} /></div>
<div className={"stat-info"}><div className={"stat-value"}>{stats.value?.totalTickets}</div>
<div className={"stat-label"}>总工单数</div></div></div></ElCard></ElCol>
<ElCol span={4}><ElCard className={"stat-card"} shadow={"hover"}><div className={"stat-content"}><div className={"stat-icon bg-green-500/20"}><i className={"fas fa-check-circle text-green-500"} /></div>
<div className={"stat-info"}><div className={"stat-value"}>{stats.value?.resolvedTickets}</div>
<div className={"stat-label"}>已解决</div></div></div></ElCard></ElCol>
<ElCol span={4}><ElCard className={"stat-card"} shadow={"hover"}><div className={"stat-content"}><div className={"stat-icon bg-orange-500/20"}><i className={"fas fa-clock text-orange-500"} /></div>
<div className={"stat-info"}><div className={"stat-value"}>{formatTime(stats.value?.avgResponseTime)}</div>
<div className={"stat-label"}>平均响应</div></div></div></ElCard></ElCol>
<ElCol span={4}><ElCard className={"stat-card"} shadow={"hover"}><div className={"stat-content"}><div className={"stat-icon bg-purple-500/20"}><i className={"fas fa-hourglass-half text-purple-500"} /></div>
<div className={"stat-info"}><div className={"stat-value"}>{formatTime(stats.value?.avgResolutionTime)}</div>
<div className={"stat-label"}>平均解决</div></div></div></ElCard></ElCol>
<ElCol span={4}><ElCard className={"stat-card"} shadow={"hover"}><div className={"stat-content"}><div className={"stat-icon bg-cyan-500/20"}><i className={"fas fa-percentage text-cyan-500"} /></div>
<div className={"stat-info"}><div className={"stat-value"}>{formatPercent(stats.value?.resolutionRate)}</div>
<div className={"stat-label"}>解决率</div></div></div></ElCard></ElCol>
<ElCol span={4}><ElCard className={"stat-card"} shadow={"hover"}><div className={"stat-content"}><div className={"stat-icon bg-red-500/20"}><i className={"fas fa-smile text-red-500"} /></div>
<div className={"stat-info"}><div className={"stat-value"}>{formatPercent(stats.value?.satisfactionRate)}</div>
<div className={"stat-label"}>满意度</div></div></div></ElCard></ElCol></ElRow></div>
<div className={"charts-section"}><ElRow gutter={20}><ElCol span={12}><ElCard className={"chart-card"} shadow={"hover"}><div id={"agent-bar-chart"} style={["height: 300px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></ElCard></ElCol>
<ElCol span={12}><ElCard className={"chart-card"} shadow={"hover"}><div id={"resolution-pie-chart"} style={["height: 300px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></ElCard></ElCol></ElRow>
<ElRow gutter={20} style={["margin-top: 20px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><ElCol span={12}><ElCard className={"chart-card"} shadow={"hover"}><div id={"response-time-chart"} style={["height: 300px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></ElCard></ElCol>
<ElCol span={12}><ElCard className={"chart-card"} shadow={"hover"}><div id={"satisfaction-radar-chart"} style={["height: 300px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></ElCard></ElCol></ElRow>
<ElRow style={["margin-top: 20px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><ElCol span={24}><ElCard className={"chart-card"} shadow={"hover"}><div id={"trend-line-chart"} style={["height: 350px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></ElCard></ElCol></ElRow></div>
<ElCard className={"table-card"} shadow={"hover"} style={["margin-top: 20px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} vSlotHeader={() => (<><div className={"card-header"}><span className={"card-title"}>客服绩效排名</span></div></>)}><ElTable data={agentPerformances.value} stripe={true} style={["width: 100%"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><ElTableColumn type={"index"} label={"排名"} width={"80"} />
<ElTableColumn prop={"agentName"} label={"客服"} width={"120"} />
<ElTableColumn prop={"totalTickets"} label={"总工单数"} width={"100"} align={"right"} />
<ElTableColumn prop={"resolvedTickets"} label={"已解决"} width={"100"} align={"right"} />
<ElTableColumn prop={"resolutionRate"} label={"解决率"} width={"100"} align={"right"} vSlotDefault={({ row }) => (<>{formatPercent(row.resolutionRate)}</>)} />
<ElTableColumn prop={"avgResponseTime"} label={"平均响应"} width={"100"} align={"right"} vSlotDefault={({ row }) => (<>{formatTime(row.avgResponseTime)}</>)} />
<ElTableColumn prop={"avgResolutionTime"} label={"平均解决"} width={"100"} align={"right"} vSlotDefault={({ row }) => (<>{formatTime(row.avgResolutionTime)}</>)} />
<ElTableColumn prop={"avgRating"} label={"平均评分"} width={"100"} align={"right"} vSlotDefault={({ row }) => (<>{(row.avgRating || 0).toFixed(1)}
 / 5.0 </>)} />
<ElTableColumn prop={"satisfactionRate"} label={"满意度"} width={"100"} align={"right"} vSlotDefault={({ row }) => (<>{formatPercent(row.satisfactionRate)}</>)} /></ElTable></ElCard></div>
    ) }
  })
  return __vm.__jsx()
}

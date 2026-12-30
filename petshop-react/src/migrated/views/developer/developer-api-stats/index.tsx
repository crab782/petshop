// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/developer/developer-api-stats/index.vue */
import * as React from 'react'
import { useCompatSetup, __bindRef , onUnmounted } from '@/migration/compat'
import { ElButton, ElCard, ElCol, ElCompat, ElDatePicker, ElForm, ElFormItem, ElIcon, ElOption, ElRow, ElSelect, ElStatistic, ElTag } from '@/migration/compat/element'
import { ref, reactive, onMounted } from '@/migration/compat'
import { toast } from 'sonner'
import { Search, Download, TrendingUp } from '@/migration/compat/icons'
import { getMyApplications, type Application } from '@/api/open-api/application'
import { getApiStats, getApiStatsTrend, getApiStatsByStatusCode, getApiStatsByEndpoint, type ApiStats } from '@/api/open-api/stats'
import * as echarts from 'echarts'
import './index.migrated.css'
import { ElMessage } from '@/migration/compat/element'


export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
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
  
    const __compatWindowListener1 = () => {
      if (trendChartRef.value) {
        echarts.getInstanceByDom(trendChartRef.value)?.resize()
      }
      if (statusCodeChartRef.value) {
        echarts.getInstanceByDom(statusCodeChartRef.value)?.resize()
      }
      if (endpointChartRef.value) {
        echarts.getInstanceByDom(endpointChartRef.value)?.resize()
      }
    }
  window.addEventListener('resize', __compatWindowListener1)
  onUnmounted(() => window.removeEventListener('resize', __compatWindowListener1))
})

    return { __jsx: () => (
<div className={"vs-j244jb app-container"}><ElCard vSlotHeader={() => (<><div className={"card-header"}><span >API 调用统计</span>
<ElButton type={"primary"} onClick={handleExport}><ElIcon ><Download  /></ElIcon>
 导出数据 </ElButton></div></>)}><ElForm className={"search-form"} inline={true} model={searchForm}><ElFormItem label={"应用"}><ElSelect modelValue={searchForm.applicationId} onUpdate={(v) => { searchForm.applicationId = v }} placeholder={"选择应用"} clearable={true}>{(applications.value)?.map((app) => (<ElOption key={app.id} label={app.name} value={app.id} />))}</ElSelect></ElFormItem>
<ElFormItem label={"时间范围"}><ElDatePicker modelValue={dateRange.value} onUpdate={(v) => { dateRange.value = v }} type={"daterange"} range-separator={"至"} start-placeholder={"开始日期"} end-placeholder={"结束日期"} onChange={handleDateChange} /></ElFormItem>
<ElFormItem label={"粒度"}><ElSelect modelValue={searchForm.granularity} onUpdate={(v) => { searchForm.granularity = v }} placeholder={"选择统计粒度"}><ElOption label={"小时"} value={"hour"} />
<ElOption label={"天"} value={"day"} />
<ElOption label={"周"} value={"week"} />
<ElOption label={"月"} value={"month"} /></ElSelect></ElFormItem>
<ElFormItem ><ElButton type={"primary"} onClick={handleSearch}><ElIcon ><Search  /></ElIcon>
 查询 </ElButton></ElFormItem></ElForm>
<ElRow gutter={20} style={["margin-bottom: 30px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><ElCol span={6}><ElStatistic title={"总调用次数"} value={stats.value?.totalCalls} vSlotSuffix={() => (<><ElTag type={"success"} style={["margin-left: 10px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><ElIcon ><ElCompat __tag="Top"></ElCompat></ElIcon>
 
{stats.value?.successfulCalls}</ElTag></>)} /></ElCol>
<ElCol span={6}><ElStatistic title={"成功调用"} value={stats.value?.successfulCalls} /></ElCol>
<ElCol span={6}><ElStatistic title={"失败调用"} value={stats.value?.failedCalls} /></ElCol>
<ElCol span={6}><ElStatistic title={"成功率"} value={stats.value?.successRate} suffix={"%"} /></ElCol></ElRow>
<ElRow gutter={20} style={["margin-bottom: 30px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><ElCol span={12}><ElStatistic title={"平均响应时间"} value={stats.value?.avgResponseTime} suffix={"ms"} /></ElCol></ElRow>
<ElRow gutter={20}><ElCol span={24}><ElCard vSlotHeader={() => (<><span >调用趋势</span></>)}><div ref={__bindRef(trendChartRef)} style={["height: 400px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></ElCard></ElCol></ElRow>
<ElRow gutter={20} style={["margin-top: 20px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><ElCol span={12}><ElCard vSlotHeader={() => (<><span >状态码分布</span></>)}><div ref={__bindRef(statusCodeChartRef)} style={["height: 300px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></ElCard></ElCol>
<ElCol span={12}><ElCard vSlotHeader={() => (<><span >Top 接口</span></>)}><div ref={__bindRef(endpointChartRef)} style={["height: 300px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></ElCard></ElCol></ElRow></ElCard></div>
    ) }
  })
  return __vm.__jsx()
}

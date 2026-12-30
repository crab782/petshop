// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/AnalyticsDashboard.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ElButton, ElCard, ElCol, ElDatePicker, ElInput, ElRow, ElStatistic, ElSwitch } from '@/migration/compat/element'
import { ref, computed, onMounted, onUnmounted } from '@/migration/compat'
import { queryEvents, getEventStats } from '@/api/tracking'
import { EventTrendChart } from '@/components/analytics/EventTrendChart'
import { EventDistributionChart } from '@/components/analytics/EventDistributionChart'
import { EventTable } from '@/components/analytics/EventTable'
import './AnalyticsDashboard.migrated.css'

export const AnalyticsDashboard = AnalyticsDashboardPage
export default function AnalyticsDashboardPage() {
  const __vm = useCompatSetup(() => {
const dateRange = ref<[Date, Date]>([
  new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
  new Date()
])

const stats = ref<any>({})
const trends = ref<any>({})
const distribution = ref<any>({})
const events = ref<any[]>([])
const loading = ref(false)
const searchEventName = ref('')

const autoRefresh = ref(true)
const autoRefreshInterval = ref<number | null>(null)
const lastUpdateTime = ref<Date>(new Date())

const avgEventsPerSession = computed(() => {
  if (stats.value.uniqueSessions === 0) return 0
  return stats.value.totalEvents / stats.value.uniqueSessions
})

const timeSinceUpdate = computed(() => {
  const seconds = Math.floor((Date.now() - lastUpdateTime.value.getTime()) / 1000)
  if (seconds < 60) {
    return `${seconds} 秒前`
  } else if (seconds < 3600) {
    const minutes = Math.floor(seconds / 60)
    return `${minutes} 分钟前`
  } else {
    const hours = Math.floor(seconds / 3600)
    return `${hours} 小时前`
  }
})

const fetchData = async () => {
  loading.value = true
  try {
    const params = {
      startTime: dateRange.value[0].toISOString(),
      endTime: dateRange.value[1].toISOString()
    }
    
    const [statsRes, trendsRes, distRes] = await Promise.all([
      getEventStats(params),
      getEventStats({ ...params, groupBy: 'day' }),
      getEventStats(params)
    ])
    
    stats.value = statsRes
    trends.value = trendsRes
    distribution.value = distRes
  } catch (error) {
    console.error('Failed to fetch dashboard data:', error)
  } finally {
    loading.value = false
  }
}

const fetchEvents = async () => {
  loading.value = true
  try {
    const params: any = {
      startTime: dateRange.value[0].toISOString(),
      endTime: dateRange.value[1].toISOString(),
      page: 1,
      size: 20
    }
    
    if (searchEventName.value) {
      params.eventName = searchEventName.value
    }
    
    const response = await queryEvents(params)
    events.value = response || []
  } catch (error) {
    console.error('Failed to fetch events:', error)
  } finally {
    loading.value = false
  }
}

const startAutoRefresh = () => {
  if (autoRefreshInterval.value) {
    clearInterval(autoRefreshInterval.value)
  }
  autoRefreshInterval.value = window.setInterval(() => {
    fetchData()
    fetchEvents()
    lastUpdateTime.value = new Date()
  }, 10000)
}

const stopAutoRefresh = () => {
  if (autoRefreshInterval.value) {
    clearInterval(autoRefreshInterval.value)
    autoRefreshInterval.value = null
  }
}

const toggleAutoRefresh = () => {
  if (autoRefresh.value) {
    startAutoRefresh()
  } else {
    stopAutoRefresh()
  }
}

const manualRefresh = () => {
  fetchData()
  fetchEvents()
  lastUpdateTime.value = new Date()
}

onMounted(() => {
  fetchData()
  fetchEvents()
  if (autoRefresh.value) {
    startAutoRefresh()
  }
})

onUnmounted(() => {
  stopAutoRefresh()
})

    return { __jsx: () => (
<div className={"vs-e0a64y analytics-dashboard"}><ElRow gutter={20}><ElCol span={24}><ElCard vSlotHeader={() => (<><div className={"card-header"}><span >分析追踪仪表板</span>
<div className={"header-controls"}><span className={"last-update"}>上次更新: 
{timeSinceUpdate.value}</span>
<ElSwitch modelValue={autoRefresh.value} onUpdate={(v) => { autoRefresh.value = v }} active-text={"自动刷新"} inactive-text={true} onChange={toggleAutoRefresh} style={["margin-left: 15px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} />
<ElButton type={"primary"} icon={"Refresh"} loading={loading.value} onClick={manualRefresh} style={["margin-left: 15px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}> 手动刷新 </ElButton>
<ElDatePicker modelValue={dateRange.value} onUpdate={(v) => { dateRange.value = v }} type={"datetimerange"} range-separator={"至"} start-placeholder={"开始时间"} end-placeholder={"结束时间"} onChange={fetchData} style={["margin-left: 15px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></div></div></>)} /></ElCol></ElRow>
<ElRow gutter={20} style={["margin-top: 20px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><ElCol span={6}><ElCard ><ElStatistic title={"总事件数"} value={stats.value?.totalEvents || 0} /></ElCard></ElCol>
<ElCol span={6}><ElCard ><ElStatistic title={"独立用户数"} value={stats.value?.uniqueUsers || 0} /></ElCard></ElCol>
<ElCol span={6}><ElCard ><ElStatistic title={"会话数"} value={stats.value?.uniqueSessions || 0} /></ElCard></ElCol>
<ElCol span={6}><ElCard ><ElStatistic title={"平均事件数/会话"} value={avgEventsPerSession.value} precision={2} /></ElCard></ElCol></ElRow>
<ElRow gutter={20} style={["margin-top: 20px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><ElCol span={12}><ElCard vSlotHeader={() => (<><span >事件趋势</span></>)}><EventTrendChart data={trends.value} /></ElCard></ElCol>
<ElCol span={12}><ElCard vSlotHeader={() => (<><span >事件分布</span></>)}><EventDistributionChart data={distribution.value} /></ElCard></ElCol></ElRow>
<ElRow gutter={20} style={["margin-top: 20px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><ElCol span={24}><ElCard vSlotHeader={() => (<><div className={"card-header"}><span >事件列表</span>
<ElInput modelValue={searchEventName.value} onUpdate={(v) => { searchEventName.value = v }} placeholder={"搜索事件名称"} clearable={true} onClear={fetchEvents} onKeyUp={(e) => { if (e.key !== "Enter") return; return (fetchEvents)(e) }} style={["width: 200px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} vSlotAppend={() => (<><ElButton icon={"Search"} onClick={fetchEvents} /></>)} /></div></>)}><EventTable events={events.value} loading={loading.value} onRefresh={fetchEvents} /></ElCard></ElCol></ElRow></div>
    ) }
  })
  return __vm.__jsx()
}

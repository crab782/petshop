<template>
  <div class="analytics-dashboard">
    <el-row :gutter="20">
      <el-col :span="24">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>分析追踪仪表板</span>
              <div class="header-controls">
                <span class="last-update">上次更新: {{ timeSinceUpdate }}</span>
                <el-switch
                  v-model="autoRefresh"
                  active-text="自动刷新"
                  inactive-text=""
                  @change="toggleAutoRefresh"
                  style="margin-left: 15px"
                />
                <el-button
                  type="primary"
                  icon="Refresh"
                  :loading="loading"
                  @click="manualRefresh"
                  style="margin-left: 15px"
                >
                  手动刷新
                </el-button>
                <el-date-picker
                  v-model="dateRange"
                  type="datetimerange"
                  range-separator="至"
                  start-placeholder="开始时间"
                  end-placeholder="结束时间"
                  @change="fetchData"
                  style="margin-left: 15px"
                />
              </div>
            </div>
          </template>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" style="margin-top: 20px">
      <el-col :span="6">
        <el-card>
          <el-statistic title="总事件数" :value="stats.totalEvents || 0" />
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card>
          <el-statistic title="独立用户数" :value="stats.uniqueUsers || 0" />
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card>
          <el-statistic title="会话数" :value="stats.uniqueSessions || 0" />
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card>
          <el-statistic title="平均事件数/会话" :value="avgEventsPerSession" :precision="2" />
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" style="margin-top: 20px">
      <el-col :span="12">
        <el-card>
          <template #header>
            <span>事件趋势</span>
          </template>
          <EventTrendChart :data="trends" />
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card>
          <template #header>
            <span>事件分布</span>
          </template>
          <EventDistributionChart :data="distribution" />
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" style="margin-top: 20px">
      <el-col :span="24">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>事件列表</span>
              <el-input
                v-model="searchEventName"
                placeholder="搜索事件名称"
                style="width: 200px"
                clearable
                @clear="fetchEvents"
                @keyup.enter="fetchEvents"
              >
                <template #append>
                  <el-button icon="Search" @click="fetchEvents" />
                </template>
              </el-input>
            </div>
          </template>
          <EventTable :events="events" :loading="loading" @refresh="fetchEvents" />
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { queryEvents, getEventStats } from '@/api/tracking'
import EventTrendChart from '@/components/analytics/EventTrendChart.vue'
import EventDistributionChart from '@/components/analytics/EventDistributionChart.vue'
import EventTable from '@/components/analytics/EventTable.vue'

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
</script>

<style scoped>
.analytics-dashboard {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-controls {
  display: flex;
  align-items: center;
}

.last-update {
  color: #909399;
  font-size: 14px;
}
</style>

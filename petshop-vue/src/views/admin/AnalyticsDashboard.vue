<template>
  <div class="analytics-dashboard">
    <el-row :gutter="20">
      <el-col :span="24">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>分析追踪仪表板</span>
              <el-date-picker
                v-model="dateRange"
                type="datetimerange"
                range-separator="至"
                start-placeholder="开始时间"
                end-placeholder="结束时间"
                @change="fetchData"
              />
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
import { ref, computed, onMounted } from 'vue'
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

const avgEventsPerSession = computed(() => {
  if (stats.value.uniqueSessions === 0) return 0
  return stats.value.totalEvents / stats.value.uniqueSessions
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

onMounted(() => {
  fetchData()
  fetchEvents()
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
</style>

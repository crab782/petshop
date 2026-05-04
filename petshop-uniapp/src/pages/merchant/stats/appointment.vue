<template>
  <view class="stats-page">
    <view class="filter-card">
      <view class="time-buttons">
        <van-button 
          v-for="btn in timeButtons" 
          :key="btn.value"
          :type="timeType === btn.value ? 'primary' : 'default'"
          size="small"
          @click="handleTimeTypeChange(btn.value)"
        >
          {{ btn.label }}
        </van-button>
      </view>
      <view v-if="timeType === 'custom'" class="date-range">
        <van-field v-model="customDateRange.start" type="date" placeholder="开始日期" />
        <text class="date-separator">至</text>
        <van-field v-model="customDateRange.end" type="date" placeholder="结束日期" />
      </view>
    </view>

    <view v-if="loading" class="loading-container">
      <van-loading size="48rpx" />
    </view>

    <view v-else>
      <view class="stats-grid">
        <view class="stat-card">
          <van-icon name="calendar-o" size="48rpx" color="#1989fa" />
          <view class="stat-info">
            <text class="stat-value">{{ statsData.totalCount }}</text>
            <text class="stat-label">总预约数</text>
          </view>
        </view>
        <view class="stat-card">
          <van-icon name="clock-o" size="48rpx" color="#ff976a" />
          <view class="stat-info">
            <text class="stat-value">{{ statsData.pendingCount }}</text>
            <text class="stat-label">待处理数</text>
          </view>
        </view>
        <view class="stat-card">
          <van-icon name="passed" size="48rpx" color="#07c160" />
          <view class="stat-info">
            <text class="stat-value">{{ statsData.completedCount }}</text>
            <text class="stat-label">已完成数</text>
          </view>
        </view>
        <view class="stat-card">
          <van-icon name="close" size="48rpx" color="#999" />
          <view class="stat-info">
            <text class="stat-value">{{ statsData.cancelledCount }}</text>
            <text class="stat-label">取消数</text>
          </view>
        </view>
        <view class="stat-card">
          <view class="completion-ring">
            <text class="ring-value">{{ completionRate }}%</text>
          </view>
          <text class="stat-label">完成率</text>
        </view>
        <view class="stat-card">
          <view class="completion-ring cancel-ring">
            <text class="ring-value">{{ cancellationRate }}%</text>
          </view>
          <text class="stat-label">取消率</text>
        </view>
      </view>

      <view class="section-card">
        <view class="section-header">
          <text class="section-title">预约趋势</text>
        </view>
        <view class="trend-list">
          <view v-for="item in statsData.trendData" :key="item.date" class="trend-item">
            <text class="trend-date">{{ item.date }}</text>
            <view class="trend-bar-container">
              <view class="trend-bar" :style="{ width: `${(item.count / maxTrendCount) * 100}%` }"></view>
            </view>
            <text class="trend-count">{{ item.count }}</text>
          </view>
        </view>
      </view>

      <view class="section-card">
        <view class="section-header">
          <text class="section-title">预约来源分析</text>
        </view>
        <view class="source-list">
          <view v-for="(item, index) in statsData.sourceData" :key="item.name" class="source-item">
            <view class="source-color" :style="{ backgroundColor: getSourceColor(index) }"></view>
            <text class="source-name">{{ item.name }}</text>
            <view class="source-bar-container">
              <view class="source-bar" :style="{ width: `${(item.value / totalSourceValue) * 100}%`, backgroundColor: getSourceColor(index) }"></view>
            </view>
            <text class="source-value">{{ item.value }}</text>
            <text class="source-percent">{{ getSourcePercent(item.value) }}%</text>
          </view>
        </view>
      </view>

      <view class="section-card">
        <view class="section-header">
          <text class="section-title">热门服务统计</text>
        </view>
        <view class="hot-service-list">
          <view v-for="item in statsData.hotServices" :key="item.name" class="hot-service-item">
            <text class="service-name">{{ item.name }}</text>
            <view class="service-bar-container">
              <view class="service-bar" :style="{ width: `${(item.count / maxHotServiceCount) * 100}%` }"></view>
            </view>
            <text class="service-count">{{ item.count }}次</text>
            <van-tag :type="item.count > 50 ? 'danger' : item.count > 20 ? 'warning' : 'default'" size="small">
              {{ item.count > 50 ? '热门' : item.count > 20 ? '一般' : '冷门' }}
            </van-tag>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'

interface StatsData {
  totalCount: number
  pendingCount: number
  completedCount: number
  cancelledCount: number
  growthRate: number
  trendData: Array<{ date: string; count: number }>
  sourceData: Array<{ name: string; value: number }>
  hourData: Array<{ hour: number; count: number }>
  hotServices: Array<{ name: string; count: number }>
}

const loading = ref(false)
const timeType = ref('today')

const timeButtons = [
  { label: '今日', value: 'today' },
  { label: '本周', value: 'week' },
  { label: '本月', value: 'month' },
  { label: '本年', value: 'year' },
  { label: '自定义', value: 'custom' }
]

const customDateRange = ref({ start: '', end: '' })

const statsData = ref<StatsData>({
  totalCount: 0,
  pendingCount: 0,
  completedCount: 0,
  cancelledCount: 0,
  growthRate: 0,
  trendData: [],
  sourceData: [],
  hourData: [],
  hotServices: []
})

const completionRate = computed(() => {
  if (statsData.value.totalCount === 0) return 0
  return Math.round((statsData.value.completedCount / statsData.value.totalCount) * 100)
})

const cancellationRate = computed(() => {
  if (statsData.value.totalCount === 0) return 0
  return Math.round((statsData.value.cancelledCount / statsData.value.totalCount) * 100)
})

const maxTrendCount = computed(() => {
  return Math.max(...statsData.value.trendData.map(t => t.count), 1)
})

const totalSourceValue = computed(() => {
  return statsData.value.sourceData.reduce((sum, s) => sum + s.value, 1)
})

const maxHotServiceCount = computed(() => {
  return Math.max(...statsData.value.hotServices.map(s => s.count), 1)
})

const sourceColors = ['#1989fa', '#07c160', '#ff976a', '#ee0a24', '#999']

const getSourceColor = (index: number) => sourceColors[index % sourceColors.length]

const getSourcePercent = (value: number) => {
  if (totalSourceValue.value === 0) return 0
  return Math.round((value / totalSourceValue.value) * 100)
}

const handleTimeTypeChange = (value: string) => {
  timeType.value = value
  if (value !== 'custom') {
    fetchStats()
  }
}

const fetchStats = async () => {
  loading.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 600))
    
    statsData.value = {
      totalCount: 156,
      pendingCount: 23,
      completedCount: 118,
      cancelledCount: 15,
      growthRate: 12.5,
      trendData: [
        { date: '2024-01-01', count: 18 },
        { date: '2024-01-02', count: 25 },
        { date: '2024-01-03', count: 22 },
        { date: '2024-01-04', count: 30 },
        { date: '2024-01-05', count: 28 },
        { date: '2024-01-06', count: 35 },
        { date: '2024-01-07', count: 42 }
      ],
      sourceData: [
        { name: '小程序', value: 68 },
        { name: 'APP', value: 45 },
        { name: '公众号', value: 28 },
        { name: '电话预约', value: 15 }
      ],
      hourData: [
        { hour: 9, count: 12 },
        { hour: 10, count: 25 },
        { hour: 11, count: 18 },
        { hour: 14, count: 22 },
        { hour: 15, count: 30 },
        { hour: 16, count: 28 }
      ],
      hotServices: [
        { name: '宠物美容', count: 58 },
        { name: '健康检查', count: 42 },
        { name: '疫苗接种', count: 35 },
        { name: '宠物寄养', count: 28 },
        { name: '行为训练', count: 18 }
      ]
    }
  } catch (error) {
    console.error('获取统计数据失败:', error)
    uni.showToast({ title: '获取统计数据失败', icon: 'none' })
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchStats()
})
</script>

<style scoped lang="scss">
.stats-page {
  min-height: 100vh;
  background: #f7f8fa;
  padding: 20rpx;
}

.filter-card {
  background: #fff;
  border-radius: 16rpx;
  padding: 20rpx;
  margin-bottom: 20rpx;
}

.time-buttons {
  display: flex;
  gap: 16rpx;
  flex-wrap: wrap;
}

.date-range {
  display: flex;
  align-items: center;
  gap: 16rpx;
  margin-top: 20rpx;
}

.date-separator {
  font-size: 26rpx;
  color: #999;
}

.loading-container {
  display: flex;
  justify-content: center;
  padding: 100rpx 0;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16rpx;
  margin-bottom: 20rpx;
}

.stat-card {
  background: #fff;
  border-radius: 16rpx;
  padding: 24rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12rpx;
}

.stat-info {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.stat-value {
  font-size: 36rpx;
  font-weight: 600;
  color: #333;
}

.stat-label {
  font-size: 22rpx;
  color: #999;
}

.completion-ring {
  width: 80rpx;
  height: 80rpx;
  border-radius: 50%;
  background: conic-gradient(#07c160 0%, #07c160 var(--percent, 75%), #f0f0f0 var(--percent, 75%), #f0f0f0 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  
  &.cancel-ring {
    background: conic-gradient(#ee0a24 0%, #ee0a24 var(--percent, 10%), #f0f0f0 var(--percent, 10%), #f0f0f0 100%);
  }
}

.ring-value {
  font-size: 22rpx;
  font-weight: 600;
  color: #333;
}

.section-card {
  background: #fff;
  border-radius: 16rpx;
  padding: 24rpx;
  margin-bottom: 20rpx;
}

.section-header {
  margin-bottom: 20rpx;
}

.section-title {
  font-size: 30rpx;
  font-weight: 600;
  color: #333;
}

.trend-list {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
}

.trend-item {
  display: flex;
  align-items: center;
  gap: 16rpx;
}

.trend-date {
  width: 160rpx;
  font-size: 24rpx;
  color: #666;
}

.trend-bar-container {
  flex: 1;
  height: 24rpx;
  background: #f0f0f0;
  border-radius: 12rpx;
  overflow: hidden;
}

.trend-bar {
  height: 100%;
  background: linear-gradient(90deg, #1989fa, #4fb8ff);
  border-radius: 12rpx;
  transition: width 0.3s;
}

.trend-count {
  width: 60rpx;
  font-size: 24rpx;
  color: #333;
  text-align: right;
}

.source-list {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
}

.source-item {
  display: flex;
  align-items: center;
  gap: 12rpx;
}

.source-color {
  width: 16rpx;
  height: 16rpx;
  border-radius: 4rpx;
}

.source-name {
  width: 100rpx;
  font-size: 26rpx;
  color: #333;
}

.source-bar-container {
  flex: 1;
  height: 20rpx;
  background: #f0f0f0;
  border-radius: 10rpx;
  overflow: hidden;
}

.source-bar {
  height: 100%;
  border-radius: 10rpx;
  transition: width 0.3s;
}

.source-value {
  width: 60rpx;
  font-size: 24rpx;
  color: #333;
  text-align: right;
}

.source-percent {
  width: 60rpx;
  font-size: 24rpx;
  color: #999;
  text-align: right;
}

.hot-service-list {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
}

.hot-service-item {
  display: flex;
  align-items: center;
  gap: 16rpx;
}

.service-name {
  width: 140rpx;
  font-size: 26rpx;
  color: #333;
}

.service-bar-container {
  flex: 1;
  height: 20rpx;
  background: #f0f0f0;
  border-radius: 10rpx;
  overflow: hidden;
}

.service-bar {
  height: 100%;
  background: linear-gradient(90deg, #ff976a, #ffb380);
  border-radius: 10rpx;
  transition: width 0.3s;
}

.service-count {
  width: 80rpx;
  font-size: 24rpx;
  color: #666;
  text-align: right;
}
</style>

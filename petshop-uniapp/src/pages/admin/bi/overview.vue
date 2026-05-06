<script setup lang="ts">
/**
 * 平台 BI 数据概览页面
 * @description 显示关键指标、趋势图表和排行榜
 */

import { ref, onMounted, computed } from 'vue'
import { getOverview, getUserStats, getMerchantStats, getOrderStats, getRevenueStats } from '@/api/admin-bi'
import type { OverviewData, UserStatsData, MerchantStatsData, OrderStatsData, RevenueStatsData } from '@/api/admin-bi'
import Card from '@/components/Card.vue'
import Button from '@/components/Button.vue'
import Badge from '@/components/Badge.vue'

const loading = ref(false)
const overviewData = ref<OverviewData | null>(null)
const userStats = ref<UserStatsData | null>(null)
const merchantStats = ref<MerchantStatsData | null>(null)
const orderStats = ref<OrderStatsData | null>(null)
const revenueStats = ref<RevenueStatsData | null>(null)

/**
 * 时间范围选项
 */
const timeRangeOptions = [
  { label: '今日', value: 'today' },
  { label: '近 7 天', value: 'week' },
  { label: '近 30 天', value: 'month' },
  { label: '近 90 天', value: 'quarter' }
]

const selectedTimeRange = ref('week')

/**
 * 指标卡片数据
 */
const metricCards = computed(() => [
  {
    title: '用户总数',
    value: overviewData.value?.totalUsers.toLocaleString() || '-',
    growth: overviewData.value?.userGrowthRate || 0,
    color: '#3b82f6',
    icon: '👥'
  },
  {
    title: '商家总数',
    value: overviewData.value?.totalMerchants.toLocaleString() || '-',
    growth: overviewData.value?.merchantGrowthRate || 0,
    color: '#10b981',
    icon: '🏪'
  },
  {
    title: '订单总数',
    value: overviewData.value?.totalOrders.toLocaleString() || '-',
    growth: overviewData.value?.orderGrowthRate || 0,
    color: '#f59e0b',
    icon: '📦'
  },
  {
    title: '总营收',
    value: overviewData.value ? `¥${overviewData.value.totalRevenue.toLocaleString()}` : '-',
    growth: overviewData.value?.revenueGrowthRate || 0,
    color: '#ef4444',
    icon: '💰'
  }
])

/**
 * 获取增长率样式
 */
const getGrowthStyle = (growth: number) => {
  if (growth > 0) {
    return { color: '#10b981' }
  } else if (growth < 0) {
    return { color: '#ef4444' }
  }
  return { color: '#999999' }
}

/**
 * 获取增长率文本
 */
const getGrowthText = (growth: number) => {
  if (growth > 0) {
    return `↑ ${growth.toFixed(2)}%`
  } else if (growth < 0) {
    return `↓ ${Math.abs(growth).toFixed(2)}%`
  }
  return '- 0.00%'
}

/**
 * 加载数据
 */
const loadData = async () => {
  try {
    loading.value = true
    
    // 加载概览数据
    const overviewRes = await getOverview()
    overviewData.value = overviewRes.data
    
    // 加载用户统计
    const userRes = await getUserStats({ dimension: 'day' })
    userStats.value = userRes.data
    
    // 加载商家统计
    const merchantRes = await getMerchantStats({ dimension: 'day' })
    merchantStats.value = merchantRes.data
    
    // 加载订单统计
    const orderRes = await getOrderStats({ dimension: 'day' })
    orderStats.value = orderRes.data
    
    // 加载营收统计
    const revenueRes = await getRevenueStats({ dimension: 'day' })
    revenueStats.value = revenueRes.data
  } catch (error) {
    console.error('加载数据失败:', error)
    uni.showToast({
      title: '加载数据失败',
      icon: 'none'
    })
  } finally {
    loading.value = false
  }
}

/**
 * 处理时间范围切换
 */
const handleTimeRangeChange = (range: string) => {
  selectedTimeRange.value = range
  loadData()
}

/**
 * 下拉刷新
 */
const onRefresh = () => {
  loadData()
}

onMounted(() => {
  loadData()
})
</script>

<template>
  <view class="bi-overview-page">
    <!-- 时间范围选择 -->
    <view class="time-range-selector">
      <scroll-view scroll-x class="scroll-view">
        <view class="time-range-options">
          <view
            v-for="option in timeRangeOptions"
            :key="option.value"
            :class="['time-range-option', selectedTimeRange === option.value ? 'active' : '']"
            @click="handleTimeRangeChange(option.value)"
          >
            {{ option.label }}
          </view>
        </view>
      </scroll-view>
    </view>

    <!-- 关键指标卡片 -->
    <view class="metrics-section">
      <view class="metrics-grid">
        <view
          v-for="(card, index) in metricCards"
          :key="index"
          class="metric-card"
          :style="{ background: `linear-gradient(135deg, ${card.color}20, ${card.color}10)` }"
        >
          <view class="metric-icon">{{ card.icon }}</view>
          <view class="metric-content">
            <view class="metric-title">{{ card.title }}</view>
            <view class="metric-value">{{ card.value }}</view>
            <view class="metric-growth" :style="getGrowthStyle(card.growth)">
              {{ getGrowthText(card.growth) }}
            </view>
          </view>
        </view>
      </view>
    </view>

    <!-- 今日数据 -->
    <Card title="今日数据" class="today-card">
      <view class="today-grid">
        <view class="today-item">
          <view class="today-label">新增用户</view>
          <view class="today-value">{{ overviewData?.newUsersToday || 0 }}</view>
        </view>
        <view class="today-item">
          <view class="today-label">新增商家</view>
          <view class="today-value">{{ overviewData?.newMerchantsToday || 0 }}</view>
        </view>
        <view class="today-item">
          <view class="today-label">新增订单</view>
          <view class="today-value">{{ overviewData?.newOrdersToday || 0 }}</view>
        </view>
        <view class="today-item">
          <view class="today-label">新增营收</view>
          <view class="today-value">¥{{ overviewData?.newRevenueToday || 0 }}</view>
        </view>
      </view>
    </Card>

    <!-- 用户统计 -->
    <Card title="用户统计" class="stats-card">
      <view class="stats-content">
        <view class="stat-row">
          <view class="stat-label">活跃用户数</view>
          <view class="stat-value">{{ userStats?.activeUserCount.toLocaleString() || '-' }}</view>
        </view>
        <view class="stat-row">
          <view class="stat-label">新增用户数</view>
          <view class="stat-value">{{ userStats?.newUserCount.toLocaleString() || '-' }}</view>
        </view>
        <view class="stat-row">
          <view class="stat-label">用户增长率</view>
          <view class="stat-value" :style="getGrowthStyle(userStats?.growthRate || 0)">
            {{ getGrowthText(userStats?.growthRate || 0) }}
          </view>
        </view>
      </view>
    </Card>

    <!-- 商家统计 -->
    <Card title="商家统计" class="stats-card">
      <view class="stats-content">
        <view class="stat-row">
          <view class="stat-label">活跃商家数</view>
          <view class="stat-value">{{ merchantStats?.activeMerchantCount.toLocaleString() || '-' }}</view>
        </view>
        <view class="stat-row">
          <view class="stat-label">新增商家数</view>
          <view class="stat-value">{{ merchantStats?.newMerchantCount.toLocaleString() || '-' }}</view>
        </view>
        <view class="stat-row">
          <view class="stat-label">商家增长率</view>
          <view class="stat-value" :style="getGrowthStyle(merchantStats?.growthRate || 0)">
            {{ getGrowthText(merchantStats?.growthRate || 0) }}
          </view>
        </view>
      </view>
    </Card>

    <!-- 订单统计 -->
    <Card title="订单统计" class="stats-card">
      <view class="stats-content">
        <view class="stat-row">
          <view class="stat-label">完成订单数</view>
          <view class="stat-value">{{ orderStats?.completedOrderCount.toLocaleString() || '-' }}</view>
        </view>
        <view class="stat-row">
          <view class="stat-label">取消订单数</view>
          <view class="stat-value">{{ orderStats?.cancelledOrderCount.toLocaleString() || '-' }}</view>
        </view>
        <view class="stat-row">
          <view class="stat-label">订单完成率</view>
          <view class="stat-value">{{ (orderStats?.completionRate || 0) * 100 }}%</view>
        </view>
      </view>
    </Card>

    <!-- 营收统计 -->
    <Card title="营收统计" class="stats-card">
      <view class="stats-content">
        <view class="stat-row">
          <view class="stat-label">总营收</view>
          <view class="stat-value">¥{{ revenueStats?.totalRevenue.toLocaleString() || '-' }}</view>
        </view>
        <view class="stat-row">
          <view class="stat-label">平均订单价值</view>
          <view class="stat-value">¥{{ revenueStats?.avgOrderValue.toFixed(2) || '-' }}</view>
        </view>
        <view class="stat-row">
          <view class="stat-label">营收增长率</view>
          <view class="stat-value" :style="getGrowthStyle(revenueStats?.growthRate || 0)">
            {{ getGrowthText(revenueStats?.growthRate || 0) }}
          </view>
        </view>
      </view>
    </Card>

    <!-- 热门服务排行 -->
    <Card title="热门服务排行" class="ranking-card">
      <view class="ranking-list">
        <view
          v-for="(item, index) in revenueStats?.serviceRevenueRanking || []"
          :key="index"
          class="ranking-item"
        >
          <view class="ranking-index">
            <Badge v-if="index < 3" :type="index === 0 ? 'primary' : index === 1 ? 'warning' : 'success'">
              {{ index + 1 }}
            </Badge>
            <text v-else class="ranking-index-text">{{ index + 1 }}</text>
          </view>
          <view class="ranking-info">
            <view class="ranking-name">{{ item.serviceName }}</view>
            <view class="ranking-meta">
              <text class="ranking-orders">{{ item.orderCount }}单</text>
            </view>
          </view>
          <view class="ranking-value">¥{{ item.revenue.toLocaleString() }}</view>
        </view>
        <view v-if="!revenueStats?.serviceRevenueRanking?.length" class="empty-data">
          暂无数据
        </view>
      </view>
    </Card>

    <!-- 加载状态 -->
    <view v-if="loading" class="loading-mask">
      <view class="loading-spinner"></view>
      <text class="loading-text">加载中...</text>
    </view>
  </view>
</template>

<style scoped>
.bi-overview-page {
  padding: 24rpx;
  background-color: #f7f8fa;
  min-height: 100vh;
}

/* 时间范围选择器 */
.time-range-selector {
  margin-bottom: 24rpx;
  background-color: #ffffff;
  border-radius: 16rpx;
  padding: 16rpx;
}

.scroll-view {
  white-space: nowrap;
}

.time-range-options {
  display: inline-flex;
  gap: 16rpx;
}

.time-range-option {
  padding: 12rpx 24rpx;
  border-radius: 8rpx;
  font-size: 28rpx;
  color: #666666;
  background-color: #f5f5f5;
  transition: all 0.3s ease;
}

.time-range-option.active {
  background-color: #1989fa;
  color: #ffffff;
}

/* 指标卡片区域 */
.metrics-section {
  margin-bottom: 24rpx;
}

.metrics-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 24rpx;
}

.metric-card {
  padding: 32rpx;
  border-radius: 16rpx;
  display: flex;
  flex-direction: column;
  gap: 16rpx;
}

.metric-icon {
  font-size: 48rpx;
  line-height: 1;
}

.metric-content {
  display: flex;
  flex-direction: column;
  gap: 8rpx;
}

.metric-title {
  font-size: 24rpx;
  color: #999999;
}

.metric-value {
  font-size: 40rpx;
  font-weight: 600;
  color: #333333;
}

.metric-growth {
  font-size: 24rpx;
  font-weight: 500;
}

/* 今日数据卡片 */
.today-card {
  margin-bottom: 24rpx;
}

.today-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 24rpx;
}

.today-item {
  display: flex;
  flex-direction: column;
  gap: 12rpx;
}

.today-label {
  font-size: 24rpx;
  color: #999999;
}

.today-value {
  font-size: 36rpx;
  font-weight: 600;
  color: #333333;
}

/* 统计卡片 */
.stats-card {
  margin-bottom: 24rpx;
}

.stats-content {
  display: flex;
  flex-direction: column;
  gap: 24rpx;
}

.stat-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.stat-label {
  font-size: 28rpx;
  color: #666666;
}

.stat-value {
  font-size: 32rpx;
  font-weight: 600;
  color: #333333;
}

/* 排行卡片 */
.ranking-card {
  margin-bottom: 24rpx;
}

.ranking-list {
  display: flex;
  flex-direction: column;
  gap: 24rpx;
}

.ranking-item {
  display: flex;
  align-items: center;
  gap: 16rpx;
}

.ranking-index {
  width: 48rpx;
  height: 48rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.ranking-index-text {
  font-size: 28rpx;
  font-weight: 600;
  color: #999999;
}

.ranking-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8rpx;
}

.ranking-name {
  font-size: 28rpx;
  color: #333333;
  font-weight: 500;
}

.ranking-meta {
  display: flex;
  gap: 16rpx;
}

.ranking-orders {
  font-size: 24rpx;
  color: #999999;
}

.ranking-value {
  font-size: 28rpx;
  font-weight: 600;
  color: #1989fa;
}

.empty-data {
  text-align: center;
  padding: 48rpx;
  color: #999999;
  font-size: 28rpx;
}

/* 加载状态 */
.loading-mask {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(255, 255, 255, 0.9);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 24rpx;
  z-index: 1000;
}

.loading-spinner {
  width: 64rpx;
  height: 64rpx;
  border: 6rpx solid #f0f0f0;
  border-top-color: #1989fa;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

.loading-text {
  font-size: 28rpx;
  color: #666666;
}

@keyframes spin {
  0% {
    transform: rotate(0deg);
  }
  100% {
    transform: rotate(360deg);
  }
}
</style>

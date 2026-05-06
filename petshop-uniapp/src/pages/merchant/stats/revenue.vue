<template>
  <view class="revenue-stats-page">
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
        <van-field
          v-model="customDateRange.start"
          type="date"
          placeholder="开始日期"
          @change="handleCustomDateChange"
        />
        <text class="date-separator">至</text>
        <van-field
          v-model="customDateRange.end"
          type="date"
          placeholder="结束日期"
          @change="handleCustomDateChange"
        />
      </view>
    </view>

    <view v-if="loading" class="loading-container">
      <van-loading size="48rpx" />
    </view>

    <view v-else>
      <view class="stats-cards">
        <view class="stat-card main-card">
          <text class="card-label">总营收</text>
          <text class="card-value">¥{{ formatMoney(statsData.totalRevenue) }}</text>
          <view class="card-trend" :class="statsData.growthRate >= 0 ? 'up' : 'down'">
            <van-icon :name="statsData.growthRate >= 0 ? 'arrow' : 'arrow'" />
            <text class="trend-text">{{ Math.abs(statsData.growthRate) }}%</text>
          </view>
        </view>

        <view class="stat-card">
          <van-icon name="bag-o" size="48rpx" color="#1989fa" />
          <text class="stat-label">服务收入</text>
          <text class="stat-value">¥{{ formatMoney(statsData.serviceRevenue) }}</text>
        </view>

        <view class="stat-card">
          <van-icon name="shopping-cart-o" size="48rpx" color="#07c160" />
          <text class="stat-label">商品收入</text>
          <text class="stat-value">¥{{ formatMoney(statsData.productRevenue) }}</text>
        </view>

        <view class="stat-card">
          <van-icon name="orders-o" size="48rpx" color="#ff976a" />
          <text class="stat-label">订单数</text>
          <text class="stat-value">{{ statsData.orderCount }}</text>
        </view>

        <view class="stat-card">
          <van-icon name="gold-coin-o" size="48rpx" color="#7232dd" />
          <text class="stat-label">客单价</text>
          <text class="stat-value">¥{{ statsData.avgOrderValue.toFixed(2) }}</text>
        </view>
      </view>

      <view class="section-card">
        <view class="section-header">
          <text class="section-title">营收趋势</text>
        </view>
        <view class="trend-list">
          <view
            v-for="item in statsData.dailyRevenue"
            :key="item.date"
            class="trend-item"
          >
            <text class="trend-date">{{ formatDate(item.date) }}</text>
            <view class="trend-bar-container">
              <view
                class="trend-bar"
                :style="{ width: `${getPercent(item.totalAmount)}%` }"
              />
            </view>
            <text class="trend-amount">¥{{ item.totalAmount.toFixed(2) }}</text>
          </view>
        </view>
      </view>

      <view class="section-card">
        <view class="section-header">
          <text class="section-title">收入构成</text>
        </view>
        <view class="composition-list">
          <view class="composition-item">
            <view class="composition-label">
              <view class="color-dot service-dot" />
              <text>服务收入</text>
            </view>
            <view class="composition-bar-container">
              <view
                class="composition-bar service-bar"
                :style="{ width: `${getServicePercent()}%` }"
              />
            </view>
            <text class="composition-value">¥{{ formatMoney(statsData.serviceRevenue) }}</text>
            <text class="composition-percent">{{ getServicePercent() }}%</text>
          </view>
          <view class="composition-item">
            <view class="composition-label">
              <view class="color-dot product-dot" />
              <text>商品收入</text>
            </view>
            <view class="composition-bar-container">
              <view
                class="composition-bar product-bar"
                :style="{ width: `${getProductPercent()}%` }"
              />
            </view>
            <text class="composition-value">¥{{ formatMoney(statsData.productRevenue) }}</text>
            <text class="composition-percent">{{ getProductPercent() }}%</text>
          </view>
        </view>
      </view>

      <view class="section-card">
        <view class="section-header">
          <text class="section-title">热门服务</text>
        </view>
        <view class="ranking-list">
          <view
            v-for="(item, index) in statsData.topServices"
            :key="item.name"
            class="ranking-item"
          >
            <view class="rank-num" :class="getRankClass(index)">
              {{ index + 1 }}
            </view>
            <text class="ranking-name">{{ item.name }}</text>
            <text class="ranking-count">{{ item.count }}次</text>
            <text class="ranking-revenue">¥{{ item.revenue.toFixed(2) }}</text>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import type { RevenueStats, RevenueQuery } from '@/api/merchant-stats'
import { getRevenueStats } from '@/api/merchant-stats'

const loading = ref(false)
const timeType = ref<'today' | 'week' | 'month' | 'year' | 'custom'>('month')
const customDateRange = ref({ start: '', end: '' })

const statsData = ref<RevenueStats>({
  totalRevenue: 0,
  serviceRevenue: 0,
  productRevenue: 0,
  orderCount: 0,
  avgOrderValue: 0,
  growthRate: 0,
  dailyRevenue: [],
  topServices: [],
  topProducts: []
})

const timeButtons = [
  { label: '今日', value: 'today' },
  { label: '本周', value: 'week' },
  { label: '本月', value: 'month' },
  { label: '本年', value: 'year' },
  { label: '自定义', value: 'custom' }
]

const formatMoney = (amount: number) => {
  if (amount >= 10000) {
    return (amount / 10000).toFixed(1) + '万'
  }
  return amount.toFixed(2)
}

const formatDate = (date: string) => {
  return new Date(date).toLocaleDateString('zh-CN', { month: '2-digit', day: '2-digit' })
}

const getPercent = (amount: number) => {
  const maxAmount = Math.max(...statsData.value.dailyRevenue.map(d => d.totalAmount), 1)
  return (amount / maxAmount) * 100
}

const getServicePercent = () => {
  const total = statsData.value.serviceRevenue + statsData.value.productRevenue
  if (total === 0) return 0
  return Math.round((statsData.value.serviceRevenue / total) * 100)
}

const getProductPercent = () => {
  const total = statsData.value.serviceRevenue + statsData.value.productRevenue
  if (total === 0) return 0
  return Math.round((statsData.value.productRevenue / total) * 100)
}

const getRankClass = (index: number) => {
  if (index === 0) return 'rank-1'
  if (index === 1) return 'rank-2'
  if (index === 2) return 'rank-3'
  return ''
}

const fetchStats = async () => {
  loading.value = true
  try {
    const query: RevenueQuery = {
      type: timeType.value,
      startDate: timeType.value === 'custom' ? customDateRange.value.start : undefined,
      endDate: timeType.value === 'custom' ? customDateRange.value.end : undefined
    }

    const res = await getRevenueStats(query)
    statsData.value = res
  } catch (error) {
    console.error('获取营收统计失败:', error)
    uni.showToast({ title: '加载失败', icon: 'none' })
  } finally {
    loading.value = false
  }
}

const handleTimeTypeChange = (value: 'today' | 'week' | 'month' | 'year' | 'custom') => {
  timeType.value = value
  if (value !== 'custom') {
    fetchStats()
  }
}

const handleCustomDateChange = () => {
  if (timeType.value === 'custom' && customDateRange.value.start && customDateRange.value.end) {
    fetchStats()
  }
}

onMounted(() => {
  fetchStats()
})
</script>

<style scoped lang="scss">
.revenue-stats-page {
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
  gap: 12rpx;
  flex-wrap: wrap;
}

.date-range {
  display: flex;
  align-items: center;
  gap: 16rpx;
  margin-top: 16rpx;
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

.stats-cards {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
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

  &.main-card {
    grid-column: span 2;
    position: relative;
  }
}

.card-label {
  font-size: 26rpx;
  color: #999;
}

.card-value {
  font-size: 48rpx;
  font-weight: 600;
  color: #ff6b00;
}

.card-trend {
  display: flex;
  align-items: center;
  gap: 4rpx;
  font-size: 24rpx;

  &.up {
    color: #f44;
  }

  &.down {
    color: #07c160;

    .van-icon {
      transform: rotate(180deg);
    }
  }
}

.stat-label {
  font-size: 24rpx;
  color: #999;
}

.stat-value {
  font-size: 32rpx;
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
  width: 100rpx;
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
  background: linear-gradient(90deg, #ff6b00, #ffb380);
  border-radius: 12rpx;
  transition: width 0.3s;
}

.trend-amount {
  width: 120rpx;
  font-size: 24rpx;
  font-weight: 500;
  color: #333;
  text-align: right;
}

.composition-list {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

.composition-item {
  display: flex;
  align-items: center;
  gap: 12rpx;
}

.composition-label {
  display: flex;
  align-items: center;
  gap: 8rpx;
  width: 120rpx;
}

.color-dot {
  width: 16rpx;
  height: 16rpx;
  border-radius: 4rpx;

  &.service-dot {
    background: #3b82f6;
  }

  &.product-dot {
    background: #22c55e;
  }
}

.composition-bar-container {
  flex: 1;
  height: 20rpx;
  background: #f0f0f0;
  border-radius: 10rpx;
  overflow: hidden;
}

.composition-bar {
  height: 100%;
  transition: width 0.3s;

  &.service-bar {
    background: #3b82f6;
  }

  &.product-bar {
    background: #22c55e;
  }
}

.composition-value {
  width: 120rpx;
  font-size: 24rpx;
  font-weight: 500;
  color: #333;
  text-align: right;
}

.composition-percent {
  width: 60rpx;
  font-size: 24rpx;
  color: #999;
  text-align: right;
}

.ranking-list {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
}

.ranking-item {
  display: flex;
  align-items: center;
  gap: 16rpx;
}

.rank-num {
  width: 48rpx;
  height: 48rpx;
  border-radius: 50%;
  background: #f0f0f0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24rpx;
  font-weight: 600;
  color: #666;

  &.rank-1 {
    background: #ffd700;
    color: #fff;
  }

  &.rank-2 {
    background: #c0c0c0;
    color: #fff;
  }

  &.rank-3 {
    background: #cd7f32;
    color: #fff;
  }
}

.ranking-name {
  flex: 1;
  font-size: 26rpx;
  color: #333;
}

.ranking-count {
  font-size: 24rpx;
  color: #666;
}

.ranking-revenue {
  font-size: 26rpx;
  font-weight: 600;
  color: #ff6b00;
}
</style>

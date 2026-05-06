<template>
  <view class="quality-monitor-page">
    <!-- 质量数据卡片 -->
    <view class="stats-grid">
      <view class="stat-card">
        <view class="stat-icon bg-blue">
          <text>⭐</text>
        </view>
        <view class="stat-info">
          <text class="stat-value">{{ stats.satisfactionRate }}%</text>
          <text class="stat-label">满意度</text>
        </view>
      </view>
      <view class="stat-card">
        <view class="stat-icon bg-red">
          <text>📋</text>
        </view>
        <view class="stat-info">
          <text class="stat-value">{{ stats.complaintRate }}%</text>
          <text class="stat-label">投诉率</text>
        </view>
      </view>
      <view class="stat-card">
        <view class="stat-icon bg-green">
          <text>👍</text>
        </view>
        <view class="stat-info">
          <text class="stat-value">{{ stats.goodReviewRate }}%</text>
          <text class="stat-label">好评率</text>
        </view>
      </view>
      <view class="stat-card">
        <view class="stat-icon bg-orange">
          <text>🔢</text>
        </view>
        <view class="stat-info">
          <text class="stat-value">{{ stats.avgSatisfaction }}</text>
          <text class="stat-label">平均评分</text>
        </view>
      </view>
    </view>

    <!-- 满意度趋势 -->
    <view class="chart-section">
      <view class="section-header">
        <text class="section-title">满意度趋势</text>
        <view class="trend-indicator">
          <text class="trend-icon">📈</text>
          <text class="trend-value">+2.5%</text>
        </view>
      </view>
      <view class="trend-chart">
        <view class="chart-bars">
          <view
            v-for="(item, index) in satisfactionTrend"
            :key="index"
            class="chart-bar-item"
          >
            <view
              class="chart-bar"
              :style="{ height: `${(item.rating / 5) * 200}rpx` }"
            ></view>
            <text class="chart-date">{{ item.date }}</text>
            <text class="chart-value">{{ item.rating }}</text>
          </view>
        </view>
      </view>
    </view>

    <!-- 服务质量排行 -->
    <view class="ranking-section">
      <view class="section-header">
        <text class="section-title">服务质量排行</text>
        <text class="section-more" @click="handleViewMoreRanking">更多 ›</text>
      </view>
      <view class="ranking-list">
        <view
          v-for="(item, index) in qualityRanking"
          :key="index"
          class="ranking-item"
        >
          <view :class="['rank-number', getRankClass(index)]">
            {{ index + 1 }}
          </view>
          <view class="ranking-info">
            <text class="ranking-name">{{ item.name }}</text>
            <view class="ranking-stats">
              <text class="ranking-stat">服务 {{ item.services }}次</text>
              <text class="ranking-stat">评分 {{ item.rating }}</text>
            </view>
          </view>
          <view class="ranking-score">
            <text class="score-value">{{ item.score }}</text>
            <text class="score-label">分</text>
          </view>
        </view>
      </view>
    </view>

    <!-- 异常预警 -->
    <view class="warning-section">
      <view class="section-header">
        <view class="header-with-badge">
          <text class="section-title">异常预警</text>
          <view v-if="warnings.length > 0" class="warning-badge">
            {{ warnings.length }}
          </view>
        </view>
        <text class="section-more" @click="handleViewAllWarnings">查看全部 ›</text>
      </view>
      <view v-if="warnings.length === 0" class="no-warning">
        <text class="no-warning-icon">✅</text>
        <text class="no-warning-text">暂无异常预警</text>
      </view>
      <view v-else class="warning-list">
        <view
          v-for="(warning, index) in warnings"
          :key="index"
          :class="['warning-item', getWarningLevelClass(warning.level)]"
        >
          <view class="warning-content">
            <text class="warning-icon">{{ getWarningIcon(warning.level) }}</text>
            <text class="warning-text">{{ warning.message }}</text>
          </view>
          <text class="warning-time">{{ warning.time }}</text>
        </view>
      </view>
    </view>

    <!-- 快捷入口 -->
    <view class="quick-actions">
      <view class="action-item" @click="handleGoToComplaints">
        <view class="action-icon bg-red">
          <text>📝</text>
        </view>
        <text class="action-label">投诉处理</text>
      </view>
      <view class="action-item" @click="handleViewSatisfactionDetail">
        <view class="action-icon bg-green">
          <text>📊</text>
        </view>
        <text class="action-label">满意度详情</text>
      </view>
      <view class="action-item" @click="handleViewServiceQuality">
        <view class="action-icon bg-blue">
          <text>🏆</text>
        </view>
        <text class="action-label">服务质量</text>
      </view>
      <view class="action-item" @click="handleRefreshData">
        <view class="action-icon bg-orange">
          <text>🔄</text>
        </view>
        <text class="action-label">刷新数据</text>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import type { QualityStats, SatisfactionStats } from '@/api/merchant-quality'
import { getQualityStats, getSatisfactionStats, getServiceQualityRanking, getQualityWarnings } from '@/api/merchant-quality'

const loading = ref(false)
const stats = ref({
  totalServices: 0,
  totalComplaints: 0,
  complaintRate: 0,
  avgSatisfaction: 0,
  satisfactionRate: 0,
  goodReviewRate: 0
})

const satisfactionTrend = ref([
  { date: '周一', rating: 4.2 },
  { date: '周二', rating: 4.5 },
  { date: '周三', rating: 4.3 },
  { date: '周四', rating: 4.7 },
  { date: '周五', rating: 4.6 },
  { date: '周六', rating: 4.8 },
  { date: '周日', rating: 4.9 }
])

const qualityRanking = ref([
  { name: '张师傅', services: 128, rating: 4.9, score: 98.5 },
  { name: '李师傅', services: 115, rating: 4.8, score: 97.2 },
  { name: '王师傅', services: 103, rating: 4.7, score: 96.8 },
  { name: '赵师傅', services: 98, rating: 4.6, score: 95.5 },
  { name: '刘师傅', services: 92, rating: 4.5, score: 94.3 }
])

const warnings = ref([
  { level: 'high', message: '今日投诉率较昨日上升 50%', time: '10:30' },
  { level: 'medium', message: '张师傅满意度低于平均水平', time: '09:15' }
])

const getRankClass = (index: number) => {
  if (index === 0) return 'rank-gold'
  if (index === 1) return 'rank-silver'
  if (index === 2) return 'rank-bronze'
  return ''
}

const getWarningLevelClass = (level: string) => {
  const map: Record<string, string> = {
    high: 'warning-high',
    medium: 'warning-medium',
    low: 'warning-low'
  }
  return map[level] || ''
}

const getWarningIcon = (level: string) => {
  const map: Record<string, string> = {
    high: '🔴',
    medium: '🟡',
    low: '🔵'
  }
  return map[level] || '⚪'
}

const fetchQualityStats = async () => {
  try {
    const data = await getQualityStats()
    stats.value = {
      totalServices: data.totalServices || 0,
      totalComplaints: data.totalComplaints || 0,
      complaintRate: data.complaintRate || 0,
      avgSatisfaction: data.avgSatisfaction || 0,
      satisfactionRate: data.satisfactionRate || 0,
      goodReviewRate: data.goodReviewRate || 0
    }
  } catch (error) {
    console.error('获取质量统计失败:', error)
  }
}

const fetchSatisfactionStats = async () => {
  try {
    const data = await getSatisfactionStats()
    // 更新满意度趋势
    if (data.trend && data.trend.length > 0) {
      satisfactionTrend.value = data.trend.map((item: any) => ({
        date: item.date.substring(5),
        rating: item.avgRating
      }))
    }
  } catch (error) {
    console.error('获取满意度统计失败:', error)
  }
}

const fetchQualityRanking = async () => {
  try {
    const data = await getServiceQualityRanking({ limit: 5 })
    if (data && data.length > 0) {
      qualityRanking.value = data
    }
  } catch (error) {
    console.error('获取质量排行失败:', error)
  }
}

const fetchWarnings = async () => {
  try {
    const data = await getQualityWarnings()
    if (data && data.length > 0) {
      warnings.value = data
    }
  } catch (error) {
    console.error('获取预警失败:', error)
  }
}

const handleViewMoreRanking = () => {
  uni.showToast({ title: '排行详情开发中', icon: 'none' })
}

const handleViewAllWarnings = () => {
  uni.showToast({ title: '预警列表开发中', icon: 'none' })
}

const handleGoToComplaints = () => {
  uni.navigateTo({ url: '/pages/merchant/quality/complaint' })
}

const handleViewSatisfactionDetail = () => {
  uni.showToast({ title: '满意度详情开发中', icon: 'none' })
}

const handleViewServiceQuality = () => {
  uni.showToast({ title: '服务质量开发中', icon: 'none' })
}

const handleRefreshData = () => {
  loading.value = true
  Promise.all([
    fetchQualityStats(),
    fetchSatisfactionStats(),
    fetchQualityRanking(),
    fetchWarnings()
  ]).finally(() => {
    loading.value = false
    uni.showToast({ title: '刷新成功', icon: 'success' })
  })
}

onMounted(() => {
  Promise.all([
    fetchQualityStats(),
    fetchSatisfactionStats(),
    fetchQualityRanking(),
    fetchWarnings()
  ])
})
</script>

<style scoped lang="scss">
.quality-monitor-page {
  min-height: 100vh;
  background: #f7f8fa;
  padding: 20rpx;
}

.stats-grid {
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
  align-items: center;
  gap: 20rpx;
}

.stat-icon {
  width: 80rpx;
  height: 80rpx;
  border-radius: 16rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 40rpx;

  &.bg-blue { background: #e3f2fd; }
  &.bg-red { background: #ffebee; }
  &.bg-green { background: #e8f5e9; }
  &.bg-orange { background: #fff3e0; }
}

.stat-info {
  display: flex;
  flex-direction: column;
}

.stat-value {
  font-size: 32rpx;
  font-weight: 600;
  color: #333;
}

.stat-label {
  font-size: 24rpx;
  color: #999;
  margin-top: 4rpx;
}

.chart-section,
.ranking-section,
.warning-section {
  background: #fff;
  border-radius: 16rpx;
  padding: 24rpx;
  margin-bottom: 20rpx;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20rpx;
}

.section-title {
  font-size: 30rpx;
  font-weight: 600;
  color: #333;
}

.trend-indicator {
  display: flex;
  align-items: center;
  gap: 8rpx;
  font-size: 26rpx;
  color: #07c160;
}

.section-more {
  font-size: 26rpx;
  color: #1989fa;
}

.header-with-badge {
  display: flex;
  align-items: center;
  gap: 12rpx;
}

.warning-badge {
  background: #fa5151;
  color: #fff;
  font-size: 20rpx;
  padding: 4rpx 12rpx;
  border-radius: 20rpx;
}

.trend-chart {
  padding: 20rpx 0;
}

.chart-bars {
  display: flex;
  justify-content: space-around;
  align-items: flex-end;
  height: 240rpx;
}

.chart-bar-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8rpx;
}

.chart-bar {
  width: 40rpx;
  background: linear-gradient(180deg, #1989fa, #39b9ff);
  border-radius: 8rpx 8rpx 0 0;
  transition: height 0.3s;
}

.chart-date {
  font-size: 22rpx;
  color: #999;
}

.chart-value {
  font-size: 24rpx;
  font-weight: 600;
  color: #333;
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
  padding: 16rpx;
  background: #fafafa;
  border-radius: 12rpx;
}

.rank-number {
  width: 50rpx;
  height: 50rpx;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24rpx;
  font-weight: 600;
  color: #fff;

  &.rank-gold { background: linear-gradient(135deg, #ffd700, #ffed4e); }
  &.rank-silver { background: linear-gradient(135deg, #c0c0c0, #e8e8e8); }
  &.rank-bronze { background: linear-gradient(135deg, #cd7f32, #e8a87c); }
}

.ranking-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8rpx;
}

.ranking-name {
  font-size: 28rpx;
  font-weight: 500;
  color: #333;
}

.ranking-stats {
  display: flex;
  gap: 20rpx;
}

.ranking-stat {
  font-size: 24rpx;
  color: #999;
}

.ranking-score {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.score-value {
  font-size: 32rpx;
  font-weight: 600;
  color: #1989fa;
}

.score-label {
  font-size: 22rpx;
  color: #999;
}

.warning-list {
  display: flex;
  flex-direction: column;
  gap: 12rpx;
}

.warning-item {
  padding: 16rpx;
  border-radius: 12rpx;
  display: flex;
  justify-content: space-between;
  align-items: center;

  &.warning-high { background: #ffebee; border-left: 4rpx solid #fa5151; }
  &.warning-medium { background: #fff3e0; border-left: 4rpx solid #ff976a; }
  &.warning-low { background: #e3f2fd; border-left: 4rpx solid #1989fa; }
}

.warning-content {
  display: flex;
  align-items: center;
  gap: 12rpx;
}

.warning-icon {
  font-size: 32rpx;
}

.warning-text {
  font-size: 26rpx;
  color: #333;
}

.warning-time {
  font-size: 24rpx;
  color: #999;
}

.no-warning {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 60rpx 0;
}

.no-warning-icon {
  font-size: 80rpx;
  margin-bottom: 16rpx;
}

.no-warning-text {
  color: #999;
  font-size: 28rpx;
}

.quick-actions {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20rpx;
  padding: 20rpx 0;
}

.action-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12rpx;
}

.action-icon {
  width: 80rpx;
  height: 80rpx;
  border-radius: 20rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 40rpx;

  &.bg-red { background: linear-gradient(135deg, #fa5151, #ff7875); }
  &.bg-green { background: linear-gradient(135deg, #07c160, #52c41a); }
  &.bg-blue { background: linear-gradient(135deg, #1989fa, #39b9ff); }
  &.bg-orange { background: linear-gradient(135deg, #ff976a, #ffc58f); }
}

.action-label {
  font-size: 24rpx;
  color: #666;
  text-align: center;
}
</style>

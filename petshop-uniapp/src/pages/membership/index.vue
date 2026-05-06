<script setup lang="ts">
/**
 * 会员中心页面
 * 显示会员信息、等级、积分、权益等
 */
import { ref, computed, onMounted } from 'vue'
import { getMembershipLevels, getUserMembership, type MembershipLevel, type UserMembership } from '@/api/membership'

const loading = ref(false)
const activeTab = ref('my-membership')
const membershipLevels = ref<MembershipLevel[]>([])
const userMembership = ref<UserMembership | null>(null)

const tabs = [
  { key: 'my-membership', title: '我的会员' },
  { key: 'levels', title: '会员等级' },
  { key: 'benefits', title: '会员权益' }
]

const benefits = [
  { icon: '💰', title: '会员折扣', description: '享受专属折扣优惠' },
  { icon: '🎁', title: '积分加倍', description: '消费积分翻倍累计' },
  { icon: '⭐', title: '优先服务', description: '预约服务优先安排' },
  { icon: '🎂', title: '生日礼包', description: '会员生日专属礼包' },
  { icon: '🎧', title: '专属客服', description: 'VIP 专属客服支持' },
  { icon: '🚀', title: '免费升级', description: '优先体验新服务' }
]

const sortedLevels = computed(() => {
  return [...membershipLevels.value].sort((a, b) => b.discount - a.discount)
})

const daysUntilExpiry = computed(() => {
  if (!userMembership.value || userMembership.value.status === 'expired') return 0
  const endDate = new Date(userMembership.value.endDate)
  const now = new Date()
  const diff = endDate.getTime() - now.getTime()
  return Math.ceil(diff / (1000 * 60 * 60 * 24))
})

const progressToNextLevel = computed(() => {
  if (!userMembership.value) return 0
  const currentLevel = membershipLevels.value.find(l => l.id === userMembership.value?.levelId)
  const nextLevel = membershipLevels.value.find(l => l.minPoints > (currentLevel?.minPoints || 0))
  if (!nextLevel) return 100
  const progress = ((userMembership.value.points - (currentLevel?.minPoints || 0)) / (nextLevel.minPoints - (currentLevel?.minPoints || 0))) * 100
  return Math.min(100, Math.max(0, progress))
})

const getLevelColor = (index: number) => {
  const colors = ['#CD7F32', '#C0C0C0', '#FFD700', '#b9f2ff']
  return colors[index] || '#999999'
}

const fetchMembershipLevels = async () => {
  loading.value = true
  try {
    const res = await getMembershipLevels()
    membershipLevels.value = res || []
  } catch (error) {
    console.error('获取会员等级失败', error)
    uni.showToast({
      title: '获取会员等级失败',
      icon: 'none'
    })
  } finally {
    loading.value = false
  }
}

const fetchUserMembership = async () => {
  try {
    const res = await getUserMembership()
    userMembership.value = res || null
  } catch (error) {
    console.error('获取会员信息失败', error)
  }
}

const handleTabChange = (tab: any) => {
  activeTab.value = tab.detail.value
}

const handleUpgrade = () => {
  if (!userMembership.value) return
  const currentLevel = membershipLevels.value.find(l => l.id === userMembership.value?.levelId)
  const nextLevel = membershipLevels.value.find(l => l.minPoints > (currentLevel?.minPoints || 0))
  if (nextLevel) {
    uni.showModal({
      title: '升级会员',
      content: `升级到${nextLevel.name}需要${nextLevel.minPoints}积分，确认升级吗？`,
      success: (res) => {
        if (res.confirm) {
          uni.showToast({
            title: '升级成功',
            icon: 'success'
          })
        }
      }
    })
  } else {
    uni.showToast({
      title: '您已是最高等级会员',
      icon: 'none'
    })
  }
}

onMounted(() => {
  fetchMembershipLevels()
  fetchUserMembership()
})
</script>

<template>
  <view class="membership-page">
    <view class="page-header">
      <text class="page-title">会员中心</text>
      <text class="page-desc">尊享会员服务，享受更多优惠</text>
    </view>

    <view class="tabs-section">
      <scroll-view scroll-x class="tabs-scroll">
        <view class="tabs">
          <view
            v-for="tab in tabs"
            :key="tab.key"
            :class="['tab-item', activeTab === tab.key ? 'active' : '']"
            @click="activeTab = tab.key"
          >
            <text class="tab-text">{{ tab.title }}</text>
          </view>
        </view>
      </scroll-view>
    </view>

    <view v-if="loading" class="loading-container">
      <text class="loading-text">加载中...</text>
    </view>

    <view v-else class="content-section">
      <view v-if="activeTab === 'my-membership'" class="my-membership">
        <view v-if="userMembership" class="membership-card">
          <view class="card-header">
            <view class="level-info">
              <text class="level-icon">👑</text>
              <view class="level-texts">
                <text class="level-name">{{ userMembership.levelName }}</text>
                <text class="level-desc">尊享{{ (userMembership.discount * 100).toFixed(0) }}折优惠</text>
              </view>
            </view>
            <view class="status-badge" :class="userMembership.status === 'active' ? 'active' : 'expired'">
              {{ userMembership.status === 'active' ? '生效中' : '已过期' }}
            </view>
          </view>

          <view class="card-stats">
            <view class="stat-item">
              <text class="stat-value">{{ userMembership.points }}</text>
              <text class="stat-label">当前积分</text>
            </view>
            <view class="stat-divider"></view>
            <view class="stat-item">
              <text class="stat-value">{{ (userMembership.discount * 100).toFixed(0) }}%</text>
              <text class="stat-label">折扣率</text>
            </view>
            <view class="stat-divider"></view>
            <view class="stat-item">
              <text class="stat-value">{{ daysUntilExpiry }}</text>
              <text class="stat-label">剩余天数</text>
            </view>
          </view>

          <view class="progress-section">
            <view class="progress-header">
              <text class="progress-label">升级进度</text>
              <text class="progress-value">{{ Math.round(progressToNextLevel) }}%</text>
            </view>
            <view class="progress-bar">
              <view class="progress-fill" :style="{ width: progressToNextLevel + '%' }"></view>
            </view>
          </view>

          <view class="card-dates">
            <view class="date-item">
              <text class="date-label">生效日期</text>
              <text class="date-value">{{ userMembership.startDate }}</text>
            </view>
            <view class="date-item">
              <text class="date-label">到期日期</text>
              <text class="date-value">{{ userMembership.endDate }}</text>
            </view>
          </view>

          <view class="card-actions">
            <button class="action-btn primary" @click="handleUpgrade">升级会员</button>
            <button class="action-btn secondary">查看权益</button>
          </view>
        </view>

        <view v-else class="not-member">
          <text class="not-member-icon">🎫</text>
          <text class="not-member-text">您还不是会员</text>
          <button class="join-btn">立即加入</button>
        </view>

        <view class="benefits-preview">
          <view class="section-title">会员权益</view>
          <view class="benefits-grid">
            <view
              v-for="(benefit, index) in benefits"
              :key="index"
              class="benefit-item"
            >
              <text class="benefit-icon">{{ benefit.icon }}</text>
              <text class="benefit-title">{{ benefit.title }}</text>
              <text class="benefit-desc">{{ benefit.description }}</text>
            </view>
          </view>
        </view>
      </view>

      <view v-if="activeTab === 'levels'" class="levels-section">
        <view class="levels-grid">
          <view
            v-for="(level, index) in sortedLevels"
            :key="level.id"
            class="level-card"
            :style="{ borderTopColor: getLevelColor(index) }"
          >
            <view class="level-header" :style="{ backgroundColor: getLevelColor(index) }">
              <text class="level-emoji">🏆</text>
              <text class="level-name">{{ level.name }}</text>
              <text class="level-discount">{{ (level.discount * 100).toFixed(0) }}折</text>
            </view>

            <view class="level-body">
              <view class="level-points">
                <text class="points-label">所需积分</text>
                <text class="points-value">{{ level.minPoints }}</text>
              </view>

              <view class="level-benefits">
                <text class="benefits-title">包含权益</text>
                <view class="benefits-list">
                  <view
                    v-for="(benefit, i) in level.benefits"
                    :key="i"
                    class="benefit-tag"
                  >
                    <text class="benefit-dot">•</text>
                    <text class="benefit-text">{{ benefit }}</text>
                  </view>
                </view>
              </view>

              <button class="level-action" :class="{ active: userMembership?.levelId === level.id }">
                {{ userMembership?.levelId === level.id ? '当前等级' : '升级' }}
              </button>
            </view>
          </view>
        </view>
      </view>

      <view v-if="activeTab === 'benefits'" class="benefits-section">
        <view class="benefits-list-full">
          <view
            v-for="(benefit, index) in benefits"
            :key="index"
            class="benefit-card"
          >
            <view class="benefit-card-header">
              <text class="benefit-card-icon">{{ benefit.icon }}</text>
              <text class="benefit-card-title">{{ benefit.title }}</text>
            </view>
            <text class="benefit-card-desc">{{ benefit.description }}</text>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<style scoped>
.membership-page {
  min-height: 100vh;
  background-color: #f7f8fa;
  padding-bottom: 20rpx;
}

.page-header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 40rpx 30rpx;
  color: #ffffff;
}

.page-title {
  display: block;
  font-size: 40rpx;
  font-weight: bold;
  margin-bottom: 16rpx;
}

.page-desc {
  display: block;
  font-size: 26rpx;
  opacity: 0.9;
}

.tabs-section {
  background-color: #ffffff;
  padding: 0 30rpx;
  border-bottom: 1rpx solid #f0f0f0;
}

.tabs-scroll {
  white-space: nowrap;
}

.tabs {
  display: inline-flex;
  align-items: center;
}

.tab-item {
  display: inline-flex;
  align-items: center;
  padding: 24rpx 32rpx;
  margin-right: 16rpx;
  border-bottom: 4rpx solid transparent;
  transition: all 0.3s;
}

.tab-item.active {
  border-bottom-color: #667eea;
}

.tab-text {
  font-size: 28rpx;
  color: #666666;
}

.tab-item.active .tab-text {
  color: #667eea;
  font-weight: 600;
}

.loading-container {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 120rpx 0;
}

.loading-text {
  font-size: 28rpx;
  color: #999999;
}

.content-section {
  padding: 30rpx;
}

.my-membership {
  display: flex;
  flex-direction: column;
  gap: 30rpx;
}

.membership-card {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 20rpx;
  padding: 40rpx;
  color: #ffffff;
  box-shadow: 0 8rpx 32rpx rgba(102, 126, 234, 0.3);
}

.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 32rpx;
}

.level-info {
  display: flex;
  align-items: center;
  gap: 24rpx;
}

.level-icon {
  font-size: 64rpx;
  line-height: 1;
}

.level-texts {
  display: flex;
  flex-direction: column;
  gap: 8rpx;
}

.level-name {
  font-size: 36rpx;
  font-weight: bold;
}

.level-desc {
  font-size: 24rpx;
  opacity: 0.9;
}

.status-badge {
  padding: 12rpx 24rpx;
  border-radius: 20rpx;
  font-size: 24rpx;
  background-color: rgba(255, 255, 255, 0.2);
}

.status-badge.active {
  background-color: rgba(34, 197, 94, 0.3);
}

.status-badge.expired {
  background-color: rgba(153, 153, 153, 0.3);
}

.card-stats {
  display: flex;
  align-items: center;
  justify-content: space-around;
  padding: 32rpx 0;
  background-color: rgba(255, 255, 255, 0.15);
  border-radius: 16rpx;
  margin-bottom: 32rpx;
}

.stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12rpx;
}

.stat-value {
  font-size: 40rpx;
  font-weight: bold;
}

.stat-label {
  font-size: 22rpx;
  opacity: 0.9;
}

.stat-divider {
  width: 2rpx;
  height: 60rpx;
  background-color: rgba(255, 255, 255, 0.3);
}

.progress-section {
  margin-bottom: 32rpx;
}

.progress-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12rpx;
}

.progress-label,
.progress-value {
  font-size: 24rpx;
  opacity: 0.9;
}

.progress-bar {
  height: 16rpx;
  background-color: rgba(255, 255, 255, 0.2);
  border-radius: 8rpx;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background-color: #ffffff;
  border-radius: 8rpx;
  transition: width 0.3s;
}

.card-dates {
  display: flex;
  justify-content: space-around;
  padding: 24rpx 0;
  margin-bottom: 32rpx;
  background-color: rgba(255, 255, 255, 0.1);
  border-radius: 12rpx;
}

.date-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8rpx;
}

.date-label {
  font-size: 22rpx;
  opacity: 0.8;
}

.date-value {
  font-size: 26rpx;
  font-weight: 500;
}

.card-actions {
  display: flex;
  gap: 20rpx;
}

.action-btn {
  flex: 1;
  padding: 24rpx;
  border-radius: 12rpx;
  font-size: 28rpx;
  border: none;
}

.action-btn.primary {
  background-color: #ffffff;
  color: #667eea;
  font-weight: 600;
}

.action-btn.secondary {
  background-color: transparent;
  color: #ffffff;
  border: 2rpx solid rgba(255, 255, 255, 0.5);
}

.not-member {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 80rpx 30rpx;
  background-color: #ffffff;
  border-radius: 20rpx;
}

.not-member-icon {
  font-size: 100rpx;
  margin-bottom: 24rpx;
}

.not-member-text {
  font-size: 32rpx;
  color: #999999;
  margin-bottom: 40rpx;
}

.join-btn {
  padding: 24rpx 80rpx;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #ffffff;
  border-radius: 12rpx;
  border: none;
  font-size: 28rpx;
}

.benefits-preview {
  background-color: #ffffff;
  border-radius: 20rpx;
  padding: 32rpx;
}

.section-title {
  font-size: 30rpx;
  font-weight: bold;
  color: #333333;
  margin-bottom: 24rpx;
}

.benefits-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 24rpx;
}

.benefit-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 24rpx;
  background-color: #f7f8fa;
  border-radius: 12rpx;
  gap: 12rpx;
}

.benefit-icon {
  font-size: 48rpx;
}

.benefit-title {
  font-size: 26rpx;
  font-weight: 600;
  color: #333333;
}

.benefit-desc {
  font-size: 22rpx;
  color: #999999;
  text-align: center;
}

.levels-section {
  display: flex;
  flex-direction: column;
  gap: 24rpx;
}

.levels-grid {
  display: flex;
  flex-direction: column;
  gap: 24rpx;
}

.level-card {
  background-color: #ffffff;
  border-radius: 16rpx;
  overflow: hidden;
  border-top-width: 6rpx;
  border-top-style: solid;
  box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.05);
}

.level-header {
  padding: 32rpx;
  text-align: center;
  color: #ffffff;
}

.level-emoji {
  display: block;
  font-size: 48rpx;
  margin-bottom: 12rpx;
}

.level-name {
  display: block;
  font-size: 32rpx;
  font-weight: bold;
  margin-bottom: 8rpx;
}

.level-discount {
  display: block;
  font-size: 40rpx;
  font-weight: bold;
}

.level-body {
  padding: 32rpx;
}

.level-points {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-bottom: 24rpx;
  border-bottom: 1rpx solid #f0f0f0;
  margin-bottom: 24rpx;
}

.points-label {
  font-size: 26rpx;
  color: #999999;
}

.points-value {
  font-size: 36rpx;
  font-weight: bold;
  color: #22c55e;
}

.level-benefits {
  margin-bottom: 24rpx;
}

.benefits-title {
  display: block;
  font-size: 26rpx;
  font-weight: 600;
  color: #333333;
  margin-bottom: 16rpx;
}

.benefits-list {
  display: flex;
  flex-direction: column;
  gap: 12rpx;
}

.benefit-tag {
  display: flex;
  align-items: center;
  gap: 12rpx;
}

.benefit-dot {
  color: #22c55e;
  font-size: 24rpx;
}

.benefit-text {
  font-size: 24rpx;
  color: #666666;
}

.level-action {
  width: 100%;
  padding: 20rpx;
  border-radius: 12rpx;
  font-size: 28rpx;
  border: 2rpx solid #667eea;
  background-color: #ffffff;
  color: #667eea;
}

.level-action.active {
  background-color: #22c55e;
  border-color: #22c55e;
  color: #ffffff;
}

.benefits-section {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

.benefits-list-full {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

.benefit-card {
  background-color: #ffffff;
  border-radius: 16rpx;
  padding: 32rpx;
  box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.05);
}

.benefit-card-header {
  display: flex;
  align-items: center;
  gap: 20rpx;
  margin-bottom: 16rpx;
}

.benefit-card-icon {
  font-size: 48rpx;
}

.benefit-card-title {
  font-size: 30rpx;
  font-weight: bold;
  color: #333333;
}

.benefit-card-desc {
  display: block;
  font-size: 26rpx;
  color: #999999;
  line-height: 1.6;
}
</style>

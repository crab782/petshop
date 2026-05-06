<template>
  <view class="merchant-card" @click="handleCardClick">
    <view class="card-header">
      <image
        v-if="merchant.logo"
        class="merchant-logo"
        :src="merchant.logo"
        mode="aspectFill"
      />
      <view v-else class="merchant-logo-placeholder">
        <text class="logo-text">{{ merchant.name.charAt(0) }}</text>
      </view>
      
      <view class="merchant-info">
        <text class="merchant-name">{{ merchant.name }}</text>
        <view class="rating-row">
          <view class="rating">
            <text
              v-for="i in 5"
              :key="i"
              class="star"
              :class="{ active: i <= Math.floor(merchant.rating || 0) }"
            >
              ★
            </text>
          </view>
          <text class="rating-score">{{ merchant.rating?.toFixed(1) || '0.0' }}</text>
          <text class="review-count">({{ merchant.reviewCount || 0 }}条评价)</text>
        </view>
      </view>
      
      <view v-if="showFavorite" class="favorite-btn" @click.stop="handleFavoriteClick">
        <text :class="['favorite-icon', merchant.isFavorited ? 'favorited' : '']">
          {{ merchant.isFavorited ? '❤️' : '🤍' }}
        </text>
      </view>
    </view>

    <view v-if="merchant.description" class="merchant-description">
      <text class="desc-text">{{ merchant.description }}</text>
    </view>

    <view class="card-footer">
      <view v-if="merchant.address" class="address-row">
        <text class="location-icon">📍</text>
        <text class="address-text">{{ merchant.address }}</text>
      </view>
      
      <view v-if="distance" class="distance-tag">
        <text class="distance-icon">🚶</text>
        <text class="distance-text">{{ distance }}</text>
      </view>
    </view>

    <view v-if="showStats" class="stats-row">
      <view class="stat-item">
        <text class="stat-value">{{ merchant.serviceCount || 0 }}</text>
        <text class="stat-label">服务</text>
      </view>
      <view class="stat-divider"></view>
      <view class="stat-item">
        <text class="stat-value">{{ merchant.productCount || 0 }}</text>
        <text class="stat-label">商品</text>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import type { MerchantInfo } from '@/types'

interface Props {
  merchant: MerchantInfo
  distance?: string
  showFavorite?: boolean
  showStats?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  distance: '',
  showFavorite: false,
  showStats: false
})

const emit = defineEmits<{
  favorite: [merchant: MerchantInfo]
  click: [merchant: MerchantInfo]
}>()

const handleCardClick = () => {
  emit('click', props.merchant)
  
  if (props.merchant.id) {
    uni.navigateTo({
      url: `/pages/merchant/detail?id=${props.merchant.id}`
    })
  }
}

const handleFavoriteClick = () => {
  emit('favorite', props.merchant)
}
</script>

<style lang="scss" scoped>
.merchant-card {
  background-color: #fff;
  border-radius: 12rpx;
  padding: 24rpx;
  margin-bottom: 20rpx;
  box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.06);
  transition: all 0.3s ease;
  
  &:active {
    opacity: 0.9;
    transform: scale(0.98);
  }
}

.card-header {
  display: flex;
  align-items: flex-start;
  margin-bottom: 20rpx;
}

.merchant-logo {
  width: 100rpx;
  height: 100rpx;
  border-radius: 16rpx;
  margin-right: 20rpx;
  background-color: #f5f5f5;
  flex-shrink: 0;
}

.merchant-logo-placeholder {
  width: 100rpx;
  height: 100rpx;
  border-radius: 16rpx;
  margin-right: 20rpx;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.logo-text {
  color: #fff;
  font-size: 40rpx;
  font-weight: bold;
}

.merchant-info {
  flex: 1;
  min-width: 0;
}

.merchant-name {
  font-size: 32rpx;
  color: #333;
  font-weight: 600;
  display: block;
  margin-bottom: 12rpx;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.rating-row {
  display: flex;
  align-items: center;
  gap: 12rpx;
}

.rating {
  display: flex;
  align-items: center;
}

.star {
  font-size: 22rpx;
  color: #ddd;
  margin-right: 4rpx;
  
  &.active {
    color: #ff9800;
  }
}

.rating-score {
  font-size: 26rpx;
  color: #ff9800;
  font-weight: 600;
}

.review-count {
  font-size: 22rpx;
  color: #999;
}

.favorite-btn {
  padding: 8rpx 16rpx;
  margin-left: 12rpx;
}

.favorite-icon {
  font-size: 40rpx;
  transition: transform 0.2s ease;
  
  &:active {
    transform: scale(1.2);
  }
}

.merchant-description {
  margin-bottom: 20rpx;
  padding: 16rpx 20rpx;
  background-color: #f8f9fa;
  border-radius: 8rpx;
}

.desc-text {
  font-size: 26rpx;
  color: #666;
  line-height: 1.5;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  overflow: hidden;
}

.card-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12rpx;
}

.address-row {
  display: flex;
  align-items: center;
  flex: 1;
  min-width: 0;
}

.location-icon {
  font-size: 28rpx;
  margin-right: 8rpx;
  flex-shrink: 0;
}

.address-text {
  font-size: 24rpx;
  color: #666;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  flex: 1;
}

.distance-tag {
  display: flex;
  align-items: center;
  background-color: #e3f2fd;
  padding: 6rpx 16rpx;
  border-radius: 20rpx;
  flex-shrink: 0;
}

.distance-icon {
  font-size: 24rpx;
  margin-right: 6rpx;
}

.distance-text {
  font-size: 22rpx;
  color: #1976d2;
  font-weight: 500;
}

.stats-row {
  display: flex;
  align-items: center;
  justify-content: space-around;
  padding-top: 20rpx;
  margin-top: 20rpx;
  border-top: 1px solid #f0f0f0;
}

.stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  flex: 1;
}

.stat-value {
  font-size: 32rpx;
  color: #333;
  font-weight: 600;
  margin-bottom: 8rpx;
}

.stat-label {
  font-size: 22rpx;
  color: #999;
}

.stat-divider {
  width: 1px;
  height: 40rpx;
  background-color: #e0e0e0;
  margin: 0 20rpx;
}
</style>

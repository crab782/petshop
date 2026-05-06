<template>
  <view class="review-card">
    <view class="review-header">
      <view class="user-info">
        <image
          v-if="review.userAvatar"
          class="user-avatar"
          :src="review.userAvatar"
          mode="aspectFill"
        />
        <view v-else class="user-avatar-placeholder">
          <text class="avatar-text">{{ review.userName?.charAt(0) || '用' }}</text>
        </view>
        <view class="user-details">
          <text class="user-name">{{ review.userName || '匿名用户' }}</text>
          <view class="rating">
            <text
              v-for="i in 5"
              :key="i"
              class="star"
              :class="{ active: i <= (review.rating || 0) }"
            >
              ★
            </text>
          </view>
        </view>
      </view>
      <text class="review-time">{{ formatTime(review.createTime) }}</text>
    </view>

    <view class="review-content">
      <text class="content-text">{{ review.content }}</text>
    </view>

    <view v-if="review.images && review.images.length > 0" class="review-images">
      <image
        v-for="(image, index) in review.images"
        :key="index"
        class="review-image"
        :src="image"
        mode="aspectFill"
        @click="handleImageClick(index)"
      />
    </view>

    <view v-if="review.serviceName" class="service-info">
      <text class="service-label">服务：</text>
      <text class="service-name">{{ review.serviceName }}</text>
    </view>

    <view v-if="review.replyContent" class="reply-section">
      <view class="reply-header">
        <text class="reply-label">商家回复：</text>
        <text class="reply-time">{{ formatTime(review.replyTime) }}</text>
      </view>
      <text class="reply-content">{{ review.replyContent }}</text>
    </view>
  </view>
</template>

<script setup lang="ts">
import type { Review } from '@/api/review'

interface Props {
  review: Review
}

const props = defineProps<Props>()

/**
 * 格式化时间显示
 * @param time 时间字符串
 * @returns 格式化后的时间
 */
const formatTime = (time?: string): string => {
  if (!time) return ''
  const date = new Date(time)
  const now = new Date()
  const diff = now.getTime() - date.getTime()
  const day = Math.floor(diff / (1000 * 60 * 60 * 24))
  
  if (day === 0) {
    const hour = Math.floor(diff / (1000 * 60 * 60))
    if (hour === 0) {
      const minute = Math.floor(diff / (1000 * 60))
      return minute <= 0 ? '刚刚' : `${minute}分钟前`
    }
    return `${hour}小时前`
  } else if (day < 7) {
    return `${day}天前`
  } else {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
  }
}

/**
 * 处理图片点击，预览图片
 * @param index 图片索引
 */
const handleImageClick = (index: number) => {
  if (!props.review.images) return
  
  uni.previewImage({
    urls: props.review.images,
    current: index
  })
}
</script>

<style lang="scss" scoped>
.review-card {
  background-color: #fff;
  border-radius: 12rpx;
  padding: 24rpx;
  margin-bottom: 20rpx;
  box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.06);
}

.review-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20rpx;
}

.user-info {
  display: flex;
  align-items: center;
  flex: 1;
}

.user-avatar {
  width: 80rpx;
  height: 80rpx;
  border-radius: 50%;
  margin-right: 16rpx;
  background-color: #f5f5f5;
}

.user-avatar-placeholder {
  width: 80rpx;
  height: 80rpx;
  border-radius: 50%;
  margin-right: 16rpx;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
}

.avatar-text {
  color: #fff;
  font-size: 32rpx;
  font-weight: bold;
}

.user-details {
  display: flex;
  flex-direction: column;
}

.user-name {
  font-size: 28rpx;
  color: #333;
  font-weight: 500;
  margin-bottom: 8rpx;
}

.rating {
  display: flex;
  align-items: center;
}

.star {
  font-size: 24rpx;
  color: #ddd;
  margin-right: 4rpx;
  
  &.active {
    color: #ff9800;
  }
}

.review-time {
  font-size: 24rpx;
  color: #999;
}

.review-content {
  margin-bottom: 20rpx;
}

.content-text {
  font-size: 28rpx;
  color: #333;
  line-height: 1.6;
  display: block;
}

.review-images {
  display: flex;
  flex-wrap: wrap;
  gap: 12rpx;
  margin-bottom: 20rpx;
}

.review-image {
  width: 200rpx;
  height: 200rpx;
  border-radius: 8rpx;
  background-color: #f5f5f5;
}

.service-info {
  display: flex;
  align-items: center;
  padding: 16rpx 20rpx;
  background-color: #f8f9fa;
  border-radius: 8rpx;
  margin-bottom: 16rpx;
}

.service-label {
  font-size: 24rpx;
  color: #999;
}

.service-name {
  font-size: 24rpx;
  color: #666;
  font-weight: 500;
}

.reply-section {
  padding: 20rpx;
  background-color: #f8f9fa;
  border-radius: 8rpx;
  margin-top: 16rpx;
}

.reply-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12rpx;
}

.reply-label {
  font-size: 24rpx;
  color: #666;
  font-weight: 500;
}

.reply-time {
  font-size: 22rpx;
  color: #999;
}

.reply-content {
  font-size: 26rpx;
  color: #666;
  line-height: 1.5;
  display: block;
}
</style>

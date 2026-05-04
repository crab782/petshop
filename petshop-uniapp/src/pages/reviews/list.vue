<template>
  <view class="page">
    <view v-if="loading" class="loading-wrapper">
      <van-loading />
    </view>

    <view v-else-if="reviewList.length === 0" class="empty-wrapper">
      <van-empty description="暂无评价" />
    </view>

    <view v-else class="review-list">
      <view
        v-for="review in reviewList"
        :key="review.id"
        class="review-item"
      >
        <view class="review-header">
          <text class="service-name">{{ review.serviceName }}</text>
          <view class="review-rating">
            <van-icon v-for="i in 5" :key="i" name="star" :color="i <= review.rating ? '#ff976a' : '#eee'" size="14" />
          </view>
        </view>
        <text class="review-comment">{{ review.comment }}</text>
        <text class="review-time">{{ review.createdAt }}</text>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { getUserReviews } from '@/api/user'
import type { Review } from '@/types'

interface UserReview extends Review {
  serviceName?: string
}

const loading = ref(false)
const reviewList = ref<UserReview[]>([])

const fetchReviews = async () => {
  loading.value = true
  try {
    const res = await getUserReviews()
    reviewList.value = res || []
  } catch (error) {
    console.error('获取评价列表失败:', error)
    uni.showToast({ title: '加载失败', icon: 'none' })
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchReviews()
})
</script>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  background-color: #f7f8fa;
}

.loading-wrapper {
  display: flex;
  justify-content: center;
  padding: 50px;
}

.empty-wrapper {
  padding: 50px;
}

.review-list {
  padding: 10px;
}

.review-item {
  background-color: #fff;
  border-radius: 8px;
  padding: 15px;
  margin-bottom: 10px;
}

.review-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}

.service-name {
  font-size: 16px;
  font-weight: 500;
  color: #333;
}

.review-rating {
  display: flex;
  gap: 2px;
}

.review-comment {
  display: block;
  font-size: 14px;
  color: #666;
  line-height: 1.5;
  margin-bottom: 10px;
}

.review-time {
  display: block;
  font-size: 12px;
  color: #969799;
}
</style>

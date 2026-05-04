<template>
  <view class="reviews-page">
    <van-search
      v-model="searchKeyword"
      placeholder="搜索评价内容"
      show-action
      @search="handleSearch"
    >
      <template #action>
        <van-button size="small" type="primary" @click="handleSearch">搜索</van-button>
      </template>
    </van-search>

    <van-dropdown-menu>
      <van-dropdown-item v-model="typeFilter" :options="typeOptions" @change="handleSearch" />
      <van-dropdown-item v-model="ratingFilter" :options="ratingOptions" @change="handleSearch" />
    </van-dropdown-menu>

    <view v-if="loading" class="loading-container">
      <van-loading size="24px">加载中...</van-loading>
    </view>

    <view v-else class="review-list">
      <view
        v-for="review in paginatedReviews"
        :key="review.id"
        class="review-item"
      >
        <view class="review-header">
          <view class="user-info">
            <image class="user-avatar" :src="review.userAvatar || '/static/images/default-avatar.png'" mode="aspectFill" />
            <text class="user-name">{{ review.userName }}</text>
          </view>
          <view class="rating">
            <van-rate v-model="review.rating" readonly size="12" />
          </view>
        </view>

        <view class="review-content">
          <text>{{ review.content }}</text>
        </view>

        <view v-if="review.images && review.images.length > 0" class="review-images">
          <image
            v-for="(img, index) in review.images"
            :key="index"
            class="review-image"
            :src="img"
            mode="aspectFill"
            @click="previewImage(review.images, index)"
          />
        </view>

        <view class="review-footer">
          <text class="review-type">{{ review.type === 'service' ? '服务评价' : '商品评价' }}</text>
          <text class="review-time">{{ review.createTime }}</text>
        </view>

        <view class="review-actions">
          <van-button size="small" type="primary" @click.stop="handleView(review)">查看</van-button>
          <van-button size="small" type="danger" @click.stop="handleDelete(review)">删除</van-button>
        </view>
      </view>

      <van-empty v-if="paginatedReviews.length === 0" description="暂无数据" />
    </view>

    <view v-if="total > 0" class="pagination">
      <text class="pagination-info">共 {{ total }} 条</text>
      <van-pagination
        v-model="currentPage"
        :total-items="total"
        :items-per-page="pageSize"
      />
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'

const loading = ref(false)
const searchKeyword = ref('')
const typeFilter = ref('')
const ratingFilter = ref('')
const reviews = ref<any[]>([])
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)

const typeOptions = [
  { text: '全部类型', value: '' },
  { text: '服务评价', value: 'service' },
  { text: '商品评价', value: 'product' }
]

const ratingOptions = [
  { text: '全部评分', value: '' },
  { text: '5星', value: '5' },
  { text: '4星', value: '4' },
  { text: '3星', value: '3' },
  { text: '2星', value: '2' },
  { text: '1星', value: '1' }
]

const paginatedReviews = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value
  return reviews.value.slice(start, end)
})

const fetchReviews = async () => {
  loading.value = true
  try {
    const res = await uni.request({
      url: '/api/admin/reviews',
      method: 'GET'
    })
    reviews.value = res.data as any[]
    total.value = reviews.value.length
  } catch (error) {
    uni.showToast({ title: '获取评价列表失败', icon: 'none' })
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  currentPage.value = 1
}

const previewImage = (images: string[], index: number) => {
  uni.previewImage({
    urls: images,
    current: index
  })
}

const handleView = (review: any) => {
  uni.navigateTo({ url: `/pages/admin/reviews/detail?id=${review.id}` })
}

const handleDelete = async (review: any) => {
  uni.showModal({
    title: '删除确认',
    content: '确定要删除该评价吗？',
    success: async (res) => {
      if (res.confirm) {
        try {
          await uni.request({
            url: `/api/admin/reviews/${review.id}`,
            method: 'DELETE'
          })
          uni.showToast({ title: '删除成功', icon: 'success' })
          fetchReviews()
        } catch (error) {
          uni.showToast({ title: '操作失败', icon: 'none' })
        }
      }
    }
  })
}

onMounted(() => {
  fetchReviews()
})
</script>

<style lang="scss" scoped>
.reviews-page {
  min-height: 100vh;
  background: #f7f8fa;
  padding-bottom: 120rpx;
}

.loading-container {
  padding: 60rpx;
  display: flex;
  justify-content: center;
}

.review-list {
  .review-item {
    padding: 24rpx;
    background: #fff;
    margin-bottom: 16rpx;

    .review-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 16rpx;

      .user-info {
        display: flex;
        align-items: center;
        gap: 12rpx;

        .user-avatar {
          width: 60rpx;
          height: 60rpx;
          border-radius: 50%;
        }

        .user-name {
          font-size: 28rpx;
          color: #333;
        }
      }
    }

    .review-content {
      font-size: 28rpx;
      color: #333;
      line-height: 1.6;
      margin-bottom: 16rpx;
    }

    .review-images {
      display: flex;
      gap: 12rpx;
      margin-bottom: 16rpx;

      .review-image {
        width: 160rpx;
        height: 160rpx;
        border-radius: 8rpx;
      }
    }

    .review-footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 16rpx;

      .review-type {
        font-size: 24rpx;
        color: #1989fa;
      }

      .review-time {
        font-size: 24rpx;
        color: #999;
      }
    }

    .review-actions {
      display: flex;
      gap: 16rpx;
      justify-content: flex-end;
    }
  }
}

.pagination {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16rpx;
  padding: 20rpx;
  background: #fff;

  .pagination-info {
    font-size: 24rpx;
    color: #999;
  }
}
</style>

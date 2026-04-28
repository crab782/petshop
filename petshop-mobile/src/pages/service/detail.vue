<template>
  <view class="service-detail-container">
    <scroll-view scroll-y class="detail-scroll">
      <u-swiper :list="serviceImages" height="500rpx" indicator />

      <view class="service-header">
        <view class="service-title">
          <text class="service-name">{{ service.name }}</text>
          <view class="service-tags">
            <u-tag text="热门" type="error" size="mini" v-if="service.salesCount > 100" />
            <u-tag text="优惠" type="warning" size="mini" v-if="service.originalPrice > service.price" />
          </view>
        </view>
        <view class="service-price">
          <view class="current-price">
            <text class="price-symbol">¥</text>
            <text class="price-value">{{ formatPrice(service.price) }}</text>
          </view>
          <text v-if="service.originalPrice > service.price" class="original-price">
            原价¥{{ formatPrice(service.originalPrice) }}
          </text>
        </view>
        <view class="service-stats">
          <text>已售{{ service.salesCount }}</text>
          <text>|</text>
          <text>约{{ service.duration }}分钟</text>
          <text>|</text>
          <text>{{ service.rating }}分</text>
        </view>
      </view>

      <view class="service-section">
        <view class="section-title">服务介绍</view>
        <text class="service-desc">{{ service.description }}</text>
      </view>

      <view class="service-section">
        <view class="section-title">服务门店</view>
        <view class="shop-info">
          <text class="shop-name">{{ service.shopName }}</text>
          <u-icon name="arrow-right" color="#999" />
        </view>
      </view>

      <view class="service-section">
        <view class="section-title">服务须知</view>
        <view class="notice-list">
          <view class="notice-item">
            <u-icon name="checkmark-circle" color="#52c41a" />
            <text>支持提前预约</text>
          </view>
          <view class="notice-item">
            <u-icon name="checkmark-circle" color="#52c41a" />
            <text>服务前可免费取消</text>
          </view>
          <view class="notice-item">
            <u-icon name="checkmark-circle" color="#52c41a" />
            <text>服务完成后可评价</text>
          </view>
        </view>
      </view>
    </scroll-view>

    <view class="bottom-bar">
      <view class="action-buttons">
        <view class="action-item" @click="toggleFavorite">
          <u-icon :name="isFavorite ? 'heart-fill' : 'heart'" :color="isFavorite ? '#ff4d4f' : '#666'" />
          <text>收藏</text>
        </view>
        <view class="action-item" @click="navigateTo('/pages/message/list')">
          <u-icon name="kefu-ermai" color="#666" />
          <text>客服</text>
        </view>
      </view>
      <u-button type="primary" text="立即预约" @click="handleBooking" custom-style="flex: 1" />
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { serviceApi } from '@/api/service'
import { userApi } from '@/api/user'
import { formatPrice, navigateTo, showToast, showLoading, hideLoading } from '@/utils/index'
import type { Service } from '@/types'

const serviceId = ref<number>(0)
const service = ref<Service>({
  id: 0,
  shopId: 0,
  shopName: '',
  categoryId: 0,
  categoryName: '',
  name: '',
  description: '',
  price: 0,
  originalPrice: 0,
  duration: 60,
  image: '',
  images: [],
  salesCount: 0,
  rating: 5,
  status: 1,
})
const isFavorite = ref(false)

const serviceImages = computed(() => {
  return service.value.images.length > 0 ? service.value.images : [service.value.image]
})

onLoad((options: any) => {
  serviceId.value = Number(options.id)
})

onMounted(async () => {
  await fetchServiceDetail()
})

async function fetchServiceDetail() {
  try {
    showLoading()
    service.value = await serviceApi.getDetail(serviceId.value)
    hideLoading()
  } catch (error) {
    hideLoading()
    console.error('fetchServiceDetail error:', error)
  }
}

async function toggleFavorite() {
  try {
    if (isFavorite.value) {
      await userApi.removeFavorite(serviceId.value)
      showToast('已取消收藏')
    } else {
      await userApi.addFavorite(serviceId.value)
      showToast('收藏成功', 'success')
    }
    isFavorite.value = !isFavorite.value
  } catch (error) {
    console.error('toggleFavorite error:', error)
  }
}

function handleBooking() {
  navigateTo(`/pages/service/booking?serviceId=${serviceId.value}`)
}
</script>

<style lang="scss" scoped>
.service-detail-container {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background: #f8f8f8;
}

.detail-scroll {
  flex: 1;
  height: 0;
}

.service-header {
  background: #fff;
  padding: 30rpx;

  .service-title {
    display: flex;
    align-items: center;
    gap: 16rpx;
    margin-bottom: 20rpx;

    .service-name {
      font-size: 36rpx;
      font-weight: bold;
      color: #333;
    }

    .service-tags {
      display: flex;
      gap: 8rpx;
    }
  }

  .service-price {
    display: flex;
    align-items: baseline;
    gap: 16rpx;
    margin-bottom: 16rpx;

    .current-price {
      display: flex;
      align-items: baseline;

      .price-symbol {
        font-size: 28rpx;
        color: #ff4d4f;
      }

      .price-value {
        font-size: 48rpx;
        font-weight: bold;
        color: #ff4d4f;
      }
    }

    .original-price {
      font-size: 24rpx;
      color: #999;
      text-decoration: line-through;
    }
  }

  .service-stats {
    display: flex;
    gap: 16rpx;
    font-size: 24rpx;
    color: #999;
  }
}

.service-section {
  background: #fff;
  margin-top: 20rpx;
  padding: 30rpx;

  .section-title {
    font-size: 30rpx;
    font-weight: bold;
    color: #333;
    margin-bottom: 20rpx;
  }

  .service-desc {
    font-size: 28rpx;
    color: #666;
    line-height: 1.6;
  }

  .shop-info {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 20rpx;
    background: #f8f8f8;
    border-radius: 12rpx;

    .shop-name {
      font-size: 28rpx;
      color: #333;
    }
  }

  .notice-list {
    .notice-item {
      display: flex;
      align-items: center;
      gap: 16rpx;
      padding: 16rpx 0;

      text {
        font-size: 26rpx;
        color: #666;
      }
    }
  }
}

.bottom-bar {
  display: flex;
  align-items: center;
  gap: 30rpx;
  padding: 20rpx 30rpx;
  background: #fff;
  box-shadow: 0 -2rpx 10rpx rgba(0, 0, 0, 0.05);

  .action-buttons {
    display: flex;
    gap: 40rpx;

    .action-item {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 4rpx;

      text {
        font-size: 20rpx;
        color: #666;
      }
    }
  }
}
</style>

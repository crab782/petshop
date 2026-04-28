<template>
  <view class="index-container">
    <u-search
      v-model="searchKeyword"
      placeholder="搜索服务"
      :show-action="false"
      @search="onSearch"
    />

    <u-swiper :list="bannerList" height="300rpx" radius="16rpx" @click="onBannerClick" />

    <view class="category-section">
      <view class="section-title">服务分类</view>
      <view class="category-grid">
        <view
          v-for="item in categories"
          :key="item.id"
          class="category-item"
          @click="onCategoryClick(item)"
        >
          <image class="category-icon" :src="item.icon" mode="aspectFit" />
          <text class="category-name">{{ item.name }}</text>
        </view>
      </view>
    </view>

    <view class="recommend-section">
      <view class="section-title">热门推荐</view>
      <view class="service-list">
        <view
          v-for="item in recommendServices"
          :key="item.id"
          class="service-item"
          @click="onServiceClick(item)"
        >
          <image class="service-image" :src="item.image" mode="aspectFill" />
          <view class="service-info">
            <text class="service-name">{{ item.name }}</text>
            <text class="service-desc">{{ item.description }}</text>
            <view class="service-bottom">
              <view class="service-price">
                <text class="price-symbol">¥</text>
                <text class="price-value">{{ formatPrice(item.price) }}</text>
                <text v-if="item.originalPrice > item.price" class="original-price">
                  ¥{{ formatPrice(item.originalPrice) }}
                </text>
              </view>
              <text class="service-sales">已售{{ item.salesCount }}</text>
            </view>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { serviceApi } from '@/api/service'
import { formatPrice, navigateTo } from '@/utils/index'
import type { Service } from '@/types'

const searchKeyword = ref('')
const bannerList = ref([
  '/static/banners/banner1.jpg',
  '/static/banners/banner2.jpg',
  '/static/banners/banner3.jpg',
])
const categories = ref<{ id: number; name: string; icon: string }[]>([])
const recommendServices = ref<Service[]>([])

onMounted(async () => {
  await Promise.all([fetchCategories(), fetchRecommend()])
})

async function fetchCategories() {
  try {
    categories.value = await serviceApi.getCategories()
  } catch (error) {
    console.error('fetchCategories error:', error)
  }
}

async function fetchRecommend() {
  try {
    recommendServices.value = await serviceApi.getRecommend()
  } catch (error) {
    console.error('fetchRecommend error:', error)
  }
}

function onSearch() {
  if (searchKeyword.value.trim()) {
    navigateTo(`/pages/service/list?keyword=${encodeURIComponent(searchKeyword.value)}`)
  }
}

function onBannerClick(index: number) {
  console.log('banner click:', index)
}

function onCategoryClick(item: any) {
  navigateTo(`/pages/service/list?categoryId=${item.id}`)
}

function onServiceClick(item: Service) {
  navigateTo(`/pages/service/detail?id=${item.id}`)
}
</script>

<style lang="scss" scoped>
.index-container {
  padding: 20rpx;
  background: #f8f8f8;
  min-height: 100vh;
}

.category-section,
.recommend-section {
  margin-top: 30rpx;
  background: #fff;
  border-radius: 16rpx;
  padding: 30rpx;
}

.section-title {
  font-size: 32rpx;
  font-weight: bold;
  color: #333;
  margin-bottom: 30rpx;
}

.category-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20rpx;

  .category-item {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 16rpx;

    .category-icon {
      width: 80rpx;
      height: 80rpx;
    }

    .category-name {
      font-size: 24rpx;
      color: #666;
    }
  }
}

.service-list {
  .service-item {
    display: flex;
    gap: 20rpx;
    padding: 20rpx 0;
    border-bottom: 1rpx solid #f0f0f0;

    &:last-child {
      border-bottom: none;
    }

    .service-image {
      width: 180rpx;
      height: 180rpx;
      border-radius: 12rpx;
      flex-shrink: 0;
    }

    .service-info {
      flex: 1;
      display: flex;
      flex-direction: column;
      justify-content: space-between;

      .service-name {
        font-size: 28rpx;
        font-weight: bold;
        color: #333;
        margin-bottom: 8rpx;
      }

      .service-desc {
        font-size: 24rpx;
        color: #999;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
      }

      .service-bottom {
        display: flex;
        align-items: center;
        justify-content: space-between;

        .service-price {
          display: flex;
          align-items: baseline;

          .price-symbol {
            font-size: 24rpx;
            color: #ff4d4f;
          }

          .price-value {
            font-size: 32rpx;
            font-weight: bold;
            color: #ff4d4f;
          }

          .original-price {
            font-size: 22rpx;
            color: #999;
            text-decoration: line-through;
            margin-left: 8rpx;
          }
        }

        .service-sales {
          font-size: 22rpx;
          color: #999;
        }
      }
    }
  }
}
</style>

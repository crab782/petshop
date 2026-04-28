<template>
  <view class="service-list-container">
    <view class="filter-bar">
      <u-tabs :list="categoryTabs" :current="currentCategory" @change="onCategoryChange" />
    </view>

    <scroll-view
      scroll-y
      class="service-scroll"
      @scrolltolower="loadMore"
      :refresher-enabled="true"
      :refresher-triggered="isRefreshing"
      @refresherrefresh="onRefresh"
    >
      <view class="service-list">
        <view
          v-for="item in serviceList"
          :key="item.id"
          class="service-item"
          @click="onServiceClick(item)"
        >
          <image class="service-image" :src="item.image" mode="aspectFill" />
          <view class="service-info">
            <text class="service-name">{{ item.name }}</text>
            <text class="service-desc">{{ item.description }}</text>
            <view class="service-meta">
              <view class="service-price">
                <text class="price-symbol">¥</text>
                <text class="price-value">{{ formatPrice(item.price) }}</text>
              </view>
              <text class="service-rating">
                <u-icon name="star-fill" color="#ffc107" size="24" />
                {{ item.rating }}
              </text>
            </view>
            <view class="service-footer">
              <text class="service-sales">已售{{ item.salesCount }}</text>
              <text class="service-duration">约{{ item.duration }}分钟</text>
            </view>
          </view>
        </view>
      </view>

      <u-loadmore :status="loadStatus" />
    </scroll-view>
  </view>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { serviceApi } from '@/api/service'
import { formatPrice, navigateTo } from '@/utils/index'
import type { Service, PaginationResult } from '@/types'

const categoryTabs = ref([{ name: '全部' }])
const currentCategory = ref(0)
const serviceList = ref<Service[]>([])
const page = ref(1)
const pageSize = 10
const total = ref(0)
const loadStatus = ref<'loadmore' | 'loading' | 'nomore'>('loadmore')
const isRefreshing = ref(false)

const keyword = ref('')
const categoryId = ref<number | undefined>()

onLoad((options: any) => {
  if (options.keyword) {
    keyword.value = decodeURIComponent(options.keyword)
  }
  if (options.categoryId) {
    categoryId.value = Number(options.categoryId)
  }
})

onMounted(async () => {
  await fetchCategories()
  await fetchServices()
})

async function fetchCategories() {
  try {
    const categories = await serviceApi.getCategories()
    categoryTabs.value = [{ name: '全部' }, ...categories.map((c) => ({ name: c.name, id: c.id }))]
    
    if (categoryId.value) {
      const index = categoryTabs.value.findIndex((c: any) => c.id === categoryId.value)
      if (index !== -1) {
        currentCategory.value = index
      }
    }
  } catch (error) {
    console.error('fetchCategories error:', error)
  }
}

async function fetchServices(isRefresh = false) {
  if (loadStatus.value === 'loading') return

  loadStatus.value = 'loading'
  try {
    const params: any = {
      page: page.value,
      pageSize,
    }
    if (keyword.value) {
      params.keyword = keyword.value
    }
    const currentTab = categoryTabs.value[currentCategory.value] as any
    if (currentTab.id) {
      params.categoryId = currentTab.id
    }

    const result: PaginationResult<Service> = await serviceApi.getList(params)
    
    if (isRefresh || page.value === 1) {
      serviceList.value = result.list
    } else {
      serviceList.value.push(...result.list)
    }
    total.value = result.total

    if (serviceList.value.length >= total.value) {
      loadStatus.value = 'nomore'
    } else {
      loadStatus.value = 'loadmore'
    }
  } catch (error) {
    console.error('fetchServices error:', error)
    loadStatus.value = 'loadmore'
  }
}

function onCategoryChange(index: number) {
  currentCategory.value = index
  page.value = 1
  fetchServices(true)
}

async function onRefresh() {
  isRefreshing.value = true
  page.value = 1
  await fetchServices(true)
  isRefreshing.value = false
}

async function loadMore() {
  if (loadStatus.value === 'nomore' || loadStatus.value === 'loading') return
  page.value++
  await fetchServices()
}

function onServiceClick(item: Service) {
  navigateTo(`/pages/service/detail?id=${item.id}`)
}
</script>

<style lang="scss" scoped>
.service-list-container {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background: #f8f8f8;
}

.filter-bar {
  background: #fff;
  padding: 20rpx 0;
}

.service-scroll {
  flex: 1;
  height: 0;
}

.service-list {
  padding: 20rpx;

  .service-item {
    display: flex;
    gap: 20rpx;
    background: #fff;
    border-radius: 16rpx;
    padding: 20rpx;
    margin-bottom: 20rpx;

    .service-image {
      width: 200rpx;
      height: 200rpx;
      border-radius: 12rpx;
      flex-shrink: 0;
    }

    .service-info {
      flex: 1;
      display: flex;
      flex-direction: column;
      justify-content: space-between;

      .service-name {
        font-size: 30rpx;
        font-weight: bold;
        color: #333;
      }

      .service-desc {
        font-size: 24rpx;
        color: #999;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
        margin: 8rpx 0;
      }

      .service-meta {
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
            font-size: 36rpx;
            font-weight: bold;
            color: #ff4d4f;
          }
        }

        .service-rating {
          display: flex;
          align-items: center;
          gap: 4rpx;
          font-size: 24rpx;
          color: #666;
        }
      }

      .service-footer {
        display: flex;
        align-items: center;
        justify-content: space-between;
        font-size: 22rpx;
        color: #999;
      }
    }
  }
}
</style>

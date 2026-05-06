<template>
  <view class="auction-list-page">
    <!-- 搜索栏 -->
    <view class="search-bar">
      <view class="search-input">
        <text class="icon">🔍</text>
        <input
          v-model="keyword"
          type="text"
          placeholder="搜索竞拍商品"
          placeholder-class="placeholder"
          @confirm="handleSearch"
        />
      </view>
      <button class="search-btn" @click="handleSearch">搜索</button>
    </view>

    <!-- 筛选栏 -->
    <view class="filter-bar">
      <view
        v-for="status in statusOptions"
        :key="status.value"
        :class="['filter-item', currentStatus === status.value ? 'active' : '']"
        @click="handleStatusChange(status.value)"
      >
        {{ status.label }}
      </view>
    </view>

    <!-- 宠物类型筛选 -->
    <view class="pet-type-filter">
      <scroll-view scroll-x class="scroll-view">
        <view class="type-list">
          <view
            v-for="type in petTypeOptions"
            :key="type.value"
            :class="['type-item', currentPetType === type.value ? 'active' : '']"
            @click="handlePetTypeChange(type.value)"
          >
            {{ type.label }}
          </view>
        </view>
      </scroll-view>
    </view>

    <!-- 竞拍列表 -->
    <scroll-view
      scroll-y
      class="auction-scroll"
      :refresher-enabled="true"
      :refresher-triggered="refreshing"
      @refresherrefresh="onRefresh"
      @scrolltolower="loadMore"
    >
      <view v-if="auctionList.length === 0" class="empty-state">
        <text class="empty-icon">📦</text>
        <text class="empty-text">暂无竞拍商品</text>
      </view>

      <view v-else class="auction-list">
        <view
          v-for="item in auctionList"
          :key="item.id"
          class="auction-card"
          @click="goToDetail(item.id)"
        >
          <view class="card-header">
            <image :src="item.coverImage" mode="aspectFill" class="cover-image" />
            <view class="status-tag" :class="item.status">
              {{ getStatusText(item.status) }}
            </view>
          </view>

          <view class="card-body">
            <view class="title">{{ item.title }}</view>
            <view class="info-row">
              <text class="info-label">品种:</text>
              <text class="info-value">{{ item.breed }}</text>
            </view>
            <view class="info-row">
              <text class="info-label">年龄:</text>
              <text class="info-value">{{ item.age }}岁</text>
            </view>
            <view class="info-row">
              <text class="info-label">性别:</text>
              <text class="info-value">{{ getGenderText(item.gender) }}</text>
            </view>

            <view class="price-section">
              <view class="price-item">
                <text class="price-label">当前价</text>
                <text class="current-price">¥{{ item.currentPrice.toFixed(2) }}</text>
              </view>
              <view class="price-item">
                <text class="price-label">出价次数</text>
                <text class="bid-count">{{ item.bidCount }}次</text>
              </view>
            </view>

            <view class="time-section" v-if="item.status === 'active'">
              <text class="time-label">⏰ 距离结束:</text>
              <text class="countdown">{{ formatCountdown(item.endTime) }}</text>
            </view>

            <view class="seller-info">
              <text class="seller-name">{{ item.sellerName }}</text>
              <text class="location">📍 {{ item.location }}</text>
            </view>
          </view>
        </view>

        <!-- 加载更多 -->
        <view v-if="hasMore" class="load-more">
          <text class="loading-text">加载中...</text>
        </view>
        <view v-else-if="auctionList.length > 0" class="no-more">
          <text class="no-more-text">没有更多了</text>
        </view>
      </view>
    </scroll-view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { getAuctionList, type AuctionItem, type AuctionStatus, type PetType } from '@/api/auction'

// 搜索关键词
const keyword = ref('')

// 当前筛选状态
const currentStatus = ref<AuctionStatus | ''>('')
const currentPetType = ref<PetType | ''>('')

// 分页参数
const page = ref(1)
const pageSize = ref(10)
const total = ref(0)

// 竞拍列表
const auctionList = ref<AuctionItem[]>([])

// 加载状态
const loading = ref(false)
const refreshing = ref(false)
const hasMore = computed(() => auctionList.value.length < total.value)

// 状态选项
const statusOptions = [
  { label: '全部', value: '' },
  { label: '进行中', value: 'active' },
  { label: '即将开始', value: 'pending' },
  { label: '已结束', value: 'ended' }
]

// 宠物类型选项
const petTypeOptions = [
  { label: '全部', value: '' },
  { label: '🐱 猫咪', value: 'cat' },
  { label: '🐶 狗狗', value: 'dog' },
  { label: '🐦 其他', value: 'other' }
]

/**
 * 加载竞拍列表
 */
const loadAuctionList = async (isRefresh = false) => {
  if (loading.value) return

  if (isRefresh) {
    refreshing.value = true
    page.value = 1
    auctionList.value = []
  } else {
    loading.value = true
  }

  try {
    const params: any = {
      page: page.value,
      pageSize: pageSize.value
    }

    if (currentStatus.value) params.status = currentStatus.value
    if (currentPetType.value) params.petType = currentPetType.value
    if (keyword.value) params.keyword = keyword.value

    const res = await getAuctionList(params)
    total.value = res.total

    if (isRefresh) {
      auctionList.value = res.list
    } else {
      auctionList.value = [...auctionList.value, ...res.list]
    }
  } catch (error) {
    console.error('加载竞拍列表失败:', error)
    uni.showToast({
      title: '加载失败',
      icon: 'none'
    })
  } finally {
    loading.value = false
    refreshing.value = false
  }
}

/**
 * 搜索处理
 */
const handleSearch = () => {
  loadAuctionList(true)
}

/**
 * 状态筛选
 */
const handleStatusChange = (status: AuctionStatus | '') => {
  currentStatus.value = status
  loadAuctionList(true)
}

/**
 * 宠物类型筛选
 */
const handlePetTypeChange = (petType: PetType | '') => {
  currentPetType.value = petType
  loadAuctionList(true)
}

/**
 * 下拉刷新
 */
const onRefresh = () => {
  loadAuctionList(true)
}

/**
 * 加载更多
 */
const loadMore = () => {
  if (!hasMore.value || loading.value) return
  page.value++
  loadAuctionList()
}

/**
 * 跳转详情
 */
const goToDetail = (id: number) => {
  uni.navigateTo({
    url: `/pages/auction/detail?id=${id}`
  })
}

/**
 * 获取状态文本
 */
const getStatusText = (status: AuctionStatus) => {
  const map = {
    pending: '即将开始',
    active: '进行中',
    ended: '已结束',
    cancelled: '已取消'
  }
  return map[status]
}

/**
 * 获取性别文本
 */
const getGenderText = (gender: 'male' | 'female') => {
  return gender === 'male' ? '♂️ 公' : '♀️ 母'
}

/**
 * 格式化倒计时
 */
const formatCountdown = (endTime: string) => {
  const end = new Date(endTime).getTime()
  const now = new Date().getTime()
  const diff = end - now

  if (diff <= 0) {
    return '已结束'
  }

  const days = Math.floor(diff / (1000 * 60 * 60 * 24))
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))
  const seconds = Math.floor((diff % (1000 * 60)) / 1000)

  if (days > 0) {
    return `${days}天${hours}小时`
  } else if (hours > 0) {
    return `${hours}小时${minutes}分`
  } else if (minutes > 0) {
    return `${minutes}分${seconds}秒`
  } else {
    return `${seconds}秒`
  }
}

// 页面加载时获取数据
onMounted(() => {
  loadAuctionList()
})

// 定义页面样式
definePageConfig({
  navigationBarTitleText: '竞拍中心',
  navigationBarBackgroundColor: '#1989fa',
  navigationBarTextStyle: 'white'
})
</script>

<style lang="scss" scoped>
.auction-list-page {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background-color: #f7f8fa;
}

// 搜索栏
.search-bar {
  display: flex;
  align-items: center;
  padding: 20rpx;
  background-color: #fff;
  border-bottom: 1rpx solid #eee;

  .search-input {
    flex: 1;
    display: flex;
    align-items: center;
    height: 72rpx;
    padding: 0 24rpx;
    background-color: #f5f5f5;
    border-radius: 36rpx;

    .icon {
      margin-right: 16rpx;
      font-size: 32rpx;
    }

    input {
      flex: 1;
      font-size: 28rpx;
    }

    .placeholder {
      color: #999;
    }
  }

  .search-btn {
    margin-left: 20rpx;
    padding: 0 32rpx;
    height: 72rpx;
    line-height: 72rpx;
    font-size: 28rpx;
    color: #fff;
    background-color: #1989fa;
    border-radius: 36rpx;
    border: none;
  }
}

// 筛选栏
.filter-bar {
  display: flex;
  padding: 20rpx;
  background-color: #fff;
  border-bottom: 1rpx solid #eee;

  .filter-item {
    flex: 1;
    text-align: center;
    padding: 16rpx 0;
    margin: 0 8rpx;
    font-size: 28rpx;
    color: #666;
    background-color: #f5f5f5;
    border-radius: 24rpx;
    transition: all 0.3s;

    &.active {
      color: #fff;
      background-color: #1989fa;
    }
  }
}

// 宠物类型筛选
.pet-type-filter {
  padding: 16rpx 20rpx;
  background-color: #fff;
  border-bottom: 1rpx solid #eee;

  .scroll-view {
    white-space: nowrap;
  }

  .type-list {
    display: inline-flex;

    .type-item {
      padding: 12rpx 24rpx;
      margin-right: 16rpx;
      font-size: 26rpx;
      color: #666;
      background-color: #f5f5f5;
      border-radius: 20rpx;
      transition: all 0.3s;

      &.active {
        color: #fff;
        background-color: #1989fa;
      }

      &:last-child {
        margin-right: 0;
      }
    }
  }
}

// 拍卖列表滚动区域
.auction-scroll {
  flex: 1;
  overflow: hidden;
}

// 空状态
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 200rpx 0;

  .empty-icon {
    font-size: 120rpx;
    margin-bottom: 24rpx;
  }

  .empty-text {
    font-size: 28rpx;
    color: #999;
  }
}

// 竞拍列表
.auction-list {
  padding: 20rpx;
}

// 竞拍卡片
.auction-card {
  margin-bottom: 24rpx;
  background-color: #fff;
  border-radius: 16rpx;
  overflow: hidden;
  box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.05);

  .card-header {
    position: relative;
    height: 360rpx;

    .cover-image {
      width: 100%;
      height: 100%;
    }

    .status-tag {
      position: absolute;
      top: 20rpx;
      right: 20rpx;
      padding: 8rpx 20rpx;
      font-size: 24rpx;
      color: #fff;
      background-color: rgba(0, 0, 0, 0.6);
      border-radius: 20rpx;

      &.active {
        background-color: #07c160;
      }

      &.pending {
        background-color: #ff976a;
      }

      &.ended {
        background-color: #999;
      }

      &.cancelled {
        background-color: #ee0a24;
      }
    }
  }

  .card-body {
    padding: 24rpx;

    .title {
      font-size: 32rpx;
      font-weight: bold;
      color: #333;
      margin-bottom: 16rpx;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .info-row {
      display: flex;
      align-items: center;
      margin-bottom: 12rpx;
      font-size: 26rpx;

      .info-label {
        color: #999;
        margin-right: 12rpx;
      }

      .info-value {
        color: #666;
      }
    }

    .price-section {
      display: flex;
      justify-content: space-between;
      padding: 20rpx 0;
      margin-top: 16rpx;
      border-top: 1rpx solid #f5f5f5;

      .price-item {
        display: flex;
        flex-direction: column;
        align-items: center;

        .price-label {
          font-size: 24rpx;
          color: #999;
          margin-bottom: 8rpx;
        }

        .current-price {
          font-size: 36rpx;
          font-weight: bold;
          color: #ff4400;
        }

        .bid-count {
          font-size: 32rpx;
          font-weight: bold;
          color: #1989fa;
        }
      }
    }

    .time-section {
      display: flex;
      align-items: center;
      padding: 16rpx 0;
      margin-top: 16rpx;
      border-top: 1rpx solid #f5f5f5;

      .time-label {
        font-size: 26rpx;
        color: #999;
        margin-right: 12rpx;
      }

      .countdown {
        font-size: 28rpx;
        font-weight: bold;
        color: #ff4400;
      }
    }

    .seller-info {
      display: flex;
      justify-content: space-between;
      padding-top: 16rpx;
      margin-top: 16rpx;
      border-top: 1rpx solid #f5f5f5;
      font-size: 24rpx;

      .seller-name {
        color: #666;
      }

      .location {
        color: #999;
      }
    }
  }
}

// 加载更多
.load-more {
  display: flex;
  justify-content: center;
  padding: 32rpx 0;

  .loading-text {
    font-size: 28rpx;
    color: #999;
  }
}

// 没有更多
.no-more {
  display: flex;
  justify-content: center;
  padding: 32rpx 0;

  .no-more-text {
    font-size: 28rpx;
    color: #999;
  }
}
</style>

<template>
  <view class="auction-detail-page">
    <scroll-view scroll-y class="scroll-content">
      <!-- 商品图片轮播 -->
      <view class="image-section">
        <swiper class="swiper" :indicator-dots="true" :autoplay="false">
          <swiper-item v-for="(image, index) in auction.images" :key="index">
            <image :src="image" mode="aspectFill" class="slide-image" />
          </swiper-item>
        </swiper>
      </view>

      <!-- 基本信息 -->
      <view class="info-section">
        <view class="title-row">
          <text class="title">{{ auction.title }}</text>
          <view class="status-tag" :class="auction.status">
            {{ getStatusText(auction.status) }}
          </view>
        </view>

        <view class="price-row">
          <view class="current-price">
            <text class="label">当前价</text>
            <text class="price">¥{{ auction.currentPrice.toFixed(2) }}</text>
          </view>
          <view class="start-price">
            <text class="label">起拍价</text>
            <text class="price">¥{{ auction.startPrice.toFixed(2) }}</text>
          </view>
        </view>

        <view class="stats-row">
          <view class="stat-item">
            <text class="stat-value">{{ auction.bidCount }}</text>
            <text class="stat-label">出价次数</text>
          </view>
          <view class="stat-item">
            <text class="stat-value">{{ auction.deposit }}</text>
            <text class="stat-label">保证金</text>
          </view>
          <view class="stat-item">
            <text class="stat-value">{{ auction.minIncrement }}</text>
            <text class="stat-label">最小加价</text>
          </view>
        </view>
      </view>

      <!-- 倒计时 -->
      <view v-if="auction.status === 'active'" class="countdown-section">
        <view class="section-title">⏰ 竞拍倒计时</view>
        <view class="countdown-timer">
          <view class="time-block">
            <text class="time-number">{{ countdown.days }}</text>
            <text class="time-unit">天</text>
          </view>
          <text class="time-separator">:</text>
          <view class="time-block">
            <text class="time-number">{{ countdown.hours }}</text>
            <text class="time-unit">时</text>
          </view>
          <text class="time-separator">:</text>
          <view class="time-block">
            <text class="time-number">{{ countdown.minutes }}</text>
            <text class="time-unit">分</text>
          </view>
          <text class="time-separator">:</text>
          <view class="time-block">
            <text class="time-number">{{ countdown.seconds }}</text>
            <text class="time-unit">秒</text>
          </view>
        </view>
      </view>

      <!-- 宠物详情 -->
      <view class="pet-info-section">
        <view class="section-title">🐾 宠物信息</view>
        <view class="info-grid">
          <view class="info-item">
            <text class="info-label">品种</text>
            <text class="info-value">{{ auction.breed }}</text>
          </view>
          <view class="info-item">
            <text class="info-label">年龄</text>
            <text class="info-value">{{ auction.age }}岁</text>
          </view>
          <view class="info-item">
            <text class="info-label">性别</text>
            <text class="info-value">{{ getGenderText(auction.gender) }}</text>
          </view>
          <view class="info-item">
            <text class="info-label">类型</text>
            <text class="info-value">{{ getPetTypeText(auction.petType) }}</text>
          </view>
        </view>
        <view class="description">
          <text class="desc-label">描述：</text>
          <text class="desc-text">{{ auction.description }}</text>
        </view>
      </view>

      <!-- 卖家信息 -->
      <view class="seller-section">
        <view class="section-title">👤 卖家信息</view>
        <view class="seller-info">
          <text class="seller-name">{{ auction.sellerName }}</text>
          <text class="seller-location">📍 {{ auction.location }}</text>
        </view>
      </view>

      <!-- 出价记录 -->
      <view class="bid-history-section">
        <view class="section-title">📊 出价记录 ({{ bidHistory.length }})</view>
        <view v-if="bidHistory.length === 0" class="empty-bids">
          <text class="empty-text">暂无出价记录</text>
        </view>
        <view v-else class="bid-list">
          <view
            v-for="(bid, index) in bidHistory"
            :key="index"
            :class="['bid-item', bid.isHighest ? 'highest' : '']"
          >
            <view class="bid-user">
              <text class="user-name">{{ bid.userName }}</text>
              <text v-if="bid.isHighest" class="highest-tag">最高</text>
            </view>
            <view class="bid-info">
              <text class="bid-amount">¥{{ bid.amount.toFixed(2) }}</text>
              <text class="bid-time">{{ formatTime(bid.createdAt) }}</text>
            </view>
          </view>
        </view>
      </view>
    </scroll-view>

    <!-- 底部操作栏 -->
    <view v-if="auction.status === 'active'" class="bottom-bar">
      <view class="bid-input-section">
        <view class="input-wrapper">
          <text class="currency">¥</text>
          <input
            v-model="bidAmount"
            type="digit"
            placeholder="输入出价金额"
            class="bid-input"
          />
        </view>
        <view class="min-increment">
          最小加价：¥{{ auction.minIncrement }}
        </view>
      </view>
      <button class="bid-button" :loading="bidding" @click="handlePlaceBid">
        立即出价
      </button>
    </view>

    <view v-else-if="auction.status === 'ended'" class="bottom-bar-ended">
      <text class="ended-text">竞拍已结束</text>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import {
  getAuctionDetail,
  getBidHistory,
  placeBid,
  type AuctionItem,
  type BidRecord
} from '@/api/auction'

// 获取参数
const query = ref<any>({})
onLoad((options) => {
  query.value = options
})

// 竞拍详情
const auction = ref<AuctionItem>({
  id: 0,
  title: '',
  description: '',
  petType: 'other',
  breed: '',
  age: 0,
  gender: 'male',
  images: [],
  coverImage: '',
  startPrice: 0,
  currentPrice: 0,
  minIncrement: 0,
  deposit: 0,
  startTime: '',
  endTime: '',
  status: 'pending',
  bidCount: 0,
  sellerId: 0,
  sellerName: '',
  location: '',
  createdAt: ''
})

// 出价记录
const bidHistory = ref<BidRecord[]>([])

// 出价金额
const bidAmount = ref('')

// 出价中
const bidding = ref(false)

// 倒计时
const countdown = ref({
  days: 0,
  hours: 0,
  minutes: 0,
  seconds: 0
})

// 倒计时定时器
let countdownTimer: any = null

// 轮询定时器
let pollingTimer: any = null

/**
 * 加载竞拍详情
 */
const loadAuctionDetail = async () => {
  try {
    const id = parseInt(query.value.id)
    if (!id) {
      uni.showToast({
        title: '参数错误',
        icon: 'none'
      })
      return
    }

    const res = await getAuctionDetail(id)
    auction.value = res

    // 加载出价记录
    await loadBidHistory()

    // 开始倒计时
    if (res.status === 'active') {
      startCountdown()
      // 开始轮询更新
      startPolling()
    }
  } catch (error) {
    console.error('加载竞拍详情失败:', error)
    uni.showToast({
      title: '加载失败',
      icon: 'none'
    })
  }
}

/**
 * 加载出价记录
 */
const loadBidHistory = async () => {
  try {
    const res = await getBidHistory(auction.value.id, 1, 50)
    bidHistory.value = res.list
  } catch (error) {
    console.error('加载出价记录失败:', error)
  }
}

/**
 * 开始倒计时
 */
const startCountdown = () => {
  const updateCountdown = () => {
    const endTime = new Date(auction.value.endTime).getTime()
    const now = new Date().getTime()
    const diff = endTime - now

    if (diff <= 0) {
      countdown.value = { days: 0, hours: 0, minutes: 0, seconds: 0 }
      if (countdownTimer) {
        clearInterval(countdownTimer)
      }
      return
    }

    const days = Math.floor(diff / (1000 * 60 * 60 * 24))
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))
    const seconds = Math.floor((diff % (1000 * 60)) / 1000)

    countdown.value = { days, hours, minutes, seconds }
  }

  updateCountdown()
  countdownTimer = setInterval(updateCountdown, 1000)
}

/**
 * 开始轮询
 */
const startPolling = () => {
  pollingTimer = setInterval(() => {
    loadAuctionDetail()
  }, 5000) // 每 5 秒轮询一次
}

/**
 * 处理出价
 */
const handlePlaceBid = async () => {
  const amount = parseFloat(bidAmount.value)

  if (!amount || amount <= 0) {
    uni.showToast({
      title: '请输入有效金额',
      icon: 'none'
    })
    return
  }

  const minBid = auction.value.currentPrice + auction.value.minIncrement
  if (amount < minBid) {
    uni.showToast({
      title: `出价不能低于 ¥${minBid.toFixed(2)}`,
      icon: 'none'
    })
    return
  }

  try {
    bidding.value = true

    await placeBid({
      auctionId: auction.value.id,
      amount: amount
    })

    uni.showToast({
      title: '出价成功',
      icon: 'success'
    })

    // 清空输入
    bidAmount.value = ''

    // 重新加载数据
    await loadAuctionDetail()
  } catch (error: any) {
    console.error('出价失败:', error)
    uni.showToast({
      title: error.message || '出价失败',
      icon: 'none'
    })
  } finally {
    bidding.value = false
  }
}

/**
 * 获取状态文本
 */
const getStatusText = (status: string) => {
  const map: any = {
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
const getGenderText = (gender: string) => {
  return gender === 'male' ? '♂️ 公' : '♀️ 母'
}

/**
 * 获取宠物类型文本
 */
const getPetTypeText = (petType: string) => {
  const map: any = {
    cat: '🐱 猫咪',
    dog: '🐶 狗狗',
    other: '🐦 其他'
  }
  return map[petType]
}

/**
 * 格式化时间
 */
const formatTime = (timeStr: string) => {
  const date = new Date(timeStr)
  const now = new Date()
  const diff = now.getTime() - date.getTime()

  const minutes = Math.floor(diff / (1000 * 60))
  const hours = Math.floor(diff / (1000 * 60 * 60))
  const days = Math.floor(diff / (1000 * 60 * 60 * 24))

  if (minutes < 1) {
    return '刚刚'
  } else if (minutes < 60) {
    return `${minutes}分钟前`
  } else if (hours < 24) {
    return `${hours}小时前`
  } else {
    return `${days}天前`
  }
}

// 页面加载
onMounted(() => {
  loadAuctionDetail()
})

// 页面卸载
onUnmounted(() => {
  if (countdownTimer) {
    clearInterval(countdownTimer)
  }
  if (pollingTimer) {
    clearInterval(pollingTimer)
  }
})

// 定义页面样式
definePageConfig({
  navigationBarTitleText: '竞拍详情',
  navigationBarBackgroundColor: '#1989fa',
  navigationBarTextStyle: 'white'
})
</script>

<style lang="scss" scoped>
.auction-detail-page {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background-color: #f7f8fa;
}

.scroll-content {
  flex: 1;
  overflow-y: auto;
  padding-bottom: 140rpx;
}

// 图片轮播
.image-section {
  width: 100%;
  height: 600rpx;
  background-color: #fff;

  .swiper {
    width: 100%;
    height: 100%;

    .slide-image {
      width: 100%;
      height: 100%;
    }
  }
}

// 基本信息
.info-section {
  margin: 20rpx;
  padding: 32rpx;
  background-color: #fff;
  border-radius: 16rpx;

  .title-row {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    margin-bottom: 24rpx;

    .title {
      flex: 1;
      font-size: 36rpx;
      font-weight: bold;
      color: #333;
    }

    .status-tag {
      padding: 8rpx 20rpx;
      font-size: 24rpx;
      color: #fff;
      background-color: rgba(0, 0, 0, 0.6);
      border-radius: 20rpx;
      margin-left: 16rpx;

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

  .price-row {
    display: flex;
    justify-content: space-between;
    margin-bottom: 32rpx;

    .current-price {
      flex: 1;

      .label {
        display: block;
        font-size: 26rpx;
        color: #999;
        margin-bottom: 12rpx;
      }

      .price {
        font-size: 48rpx;
        font-weight: bold;
        color: #ff4400;
      }
    }

    .start-price {
      flex: 1;
      text-align: right;

      .label {
        display: block;
        font-size: 26rpx;
        color: #999;
        margin-bottom: 12rpx;
      }

      .price {
        font-size: 36rpx;
        font-weight: bold;
        color: #666;
      }
    }
  }

  .stats-row {
    display: flex;
    justify-content: space-around;
    padding-top: 24rpx;
    border-top: 1rpx solid #f5f5f5;

    .stat-item {
      display: flex;
      flex-direction: column;
      align-items: center;

      .stat-value {
        font-size: 32rpx;
        font-weight: bold;
        color: #1989fa;
        margin-bottom: 8rpx;
      }

      .stat-label {
        font-size: 24rpx;
        color: #999;
      }
    }
  }
}

// 倒计时
.countdown-section {
  margin: 20rpx;
  padding: 32rpx;
  background-color: #fff;
  border-radius: 16rpx;

  .section-title {
    font-size: 32rpx;
    font-weight: bold;
    color: #333;
    margin-bottom: 24rpx;
  }

  .countdown-timer {
    display: flex;
    justify-content: center;
    align-items: center;

    .time-block {
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 20rpx;
      background-color: #f5f5f5;
      border-radius: 12rpx;
      min-width: 100rpx;

      .time-number {
        font-size: 48rpx;
        font-weight: bold;
        color: #ff4400;
      }

      .time-unit {
        font-size: 24rpx;
        color: #999;
        margin-top: 8rpx;
      }
    }

    .time-separator {
      font-size: 48rpx;
      font-weight: bold;
      color: #ff4400;
      margin: 0 16rpx;
    }
  }
}

// 宠物信息
.pet-info-section {
  margin: 20rpx;
  padding: 32rpx;
  background-color: #fff;
  border-radius: 16rpx;

  .section-title {
    font-size: 32rpx;
    font-weight: bold;
    color: #333;
    margin-bottom: 24rpx;
  }

  .info-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 24rpx;
    margin-bottom: 24rpx;

    .info-item {
      display: flex;
      flex-direction: column;

      .info-label {
        font-size: 26rpx;
        color: #999;
        margin-bottom: 8rpx;
      }

      .info-value {
        font-size: 28rpx;
        color: #333;
      }
    }
  }

  .description {
    padding-top: 24rpx;
    border-top: 1rpx solid #f5f5f5;

    .desc-label {
      font-size: 28rpx;
      color: #999;
      margin-right: 12rpx;
    }

    .desc-text {
      font-size: 28rpx;
      color: #666;
      line-height: 1.6;
    }
  }
}

// 卖家信息
.seller-section {
  margin: 20rpx;
  padding: 32rpx;
  background-color: #fff;
  border-radius: 16rpx;

  .section-title {
    font-size: 32rpx;
    font-weight: bold;
    color: #333;
    margin-bottom: 24rpx;
  }

  .seller-info {
    display: flex;
    justify-content: space-between;
    align-items: center;

    .seller-name {
      font-size: 28rpx;
      color: #333;
      font-weight: bold;
    }

    .seller-location {
      font-size: 26rpx;
      color: #999;
    }
  }
}

// 出价记录
.bid-history-section {
  margin: 20rpx;
  padding: 32rpx;
  background-color: #fff;
  border-radius: 16rpx;

  .section-title {
    font-size: 32rpx;
    font-weight: bold;
    color: #333;
    margin-bottom: 24rpx;
  }

  .empty-bids {
    text-align: center;
    padding: 40rpx 0;

    .empty-text {
      font-size: 28rpx;
      color: #999;
    }
  }

  .bid-list {
    .bid-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 20rpx 0;
      border-bottom: 1rpx solid #f5f5f5;

      &:last-child {
        border-bottom: none;
      }

      &.highest {
        background-color: rgba(255, 68, 0, 0.05);
        padding: 20rpx;
        margin: 0 -20rpx;
        border-radius: 12rpx;
      }

      .bid-user {
        display: flex;
        align-items: center;

        .user-name {
          font-size: 28rpx;
          color: #333;
          margin-right: 12rpx;
        }

        .highest-tag {
          padding: 4rpx 12rpx;
          font-size: 24rpx;
          color: #fff;
          background-color: #ff4400;
          border-radius: 8rpx;
        }
      }

      .bid-info {
        display: flex;
        flex-direction: column;
        align-items: flex-end;

        .bid-amount {
          font-size: 32rpx;
          font-weight: bold;
          color: #ff4400;
          margin-bottom: 8rpx;
        }

        .bid-time {
          font-size: 24rpx;
          color: #999;
        }
      }
    }
  }
}

// 底部操作栏
.bottom-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  display: flex;
  align-items: center;
  padding: 20rpx;
  background-color: #fff;
  border-top: 1rpx solid #eee;
  box-shadow: 0 -2rpx 12rpx rgba(0, 0, 0, 0.05);

  .bid-input-section {
    flex: 1;
    margin-right: 20rpx;

    .input-wrapper {
      display: flex;
      align-items: center;
      height: 80rpx;
      padding: 0 24rpx;
      background-color: #f5f5f5;
      border-radius: 40rpx;

      .currency {
        font-size: 36rpx;
        font-weight: bold;
        color: #ff4400;
        margin-right: 12rpx;
      }

      .bid-input {
        flex: 1;
        font-size: 32rpx;
        font-weight: bold;
        color: #333;
      }
    }

    .min-increment {
      font-size: 24rpx;
      color: #999;
      margin-top: 8rpx;
      padding-left: 16rpx;
    }
  }

  .bid-button {
    width: 200rpx;
    height: 80rpx;
    line-height: 80rpx;
    font-size: 32rpx;
    color: #fff;
    background-color: #1989fa;
    border-radius: 40rpx;
    border: none;
  }
}

.bottom-bar-ended {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  display: flex;
  justify-content: center;
  padding: 24rpx;
  background-color: #f5f5f5;
  border-top: 1rpx solid #eee;

  .ended-text {
    font-size: 32rpx;
    color: #999;
  }
}
</style>

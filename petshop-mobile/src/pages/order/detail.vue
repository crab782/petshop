<template>
  <view class="order-detail-container">
    <scroll-view scroll-y class="detail-scroll">
      <view class="status-card">
        <view class="status-icon">
          <u-icon :name="statusIcon" :color="statusColor" size="80" />
        </view>
        <text class="status-text" :style="{ color: statusColor }">{{ order.statusText }}</text>
        <text class="status-desc">{{ statusDesc }}</text>
      </view>

      <view class="services-section">
        <view class="section-title">服务信息</view>
        <view v-for="item in order.items" :key="item.id" class="service-item">
          <image class="service-image" :src="item.serviceImage" mode="aspectFill" />
          <view class="service-info">
            <text class="service-name">{{ item.serviceName }}</text>
            <text class="service-price">¥{{ formatPrice(item.price) }}</text>
          </view>
          <text class="service-quantity">x{{ item.quantity }}</text>
        </view>
      </view>

      <view class="info-section">
        <view class="section-title">订单信息</view>
        <view class="info-row">
          <text class="label">订单编号</text>
          <text class="value">{{ order.orderNo }}</text>
        </view>
        <view class="info-row">
          <text class="label">创建时间</text>
          <text class="value">{{ formatDate(order.createTime) }}</text>
        </view>
        <view v-if="order.paymentTime" class="info-row">
          <text class="label">支付时间</text>
          <text class="value">{{ formatDate(order.paymentTime) }}</text>
        </view>
        <view class="info-row">
          <text class="label">支付方式</text>
          <text class="value">{{ order.paymentMethod || '-' }}</text>
        </view>
      </view>

      <view class="amount-section">
        <view class="amount-row">
          <text class="label">服务金额</text>
          <text class="value">¥{{ formatPrice(order.totalAmount) }}</text>
        </view>
        <view v-if="order.discountAmount > 0" class="amount-row">
          <text class="label">优惠金额</text>
          <text class="value discount">-¥{{ formatPrice(order.discountAmount) }}</text>
        </view>
        <view class="amount-row total">
          <text class="label">实付金额</text>
          <text class="value">¥{{ formatPrice(order.payAmount) }}</text>
        </view>
      </view>
    </scroll-view>

    <view v-if="order.status === 0" class="bottom-bar">
      <u-button text="取消订单" @click="handleCancel" />
      <u-button type="primary" text="立即支付" @click="handlePay" />
    </view>
    <view v-else-if="order.status === 2" class="bottom-bar">
      <u-button type="primary" text="确认完成" @click="handleConfirm" />
    </view>
    <view v-else-if="order.status === 3" class="bottom-bar">
      <u-button type="primary" text="评价服务" @click="handleReview" />
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { orderApi } from '@/api/order'
import { formatPrice, formatDate, showToast, showConfirm, navigateTo, navigateBack } from '@/utils/index'
import type { Order } from '@/types'

const orderNo = ref('')
const order = ref<Order>({
  id: 0,
  orderNo: '',
  userId: 0,
  totalAmount: 0,
  payAmount: 0,
  discountAmount: 0,
  status: 0,
  statusText: '',
  paymentMethod: '',
  paymentTime: '',
  items: [],
  createTime: '',
})

const statusIcon = computed(() => {
  const icons = ['clock', 'checkmark-circle', 'checkmark-circle-fill', 'close-circle']
  return icons[order.value.status] || 'info-circle'
})

const statusColor = computed(() => {
  const colors = ['#ff9500', '#1890ff', '#52c41a', '#999']
  return colors[order.value.status] || '#999'
})

const statusDesc = computed(() => {
  const descs = ['请尽快完成支付', '等待商家确认', '服务已完成', '订单已取消']
  return descs[order.value.status] || ''
})

onLoad((options: any) => {
  orderNo.value = options.orderNo
})

onMounted(async () => {
  await fetchOrderDetail()
})

async function fetchOrderDetail() {
  try {
    order.value = await orderApi.getDetail(orderNo.value)
  } catch (error) {
    console.error('fetchOrderDetail error:', error)
  }
}

async function handleCancel() {
  const confirmed = await showConfirm('确定要取消该订单吗？')
  if (!confirmed) return

  try {
    await orderApi.cancel(orderNo.value, '用户取消')
    showToast('订单已取消', 'success')
    await fetchOrderDetail()
  } catch (error) {
    console.error('handleCancel error:', error)
  }
}

async function handlePay() {
  try {
    const result = await orderApi.pay(orderNo.value)
    uni.requestPayment({
      provider: 'wxpay',
      ...result.payParams,
      success: () => {
        showToast('支付成功', 'success')
        fetchOrderDetail()
      },
      fail: (err) => {
        console.error('payment failed:', err)
      },
    })
  } catch (error) {
    console.error('handlePay error:', error)
  }
}

async function handleConfirm() {
  const confirmed = await showConfirm('确认服务已完成？')
  if (!confirmed) return

  try {
    await orderApi.confirm(orderNo.value)
    showToast('已确认完成', 'success')
    await fetchOrderDetail()
  } catch (error) {
    console.error('handleConfirm error:', error)
  }
}

function handleReview() {
  navigateTo(`/pages/order/review?orderNo=${orderNo.value}`)
}
</script>

<style lang="scss" scoped>
.order-detail-container {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background: #f8f8f8;
}

.detail-scroll {
  flex: 1;
  height: 0;
}

.status-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 60rpx 30rpx;
  background: #fff;

  .status-icon {
    margin-bottom: 20rpx;
  }

  .status-text {
    font-size: 36rpx;
    font-weight: bold;
    margin-bottom: 12rpx;
  }

  .status-desc {
    font-size: 26rpx;
    color: #999;
  }
}

.services-section,
.info-section,
.amount-section {
  background: #fff;
  margin-top: 20rpx;
  padding: 30rpx;

  .section-title {
    font-size: 30rpx;
    font-weight: bold;
    color: #333;
    margin-bottom: 20rpx;
  }
}

.service-item {
  display: flex;
  gap: 20rpx;
  padding: 20rpx 0;
  border-bottom: 1rpx solid #f0f0f0;

  &:last-child {
    border-bottom: none;
  }

  .service-image {
    width: 120rpx;
    height: 120rpx;
    border-radius: 8rpx;
  }

  .service-info {
    flex: 1;
    display: flex;
    flex-direction: column;
    justify-content: space-between;

    .service-name {
      font-size: 28rpx;
      color: #333;
    }

    .service-price {
      font-size: 26rpx;
      color: #ff4d4f;
    }
  }

  .service-quantity {
    font-size: 26rpx;
    color: #999;
  }
}

.info-row {
  display: flex;
  justify-content: space-between;
  padding: 16rpx 0;

  .label {
    font-size: 26rpx;
    color: #999;
  }

  .value {
    font-size: 26rpx;
    color: #333;
  }
}

.amount-row {
  display: flex;
  justify-content: space-between;
  padding: 16rpx 0;

  .label {
    font-size: 26rpx;
    color: #666;
  }

  .value {
    font-size: 26rpx;
    color: #333;

    &.discount {
      color: #52c41a;
    }
  }

  &.total {
    padding-top: 20rpx;
    border-top: 1rpx solid #f0f0f0;

    .label {
      font-weight: bold;
      color: #333;
    }

    .value {
      font-size: 32rpx;
      font-weight: bold;
      color: #ff4d4f;
    }
  }
}

.bottom-bar {
  display: flex;
  gap: 20rpx;
  padding: 20rpx 30rpx;
  background: #fff;
  box-shadow: 0 -2rpx 10rpx rgba(0, 0, 0, 0.05);
}
</style>

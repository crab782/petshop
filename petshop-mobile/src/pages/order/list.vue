<template>
  <view class="order-list-container">
    <view class="filter-tabs">
      <u-tabs :list="statusTabs" :current="currentStatus" @change="onStatusChange" />
    </view>

    <scroll-view
      scroll-y
      class="order-scroll"
      @scrolltolower="loadMore"
      :refresher-enabled="true"
      :refresher-triggered="isRefreshing"
      @refresherrefresh="onRefresh"
    >
      <view class="order-list">
        <view
          v-for="item in orderList"
          :key="item.id"
          class="order-item"
          @click="onOrderClick(item)"
        >
          <view class="order-header">
            <text class="order-no">订单号：{{ item.orderNo }}</text>
            <text class="order-status" :class="'status-' + item.status">
              {{ item.statusText }}
            </text>
          </view>

          <view class="order-services">
            <view v-for="service in item.items" :key="service.id" class="service-row">
              <image class="service-image" :src="service.serviceImage" mode="aspectFill" />
              <view class="service-info">
                <text class="service-name">{{ service.serviceName }}</text>
                <text class="service-price">¥{{ formatPrice(service.price) }}</text>
              </view>
              <text class="service-quantity">x{{ service.quantity }}</text>
            </view>
          </view>

          <view class="order-footer">
            <view class="order-total">
              <text>共{{ item.items.length }}项服务</text>
              <text class="total-amount">
                合计：
                <text class="amount">¥{{ formatPrice(item.payAmount) }}</text>
              </text>
            </view>
            <view class="order-actions">
              <u-button
                v-if="item.status === 0"
                size="small"
                text="取消订单"
                @click.stop="handleCancel(item)"
              />
              <u-button
                v-if="item.status === 0"
                size="small"
                type="primary"
                text="去支付"
                @click.stop="handlePay(item)"
              />
              <u-button
                v-if="item.status === 2"
                size="small"
                type="primary"
                text="确认完成"
                @click.stop="handleConfirm(item)"
              />
              <u-button
                v-if="item.status === 3"
                size="small"
                text="评价"
                @click.stop="handleReview(item)"
              />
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
import { orderApi } from '@/api/order'
import { formatPrice, showToast, showConfirm, navigateTo } from '@/utils/index'
import type { Order, PaginationResult } from '@/types'

const statusTabs = [
  { name: '全部' },
  { name: '待支付' },
  { name: '待使用' },
  { name: '已完成' },
]
const currentStatus = ref(0)
const orderList = ref<Order[]>([])
const page = ref(1)
const pageSize = 10
const total = ref(0)
const loadStatus = ref<'loadmore' | 'loading' | 'nomore'>('loadmore')
const isRefreshing = ref(false)

onMounted(async () => {
  await fetchOrders()
})

async function fetchOrders(isRefresh = false) {
  if (loadStatus.value === 'loading') return

  loadStatus.value = 'loading'
  try {
    const params: any = {
      page: page.value,
      pageSize,
    }
    if (currentStatus.value > 0) {
      params.status = currentStatus.value - 1
    }

    const result: PaginationResult<Order> = await orderApi.getList(params)

    if (isRefresh || page.value === 1) {
      orderList.value = result.list
    } else {
      orderList.value.push(...result.list)
    }
    total.value = result.total

    if (orderList.value.length >= total.value) {
      loadStatus.value = 'nomore'
    } else {
      loadStatus.value = 'loadmore'
    }
  } catch (error) {
    console.error('fetchOrders error:', error)
    loadStatus.value = 'loadmore'
  }
}

function onStatusChange(index: number) {
  currentStatus.value = index
  page.value = 1
  fetchOrders(true)
}

async function onRefresh() {
  isRefreshing.value = true
  page.value = 1
  await fetchOrders(true)
  isRefreshing.value = false
}

async function loadMore() {
  if (loadStatus.value === 'nomore' || loadStatus.value === 'loading') return
  page.value++
  await fetchOrders()
}

function onOrderClick(item: Order) {
  navigateTo(`/pages/order/detail?orderNo=${item.orderNo}`)
}

async function handleCancel(item: Order) {
  const confirmed = await showConfirm('确定要取消该订单吗？')
  if (!confirmed) return

  try {
    await orderApi.cancel(item.orderNo, '用户取消')
    showToast('订单已取消', 'success')
    page.value = 1
    await fetchOrders(true)
  } catch (error) {
    console.error('handleCancel error:', error)
  }
}

async function handlePay(item: Order) {
  try {
    const result = await orderApi.pay(item.orderNo)
    uni.requestPayment({
      provider: 'wxpay',
      ...result.payParams,
      success: () => {
        showToast('支付成功', 'success')
        page.value = 1
        fetchOrders(true)
      },
      fail: (err) => {
        console.error('payment failed:', err)
      },
    })
  } catch (error) {
    console.error('handlePay error:', error)
  }
}

async function handleConfirm(item: Order) {
  const confirmed = await showConfirm('确认服务已完成？')
  if (!confirmed) return

  try {
    await orderApi.confirm(item.orderNo)
    showToast('已确认完成', 'success')
    page.value = 1
    await fetchOrders(true)
  } catch (error) {
    console.error('handleConfirm error:', error)
  }
}

function handleReview(item: Order) {
  navigateTo(`/pages/order/review?orderNo=${item.orderNo}`)
}
</script>

<style lang="scss" scoped>
.order-list-container {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background: #f8f8f8;
}

.filter-tabs {
  background: #fff;
  padding: 20rpx 0;
}

.order-scroll {
  flex: 1;
  height: 0;
}

.order-list {
  padding: 20rpx;

  .order-item {
    background: #fff;
    border-radius: 16rpx;
    padding: 30rpx;
    margin-bottom: 20rpx;

    .order-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding-bottom: 20rpx;
      border-bottom: 1rpx solid #f0f0f0;

      .order-no {
        font-size: 24rpx;
        color: #999;
      }

      .order-status {
        font-size: 26rpx;
        font-weight: bold;

        &.status-0 {
          color: #ff9500;
        }
        &.status-1 {
          color: #1890ff;
        }
        &.status-2 {
          color: #52c41a;
        }
        &.status-3 {
          color: #999;
        }
      }
    }

    .order-services {
      padding: 20rpx 0;

      .service-row {
        display: flex;
        gap: 20rpx;
        margin-bottom: 20rpx;

        &:last-child {
          margin-bottom: 0;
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
    }

    .order-footer {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding-top: 20rpx;
      border-top: 1rpx solid #f0f0f0;

      .order-total {
        display: flex;
        flex-direction: column;
        gap: 8rpx;
        font-size: 24rpx;
        color: #999;

        .total-amount {
          .amount {
            font-size: 30rpx;
            font-weight: bold;
            color: #ff4d4f;
          }
        }
      }

      .order-actions {
        display: flex;
        gap: 16rpx;
      }
    }
  }
}
</style>

<template>
  <view class="page">
    <van-tabs v-model:active="activeStatus" @change="handleTabChange">
      <van-tab title="全部" name="all" />
      <van-tab title="待付款" name="pending" />
      <van-tab title="待发货" name="paid" />
      <van-tab title="待收货" name="shipped" />
      <van-tab title="已完成" name="completed" />
    </van-tabs>

    <van-pull-refresh v-model="refreshing" @refresh="onRefresh">
      <van-list
        v-model:loading="loading"
        :finished="finished"
        finished-text="没有更多了"
        @load="onLoad"
      >
        <view class="order-list">
          <view
            v-for="order in orderList"
            :key="order.id"
            class="order-item"
            @click="goToDetail(order.id)"
          >
            <view class="order-header">
              <text class="order-no">订单号: {{ order.orderNo }}</text>
              <van-tag :type="getStatusType(order.status)">{{ getStatusText(order.status) }}</van-tag>
            </view>
            <view class="order-products">
              <view v-for="item in order.items" :key="item.id" class="product-row">
                <image class="product-image" :src="item.productImage || defaultImage" mode="aspectFill" />
                <view class="product-info">
                  <text class="product-name">{{ item.productName }}</text>
                  <view class="product-meta">
                    <text class="product-price">¥{{ item.price }}</text>
                    <text class="product-quantity">x{{ item.quantity }}</text>
                  </view>
                </view>
              </view>
            </view>
            <view class="order-footer">
              <text class="order-total">合计: <text class="price">¥{{ order.totalAmount }}</text></text>
              <view class="order-actions">
                <van-button v-if="order.status === 'pending'" size="small" type="primary" @click.stop="handlePay(order)">去支付</van-button>
                <van-button v-if="order.status === 'shipped'" size="small" type="primary" @click.stop="handleConfirm(order)">确认收货</van-button>
                <van-button v-if="order.status === 'pending'" size="small" @click.stop="handleCancel(order)">取消订单</van-button>
              </view>
            </view>
          </view>
        </view>
      </van-list>
    </van-pull-refresh>
  </view>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { getOrders, cancelOrder, confirmReceiveOrder } from '@/api/user'
import type { Order } from '@/types'

const defaultImage = 'https://fastly.jsdelivr.net/npm/@vant/assets/apple-1.jpeg'

const activeStatus = ref('all')
const loading = ref(false)
const finished = ref(false)
const refreshing = ref(false)
const currentPage = ref(1)

const orderList = ref<Order[]>([])

const statusMap: Record<string, { text: string; type: 'primary' | 'success' | 'warning' | 'default' | 'danger' }> = {
  pending: { text: '待付款', type: 'warning' },
  paid: { text: '待发货', type: 'primary' },
  shipped: { text: '待收货', type: 'primary' },
  completed: { text: '已完成', type: 'success' },
  cancelled: { text: '已取消', type: 'default' }
}

const getStatusText = (status: string) => statusMap[status]?.text || status
const getStatusType = (status: string) => statusMap[status]?.type || 'default'

const loadOrders = async (isRefresh = false) => {
  if (isRefresh) {
    currentPage.value = 1
    orderList.value = []
    finished.value = false
  }

  try {
    const params: any = { page: currentPage.value, pageSize: 10 }
    if (activeStatus.value !== 'all') {
      params.status = activeStatus.value
    }

    const res = await getOrders(params)
    if (res?.data) {
      if (isRefresh) {
        orderList.value = res.data
      } else {
        orderList.value = [...orderList.value, ...res.data]
      }
      finished.value = res.data.length < 10
    }
  } catch (error) {
    console.error('加载订单列表失败:', error)
    uni.showToast({ title: '加载失败', icon: 'none' })
  } finally {
    loading.value = false
    refreshing.value = false
  }
}

const onLoad = () => {
  currentPage.value++
  loadOrders()
}

const onRefresh = () => {
  loadOrders(true)
}

const handleTabChange = () => {
  loadOrders(true)
}

const goToDetail = (id: number) => {
  uni.navigateTo({ url: `/pages/order/detail?id=${id}` })
}

const handlePay = (order: Order) => {
  uni.navigateTo({ url: `/pages/pay/index?orderId=${order.id}` })
}

const handleCancel = async (order: Order) => {
  uni.showModal({
    title: '提示',
    content: '确定要取消该订单吗？',
    success: async (res) => {
      if (res.confirm) {
        try {
          await cancelOrder(order.id)
          uni.showToast({ title: '订单已取消', icon: 'success' })
          loadOrders(true)
        } catch (error) {
          uni.showToast({ title: '取消失败', icon: 'none' })
        }
      }
    }
  })
}

const handleConfirm = async (order: Order) => {
  uni.showModal({
    title: '提示',
    content: '确认已收到商品吗？',
    success: async (res) => {
      if (res.confirm) {
        try {
          await confirmReceiveOrder(order.id)
          uni.showToast({ title: '已确认收货', icon: 'success' })
          loadOrders(true)
        } catch (error) {
          uni.showToast({ title: '确认失败', icon: 'none' })
        }
      }
    }
  })
}

onMounted(() => {
  loadOrders(true)
})
</script>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  background-color: #f7f8fa;
}

.order-list {
  padding: 10px;
}

.order-item {
  background-color: #fff;
  border-radius: 8px;
  margin-bottom: 10px;
  overflow: hidden;
}

.order-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px;
  border-bottom: 1px solid #f7f8fa;
}

.order-no {
  font-size: 12px;
  color: #969799;
}

.order-products {
  padding: 12px;
}

.product-row {
  display: flex;
  margin-bottom: 10px;

  &:last-child {
    margin-bottom: 0;
  }
}

.product-image {
  width: 60px;
  height: 60px;
  border-radius: 4px;
  margin-right: 10px;
}

.product-info {
  flex: 1;
}

.product-name {
  font-size: 14px;
  color: #333;
  display: -webkit-box;
  -webkit-line-clamp: 1;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.product-meta {
  display: flex;
  justify-content: space-between;
  margin-top: 8px;
}

.product-price {
  font-size: 14px;
  color: #ee0a24;
}

.product-quantity {
  font-size: 12px;
  color: #969799;
}

.order-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px;
  border-top: 1px solid #f7f8fa;
}

.order-total {
  font-size: 14px;
  color: #333;

  .price {
    color: #ee0a24;
    font-weight: 500;
  }
}

.order-actions {
  display: flex;
  gap: 8px;
}
</style>

<template>
  <view class="page">
    <view v-if="loading" class="loading-wrapper">
      <van-loading />
    </view>

    <template v-else-if="order">
      <van-cell-group inset title="订单信息">
        <van-cell title="订单号" :value="order.orderNo" />
        <van-cell title="订单状态">
          <template #value>
            <van-tag :type="getStatusType(order.status)">{{ getStatusText(order.status) }}</van-tag>
          </template>
        </van-cell>
        <van-cell title="创建时间" :value="order.createTime" />
        <van-cell v-if="order.payTime" title="支付时间" :value="order.payTime" />
      </van-cell-group>

      <van-cell-group inset title="商品信息">
        <view class="product-list">
          <view v-for="item in order.items" :key="item.id" class="product-item">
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
      </van-cell-group>

      <van-cell-group v-if="order.address" inset title="收货信息">
        <van-cell :title="order.address.name" :label="`${order.address.phone}\n${order.address.address}`" />
      </van-cell-group>

      <van-cell-group inset title="金额信息">
        <van-cell title="商品总额" :value="`¥${order.totalAmount}`" />
        <van-cell v-if="order.remark" title="备注" :value="order.remark" />
      </van-cell-group>

      <view class="bottom-bar">
        <van-button v-if="order.status === 'pending'" type="primary" block @click="handlePay">去支付</van-button>
        <van-button v-if="order.status === 'shipped'" type="primary" block @click="handleConfirm">确认收货</van-button>
      </view>
    </template>
  </view>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { getOrderById, payOrder, confirmReceiveOrder } from '@/api/user'
import type { Order } from '@/types'

const defaultImage = 'https://fastly.jsdelivr.net/npm/@vant/assets/apple-1.jpeg'

const loading = ref(false)
const order = ref<Order | null>(null)

const statusMap: Record<string, { text: string; type: 'primary' | 'success' | 'warning' | 'default' | 'danger' }> = {
  pending: { text: '待付款', type: 'warning' },
  paid: { text: '待发货', type: 'primary' },
  shipped: { text: '待收货', type: 'primary' },
  completed: { text: '已完成', type: 'success' },
  cancelled: { text: '已取消', type: 'default' }
}

const getStatusText = (status: string) => statusMap[status]?.text || status
const getStatusType = (status: string) => statusMap[status]?.type || 'default'

const fetchOrder = async () => {
  const pages = getCurrentPages()
  const currentPage = pages[pages.length - 1]
  const id = (currentPage as any).options?.id

  if (!id) return

  loading.value = true
  try {
    order.value = await getOrderById(Number(id))
  } catch (error) {
    console.error('获取订单详情失败:', error)
    uni.showToast({ title: '加载失败', icon: 'none' })
  } finally {
    loading.value = false
  }
}

const handlePay = () => {
  if (order.value) {
    uni.navigateTo({ url: `/pages/pay/index?orderId=${order.value.id}` })
  }
}

const handleConfirm = async () => {
  if (!order.value) return

  uni.showModal({
    title: '提示',
    content: '确认已收到商品吗？',
    success: async (res) => {
      if (res.confirm) {
        try {
          await confirmReceiveOrder(order.value!.id)
          uni.showToast({ title: '已确认收货', icon: 'success' })
          fetchOrder()
        } catch (error) {
          uni.showToast({ title: '确认失败', icon: 'none' })
        }
      }
    }
  })
}

onMounted(() => {
  fetchOrder()
})
</script>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  background-color: #f7f8fa;
  padding-bottom: 70px;
}

.loading-wrapper {
  display: flex;
  justify-content: center;
  padding: 50px;
}

.product-list {
  padding: 10px 15px;
}

.product-item {
  display: flex;
  margin-bottom: 10px;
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

.bottom-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 10px 15px;
  background-color: #fff;
  box-shadow: 0 -2px 10px rgba(0, 0, 0, 0.05);
}
</style>

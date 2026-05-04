<template>
  <view class="page">
    <view v-if="loading" class="loading-wrapper">
      <van-loading />
    </view>

    <template v-else-if="order">
      <view class="order-info">
        <text class="order-amount">¥{{ order.totalAmount }}</text>
        <text class="order-no">订单号: {{ order.orderNo }}</text>
      </view>

      <van-cell-group inset title="支付方式">
        <van-radio-group v-model="payMethod">
          <van-cell-group>
            <van-cell title="微信支付" clickable @click="payMethod = 'wechat'">
              <template #icon>
                <van-icon name="wechat-pay" color="#07c160" size="20" class="pay-icon" />
              </template>
              <template #right-icon>
                <van-radio name="wechat" />
              </template>
            </van-cell>
            <van-cell title="支付宝" clickable @click="payMethod = 'alipay'">
              <template #icon>
                <van-icon name="alipay" color="#1677ff" size="20" class="pay-icon" />
              </template>
              <template #right-icon>
                <van-radio name="alipay" />
              </template>
            </van-cell>
          </van-cell-group>
        </van-radio-group>
      </van-cell-group>

      <view class="submit-btn">
        <van-button type="primary" block @click="handlePay" :loading="paying">
          立即支付
        </van-button>
      </view>
    </template>
  </view>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { getOrderById, payOrder } from '@/api/user'
import type { Order } from '@/types'

const loading = ref(false)
const paying = ref(false)
const order = ref<Order | null>(null)
const payMethod = ref('wechat')

const fetchOrder = async () => {
  const pages = getCurrentPages()
  const currentPage = pages[pages.length - 1]
  const orderId = (currentPage as any).options?.orderId

  if (!orderId) {
    uni.showToast({ title: '无效的订单', icon: 'none' })
    return
  }

  loading.value = true
  try {
    order.value = await getOrderById(Number(orderId))
  } catch (error) {
    console.error('获取订单失败:', error)
    uni.showToast({ title: '加载失败', icon: 'none' })
  } finally {
    loading.value = false
  }
}

const handlePay = async () => {
  if (!order.value) return

  paying.value = true
  try {
    await payOrder(order.value.id, payMethod.value)
    uni.showToast({ title: '支付成功', icon: 'success' })
    setTimeout(() => {
      uni.redirectTo({ url: '/pages/pay-success/index' })
    }, 1000)
  } catch (error) {
    console.error('支付失败:', error)
    uni.showToast({ title: '支付失败', icon: 'none' })
  } finally {
    paying.value = false
  }
}

onMounted(() => {
  fetchOrder()
})
</script>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  background-color: #f7f8fa;
  padding-bottom: 20px;
}

.loading-wrapper {
  display: flex;
  justify-content: center;
  padding: 50px;
}

.order-info {
  background-color: #fff;
  padding: 30px;
  text-align: center;
  margin-bottom: 15px;
}

.order-amount {
  display: block;
  font-size: 32px;
  font-weight: bold;
  color: #ee0a24;
}

.order-no {
  display: block;
  font-size: 12px;
  color: #969799;
  margin-top: 10px;
}

.pay-icon {
  margin-right: 10px;
}

.submit-btn {
  margin: 20px 15px;
}
</style>

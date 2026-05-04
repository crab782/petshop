<template>
  <view class="page">
    <view class="success-content">
      <van-icon name="passed" color="#07c160" size="80" />
      <text class="success-title">支付成功</text>
      <text class="success-desc">您的订单已支付成功，请等待商家处理</text>
    </view>

    <view class="actions">
      <van-button type="primary" block @click="goToOrders">查看订单</van-button>
      <van-button block @click="goToHome">返回首页</van-button>
    </view>
  </view>
</template>

<script setup lang="ts">
const goToOrders = () => {
  uni.redirectTo({ url: '/pages/order/list' })
}

const goToHome = () => {
  uni.switchTab({ url: '/pages/index/index' })
}
</script>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  background-color: #f7f8fa;
  display: flex;
  flex-direction: column;
}

.success-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 50px;
}

.success-title {
  display: block;
  font-size: 24px;
  font-weight: bold;
  color: #333;
  margin-top: 20px;
}

.success-desc {
  display: block;
  font-size: 14px;
  color: #969799;
  margin-top: 10px;
  text-align: center;
}

.actions {
  padding: 20px 15px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
</style>

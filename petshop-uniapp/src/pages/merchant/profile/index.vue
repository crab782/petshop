<template>
  <view class="merchant-profile">
    <view class="profile-header">
      <view class="profile-info">
        <image class="avatar" :src="merchantInfo?.logo || '/static/default-avatar.png'" mode="aspectFill" />
        <view class="info">
          <text class="name">{{ merchantInfo?.name || '商家' }}</text>
          <text class="status">
            <van-tag :type="getStatusType(merchantInfo?.status || '')" size="medium">
              {{ getStatusText(merchantInfo?.status || '') }}
            </van-tag>
          </text>
        </view>
      </view>
    </view>

    <van-cell-group inset>
      <van-cell title="店铺信息" icon="shop-o" is-link @click="navigateTo('/pages/merchant/shop/info')" />
      <van-cell title="店铺设置" icon="setting-o" is-link @click="navigateTo('/pages/merchant/settings/index')" />
      <van-cell title="人员管理" icon="friends-o" is-link @click="navigateTo('/pages/merchant/staff/index')" />
    </van-cell-group>

    <van-cell-group inset>
      <van-cell title="商品管理" icon="goods-collect-o" is-link @click="navigateTo('/pages/merchant/product/index')" />
      <van-cell title="服务管理" icon="service-o" is-link @click="navigateTo('/pages/merchant/service/index')" />
      <van-cell title="预约管理" icon="calendar-o" is-link @click="navigateTo('/pages/merchant/appointment/index')" />
      <van-cell title="订单管理" icon="orders-o" is-link @click="navigateTo('/pages/merchant/order/index')" />
    </van-cell-group>

    <van-cell-group inset>
      <van-cell title="预约统计" icon="chart-trending-o" is-link @click="navigateTo('/pages/merchant/stats/appointment')" />
      <van-cell title="营收统计" icon="balance-list-o" is-link @click="navigateTo('/pages/merchant/stats/revenue')" />
      <van-cell title="评价管理" icon="star-o" is-link @click="navigateTo('/pages/merchant/review/index')" />
    </van-cell-group>

    <van-cell-group inset>
      <van-cell title="贷款服务" icon="balance-pay" is-link @click="navigateTo('/pages/merchant/loan/products')" />
      <van-cell title="帮助中心" icon="question-o" is-link @click="showHelp" />
      <van-cell title="关于我们" icon="info-o" is-link @click="showAbout" />
    </van-cell-group>

    <view class="logout-btn">
      <van-button type="danger" block round @click="handleLogout">退出登录</van-button>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'

interface MerchantInfo {
  id: number
  name: string
  logo?: string
  status?: string
}

const merchantInfo = ref<MerchantInfo | null>(null)

const getStatusType = (status: string) => {
  const map: Record<string, string> = {
    pending: 'warning',
    approved: 'success',
    rejected: 'danger'
  }
  return map[status] || 'default'
}

const getStatusText = (status: string) => {
  const map: Record<string, string> = {
    pending: '待审核',
    approved: '已通过',
    rejected: '已拒绝'
  }
  return map[status] || '未知'
}

const navigateTo = (url: string) => {
  uni.navigateTo({ url })
}

const showHelp = () => {
  uni.showToast({ title: '帮助中心开发中', icon: 'none' })
}

const showAbout = () => {
  uni.showModal({
    title: '关于我们',
    content: '宠物服务平台商家端 v1.0.0\n为商家提供全方位的店铺管理服务',
    showCancel: false
  })
}

const handleLogout = () => {
  uni.showModal({
    title: '提示',
    content: '确定要退出登录吗？',
    success: (res) => {
      if (res.confirm) {
        uni.removeStorageSync('merchant_token')
        uni.removeStorageSync('merchantInfo')
        uni.showToast({ title: '已退出登录', icon: 'success' })
        setTimeout(() => {
          uni.redirectTo({ url: '/pages/merchant/auth/login' })
        }, 1500)
      }
    }
  })
}

const loadMerchantInfo = () => {
  try {
    const info = uni.getStorageSync('merchantInfo')
    if (info) {
      merchantInfo.value = JSON.parse(info)
    }
  } catch (error) {
    console.error('获取商家信息失败:', error)
  }
}

onMounted(() => {
  loadMerchantInfo()
})
</script>

<style scoped lang="scss">
.merchant-profile {
  min-height: 100vh;
  background: #f7f8fa;
  padding-bottom: 120rpx;
}

.profile-header {
  background: linear-gradient(135deg, #4CAF50, #45a049);
  padding: 60rpx 30rpx 40rpx;
}

.profile-info {
  display: flex;
  align-items: center;
  gap: 24rpx;
}

.avatar {
  width: 120rpx;
  height: 120rpx;
  border-radius: 50%;
  border: 4rpx solid rgba(255, 255, 255, 0.3);
}

.info {
  flex: 1;
}

.name {
  display: block;
  font-size: 36rpx;
  font-weight: 600;
  color: #fff;
}

.status {
  display: block;
  margin-top: 8rpx;
}

:deep(.van-cell-group) {
  margin: 20rpx 0;
}

.logout-btn {
  padding: 40rpx 30rpx;
}
</style>

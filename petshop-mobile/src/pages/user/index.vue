<template>
  <view class="user-container">
    <view class="user-header">
      <image class="user-avatar" :src="userInfo?.avatar || '/static/default-avatar.png'" mode="aspectFill" />
      <view class="user-info">
        <text class="user-name">{{ userInfo?.nickname || '未登录' }}</text>
        <text class="user-phone">{{ userInfo?.phone || '点击登录' }}</text>
      </view>
      <u-icon name="arrow-right" color="#fff" @click="handleUserClick" />
    </view>

    <view class="stats-card">
      <view class="stat-item" @click="navigateTo('/pages/order/list?status=1')">
        <text class="stat-value">{{ stats.waitingPay }}</text>
        <text class="stat-label">待支付</text>
      </view>
      <view class="stat-item" @click="navigateTo('/pages/order/list?status=2')">
        <text class="stat-value">{{ stats.waitingUse }}</text>
        <text class="stat-label">待使用</text>
      </view>
      <view class="stat-item" @click="navigateTo('/pages/order/list?status=3')">
        <text class="stat-value">{{ stats.completed }}</text>
        <text class="stat-label">已完成</text>
      </view>
      <view class="stat-item" @click="navigateTo('/pages/user/favorites')">
        <text class="stat-value">{{ stats.favorites }}</text>
        <text class="stat-label">收藏</text>
      </view>
    </view>

    <view class="menu-section">
      <view class="menu-item" @click="navigateTo('/pages/user/pets')">
        <u-icon name=" paw" size="40" color="#667eea" />
        <text class="menu-label">我的宠物</text>
        <u-icon name="arrow-right" color="#999" />
      </view>
      <view class="menu-item" @click="navigateTo('/pages/user/address')">
        <u-icon name="map" size="40" color="#667eea" />
        <text class="menu-label">地址管理</text>
        <u-icon name="arrow-right" color="#999" />
      </view>
      <view class="menu-item" @click="navigateTo('/pages/appointment/list')">
        <u-icon name="calendar" size="40" color="#667eea" />
        <text class="menu-label">预约记录</text>
        <u-icon name="arrow-right" color="#999" />
      </view>
      <view class="menu-item" @click="navigateTo('/pages/user/favorites')">
        <u-icon name="heart" size="40" color="#667eea" />
        <text class="menu-label">我的收藏</text>
        <u-icon name="arrow-right" color="#999" />
      </view>
    </view>

    <view class="menu-section">
      <view class="menu-item" @click="navigateTo('/pages/user/settings')">
        <u-icon name="setting" size="40" color="#667eea" />
        <text class="menu-label">设置</text>
        <u-icon name="arrow-right" color="#999" />
      </view>
      <view class="menu-item" @click="handleLogout">
        <u-icon name="logout" size="40" color="#ff4d4f" />
        <text class="menu-label" style="color: #ff4d4f">退出登录</text>
        <u-icon name="arrow-right" color="#999" />
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useUserStore } from '@/stores/user'
import { navigateTo, showConfirm, switchTab } from '@/utils/index'

const userStore = useUserStore()

const userInfo = computed(() => userStore.userInfo)

const stats = ref({
  waitingPay: 0,
  waitingUse: 0,
  completed: 0,
  favorites: 0,
})

onMounted(async () => {
  if (userStore.isLoggedIn) {
    await fetchStats()
  }
})

async function fetchStats() {
  // TODO: 获取统计数据
}

function handleUserClick() {
  if (userStore.isLoggedIn) {
    navigateTo('/pages/user/profile')
  } else {
    navigateTo('/pages/login/index')
  }
}

async function handleLogout() {
  const confirmed = await showConfirm('确定要退出登录吗？')
  if (!confirmed) return

  await userStore.logout()
  switchTab('/pages/index/index')
}
</script>

<style lang="scss" scoped>
.user-container {
  min-height: 100vh;
  background: #f8f8f8;
}

.user-header {
  display: flex;
  align-items: center;
  gap: 30rpx;
  padding: 60rpx 30rpx;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);

  .user-avatar {
    width: 120rpx;
    height: 120rpx;
    border-radius: 50%;
    border: 4rpx solid rgba(255, 255, 255, 0.3);
  }

  .user-info {
    flex: 1;

    .user-name {
      display: block;
      font-size: 36rpx;
      font-weight: bold;
      color: #fff;
      margin-bottom: 8rpx;
    }

    .user-phone {
      display: block;
      font-size: 26rpx;
      color: rgba(255, 255, 255, 0.8);
    }
  }
}

.stats-card {
  display: flex;
  background: #fff;
  margin: -40rpx 30rpx 30rpx;
  border-radius: 16rpx;
  padding: 30rpx;
  box-shadow: 0 4rpx 20rpx rgba(0, 0, 0, 0.08);

  .stat-item {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 12rpx;

    .stat-value {
      font-size: 36rpx;
      font-weight: bold;
      color: #333;
    }

    .stat-label {
      font-size: 24rpx;
      color: #999;
    }
  }
}

.menu-section {
  background: #fff;
  margin: 0 30rpx 30rpx;
  border-radius: 16rpx;
  overflow: hidden;

  .menu-item {
    display: flex;
    align-items: center;
    gap: 20rpx;
    padding: 30rpx;

    &:not(:last-child) {
      border-bottom: 1rpx solid #f0f0f0;
    }

    .menu-label {
      flex: 1;
      font-size: 30rpx;
      color: #333;
    }
  }
}
</style>

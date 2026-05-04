<template>
  <view class="page">
    <view class="user-header">
      <view class="user-info" v-if="userStore.isLoggedIn">
        <image class="avatar" :src="userStore.userInfo?.avatar || defaultAvatar" mode="aspectFill" />
        <view class="info">
          <text class="nickname">{{ userStore.userInfo?.nickname || userStore.userInfo?.username }}</text>
          <text class="phone">{{ userStore.userInfo?.phone || '未绑定手机' }}</text>
        </view>
      </view>
      <view class="login-btn" v-else @click="handleLogin">
        <text>登录/注册</text>
      </view>
    </view>
    
    <view class="order-nav">
      <view class="nav-item" @click="handleOrderClick('all')">
        <van-icon name="orders-o" size="24" />
        <text>全部订单</text>
      </view>
      <view class="nav-item" @click="handleOrderClick('pending')">
        <van-icon name="balance-pay" size="24" />
        <text>待付款</text>
      </view>
      <view class="nav-item" @click="handleOrderClick('shipped')">
        <van-icon name="logistics" size="24" />
        <text>待收货</text>
      </view>
      <view class="nav-item" @click="handleOrderClick('reviewed')">
        <van-icon name="comment-o" size="24" />
        <text>待评价</text>
      </view>
    </view>
    
    <view class="menu-list">
      <van-cell-group inset>
        <van-cell title="我的宠物" icon="friends-o" is-link @click="handleMenuClick('pets')" />
        <van-cell title="我的预约" icon="clock-o" is-link @click="handleMenuClick('appointments')" />
        <van-cell title="收货地址" icon="location-o" is-link @click="handleMenuClick('address')" />
        <van-cell title="我的收藏" icon="star-o" is-link @click="handleMenuClick('favorites')" />
        <van-cell title="优惠券" icon="coupon-o" is-link @click="handleMenuClick('coupons')" />
      </van-cell-group>
      
      <van-cell-group inset>
        <van-cell title="帮助中心" icon="question-o" is-link @click="handleMenuClick('help')" />
        <van-cell title="设置" icon="setting-o" is-link @click="handleMenuClick('settings')" />
      </van-cell-group>
    </view>
    
    <view class="logout-btn" v-if="userStore.isLoggedIn">
      <van-button block @click="handleLogout">退出登录</van-button>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useUserStore } from '@/stores/user'

const userStore = useUserStore()
const defaultAvatar = 'https://fastly.jsdelivr.net/npm/@vant/assets/cat.jpeg'

function handleLogin() {
  uni.navigateTo({
    url: '/pages/auth/login'
  })
}

function handleLogout() {
  uni.showModal({
    title: '提示',
    content: '确定要退出登录吗？',
    success: (res) => {
      if (res.confirm) {
        userStore.logout()
        uni.showToast({
          title: '已退出登录',
          icon: 'success'
        })
      }
    }
  })
}

function handleOrderClick(status: string) {
  if (!userStore.isLoggedIn) {
    handleLogin()
    return
  }
  
  uni.navigateTo({
    url: `/pages/order/list?status=${status}`
  })
}

function handleMenuClick(menu: string) {
  if (!userStore.isLoggedIn) {
    handleLogin()
    return
  }
  
  const menuMap: Record<string, string> = {
    pets: '/pages/pet/list',
    appointments: '/pages/appointment/list',
    address: '/pages/address/list',
    favorites: '/pages/favorite/list',
    coupons: '/pages/coupon/list',
    help: '/pages/help/index',
    settings: '/pages/settings/index'
  }
  
  const url = menuMap[menu]
  if (url) {
    uni.navigateTo({ url })
  }
}
</script>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  background-color: #f7f8fa;
  padding-bottom: 50px;
}

.user-header {
  background: linear-gradient(135deg, #1989fa 0%, #07c160 100%);
  padding: 40px 20px 30px;
}

.user-info {
  display: flex;
  align-items: center;
}

.avatar {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  border: 2px solid #fff;
}

.info {
  margin-left: 15px;
}

.nickname {
  font-size: 18px;
  color: #fff;
  font-weight: 500;
  display: block;
}

.phone {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.8);
  margin-top: 5px;
  display: block;
}

.login-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 15px 30px;
  background-color: rgba(255, 255, 255, 0.2);
  border-radius: 30px;
  
  text {
    color: #fff;
    font-size: 16px;
  }
}

.order-nav {
  display: flex;
  background-color: #fff;
  margin: -15px 10px 10px;
  border-radius: 8px;
  padding: 15px 0;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.nav-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  
  text {
    font-size: 12px;
    color: #333;
    margin-top: 5px;
  }
}

.menu-list {
  margin-top: 10px;
}

.logout-btn {
  margin: 20px 15px;
}
</style>

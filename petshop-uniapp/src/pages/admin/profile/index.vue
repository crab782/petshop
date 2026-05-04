<template>
  <view class="profile-page">
    <view class="profile-header">
      <image class="avatar" src="/static/images/admin-avatar.png" mode="aspectFill" />
      <text class="username">管理员</text>
      <text class="role">平台管理员</text>
    </view>

    <van-cell-group inset class="profile-menu">
      <van-cell title="个人信息" is-link @click="goToProfile" />
      <van-cell title="修改密码" is-link @click="goToPassword" />
      <van-cell title="消息通知" is-link :badge="unreadCount > 0 ? unreadCount : ''" @click="goToNotifications" />
      <van-cell title="系统设置" is-link @click="goToSettings" />
    </van-cell-group>

    <van-cell-group inset class="profile-menu">
      <van-cell title="帮助中心" is-link @click="goToHelp" />
      <van-cell title="关于我们" is-link @click="goToAbout" />
    </van-cell-group>

    <view class="logout-container">
      <van-button type="danger" block round @click="handleLogout">退出登录</van-button>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const unreadCount = ref(8)

const goToProfile = () => {
  uni.navigateTo({ url: '/pages/admin/profile/edit' })
}

const goToPassword = () => {
  uni.navigateTo({ url: '/pages/admin/profile/password' })
}

const goToNotifications = () => {
  uni.navigateTo({ url: '/pages/admin/profile/notifications' })
}

const goToSettings = () => {
  uni.navigateTo({ url: '/pages/admin/settings/index' })
}

const goToHelp = () => {
  uni.navigateTo({ url: '/pages/admin/profile/help' })
}

const goToAbout = () => {
  uni.navigateTo({ url: '/pages/admin/profile/about' })
}

const handleLogout = () => {
  uni.showModal({
    title: '提示',
    content: '确定要退出登录吗？',
    success: (res) => {
      if (res.confirm) {
        uni.removeStorageSync('admin_token')
        uni.removeStorageSync('adminInfo')
        uni.redirectTo({ url: '/pages/admin/login/index' })
      }
    }
  })
}
</script>

<style lang="scss" scoped>
.profile-page {
  min-height: 100vh;
  background: #f7f8fa;
  padding-bottom: 120rpx;
}

.profile-header {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 60rpx 0;
  background: linear-gradient(135deg, #1989fa 0%, #47a3ff 100%);

  .avatar {
    width: 160rpx;
    height: 160rpx;
    border-radius: 50%;
    border: 4rpx solid #fff;
    margin-bottom: 20rpx;
  }

  .username {
    font-size: 36rpx;
    font-weight: bold;
    color: #fff;
    margin-bottom: 8rpx;
  }

  .role {
    font-size: 26rpx;
    color: rgba(255, 255, 255, 0.8);
  }
}

.profile-menu {
  margin: 20rpx;
}

.logout-container {
  padding: 40rpx 30rpx;
}
</style>

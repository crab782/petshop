<template>
  <view class="page">
    <view class="user-header">
      <view class="user-info" @click="goToProfile">
        <view class="avatar">
          <text class="avatar-text">{{ userInfo?.username?.charAt(0) || 'U' }}</text>
        </view>
        <view class="info">
          <text class="username">{{ userInfo?.username || '未登录' }}</text>
          <text class="phone">{{ userInfo?.phone || '点击登录' }}</text>
        </view>
        <van-icon name="arrow" color="#fff" />
      </view>
    </view>

    <van-cell-group inset>
      <van-cell title="我的订单" is-link @click="goToOrders">
        <template #icon>
          <van-icon name="orders-o" color="#1989fa" class="cell-icon" />
        </template>
      </van-cell>
      <van-cell title="我的预约" is-link @click="goToAppointments">
        <template #icon>
          <van-icon name="clock-o" color="#07c160" class="cell-icon" />
        </template>
      </van-cell>
      <van-cell title="我的宠物" is-link @click="goToPets">
        <template #icon>
          <van-icon name="like-o" color="#ff976a" class="cell-icon" />
        </template>
      </van-cell>
      <van-cell title="我的收藏" is-link @click="goToFavorites">
        <template #icon>
          <van-icon name="star-o" color="#ffd21e" class="cell-icon" />
        </template>
      </van-cell>
    </van-cell-group>

    <van-cell-group inset>
      <van-cell title="收货地址" is-link @click="goToAddress">
        <template #icon>
          <van-icon name="location-o" color="#1989fa" class="cell-icon" />
        </template>
      </van-cell>
      <van-cell title="消息通知" is-link @click="goToMessages">
        <template #icon>
          <van-icon name="bell" color="#ff976a" class="cell-icon" />
        </template>
      </van-cell>
      <van-cell title="我的评价" is-link @click="goToReviews">
        <template #icon>
          <van-icon name="comment-o" color="#07c160" class="cell-icon" />
        </template>
      </van-cell>
    </van-cell-group>

    <van-cell-group inset>
      <van-cell title="帮助中心" is-link>
        <template #icon>
          <van-icon name="question-o" color="#969799" class="cell-icon" />
        </template>
      </van-cell>
      <van-cell title="设置" is-link @click="goToProfile">
        <template #icon>
          <van-icon name="setting-o" color="#969799" class="cell-icon" />
        </template>
      </van-cell>
    </van-cell-group>

    <view class="logout-btn">
      <van-button type="danger" block @click="handleLogout">退出登录</van-button>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useUserStore } from '@/stores/user'
import { getUserInfo } from '@/api/auth'

const userStore = useUserStore()
const userInfo = computed(() => userStore.userInfo)

const fetchUserInfo = async () => {
  if (!userStore.isLoggedIn) return
  try {
    const res = await getUserInfo()
    if (res) {
      userStore.setUserInfo(res)
    }
  } catch (error) {
    console.error('获取用户信息失败:', error)
  }
}

const goToProfile = () => {
  if (!userStore.isLoggedIn) {
    uni.navigateTo({ url: '/pages/login/index' })
    return
  }
  uni.navigateTo({ url: '/pages/user/profile' })
}

const goToOrders = () => {
  uni.navigateTo({ url: '/pages/order/list' })
}

const goToAppointments = () => {
  uni.navigateTo({ url: '/pages/appointment/list' })
}

const goToPets = () => {
  uni.navigateTo({ url: '/pages/pet/list' })
}

const goToFavorites = () => {
  uni.navigateTo({ url: '/pages/favorites/index' })
}

const goToAddress = () => {
  uni.navigateTo({ url: '/pages/address/list' })
}

const goToMessages = () => {
  uni.navigateTo({ url: '/pages/message/list' })
}

const goToReviews = () => {
  uni.navigateTo({ url: '/pages/reviews/list' })
}

const handleLogout = () => {
  uni.showModal({
    title: '提示',
    content: '确定要退出登录吗？',
    success: (res) => {
      if (res.confirm) {
        userStore.logout()
        uni.showToast({ title: '已退出登录', icon: 'success' })
        setTimeout(() => {
          uni.navigateTo({ url: '/pages/login/index' })
        }, 1000)
      }
    }
  })
}

onMounted(() => {
  fetchUserInfo()
})
</script>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  background-color: #f7f8fa;
  padding-bottom: 20px;
}

.user-header {
  background: linear-gradient(135deg, #1989fa 0%, #07c160 100%);
  padding: 30px 20px;
  margin-bottom: 15px;
}

.user-info {
  display: flex;
  align-items: center;
}

.avatar {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  background-color: rgba(255, 255, 255, 0.3);
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 15px;
}

.avatar-text {
  color: #fff;
  font-size: 24px;
  font-weight: bold;
}

.info {
  flex: 1;
}

.username {
  display: block;
  color: #fff;
  font-size: 18px;
  font-weight: 500;
}

.phone {
  display: block;
  color: rgba(255, 255, 255, 0.8);
  font-size: 14px;
  margin-top: 4px;
}

.cell-icon {
  margin-right: 10px;
  font-size: 18px;
}

.logout-btn {
  margin: 20px 15px;
}
</style>

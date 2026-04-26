<template>
  <div class="profile-container">
    <van-nav-bar title="个人中心" />

    <div class="user-header" @click="goToEdit">
      <van-image
        v-if="userInfo.avatar"
        :src="userInfo.avatar"
        round
        width="64"
        height="64"
        fit="cover"
      />
      <van-avatar v-else size="64" icon="user-o" />
      <div class="user-info">
        <div class="username">{{ userInfo.username || '未登录' }}</div>
        <div class="phone">{{ userInfo.phone || '暂无手机号' }}</div>
      </div>
      <van-icon name="arrow" class="arrow-icon" />
    </div>

    <div class="stats-row">
      <div class="stat-item" @click="goToPets">
        <div class="stat-value">{{ stats.petCount }}</div>
        <div class="stat-label">宠物数量</div>
      </div>
      <div class="stat-divider"></div>
      <div class="stat-item" @click="goToAppointments">
        <div class="stat-value">{{ stats.pendingAppointments }}</div>
        <div class="stat-label">预约数量</div>
      </div>
      <div class="stat-divider"></div>
      <div class="stat-item" @click="goToOrders">
        <div class="stat-value">{{ stats.reviewCount }}</div>
        <div class="stat-label">订单数量</div>
      </div>
    </div>

    <van-cell-group class="menu-group" :border="false">
      <van-cell
        title="我的宠物"
        icon="friends-o"
        is-link
        @click="goToPets"
      />
      <van-cell
        title="我的预约"
        icon="calendar-o"
        is-link
        @click="goToAppointments"
      />
      <van-cell
        title="我的订单"
        icon="orders-o"
        is-link
        @click="goToOrders"
      />
      <van-cell
        title="收货地址"
        icon="location-o"
        is-link
        @click="goToAddresses"
      />
      <van-cell
        title="我的收藏"
        icon="star-o"
        is-link
        @click="goToFavorites"
      />
      <van-cell
        title="服务评价"
        icon="comment-o"
        is-link
        @click="goToReviews"
      />
      <van-cell
        title="消息通知"
        icon="bell-o"
        is-link
        @click="goToNotifications"
      />
      <van-cell
        title="个人信息"
        icon="user-o"
        is-link
        @click="goToEdit"
      />
    </van-cell-group>

    <div class="logout-section">
      <van-button
        type="danger"
        block
        round
        @click="handleLogout"
      >
        退出登录
      </van-button>
    </div>

    <van-tabbar v-model="activeTab" @change="onTabChange">
      <van-tabbar-item icon="home-o">首页</van-tabbar-item>
      <van-tabbar-item icon="search">搜索</van-tabbar-item>
      <van-tabbar-item icon="shopping-cart-o">购物车</van-tabbar-item>
      <van-tabbar-item icon="user-o">我的</van-tabbar-item>
    </van-tabbar>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { showToast, showConfirmDialog } from 'vant'
import { getUserInfo } from '@/api/auth'
import { getHomeStats } from '@/api/user'
import { useUserStore } from '@/stores/user'
import type { UserInfo } from '@/api/auth'
import type { HomeStats } from '@/types'

const router = useRouter()
const userStore = useUserStore()
const activeTab = ref(3)

const userInfo = ref<UserInfo>({
  id: 0,
  username: '',
  email: '',
  phone: '',
  avatar: '',
  role: ''
})

const stats = ref<HomeStats>({
  petCount: 0,
  pendingAppointments: 0,
  reviewCount: 0
})

const fetchData = async () => {
  try {
    const [userData, statsData] = await Promise.all([
      getUserInfo(),
      getHomeStats()
    ])
    userInfo.value = userData
    stats.value = statsData
  } catch (error: any) {
    showToast(error.message || '获取数据失败')
  }
}

const goToPets = () => {
  router.push('/pet/list')
}

const goToAppointments = () => {
  router.push('/appointment/list')
}

const goToOrders = () => {
  router.push('/order/list')
}

const goToAddresses = () => {
  router.push('/profile/addresses')
}

const goToFavorites = () => {
  router.push('/profile/favorites')
}

const goToReviews = () => {
  router.push('/profile/reviews')
}

const goToNotifications = () => {
  showToast('功能开发中')
}

const goToEdit = () => {
  router.push('/profile/edit')
}

const handleLogout = () => {
  showConfirmDialog({
    title: '确认退出',
    message: '确定要退出登录吗？',
    confirmButtonColor: '#ee0a24'
  }).then(() => {
    localStorage.removeItem('user_token')
    userStore.clearUser()
    showToast('已退出登录')
    router.replace('/login')
  }).catch(() => {})
}

const onTabChange = (index: number) => {
  switch (index) {
    case 0:
      router.push('/home')
      break
    case 1:
      router.push('/search')
      break
    case 2:
      router.push('/cart')
      break
  }
}

onMounted(() => {
  fetchData()
})
</script>

<style scoped>
.profile-container {
  min-height: 100vh;
  background-color: #f5f5f5;
  padding-bottom: 60px;
}

.user-header {
  display: flex;
  align-items: center;
  padding: 24px 16px;
  background: linear-gradient(135deg, #4CAF50 0%, #8BC34A 100%);
  color: white;
}

.user-info {
  flex: 1;
  margin-left: 16px;
}

.username {
  font-size: 20px;
  font-weight: bold;
  margin-bottom: 4px;
}

.phone {
  font-size: 14px;
  opacity: 0.9;
}

.arrow-icon {
  font-size: 16px;
  opacity: 0.7;
}

.stats-row {
  display: flex;
  align-items: center;
  justify-content: space-around;
  padding: 16px 0;
  background: white;
  margin-bottom: 12px;
}

.stat-item {
  flex: 1;
  text-align: center;
}

.stat-value {
  font-size: 20px;
  font-weight: bold;
  color: #333;
  margin-bottom: 4px;
}

.stat-label {
  font-size: 12px;
  color: #999;
}

.stat-divider {
  width: 1px;
  height: 30px;
  background: #ebedf0;
}

.menu-group {
  margin-bottom: 12px;
}

.logout-section {
  padding: 16px;
}

.logout-section :deep(.van-button) {
  background: #ee0a24;
  border: none;
}
</style>

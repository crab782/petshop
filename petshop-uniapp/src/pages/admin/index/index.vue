<template>
  <view class="admin-dashboard">
    <view class="welcome-card">
      <text class="welcome-title">欢迎回来，管理员！</text>
      <text class="welcome-date">今天是 {{ currentDate }}，祝您工作顺利！</text>
    </view>

    <van-grid :column-num="2" :gutter="10" class="stats-grid">
      <van-grid-item
        v-for="(stat, index) in stats"
        :key="index"
        :icon="stat.icon"
        :text="stat.title"
        :badge="stat.value"
        @click="handleStatClick(stat)"
      >
        <template #icon>
          <view :class="['stat-icon', stat.bg]">
            <text class="icon-text">{{ stat.iconText }}</text>
          </view>
        </template>
        <template #text>
          <view class="stat-content">
            <text class="stat-value">{{ stat.value }}</text>
            <text class="stat-title">{{ stat.title }}</text>
            <text class="stat-subtitle">{{ stat.subtitle }}</text>
          </view>
        </template>
      </van-grid-item>
    </van-grid>

    <view class="section">
      <view class="section-header">
        <text class="section-title">快捷操作</text>
      </view>
      <van-grid :column-num="4" :gutter="10">
        <van-grid-item
          v-for="(action, index) in quickActions"
          :key="index"
          @click="handleQuickAction(action)"
        >
          <template #icon>
            <view :class="['action-icon', action.bg]">
              <text class="icon-text">{{ action.iconText }}</text>
            </view>
          </template>
          <template #text>
            <text class="action-text">{{ action.title }}</text>
          </template>
        </van-grid-item>
      </van-grid>
    </view>

    <view class="section">
      <view class="section-header">
        <text class="section-title">最近注册用户</text>
        <text class="section-more" @click="goToUserList">查看全部</text>
      </view>
      <view v-if="loading" class="loading-container">
        <van-loading size="24px">加载中...</van-loading>
      </view>
      <view v-else class="user-list">
        <view
          v-for="user in recentUsers"
          :key="user.id"
          class="user-item"
          @click="goToUserDetail(user.id)"
        >
          <view class="user-info">
            <text class="user-name">{{ user.username }}</text>
            <text class="user-phone">{{ user.phone }}</text>
          </view>
          <text class="user-time">{{ user.registerTime }}</text>
        </view>
        <van-empty v-if="recentUsers.length === 0" description="暂无最近注册用户" />
      </view>
    </view>

    <view class="section">
      <view class="section-header">
        <text class="section-title">待审核商家</text>
        <text class="section-more" @click="goToMerchantAudit">查看全部</text>
      </view>
      <view v-if="loading" class="loading-container">
        <van-loading size="24px">加载中...</van-loading>
      </view>
      <view v-else class="merchant-list">
        <view
          v-for="merchant in pendingMerchants"
          :key="merchant.id"
          class="merchant-item"
          @click="goToMerchantDetail(merchant.id)"
        >
          <view class="merchant-info">
            <text class="merchant-name">{{ merchant.name }}</text>
            <text class="merchant-contact">{{ merchant.contact }} · {{ merchant.phone }}</text>
          </view>
          <view class="merchant-actions">
            <van-button size="small" type="primary" @click.stop="handleApprove(merchant)">通过</van-button>
            <van-button size="small" type="danger" @click.stop="handleReject(merchant)">拒绝</van-button>
          </view>
        </view>
        <van-empty v-if="pendingMerchants.length === 0" description="暂无待审核商家" />
      </view>
    </view>

    <view class="section">
      <view class="section-header">
        <text class="section-title">系统公告</text>
        <text class="section-more" @click="goToAnnouncements">查看全部</text>
      </view>
      <view v-if="loading" class="loading-container">
        <van-loading size="24px">加载中...</van-loading>
      </view>
      <view v-else class="announcement-list">
        <view
          v-for="announcement in announcements"
          :key="announcement.id"
          class="announcement-item"
        >
          <text class="announcement-title">{{ announcement.title }}</text>
          <text class="announcement-content">{{ announcement.content }}</text>
          <text class="announcement-time">{{ announcement.publishTime }}</text>
        </view>
        <van-empty v-if="announcements.length === 0" description="暂无系统公告" />
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'

const currentDate = ref('')
const loading = ref(false)

const stats = ref([
  { title: '总用户数', value: '0', subtitle: '位注册用户', iconText: '👥', bg: 'bg-blue', path: '/pages/admin/users/index' },
  { title: '总商家数', value: '0', subtitle: '家合作商家', iconText: '🏪', bg: 'bg-purple', path: '/pages/admin/merchants/index' },
  { title: '本月营收', value: '¥0', subtitle: '本月收入', iconText: '💰', bg: 'bg-green', path: '/pages/admin/finance/index' },
  { title: '今日订单', value: '0', subtitle: '笔订单', iconText: '📦', bg: 'bg-orange', path: '/pages/admin/orders/index' }
])

const recentUsers = ref<any[]>([])
const pendingMerchants = ref<any[]>([])
const announcements = ref<any[]>([])

const quickActions = [
  { title: '用户管理', iconText: '👥', bg: 'bg-blue', path: '/pages/admin/users/index' },
  { title: '商家审核', iconText: '✅', bg: 'bg-purple', path: '/pages/admin/audit/index' },
  { title: '发布公告', iconText: '📢', bg: 'bg-orange', path: '/pages/admin/announcements/index' },
  { title: '系统设置', iconText: '⚙️', bg: 'bg-gray', path: '/pages/admin/settings/index' }
]

const fetchDashboardStats = async () => {
  try {
    const res = await uni.request({
      url: '/api/admin/dashboard',
      method: 'GET'
    })
    const data = res.data as any
    if (data.code === 200 && data.data) {
      stats.value[0].value = data.data.userCount.toString()
      stats.value[1].value = data.data.merchantCount.toString()
      stats.value[3].value = data.data.orderCount.toString()
    }
  } catch (error) {
    console.error('Error fetching dashboard stats:', error)
  }
}

const fetchRecentUsers = async () => {
  try {
    const res = await uni.request({
      url: '/api/admin/dashboard/recent-users?page=0&pageSize=5',
      method: 'GET'
    })
    const data = res.data as any
    if (data.code === 200 && data.data && data.data.data) {
      recentUsers.value = data.data.data.map((user: any) => ({
        id: user.id,
        username: user.username,
        phone: user.phone ? user.phone.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2') : '-',
        registerTime: user.createdAt ? new Date(user.createdAt).toLocaleDateString('zh-CN') : ''
      }))
    }
  } catch (error) {
    console.error('Error fetching recent users:', error)
  }
}

const fetchPendingMerchants = async () => {
  try {
    const res = await uni.request({
      url: '/api/admin/dashboard/pending-merchants?page=0&pageSize=3',
      method: 'GET'
    })
    const data = res.data as any
    if (data.code === 200 && data.data && data.data.data) {
      pendingMerchants.value = data.data.data.map((merchant: any) => ({
        id: merchant.id,
        name: merchant.name,
        contact: merchant.contactPerson || '-',
        phone: merchant.phone ? merchant.phone.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2') : '-',
        registerTime: merchant.createdAt ? new Date(merchant.createdAt).toLocaleDateString('zh-CN') : ''
      }))
    }
  } catch (error) {
    console.error('Error fetching pending merchants:', error)
  }
}

const fetchAnnouncements = async () => {
  try {
    const res = await uni.request({
      url: '/api/admin/dashboard/announcements?page=0&pageSize=3',
      method: 'GET'
    })
    const data = res.data as any
    if (data.code === 200 && data.data && data.data.data) {
      announcements.value = data.data.data.map((announcement: any) => ({
        id: announcement.id,
        title: announcement.title,
        content: announcement.content || '',
        publishTime: announcement.createdAt ? new Date(announcement.createdAt).toLocaleDateString('zh-CN') : ''
      }))
    }
  } catch (error) {
    console.error('Error fetching announcements:', error)
  }
}

const handleStatClick = (stat: any) => {
  uni.navigateTo({ url: stat.path })
}

const handleQuickAction = (action: any) => {
  uni.navigateTo({ url: action.path })
}

const goToUserList = () => {
  uni.navigateTo({ url: '/pages/admin/users/index' })
}

const goToUserDetail = (id: number) => {
  uni.navigateTo({ url: `/pages/admin/users/detail?id=${id}` })
}

const goToMerchantAudit = () => {
  uni.switchTab({ url: '/pages/admin/audit/index' })
}

const goToMerchantDetail = (id: number) => {
  uni.navigateTo({ url: `/pages/admin/merchants/detail?id=${id}` })
}

const goToAnnouncements = () => {
  uni.navigateTo({ url: '/pages/admin/announcements/index' })
}

const handleApprove = async (merchant: any) => {
  try {
    await uni.request({
      url: `/api/admin/merchants/${merchant.id}/audit`,
      method: 'PUT',
      data: { status: 'approved' }
    })
    uni.showToast({ title: '审核通过', icon: 'success' })
    fetchPendingMerchants()
  } catch (error) {
    uni.showToast({ title: '操作失败', icon: 'none' })
  }
}

const handleReject = async (merchant: any) => {
  uni.showModal({
    title: '拒绝原因',
    editable: true,
    placeholderText: '请输入拒绝原因',
    success: async (res) => {
      if (res.confirm && res.content) {
        try {
          await uni.request({
            url: `/api/admin/merchants/${merchant.id}/audit`,
            method: 'PUT',
            data: { status: 'rejected', reason: res.content }
          })
          uni.showToast({ title: '已拒绝', icon: 'success' })
          fetchPendingMerchants()
        } catch (error) {
          uni.showToast({ title: '操作失败', icon: 'none' })
        }
      }
    }
  })
}

const fetchAllData = async () => {
  loading.value = true
  try {
    await Promise.all([
      fetchDashboardStats(),
      fetchRecentUsers(),
      fetchPendingMerchants(),
      fetchAnnouncements()
    ])
  } catch (error) {
    console.error('Error fetching data:', error)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  currentDate.value = new Date().toLocaleDateString('zh-CN')
  fetchAllData()
})
</script>

<style lang="scss" scoped>
.admin-dashboard {
  min-height: 100vh;
  background: #f7f8fa;
  padding-bottom: 120rpx;
}

.welcome-card {
  background: linear-gradient(135deg, #1989fa 0%, #47a3ff 100%);
  padding: 40rpx 30rpx;
  margin-bottom: 20rpx;

  .welcome-title {
    display: block;
    font-size: 36rpx;
    font-weight: bold;
    color: #fff;
    margin-bottom: 12rpx;
  }

  .welcome-date {
    display: block;
    font-size: 26rpx;
    color: rgba(255, 255, 255, 0.8);
  }
}

.stats-grid {
  margin: 0 20rpx 20rpx;

  .stat-icon {
    width: 80rpx;
    height: 80rpx;
    border-radius: 16rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    margin-bottom: 12rpx;

    .icon-text {
      font-size: 36rpx;
    }
  }

  .stat-content {
    display: flex;
    flex-direction: column;
    align-items: center;

    .stat-value {
      font-size: 32rpx;
      font-weight: bold;
      color: #333;
    }

    .stat-title {
      font-size: 24rpx;
      color: #666;
      margin-top: 4rpx;
    }

    .stat-subtitle {
      font-size: 20rpx;
      color: #999;
      margin-top: 2rpx;
    }
  }
}

.section {
  background: #fff;
  margin: 0 20rpx 20rpx;
  border-radius: 16rpx;
  overflow: hidden;

  .section-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 24rpx 30rpx;
    border-bottom: 1rpx solid #f0f0f0;

    .section-title {
      font-size: 28rpx;
      font-weight: bold;
      color: #333;
    }

    .section-more {
      font-size: 24rpx;
      color: #1989fa;
    }
  }
}

.action-icon {
  width: 60rpx;
  height: 60rpx;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 8rpx;

  .icon-text {
    font-size: 28rpx;
  }
}

.action-text {
  font-size: 22rpx;
  color: #666;
}

.loading-container {
  padding: 40rpx;
  display: flex;
  justify-content: center;
}

.user-list {
  .user-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 24rpx 30rpx;
    border-bottom: 1rpx solid #f0f0f0;

    &:last-child {
      border-bottom: none;
    }

    .user-info {
      .user-name {
        display: block;
        font-size: 28rpx;
        color: #333;
        margin-bottom: 8rpx;
      }

      .user-phone {
        display: block;
        font-size: 24rpx;
        color: #999;
      }
    }

    .user-time {
      font-size: 22rpx;
      color: #999;
    }
  }
}

.merchant-list {
  .merchant-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 24rpx 30rpx;
    border-bottom: 1rpx solid #f0f0f0;

    &:last-child {
      border-bottom: none;
    }

    .merchant-info {
      flex: 1;

      .merchant-name {
        display: block;
        font-size: 28rpx;
        color: #333;
        margin-bottom: 8rpx;
      }

      .merchant-contact {
        display: block;
        font-size: 24rpx;
        color: #999;
      }
    }

    .merchant-actions {
      display: flex;
      gap: 16rpx;
    }
  }
}

.announcement-list {
  .announcement-item {
    padding: 24rpx 30rpx;
    border-bottom: 1rpx solid #f0f0f0;

    &:last-child {
      border-bottom: none;
    }

    .announcement-title {
      display: block;
      font-size: 28rpx;
      color: #333;
      margin-bottom: 8rpx;
    }

    .announcement-content {
      display: block;
      font-size: 24rpx;
      color: #666;
      margin-bottom: 8rpx;
      overflow: hidden;
      text-overflow: ellipsis;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
    }

    .announcement-time {
      display: block;
      font-size: 22rpx;
      color: #999;
    }
  }
}

.bg-blue { background: rgba(24, 144, 255, 0.1); }
.bg-purple { background: rgba(114, 46, 209, 0.1); }
.bg-green { background: rgba(82, 196, 26, 0.1); }
.bg-orange { background: rgba(250, 173, 20, 0.1); }
.bg-gray { background: rgba(140, 140, 140, 0.1); }
</style>

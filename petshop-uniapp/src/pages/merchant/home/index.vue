<template>
  <view class="merchant-home">
    <view class="page-header">
      <text class="page-title">商家工作台</text>
      <text class="page-subtitle">欢迎回来，祝您工作顺利！</text>
    </view>

    <view v-if="loading" class="loading-container">
      <van-loading size="48rpx" />
    </view>

    <view v-else class="content">
      <view class="stats-grid">
        <view class="stat-card" @click="navigateTo('/pages/merchant/order/index')">
          <view class="stat-icon stat-icon-blue">
            <van-icon name="orders-o" size="48rpx" />
          </view>
          <view class="stat-info">
            <text class="stat-value">{{ dashboardData.todayOrders || 0 }}</text>
            <text class="stat-label">今日订单</text>
          </view>
          <van-badge :content="dashboardData.todayOrders || 0" />
        </view>

        <view class="stat-card" @click="navigateTo('/pages/merchant/appointment/index')">
          <view class="stat-icon stat-icon-green">
            <van-icon name="todo-list-o" size="48rpx" />
          </view>
          <view class="stat-info">
            <text class="stat-value">{{ dashboardData.todayAppointments?.length || 0 }}</text>
            <text class="stat-label">今日预约</text>
          </view>
          <van-badge :content="dashboardData.todayAppointments?.length || 0" />
        </view>

        <view class="stat-card" @click="navigateTo('/pages/merchant/customer/index')">
          <view class="stat-icon stat-icon-purple">
            <van-icon name="friends-o" size="48rpx" />
          </view>
          <view class="stat-info">
            <text class="stat-value">{{ dashboardData.totalCustomers || 0 }}</text>
            <text class="stat-label">累计客户</text>
          </view>
        </view>

        <view class="stat-card" @click="navigateTo('/pages/merchant/stats/revenue')">
          <view class="stat-icon stat-icon-orange">
            <van-icon name="gold-coin-o" size="48rpx" />
          </view>
          <view class="stat-info">
            <text class="stat-value">¥{{ formatMoney(dashboardData.monthlyRevenue || 0) }}</text>
            <text class="stat-label">本月营收</text>
          </view>
        </view>
      </view>

      <view class="section-card">
        <view class="section-header">
          <view class="section-title">
            <van-icon name="calendar-o" size="36rpx" />
            <text>今日预约</text>
          </view>
          <text class="section-more" @click="navigateTo('/pages/merchant/appointment/index')">查看全部</text>
        </view>

        <view v-if="!dashboardData.todayAppointments?.length" class="empty-state">
          <text>今日暂无预约</text>
        </view>

        <view v-else class="appointment-list">
          <view 
            v-for="item in dashboardData.todayAppointments?.slice(0, 5)" 
            :key="item.id" 
            class="appointment-item"
          >
            <view class="appointment-icon">
              <van-icon name="clock-o" size="40rpx" color="#1989fa" />
            </view>
            <view class="appointment-info">
              <text class="appointment-pet">{{ item.petName }}</text>
              <text class="appointment-service">{{ item.serviceName }}</text>
            </view>
            <view class="appointment-right">
              <text class="appointment-time">{{ formatTime(item.appointmentTime) }}</text>
              <van-tag :type="item.status === 'confirmed' ? 'success' : 'warning'" size="medium">
                {{ item.status === 'confirmed' ? '已确认' : '待确认' }}
              </van-tag>
            </view>
          </view>
        </view>
      </view>

      <view class="section-card">
        <view class="section-header">
          <view class="section-title">
            <van-icon name="todo-list-o" size="36rpx" />
            <text>待处理订单</text>
          </view>
          <text class="section-more" @click="navigateTo('/pages/merchant/order/index')">查看全部</text>
        </view>

        <view v-if="!dashboardData.pendingOrders?.length" class="empty-state">
          <text>暂无待处理订单</text>
        </view>

        <view v-else class="order-list">
          <view 
            v-for="item in dashboardData.pendingOrders?.slice(0, 5)" 
            :key="item.id" 
            class="order-item"
          >
            <view class="order-icon">
              <van-icon name="package-o" size="40rpx" color="#ff976a" />
            </view>
            <view class="order-info">
              <text class="order-no">{{ item.id }}</text>
              <text class="order-user">{{ item.userName }}</text>
            </view>
            <view class="order-right">
              <text class="order-amount">¥{{ item.totalPrice?.toFixed(2) }}</text>
              <van-tag type="warning" size="medium">{{ getStatusText(item.status) }}</van-tag>
            </view>
          </view>
        </view>
      </view>

      <view class="section-card">
        <view class="section-header">
          <view class="section-title">
            <van-icon name="apps-o" size="36rpx" />
            <text>快捷操作</text>
          </view>
        </view>

        <view class="quick-actions">
          <view class="action-item" @click="navigateTo('/pages/merchant/product/edit')">
            <view class="action-icon action-icon-blue">
              <van-icon name="add-o" size="48rpx" />
            </view>
            <text class="action-text">添加商品</text>
          </view>
          <view class="action-item" @click="navigateTo('/pages/merchant/service/edit')">
            <view class="action-icon action-icon-green">
              <van-icon name="add-o" size="48rpx" />
            </view>
            <text class="action-text">添加服务</text>
          </view>
          <view class="action-item" @click="navigateTo('/pages/merchant/appointment/index')">
            <view class="action-icon action-icon-purple">
              <van-icon name="calendar-o" size="48rpx" />
            </view>
            <text class="action-text">预约管理</text>
          </view>
          <view class="action-item" @click="navigateTo('/pages/merchant/settings/index')">
            <view class="action-icon action-icon-orange">
              <van-icon name="setting-o" size="48rpx" />
            </view>
            <text class="action-text">店铺设置</text>
          </view>
        </view>
      </view>

      <view class="section-card">
        <view class="section-header">
          <view class="section-title">
            <van-icon name="bell" size="36rpx" />
            <text>系统通知</text>
          </view>
          <van-badge :content="dashboardData.recentNotifications?.length || 0" />
        </view>

        <view v-if="!dashboardData.recentNotifications?.length" class="empty-state">
          <text>暂无新通知</text>
        </view>

        <view v-else class="notification-list">
          <view 
            v-for="item in dashboardData.recentNotifications?.slice(0, 5)" 
            :key="item.id" 
            class="notification-item"
          >
            <text class="notification-title">{{ item.title }}</text>
            <text class="notification-content">{{ item.content }}</text>
            <text class="notification-time">{{ item.time }}</text>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'

interface DashboardData {
  todayOrders: number
  todayAppointments: any[]
  totalCustomers: number
  monthlyRevenue: number
  pendingOrders: any[]
  recentNotifications: any[]
}

const loading = ref(false)
const dashboardData = ref<DashboardData>({
  todayOrders: 0,
  todayAppointments: [],
  totalCustomers: 0,
  monthlyRevenue: 0,
  pendingOrders: [],
  recentNotifications: []
})

const formatMoney = (amount: number) => {
  if (amount >= 10000) {
    return (amount / 10000).toFixed(1) + '万'
  }
  return amount.toLocaleString()
}

const formatTime = (time: string) => {
  return new Date(time).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
}

const getStatusText = (status: string) => {
  const map: Record<string, string> = {
    pending: '待处理',
    confirmed: '已确认',
    completed: '已完成',
    cancelled: '已取消'
  }
  return map[status] || status
}

const navigateTo = (url: string) => {
  uni.navigateTo({ url })
}

const loadDashboard = async () => {
  loading.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 800))
    
    dashboardData.value = {
      todayOrders: 12,
      todayAppointments: [
        { id: 1, petName: '小白', serviceName: '宠物美容', appointmentTime: new Date().toISOString(), status: 'confirmed' },
        { id: 2, petName: '旺财', serviceName: '健康检查', appointmentTime: new Date().toISOString(), status: 'pending' },
        { id: 3, petName: '咪咪', serviceName: '疫苗接种', appointmentTime: new Date().toISOString(), status: 'confirmed' }
      ],
      totalCustomers: 256,
      monthlyRevenue: 35680,
      pendingOrders: [
        { id: 1001, userName: '张三', totalPrice: 299, status: 'pending' },
        { id: 1002, userName: '李四', totalPrice: 599, status: 'confirmed' }
      ],
      recentNotifications: [
        { id: 1, title: '新订单提醒', content: '您有一个新订单待处理', time: '10分钟前' },
        { id: 2, title: '预约提醒', content: '明天有3个预约待确认', time: '1小时前' }
      ]
    }
  } catch (error) {
    console.error('加载仪表盘数据失败:', error)
    uni.showToast({ title: '加载数据失败', icon: 'none' })
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadDashboard()
})
</script>

<style scoped lang="scss">
.merchant-home {
  min-height: 100vh;
  background: #f7f8fa;
  padding: 30rpx;
}

.page-header {
  margin-bottom: 30rpx;
}

.page-title {
  display: block;
  font-size: 40rpx;
  font-weight: 600;
  color: #333;
}

.page-subtitle {
  display: block;
  font-size: 26rpx;
  color: #999;
  margin-top: 8rpx;
}

.loading-container {
  display: flex;
  justify-content: center;
  padding: 100rpx 0;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 20rpx;
  margin-bottom: 30rpx;
}

.stat-card {
  background: #fff;
  border-radius: 16rpx;
  padding: 30rpx;
  display: flex;
  align-items: center;
  gap: 20rpx;
  box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.05);
}

.stat-icon {
  width: 80rpx;
  height: 80rpx;
  border-radius: 16rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.stat-icon-blue { background: rgba(25, 137, 250, 0.1); color: #1989fa; }
.stat-icon-green { background: rgba(7, 193, 96, 0.1); color: #07c160; }
.stat-icon-purple { background: rgba(114, 50, 221, 0.1); color: #7232dd; }
.stat-icon-orange { background: rgba(255, 151, 106, 0.1); color: #ff976a; }

.stat-info {
  flex: 1;
}

.stat-value {
  display: block;
  font-size: 36rpx;
  font-weight: 600;
  color: #333;
}

.stat-label {
  display: block;
  font-size: 24rpx;
  color: #999;
  margin-top: 4rpx;
}

.section-card {
  background: #fff;
  border-radius: 16rpx;
  padding: 30rpx;
  margin-bottom: 20rpx;
  box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.05);
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20rpx;
}

.section-title {
  display: flex;
  align-items: center;
  gap: 12rpx;
  font-size: 30rpx;
  font-weight: 600;
  color: #333;
}

.section-more {
  font-size: 24rpx;
  color: #1989fa;
}

.empty-state {
  text-align: center;
  padding: 40rpx 0;
  color: #999;
  font-size: 26rpx;
}

.appointment-list, .order-list {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
}

.appointment-item, .order-item {
  display: flex;
  align-items: center;
  gap: 20rpx;
  padding: 20rpx;
  background: #f7f8fa;
  border-radius: 12rpx;
}

.appointment-icon, .order-icon {
  width: 72rpx;
  height: 72rpx;
  border-radius: 50%;
  background: rgba(25, 137, 250, 0.1);
  display: flex;
  align-items: center;
  justify-content: center;
}

.appointment-info, .order-info {
  flex: 1;
}

.appointment-pet, .order-no {
  display: block;
  font-size: 28rpx;
  font-weight: 500;
  color: #333;
}

.appointment-service, .order-user {
  display: block;
  font-size: 24rpx;
  color: #999;
  margin-top: 4rpx;
}

.appointment-right, .order-right {
  text-align: right;
}

.appointment-time, .order-amount {
  display: block;
  font-size: 24rpx;
  color: #333;
  margin-bottom: 8rpx;
}

.quick-actions {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20rpx;
}

.action-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12rpx;
}

.action-icon {
  width: 96rpx;
  height: 96rpx;
  border-radius: 20rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.action-text {
  font-size: 24rpx;
  color: #333;
}

.notification-list {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
}

.notification-item {
  padding: 20rpx;
  background: #f7f8fa;
  border-radius: 12rpx;
}

.notification-title {
  display: block;
  font-size: 28rpx;
  font-weight: 500;
  color: #333;
}

.notification-content {
  display: block;
  font-size: 24rpx;
  color: #666;
  margin-top: 8rpx;
}

.notification-time {
  display: block;
  font-size: 22rpx;
  color: #999;
  margin-top: 8rpx;
}
</style>

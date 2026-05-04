<template>
  <view class="appointment-list">
    <view class="stats-cards">
      <view class="stat-card stat-card-blue">
        <van-icon name="user-o" size="48rpx" color="#1989fa" />
        <view class="stat-info">
          <text class="stat-value">{{ todayStats.total }}</text>
          <text class="stat-label">今日预约</text>
        </view>
      </view>
      <view class="stat-card stat-card-orange">
        <van-icon name="clock-o" size="48rpx" color="#ff976a" />
        <view class="stat-info">
          <text class="stat-value">{{ todayStats.waiting }}</text>
          <text class="stat-label">等待中</text>
        </view>
      </view>
      <view class="stat-card stat-card-cyan">
        <van-icon name="service-o" size="48rpx" color="#00c6c6" />
        <view class="stat-info">
          <text class="stat-value">{{ todayStats.inService }}</text>
          <text class="stat-label">服务中</text>
        </view>
      </view>
      <view class="stat-card stat-card-green">
        <van-icon name="passed" size="48rpx" color="#07c160" />
        <view class="stat-info">
          <text class="stat-value">{{ todayStats.completed }}</text>
          <text class="stat-label">已完成</text>
        </view>
      </view>
    </view>

    <view class="filter-section">
      <van-tabs v-model:active="activeStatus" sticky @change="handleTabChange">
        <van-tab title="全部" name="all" />
        <van-tab title="待就诊" name="paid" />
        <van-tab title="排队中" name="checked_in" />
        <van-tab title="服务中" name="in_service" />
        <van-tab title="已完成" name="completed" />
      </van-tabs>
    </view>

    <view class="search-bar">
      <van-search
        v-model="searchKeyword"
        placeholder="搜索用户/宠物/服务"
        @search="handleSearch"
      />
    </view>

    <view v-if="loading" class="loading-container">
      <van-loading size="48rpx" />
    </view>

    <view v-else-if="filteredAppointments.length === 0" class="empty-state">
      <van-empty description="暂无预约数据" />
    </view>

    <scroll-view v-else scroll-y class="appointment-scroll">
      <view v-for="item in filteredAppointments" :key="item.id" class="appointment-card">
        <view class="appointment-header">
          <text class="appointment-id">预约编号: {{ item.id }}</text>
          <van-tag :type="getStatusType(item.status)" size="medium">
            {{ getStatusText(item.status) }}
          </van-tag>
        </view>
        <view class="appointment-body">
          <view class="info-row">
            <text class="info-label">用户名称</text>
            <text class="info-value">{{ item.userName }}</text>
          </view>
          <view class="info-row">
            <text class="info-label">宠物名称</text>
            <text class="info-value">{{ item.petName }}</text>
          </view>
          <view class="info-row">
            <text class="info-label">服务名称</text>
            <text class="info-value">{{ item.serviceName }}</text>
          </view>
          <view class="info-row">
            <text class="info-label">预约时间</text>
            <text class="info-value">{{ formatTime(item.appointmentTime) }}</text>
          </view>
          <view class="info-row">
            <text class="info-label">排队号</text>
            <van-tag v-if="item.queueNumber" type="warning" size="large">{{ item.queueNumber }}</van-tag>
            <text v-else class="info-value">-</text>
          </view>
          <view class="info-row">
            <text class="info-label">总价</text>
            <text class="info-value price">¥{{ item.totalPrice?.toFixed(2) }}</text>
          </view>
        </view>
        <view class="appointment-footer">
          <template v-if="item.status === 'checked_in'">
            <van-button size="small" type="primary" @click="handleCallNumber(item)">叫号</van-button>
          </template>
          <template v-if="item.status === 'in_service'">
            <van-button size="small" type="success" @click="handleComplete(item)">完成</van-button>
          </template>
          <template v-if="item.status === 'paid'">
            <van-button size="small" type="danger" plain @click="handleNoShow(item)">爽约</van-button>
          </template>
          <van-button size="small" plain @click="showDetail(item)">详情</van-button>
        </view>
      </view>
    </scroll-view>

    <van-popup v-model:show="detailVisible" round position="bottom" style="height: 60%">
      <view class="detail-popup">
        <view class="popup-header">
          <text class="popup-title">预约详情</text>
          <van-icon name="cross" @click="detailVisible = false" />
        </view>
        <view v-if="currentAppointment" class="popup-body">
          <view class="detail-row">
            <text class="detail-label">预约编号</text>
            <text class="detail-value">{{ currentAppointment.id }}</text>
          </view>
          <view class="detail-row">
            <text class="detail-label">用户名称</text>
            <text class="detail-value">{{ currentAppointment.userName }}</text>
          </view>
          <view class="detail-row">
            <text class="detail-label">宠物名称</text>
            <text class="detail-value">{{ currentAppointment.petName }}</text>
          </view>
          <view class="detail-row">
            <text class="detail-label">服务名称</text>
            <text class="detail-value">{{ currentAppointment.serviceName }}</text>
          </view>
          <view class="detail-row">
            <text class="detail-label">预约时间</text>
            <text class="detail-value">{{ formatTime(currentAppointment.appointmentTime) }}</text>
          </view>
          <view class="detail-row">
            <text class="detail-label">总价</text>
            <text class="detail-value">¥{{ currentAppointment.totalPrice?.toFixed(2) }}</text>
          </view>
          <view class="detail-row">
            <text class="detail-label">状态</text>
            <van-tag :type="getStatusType(currentAppointment.status)">
              {{ getStatusText(currentAppointment.status) }}
            </van-tag>
          </view>
          <view v-if="currentAppointment.remark" class="detail-row">
            <text class="detail-label">备注</text>
            <text class="detail-value">{{ currentAppointment.remark }}</text>
          </view>
        </view>
      </view>
    </van-popup>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'

interface Appointment {
  id: number
  userName: string
  petName: string
  serviceName: string
  appointmentTime: string
  queueNumber?: number
  totalPrice: number
  status: string
  remark?: string
}

const loading = ref(false)
const appointments = ref<Appointment[]>([])
const activeStatus = ref('all')
const searchKeyword = ref('')
const detailVisible = ref(false)
const currentAppointment = ref<Appointment | null>(null)

const todayStats = computed(() => {
  const today = new Date().toDateString()
  const todayAppts = appointments.value.filter(item => new Date(item.appointmentTime).toDateString() === today)
  return {
    total: todayAppts.length,
    waiting: todayAppts.filter(item => ['paid', 'checked_in'].includes(item.status)).length,
    inService: todayAppts.filter(item => item.status === 'in_service').length,
    completed: todayAppts.filter(item => item.status === 'completed').length
  }
})

const filteredAppointments = computed(() => {
  let result = appointments.value
  
  if (activeStatus.value !== 'all') {
    result = result.filter(item => item.status === activeStatus.value)
  }
  
  if (searchKeyword.value) {
    const keyword = searchKeyword.value.toLowerCase()
    result = result.filter(item => 
      item.userName.toLowerCase().includes(keyword) ||
      item.petName.toLowerCase().includes(keyword) ||
      item.serviceName.toLowerCase().includes(keyword)
    )
  }
  
  return result
})

const getStatusType = (status: string) => {
  const map: Record<string, string> = {
    pending_payment: 'warning',
    paid: 'primary',
    checked_in: 'warning',
    in_service: 'primary',
    completed: 'success',
    cancelled: 'default',
    no_show: 'danger'
  }
  return map[status] || 'default'
}

const getStatusText = (status: string) => {
  const map: Record<string, string> = {
    pending_payment: '待支付',
    paid: '待就诊',
    checked_in: '排队中',
    in_service: '服务中',
    completed: '已完成',
    cancelled: '已取消',
    no_show: '爽约'
  }
  return map[status] || status
}

const formatTime = (time: string) => {
  return new Date(time).toLocaleString('zh-CN')
}

const fetchAppointments = async () => {
  loading.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 600))
    
    appointments.value = [
      { id: 1, userName: '张三', petName: '小白', serviceName: '宠物美容', appointmentTime: new Date().toISOString(), queueNumber: 1, totalPrice: 99, status: 'checked_in' },
      { id: 2, userName: '李四', petName: '旺财', serviceName: '健康检查', appointmentTime: new Date().toISOString(), queueNumber: 2, totalPrice: 199, status: 'paid' },
      { id: 3, userName: '王五', petName: '咪咪', serviceName: '疫苗接种', appointmentTime: new Date().toISOString(), totalPrice: 89, status: 'in_service' },
      { id: 4, userName: '赵六', petName: '豆豆', serviceName: '宠物美容', appointmentTime: new Date().toISOString(), totalPrice: 99, status: 'completed' },
      { id: 5, userName: '钱七', petName: '花花', serviceName: '健康检查', appointmentTime: new Date().toISOString(), totalPrice: 199, status: 'paid' }
    ]
  } catch (error) {
    console.error('获取预约列表失败:', error)
    uni.showToast({ title: '获取预约列表失败', icon: 'none' })
  } finally {
    loading.value = false
  }
}

const handleTabChange = () => {
  // Tab change handler
}

const handleSearch = () => {
  // Search handler
}

const showDetail = (item: Appointment) => {
  currentAppointment.value = item
  detailVisible.value = true
}

const handleCallNumber = async (item: Appointment) => {
  try {
    await new Promise(resolve => setTimeout(resolve, 500))
    item.status = 'in_service'
    uni.showToast({ title: '叫号成功，请开始服务', icon: 'success' })
  } catch (error) {
    uni.showToast({ title: '操作失败', icon: 'none' })
  }
}

const handleComplete = async (item: Appointment) => {
  try {
    await new Promise(resolve => setTimeout(resolve, 500))
    item.status = 'completed'
    uni.showToast({ title: '服务已完成', icon: 'success' })
  } catch (error) {
    uni.showToast({ title: '操作失败', icon: 'none' })
  }
}

const handleNoShow = async (item: Appointment) => {
  uni.showModal({
    title: '确认',
    content: '确定要标记为爽约吗？',
    success: async (res) => {
      if (res.confirm) {
        try {
          await new Promise(resolve => setTimeout(resolve, 500))
          item.status = 'no_show'
          uni.showToast({ title: '已标记为爽约', icon: 'success' })
        } catch (error) {
          uni.showToast({ title: '操作失败', icon: 'none' })
        }
      }
    }
  })
}

onMounted(() => {
  fetchAppointments()
})
</script>

<style scoped lang="scss">
.appointment-list {
  min-height: 100vh;
  background: #f7f8fa;
}

.stats-cards {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16rpx;
  padding: 20rpx;
  background: #fff;
}

.stat-card {
  display: flex;
  align-items: center;
  gap: 12rpx;
  padding: 20rpx;
  border-radius: 12rpx;
}

.stat-card-blue { background: rgba(25, 137, 250, 0.1); }
.stat-card-orange { background: rgba(255, 151, 106, 0.1); }
.stat-card-cyan { background: rgba(0, 198, 198, 0.1); }
.stat-card-green { background: rgba(7, 193, 96, 0.1); }

.stat-info {
  display: flex;
  flex-direction: column;
}

.stat-value {
  font-size: 32rpx;
  font-weight: 600;
  color: #333;
}

.stat-label {
  font-size: 22rpx;
  color: #999;
}

.filter-section {
  background: #fff;
}

.search-bar {
  background: #fff;
  padding: 0 20rpx 20rpx;
}

.loading-container {
  display: flex;
  justify-content: center;
  padding: 100rpx 0;
}

.empty-state {
  padding: 100rpx 0;
}

.appointment-scroll {
  height: calc(100vh - 400rpx);
  padding: 20rpx;
}

.appointment-card {
  background: #fff;
  border-radius: 16rpx;
  padding: 20rpx;
  margin-bottom: 20rpx;
}

.appointment-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16rpx;
  padding-bottom: 16rpx;
  border-bottom: 1rpx solid #f0f0f0;
}

.appointment-id {
  font-size: 26rpx;
  color: #666;
}

.appointment-body {
  display: flex;
  flex-direction: column;
  gap: 12rpx;
}

.info-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.info-label {
  font-size: 26rpx;
  color: #999;
}

.info-value {
  font-size: 26rpx;
  color: #333;
  
  &.price {
    color: #ee0a24;
    font-weight: 600;
  }
}

.appointment-footer {
  display: flex;
  justify-content: flex-end;
  gap: 16rpx;
  margin-top: 16rpx;
  padding-top: 16rpx;
  border-top: 1rpx solid #f0f0f0;
}

.detail-popup {
  height: 100%;
  display: flex;
  flex-direction: column;
}

.popup-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 30rpx;
  border-bottom: 1rpx solid #f0f0f0;
}

.popup-title {
  font-size: 32rpx;
  font-weight: 600;
}

.popup-body {
  flex: 1;
  padding: 30rpx;
  overflow-y: auto;
}

.detail-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20rpx 0;
  border-bottom: 1rpx solid #f0f0f0;
}

.detail-label {
  font-size: 28rpx;
  color: #999;
}

.detail-value {
  font-size: 28rpx;
  color: #333;
}
</style>

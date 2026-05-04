<template>
  <view class="order-list">
    <view class="search-bar">
      <van-search
        v-model="searchKeyword"
        placeholder="搜索订单号/用户/服务"
        show-action
        @search="handleSearch"
      >
        <template #action>
          <van-icon name="filter-o" size="40rpx" @click="showFilter = true" />
        </template>
      </van-search>
    </view>

    <view class="filter-tabs">
      <van-tabs v-model:active="activeStatus" sticky @change="handleTabChange">
        <van-tab title="全部" name="all" />
        <van-tab title="待处理" name="pending" />
        <van-tab title="已确认" name="confirmed" />
        <van-tab title="已完成" name="completed" />
        <van-tab title="已取消" name="cancelled" />
      </van-tabs>
    </view>

    <view v-if="loading" class="loading-container">
      <van-loading size="48rpx" />
    </view>

    <view v-else-if="filteredOrders.length === 0" class="empty-state">
      <van-empty description="暂无订单数据" />
    </view>

    <scroll-view v-else scroll-y class="order-scroll">
      <view v-for="item in filteredOrders" :key="item.id" class="order-card">
        <view class="order-header">
          <view class="order-type">
            <van-tag v-if="item.orderType === 'live_pet'" type="danger" size="small">活体宠物</van-tag>
            <van-tag v-else type="default" size="small">普通商品</van-tag>
          </view>
          <text class="order-id">订单号: {{ item.id }}</text>
          <van-tag :type="getStatusType(item.status)" size="medium">
            {{ getStatusText(item.status) }}
          </van-tag>
        </view>
        <view class="order-body">
          <view class="info-row">
            <text class="info-label">用户名称</text>
            <text class="info-value">{{ item.userName }}</text>
          </view>
          <view class="info-row">
            <text class="info-label">服务名称</text>
            <text class="info-value">{{ item.serviceName }}</text>
          </view>
          <view class="info-row">
            <text class="info-label">宠物名称</text>
            <text class="info-value">{{ item.petName || '-' }}</text>
          </view>
          <view class="info-row">
            <text class="info-label">配送方式</text>
            <text class="info-value">{{ getDeliveryMethodText(item.deliveryMethod) }}</text>
          </view>
          <view class="info-row">
            <text class="info-label">预约时间</text>
            <text class="info-value">{{ formatTime(item.appointmentTime) }}</text>
          </view>
          <view class="info-row">
            <text class="info-label">总价</text>
            <text class="info-value price">¥{{ item.totalPrice?.toFixed(2) }}</text>
          </view>
        </view>
        <view class="order-footer">
          <template v-if="item.status === 'pending'">
            <van-button size="small" type="primary" @click="handleConfirm(item)">确认</van-button>
            <van-button size="small" type="danger" plain @click="handleCancel(item)">取消</van-button>
          </template>
          <template v-if="item.status === 'confirmed'">
            <van-button size="small" type="success" @click="handleComplete(item)">完成</van-button>
            <van-button size="small" type="danger" plain @click="handleCancel(item)">取消</van-button>
          </template>
          <van-button size="small" plain @click="showDetail(item)">详情</van-button>
        </view>
      </view>
    </scroll-view>

    <van-popup v-model:show="detailVisible" round position="bottom" style="height: 60%">
      <view class="detail-popup">
        <view class="popup-header">
          <text class="popup-title">订单详情</text>
          <van-icon name="cross" @click="detailVisible = false" />
        </view>
        <view v-if="currentOrder" class="popup-body">
          <view class="detail-row">
            <text class="detail-label">订单编号</text>
            <text class="detail-value">{{ currentOrder.id }}</text>
          </view>
          <view class="detail-row">
            <text class="detail-label">用户名称</text>
            <text class="detail-value">{{ currentOrder.userName }}</text>
          </view>
          <view class="detail-row">
            <text class="detail-label">服务名称</text>
            <text class="detail-value">{{ currentOrder.serviceName }}</text>
          </view>
          <view class="detail-row">
            <text class="detail-label">预约时间</text>
            <text class="detail-value">{{ formatTime(currentOrder.appointmentTime) }}</text>
          </view>
          <view class="detail-row">
            <text class="detail-label">总价</text>
            <text class="detail-value">¥{{ currentOrder.totalPrice?.toFixed(2) }}</text>
          </view>
          <view class="detail-row">
            <text class="detail-label">状态</text>
            <van-tag :type="getStatusType(currentOrder.status)">
              {{ getStatusText(currentOrder.status) }}
            </van-tag>
          </view>
          <view v-if="currentOrder.remark" class="detail-row">
            <text class="detail-label">备注</text>
            <text class="detail-value">{{ currentOrder.remark }}</text>
          </view>
        </view>
      </view>
    </van-popup>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'

interface Order {
  id: number
  userName: string
  serviceName: string
  petName?: string
  appointmentTime: string
  totalPrice: number
  status: string
  remark?: string
  orderType?: string
  deliveryMethod?: string
}

const loading = ref(false)
const orders = ref<Order[]>([])
const activeStatus = ref('all')
const searchKeyword = ref('')
const detailVisible = ref(false)
const currentOrder = ref<Order | null>(null)
const showFilter = ref(false)

const filteredOrders = computed(() => {
  let result = orders.value
  
  if (activeStatus.value !== 'all') {
    result = result.filter(item => item.status === activeStatus.value)
  }
  
  if (searchKeyword.value) {
    const keyword = searchKeyword.value.toLowerCase()
    result = result.filter(item => 
      item.id.toString().includes(keyword) ||
      item.userName.toLowerCase().includes(keyword) ||
      item.serviceName.toLowerCase().includes(keyword)
    )
  }
  
  return result
})

const getStatusType = (status: string) => {
  const map: Record<string, string> = {
    pending: 'warning',
    confirmed: 'primary',
    completed: 'success',
    cancelled: 'default'
  }
  return map[status] || 'default'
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

const getDeliveryMethodText = (method?: string) => {
  const map: Record<string, string> = {
    logistics: '专用物流',
    pickup: '门店自提',
    express: '快递配送'
  }
  return map[method || ''] || '-'
}

const formatTime = (time: string) => {
  return new Date(time).toLocaleString('zh-CN')
}

const fetchOrders = async () => {
  loading.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 600))
    
    orders.value = [
      { id: 1001, userName: '张三', serviceName: '宠物美容', petName: '小白', appointmentTime: new Date().toISOString(), totalPrice: 99, status: 'pending', orderType: 'regular', deliveryMethod: 'pickup' },
      { id: 1002, userName: '李四', serviceName: '金毛犬', petName: '-', appointmentTime: new Date().toISOString(), totalPrice: 2999, status: 'confirmed', orderType: 'live_pet', deliveryMethod: 'logistics' },
      { id: 1003, userName: '王五', serviceName: '健康检查', petName: '咪咪', appointmentTime: new Date().toISOString(), totalPrice: 199, status: 'completed', orderType: 'regular', deliveryMethod: 'pickup' },
      { id: 1004, userName: '赵六', serviceName: '宠物寄养', petName: '豆豆', appointmentTime: new Date().toISOString(), totalPrice: 150, status: 'pending', orderType: 'regular', deliveryMethod: 'pickup' },
      { id: 1005, userName: '钱七', serviceName: '疫苗接种', petName: '花花', appointmentTime: new Date().toISOString(), totalPrice: 89, status: 'cancelled', orderType: 'regular', deliveryMethod: 'pickup' }
    ]
  } catch (error) {
    console.error('获取订单列表失败:', error)
    uni.showToast({ title: '获取订单列表失败', icon: 'none' })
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

const showDetail = (item: Order) => {
  currentOrder.value = item
  detailVisible.value = true
}

const handleConfirm = async (item: Order) => {
  try {
    await new Promise(resolve => setTimeout(resolve, 500))
    item.status = 'confirmed'
    uni.showToast({ title: '订单确认成功', icon: 'success' })
  } catch (error) {
    uni.showToast({ title: '操作失败', icon: 'none' })
  }
}

const handleComplete = async (item: Order) => {
  try {
    await new Promise(resolve => setTimeout(resolve, 500))
    item.status = 'completed'
    uni.showToast({ title: '订单已完成', icon: 'success' })
  } catch (error) {
    uni.showToast({ title: '操作失败', icon: 'none' })
  }
}

const handleCancel = async (item: Order) => {
  uni.showModal({
    title: '确认',
    content: '确定要取消该订单吗？',
    success: async (res) => {
      if (res.confirm) {
        try {
          await new Promise(resolve => setTimeout(resolve, 500))
          item.status = 'cancelled'
          uni.showToast({ title: '订单已取消', icon: 'success' })
        } catch (error) {
          uni.showToast({ title: '操作失败', icon: 'none' })
        }
      }
    }
  })
}

onMounted(() => {
  fetchOrders()
})
</script>

<style scoped lang="scss">
.order-list {
  min-height: 100vh;
  background: #f7f8fa;
}

.search-bar {
  background: #fff;
  padding: 20rpx;
}

.filter-tabs {
  background: #fff;
}

.loading-container {
  display: flex;
  justify-content: center;
  padding: 100rpx 0;
}

.empty-state {
  padding: 100rpx 0;
}

.order-scroll {
  height: calc(100vh - 280rpx);
  padding: 20rpx;
}

.order-card {
  background: #fff;
  border-radius: 16rpx;
  padding: 20rpx;
  margin-bottom: 20rpx;
}

.order-header {
  display: flex;
  align-items: center;
  gap: 12rpx;
  margin-bottom: 16rpx;
  padding-bottom: 16rpx;
  border-bottom: 1rpx solid #f0f0f0;
}

.order-type {
  flex-shrink: 0;
}

.order-id {
  flex: 1;
  font-size: 26rpx;
  color: #666;
}

.order-body {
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

.order-footer {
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

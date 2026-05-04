<template>
  <view class="installment-orders">
    <van-cell-group inset>
      <van-cell title="我的分期订单" />
      <van-dropdown-menu>
        <van-dropdown-item v-model="statusFilter" :options="statusOptions" @change="handleSearch" />
      </van-dropdown-menu>
    </van-cell-group>
    
    <view class="orders-list">
      <van-card
        v-for="order in orders"
        :key="order.id"
        class="order-card"
      >
        <template #title>
          <view class="order-header">
            <text class="order-id">#{{ order.id }}</text>
            <van-tag :type="getStatusTagType(order.status)" size="medium">
              {{ getStatusText(order.status) }}
            </van-tag>
          </view>
        </template>
        
        <template #desc>
          <view class="order-info">
            <view class="info-row">
              <text class="info-label">商品名称</text>
              <text class="info-value">分期订单</text>
            </view>
            <view class="info-row">
              <text class="info-label">订单金额</text>
              <text class="info-value">{{ formatMoney(order.totalAmount) }}</text>
            </view>
            <view class="info-row">
              <text class="info-label">分期期数</text>
              <text class="info-value">{{ order.periods }}期</text>
            </view>
            <view class="info-row">
              <text class="info-label">每期还款</text>
              <text class="info-value amount">{{ formatMoney(order.monthlyPayment) }}</text>
            </view>
            <view class="info-row">
              <text class="info-label">申请时间</text>
              <text class="info-value">{{ formatDate(order.createdAt) }}</text>
            </view>
          </view>
        </template>
        
        <template #footer>
          <view class="order-actions">
            <van-button size="small" round @click="viewDetail(order.id)">
              查看详情
            </van-button>
          </view>
        </template>
      </van-card>
      
      <van-empty v-if="orders.length === 0 && !loading" description="暂无分期订单" />
    </view>
    
    <van-loading v-if="loading" class="loading-overlay" />
  </view>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { showFailToast } from 'vant'

interface InstallmentOrder {
  id: number
  totalAmount: number
  periods: number
  monthlyPayment: number
  status: 'pending' | 'approved' | 'active' | 'completed' | 'rejected' | 'overdue' | 'cancelled'
  createdAt: string
}

const loading = ref(false)
const statusFilter = ref('')
const orders = ref<InstallmentOrder[]>([])

const statusOptions = [
  { text: '全部状态', value: '' },
  { text: '待审核', value: 'pending' },
  { text: '已批准', value: 'approved' },
  { text: '还款中', value: 'active' },
  { text: '已完成', value: 'completed' },
  { text: '已拒绝', value: 'rejected' },
  { text: '已逾期', value: 'overdue' },
  { text: '已取消', value: 'cancelled' }
]

const formatMoney = (amount: number) => {
  return new Intl.NumberFormat('zh-CN', {
    style: 'currency',
    currency: 'CNY'
  }).format(amount)
}

const formatDate = (dateStr: string) => {
  if (!dateStr) return ''
  return new Date(dateStr).toLocaleDateString('zh-CN')
}

const getStatusTagType = (status: string) => {
  const map: Record<string, string> = {
    pending: 'warning',
    approved: 'primary',
    active: 'success',
    completed: 'default',
    rejected: 'danger',
    overdue: 'danger',
    cancelled: 'default'
  }
  return map[status] || 'default'
}

const getStatusText = (status: string) => {
  const map: Record<string, string> = {
    pending: '待审核',
    approved: '已批准',
    active: '还款中',
    completed: '已完成',
    rejected: '已拒绝',
    overdue: '已逾期',
    cancelled: '已取消'
  }
  return map[status] || status
}

const handleSearch = () => {
  loadOrders()
}

const viewDetail = (orderId: number) => {
  uni.navigateTo({
    url: `/pages/installment/order-detail?id=${orderId}`
  })
}

const loadOrders = async () => {
  loading.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 500))
    orders.value = [
      {
        id: 1,
        totalAmount: 10000,
        periods: 12,
        monthlyPayment: 880,
        status: 'active',
        createdAt: '2025-01-15'
      },
      {
        id: 2,
        totalAmount: 5000,
        periods: 6,
        monthlyPayment: 860,
        status: 'completed',
        createdAt: '2024-12-01'
      },
      {
        id: 3,
        totalAmount: 20000,
        periods: 24,
        monthlyPayment: 900,
        status: 'pending',
        createdAt: '2025-01-20'
      }
    ]
    
    if (statusFilter.value) {
      orders.value = orders.value.filter(o => o.status === statusFilter.value)
    }
  } catch (error) {
    showFailToast('加载订单列表失败')
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadOrders()
})
</script>

<style scoped lang="scss">
.installment-orders {
  min-height: 100vh;
  background-color: #f7f8fa;
}

.orders-list {
  padding: 16px;
}

.order-card {
  margin-bottom: 16px;
  border-radius: 12px;
  overflow: hidden;
}

.order-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.order-id {
  font-size: 14px;
  font-weight: 500;
  color: #1989fa;
}

.order-info {
  margin-top: 12px;
}

.info-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
  
  &:last-child {
    margin-bottom: 0;
  }
}

.info-label {
  font-size: 13px;
  color: #999999;
}

.info-value {
  font-size: 14px;
  color: #333333;
  
  &.amount {
    font-weight: bold;
    color: #1989fa;
  }
}

.order-actions {
  display: flex;
  gap: 12px;
  justify-content: flex-end;
}

.loading-overlay {
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  z-index: 999;
}
</style>

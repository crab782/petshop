<template>
  <view class="installment-order-detail">
    <van-cell-group inset v-if="order">
      <van-cell title="基本信息" />
      <van-cell title="订单编号" :value="`#${order.order.id}`" />
      <van-cell title="商品名称" value="商品订单" />
      <van-cell title="订单金额" :value="formatMoney(order.order.totalAmount)" />
      <van-cell title="首付款" :value="formatMoney(order.order.downPayment)" />
      <van-cell title="贷款金额" :value="formatMoney(order.order.loanAmount)" />
      <van-cell title="分期期数" :value="`${order.order.periods}期`" />
      <van-cell title="月利率" :value="`${(order.order.interestRate * 100).toFixed(2)}%`" />
      <van-cell title="每期还款">
        <template #value>
          <text class="highlight">{{ formatMoney(order.order.monthlyPayment) }}</text>
        </template>
      </van-cell>
      <van-cell title="总利息" :value="formatMoney(order.order.totalInterest)" />
      <van-cell title="还款总额">
        <template #value>
          <text class="highlight">{{ formatMoney(order.order.totalRepayment) }}</text>
        </template>
      </van-cell>
      <van-cell title="已还金额">
        <template #value>
          <text class="success">{{ formatMoney(order.paidAmount || 0) }}</text>
        </template>
      </van-cell>
      <van-cell title="剩余金额">
        <template #value>
          <text class="warning">{{ formatMoney(order.remainingAmount || 0) }}</text>
        </template>
      </van-cell>
      <van-cell title="申请时间" :value="formatDate(order.order.createdAt)" />
      <van-cell title="订单状态">
        <template #value>
          <van-tag :type="getStatusTagType(order.order.status)" size="medium">
            {{ getStatusText(order.order.status) }}
          </van-tag>
        </template>
      </van-cell>
    </van-cell-group>
    
    <van-cell-group inset title="还款计划">
      <view class="repayment-list">
        <van-cell
          v-for="schedule in order.repayments"
          :key="schedule.id"
          class="repayment-item"
        >
          <template #title>
            <view class="repayment-header">
              <text class="repayment-period">第 {{ schedule.repaymentNo }} 期</text>
              <van-tag :type="getRepaymentStatusType(schedule.status)" size="small">
                {{ getRepaymentStatusText(schedule.status) }}
              </van-tag>
            </view>
          </template>
          
          <template #label>
            <view class="repayment-details">
              <view class="detail-row">
                <text class="detail-label">还款日期</text>
                <text class="detail-value">{{ formatDate(schedule.dueDate) }}</text>
              </view>
              <view class="detail-row">
                <text class="detail-label">还款金额</text>
                <text class="detail-value">{{ formatMoney(schedule.repaymentAmount) }}</text>
              </view>
              <view class="detail-row">
                <text class="detail-label">本金</text>
                <text class="detail-value">{{ formatMoney(schedule.principal) }}</text>
              </view>
              <view class="detail-row">
                <text class="detail-label">利息</text>
                <text class="detail-value">{{ formatMoney(schedule.interest) }}</text>
              </view>
            </view>
          </template>
          
          <template #right-icon>
            <van-button
              v-if="schedule.status === 'pending'"
              size="small"
              type="primary"
              round
              :loading="repaying"
              @click="handleRepay(schedule.repaymentNo)"
            >
              还款
            </van-button>
          </template>
        </van-cell>
      </view>
    </van-cell-group>
    
    <van-loading v-if="loading" class="loading-overlay" />
  </view>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { showSuccessToast, showFailToast } from 'vant'

interface RepaymentSchedule {
  id: number
  repaymentNo: number
  dueDate: string
  repaymentAmount: number
  principal: number
  interest: number
  status: 'pending' | 'paid' | 'overdue'
}

interface OrderDetail {
  order: {
    id: number
    totalAmount: number
    downPayment: number
    loanAmount: number
    periods: number
    interestRate: number
    monthlyPayment: number
    totalInterest: number
    totalRepayment: number
    createdAt: string
    status: 'pending' | 'approved' | 'active' | 'completed' | 'rejected' | 'overdue' | 'cancelled'
  }
  paidAmount: number
  remainingAmount: number
  repayments: RepaymentSchedule[]
}

const loading = ref(false)
const repaying = ref(false)
const order = ref<OrderDetail | null>(null)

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

const getRepaymentStatusType = (status: string) => {
  const map: Record<string, string> = {
    pending: 'warning',
    paid: 'success',
    overdue: 'danger'
  }
  return map[status] || 'default'
}

const getRepaymentStatusText = (status: string) => {
  const map: Record<string, string> = {
    pending: '待还款',
    paid: '已还款',
    overdue: '已逾期'
  }
  return map[status] || status
}

const handleRepay = async (scheduleId: number) => {
  repaying.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 1000))
    showSuccessToast('还款成功')
    loadOrderDetail()
  } catch (error) {
    showFailToast('还款失败')
  } finally {
    repaying.value = false
  }
}

const loadOrderDetail = async () => {
  loading.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 500))
    order.value = {
      order: {
        id: 1,
        totalAmount: 10000,
        downPayment: 2000,
        loanAmount: 8000,
        periods: 12,
        interestRate: 0.005,
        monthlyPayment: 680,
        totalInterest: 160,
        totalRepayment: 8160,
        createdAt: '2025-01-15',
        status: 'active'
      },
      paidAmount: 2040,
      remainingAmount: 6120,
      repayments: [
        {
          id: 1,
          repaymentNo: 1,
          dueDate: '2025-02-15',
          repaymentAmount: 680,
          principal: 600,
          interest: 80,
          status: 'paid'
        },
        {
          id: 2,
          repaymentNo: 2,
          dueDate: '2025-03-15',
          repaymentAmount: 680,
          principal: 600,
          interest: 80,
          status: 'paid'
        },
        {
          id: 3,
          repaymentNo: 3,
          dueDate: '2025-04-15',
          repaymentAmount: 680,
          principal: 600,
          interest: 80,
          status: 'pending'
        },
        {
          id: 4,
          repaymentNo: 4,
          dueDate: '2025-05-15',
          repaymentAmount: 680,
          principal: 600,
          interest: 80,
          status: 'pending'
        }
      ]
    }
  } catch (error) {
    showFailToast('加载订单详情失败')
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadOrderDetail()
})
</script>

<style scoped lang="scss">
.installment-order-detail {
  min-height: 100vh;
  background-color: #f7f8fa;
  padding: 16px;
  padding-bottom: 100px;
}

.repayment-list {
  padding: 0 16px;
}

.repayment-item {
  margin-bottom: 16px;
  border-radius: 8px;
  overflow: hidden;
}

.repayment-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.repayment-period {
  font-size: 16px;
  font-weight: 500;
  color: #333333;
}

.repayment-details {
  margin-top: 12px;
}

.detail-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
  
  &:last-child {
    margin-bottom: 0;
  }
}

.detail-label {
  font-size: 13px;
  color: #999999;
}

.detail-value {
  font-size: 14px;
  color: #333333;
}

.highlight {
  color: #f44336;
  font-weight: bold;
}

.success {
  color: #07c160;
  font-weight: 500;
}

.warning {
  color: #ff976a;
  font-weight: 500;
}

.loading-overlay {
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  z-index: 999;
}
</style>

<template>
  <view class="installment-plans">
    <van-cell-group inset>
      <van-cell title="分期方案" is-link @click="goToCalculator">
        <template #value>
          <van-icon name="balance-list-o" size="16px" />
          <text>分期计算器</text>
        </template>
      </van-cell>
    </van-cell-group>
    
    <view class="plans-grid">
      <van-card
        v-for="plan in plans"
        :key="plan.id"
        class="plan-card"
        @click="goToCalculator(plan.id)"
      >
        <template #title>
          <view class="plan-header">
            <text class="plan-name">{{ plan.name }}</text>
            <text class="plan-provider">提供商: {{ plan.provider }}</text>
          </view>
        </template>
        
        <template #desc>
          <view class="plan-details">
            <view class="detail-row">
              <text class="detail-label">利率范围</text>
              <text class="detail-value rate">{{ plan.interestRates }}</text>
            </view>
            <view class="detail-row">
              <text class="detail-label">可选期数</text>
              <text class="detail-value">{{ plan.periods }}期</text>
            </view>
            <view class="detail-row">
              <text class="detail-label">最低金额</text>
              <text class="detail-value">{{ formatMoney(plan.minAmount) }}</text>
            </view>
            <view class="detail-row">
              <text class="detail-label">最高金额</text>
              <text class="detail-value">{{ formatMoney(plan.maxAmount) }}</text>
            </view>
          </view>
        </template>
        
        <template #footer>
          <view class="plan-footer">
            <van-tag :type="plan.status === 'active' ? 'success' : 'default'" size="medium">
              {{ plan.status === 'active' ? '可用' : '不可用' }}
            </van-tag>
            <van-button size="small" round type="primary" @click.stop="goToCalculator(plan.id)">
              立即计算
            </van-button>
          </view>
        </template>
      </van-card>
      
      <van-empty v-if="plans.length === 0 && !loading" description="暂无分期方案" />
    </view>
    
    <van-loading v-if="loading" class="loading-overlay" />
  </view>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { showFailToast } from 'vant'

interface InstallmentPlan {
  id: number
  name: string
  provider: string
  interestRates: string
  periods: string
  minAmount: number
  maxAmount: number
  status: 'active' | 'inactive'
}

const loading = ref(false)
const plans = ref<InstallmentPlan[]>([])

const formatMoney = (amount: number) => {
  return new Intl.NumberFormat('zh-CN', {
    style: 'currency',
    currency: 'CNY'
  }).format(amount)
}

const goToCalculator = (planId?: number) => {
  const url = planId 
    ? `/pages/installment/calculator?planId=${planId}`
    : '/pages/installment/calculator'
  uni.navigateTo({ url })
}

const loadPlans = async () => {
  loading.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 500))
    plans.value = [
      {
        id: 1,
        name: '标准分期',
        provider: '平安银行',
        interestRates: '0.5% - 0.8%',
        periods: '3, 6, 12, 24',
        minAmount: 1000,
        maxAmount: 50000,
        status: 'active'
      },
      {
        id: 2,
        name: '低息分期',
        provider: '招商银行',
        interestRates: '0.3% - 0.5%',
        periods: '6, 12, 24',
        minAmount: 3000,
        maxAmount: 100000,
        status: 'active'
      },
      {
        id: 3,
        name: '灵活分期',
        provider: '工商银行',
        interestRates: '0.6% - 1.0%',
        periods: '3, 6, 9, 12, 18, 24',
        minAmount: 500,
        maxAmount: 30000,
        status: 'active'
      }
    ]
  } catch (error) {
    showFailToast('加载分期方案失败')
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadPlans()
})
</script>

<style scoped lang="scss">
.installment-plans {
  min-height: 100vh;
  background-color: #f7f8fa;
  padding: 16px;
}

.plans-grid {
  margin-top: 16px;
}

.plan-card {
  margin-bottom: 16px;
  border-radius: 12px;
  overflow: hidden;
}

.plan-header {
  margin-bottom: 12px;
}

.plan-name {
  font-size: 18px;
  font-weight: bold;
  color: #333333;
  display: block;
  margin-bottom: 4px;
}

.plan-provider {
  font-size: 14px;
  color: #666666;
  display: block;
}

.plan-details {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.detail-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 0;
  border-bottom: 1px solid #f0f0f0;
  
  &:last-child {
    border-bottom: none;
  }
}

.detail-label {
  font-size: 14px;
  color: #666666;
}

.detail-value {
  font-size: 14px;
  font-weight: 500;
  color: #333333;
  
  &.rate {
    font-weight: bold;
    color: #1989fa;
  }
}

.plan-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px solid #f0f0f0;
}

.loading-overlay {
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  z-index: 999;
}
</style>

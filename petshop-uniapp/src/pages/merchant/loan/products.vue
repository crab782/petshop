<template>
  <view class="loan-products">
    <view class="page-header">
      <text class="page-title">贷款产品</text>
      <text class="page-subtitle">选择适合您的贷款产品，助力业务发展</text>
    </view>

    <view class="filter-card">
      <van-cell-group inset>
        <van-field v-model="filterForm.amount" type="digit" label="申请金额" placeholder="请输入金额">
          <template #button>
            <text>元</text>
          </template>
        </van-field>
        <van-field v-model="filterForm.period" type="digit" label="申请期限" placeholder="请输入期限">
          <template #button>
            <text>月</text>
          </template>
        </van-field>
      </van-cell-group>
      <view class="filter-actions">
        <van-button type="primary" size="small" @click="searchProducts">查询可用产品</van-button>
        <van-button plain size="small" @click="resetFilter">重置</van-button>
      </view>
    </view>

    <view v-if="loading" class="loading-container">
      <van-loading size="48rpx" />
    </view>

    <view v-else-if="products.length === 0" class="empty-state">
      <van-empty description="暂无可用贷款产品" />
    </view>

    <view v-else class="product-list">
      <view v-for="item in products" :key="item.id" class="product-card">
        <view class="product-header">
          <text class="product-name">{{ item.name }}</text>
          <van-tag :type="item.status === 'active' ? 'success' : 'default'">
            {{ item.status === 'active' ? '可申请' : '已下架' }}
          </van-tag>
        </view>
        
        <view class="product-info">
          <view class="info-item">
            <text class="info-label">贷款额度</text>
            <text class="info-value">{{ formatMoney(item.minAmount) }} - {{ formatMoney(item.maxAmount) }}</text>
          </view>
          <view class="info-item">
            <text class="info-label">贷款期限</text>
            <text class="info-value">{{ item.minPeriod }} - {{ item.maxPeriod }} 个月</text>
          </view>
          <view class="info-item">
            <text class="info-label">年化利率</text>
            <text class="info-value rate">{{ (item.minInterestRate * 100).toFixed(2) }}% - {{ (item.maxInterestRate * 100).toFixed(2) }}%</text>
          </view>
        </view>

        <view v-if="item.requirement" class="product-requirement">
          <text>{{ item.requirement }}</text>
        </view>

        <view class="product-actions">
          <van-button type="primary" size="small" :disabled="item.status !== 'active'" @click="applyProduct(item)">
            立即申请
          </van-button>
          <van-button plain size="small" @click="showDetail(item)">查看详情</van-button>
        </view>
      </view>
    </view>

    <van-popup v-model:show="detailVisible" round position="bottom" style="height: 50%">
      <view class="detail-popup">
        <view class="popup-header">
          <text class="popup-title">产品详情</text>
          <van-icon name="cross" @click="detailVisible = false" />
        </view>
        <view v-if="currentProduct" class="popup-body">
          <view class="detail-row">
            <text class="detail-label">产品名称</text>
            <text class="detail-value">{{ currentProduct.name }}</text>
          </view>
          <view class="detail-row">
            <text class="detail-label">贷款额度</text>
            <text class="detail-value">{{ formatMoney(currentProduct.minAmount) }} - {{ formatMoney(currentProduct.maxAmount) }}</text>
          </view>
          <view class="detail-row">
            <text class="detail-label">贷款期限</text>
            <text class="detail-value">{{ currentProduct.minPeriod }} - {{ currentProduct.maxPeriod }} 个月</text>
          </view>
          <view class="detail-row">
            <text class="detail-label">年化利率</text>
            <text class="detail-value rate">{{ (currentProduct.minInterestRate * 100).toFixed(2) }}% - {{ (currentProduct.maxInterestRate * 100).toFixed(2) }}%</text>
          </view>
          <view v-if="currentProduct.requirement" class="detail-row">
            <text class="detail-label">申请条件</text>
            <text class="detail-value">{{ currentProduct.requirement }}</text>
          </view>
        </view>
      </view>
    </van-popup>
  </view>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'

interface LoanProduct {
  id: number
  name: string
  minAmount: number
  maxAmount: number
  minPeriod: number
  maxPeriod: number
  minInterestRate: number
  maxInterestRate: number
  requirement?: string
  status: string
}

const loading = ref(false)
const products = ref<LoanProduct[]>([])
const detailVisible = ref(false)
const currentProduct = ref<LoanProduct | null>(null)

const filterForm = ref({
  amount: '100000',
  period: '12'
})

const formatMoney = (amount: number) => {
  if (amount >= 10000) {
    return (amount / 10000).toFixed(0) + '万'
  }
  return amount.toLocaleString() + '元'
}

const loadProducts = async () => {
  loading.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 600))
    
    products.value = [
      { id: 1, name: '小微企业经营贷', minAmount: 50000, maxAmount: 500000, minPeriod: 6, maxPeriod: 36, minInterestRate: 0.05, maxInterestRate: 0.08, requirement: '营业执照满1年，有稳定经营流水', status: 'active' },
      { id: 2, name: '快速周转贷', minAmount: 10000, maxAmount: 100000, minPeriod: 3, maxPeriod: 12, minInterestRate: 0.06, maxInterestRate: 0.10, requirement: '营业执照满6个月', status: 'active' },
      { id: 3, name: '设备采购贷', minAmount: 100000, maxAmount: 1000000, minPeriod: 12, maxPeriod: 60, minInterestRate: 0.04, maxInterestRate: 0.07, requirement: '营业执照满2年，有设备采购合同', status: 'active' },
      { id: 4, name: '装修升级贷', minAmount: 50000, maxAmount: 300000, minPeriod: 6, maxPeriod: 24, minInterestRate: 0.055, maxInterestRate: 0.085, requirement: '营业执照满1年', status: 'inactive' }
    ]
  } catch (error) {
    console.error('加载贷款产品失败:', error)
    uni.showToast({ title: '加载贷款产品失败', icon: 'none' })
  } finally {
    loading.value = false
  }
}

const searchProducts = async () => {
  await loadProducts()
}

const resetFilter = () => {
  filterForm.value = { amount: '100000', period: '12' }
  loadProducts()
}

const applyProduct = (item: LoanProduct) => {
  uni.navigateTo({ url: `/pages/merchant/loan/apply?productId=${item.id}` })
}

const showDetail = (item: LoanProduct) => {
  currentProduct.value = item
  detailVisible.value = true
}

onMounted(() => {
  loadProducts()
})
</script>

<style scoped lang="scss">
.loan-products {
  min-height: 100vh;
  background: #f7f8fa;
  padding: 20rpx;
}

.page-header {
  margin-bottom: 20rpx;
}

.page-title {
  display: block;
  font-size: 36rpx;
  font-weight: 600;
  color: #333;
}

.page-subtitle {
  display: block;
  font-size: 26rpx;
  color: #999;
  margin-top: 8rpx;
}

.filter-card {
  background: #fff;
  border-radius: 16rpx;
  padding: 20rpx;
  margin-bottom: 20rpx;
}

.filter-actions {
  display: flex;
  gap: 20rpx;
  justify-content: center;
  margin-top: 20rpx;
}

.loading-container {
  display: flex;
  justify-content: center;
  padding: 100rpx 0;
}

.empty-state {
  padding: 100rpx 0;
}

.product-list {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

.product-card {
  background: #fff;
  border-radius: 16rpx;
  padding: 24rpx;
}

.product-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20rpx;
}

.product-name {
  font-size: 32rpx;
  font-weight: 600;
  color: #333;
}

.product-info {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
  margin-bottom: 20rpx;
}

.info-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-bottom: 16rpx;
  border-bottom: 1rpx dashed #f0f0f0;
}

.info-label {
  font-size: 26rpx;
  color: #999;
}

.info-value {
  font-size: 26rpx;
  font-weight: 500;
  color: #333;
  
  &.rate {
    color: #ee0a24;
  }
}

.product-requirement {
  background: #f7f8fa;
  border-radius: 8rpx;
  padding: 16rpx;
  margin-bottom: 20rpx;
  
  text {
    font-size: 24rpx;
    color: #666;
  }
}

.product-actions {
  display: flex;
  gap: 20rpx;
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
  
  &.rate {
    color: #ee0a24;
  }
}
</style>

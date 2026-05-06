<template>
  <view class="container">
    <scroll-view scroll-y class="scroll-container">
      <!-- 统计卡片 -->
      <view class="stats-section">
        <view class="stat-card">
          <text class="stat-label">总订单数</text>
          <text class="stat-value">{{ stats.totalOrders }}</text>
          <text class="stat-sub">今日：{{ stats.todayOrders }}</text>
        </view>
        <view class="stat-card">
          <text class="stat-label">总销售额</text>
          <text class="stat-value price">¥{{ stats.totalAmount.toLocaleString() }}</text>
          <text class="stat-sub">今日：¥{{ stats.todayAmount.toLocaleString() }}</text>
        </view>
        <view class="stat-card">
          <text class="stat-label">月销售额</text>
          <text class="stat-value price">¥{{ stats.monthAmount.toLocaleString() }}</text>
          <text class="stat-sub">订单：{{ stats.monthOrders }}</text>
        </view>
        <view class="stat-card">
          <text class="stat-label">客单价</text>
          <text class="stat-value">¥{{ stats.averageOrderValue.toFixed(2) }}</text>
          <text class="stat-sub">完成率：{{ stats.completionRate }}%</text>
        </view>
      </view>

      <!-- 销售趋势 -->
      <view class="chart-section">
        <view class="section-header">
          <text class="section-title">销售趋势</text>
          <picker :range="timeRangeOptions" range-key="label" :value="timeRangeIndex" @change="onTimeRangeChange">
            <view class="time-picker">
              <text>{{ timeRangeOptions[timeRangeIndex].label }}</text>
              <text class="arrow">›</text>
            </view>
          </picker>
        </view>
        <view class="chart-placeholder">
          <text>📈</text>
          <text>销售趋势图表区域</text>
          <text class="chart-tip">（实际项目中可使用 uCharts 等图表库）</text>
        </view>
      </view>

      <!-- 商品排行 -->
      <view class="ranking-section">
        <view class="section-header">
          <text class="section-title">商品销售排行</text>
        </view>
        <view class="ranking-list">
          <view v-for="item in productRanking" :key="item.productId" class="ranking-item">
            <view :class="['rank', item.rank <= 3 ? 'top' : '']">
              <text>{{ item.rank }}</text>
            </view>
            <view class="product-info">
              <text class="product-name">{{ item.productName }}</text>
              <view class="product-stats">
                <text>销量：{{ item.quantity }}</text>
                <text class="amount">销售额：¥{{ item.amount.toLocaleString() }}</text>
              </view>
            </view>
          </view>
        </view>
      </view>

      <!-- 客户分析 -->
      <view class="customer-section">
        <view class="section-header">
          <text class="section-title">客户分析</text>
        </view>
        <view class="customer-stats">
          <view class="customer-stat">
            <text class="customer-value">{{ customerAnalysis.totalCustomers }}</text>
            <text class="customer-label">总客户数</text>
          </view>
          <view class="customer-stat">
            <text class="customer-value">{{ customerAnalysis.newCustomers }}</text>
            <text class="customer-label">新客户</text>
          </view>
          <view class="customer-stat">
            <text class="customer-value">{{ customerAnalysis.repeatCustomers }}</text>
            <text class="customer-label">回头客</text>
          </view>
          <view class="customer-stat">
            <text class="customer-value">{{ customerAnalysis.vipCustomers }}</text>
            <text class="customer-label">VIP 客户</text>
          </view>
        </view>
        <view class="chart-placeholder">
          <text>🥧</text>
          <text>客户结构饼图区域</text>
        </view>
      </view>
    </scroll-view>
  </view>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { getSalesStats, getProductSalesRanking, getCustomerAnalysis } from '@/api/merchant-sales'
import type { SalesStats, ProductSalesRanking, CustomerAnalysis } from '@/api/merchant-sales'

const stats = ref<SalesStats>({
  totalOrders: 0,
  totalAmount: 0,
  todayOrders: 0,
  todayAmount: 0,
  monthOrders: 0,
  monthAmount: 0,
  averageOrderValue: 0,
  completionRate: 0
})

const productRanking = ref<ProductSalesRanking[]>([
  { productId: 1, productName: '猫粮 - 皇家成猫粮 2kg', quantity: 458, amount: 68700, rank: 1 },
  { productId: 2, productName: '狗粮 - 渴望鸡肉味 1kg', quantity: 389, amount: 38900, rank: 2 },
  { productId: 3, productName: '猫砂 - 豆腐猫砂 6L', quantity: 520, amount: 18200, rank: 3 },
  { productId: 4, productName: '宠物沐浴露 - 除臭杀菌', quantity: 286, amount: 24310, rank: 4 },
  { productId: 5, productName: '猫抓板 - 瓦楞纸', quantity: 358, amount: 8950, rank: 5 }
])

const customerAnalysis = ref<CustomerAnalysis>({
  totalCustomers: 1256,
  newCustomers: 358,
  repeatCustomers: 689,
  vipCustomers: 209,
  averageOrderValue: 285.6,
  customerValueData: []
})

const timeRangeOptions = ref([
  { value: 'week', label: '本周' },
  { value: 'month', label: '本月' },
  { value: 'quarter', label: '本季度' },
  { value: 'year', label: '本年' }
])
const timeRangeIndex = ref(1)

const onTimeRangeChange = (e: any) => {
  timeRangeIndex.value = e.detail.value
  // TODO: 根据时间范围重新加载数据
}

const loadStats = async () => {
  try {
    const data = await getSalesStats()
    stats.value = data
  } catch (error) {
    console.error('加载销售统计失败:', error)
  }
}

const loadRanking = async () => {
  try {
    // 实际项目中调用 API
    // const data = await getProductSalesRanking('month', 5)
    // productRanking.value = data
  } catch (error) {
    console.error('加载商品排行失败:', error)
  }
}

const loadCustomerAnalysis = async () => {
  try {
    // 实际项目中调用 API
    // const data = await getCustomerAnalysis()
    // customerAnalysis.value = data
  } catch (error) {
    console.error('加载客户分析失败:', error)
  }
}

onMounted(() => {
  loadStats()
  loadRanking()
  loadCustomerAnalysis()
})
</script>

<style scoped>
.container {
  min-height: 100vh;
  background-color: #f5f5f5;
}

.scroll-container {
  height: 100vh;
}

.stats-section {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 10px;
  padding: 15px;
  background-color: #fff;
}

.stat-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 15px;
  background-color: #f9f9f9;
  border-radius: 10px;
}

.stat-label {
  font-size: 12px;
  color: #999;
  margin-bottom: 8px;
}

.stat-value {
  font-size: 22px;
  font-weight: bold;
  color: #1989fa;
  margin-bottom: 5px;
}

.stat-value.price {
  color: #ff4d4f;
}

.stat-sub {
  font-size: 11px;
  color: #999;
}

.chart-section, .ranking-section, .customer-section {
  background-color: #fff;
  margin-top: 10px;
  padding: 15px;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
}

.section-title {
  font-size: 16px;
  font-weight: bold;
  color: #333;
}

.time-picker {
  display: flex;
  align-items: center;
  padding: 5px 12px;
  background-color: #f5f5f5;
  border-radius: 15px;
  font-size: 13px;
  color: #333;
}

.arrow {
  font-size: 14px;
  color: #999;
  margin-left: 5px;
}

.chart-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px 0;
  background-color: #f9f9f9;
  border-radius: 10px;
  color: #999;
}

.chart-placeholder text:first-child {
  font-size: 50px;
  margin-bottom: 10px;
}

.chart-tip {
  font-size: 12px;
  margin-top: 10px;
}

.ranking-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.ranking-item {
  display: flex;
  align-items: center;
  padding: 12px;
  background-color: #f9f9f9;
  border-radius: 8px;
}

.rank {
  width: 30px;
  height: 30px;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #f0f0f0;
  border-radius: 50%;
  font-size: 14px;
  font-weight: bold;
  color: #666;
  margin-right: 12px;
}

.rank.top {
  background-color: #ff6b6b;
  color: #fff;
}

.product-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.product-name {
  font-size: 14px;
  color: #333;
  font-weight: bold;
}

.product-stats {
  display: flex;
  gap: 15px;
  font-size: 12px;
  color: #999;
}

.product-stats .amount {
  color: #ff4d4f;
  font-weight: bold;
}

.customer-stats {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 10px;
  margin-bottom: 15px;
}

.customer-stat {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 12px;
  background-color: #f9f9f9;
  border-radius: 8px;
}

.customer-value {
  font-size: 20px;
  font-weight: bold;
  color: #1989fa;
  margin-bottom: 5px;
}

.customer-label {
  font-size: 11px;
  color: #999;
}
</style>

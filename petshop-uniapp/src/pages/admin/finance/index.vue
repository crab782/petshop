<template>
  <view class="finance-page">
    <view class="stats-cards">
      <view
        v-for="(card, index) in statsCards"
        :key="index"
        class="stat-card"
        @click="handleCardClick(card.path)"
      >
        <view :class="['stat-icon', card.bg]">
          <text class="icon-text">{{ card.iconText }}</text>
        </view>
        <view class="stat-info">
          <text class="stat-value">{{ card.value }}</text>
          <text class="stat-title">{{ card.title }}</text>
          <text class="stat-subtitle">{{ card.subtitle }}</text>
        </view>
      </view>
    </view>

    <view v-if="pendingItems.length > 0" class="pending-section">
      <view class="section-header">
        <text class="section-title">待处理事项</text>
      </view>
      <view
        v-for="(item, index) in pendingItems"
        :key="index"
        class="pending-item"
        @click="handlePendingClick(item.path)"
      >
        <view :class="['pending-icon', item.bg]">
          <text class="icon-text">🔔</text>
        </view>
        <view class="pending-info">
          <text class="pending-title">{{ item.title }}</text>
          <text class="pending-count">{{ item.count }} 条待处理</text>
        </view>
        <van-tag :type="item.type === 'risk' ? 'danger' : 'warning'">待处理</van-tag>
      </view>
    </view>

    <view class="chart-section">
      <view class="section-header">
        <text class="section-title">业务趋势</text>
      </view>
      <view class="chart-tabs">
        <view
          v-for="(tab, index) in chartTabs"
          :key="index"
          :class="['chart-tab', { active: activeTab === tab.key }]"
          @click="activeTab = tab.key"
        >
          <text>{{ tab.label }}</text>
        </view>
      </view>
      <view class="chart-container">
        <qiun-ucharts
          type="line"
          :opts="chartOpts"
          :chartData="chartData"
          :canvas2d="true"
        />
      </view>
    </view>

    <view class="quick-actions">
      <view class="section-header">
        <text class="section-title">快捷操作</text>
      </view>
      <van-grid :column-num="2" :gutter="10">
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
  </view>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'

const loading = ref(false)

const statsCards = ref([
  { title: '保险业务', value: '0', subtitle: '待处理理赔: 0', iconText: '🛡️', bg: 'bg-blue', path: '/pages/admin/finance/insurance-products' },
  { title: '分期业务', value: '0', subtitle: '逾期率: 0%', iconText: '💳', bg: 'bg-green', path: '/pages/admin/finance/installment-plans' },
  { title: '商户贷款', value: '0', subtitle: '逾期率: 0%', iconText: '🏦', bg: 'bg-orange', path: '/pages/admin/finance/loan-products' },
  { title: '风控管理', value: '0', subtitle: '高风险用户: 0', iconText: '📊', bg: 'bg-red', path: '/pages/admin/finance/risk-dashboard' }
])

const pendingItems = ref<any[]>([])

const chartTabs = [
  { key: 'insurance', label: '保险业务' },
  { key: 'installment', label: '分期业务' },
  { key: 'loan', label: '贷款业务' }
]

const activeTab = ref('insurance')

const chartData = ref({
  categories: ['1月', '2月', '3月', '4月', '5月', '6月'],
  series: [
    {
      name: '新增数量',
      data: [35, 36, 31, 33, 13, 34]
    }
  ]
})

const chartOpts = ref({
  color: ['#1989fa'],
  padding: [15, 15, 0, 5],
  legend: {},
  xAxis: {
    disableGrid: true
  },
  yAxis: {
    data: [{ min: 0 }]
  },
  extra: {
    line: {
      type: 'curve',
      width: 2,
      activeType: 'hollow'
    }
  }
})

const quickActions = [
  { title: '保险产品管理', iconText: '🛡️', bg: 'bg-blue', path: '/pages/admin/finance/insurance-products' },
  { title: '分期方案管理', iconText: '💳', bg: 'bg-green', path: '/pages/admin/finance/installment-plans' },
  { title: '贷款产品管理', iconText: '🏦', bg: 'bg-orange', path: '/pages/admin/finance/loan-products' },
  { title: '风控看板', iconText: '📊', bg: 'bg-red', path: '/pages/admin/finance/risk-dashboard' }
]

const fetchData = async () => {
  loading.value = true
  try {
    const res = await uni.request({
      url: '/api/admin/finance/overview',
      method: 'GET'
    })
    const data = res.data as any
    if (data) {
      statsCards.value[0].value = data.insurance?.totalPolicies?.toString() || '0'
      statsCards.value[0].subtitle = `待处理理赔: ${data.insurance?.pendingClaims || 0}`
      
      statsCards.value[1].value = data.installment?.totalOrders?.toString() || '0'
      statsCards.value[1].subtitle = `逾期率: ${data.installment?.overdueRate?.toFixed(2) || 0}%`
      
      statsCards.value[2].value = data.loan?.totalLoans?.toString() || '0'
      statsCards.value[2].subtitle = `逾期率: ${data.loan?.overdueRate?.toFixed(2) || 0}%`
      
      statsCards.value[3].value = data.risk?.avgCreditScore?.toString() || '0'
      statsCards.value[3].subtitle = `高风险用户: ${data.risk?.highRiskCount || 0}`

      if (data.insurance?.pendingClaims > 0) {
        pendingItems.value.push({
          title: '待处理理赔申请',
          count: data.insurance.pendingClaims,
          type: 'claim',
          bg: 'bg-blue',
          path: '/pages/admin/finance/claim-audit'
        })
      }

      if (data.risk?.highRiskCount > 0) {
        pendingItems.value.push({
          title: '高风险用户预警',
          count: data.risk.highRiskCount,
          type: 'risk',
          bg: 'bg-red',
          path: '/pages/admin/finance/risk-dashboard'
        })
      }
    }
  } catch (error) {
    console.error('Error fetching finance data:', error)
  } finally {
    loading.value = false
  }
}

const handleCardClick = (path: string) => {
  uni.navigateTo({ url: path })
}

const handlePendingClick = (path: string) => {
  uni.navigateTo({ url: path })
}

const handleQuickAction = (action: any) => {
  uni.navigateTo({ url: action.path })
}

onMounted(() => {
  fetchData()
})
</script>

<style lang="scss" scoped>
.finance-page {
  min-height: 100vh;
  background: #f7f8fa;
  padding-bottom: 120rpx;
}

.stats-cards {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 20rpx;
  padding: 20rpx;

  .stat-card {
    background: #fff;
    border-radius: 16rpx;
    padding: 24rpx;
    display: flex;
    gap: 16rpx;

    .stat-icon {
      width: 80rpx;
      height: 80rpx;
      border-radius: 16rpx;
      display: flex;
      align-items: center;
      justify-content: center;

      .icon-text {
        font-size: 36rpx;
      }
    }

    .stat-info {
      flex: 1;
      display: flex;
      flex-direction: column;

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
}

.pending-section {
  margin: 20rpx;
  background: #fff;
  border-radius: 16rpx;
  overflow: hidden;

  .pending-item {
    display: flex;
    align-items: center;
    gap: 16rpx;
    padding: 24rpx;
    border-bottom: 1rpx solid #f0f0f0;

    &:last-child {
      border-bottom: none;
    }

    .pending-icon {
      width: 60rpx;
      height: 60rpx;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;

      .icon-text {
        font-size: 28rpx;
      }
    }

    .pending-info {
      flex: 1;

      .pending-title {
        display: block;
        font-size: 28rpx;
        color: #333;
        margin-bottom: 4rpx;
      }

      .pending-count {
        display: block;
        font-size: 24rpx;
        color: #999;
      }
    }
  }
}

.chart-section {
  margin: 20rpx;
  background: #fff;
  border-radius: 16rpx;
  overflow: hidden;

  .chart-tabs {
    display: flex;
    border-bottom: 1rpx solid #f0f0f0;

    .chart-tab {
      flex: 1;
      text-align: center;
      padding: 20rpx 0;
      font-size: 28rpx;
      color: #666;

      &.active {
        color: #1989fa;
        border-bottom: 2rpx solid #1989fa;
      }
    }
  }

  .chart-container {
    padding: 20rpx;
    height: 400rpx;
  }
}

.quick-actions {
  margin: 20rpx;
  background: #fff;
  border-radius: 16rpx;
  overflow: hidden;

  .action-icon {
    width: 60rpx;
    height: 60rpx;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    margin: 0 auto 8rpx;

    .icon-text {
      font-size: 28rpx;
    }
  }

  .action-text {
    font-size: 24rpx;
    color: #666;
  }
}

.section-header {
  padding: 24rpx;
  border-bottom: 1rpx solid #f0f0f0;

  .section-title {
    font-size: 28rpx;
    font-weight: bold;
    color: #333;
  }
}

.bg-blue { background: rgba(24, 144, 255, 0.1); }
.bg-green { background: rgba(82, 196, 26, 0.1); }
.bg-orange { background: rgba(250, 173, 20, 0.1); }
.bg-red { background: rgba(255, 77, 79, 0.1); }
</style>

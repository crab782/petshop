<template>
  <view class="risk-dashboard-page">
    <view class="stats-cards">
      <view
        v-for="(card, index) in statsCards"
        :key="index"
        class="stat-card"
      >
        <view :class="['stat-icon', card.bg]">
          <text class="icon-text">{{ card.iconText }}</text>
        </view>
        <view class="stat-info">
          <text class="stat-value">{{ card.value }}</text>
          <text class="stat-title">{{ card.title }}</text>
        </view>
      </view>
    </view>

    <view class="chart-section">
      <view class="section-header">
        <text class="section-title">风险等级分布</text>
      </view>
      <view class="chart-container">
        <qiun-ucharts
          type="pie"
          :opts="pieChartOpts"
          :chartData="pieChartData"
          :canvas2d="true"
        />
      </view>
    </view>

    <view class="chart-section">
      <view class="section-header">
        <text class="section-title">风险趋势</text>
      </view>
      <view class="chart-container">
        <qiun-ucharts
          type="line"
          :opts="lineChartOpts"
          :chartData="lineChartData"
          :canvas2d="true"
        />
      </view>
    </view>

    <view class="high-risk-section">
      <view class="section-header">
        <text class="section-title">高风险用户预警</text>
        <text class="section-more" @click="goToRiskUsers">查看全部</text>
      </view>
      <view
        v-for="user in highRiskUsers"
        :key="user.id"
        class="risk-user-item"
        @click="goToUserDetail(user.id)"
      >
        <view class="user-info">
          <text class="user-name">{{ user.name }}</text>
          <text class="user-risk">风险评分: {{ user.riskScore }}</text>
        </view>
        <van-tag type="danger">{{ user.riskLevel }}</van-tag>
      </view>
      <van-empty v-if="highRiskUsers.length === 0" description="暂无高风险用户" />
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'

const statsCards = ref([
  { title: '平均信用分', value: '0', iconText: '📊', bg: 'bg-blue' },
  { title: '高风险用户', value: '0', iconText: '⚠️', bg: 'bg-red' },
  { title: '中风险用户', value: '0', iconText: '🔶', bg: 'bg-orange' },
  { title: '低风险用户', value: '0', iconText: '✅', bg: 'bg-green' }
])

const highRiskUsers = ref<any[]>([])

const pieChartData = ref({
  series: [
    {
      data: [
        { name: '低风险', value: 50, color: '#52c41a' },
        { name: '中风险', value: 30, color: '#faad14' },
        { name: '高风险', value: 15, color: '#ff4d4f' },
        { name: '极高风险', value: 5, color: '#909399' }
      ]
    }
  ]
})

const pieChartOpts = ref({
  color: ['#52c41a', '#faad14', '#ff4d4f', '#909399'],
  padding: [5, 5, 5, 5],
  legend: {
    show: true,
    position: 'right'
  },
  extra: {
    pie: {
      activeOpacity: 0.5,
      activeRadius: 10,
      offsetAngle: 0,
      labelWidth: 15,
      ringWidth: 30,
      border: true,
      borderWidth: 2,
      borderColor: '#FFFFFF'
    }
  }
})

const lineChartData = ref({
  categories: ['1月', '2月', '3月', '4月', '5月', '6月'],
  series: [
    {
      name: '高风险用户数',
      data: [12, 15, 10, 18, 14, 16]
    }
  ]
})

const lineChartOpts = ref({
  color: ['#ff4d4f'],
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

const fetchData = async () => {
  try {
    const res = await uni.request({
      url: '/api/admin/finance/risk-stats',
      method: 'GET'
    })
    const data = res.data as any
    if (data) {
      statsCards.value[0].value = data.avgCreditScore?.toString() || '0'
      statsCards.value[1].value = data.highRiskCount?.toString() || '0'
      statsCards.value[2].value = data.mediumRiskCount?.toString() || '0'
      statsCards.value[3].value = data.lowRiskCount?.toString() || '0'

      highRiskUsers.value = (data.highRiskUsers || []).map((user: any) => ({
        id: user.id,
        name: user.name,
        riskScore: user.riskScore,
        riskLevel: user.riskLevel || '高风险'
      }))

      if (data.riskDistribution) {
        pieChartData.value.series[0].data = [
          { name: '低风险', value: data.riskDistribution.low || 0, color: '#52c41a' },
          { name: '中风险', value: data.riskDistribution.medium || 0, color: '#faad14' },
          { name: '高风险', value: data.riskDistribution.high || 0, color: '#ff4d4f' },
          { name: '极高风险', value: data.riskDistribution.veryHigh || 0, color: '#909399' }
        ]
      }
    }
  } catch (error) {
    console.error('Error fetching risk data:', error)
  }
}

const goToRiskUsers = () => {
  uni.navigateTo({ url: '/pages/admin/finance/risk-users' })
}

const goToUserDetail = (id: number) => {
  uni.navigateTo({ url: `/pages/admin/users/detail?id=${id}` })
}

onMounted(() => {
  fetchData()
})
</script>

<style lang="scss" scoped>
.risk-dashboard-page {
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
    }
  }
}

.chart-section {
  margin: 20rpx;
  background: #fff;
  border-radius: 16rpx;
  overflow: hidden;

  .chart-container {
    padding: 20rpx;
    height: 400rpx;
  }
}

.high-risk-section {
  margin: 20rpx;
  background: #fff;
  border-radius: 16rpx;
  overflow: hidden;

  .risk-user-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 24rpx;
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

      .user-risk {
        display: block;
        font-size: 24rpx;
        color: #999;
      }
    }
  }
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 24rpx;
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

.bg-blue { background: rgba(24, 144, 255, 0.1); }
.bg-green { background: rgba(82, 196, 26, 0.1); }
.bg-orange { background: rgba(250, 173, 20, 0.1); }
.bg-red { background: rgba(255, 77, 79, 0.1); }
</style>

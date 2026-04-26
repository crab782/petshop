<template>
  <div class="bi-dashboard">
    <el-row :gutter="20">
      <!-- 核心指标卡片 -->
      <el-col :span="6">
        <el-card shadow="hover">
          <template #header>
            <div class="card-header">
              <span>今日营收</span>
              <el-tag type="success">实时</el-tag>
            </div>
          </template>
          <div class="metric-value">
            ¥ {{ formatNumber(metrics.todayRevenue) }}
          </div>
          <div class="metric-trend" :class="getTrendClass(metrics.revenueTrend)">
            <el-icon><ArrowUp v-if="metrics.revenueTrend > 0" /><ArrowDown v-else /></el-icon>
            {{ Math.abs(metrics.revenueTrend || 0) }}%
          </div>
        </el-card>
      </el-col>

      <el-col :span="6">
        <el-card shadow="hover">
          <template #header>
            <div class="card-header">
              <span>今日预约</span>
              <el-tag type="warning">实时</el-tag>
            </div>
          </template>
          <div class="metric-value">
            {{ metrics.todayAppointments }} 单
          </div>
          <div class="metric-trend" :class="getTrendClass(metrics.appointmentTrend)">
            <el-icon><ArrowUp v-if="metrics.appointmentTrend > 0" /><ArrowDown v-else /></el-icon>
            {{ Math.abs(metrics.appointmentTrend || 0) }}%
          </div>
        </el-card>
      </el-col>

      <el-col :span="6">
        <el-card shadow="hover">
          <template #header>
            <div class="card-header">
              <span>今日订单</span>
              <el-tag type="primary">实时</el-tag>
            </div>
          </template>
          <div class="metric-value">
            {{ metrics.todayOrders }} 单
          </div>
          <div class="metric-trend" :class="getTrendClass(metrics.orderTrend)">
            <el-icon><ArrowUp v-if="metrics.orderTrend > 0" /><ArrowDown v-else /></el-icon>
            {{ Math.abs(metrics.orderTrend || 0) }}%
          </div>
        </el-card>
      </el-col>

      <el-col :span="6">
        <el-card shadow="hover">
          <template #header>
            <div class="card-header">
              <span>总用户数</span>
              <el-tag type="info">累计</el-tag>
            </div>
          </template>
          <div class="metric-value">
            {{ formatNumber(metrics.totalUsers) }}
          </div>
          <div class="metric-sub">
            商家数：{{ formatNumber(metrics.totalMerchants) }}
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 警报信息 -->
    <el-row :gutter="20" style="margin-top: 20px;" v-if="alerts.length > 0">
      <el-col :span="24">
        <el-alert
          v-for="alert in alerts"
          :key="alert.id"
          :title="alert.title"
          :type="getAlertType(alert.alertLevel)"
          :description="alert.message"
          :closable="true"
          show-icon
          style="margin-bottom: 10px;"
        />
      </el-col>
    </el-row>

    <!-- 区域分布图表 -->
    <el-row :gutter="20" style="margin-top: 20px;">
      <el-col :span="12">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>区域分布</span>
              <el-tag size="small">每 10 秒更新</el-tag>
            </div>
          </template>
          <div ref="regionChartRef" style="height: 300px;"></div>
        </el-card>
      </el-col>

      <!-- 商家排行榜 -->
      <el-col :span="12">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>商家排行榜 TOP 10</span>
              <el-tag size="small">每 30 秒更新</el-tag>
            </div>
          </template>
          <el-table :data="ranking" style="width: 100%" height="300">
            <el-table-column type="index" width="50" label="排名" />
            <el-table-column prop="merchantName" label="商家名称" />
            <el-table-column prop="orderCount" label="订单数" sortable />
            <el-table-column prop="revenue" label="营收" sortable>
              <template #default="{ row }">
                ¥ {{ formatNumber(row.revenue) }}
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>
    </el-row>

    <!-- 连接状态 -->
    <el-row style="margin-top: 20px;">
      <el-col :span="24">
        <div class="connection-status">
          <el-tag :type="connected ? 'success' : 'danger'" size="small">
            <el-icon class="status-icon">
              <Connection v-if="connected" /><Disconnected v-else />
            </el-icon>
            {{ connected ? '已连接' : '未连接' }}
          </el-tag>
          <span class="last-update">
            最后更新：{{ lastUpdateTime }}
          </span>
        </div>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, onUnmounted, computed } from 'vue';
import { ElMessage } from 'element-plus';
import { ArrowUp, ArrowDown, Connection, Disconnected } from '@element-plus/icons-vue';
import * as echarts from 'echarts';
import biWebSocketClient from '@/utils/bi-websocket';

// 状态
const connected = ref(false);
const lastUpdateTime = ref('-');
const metrics = reactive({
  timestamp: '-',
  totalUsers: 0,
  totalMerchants: 0,
  todayAppointments: 0,
  todayOrders: 0,
  todayRevenue: 0,
  appointmentRevenue: 0,
  productRevenue: 0,
  revenueTrend: 0,
  appointmentTrend: 0,
  orderTrend: 0
});

const alerts = reactive([]);
const regionData = ref({});
const ranking = ref([]);
const regionChartRef = ref(null);
let regionChart = null;

// 订阅 ID
const subscriptions = {
  metrics: null,
  alerts: null,
  regionData: null,
  ranking: null
};

// 格式化数字
const formatNumber = (num) => {
  return new Intl.NumberFormat('zh-CN').format(num);
};

// 获取趋势样式
const getTrendClass = (trend) => {
  if (trend > 0) return 'trend-up';
  if (trend < 0) return 'trend-down';
  return '';
};

// 获取警报类型
const getAlertType = (level) => {
  switch (level) {
    case 'CRITICAL': return 'error';
    case 'WARNING': return 'warning';
    case 'INFO': return 'info';
    default: return 'info';
  }
};

// 初始化区域图表
const initRegionChart = () => {
  if (!regionChartRef.value) return;
  
  regionChart = echarts.init(regionChartRef.value);
  
  const option = {
    tooltip: {
      trigger: 'item',
      formatter: '{b}: {c} ({d}%)'
    },
    legend: {
      orient: 'vertical',
      left: 'left'
    },
    series: [
      {
        name: '区域分布',
        type: 'pie',
        radius: '50%',
        data: [],
        emphasis: {
          itemStyle: {
            shadowBlur: 10,
            shadowOffsetX: 0,
            shadowColor: 'rgba(0, 0, 0, 0.5)'
          }
        }
      }
    ]
  };
  
  regionChart.setOption(option);
};

// 更新区域图表
const updateRegionChart = (data) => {
  if (!regionChart) return;
  
  const chartData = Object.entries(data.regionDistribution || {}).map(([name, value]) => ({
    name,
    value
  }));
  
  regionChart.setOption({
    series: [{
      data: chartData
    }]
  });
};

// 连接 WebSocket
const connectWebSocket = async () => {
  try {
    const token = localStorage.getItem('token');
    if (!token) {
      ElMessage.warning('请先登录');
      return;
    }

    await biWebSocketClient.connect(token);
    connected.value = true;
    
    // 订阅消息
    subscribeMessages();
    
    ElMessage.success('已连接到实时数据推送');
  } catch (error) {
    console.error('连接 WebSocket 失败:', error);
    ElMessage.error('连接实时数据推送失败');
  }
};

// 订阅消息
const subscribeMessages = () => {
  // 订阅核心指标
  subscriptions.metrics = biWebSocketClient.subscribeMetrics((data) => {
    Object.assign(metrics, data.data);
    lastUpdateTime.value = new Date().toLocaleTimeString();
  });

  // 订阅警报
  subscriptions.alerts = biWebSocketClient.subscribeAlerts((data) => {
    alerts.unshift(data.data);
    // 限制警报数量
    if (alerts.length > 5) {
      alerts.pop();
    }
    
    // 显示通知
    if (data.data.alertLevel === 'CRITICAL') {
      ElNotification({
        title: data.data.title,
        message: data.data.message,
        type: 'error',
        duration: 5000
      });
    }
  });

  // 订阅区域数据
  subscriptions.regionData = biWebSocketClient.subscribeRegionData((data) => {
    regionData.value = data.data;
    updateRegionChart(data.data);
  });

  // 订阅排行榜
  subscriptions.ranking = biWebSocketClient.subscribeRanking((data) => {
    ranking.value = data.data || [];
  });
};

// 断开连接
const disconnectWebSocket = () => {
  biWebSocketClient.unsubscribeAll();
  biWebSocketClient.disconnect();
  connected.value = false;
};

// 生命周期
onMounted(() => {
  connectWebSocket();
  initRegionChart();
  
  // 窗口大小变化时重新渲染图表
  window.addEventListener('resize', () => {
    regionChart?.resize();
  });
});

onUnmounted(() => {
  disconnectWebSocket();
  regionChart?.dispose();
});
</script>

<style scoped lang="scss">
.bi-dashboard {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.metric-value {
  font-size: 28px;
  font-weight: bold;
  color: #303133;
  margin: 10px 0;
}

.metric-trend {
  display: flex;
  align-items: center;
  font-size: 14px;
  
  &.trend-up {
    color: #f56c6c;
  }
  
  &.trend-down {
    color: #67c23a;
  }
}

.metric-sub {
  font-size: 12px;
  color: #909399;
  margin-top: 5px;
}

.connection-status {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 20px;
  background: #f5f7fa;
  border-radius: 4px;
  
  .status-icon {
    margin-right: 5px;
  }
  
  .last-update {
    font-size: 12px;
    color: #909399;
  }
}
</style>

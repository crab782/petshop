<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import * as echarts from 'echarts'
import type { ECharts } from 'echarts'
import {
  getFinanceOverview,
  getInsuranceStats,
  getInstallmentStats,
  getLoanStats,
  getRiskStats,
  type FinanceOverview,
  type InsuranceStats,
  type InstallmentStats,
  type LoanStats,
  type RiskStats
} from '@/api/finance'

const router = useRouter()
const loading = ref(false)
const overview = ref<FinanceOverview | null>(null)
const insuranceStats = ref<InsuranceStats | null>(null)
const installmentStats = ref<InstallmentStats | null>(null)
const loanStats = ref<LoanStats | null>(null)
const riskStats = ref<RiskStats | null>(null)

let insuranceChart: ECharts | null = null
let installmentChart: ECharts | null = null
let loanChart: ECharts | null = null
let riskChart: ECharts | null = null

const statsCards = computed(() => {
  if (!overview.value) return []
  return [
    {
      title: '保险业务',
      value: overview.value.insurance.totalPolicies,
      subtitle: `待处理理赔: ${overview.value.insurance.pendingClaims}`,
      icon: 'fa-shield-alt',
      color: '#409EFF',
      path: '/admin/finance/insurance-products'
    },
    {
      title: '分期业务',
      value: overview.value.installment.totalOrders,
      subtitle: `逾期率: ${overview.value.installment.overdueRate.toFixed(2)}%`,
      icon: 'fa-credit-card',
      color: '#67C23A',
      path: '/admin/finance/installment-plans'
    },
    {
      title: '商户贷款',
      value: overview.value.loan.totalLoans,
      subtitle: `逾期率: ${overview.value.loan.overdueRate.toFixed(2)}%`,
      icon: 'fa-hand-holding-usd',
      color: '#E6A23C',
      path: '/admin/finance/merchant-loan-products'
    },
    {
      title: '风控管理',
      value: overview.value.risk.avgCreditScore,
      subtitle: `高风险用户: ${overview.value.risk.highRiskCount}`,
      icon: 'fa-exclamation-triangle',
      color: '#F56C6C',
      path: '/admin/finance/risk-dashboard'
    }
  ]
})

const pendingItems = computed(() => {
  const items: Array<{ title: string; count: number; type: string; path: string }> = []
  
  if (overview.value) {
    if (overview.value.insurance.pendingClaims > 0) {
      items.push({
        title: '待处理理赔申请',
        count: overview.value.insurance.pendingClaims,
        type: 'claim',
        path: '/admin/finance/claim-audit'
      })
    }
    
    const pendingLoans = loanStats.value?.byStatus.find(s => s.status === 'pending')?.count || 0
    if (pendingLoans > 0) {
      items.push({
        title: '待审核贷款申请',
        count: pendingLoans,
        type: 'loan',
        path: '/admin/finance/loan-audit'
      })
    }
    
    if (overview.value.risk.highRiskCount > 0) {
      items.push({
        title: '高风险用户预警',
        count: overview.value.risk.highRiskCount,
        type: 'risk',
        path: '/admin/finance/risk-dashboard'
      })
    }
  }
  
  return items
})

const fetchData = async () => {
  loading.value = true
  try {
    const [overviewData, insuranceData, installmentData, loanData, riskData] = await Promise.all([
      getFinanceOverview(),
      getInsuranceStats(),
      getInstallmentStats(),
      getLoanStats(),
      getRiskStats()
    ])
    
    overview.value = overviewData
    insuranceStats.value = insuranceData
    installmentStats.value = installmentData
    loanStats.value = loanData
    riskStats.value = riskData
    
    setTimeout(() => {
      initCharts()
    }, 100)
  } catch (error) {
    ElMessage.error('获取数据失败')
    console.error('Error fetching finance data:', error)
  } finally {
    loading.value = false
  }
}

const initCharts = () => {
  initInsuranceChart()
  initInstallmentChart()
  initLoanChart()
  initRiskChart()
}

const initInsuranceChart = () => {
  const chartDom = document.getElementById('insurance-chart')
  if (!chartDom || !insuranceStats.value) return
  
  if (insuranceChart) {
    insuranceChart.dispose()
  }
  
  insuranceChart = echarts.init(chartDom)
  
  const option = {
    title: {
      text: '保险业务趋势',
      left: 'center',
      textStyle: { fontSize: 14 }
    },
    tooltip: {
      trigger: 'axis'
    },
    xAxis: {
      type: 'category',
      data: insuranceStats.value.monthlyTrend.map(t => t.month)
    },
    yAxis: {
      type: 'value'
    },
    series: [
      {
        name: '新增保单',
        type: 'line',
        smooth: true,
        data: insuranceStats.value.monthlyTrend.map(t => t.count),
        itemStyle: { color: '#409EFF' },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(64, 158, 255, 0.3)' },
            { offset: 1, color: 'rgba(64, 158, 255, 0.1)' }
          ])
        }
      }
    ]
  }
  
  insuranceChart.setOption(option)
}

const initInstallmentChart = () => {
  const chartDom = document.getElementById('installment-chart')
  if (!chartDom || !installmentStats.value) return
  
  if (installmentChart) {
    installmentChart.dispose()
  }
  
  installmentChart = echarts.init(chartDom)
  
  const option = {
    title: {
      text: '分期业务趋势',
      left: 'center',
      textStyle: { fontSize: 14 }
    },
    tooltip: {
      trigger: 'axis'
    },
    xAxis: {
      type: 'category',
      data: installmentStats.value.monthlyTrend.map(t => t.month)
    },
    yAxis: {
      type: 'value'
    },
    series: [
      {
        name: '新增分期',
        type: 'bar',
        data: installmentStats.value.monthlyTrend.map(t => t.count),
        itemStyle: { color: '#67C23A' }
      }
    ]
  }
  
  installmentChart.setOption(option)
}

const initLoanChart = () => {
  const chartDom = document.getElementById('loan-chart')
  if (!chartDom || !loanStats.value) return
  
  if (loanChart) {
    loanChart.dispose()
  }
  
  loanChart = echarts.init(chartDom)
  
  const option = {
    title: {
      text: '贷款业务趋势',
      left: 'center',
      textStyle: { fontSize: 14 }
    },
    tooltip: {
      trigger: 'axis'
    },
    xAxis: {
      type: 'category',
      data: loanStats.value.monthlyTrend.map(t => t.month)
    },
    yAxis: {
      type: 'value'
    },
    series: [
      {
        name: '放款数量',
        type: 'line',
        smooth: true,
        data: loanStats.value.monthlyTrend.map(t => t.count),
        itemStyle: { color: '#E6A23C' },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(230, 162, 60, 0.3)' },
            { offset: 1, color: 'rgba(230, 162, 60, 0.1)' }
          ])
        }
      }
    ]
  }
  
  loanChart.setOption(option)
}

const initRiskChart = () => {
  const chartDom = document.getElementById('risk-chart')
  if (!chartDom || !riskStats.value) return
  
  if (riskChart) {
    riskChart.dispose()
  }
  
  riskChart = echarts.init(chartDom)
  
  const option = {
    title: {
      text: '风险等级分布',
      left: 'center',
      textStyle: { fontSize: 14 }
    },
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
        type: 'pie',
        radius: ['40%', '70%'],
        avoidLabelOverlap: false,
        itemStyle: {
          borderRadius: 10,
          borderColor: '#fff',
          borderWidth: 2
        },
        label: {
          show: false,
          position: 'center'
        },
        emphasis: {
          label: {
            show: true,
            fontSize: 16,
            fontWeight: 'bold'
          }
        },
        labelLine: {
          show: false
        },
        data: [
          { value: riskStats.value.byRiskLevel.find(r => r.level === 'low')?.count || 0, name: '低风险', itemStyle: { color: '#67C23A' } },
          { value: riskStats.value.byRiskLevel.find(r => r.level === 'medium')?.count || 0, name: '中风险', itemStyle: { color: '#E6A23C' } },
          { value: riskStats.value.byRiskLevel.find(r => r.level === 'high')?.count || 0, name: '高风险', itemStyle: { color: '#F56C6C' } },
          { value: riskStats.value.byRiskLevel.find(r => r.level === 'very_high')?.count || 0, name: '极高风险', itemStyle: { color: '#909399' } }
        ]
      }
    ]
  }
  
  riskChart.setOption(option)
}

const handleCardClick = (path: string) => {
  router.push(path)
}

const handlePendingClick = (path: string) => {
  router.push(path)
}

const handleResize = () => {
  insuranceChart?.resize()
  installmentChart?.resize()
  loanChart?.resize()
  riskChart?.resize()
}

onMounted(() => {
  fetchData()
  window.addEventListener('resize', handleResize)
})
</script>

<template>
  <div class="finance-overview" v-loading="loading">
    <div class="page-header">
      <h1 class="page-title">金融管理概览</h1>
      <p class="page-subtitle">平台金融业务数据统计与分析</p>
    </div>

    <div class="stats-section">
      <el-row :gutter="20">
        <el-col :xs="24" :sm="12" :md="6" v-for="(card, index) in statsCards" :key="index">
          <el-card shadow="hover" class="stat-card" @click="handleCardClick(card.path)">
            <div class="stat-content">
              <div class="stat-icon" :style="{ backgroundColor: card.color + '20' }">
                <i :class="['fa', card.icon]" :style="{ color: card.color }"></i>
              </div>
              <div class="stat-info">
                <div class="stat-value">{{ card.value }}</div>
                <div class="stat-title">{{ card.title }}</div>
                <div class="stat-subtitle">{{ card.subtitle }}</div>
              </div>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </div>

    <div class="pending-section" v-if="pendingItems.length > 0">
      <el-card shadow="hover">
        <template #header>
          <div class="section-header">
            <span class="section-title">待处理事项</span>
          </div>
        </template>
        <div class="pending-list">
          <div
            v-for="(item, index) in pendingItems"
            :key="index"
            class="pending-item"
            @click="handlePendingClick(item.path)"
          >
            <div class="pending-icon" :class="item.type">
              <i class="fa fa-bell"></i>
            </div>
            <div class="pending-info">
              <div class="pending-title">{{ item.title }}</div>
              <div class="pending-count">{{ item.count }} 条待处理</div>
            </div>
            <el-tag :type="item.type === 'risk' ? 'danger' : 'warning'" size="small">
              待处理
            </el-tag>
          </div>
        </div>
      </el-card>
    </div>

    <div class="charts-section">
      <el-row :gutter="20">
        <el-col :xs="24" :md="12">
          <el-card shadow="hover" class="chart-card">
            <div id="insurance-chart" class="chart-container"></div>
          </el-card>
        </el-col>
        <el-col :xs="24" :md="12">
          <el-card shadow="hover" class="chart-card">
            <div id="installment-chart" class="chart-container"></div>
          </el-card>
        </el-col>
      </el-row>
      <el-row :gutter="20" style="margin-top: 20px;">
        <el-col :xs="24" :md="12">
          <el-card shadow="hover" class="chart-card">
            <div id="loan-chart" class="chart-container"></div>
          </el-card>
        </el-col>
        <el-col :xs="24" :md="12">
          <el-card shadow="hover" class="chart-card">
            <div id="risk-chart" class="chart-container"></div>
          </el-card>
        </el-col>
      </el-row>
    </div>

    <div class="quick-actions-section">
      <el-card shadow="hover">
        <template #header>
          <div class="section-header">
            <span class="section-title">快捷操作</span>
          </div>
        </template>
        <div class="quick-actions">
          <el-button type="primary" @click="router.push('/admin/finance/insurance-products')">
            <i class="fa fa-shield-alt"></i> 保险产品管理
          </el-button>
          <el-button type="success" @click="router.push('/admin/finance/installment-plans')">
            <i class="fa fa-credit-card"></i> 分期方案管理
          </el-button>
          <el-button type="warning" @click="router.push('/admin/finance/merchant-loan-products')">
            <i class="fa fa-hand-holding-usd"></i> 贷款产品管理
          </el-button>
          <el-button type="danger" @click="router.push('/admin/finance/risk-dashboard')">
            <i class="fa fa-exclamation-triangle"></i> 风控看板
          </el-button>
        </div>
      </el-card>
    </div>
  </div>
</template>

<style scoped>
.finance-overview {
  padding: 20px;
}

.page-header {
  margin-bottom: 24px;
}

.page-title {
  font-size: 24px;
  font-weight: bold;
  color: #303133;
  margin: 0 0 8px 0;
}

.page-subtitle {
  font-size: 14px;
  color: #909399;
  margin: 0;
}

.stats-section {
  margin-bottom: 24px;
}

.stat-card {
  cursor: pointer;
  transition: all 0.3s ease;
}

.stat-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.stat-content {
  display: flex;
  align-items: center;
  gap: 16px;
}

.stat-icon {
  width: 56px;
  height: 56px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.stat-icon i {
  font-size: 24px;
}

.stat-info {
  flex: 1;
}

.stat-value {
  font-size: 28px;
  font-weight: bold;
  color: #303133;
}

.stat-title {
  font-size: 14px;
  color: #606266;
  margin-top: 4px;
}

.stat-subtitle {
  font-size: 12px;
  color: #909399;
  margin-top: 2px;
}

.pending-section {
  margin-bottom: 24px;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.section-title {
  font-size: 16px;
  font-weight: bold;
  color: #303133;
}

.pending-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.pending-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  border-radius: 8px;
  background-color: #f5f7fa;
  cursor: pointer;
  transition: all 0.3s ease;
}

.pending-item:hover {
  background-color: #ecf5ff;
}

.pending-icon {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
}

.pending-icon.claim {
  background-color: #409EFF;
}

.pending-icon.loan {
  background-color: #E6A23C;
}

.pending-icon.risk {
  background-color: #F56C6C;
}

.pending-info {
  flex: 1;
}

.pending-title {
  font-size: 14px;
  font-weight: 500;
  color: #303133;
}

.pending-count {
  font-size: 12px;
  color: #909399;
  margin-top: 2px;
}

.charts-section {
  margin-bottom: 24px;
}

.chart-card {
  height: 320px;
}

.chart-container {
  width: 100%;
  height: 280px;
}

.quick-actions-section {
  margin-bottom: 24px;
}

.quick-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.quick-actions .el-button i {
  margin-right: 8px;
}

@media (max-width: 768px) {
  .stat-content {
    flex-direction: column;
    text-align: center;
  }
  
  .quick-actions {
    flex-direction: column;
  }
  
  .quick-actions .el-button {
    width: 100%;
  }
}
</style>

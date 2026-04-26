<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { ElCard, ElButton, ElTable, ElTableColumn, ElMessage, ElRow, ElCol, ElTag, ElEmpty, ElSkeleton } from 'element-plus'
import { Money, TrendCharts, PieChart, Document, ShoppingCart, Clock, ArrowUp, ArrowDown, Plus } from '@element-plus/icons-vue'
import type { Component } from 'vue'

interface FinanceOverview {
  monthlyRevenue: number
  monthlyCost: number
  netProfit: number
  profitMargin: number
  accountsReceivable: number
  accountsPayable: number
  revenueGrowth: number
  costGrowth: number
}

interface PendingMatter {
  id: number
  type: 'reconciliation' | 'expense' | 'invoice' | 'audit'
  title: string
  amount?: number
  deadline: string
  status: 'pending' | 'processing' | 'overdue'
  priority: 'high' | 'medium' | 'low'
}

interface RevenueTrend {
  month: string
  revenue: number
  cost: number
  profit: number
}

interface CostStructure {
  name: string
  value: number
  percentage: number
  color: string
}

const loading = ref(false)
const overviewData = ref<FinanceOverview | null>(null)
const revenueTrendData = ref<RevenueTrend[]>([])
const costStructureData = ref<CostStructure[]>([])
const pendingMatters = ref<PendingMatter[]>([])

const quickActions = [
  {
    title: '营收对账',
    icon: Document as Component,
    color: '#409eff',
    route: '/merchant/erp/finance/reconciliation'
  },
  {
    title: '成本核算',
    icon: PieChart as Component,
    color: '#67c23a',
    route: '/merchant/erp/finance/cost'
  },
  {
    title: '利润分析',
    icon: TrendCharts as Component,
    color: '#e6a23c',
    route: '/merchant/erp/finance/profit'
  },
  {
    title: '财务报表',
    icon: Money as Component,
    color: '#f56c6c',
    route: '/merchant/erp/finance/reports'
  }
]

const statusTagType = (status: string) => {
  const map: Record<string, any> = {
    pending: 'warning',
    processing: 'primary',
    overdue: 'danger'
  }
  return map[status] || 'info'
}

const statusText = (status: string) => {
  const map: Record<string, string> = {
    pending: '待处理',
    processing: '处理中',
    overdue: '已逾期'
  }
  return map[status] || status
}

const priorityText = (priority: string) => {
  const map: Record<string, string> = {
    high: '高',
    medium: '中',
    low: '低'
  }
  return map[priority] || priority
}

const fetchOverviewData = async () => {
  loading.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 500))
    overviewData.value = {
      monthlyRevenue: 128500.00,
      monthlyCost: 45200.00,
      netProfit: 83300.00,
      profitMargin: 64.8,
      accountsReceivable: 15600.00,
      accountsPayable: 8900.00,
      revenueGrowth: 12.5,
      costGrowth: -3.2
    }
    
    revenueTrendData.value = [
      { month: '1 月', revenue: 98500, cost: 42000, profit: 56500 },
      { month: '2 月', revenue: 105000, cost: 38500, profit: 66500 },
      { month: '3 月', revenue: 112000, cost: 41000, profit: 71000 },
      { month: '4 月', revenue: 108000, cost: 39800, profit: 68200 },
      { month: '5 月', revenue: 118000, cost: 43200, profit: 74800 },
      { month: '6 月', revenue: 125000, cost: 44500, profit: 80500 },
      { month: '7 月', revenue: 132000, cost: 46000, profit: 86000 },
      { month: '8 月', revenue: 128000, cost: 45800, profit: 82200 },
      { month: '9 月', revenue: 135000, cost: 47200, profit: 87800 },
      { month: '10 月', revenue: 142000, cost: 48500, profit: 93500 },
      { month: '11 月', revenue: 138000, cost: 46800, profit: 91200 },
      { month: '12 月', revenue: 148000, cost: 49200, profit: 98800 }
    ]
    
    costStructureData.value = [
      { name: '采购成本', value: 28500, percentage: 63.1, color: '#409eff' },
      { name: '运营成本', value: 9800, percentage: 21.7, color: '#67c23a' },
      { name: '人力成本', value: 4900, percentage: 10.8, color: '#e6a23c' },
      { name: '其他成本', value: 2000, percentage: 4.4, color: '#f56c6c' }
    ]
    
    pendingMatters.value = [
      { id: 1, type: 'reconciliation', title: '微信支付对账差异处理', amount: 256.50, deadline: '2026-04-28', status: 'pending', priority: 'high' },
      { id: 2, type: 'expense', title: '办公用品费用审批', amount: 1280.00, deadline: '2026-04-30', status: 'pending', priority: 'medium' },
      { id: 3, type: 'invoice', title: '供应商发票认证', amount: 15600.00, deadline: '2026-04-27', status: 'overdue', priority: 'high' },
      { id: 4, type: 'audit', title: '季度财务报表审核', deadline: '2026-05-05', status: 'processing', priority: 'medium' }
    ]
  } catch (error) {
    ElMessage.error('获取财务概览数据失败')
  } finally {
    loading.value = false
  }
}

const maxRevenue = computed(() => {
  if (revenueTrendData.value.length === 0) return 1
  return Math.max(...revenueTrendData.value.map(item => item.revenue))
})

onMounted(() => {
  fetchOverviewData()
})
</script>

<template>
  <div class="finance-home">
    <el-card shadow="hover" class="title-card">
      <template #header>
        <div class="card-header">
          <span class="page-title">财务概览</span>
          <el-button type="primary" :icon="Plus">
            录入账单
          </el-button>
        </div>
      </template>
    </el-card>

    <el-row :gutter="16" class="overview-cards" v-loading="loading">
      <el-col :span="4">
        <el-card shadow="hover" class="overview-card">
          <div class="overview-icon revenue-icon">
            <el-icon><Money /></el-icon>
          </div>
          <div class="overview-content">
            <div class="overview-label">本月营收</div>
            <div class="overview-value">¥{{ (overviewData?.monthlyRevenue || 0).toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) }}</div>
            <div class="overview-trend" :class="overviewData?.revenueGrowth && overviewData.revenueGrowth > 0 ? 'positive' : 'negative'">
              <el-icon><ArrowUp v-if="overviewData?.revenueGrowth && overviewData.revenueGrowth > 0" /><ArrowUp v-else class="arrow-down" /></el-icon>
              {{ Math.abs(overviewData?.revenueGrowth || 0) }}% 环比
            </div>
          </div>
        </el-card>
      </el-col>
      
      <el-col :span="4">
        <el-card shadow="hover" class="overview-card">
          <div class="overview-icon cost-icon">
            <el-icon><PieChart /></el-icon>
          </div>
          <div class="overview-content">
            <div class="overview-label">本月成本</div>
            <div class="overview-value">¥{{ (overviewData?.monthlyCost || 0).toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) }}</div>
            <div class="overview-trend" :class="overviewData?.costGrowth && overviewData.costGrowth < 0 ? 'positive' : 'negative'">
              <el-icon><ArrowUp v-if="overviewData?.costGrowth && overviewData.costGrowth > 0" /><ArrowUp v-else class="arrow-down" /></el-icon>
              {{ Math.abs(overviewData?.costGrowth || 0) }}% 环比
            </div>
          </div>
        </el-card>
      </el-col>
      
      <el-col :span="4">
        <el-card shadow="hover" class="overview-card">
          <div class="overview-icon profit-icon">
            <el-icon><TrendCharts /></el-icon>
          </div>
          <div class="overview-content">
            <div class="overview-label">净利润</div>
            <div class="overview-value">¥{{ (overviewData?.netProfit || 0).toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) }}</div>
            <div class="overview-sub">利润率 {{ overviewData?.profitMargin || 0 }}%</div>
          </div>
        </el-card>
      </el-col>
      
      <el-col :span="4">
        <el-card shadow="hover" class="overview-card">
          <div class="overview-icon receivable-icon">
            <el-icon><Document /></el-icon>
          </div>
          <div class="overview-content">
            <div class="overview-label">应收账款</div>
            <div class="overview-value">¥{{ (overviewData?.accountsReceivable || 0).toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) }}</div>
          </div>
        </el-card>
      </el-col>
      
      <el-col :span="4">
        <el-card shadow="hover" class="overview-card">
          <div class="overview-icon payable-icon">
            <el-icon><ShoppingCart /></el-icon>
          </div>
          <div class="overview-content">
            <div class="overview-label">应付账款</div>
            <div class="overview-value">¥{{ (overviewData?.accountsPayable || 0).toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) }}</div>
          </div>
        </el-card>
      </el-col>
      
      <el-col :span="4">
        <el-card shadow="hover" class="overview-card">
          <div class="overview-icon margin-icon">
            <el-icon><Money /></el-icon>
          </div>
          <div class="overview-content">
            <div class="overview-label">利润率</div>
            <div class="overview-value">{{ overviewData?.profitMargin || 0 }}%</div>
            <div class="overview-sub">目标 70%</div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="16" class="content-row">
      <el-col :span="16">
        <el-card shadow="hover" class="chart-card">
          <template #header>
            <span class="card-title">
              <el-icon class="title-icon"><TrendCharts /></el-icon>
              营收趋势（近 12 个月）
            </span>
          </template>
          <div class="trend-chart" v-loading="loading">
            <div v-if="revenueTrendData.length > 0" class="chart-container">
              <div class="chart-legend">
                <span class="legend-item">
                  <span class="legend-dot revenue-dot"></span>
                  营收
                </span>
                <span class="legend-item">
                  <span class="legend-dot cost-dot"></span>
                  成本
                </span>
                <span class="legend-item">
                  <span class="legend-dot profit-dot"></span>
                  利润
                </span>
              </div>
              <div class="chart-bars">
                <div v-for="(item, index) in revenueTrendData" :key="index" class="bar-group">
                  <div class="bars">
                    <div 
                      class="bar revenue-bar" 
                      :style="{ height: `${(item.revenue / maxRevenue) * 150}px` }"
                      :title="`营收：¥${item.revenue.toLocaleString()}`"
                    ></div>
                    <div 
                      class="bar cost-bar" 
                      :style="{ height: `${(item.cost / maxRevenue) * 150}px` }"
                      :title="`成本：¥${item.cost.toLocaleString()}`"
                    ></div>
                    <div 
                      class="bar profit-bar" 
                      :style="{ height: `${(item.profit / maxRevenue) * 150}px` }"
                      :title="`利润：¥${item.profit.toLocaleString()}`"
                    ></div>
                  </div>
                  <div class="bar-label">{{ item.month }}</div>
                </div>
              </div>
            </div>
            <el-empty v-else description="暂无趋势数据" />
          </div>
        </el-card>
      </el-col>

      <el-col :span="8">
        <el-card shadow="hover" class="chart-card">
          <template #header>
            <span class="card-title">
              <el-icon class="title-icon"><PieChart /></el-icon>
              成本结构
            </span>
          </template>
          <div class="cost-structure" v-loading="loading">
            <div v-if="costStructureData.length > 0" class="cost-chart">
              <div class="pie-chart">
                <div 
                  v-for="(item, index) in costStructureData" 
                  :key="index"
                  class="pie-segment"
                  :style="{
                    '--color': item.color,
                    '--percentage': item.percentage + '%'
                  }"
                >
                  <div class="segment-label">
                    <span class="segment-name">{{ item.name }}</span>
                    <span class="segment-percent">{{ item.percentage }}%</span>
                  </div>
                </div>
              </div>
              <div class="cost-legend">
                <div 
                  v-for="item in costStructureData" 
                  :key="item.name"
                  class="legend-row"
                >
                  <span class="legend-color" :style="{ backgroundColor: item.color }"></span>
                  <span class="legend-name">{{ item.name }}</span>
                  <span class="legend-value">¥{{ item.value.toLocaleString() }}</span>
                  <span class="legend-percent">{{ item.percentage }}%</span>
                </div>
              </div>
            </div>
            <el-empty v-else description="暂无成本数据" />
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="16" class="content-row">
      <el-col :span="12">
        <el-card shadow="hover" class="matters-card">
          <template #header>
            <span class="card-title">
              <el-icon class="title-icon"><Clock /></el-icon>
              待处理财务事项
            </span>
          </template>
          <el-table 
            :data="pendingMatters" 
            v-loading="loading"
            style="width: 100%"
            :show-header="true"
          >
            <el-table-column prop="title" label="事项" min-width="200" />
            <el-table-column label="金额" width="120" v-if="pendingMatters.some(m => m.amount)">
              <template #default="{ row }">
                <span v-if="row.amount" class="amount-text">¥{{ row.amount.toLocaleString() }}</span>
                <span v-else>-</span>
              </template>
            </el-table-column>
            <el-table-column prop="deadline" label="截止日期" width="120" />
            <el-table-column label="状态" width="80">
              <template #default="{ row }">
                <el-tag :type="statusTagType(row.status)" size="small">
                  {{ statusText(row.status) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="优先级" width="80">
              <template #default="{ row }">
                <el-tag :type="row.priority === 'high' ? 'danger' : row.priority === 'medium' ? 'warning' : 'info'" size="small">
                  {{ priorityText(row.priority) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="80" fixed="right">
              <template #default>
                <el-button type="primary" link size="small">处理</el-button>
              </template>
            </el-table-column>
          </el-table>
          <el-empty v-if="!pendingMatters.length" description="暂无待处理事项" />
        </el-card>
      </el-col>

      <el-col :span="12">
        <el-card shadow="hover" class="quick-card">
          <template #header>
            <span class="card-title">
              <el-icon class="title-icon"><Document /></el-icon>
              快捷入口
            </span>
          </template>
          <div class="quick-actions">
            <div 
              v-for="action in quickActions" 
              :key="action.title"
              class="quick-item"
            >
              <div class="quick-icon" :style="{ backgroundColor: action.color }">
                <el-icon :size="24"><component :is="action.icon" /></el-icon>
              </div>
              <div class="quick-label">{{ action.title }}</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<style scoped>
.finance-home {
  padding: 0;
}

.title-card {
  border-radius: 12px;
  margin-bottom: 16px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.page-title {
  font-size: 20px;
  font-weight: 600;
  color: #303133;
}

.overview-cards {
  margin-bottom: 16px;
}

.overview-card {
  border-radius: 12px;
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 8px;
}

.overview-icon {
  width: 56px;
  height: 56px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.overview-icon .el-icon {
  font-size: 28px;
  color: #fff;
}

.revenue-icon {
  background: linear-gradient(135deg, #409eff 0%, #66b1ff 100%);
}

.cost-icon {
  background: linear-gradient(135deg, #f56c6c 0%, #f78989 100%);
}

.profit-icon {
  background: linear-gradient(135deg, #67c23a 0%, #85ce61 100%);
}

.receivable-icon {
  background: linear-gradient(135deg, #e6a23c 0%, #ebb563 100%);
}

.payable-icon {
  background: linear-gradient(135deg, #909399 0%, #a6a9ad 100%);
}

.margin-icon {
  background: linear-gradient(135deg, #722ed1 0%, #9c75cf 100%);
}

.overview-content {
  flex: 1;
  min-width: 0;
}

.overview-label {
  font-size: 13px;
  color: #909399;
  margin-bottom: 8px;
}

.overview-value {
  font-size: 22px;
  font-weight: 600;
  color: #303133;
  line-height: 1.2;
}

.overview-trend {
  display: flex;
  align-items: center;
  gap: 4px;
  margin-top: 6px;
  font-size: 12px;
}

.overview-trend.positive {
  color: #67c23a;
}

.overview-trend.negative {
  color: #f56c6c;
}

.arrow-down {
  transform: rotate(180deg);
}

.overview-sub {
  font-size: 12px;
  color: #909399;
  margin-top: 6px;
}

.content-row {
  margin-bottom: 16px;
}

.chart-card {
  border-radius: 12px;
  height: 100%;
}

.card-title {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
  display: flex;
  align-items: center;
  gap: 8px;
}

.title-icon {
  color: #409eff;
}

.trend-chart {
  min-height: 240px;
}

.chart-container {
  padding: 10px 0;
}

.chart-legend {
  display: flex;
  gap: 20px;
  margin-bottom: 16px;
  justify-content: center;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  color: #606266;
}

.legend-dot {
  width: 12px;
  height: 12px;
  border-radius: 3px;
}

.revenue-dot {
  background: linear-gradient(180deg, #409eff 0%, #66b1ff 100%);
}

.cost-dot {
  background: linear-gradient(180deg, #f56c6c 0%, #f78989 100%);
}

.profit-dot {
  background: linear-gradient(180deg, #67c23a 0%, #85ce61 100%);
}

.chart-bars {
  display: flex;
  align-items: flex-end;
  justify-content: space-around;
  height: 190px;
  padding-top: 20px;
}

.bar-group {
  display: flex;
  flex-direction: column;
  align-items: center;
  flex: 1;
  max-width: 60px;
}

.bars {
  display: flex;
  gap: 4px;
  align-items: flex-end;
}

.bar {
  width: 16px;
  border-radius: 4px 4px 0 0;
  transition: height 0.3s ease;
  min-height: 4px;
}

.revenue-bar {
  background: linear-gradient(180deg, #409eff 0%, #66b1ff 100%);
}

.cost-bar {
  background: linear-gradient(180deg, #f56c6c 0%, #f78989 100%);
}

.profit-bar {
  background: linear-gradient(180deg, #67c23a 0%, #85ce61 100%);
}

.bar-label {
  margin-top: 8px;
  font-size: 12px;
  color: #909399;
}

.cost-structure {
  min-height: 240px;
}

.cost-chart {
  display: flex;
  align-items: center;
  gap: 24px;
}

.pie-chart {
  position: relative;
  width: 140px;
  height: 140px;
  border-radius: 50%;
  background: conic-gradient(
    var(--color, #409eff) 0deg calc(var(--percentage, 25%) * 3.6),
    #67c23a calc(var(--percentage, 25%) * 3.6) calc((var(--percentage, 25%) + 21.7%) * 3.6),
    #e6a23c calc((var(--percentage, 25%) + 21.7%) * 3.6) calc((var(--percentage, 25%) + 21.7% + 10.8%) * 3.6),
    #f56c6c calc((var(--percentage, 25%) + 21.7% + 10.8%) * 3.6) 360deg
  );
  display: flex;
  align-items: center;
  justify-content: center;
}

.pie-chart::before {
  content: '';
  position: absolute;
  width: 100px;
  height: 100px;
  background: #fff;
  border-radius: 50%;
}

.pie-segment {
  position: relative;
  z-index: 1;
  text-align: center;
}

.segment-label {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
}

.segment-name {
  font-size: 11px;
  color: #606266;
}

.segment-percent {
  font-size: 12px;
  font-weight: 600;
  color: #303133;
}

.cost-legend {
  flex: 1;
}

.legend-row {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 0;
}

.legend-color {
  width: 12px;
  height: 12px;
  border-radius: 3px;
}

.legend-name {
  flex: 1;
  font-size: 13px;
  color: #606266;
}

.legend-value {
  font-size: 13px;
  font-weight: 600;
  color: #303133;
  margin-right: 8px;
}

.legend-percent {
  font-size: 13px;
  color: #909399;
  width: 40px;
  text-align: right;
}

.matters-card,
.quick-card {
  border-radius: 12px;
  min-height: 280px;
}

.card-title {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
  display: flex;
  align-items: center;
  gap: 8px;
}

.amount-text {
  font-weight: 600;
  color: #303133;
}

.quick-actions {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
  padding: 10px 0;
}

.quick-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  padding: 20px;
  border-radius: 12px;
  background: #f5f7fa;
  cursor: pointer;
  transition: all 0.3s ease;
}

.quick-item:hover {
  background: #ecf5ff;
  transform: translateY(-2px);
}

.quick-icon {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.quick-icon .el-icon {
  color: #fff;
}

.quick-label {
  font-size: 14px;
  color: #606266;
  font-weight: 500;
}
</style>

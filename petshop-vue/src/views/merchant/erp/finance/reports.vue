<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import {
  ElCard, ElButton, ElTable, ElTableColumn, ElMessage, ElTabs, ElTabPane,
  ElSelect, ElOption, ElRadioGroup, ElRadioButton, ElDescriptions,
  ElDescriptionsItem, ElRow, ElCol, ElProgress, ElEmpty, ElTooltip
} from 'element-plus'
import {
  Download, Document, Money, TrendCharts, PieChart, QuestionFilled, FileChecked
} from '@element-plus/icons-vue'

interface BalanceSheetItem {
  category: string
  name: string
  amount: number
  notes?: string
}

interface IncomeStatementItem {
  category: string
  name: string
  amount: number
  percentage?: number
}

interface CashFlowItem {
  category: string
  name: string
  inflow: number
  outflow: number
  net: number
}

interface FinancialIndicators {
  currentRatio: number
  quickRatio: number
  debtToAssetRatio: number
  roe: number
  roa: number
  grossMargin: number
  netMargin: number
}

const loading = ref(false)
const reportType = ref<'month' | 'quarter' | 'year'>('month')
const activeTab = ref('balance')
const selectedYear = ref(2026)
const selectedMonth = ref(4)

const balanceSheetData = ref<{ assets: BalanceSheetItem[]; liabilities: BalanceSheetItem[]; equity: BalanceSheetItem[] }>({
  assets: [],
  liabilities: [],
  equity: []
})

const incomeStatementData = ref<IncomeStatementItem[]>([])
const cashFlowData = ref<CashFlowItem[]>([])
const financialIndicators = ref<FinancialIndicators | null>(null)

const yearOptions = [
  { value: 2026, label: '2026 年' },
  { value: 2025, label: '2025 年' },
  { value: 2024, label: '2024 年' }
]

const monthOptions = [
  { value: 1, label: '1 月' },
  { value: 2, label: '2 月' },
  { value: 3, label: '3 月' },
  { value: 4, label: '4 月' },
  { value: 5, label: '5 月' },
  { value: 6, label: '6 月' },
  { value: 7, label: '7 月' },
  { value: 8, label: '8 月' },
  { value: 9, label: '9 月' },
  { value: 10, label: '10 月' },
  { value: 11, label: '11 月' },
  { value: 12, label: '12 月' }
]

const reportTypeOptions = [
  { label: '月度', value: 'month' },
  { label: '季度', value: 'quarter' },
  { label: '年度', value: 'year' }
]

const fetchData = async () => {
  loading.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 600))
    
    balanceSheetData.value = {
      assets: [
        { category: '流动资产', name: '货币资金', amount: 125000 },
        { category: '流动资产', name: '应收账款', amount: 15600 },
        { category: '流动资产', name: '存货', amount: 45000 },
        { category: '流动资产', name: '预付账款', amount: 8000 },
        { category: '非流动资产', name: '固定资产', amount: 180000 },
        { category: '非流动资产', name: '无形资产', amount: 25000 },
        { category: '非流动资产', name: '长期待摊费用', amount: 12000 }
      ],
      liabilities: [
        { category: '流动负债', name: '应付账款', amount: 8900 },
        { category: '流动负债', name: '预收账款', amount: 15000 },
        { category: '流动负债', name: '应付职工薪酬', amount: 12000 },
        { category: '流动负债', name: '应交税费', amount: 5600 },
        { category: '非流动负债', name: '长期借款', amount: 50000 }
      ],
      equity: [
        { category: '所有者权益', name: '实收资本', amount: 200000 },
        { category: '所有者权益', name: '未分配利润', amount: 134100 }
      ]
    }
    
    incomeStatementData.value = [
      { category: '营业收入', name: '服务收入', amount: 85000, percentage: 66.1 },
      { category: '营业收入', name: '商品收入', amount: 43500, percentage: 33.9 },
      { category: '营业成本', name: '服务成本', amount: 22000, percentage: 50.9 },
      { category: '营业成本', name: '商品成本', amount: 21200, percentage: 49.1 },
      { category: '税金及附加', name: '城建税及教育费附加', amount: 1200 },
      { category: '销售费用', name: '推广费', amount: 5000 },
      { category: '管理费用', name: '管理人员工资', amount: 8000 },
      { category: '管理费用', name: '办公费', amount: 2000 },
      { category: '财务费用', name: '利息支出', amount: 1500 }
    ]
    
    cashFlowData.value = [
      { category: '经营活动', name: '销售商品、提供劳务收到的现金', inflow: 128500, outflow: 0, net: 128500 },
      { category: '经营活动', name: '购买商品、接受劳务支付的现金', inflow: 0, outflow: 43200, net: -43200 },
      { category: '经营活动', name: '支付给职工以及为职工支付的现金', inflow: 0, outflow: 15500, net: -15500 },
      { category: '经营活动', name: '支付的各项税费', inflow: 0, outflow: 6800, net: -6800 },
      { category: '投资活动', name: '购建固定资产支付的现金', inflow: 0, outflow: 25000, net: -25000 },
      { category: '筹资活动', name: '取得借款收到的现金', inflow: 50000, outflow: 0, net: 50000 },
      { category: '筹资活动', name: '偿还债务支付的现金', inflow: 0, outflow: 10000, net: -10000 }
    ]
    
    financialIndicators.value = {
      currentRatio: 2.15,
      quickRatio: 1.68,
      debtToAssetRatio: 0.22,
      roe: 0.38,
      roa: 0.21,
      grossMargin: 0.744,
      netMargin: 0.648
    }
  } catch (error) {
    ElMessage.error('获取财务报表数据失败')
  } finally {
    loading.value = false
  }
}

const handleExport = async (type: string) => {
  try {
    await new Promise(resolve => setTimeout(resolve, 800))
    ElMessage.success(`${type}报表已导出`)
  } catch (error) {
    ElMessage.error('导出失败')
  }
}

const handleReportTypeChange = () => {
  fetchData()
  ElMessage.success('已切换报表类型')
}

const totalAssets = computed(() => {
  return balanceSheetData.value.assets.reduce((sum, item) => sum + item.amount, 0)
})

const totalLiabilities = computed(() => {
  return balanceSheetData.value.liabilities.reduce((sum, item) => sum + item.amount, 0)
})

const totalEquity = computed(() => {
  return balanceSheetData.value.equity.reduce((sum, item) => sum + item.amount, 0)
})

const totalRevenue = computed(() => {
  return incomeStatementData.value
    .filter(item => item.category === '营业收入')
    .reduce((sum, item) => sum + item.amount, 0)
})

const totalCost = computed(() => {
  return incomeStatementData.value
    .filter(item => item.category === '营业成本')
    .reduce((sum, item) => sum + item.amount, 0)
})

const netProfit = computed(() => {
  const revenue = totalRevenue.value
  const costs = incomeStatementData.value.reduce((sum, item) => {
    if (item.category !== '营业收入') {
      return sum + item.amount
    }
    return sum
  }, 0)
  return revenue - costs
})

const operatingCashFlow = computed(() => {
  return cashFlowData.value
    .filter(item => item.category === '经营活动')
    .reduce((sum, item) => sum + item.net, 0)
})

const investingCashFlow = computed(() => {
  return cashFlowData.value
    .filter(item => item.category === '投资活动')
    .reduce((sum, item) => sum + item.net, 0)
})

const financingCashFlow = computed(() => {
  return cashFlowData.value
    .filter(item => item.category === '筹资活动')
    .reduce((sum, item) => sum + item.net, 0)
})

const indicatorItems = computed(() => {
  if (!financialIndicators.value) return []
  return [
    {
      name: '流动比率',
      value: financialIndicators.value.currentRatio.toFixed(2),
      target: '2.0',
      status: financialIndicators.value.currentRatio >= 2 ? 'good' : 'warning',
      description: '衡量企业短期偿债能力'
    },
    {
      name: '速动比率',
      value: financialIndicators.value.quickRatio.toFixed(2),
      target: '1.0',
      status: financialIndicators.value.quickRatio >= 1 ? 'good' : 'warning',
      description: '衡量企业快速偿债能力'
    },
    {
      name: '资产负债率',
      value: (financialIndicators.value.debtToAssetRatio * 100).toFixed(1) + '%',
      target: '<50%',
      status: financialIndicators.value.debtToAssetRatio < 0.5 ? 'good' : 'warning',
      description: '衡量企业负债水平'
    },
    {
      name: '净资产收益率 (ROE)',
      value: (financialIndicators.value.roe * 100).toFixed(1) + '%',
      target: '>20%',
      status: financialIndicators.value.roe > 0.2 ? 'good' : 'warning',
      description: '衡量股东权益的收益水平'
    },
    {
      name: '总资产收益率 (ROA)',
      value: (financialIndicators.value.roa * 100).toFixed(1) + '%',
      target: '>15%',
      status: financialIndicators.value.roa > 0.15 ? 'good' : 'warning',
      description: '衡量企业资产利用效率'
    },
    {
      name: '毛利率',
      value: (financialIndicators.value.grossMargin * 100).toFixed(1) + '%',
      target: '>70%',
      status: financialIndicators.value.grossMargin > 0.7 ? 'good' : 'warning',
      description: '衡量企业盈利能力'
    },
    {
      name: '净利率',
      value: (financialIndicators.value.netMargin * 100).toFixed(1) + '%',
      target: '>60%',
      status: financialIndicators.value.netMargin > 0.6 ? 'good' : 'warning',
      description: '衡量企业最终盈利能力'
    }
  ]
})

onMounted(() => {
  fetchData()
})
</script>

<template>
  <div class="reports">
    <el-card shadow="hover" class="title-card">
      <template #header>
        <div class="card-header">
          <span class="page-title">财务报表</span>
          <div class="actions">
            <el-radio-group v-model="reportType" size="default" @change="handleReportTypeChange">
              <el-radio-button
                v-for="opt in reportTypeOptions"
                :key="opt.value"
                :label="opt.value"
              >
                {{ opt.label }}
              </el-radio-button>
            </el-radio-group>
            <el-select v-model="selectedYear" style="width: 100px; margin-left: 12px">
              <el-option
                v-for="opt in yearOptions"
                :key="opt.value"
                :label="opt.label"
                :value="opt.value"
              />
            </el-select>
            <el-select v-model="selectedMonth" style="width: 80px; margin-left: 8px" v-if="reportType === 'month'">
              <el-option
                v-for="opt in monthOptions"
                :key="opt.value"
                :label="opt.label"
                :value="opt.value"
              />
            </el-select>
          </div>
        </div>
      </template>
    </el-card>

    <el-card shadow="hover" class="indicators-card">
      <template #header>
        <span class="card-title">
          <el-icon class="title-icon"><TrendCharts /></el-icon>
          财务指标分析
        </span>
      </template>
      <el-row :gutter="16" class="indicator-row">
        <el-col
          v-for="item in indicatorItems"
          :key="item.name"
          :span="8"
          class="indicator-col"
        >
          <div class="indicator-item" :class="item.status">
            <div class="indicator-header">
              <span class="indicator-name">{{ item.name }}</span>
              <el-tooltip :content="item.description" placement="top">
                <el-icon class="tip-icon"><QuestionFilled /></el-icon>
              </el-tooltip>
            </div>
            <div class="indicator-value">{{ item.value }}</div>
            <div class="indicator-target">参考值：{{ item.target }}</div>
            <el-progress
              :percentage="Math.min(parseFloat(item.value) * 10, 100)"
              :stroke-width="6"
              :color="item.status === 'good' ? '#67c23a' : '#e6a23c'"
              :show-text="false"
            />
          </div>
        </el-col>
      </el-row>
    </el-card>

    <el-card shadow="hover" class="table-card">
      <template #header>
        <div class="tabs-header">
          <el-tabs v-model="activeTab">
            <el-tab-pane label="资产负债表" name="balance" />
            <el-tab-pane label="利润表" name="income" />
            <el-tab-pane label="现金流量表" name="cashflow" />
          </el-tabs>
          <el-button type="success" :icon="Download" @click="handleExport(activeTab === 'balance' ? '资产负债' : activeTab === 'income' ? '利润' : '现金流量')">
            导出{{ activeTab === 'balance' ? '资产负债表' : activeTab === 'income' ? '利润表' : '现金流量表' }}
          </el-button>
        </div>
      </template>

      <div v-loading="loading">
        <div v-if="activeTab === 'balance'" class="report-content">
          <el-row :gutter="16">
            <el-col :span="12">
              <h3 class="report-subtitle">资产</h3>
              <el-table :data="balanceSheetData.assets" style="width: 100%" :show-header="true">
                <el-table-column prop="name" label="项目" width="200" />
                <el-table-column label="金额" align="right">
                  <template #default="{ row }">
                    <span class="amount">¥{{ row.amount.toLocaleString() }}</span>
                  </template>
                </el-table-column>
              </el-table>
              <div class="report-total">
                <span>资产总计</span>
                <span class="total-amount">¥{{ totalAssets.toLocaleString() }}</span>
              </div>
            </el-col>
            <el-col :span="12">
              <h3 class="report-subtitle">负债和所有者权益</h3>
              <el-table :data="[...balanceSheetData.liabilities, ...balanceSheetData.equity]" style="width: 100%" :show-header="true">
                <el-table-column prop="name" label="项目" width="200" />
                <el-table-column label="金额" align="right">
                  <template #default="{ row }">
                    <span class="amount">¥{{ row.amount.toLocaleString() }}</span>
                  </template>
                </el-table-column>
              </el-table>
              <div class="report-total">
                <span>负债和所有者权益总计</span>
                <span class="total-amount">¥{{ (totalLiabilities + totalEquity).toLocaleString() }}</span>
              </div>
            </el-col>
          </el-row>
        </div>

        <div v-if="activeTab === 'income'" class="report-content">
          <el-table :data="incomeStatementData" style="width: 100%" :show-header="true">
            <el-table-column prop="category" label="类别" width="150" />
            <el-table-column prop="name" label="项目" min-width="200" />
            <el-table-column label="金额" width="150" align="right">
              <template #default="{ row }">
                <span class="amount">¥{{ row.amount.toLocaleString() }}</span>
              </template>
            </el-table-column>
            <el-table-column label="占比" width="100" align="right">
              <template #default="{ row }">
                <span v-if="row.percentage" class="percentage">{{ row.percentage }}%</span>
                <span v-else>-</span>
              </template>
            </el-table-column>
          </el-table>
          <div class="report-totals">
            <div class="total-row">
              <span>营业收入</span>
              <span class="total-amount revenue">¥{{ totalRevenue.toLocaleString() }}</span>
            </div>
            <div class="total-row">
              <span>营业成本</span>
              <span class="total-amount cost">¥{{ totalCost.toLocaleString() }}</span>
            </div>
            <div class="total-row profit">
              <span>净利润</span>
              <span class="total-amount">¥{{ netProfit.toLocaleString() }}</span>
            </div>
          </div>
        </div>

        <div v-if="activeTab === 'cashflow'" class="report-content">
          <el-table :data="cashFlowData" style="width: 100%" :show-header="true">
            <el-table-column prop="category" label="类别" width="120">
              <template #default="{ row }">
                <el-tag :type="row.category === '经营活动' ? 'success' : row.category === '投资活动' ? 'warning' : ''" size="small">
                  {{ row.category }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="name" label="项目" min-width="250" />
            <el-table-column label="现金流入" width="140" align="right">
              <template #default="{ row }">
                <span v-if="row.inflow > 0" class="inflow">¥{{ row.inflow.toLocaleString() }}</span>
                <span v-else>-</span>
              </template>
            </el-table-column>
            <el-table-column label="现金流出" width="140" align="right">
              <template #default="{ row }">
                <span v-if="row.outflow > 0" class="outflow">¥{{ row.outflow.toLocaleString() }}</span>
                <span v-else>-</span>
              </template>
            </el-table-column>
            <el-table-column label="净额" width="140" align="right">
              <template #default="{ row }">
                <span :class="['net', row.net >= 0 ? 'positive' : 'negative']">
                  {{ row.net >= 0 ? '+' : '' }}¥{{ row.net.toLocaleString() }}
                </span>
              </template>
            </el-table-column>
          </el-table>
          <div class="report-totals">
            <div class="total-row">
              <span>经营活动现金流净额</span>
              <span :class="['total-amount', operatingCashFlow >= 0 ? 'positive' : 'negative']">
                {{ operatingCashFlow >= 0 ? '+' : '' }}¥{{ operatingCashFlow.toLocaleString() }}
              </span>
            </div>
            <div class="total-row">
              <span>投资活动现金流净额</span>
              <span :class="['total-amount', investingCashFlow >= 0 ? 'positive' : 'negative']">
                {{ investingCashFlow >= 0 ? '+' : '' }}¥{{ investingCashFlow.toLocaleString() }}
              </span>
            </div>
            <div class="total-row">
              <span>筹资活动现金流净额</span>
              <span :class="['total-amount', financingCashFlow >= 0 ? 'positive' : 'negative']">
                {{ financingCashFlow >= 0 ? '+' : '' }}¥{{ financingCashFlow.toLocaleString() }}
              </span>
            </div>
          </div>
        </div>
      </div>
    </el-card>
  </div>
</template>

<style scoped>
.reports {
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

.actions {
  display: flex;
  gap: 8px;
  align-items: center;
}

.indicators-card {
  border-radius: 12px;
  margin-bottom: 16px;
}

.card-title {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

.title-icon {
  color: #409eff;
  margin-right: 8px;
}

.indicator-row {
  margin-top: 10px;
}

.indicator-col {
  margin-bottom: 10px;
}

.indicator-item {
  padding: 16px;
  border-radius: 8px;
  background: #f5f7fa;
}

.indicator-item.good {
  background: linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%);
}

.indicator-item.warning {
  background: linear-gradient(135deg, #fff7e6 0%, #fff3cd 100%);
}

.indicator-header {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 8px;
}

.indicator-name {
  font-size: 13px;
  font-weight: 600;
  color: #606266;
}

.tip-icon {
  color: #909399;
  cursor: pointer;
}

.indicator-value {
  font-size: 22px;
  font-weight: 600;
  color: #303133;
  margin-bottom: 4px;
}

.indicator-item.good .indicator-value {
  color: #67c23a;
}

.indicator-item.warning .indicator-value {
  color: #e6a23c;
}

.indicator-target {
  font-size: 12px;
  color: #909399;
  margin-bottom: 8px;
}

.table-card {
  border-radius: 12px;
}

.tabs-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.report-content {
  padding: 10px 0;
}

.report-subtitle {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
  margin: 16px 0 12px;
  padding-left: 12px;
  border-left: 4px solid #409eff;
}

.report-total {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  margin-top: 8px;
  background: #f5f7fa;
  border-radius: 6px;
  font-weight: 600;
}

.total-amount {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

.report-totals {
  margin-top: 16px;
  padding: 16px;
  background: #f5f7fa;
  border-radius: 8px;
}

.total-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 16px;
  border-bottom: 1px solid #e4e7ed;
}

.total-row:last-child {
  border-bottom: none;
}

.total-row.profit {
  background: #f0f9ff;
  border-radius: 6px;
  margin-top: 8px;
}

.total-row .total-amount {
  font-size: 18px;
}

.total-row .revenue {
  color: #409eff;
}

.total-row .cost {
  color: #f56c6c;
}

.total-row .positive {
  color: #67c23a;
}

.total-row .negative {
  color: #f56c6c;
}

.amount {
  font-weight: 600;
  color: #303133;
}

.inflow {
  color: #67c23a;
  font-weight: 600;
}

.outflow {
  color: #f56c6c;
  font-weight: 600;
}

.net {
  font-weight: 600;
}

.net.positive {
  color: #67c23a;
}

.net.negative {
  color: #f56c6c;
}

.percentage {
  color: #909399;
  font-size: 13px;
}
</style>

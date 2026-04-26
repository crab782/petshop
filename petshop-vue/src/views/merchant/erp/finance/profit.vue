<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import {
  ElCard, ElButton, ElTable, ElTableColumn, ElMessage, ElTag, ElEmpty,
  ElRadioGroup, ElRadio, ElDescriptions, ElDescriptionsItem, ElRow, ElCol,
  ElTooltip, ElProgress
} from 'element-plus'
import {
  TrendCharts, ArrowUp, ArrowDown, Money, PieChart, QuestionFilled, Download
} from '@element-plus/icons-vue'

interface ProfitOverview {
  grossProfit: number
  netProfit: number
  grossMargin: number
  netMargin: number
  revenue: number
  cost: number
  monthOverMonth: number
  yearOverYear: number
}

interface ProfitTrend {
  month: string
  revenue: number
  cost: number
  grossProfit: number
  netProfit: number
}

interface ProfitComposition {
  name: string
  value: number
  percentage: number
  color: string
}

const loading = ref(false)
const timeType = ref<'month' | 'quarter' | 'year'>('month')
const profitData = ref<ProfitOverview | null>(null)
const profitTrendData = ref<ProfitTrend[]>([])
const profitCompositionData = ref<ProfitComposition[]>([])

const timeOptions = [
  { label: '月度', value: 'month' },
  { label: '季度', value: 'quarter' },
  { label: '年度', value: 'year' }
]

const fetchData = async () => {
  loading.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 500))
    profitData.value = {
      grossProfit: 95600.00,
      netProfit: 83300.00,
      grossMargin: 74.4,
      netMargin: 64.8,
      revenue: 128500.00,
      cost: 32900.00,
      monthOverMonth: 8.5,
      yearOverYear: 23.6
    }
    
    profitTrendData.value = [
      { month: '1 月', revenue: 98500, cost: 28000, grossProfit: 70500, netProfit: 56500 },
      { month: '2 月', revenue: 105000, cost: 29500, grossProfit: 75500, netProfit: 66500 },
      { month: '3 月', revenue: 112000, cost: 31000, grossProfit: 81000, netProfit: 71000 },
      { month: '4 月', revenue: 108000, cost: 30200, grossProfit: 77800, netProfit: 68200 },
      { month: '5 月', revenue: 118000, cost: 32500, grossProfit: 85500, netProfit: 74800 },
      { month: '6 月', revenue: 125000, cost: 33800, grossProfit: 91200, netProfit: 80500 },
      { month: '7 月', revenue: 132000, cost: 35000, grossProfit: 97000, netProfit: 86000 },
      { month: '8 月', revenue: 128000, cost: 34500, grossProfit: 93500, netProfit: 82200 },
      { month: '9 月', revenue: 135000, cost: 36000, grossProfit: 99000, netProfit: 87800 },
      { month: '10 月', revenue: 142000, cost: 37500, grossProfit: 104500, netProfit: 93500 },
      { month: '11 月', revenue: 138000, cost: 36800, grossProfit: 101200, netProfit: 91200 },
      { month: '12 月', revenue: 148000, cost: 38500, grossProfit: 109500, netProfit: 98800 }
    ]
    
    profitCompositionData.value = [
      { name: '服务利润', value: 52000, percentage: 62.4, color: '#409eff' },
      { name: '商品利润', value: 21300, percentage: 25.6, color: '#67c23a' },
      { name: '其他利润', value: 10000, percentage: 12.0, color: '#e6a23c' }
    ]
  } catch (error) {
    ElMessage.error('获取利润数据失败')
  } finally {
    loading.value = false
  }
}

const handleTimeTypeChange = () => {
  fetchData()
  ElMessage.success('已切换时间维度')
}

const handleExport = async () => {
  try {
    await new Promise(resolve => setTimeout(resolve, 800))
    ElMessage.success('利润分析报告已导出')
  } catch (error) {
    ElMessage.error('导出失败')
  }
}

const maxProfit = computed(() => {
  if (profitTrendData.value.length === 0) return 1
  return Math.max(...profitTrendData.value.map(item => item.netProfit))
})

const suggestions = computed(() => {
  const list = []
  if (profitData.value && profitData.value.grossMargin < 70) {
    list.push('优化采购成本，提高毛利率')
  }
  if (profitData.value && profitData.value.netMargin < 60) {
    list.push('控制运营成本，提升净利率')
  }
  if (profitData.value && profitData.value.monthOverMonth < 5) {
    list.push('拓展高利润服务项目')
  }
  if (list.length === 0) {
    list.push('利润状况良好，继续保持')
  }
  return list
})

onMounted(() => {
  fetchData()
})
</script>

<template>
  <div class="profit">
    <el-card shadow="hover" class="title-card">
      <template #header>
        <div class="card-header">
          <span class="page-title">利润分析</span>
          <div class="actions">
            <el-radio-group v-model="timeType" size="default" @change="handleTimeTypeChange">
              <el-radio-button
                v-for="opt in timeOptions"
                :key="opt.value"
                :label="opt.value"
              >
                {{ opt.label }}
              </el-radio-button>
            </el-radio-group>
            <el-button type="success" :icon="Download" @click="handleExport">
              导出报告
            </el-button>
          </div>
        </div>
      </template>
    </el-card>

    <el-row :gutter="16" class="overview-cards" v-loading="loading">
      <el-col :span="6">
        <el-card shadow="hover" class="overview-card">
          <div class="card-header">
            <span class="label">
              毛利润
              <el-tooltip content="毛利润 = 营业收入 - 营业成本">
                <el-icon class="tooltip-icon"><QuestionFilled /></el-icon>
              </el-tooltip>
            </span>
          </div>
          <div class="value">¥{{ (profitData?.grossProfit || 0).toLocaleString('zh-CN', { minimumFractionDigits: 2 }) }}</div>
          <div class="sub-label">毛利率 {{ profitData?.grossMargin || 0 }}%</div>
        </el-card>
      </el-col>
      
      <el-col :span="6">
        <el-card shadow="hover" class="overview-card highlight">
          <div class="card-header">
            <span class="label">
              净利润
              <el-tooltip content="净利润 = 毛利润 - 费用 - 税金">
                <el-icon class="tooltip-icon"><QuestionFilled /></el-icon>
              </el-tooltip>
            </span>
          </div>
          <div class="value">¥{{ (profitData?.netProfit || 0).toLocaleString('zh-CN', { minimumFractionDigits: 2 }) }}</div>
          <div class="sub-label">净利率 {{ profitData?.netMargin || 0 }}%</div>
        </el-card>
      </el-col>
      
      <el-col :span="6">
        <el-card shadow="hover" class="overview-card">
          <div class="card-header">
            <span class="label">
              营业收入
              <el-tooltip content="企业经营活动取得的总收入">
                <el-icon class="tooltip-icon"><QuestionFilled /></el-icon>
              </el-tooltip>
            </span>
          </div>
          <div class="value">¥{{ (profitData?.revenue || 0).toLocaleString('zh-CN', { minimumFractionDigits: 2 }) }}</div>
        </el-card>
      </el-col>
      
      <el-col :span="6">
        <el-card shadow="hover" class="overview-card">
          <div class="card-header">
            <span class="label">
              营业成本
              <el-tooltip content="与营业收入直接相关的成本">
                <el-icon class="tooltip-icon"><QuestionFilled /></el-icon>
              </el-tooltip>
            </span>
          </div>
          <div class="value">¥{{ (profitData?.cost || 0).toLocaleString('zh-CN', { minimumFractionDigits: 2 }) }}</div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="16" class="growth-row">
      <el-col :span="12">
        <el-card shadow="hover" class="growth-card">
          <div class="growth-item">
            <div class="growth-label">
              <el-icon class="icon"><ArrowUp /></el-icon>
              环比增长
            </div>
            <div class="growth-value" :class="profitData?.monthOverMonth && profitData.monthOverMonth > 0 ? 'positive' : 'negative'">
              {{ profitData?.monthOverMonth && profitData.monthOverMonth > 0 ? '+' : '' }}{{ profitData?.monthOverMonth || 0 }}%
            </div>
            <div class="growth-sub">较上月</div>
          </div>
          <el-divider direction="vertical" />
          <div class="growth-item">
            <div class="growth-label">
              <el-icon class="icon"><TrendCharts /></el-icon>
              同比增长
            </div>
            <div class="growth-value" :class="profitData?.yearOverYear && profitData.yearOverYear > 0 ? 'positive' : 'negative'">
              {{ profitData?.yearOverYear && profitData.yearOverYear > 0 ? '+' : '' }}{{ profitData?.yearOverYear || 0 }}%
            </div>
            <div class="growth-sub">较去年同期</div>
          </div>
        </el-card>
      </el-col>
      
      <el-col :span="12">
        <el-card shadow="hover" class="suggestion-card">
          <template #header>
            <span class="card-title">
              <el-icon class="title-icon"><Money /></el-icon>
              利润率提升建议
            </span>
          </template>
          <div class="suggestions">
            <div v-for="(item, index) in suggestions" :key="index" class="suggestion-item">
              <el-tag :type="index === 0 ? 'danger' : 'warning'" size="small" effect="dark">
                {{ index + 1 }}
              </el-tag>
              <span class="suggestion-text">{{ item }}</span>
            </div>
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
              利润趋势分析
            </span>
          </template>
          <div class="trend-chart" v-loading="loading">
            <div v-if="profitTrendData.length > 0" class="chart-container">
              <div class="chart-legend">
                <span class="legend-item">
                  <span class="legend-dot revenue-dot"></span>
                  营业收入
                </span>
                <span class="legend-item">
                  <span class="legend-dot cost-dot"></span>
                  营业成本
                </span>
                <span class="legend-item">
                  <span class="legend-dot gross-dot"></span>
                  毛利润
                </span>
                <span class="legend-item">
                  <span class="legend-dot net-dot"></span>
                  净利润
                </span>
              </div>
              <div class="chart-bars">
                <div v-for="(item, index) in profitTrendData" :key="index" class="bar-group">
                  <div class="bars">
                    <div 
                      class="bar revenue-bar" 
                      :style="{ height: `${(item.revenue / 150000) * 120}px` }"
                      :title="`营收：¥${item.revenue.toLocaleString()}`"
                    ></div>
                    <div 
                      class="bar cost-bar" 
                      :style="{ height: `${(item.cost / 150000) * 120}px` }"
                      :title="`成本：¥${item.cost.toLocaleString()}`"
                    ></div>
                    <div 
                      class="bar gross-bar" 
                      :style="{ height: `${(item.grossProfit / 150000) * 120}px` }"
                      :title="`毛利润：¥${item.grossProfit.toLocaleString()}`"
                    ></div>
                    <div 
                      class="bar net-bar" 
                      :style="{ height: `${(item.netProfit / 150000) * 120}px` }"
                      :title="`净利润：¥${item.netProfit.toLocaleString()}`"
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
        <el-card shadow="hover" class="composition-card">
          <template #header>
            <span class="card-title">
              <el-icon class="title-icon"><PieChart /></el-icon>
              利润构成分析
            </span>
          </template>
          <div class="composition-content">
            <div v-if="profitCompositionData.length > 0" class="composition-chart">
              <div class="pie-chart">
                <div 
                  v-for="(item, index) in profitCompositionData" 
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
              <div class="composition-legend">
                <div 
                  v-for="item in profitCompositionData" 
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
            <el-empty v-else description="暂无构成数据" />
          </div>
        </el-card>

        <el-card shadow="hover" class="margin-card">
          <template #header>
            <span class="card-title">利润率指标</span>
          </template>
          <div class="margin-items">
            <div class="margin-item">
              <div class="margin-label">
                <span>毛利率</span>
                <el-tooltip content="毛利润占营业收入的比例">
                  <el-icon class="tip-icon"><QuestionFilled /></el-icon>
                </el-tooltip>
              </div>
              <div class="margin-content">
                <el-progress
                  :percentage="profitData?.grossMargin || 0"
                  :stroke-width="12"
                  :color="profitData && profitData.grossMargin >= 70 ? '#67c23a' : '#e6a23c'"
                />
                <span class="margin-value">{{ profitData?.grossMargin || 0 }}%</span>
              </div>
              <div class="margin-target">目标：70%</div>
            </div>
            <div class="margin-item">
              <div class="margin-label">
                <span>净利率</span>
                <el-tooltip content="净利润占营业收入的比例">
                  <el-icon class="tip-icon"><QuestionFilled /></el-icon>
                </el-tooltip>
              </div>
              <div class="margin-content">
                <el-progress
                  :percentage="profitData?.netMargin || 0"
                  :stroke-width="12"
                  :color="profitData && profitData.netMargin >= 60 ? '#67c23a' : '#e6a23c'"
                />
                <span class="margin-value">{{ profitData?.netMargin || 0 }}%</span>
              </div>
              <div class="margin-target">目标：60%</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-card shadow="hover" class="table-card">
      <template #header>
        <span class="card-title">利润明细</span>
      </template>
      <el-table
        :data="profitTrendData"
        v-loading="loading"
        style="width: 100%"
      >
        <el-table-column prop="month" label="期间" width="100" />
        <el-table-column label="营业收入" width="140" align="right">
          <template #default="{ row }">
            <span class="amount revenue-amount">¥{{ row.revenue.toLocaleString() }}</span>
          </template>
        </el-table-column>
        <el-table-column label="营业成本" width="140" align="right">
          <template #default="{ row }">
            <span class="amount cost-amount">¥{{ row.cost.toLocaleString() }}</span>
          </template>
        </el-table-column>
        <el-table-column label="毛利润" width="140" align="right">
          <template #default="{ row }">
            <span class="amount gross-amount">¥{{ row.grossProfit.toLocaleString() }}</span>
          </template>
        </el-table-column>
        <el-table-column label="毛利率" width="100" align="right">
          <template #default="{ row }">
            <span :class="['rate', ((row.grossProfit / row.revenue) * 100) >= 70 ? 'positive' : 'warning']">
              {{ ((row.grossProfit / row.revenue) * 100).toFixed(1) }}%
            </span>
          </template>
        </el-table-column>
        <el-table-column label="净利润" width="140" align="right">
          <template #default="{ row }">
            <span class="amount net-amount">¥{{ row.netProfit.toLocaleString() }}</span>
          </template>
        </el-table-column>
        <el-table-column label="净利率" width="100" align="right">
          <template #default="{ row }">
            <span :class="['rate', ((row.netProfit / row.revenue) * 100) >= 60 ? 'positive' : 'warning']">
              {{ ((row.netProfit / row.revenue) * 100).toFixed(1) }}%
            </span>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<style scoped>
.profit {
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
  gap: 12px;
  align-items: center;
}

.overview-cards {
  margin-bottom: 16px;
}

.overview-card {
  border-radius: 12px;
  padding: 20px;
}

.overview-card.highlight {
  background: linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%);
}

.card-header .label {
  font-size: 14px;
  color: #909399;
  display: flex;
  align-items: center;
  gap: 6px;
}

.tooltip-icon {
  color: #909399;
  cursor: pointer;
}

.value {
  font-size: 26px;
  font-weight: 600;
  color: #303133;
  margin: 12px 0 8px;
}

.sub-label {
  font-size: 13px;
  color: #606266;
}

.growth-row {
  margin-bottom: 16px;
}

.growth-card {
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: space-around;
  padding: 30px 0;
}

.growth-item {
  text-align: center;
}

.growth-label {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
  color: #909399;
  margin-bottom: 8px;
}

.growth-label .icon {
  color: #409eff;
}

.growth-value {
  font-size: 28px;
  font-weight: 600;
}

.growth-value.positive {
  color: #67c23a;
}

.growth-value.negative {
  color: #f56c6c;
}

.growth-sub {
  font-size: 12px;
  color: #909399;
  margin-top: 4px;
}

.suggestion-card {
  border-radius: 12px;
}

.card-title {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

.title-icon {
  color: #409eff;
}

.suggestions {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.suggestion-item {
  display: flex;
  align-items: center;
  gap: 10px;
}

.suggestion-text {
  font-size: 14px;
  color: #606266;
}

.content-row {
  margin-bottom: 16px;
}

.chart-card,
.composition-card,
.margin-card {
  border-radius: 12px;
  height: 100%;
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
  flex-wrap: wrap;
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

.gross-dot {
  background: linear-gradient(180deg, #67c23a 0%, #85ce61 100%);
}

.net-dot {
  background: linear-gradient(180deg, #e6a23c 0%, #ebb563 100%);
}

.chart-bars {
  display: flex;
  align-items: flex-end;
  justify-content: space-around;
  height: 160px;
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
  gap: 3px;
  align-items: flex-end;
}

.bar {
  width: 12px;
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

.gross-bar {
  background: linear-gradient(180deg, #67c23a 0%, #85ce61 100%);
}

.net-bar {
  background: linear-gradient(180deg, #e6a23c 0%, #ebb563 100%);
}

.bar-label {
  margin-top: 8px;
  font-size: 12px;
  color: #909399;
}

.composition-content {
  min-height: 200px;
}

.composition-chart {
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
    #409eff 0deg calc(var(--percentage, 33.3%) * 3.6),
    #67c23a calc(var(--percentage, 33.3%) * 3.6) calc((var(--percentage, 33.3%) + 25.6%) * 3.6),
    #e6a23c calc((var(--percentage, 33.3%) + 25.6%) * 3.6) 360deg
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

.composition-legend {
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

.margin-items {
  display: flex;
  flex-direction: column;
  gap: 20px;
  padding: 10px 0;
}

.margin-item {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.margin-label {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  color: #606266;
}

.tip-icon {
  color: #909399;
  cursor: pointer;
}

.margin-content {
  display: flex;
  align-items: center;
  gap: 12px;
}

.margin-content :deep(.el-progress) {
  flex: 1;
}

.margin-value {
  width: 60px;
  text-align: right;
  font-size: 14px;
  font-weight: 600;
  color: #303133;
}

.margin-target {
  font-size: 12px;
  color: #909399;
}

.table-card {
  border-radius: 12px;
}

.amount {
  font-weight: 600;
}

.revenue-amount {
  color: #409eff;
}

.cost-amount {
  color: #f56c6c;
}

.gross-amount {
  color: #67c23a;
}

.net-amount {
  color: #e6a23c;
}

.rate {
  font-weight: 600;
}

.rate.positive {
  color: #67c23a;
}

.rate.warning {
  color: #e6a23c;
}
</style>

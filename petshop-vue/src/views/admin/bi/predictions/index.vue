<script setup lang="ts">
import { ref, reactive, onMounted, onUnmounted, computed } from 'vue'
import { ElMessage } from 'element-plus'
import {
  TrendCharts,
  DataLine,
  Timer,
  Download,
  Refresh,
  Setting,
  Play,
  Loading
} from '@element-plus/icons-vue'
import type {
  RevenueForecast,
  OrderForecast,
  UserGrowthForecast,
  PredictionModel
} from '@/api/bi/predictions'
import {
  getRevenueForecast,
  getOrderForecast,
  getUserGrowthForecast,
  getPredictionModels
} from '@/api/bi/predictions'
import * as echarts from 'echarts'
import type { EChartsOption } from 'echarts'

const loading = ref(false)
const activeTab = ref('revenue')
const predictionPeriod = ref(3)
const showConfigDialog = ref(false)
const configForm = reactive({
  confidenceLevel: 95,
  includeSeasonality: true,
  algorithm: 'time_series'
})

const revenueData = ref<RevenueForecast | null>(null)
const orderData = ref<OrderForecast | null>(null)
const userData = ref<UserGrowthForecast | null>(null)
const models = ref<PredictionModel[]>([])
const modelStatus = ref<Record<string, string>>({})

const chartRefs = {
  revenueTrend: ref<HTMLElement | null>(null),
  revenueCategory: ref<HTMLElement | null>(null),
  orderTrend: ref<HTMLElement | null>(null),
  orderType: ref<HTMLElement | null>(null),
  userGrowth: ref<HTMLElement | null>(null),
  userChurn: ref<HTMLElement | null>(null)
}

const chartInstances = ref<Record<string, echarts.ECharts | null>>({})

const periodOptions = [
  { value: 1, label: '1 个月' },
  { value: 3, label: '3 个月' },
  { value: 6, label: '6 个月' },
  { value: 12, label: '12 个月' }
]

const algorithmOptions = [
  { value: 'time_series', label: '时间序列' },
  { value: 'linear_regression', label: '线性回归' },
  { value: 'random_forest', label: '随机森林' },
  { value: 'neural_network', label: '神经网络' }
]

const loadPredictionData = async () => {
  loading.value = true
  try {
    if (activeTab.value === 'revenue') {
      const params = {
        horizon: predictionPeriod.value,
        horizonUnit: 'month' as const,
        includeByCategory: true,
        includeByMerchant: true,
        confidenceLevel: configForm.confidenceLevel / 100
      }
      revenueData.value = await getRevenueForecast(params)
      initRevenueCharts()
    } else if (activeTab.value === 'order') {
      const params = {
        horizon: predictionPeriod.value * 30,
        horizonUnit: 'day' as const,
        includeByType: true,
        confidenceLevel: configForm.confidenceLevel / 100
      }
      orderData.value = await getOrderForecast(params)
      initOrderCharts()
    } else if (activeTab.value === 'user') {
      const params = {
        horizon: predictionPeriod.value,
        horizonUnit: 'month' as const,
        includeChurn: true,
        includeSegments: true
      }
      userData.value = await getUserGrowthForecast(params)
      initUserCharts()
    }
  } catch (error) {
    ElMessage.error('加载预测数据失败')
  } finally {
    loading.value = false
  }
}

const loadModels = async () => {
  try {
    const res = await getPredictionModels({ pageSize: 50 })
    models.value = res.list || []
    modelStatus.value = {}
    models.value.forEach(model => {
      modelStatus.value[model.type] = model.status
    })
  } catch (error) {
    console.error('加载模型列表失败', error)
  }
}

const initChart = (refKey: keyof typeof chartRefs, option: EChartsOption) => {
  const ref = chartRefs[refKey]
  if (!ref.value) return

  if (!chartInstances.value[refKey]) {
    chartInstances.value[refKey] = echarts.init(ref.value)
  }
  
  const chart = chartInstances.value[refKey]
  chart?.setOption(option)
  
  window.addEventListener('resize', () => {
    chart?.resize()
  })
}

const initRevenueCharts = () => {
  if (!revenueData.value) return

  const trendOption: EChartsOption = {
    title: {
      text: '营收预测趋势',
      left: 'center'
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'cross'
      }
    },
    legend: {
      data: ['实际值', '预测值', '置信区间下限', '置信区间上限'],
      top: '10%'
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: revenueData.value.byMonth?.map(m => m.month) || []
    },
    yAxis: {
      type: 'value',
      name: '金额'
    },
    series: [
      {
        name: '实际值',
        type: 'line',
        data: revenueData.value.byMonth?.map(m => m.actual || null) || [],
        itemStyle: { color: '#67c23a' },
        connectNulls: true
      },
      {
        name: '预测值',
        type: 'line',
        data: revenueData.value.byMonth?.map(m => m.predicted) || [],
        itemStyle: { color: '#409eff' },
        lineStyle: { type: 'dashed' }
      },
      {
        name: '置信区间下限',
        type: 'line',
        data: revenueData.value.byMonth?.map(m => m.lower) || [],
        itemStyle: { color: '#909399' },
        lineStyle: { type: 'dotted' },
        showSymbol: false
      },
      {
        name: '置信区间上限',
        type: 'line',
        data: revenueData.value.byMonth?.map(m => m.upper) || [],
        itemStyle: { color: '#909399' },
        lineStyle: { type: 'dotted' },
        showSymbol: false
      }
    ]
  }

  const categoryOption: EChartsOption = {
    title: {
      text: '分类营收预测',
      left: 'center'
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      }
    },
    legend: {
      data: ['当前值', '预测值'],
      top: '10%'
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: revenueData.value.byCategory?.map(c => c.category) || [],
      axisLabel: {
        interval: 0,
        rotate: 30
      }
    },
    yAxis: {
      type: 'value',
      name: '金额'
    },
    series: [
      {
        name: '当前值',
        type: 'bar',
        data: revenueData.value.byCategory?.map(c => c.current) || [],
        itemStyle: { color: '#67c23a' }
      },
      {
        name: '预测值',
        type: 'bar',
        data: revenueData.value.byCategory?.map(c => c.predicted) || [],
        itemStyle: { color: '#409eff' }
      }
    ]
  }

  initChart('revenueTrend', trendOption)
  initChart('revenueCategory', categoryOption)
}

const initOrderCharts = () => {
  if (!orderData.value) return

  const trendOption: EChartsOption = {
    title: {
      text: '订单量预测趋势',
      left: 'center'
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'cross'
      }
    },
    legend: {
      data: ['实际值', '预测值', '置信区间'],
      top: '10%'
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: orderData.value.byDay?.map(d => d.date) || []
    },
    yAxis: {
      type: 'value',
      name: '订单数'
    },
    series: [
      {
        name: '实际值',
        type: 'line',
        data: orderData.value.byDay?.map(d => d.actual || null) || [],
        itemStyle: { color: '#67c23a' },
        connectNulls: true
      },
      {
        name: '预测值',
        type: 'line',
        data: orderData.value.byDay?.map(d => d.predicted) || [],
        itemStyle: { color: '#409eff' },
        lineStyle: { type: 'dashed' }
      }
    ]
  }

  const typeOption: EChartsOption = {
    title: {
      text: '服务类型订单预测',
      left: 'center'
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      }
    },
    legend: {
      data: ['当前值', '预测值'],
      top: '10%'
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: orderData.value.byServiceType?.map(s => s.serviceType) || [],
      axisLabel: {
        interval: 0,
        rotate: 30
      }
    },
    yAxis: {
      type: 'value',
      name: '订单数'
    },
    series: [
      {
        name: '当前值',
        type: 'bar',
        data: orderData.value.byServiceType?.map(s => s.current) || [],
        itemStyle: { color: '#67c23a' }
      },
      {
        name: '预测值',
        type: 'bar',
        data: orderData.value.byServiceType?.map(s => s.predicted) || [],
        itemStyle: { color: '#409eff' }
      }
    ]
  }

  initChart('orderTrend', trendOption)
  initChart('orderType', typeOption)
}

const initUserCharts = () => {
  if (!userData.value) return

  const growthOption: EChartsOption = {
    title: {
      text: '用户增长预测',
      left: 'center'
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'cross'
      }
    },
    legend: {
      data: ['总用户数', '新增用户', '流失用户'],
      top: '10%'
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: userData.value.byMonth?.map(m => m.month) || []
    },
    yAxis: {
      type: 'value',
      name: '用户数'
    },
    series: [
      {
        name: '总用户数',
        type: 'line',
        data: userData.value.byMonth?.map(m => m.total) || [],
        itemStyle: { color: '#409eff' },
        areaStyle: {
          opacity: 0.1
        }
      },
      {
        name: '新增用户',
        type: 'bar',
        data: userData.value.byMonth?.map(m => m.new) || [],
        itemStyle: { color: '#67c23a' }
      },
      {
        name: '流失用户',
        type: 'bar',
        data: userData.value.byMonth?.map(m => m.churn) || [],
        itemStyle: { color: '#f56c6c' }
      }
    ]
  }

  const churnOption: EChartsOption = {
    title: {
      text: '用户流失预测分析',
      left: 'center'
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      }
    },
    legend: {
      data: ['流失率', '风险用户数'],
      top: '10%'
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: userData.value.churnPrediction?.bySegment?.map(s => s.segment) || []
    },
    yAxis: [
      {
        type: 'value',
        name: '流失率 (%)',
        position: 'left'
      },
      {
        type: 'value',
        name: '风险用户数',
        position: 'right'
      }
    ],
    series: [
      {
        name: '流失率',
        type: 'line',
        data: userData.value.churnPrediction?.bySegment?.map(s => s.churnRate * 100) || [],
        itemStyle: { color: '#f56c6c' },
        yAxisIndex: 0
      },
      {
        name: '风险用户数',
        type: 'bar',
        data: userData.value.churnPrediction?.bySegment?.map(s => s.atRiskUsers) || [],
        itemStyle: { color: '#e6a23c' },
        yAxisIndex: 1
      }
    ]
  }

  initChart('userGrowth', growthOption)
  initChart('userChurn', churnOption)
}

const handleTabChange = () => {
  loadPredictionData()
}

const handlePeriodChange = () => {
  loadPredictionData()
}

const handleRefresh = () => {
  loadPredictionData()
  loadModels()
  ElMessage.success('刷新成功')
}

const handleExport = () => {
  ElMessage.info('导出功能开发中')
}

const handleTrainModel = async (type: string) => {
  ElMessage.info(`开始训练${type}预测模型...`)
}

const handleOpenConfig = () => {
  showConfigDialog.value = true
}

onMounted(() => {
  loadPredictionData()
  loadModels()
})

onUnmounted(() => {
  Object.values(chartInstances.value).forEach(chart => {
    chart?.dispose()
  })
})
</script>

<template>
  <div class="bi-predictions">
    <div class="page-header">
      <h2 class="page-title">
        <el-icon class="mr-2"><TrendCharts /></el-icon>
        预测分析
      </h2>
      <div class="header-actions">
        <el-select v-model="predictionPeriod" @change="handlePeriodChange" style="width: 120px; margin-right: 12px;">
          <el-option
            v-for="opt in periodOptions"
            :key="opt.value"
            :label="opt.label"
            :value="opt.value"
          />
        </el-select>
        <el-button :icon="Setting" @click="handleOpenConfig">
          配置
        </el-button>
        <el-button :icon="Refresh" @click="handleRefresh">
          刷新
        </el-button>
        <el-button type="primary" :icon="Download" @click="handleExport">
          导出
        </el-button>
      </div>
    </div>

    <el-card shadow="never" class="mb-6">
      <template #header>
        <div class="card-header">
          <el-tabs v-model="activeTab" @tab-change="handleTabChange">
            <el-tab-pane label="营收预测" name="revenue" />
            <el-tab-pane label="订单预测" name="order" />
            <el-tab-pane label="用户增长预测" name="user" />
          </el-tabs>
          <div class="model-status">
            <el-tag
              v-if="modelStatus[activeTab]"
              :type="modelStatus[activeTab] === 'active' ? 'success' : 'warning'"
              size="small"
            >
              <el-icon v-if="modelStatus[activeTab] === 'active'"><CircleCheck /></el-icon>
              <el-icon v-else><Loading /></el-icon>
              {{ modelStatus[activeTab] === 'active' ? '模型正常' : '模型训练中' }}
            </el-tag>
          </div>
        </div>
      </template>

      <div v-loading="loading" class="prediction-content">
        <template v-if="activeTab === 'revenue' && revenueData">
          <el-row :gutter="24" class="mb-6">
            <el-col :span="6">
              <el-card shadow="hover" class="stat-card">
                <div class="stat-label">预测总营收</div>
                <div class="stat-value">¥{{ revenueData.total?.predicted?.toLocaleString() }}</div>
                <div class="stat-growth" :class="revenueData.total?.growth >= 0 ? 'positive' : 'negative'">
                  <i class="fa" :class="revenueData.total?.growth >= 0 ? 'fa-arrow-up' : 'fa-arrow-down'"></i>
                  {{ revenueData.total?.growth }}%
                </div>
              </el-card>
            </el-col>
            <el-col :span="6">
              <el-card shadow="hover" class="stat-card">
                <div class="stat-label">当前营收</div>
                <div class="stat-value">¥{{ revenueData.total?.current?.toLocaleString() }}</div>
              </el-card>
            </el-col>
            <el-col :span="6">
              <el-card shadow="hover" class="stat-card">
                <div class="stat-label">预测置信度</div>
                <div class="stat-value">{{ (revenueData.total?.confidence || 0) * 100 }}%</div>
              </el-card>
            </el-col>
            <el-col :span="6">
              <el-card shadow="hover" class="stat-card">
                <div class="stat-label">增长趋势</div>
                <div class="stat-value" :class="revenueData.total?.growth >= 0 ? 'text-success' : 'text-danger'">
                  {{ revenueData.total?.growth >= 0 ? '↑' : '↓' }} {{ Math.abs(revenueData.total?.growth || 0) }}%
                </div>
              </el-card>
            </el-col>
          </el-row>

          <el-row :gutter="24" class="mb-6">
            <el-col :span="24">
              <div ref="chartRefs.revenueTrend" class="chart-container" style="height: 400px;"></div>
            </el-col>
          </el-row>

          <el-row :gutter="24">
            <el-col :span="24">
              <div ref="chartRefs.revenueCategory" class="chart-container" style="height: 400px;"></div>
            </el-col>
          </el-row>
        </template>

        <template v-if="activeTab === 'order' && orderData">
          <el-row :gutter="24" class="mb-6">
            <el-col :span="6">
              <el-card shadow="hover" class="stat-card">
                <div class="stat-label">预测总订单</div>
                <div class="stat-value">{{ orderData.total?.predicted?.toLocaleString() }}</div>
                <div class="stat-growth" :class="orderData.total?.growth >= 0 ? 'positive' : 'negative'">
                  <i class="fa" :class="orderData.total?.growth >= 0 ? 'fa-arrow-up' : 'fa-arrow-down'"></i>
                  {{ orderData.total?.growth }}%
                </div>
              </el-card>
            </el-col>
            <el-col :span="6">
              <el-card shadow="hover" class="stat-card">
                <div class="stat-label">当前订单</div>
                <div class="stat-value">{{ orderData.total?.current?.toLocaleString() }}</div>
              </el-card>
            </el-col>
            <el-col :span="6">
              <el-card shadow="hover" class="stat-card">
                <div class="stat-label">预测置信度</div>
                <div class="stat-value">{{ (orderData.total?.confidence || 0) * 100 }}%</div>
              </el-card>
            </el-col>
            <el-col :span="6">
              <el-card shadow="hover" class="stat-card">
                <div class="stat-label">高峰时段</div>
                <div class="stat-value text-sm">
                  {{ orderData.seasonality?.peakDays?.slice(0, 2)?.join(', ') || '暂无' }}
                </div>
              </el-card>
            </el-col>
          </el-row>

          <el-row :gutter="24" class="mb-6">
            <el-col :span="24">
              <div ref="chartRefs.orderTrend" class="chart-container" style="height: 400px;"></div>
            </el-col>
          </el-row>

          <el-row :gutter="24">
            <el-col :span="24">
              <div ref="chartRefs.orderType" class="chart-container" style="height: 400px;"></div>
            </el-col>
          </el-row>
        </template>

        <template v-if="activeTab === 'user' && userData">
          <el-row :gutter="24" class="mb-6">
            <el-col :span="6">
              <el-card shadow="hover" class="stat-card">
                <div class="stat-label">预测总用户</div>
                <div class="stat-value">{{ userData.total?.predicted?.toLocaleString() }}</div>
                <div class="stat-growth" :class="userData.total?.growth >= 0 ? 'positive' : 'negative'">
                  <i class="fa" :class="userData.total?.growth >= 0 ? 'fa-arrow-up' : 'fa-arrow-down'"></i>
                  {{ userData.total?.growth }}%
                </div>
              </el-card>
            </el-col>
            <el-col :span="6">
              <el-card shadow="hover" class="stat-card">
                <div class="stat-label">当前用户</div>
                <div class="stat-value">{{ userData.total?.current?.toLocaleString() }}</div>
              </el-card>
            </el-col>
            <el-col :span="6">
              <el-card shadow="hover" class="stat-card">
                <div class="stat-label">预计新增</div>
                <div class="stat-value text-success">+{{ userData.total?.newUsers?.toLocaleString() }}</div>
              </el-card>
            </el-col>
            <el-col :span="6">
              <el-card shadow="hover" class="stat-card">
                <div class="stat-label">预计流失</div>
                <div class="stat-value text-danger">-{{ userData.total?.churnUsers?.toLocaleString() }}</div>
              </el-card>
            </el-col>
          </el-row>

          <el-row :gutter="24" class="mb-6">
            <el-col :span="24">
              <div ref="chartRefs.userGrowth" class="chart-container" style="height: 400px;"></div>
            </el-col>
          </el-row>

          <el-row :gutter="24">
            <el-col :span="24">
              <div ref="chartRefs.userChurn" class="chart-container" style="height: 400px;"></div>
            </el-col>
          </el-row>
        </template>

        <el-empty v-if="!loading && ((!revenueData && activeTab === 'revenue') || (!orderData && activeTab === 'order') || (!userData && activeTab === 'user'))" description="暂无预测数据" />
      </div>
    </el-card>

    <el-dialog v-model="showConfigDialog" title="预测配置" width="600px">
      <el-form :model="configForm" label-width="120px">
        <el-form-item label="置信水平">
          <el-slider v-model="configForm.confidenceLevel" :min="80" :max="99" :step="1" show-input />
        </el-form-item>
        <el-form-item label="季节性因素">
          <el-switch v-model="configForm.includeSeasonality" />
        </el-form-item>
        <el-form-item label="预测算法">
          <el-select v-model="configForm.algorithm" placeholder="请选择算法">
            <el-option
              v-for="opt in algorithmOptions"
              :key="opt.value"
              :label="opt.label"
              :value="opt.value"
            />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showConfigDialog = false">取消</el-button>
        <el-button type="primary" @click="showConfigDialog = false; handleRefresh()">保存并刷新</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.bi-predictions {
  padding: 0;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.page-title {
  font-size: 24px;
  font-weight: bold;
  color: #333;
  display: flex;
  align-items: center;
  margin: 0;
}

.header-actions {
  display: flex;
  gap: 12px;
  align-items: center;
}

.mb-6 {
  margin-bottom: 24px;
}

.mr-2 {
  margin-right: 8px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.model-status {
  display: flex;
  align-items: center;
  gap: 8px;
}

.prediction-content {
  min-height: 400px;
}

.stat-card {
  text-align: center;
  padding: 20px;
  transition: all 0.3s;
}

.stat-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
}

.stat-label {
  font-size: 14px;
  color: #909399;
  margin-bottom: 12px;
}

.stat-value {
  font-size: 24px;
  font-weight: bold;
  color: #303133;
  margin-bottom: 8px;
}

.stat-growth {
  font-size: 14px;
  font-weight: bold;
}

.stat-growth.positive {
  color: #67c23a;
}

.stat-growth.negative {
  color: #f56c6c;
}

.text-success {
  color: #67c23a;
}

.text-danger {
  color: #f56c6c;
}

.text-sm {
  font-size: 12px;
}

.chart-container {
  width: 100%;
  border: 1px solid #e4e7ed;
  border-radius: 8px;
  padding: 16px;
  background: white;
}

@media (max-width: 768px) {
  .page-header {
    flex-direction: column;
    gap: 16px;
    align-items: flex-start;
  }

  .header-actions {
    flex-wrap: wrap;
  }

  .stat-value {
    font-size: 20px;
  }
}
</style>

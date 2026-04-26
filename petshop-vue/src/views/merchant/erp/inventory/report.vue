<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { 
  ElCard, ElRow, ElCol, ElTable, ElTableColumn, ElTag, ElButton, 
  ElDatePicker, ElSelect, ElOption, ElForm, ElFormItem, ElStatistic,
  ElIcon, ElTabs, ElTabPane, ElProgress
} from 'element-plus'
import { 
  TrendCharts, Goods, Money, Warning, Download, Timer, 
  PieChart, BarChart, LineChart
} from '@element-plus/icons-vue'
import { useAsync } from '@/composables/useAsync'
import * as echarts from 'echarts'
import { onUnmounted, nextTick } from 'vue'

interface InventoryStats {
  totalSkus: number
  totalInventoryValue: number
  warningCount: number
  totalInCount: number
  totalOutCount: number
}

interface TurnoverData {
  productId: number
  productName: string
  inventoryValue: number
  salesValue: number
  turnoverRate: number
}

interface SlowMovingProduct {
  productId: number
  productName: string
  currentStock: number
  inventoryValue: number
  daysWithoutSale: number
  slowMovingLevel: string
}

const stats = ref<InventoryStats | null>(null)
const turnoverData = ref<TurnoverData[]>([])
const slowMovingProducts = ref<SlowMovingProduct[]>([])

const dateRange = ref<[Date, Date]>([
  new Date(new Date().getTime() - 30 * 24 * 60 * 60 * 1000),
  new Date()
])

const slowMovingDays = ref(90)
const activeTab = ref('summary')

const chartRefs = {
  turnover: ref<HTMLElement | null>(null),
  abc: ref<HTMLElement | null>(null),
  age: ref<HTMLElement | null>(null),
  structure: ref<HTMLElement | null>(null)
}

let charts: { [key: string]: echarts.ECharts | null } = {
  turnover: null,
  abc: null,
  age: null,
  structure: null
}

const merchantId = 1

const { loading: statsLoading, execute: fetchStats } = useAsync<InventoryStats>(
  async () => {
    const response = await fetch(`/api/merchant/erp/inventory/stats/summary-report?merchantId=${merchantId}`)
    const data = await response.json()
    return data.data
  }
)

const { loading: turnoverLoading, execute: fetchTurnover } = useAsync<any>(
  async () => {
    const startDate = dateRange.value[0].toISOString()
    const endDate = dateRange.value[1].toISOString()
    const response = await fetch(
      `/api/merchant/erp/inventory/stats/turnover-rate?merchantId=${merchantId}&startDate=${startDate}&endDate=${endDate}`
    )
    const data = await response.json()
    return data.data
  }
)

const { loading: slowMovingLoading, execute: fetchSlowMoving } = useAsync<any>(
  async () => {
    const response = await fetch(
      `/api/merchant/erp/inventory/stats/slow-moving?merchantId=${merchantId}&days=${slowMovingDays.value}`
    )
    const data = await response.json()
    return data.data
  }
)

const { loading: abcLoading, execute: fetchAbc } = useAsync<any>(
  async () => {
    const response = await fetch(
      `/api/merchant/erp/inventory/stats/abc-analysis?merchantId=${merchantId}`
    )
    const data = await response.json()
    return data.data
  }
)

const { loading: ageLoading, execute: fetchAge } = useAsync<any>(
  async () => {
    const response = await fetch(
      `/api/merchant/erp/inventory/stats/age-analysis?merchantId=${merchantId}`
    )
    const data = await response.json()
    return data.data
  }
)

const { loading: structureLoading, execute: fetchStructure } = useAsync<any>(
  async () => {
    const response = await fetch(
      `/api/merchant/erp/inventory/stats/structure-analysis?merchantId=${merchantId}`
    )
    const data = await response.json()
    return data.data
  }
)

const formatCurrency = (value: number) => {
  return `¥${value.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
}

const getSlowMovingLevelTagType = (level: string) => {
  const map: Record<string, string> = {
    '严重滞销': 'danger',
    '重度滞销': 'warning',
    '中度滞销': 'warning',
    '轻度滞销': 'info'
  }
  return map[level] || 'info'
}

const initTurnoverChart = (data: any) => {
  if (!chartRefs.turnover.value) return
  
  charts.turnover = echarts.init(chartRefs.turnover.value)
  
  const option: echarts.EChartsOption = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      }
    },
    legend: {
      data: ['库存价值', '销售金额'],
      bottom: 0
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '15%',
      top: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: data.productTurnover.slice(0, 10).map((item: any) => item.productName),
      axisLabel: {
        rotate: 45,
        interval: 0
      }
    },
    yAxis: {
      type: 'value',
      name: '金额'
    },
    series: [
      {
        name: '库存价值',
        type: 'bar',
        data: data.productTurnover.slice(0, 10).map((item: any) => item.inventoryValue),
        itemStyle: {
          color: '#409eff'
        }
      },
      {
        name: '销售金额',
        type: 'bar',
        data: data.productTurnover.slice(0, 10).map((item: any) => item.salesValue),
        itemStyle: {
          color: '#67c23a'
        }
      }
    ]
  }
  
  charts.turnover.setOption(option)
}

const initAbcChart = (data: any) => {
  if (!chartRefs.abc.value) return
  
  charts.abc = echarts.init(chartRefs.abc.value)
  
  const abcCount = [
    { name: 'A 类', value: data.abcCount.A || 0 },
    { name: 'B 类', value: data.abcCount.B || 0 },
    { name: 'C 类', value: data.abcCount.C || 0 }
  ]
  
  const option: echarts.EChartsOption = {
    tooltip: {
      trigger: 'item'
    },
    legend: {
      orient: 'vertical',
      left: 'left'
    },
    series: [
      {
        name: 'ABC 分类',
        type: 'pie',
        radius: '50%',
        data: abcCount,
        emphasis: {
          itemStyle: {
            shadowBlur: 10,
            shadowOffsetX: 0,
            shadowColor: 'rgba(0, 0, 0, 0.5)'
          }
        },
        label: {
          formatter: '{b}: {c} ({d}%)'
        }
      }
    ]
  }
  
  charts.abc.setOption(option)
}

const initAgeChart = (data: any) => {
  if (!chartRefs.age.value) return
  
  charts.age = echarts.init(chartRefs.age.value)
  
  const ageData = Object.values(data.ageDistribution).map((item: any) => ({
    name: item.ageGroup,
    value: item.percentage
  }))
  
  const option: echarts.EChartsOption = {
    tooltip: {
      trigger: 'item'
    },
    legend: {
      orient: 'vertical',
      left: 'left'
    },
    series: [
      {
        name: '库龄分布',
        type: 'pie',
        radius: '50%',
        data: ageData,
        emphasis: {
          itemStyle: {
            shadowBlur: 10,
            shadowOffsetX: 0,
            shadowColor: 'rgba(0, 0, 0, 0.5)'
          }
        },
        label: {
          formatter: '{b}: {d}%'
        }
      }
    ]
  }
  
  charts.age.setOption(option)
}

const initStructureChart = (data: any) => {
  if (!chartRefs.structure.value) return
  
  charts.structure = echarts.init(chartRefs.structure.value)
  
  const structureData = Object.values(data.structureData).map((item: any) => ({
    name: item.category,
    value: item.percentage
  }))
  
  const option: echarts.EChartsOption = {
    tooltip: {
      trigger: 'item'
    },
    legend: {
      orient: 'vertical',
      left: 'left'
    },
    series: [
      {
        name: '库存结构',
        type: 'pie',
        radius: '50%',
        data: structureData,
        emphasis: {
          itemStyle: {
            shadowBlur: 10,
            shadowOffsetX: 0,
            shadowColor: 'rgba(0, 0, 0, 0.5)'
          }
        },
        label: {
          formatter: '{b}: {d}%'
        }
      }
    ]
  }
  
  charts.structure.setOption(option)
}

const handleExport = () => {
  console.log('Export report')
}

const handleDateRangeChange = async () => {
  await fetchTurnover()
}

const handleSlowMovingDaysChange = async () => {
  await fetchSlowMoving()
}

onMounted(async () => {
  const statsResult = await fetchStats()
  if (statsResult) {
    stats.value = statsResult
  }
  
  const turnoverResult = await fetchTurnover()
  if (turnoverResult) {
    turnoverData.value = turnoverResult.productTurnover || []
    await nextTick()
    initTurnoverChart(turnoverResult)
  }
  
  const slowMovingResult = await fetchSlowMoving()
  if (slowMovingResult) {
    slowMovingProducts.value = slowMovingResult.slowMovingProducts || []
  }
  
  const abcResult = await fetchAbc()
  if (abcResult) {
    await nextTick()
    initAbcChart(abcResult)
  }
  
  const ageResult = await fetchAge()
  if (ageResult) {
    await nextTick()
    initAgeChart(ageResult)
  }
  
  const structureResult = await fetchStructure()
  if (structureResult) {
    await nextTick()
    initStructureChart(structureResult)
  }
})

onUnmounted(() => {
  Object.values(charts).forEach(chart => {
    chart?.dispose()
  })
})
</script>

<template>
  <div class="inventory-report">
    <el-tabs v-model="activeTab" type="border-card">
      <el-tab-pane label="库存概览" name="summary">
        <el-row :gutter="16" class="stats-row">
          <el-col :span="4">
            <el-card shadow="hover" class="stat-card">
              <div class="stat-icon goods-icon">
                <el-icon><Goods /></el-icon>
              </div>
              <div class="stat-content">
                <div class="stat-label">总库存 SKU 数</div>
                <el-statistic :value="stats?.totalSkus || 0" />
              </div>
            </el-card>
          </el-col>
          
          <el-col :span="5">
            <el-card shadow="hover" class="stat-card">
              <div class="stat-icon money-icon">
                <el-icon><Money /></el-icon>
              </div>
              <div class="stat-content">
                <div class="stat-label">库存总金额</div>
                <el-statistic 
                  :value="stats?.totalInventoryValue || 0" 
                  :precision="2"
                  :formatter="formatCurrency"
                />
              </div>
            </el-card>
          </el-col>
          
          <el-col :span="5">
            <el-card shadow="hover" class="stat-card warning-card">
              <div class="stat-icon warning-icon">
                <el-icon><Warning /></el-icon>
              </div>
              <div class="stat-content">
                <div class="stat-label">预警商品数</div>
                <el-statistic :value="stats?.warningCount || 0" />
              </div>
            </el-card>
          </el-col>
          
          <el-col :span="5">
            <el-card shadow="hover" class="stat-card">
              <div class="stat-icon in-icon">
                <el-icon><Download /></el-icon>
              </div>
              <div class="stat-content">
                <div class="stat-label">期间入库数</div>
                <el-statistic :value="stats?.totalInCount || 0" />
              </div>
            </el-card>
          </el-col>
          
          <el-col :span="5">
            <el-card shadow="hover" class="stat-card">
              <div class="stat-icon out-icon">
                <el-icon><TrendCharts /></el-icon>
              </div>
              <div class="stat-content">
                <div class="stat-label">期间出库数</div>
                <el-statistic :value="stats?.totalOutCount || 0" />
              </div>
            </el-card>
          </el-col>
        </el-row>
      </el-tab-pane>

      <el-tab-pane label="库存周转率" name="turnover">
        <el-card>
          <template #header>
            <div class="card-header">
              <span class="card-title">
                <el-icon><LineChart /></el-icon>
                库存周转率分析
              </span>
              <el-form :inline="true">
                <el-form-item label="日期范围">
                  <el-date-picker
                    v-model="dateRange"
                    type="daterange"
                    range-separator="至"
                    start-placeholder="开始日期"
                    end-placeholder="结束日期"
                    @change="handleDateRangeChange"
                  />
                </el-form-item>
              </el-form>
            </div>
          </template>
          
          <div ref="chartRefs.turnover" class="chart" v-loading="turnoverLoading"></div>
          
          <el-table :data="turnoverData" style="margin-top: 20px" v-loading="turnoverLoading">
            <el-table-column prop="productName" label="商品名称" min-width="180" />
            <el-table-column label="库存价值" width="120">
              <template #default="{ row }">
                {{ formatCurrency(row.inventoryValue) }}
              </template>
            </el-table-column>
            <el-table-column label="销售金额" width="120">
              <template #default="{ row }">
                {{ formatCurrency(row.salesValue) }}
              </template>
            </el-table-column>
            <el-table-column label="周转率" width="100">
              <template #default="{ row }">
                {{ (row.turnoverRate * 100).toFixed(2) }}%
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-tab-pane>

      <el-tab-pane label="滞销品分析" name="slow-moving">
        <el-card>
          <template #header>
            <div class="card-header">
              <span class="card-title">
                <el-icon><BarChart /></el-icon>
                滞销品分析
              </span>
              <el-form :inline="true">
                <el-form-item label="滞销天数">
                  <el-select v-model="slowMovingDays" @change="handleSlowMovingDaysChange">
                    <el-option label="30 天" :value="30" />
                    <el-option label="60 天" :value="60" />
                    <el-option label="90 天" :value="90" />
                    <el-option label="180 天" :value="180" />
                  </el-select>
                </el-form-item>
              </el-form>
            </div>
          </template>
          
          <el-table :data="slowMovingProducts" v-loading="slowMovingLoading">
            <el-table-column prop="productName" label="商品名称" min-width="180" show-overflow-tooltip />
            <el-table-column label="当前库存" width="100">
              <template #default="{ row }">
                {{ row.currentStock }}
              </template>
            </el-table-column>
            <el-table-column label="库存价值" width="120">
              <template #default="{ row }">
                {{ formatCurrency(row.inventoryValue) }}
              </template>
            </el-table-column>
            <el-table-column label="未销售天数" width="120">
              <template #default="{ row }">
                {{ row.daysWithoutSale }} 天
              </template>
            </el-table-column>
            <el-table-column label="滞销等级" width="100">
              <template #default="{ row }">
                <el-tag :type="getSlowMovingLevelTagType(row.slowMovingLevel)" size="small">
                  {{ row.slowMovingLevel }}
                </el-tag>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-tab-pane>

      <el-tab-pane label="ABC 分析" name="abc">
        <el-row :gutter="16">
          <el-col :span="12">
            <el-card>
              <template #header>
                <span class="card-title">ABC 分类占比</span>
              </template>
              <div ref="chartRefs.abc" class="chart" v-loading="abcLoading"></div>
            </el-card>
          </el-col>
          
          <el-col :span="12">
            <el-card>
              <template #header>
                <span class="card-title">ABC 分析说明</span>
              </template>
              <div class="abc-description">
                <el-descriptions :column="1" border>
                  <el-descriptions-item label="A 类商品">
                    占库存总金额 70% 的商品，需要重点管理
                  </el-descriptions-item>
                  <el-descriptions-item label="B 类商品">
                    占库存总金额 20% 的商品，需要常规管理
                  </el-descriptions-item>
                  <el-descriptions-item label="C 类商品">
                    占库存总金额 10% 的商品，可以简化管理
                  </el-descriptions-item>
                </el-descriptions>
              </div>
            </el-card>
          </el-col>
        </el-row>
      </el-tab-pane>

      <el-tab-pane label="库龄分析" name="age">
        <el-row :gutter="16">
          <el-col :span="12">
            <el-card>
              <template #header>
                <span class="card-title">库龄分布</span>
              </template>
              <div ref="chartRefs.age" class="chart" v-loading="ageLoading"></div>
            </el-card>
          </el-col>
          
          <el-col :span="12">
            <el-card>
              <template #header>
                <span class="card-title">库龄说明</span>
              </template>
              <div class="age-description">
                <el-descriptions :column="1" border>
                  <el-descriptions-item label="0-30 天">
                    新鲜库存，周转良好
                  </el-descriptions-item>
                  <el-descriptions-item label="31-60 天">
                    正常库存，需关注周转
                  </el-descriptions-item>
                  <el-descriptions-item label="61-90 天">
                    较长库存，需促销处理
                  </el-descriptions-item>
                  <el-descriptions-item label="91-180 天">
                    积压库存，需重点处理
                  </el-descriptions-item>
                  <el-descriptions-item label="180 天以上">
                    严重积压，考虑清仓
                  </el-descriptions-item>
                </el-descriptions>
              </div>
            </el-card>
          </el-col>
        </el-row>
      </el-tab-pane>

      <el-tab-pane label="库存结构" name="structure">
        <el-row :gutter="16">
          <el-col :span="12">
            <el-card>
              <template #header>
                <span class="card-title">库存分类结构</span>
              </template>
              <div ref="chartRefs.structure" class="chart" v-loading="structureLoading"></div>
            </el-card>
          </el-col>
          
          <el-col :span="12">
            <el-card>
              <template #header>
                <span class="card-title">结构分析</span>
              </template>
              <div class="structure-description">
                <p>库存结构分析帮助您了解各类商品在总库存中的占比情况。</p>
                <p>合理的库存结构可以：</p>
                <ul>
                  <li>优化资金占用</li>
                  <li>提高周转效率</li>
                  <li>降低库存风险</li>
                  <li>满足客户需求</li>
                </ul>
              </div>
            </el-card>
          </el-col>
        </el-row>
      </el-tab-pane>
    </el-tabs>

    <div class="toolbar">
      <el-button type="primary" :icon="Download" @click="handleExport">
        导出报表
      </el-button>
    </div>
  </div>
</template>

<style scoped>
.inventory-report {
  padding: 0;
}

.stats-row {
  margin-bottom: 16px;
}

.stat-card {
  border-radius: 12px;
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 8px;
  height: 100%;
}

.stat-icon {
  width: 64px;
  height: 64px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.stat-icon .el-icon {
  font-size: 32px;
  color: #fff;
}

.goods-icon {
  background: linear-gradient(135deg, #409eff 0%, #66b1ff 100%);
}

.money-icon {
  background: linear-gradient(135deg, #67c23a 0%, #85ce61 100%);
}

.warning-icon {
  background: linear-gradient(135deg, #e6a23c 0%, #ebb563 100%);
}

.in-icon {
  background: linear-gradient(135deg, #909399 0%, #a6a9ad 100%);
}

.out-icon {
  background: linear-gradient(135deg, #f56c6c 0%, #f78989 100%);
}

.stat-content {
  flex: 1;
  min-width: 0;
}

.stat-label {
  font-size: 13px;
  color: #909399;
  margin-bottom: 8px;
}

.stat-content :deep(.el-statistic__content) {
  font-size: 24px;
  font-weight: 600;
  color: #303133;
}

.warning-card .stat-content :deep(.el-statistic__content) {
  color: #e6a23c;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-title {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
  display: flex;
  align-items: center;
  gap: 8px;
}

.chart {
  height: 400px;
  width: 100%;
}

.abc-description,
.age-description,
.structure-description {
  padding: 20px;
}

.structure-description ul {
  padding-left: 20px;
  margin-top: 10px;
}

.structure-description li {
  margin-bottom: 8px;
}

.toolbar {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}
</style>

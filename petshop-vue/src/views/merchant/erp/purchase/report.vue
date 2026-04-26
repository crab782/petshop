<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed } from 'vue'
import {
  ElCard, ElRow, ElCol, ElButton, ElSelect, ElOption, ElDatePicker, ElTable, ElTableColumn,
  ElStatistic, ElRadio, ElRadioGroup, ElMessage, ElEmpty
} from 'element-plus'
import { Download, TrendCharts, PieChart, LineChart, BarChart } from '@element-plus/icons-vue'
import type { EChartsOption } from 'echarts'
import * as echarts from 'echarts'
import { useAsync } from '@/composables/useAsync'

interface PurchaseStats {
  monthPurchaseAmount: number
  orderCount: number
  avgOrderValue: number
  supplierCount: number
  monthGrowthRate: number
  monthlyData: MonthlyData[]
  supplierData: SupplierData[]
  priceTrendData: PriceTrendData[]
  topProducts: TopProduct[]
}

interface MonthlyData {
  month: string
  amount: number
  orderCount: number
}

interface SupplierData {
  name: string
  amount: number
  orderCount: number
}

interface PriceTrendData {
  date: string
  productName: string
  price: number
}

interface TopProduct {
  name: string
  purchaseCount: number
  amount: number
}

const stats = ref<PurchaseStats | null>(null)
const purchaseChartRef = ref<HTMLElement | null>(null)
const supplierChartRef = ref<HTMLElement | null>(null)
const priceTrendChartRef = ref<HTMLElement | null>(null)

let purchaseChartInstance: echarts.ECharts | null = null
let supplierChartInstance: echarts.ECharts | null = null
let priceTrendChartInstance: echarts.ECharts | null = null

const timeRange = ref<'month' | 'quarter' | 'year'>('month')
const selectedMonth = ref<Date>(new Date())

const { loading, error, execute } = useAsync<PurchaseStats>(
  () => Promise.resolve({
    monthPurchaseAmount: 125600,
    orderCount: 28,
    avgOrderValue: 4485.71,
    supplierCount: 24,
    monthGrowthRate: 12.5,
    monthlyData: [
      { month: '2023-08', amount: 85600, orderCount: 22 },
      { month: '2023-09', amount: 92300, orderCount: 25 },
      { month: '2023-10', amount: 78900, orderCount: 20 },
      { month: '2023-11', amount: 105000, orderCount: 26 },
      { month: '2023-12', amount: 118000, orderCount: 30 },
      { month: '2024-01', amount: 125600, orderCount: 28 }
    ],
    supplierData: [
      { name: '宠物食品有限公司', amount: 45800, orderCount: 8 },
      { name: '宠物用品批发商', amount: 38600, orderCount: 10 },
      { name: '宠物医疗器材公司', amount: 34500, orderCount: 6 },
      { name: '宠物玩具供应商', amount: 28900, orderCount: 7 },
      { name: '宠物服装供应商', amount: 18700, orderCount: 5 },
      { name: '其他供应商', amount: 24100, orderCount: 8 }
    ],
    priceTrendData: [
      { date: '2024-01-01', productName: '猫粮 - 皇家成猫粮 2kg', price: 145 },
      { date: '2024-01-08', productName: '猫粮 - 皇家成猫粮 2kg', price: 148 },
      { date: '2024-01-15', productName: '猫粮 - 皇家成猫粮 2kg', price: 150 },
      { date: '2024-01-22', productName: '猫粮 - 皇家成猫粮 2kg', price: 150 },
      { date: '2024-01-29', productName: '猫粮 - 皇家成猫粮 2kg', price: 152 },
      { date: '2024-01-01', productName: '狗粮 - 渴望鸡肉味 1kg', price: 98 },
      { date: '2024-01-08', productName: '狗粮 - 渴望鸡肉味 1kg', price: 98 },
      { date: '2024-01-15', productName: '狗粮 - 渴望鸡肉味 1kg', price: 100 },
      { date: '2024-01-22', productName: '狗粮 - 渴望鸡肉味 1kg', price: 100 },
      { date: '2024-01-29', productName: '狗粮 - 渴望鸡肉味 1kg', price: 102 }
    ],
    topProducts: [
      { name: '猫粮 - 皇家成猫粮 2kg', purchaseCount: 450, amount: 67500 },
      { name: '狗粮 - 渴望鸡肉味 1kg', purchaseCount: 380, amount: 38000 },
      { name: '猫砂 - 豆腐猫砂 6L', purchaseCount: 520, amount: 18200 },
      { name: '宠物沐浴露 - 除臭杀菌', purchaseCount: 280, amount: 23800 },
      { name: '猫抓板 - 瓦楞纸', purchaseCount: 350, amount: 8750 },
      { name: '宠物牵引绳 - 中型犬', purchaseCount: 200, amount: 9000 },
      { name: '宠物项圈 - 可调节', purchaseCount: 300, amount: 6000 },
      { name: '体温计 - 电子', purchaseCount: 150, amount: 12000 },
      { name: '注射器 - 一次性', purchaseCount: 1500, amount: 3000 },
      { name: '宠物 T 恤 - 中号', purchaseCount: 180, amount: 9000 }
    ]
  })
)

const formatCurrency = (value: number) => {
  return `¥${value.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
}

const initPurchaseChart = () => {
  if (!purchaseChartRef.value || !stats.value?.monthlyData) return
  
  purchaseChartInstance = echarts.init(purchaseChartRef.value)
  
  const option: EChartsOption = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      }
    },
    legend: {
      data: ['采购金额', '订单数'],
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
      data: stats.value.monthlyData.map(item => item.month)
    },
    yAxis: [
      {
        type: 'value',
        name: '金额',
        position: 'left',
        axisLabel: {
          formatter: (value) => `¥${(value / 1000).toFixed(0)}k`
        }
      },
      {
        type: 'value',
        name: '订单数',
        position: 'right',
        axisLabel: {
          formatter: (value) => `${value}单`
        }
      }
    ],
    series: [
      {
        name: '采购金额',
        type: 'bar',
        data: stats.value.monthlyData.map(item => item.amount),
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: '#409eff' },
            { offset: 1, color: '#66b1ff' }
          ])
        },
        barWidth: '40%'
      },
      {
        name: '订单数',
        type: 'line',
        yAxisIndex: 1,
        data: stats.value.monthlyData.map(item => item.orderCount),
        itemStyle: {
          color: '#67c23a'
        },
        lineStyle: {
          width: 3
        },
        symbol: 'circle',
        symbolSize: 8
      }
    ]
  }
  
  purchaseChartInstance.setOption(option)
}

const initSupplierChart = () => {
  if (!supplierChartRef.value || !stats.value?.supplierData) return
  
  supplierChartInstance = echarts.init(supplierChartRef.value)
  
  const option: EChartsOption = {
    tooltip: {
      trigger: 'item',
      formatter: '{b}: ¥{c} ({d}%)'
    },
    legend: {
      orient: 'vertical',
      left: 'left',
      top: 'middle'
    },
    series: [
      {
        name: '采购金额',
        type: 'pie',
        radius: ['40%', '70%'],
        center: ['60%', '50%'],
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
        data: stats.value.supplierData.map(item => ({
          name: item.name,
          value: item.amount
        }))
      }
    ]
  }
  
  supplierChartInstance.setOption(option)
}

const initPriceTrendChart = () => {
  if (!priceTrendChartRef.value || !stats.value?.priceTrendData) return
  
  priceTrendChartInstance = echarts.init(priceTrendChartRef.value)
  
  const products = Array.from(new Set(stats.value.priceTrendData.map(item => item.productName)))
  
  const option: EChartsOption = {
    tooltip: {
      trigger: 'axis'
    },
    legend: {
      data: products,
      bottom: 0,
      type: 'scroll'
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
      boundaryGap: false,
      data: ['2024-01-01', '2024-01-08', '2024-01-15', '2024-01-22', '2024-01-29']
    },
    yAxis: {
      type: 'value',
      name: '价格',
      axisLabel: {
        formatter: '¥{value}'
      }
    },
    series: products.map((productName, index) => {
      const productData = stats.value!.priceTrendData
        .filter(item => item.productName === productName)
        .map(item => item.price)
      
      const colors = ['#5470c6', '#91cc75', '#fac858', '#ee6666', '#73c0de']
      
      return {
        name: productName,
        type: 'line',
        smooth: true,
        data: productData,
        itemStyle: {
          color: colors[index % colors.length]
        },
        lineStyle: {
          width: 2
        },
        symbol: 'circle',
        symbolSize: 8
      }
    })
  }
  
  priceTrendChartInstance.setOption(option)
}

const handleResize = () => {
  purchaseChartInstance?.resize()
  supplierChartInstance?.resize()
  priceTrendChartInstance?.resize()
}

const handleTimeRangeChange = () => {
  execute().then(() => {
    setTimeout(() => {
      initPurchaseChart()
      initSupplierChart()
      initPriceTrendChart()
    }, 100)
  })
}

const handleExport = () => {
  ElMessage.success('报表导出功能开发中...')
}

const handleExportExcel = () => {
  ElMessage.success('Excel 导出功能开发中...')
}

onMounted(async () => {
  const result = await execute()
  if (result) {
    stats.value = result
    setTimeout(() => {
      initPurchaseChart()
      initSupplierChart()
      initPriceTrendChart()
    }, 100)
  }
  
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
  purchaseChartInstance?.dispose()
  supplierChartInstance?.dispose()
  priceTrendChartInstance?.dispose()
})
</script>

<template>
  <div class="purchase-report">
    <el-row :gutter="16" class="stats-row">
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-icon amount-icon">
            <el-icon><BarChart /></el-icon>
          </div>
          <div class="stat-content">
            <div class="stat-label">本月采购金额</div>
            <el-statistic 
              :value="stats?.monthPurchaseAmount || 0" 
              :precision="2"
              :formatter="formatCurrency"
            />
          </div>
        </el-card>
      </el-col>
      
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-icon order-icon">
            <el-icon><Document /></el-icon>
          </div>
          <div class="stat-content">
            <div class="stat-label">本月订单数</div>
            <el-statistic :value="stats?.orderCount || 0">
              <template #suffix>
                <span class="suffix-text">单</span>
              </template>
            </el-statistic>
          </div>
        </el-card>
      </el-col>
      
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-icon avg-icon">
            <el-icon><PieChart /></el-icon>
          </div>
          <div class="stat-content">
            <div class="stat-label">平均订单金额</div>
            <el-statistic 
              :value="stats?.avgOrderValue || 0" 
              :precision="2"
              :formatter="formatCurrency"
            />
          </div>
        </el-card>
      </el-col>
      
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-icon growth-icon">
            <el-icon><TrendCharts /></el-icon>
          </div>
          <div class="stat-content">
            <div class="stat-label">环比增长率</div>
            <el-statistic 
              :value="stats?.monthGrowthRate || 0" 
              :precision="2"
              suffix="%"
            >
              <template #prefix>
                <span :class="stats!.monthGrowthRate >= 0 ? 'positive' : 'negative'">
                  {{ stats!.monthGrowthRate >= 0 ? '+' : '' }}
                </span>
              </template>
            </el-statistic>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="16" class="filter-row">
      <el-col :span="24">
        <el-card shadow="hover">
          <template #header>
            <div class="card-header">
              <span class="card-title">报表筛选</span>
              <div class="export-buttons">
                <el-button type="primary" :icon="Download" @click="handleExport">
                  导出 PDF
                </el-button>
                <el-button type="success" :icon="Download" @click="handleExportExcel">
                  导出 Excel
                </el-button>
              </div>
            </div>
          </template>
          <el-form :inline="true">
            <el-form-item label="时间范围">
              <el-radio-group v-model="timeRange" @change="handleTimeRangeChange">
                <el-radio label="month">近 1 个月</el-radio>
                <el-radio label="quarter">近 3 个月</el-radio>
                <el-radio label="year">近 1 年</el-radio>
              </el-radio-group>
            </el-form-item>
            <el-form-item label="选择月份">
              <el-date-picker
                v-model="selectedMonth"
                type="month"
                placeholder="选择月份"
                @change="handleTimeRangeChange"
              />
            </el-form-item>
          </el-form>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="16" class="chart-row">
      <el-col :span="16">
        <el-card shadow="hover" class="chart-card">
          <template #header>
            <div class="card-header">
              <span class="card-title">
                <el-icon><BarChart /></el-icon>
                月度采购金额统计
              </span>
            </div>
          </template>
          <div ref="purchaseChartRef" class="chart" v-loading="loading"></div>
          <el-empty v-if="!loading && !stats?.monthlyData?.length" description="暂无数据" />
        </el-card>
      </el-col>

      <el-col :span="8">
        <el-card shadow="hover" class="chart-card">
          <template #header>
            <div class="card-header">
              <span class="card-title">
                <el-icon><PieChart /></el-icon>
                供应商采购金额占比
              </span>
            </div>
          </template>
          <div ref="supplierChartRef" class="chart" v-loading="loading"></div>
          <el-empty v-if="!loading && !stats?.supplierData?.length" description="暂无数据" />
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="16" class="chart-row">
      <el-col :span="24">
        <el-card shadow="hover" class="chart-card">
          <template #header>
            <div class="card-header">
              <span class="card-title">
                <el-icon><LineChart /></el-icon>
                主要商品价格趋势
              </span>
            </div>
          </template>
          <div ref="priceTrendChartRef" class="chart-large" v-loading="loading"></div>
          <el-empty v-if="!loading && !stats?.priceTrendData?.length" description="暂无数据" />
        </el-card>
      </el-col>
    </el-row>

    <el-card shadow="hover" class="table-card">
      <template #header>
        <div class="card-header">
          <span class="card-title">
            <el-icon><TrendCharts /></el-icon>
            采购商品 Top 10
          </span>
        </div>
      </template>
      <el-table :data="stats?.topProducts || []" v-loading="loading" style="width: 100%">
        <el-table-column type="index" label="排名" width="60" :formatter="(row, index) => index + 1" />
        <el-table-column prop="name" label="商品名称" min-width="250" show-overflow-tooltip />
        <el-table-column label="采购数量" width="120">
          <template #default="{ row }">
            {{ row.purchaseCount }}
          </template>
        </el-table-column>
        <el-table-column label="采购金额" width="140">
          <template #default="{ row }">
            <span class="amount-text">{{ formatCurrency(row.amount) }}</span>
          </template>
        </el-table-column>
        <el-table-column label="占比" width="120">
          <template #default="{ row }">
            <el-progress 
              :percentage="stats?.monthPurchaseAmount ? (row.amount / stats.monthPurchaseAmount * 100) : 0" 
              :stroke-width="18"
            />
          </template>
        </el-table-column>
      </el-table>
      <el-empty v-if="!loading && !stats?.topProducts?.length" description="暂无数据" />
    </el-card>
  </div>
</template>

<style scoped>
.purchase-report {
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

.amount-icon {
  background: linear-gradient(135deg, #409eff 0%, #66b1ff 100%);
}

.order-icon {
  background: linear-gradient(135deg, #67c23a 0%, #85ce61 100%);
}

.avg-icon {
  background: linear-gradient(135deg, #e6a23c 0%, #ebb563 100%);
}

.growth-icon {
  background: linear-gradient(135deg, #909399 0%, #a6a9ad 100%);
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

.suffix-text {
  font-size: 14px;
  color: #909399;
  margin-left: 4px;
}

.positive {
  color: #67c23a;
  font-weight: 600;
}

.negative {
  color: #f56c6c;
  font-weight: 600;
}

.filter-row {
  margin-bottom: 16px;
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

.card-title .el-icon {
  color: #409eff;
}

.export-buttons {
  display: flex;
  gap: 12px;
}

.chart-row {
  margin-bottom: 16px;
}

.chart-card {
  border-radius: 12px;
  height: 100%;
}

.chart {
  height: 320px;
  width: 100%;
}

.chart-large {
  height: 400px;
  width: 100%;
}

.table-card {
  border-radius: 12px;
}

.amount-text {
  color: #f56c6c;
  font-weight: 600;
  font-size: 15px;
}
</style>

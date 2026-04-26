<template>
  <div class="order-statistics-container">
    <el-card class="header-card">
      <div class="header-content">
        <div>
          <h2 class="page-title">订单统计</h2>
          <p class="page-description">平台订单数据分析与趋势</p>
        </div>
        <el-button @click="$router.back()">
          <el-icon><Back /></el-icon>
          返回
        </el-button>
      </div>
    </el-card>

    <el-card class="filter-card">
      <div class="filter-content">
        <el-form :inline="true">
          <el-form-item label="日期范围">
            <el-date-picker
              v-model="dateRange"
              type="daterange"
              range-separator="至"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              value-format="YYYY-MM-DD"
              @change="loadData"
            />
          </el-form-item>
          <el-form-item label="时间维度">
            <el-select v-model="dimension" placeholder="请选择" @change="loadData">
              <el-option label="按日" value="day" />
              <el-option label="按周" value="week" />
              <el-option label="按月" value="month" />
              <el-option label="按年" value="year" />
            </el-select>
          </el-form-item>
          <el-form-item label="订单类型">
            <el-select v-model="orderType" placeholder="请选择" @change="loadData">
              <el-option label="全部" value="all" />
              <el-option label="服务订单" value="service" />
              <el-option label="商品订单" value="product" />
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="loadData">
              <el-icon><Search /></el-icon>
              查询
            </el-button>
            <el-button type="success" @click="handleExport">
              <el-icon><Download /></el-icon>
              导出报表
            </el-button>
          </el-form-item>
        </el-form>
      </div>
    </el-card>

    <el-row :gutter="20" class="chart-row">
      <el-col :span="24">
        <el-card class="chart-card">
          <template #header>
            <span class="card-title">订单趋势图</span>
          </template>
          <div ref="trendChartRef" class="chart-container"></div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" class="chart-row">
      <el-col :span="12">
        <el-card class="chart-card">
          <template #header>
            <span class="card-title">订单类型占比</span>
          </template>
          <div ref="typeChartRef" class="chart-container"></div>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card class="chart-card">
          <template #header>
            <span class="card-title">订单状态分布</span>
          </template>
          <div ref="statusChartRef" class="chart-container"></div>
          <div class="status-legend">
            <div class="legend-item" v-for="item in statusLegend" :key="item.name">
              <span class="dot" :style="{ backgroundColor: item.color }"></span>
              <span class="label">{{ item.name }}</span>
              <span class="value">{{ item.value }} ({{ item.percentage }}%)</span>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" class="chart-row">
      <el-col :span="24">
        <el-card class="chart-card">
          <template #header>
            <span class="card-title">订单数据表格</span>
          </template>
          <el-table :data="tableData" style="width: 100%" max-height="400">
            <el-table-column prop="date" label="日期" width="120" />
            <el-table-column prop="serviceOrders" label="服务订单" width="100" />
            <el-table-column prop="productOrders" label="商品订单" width="100" />
            <el-table-column prop="totalOrders" label="总订单数" width="100">
              <template #default="{ row }">
                <strong>{{ row.totalOrders }}</strong>
              </template>
            </el-table-column>
            <el-table-column label="服务订单占比" width="200">
              <template #default="{ row }">
                <el-progress
                  :percentage="calculateServicePercentage(row)"
                  :color="serviceColor"
                />
              </template>
            </el-table-column>
            <el-table-column label="商品订单占比" width="200">
              <template #default="{ row }">
                <el-progress
                  :percentage="calculateProductPercentage(row)"
                  :color="productColor"
                />
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, computed } from 'vue'
import { ElMessage } from 'element-plus'
import * as echarts from 'echarts'
import type { EChartsOption } from 'echarts'
import {
  getOrderTrend,
  getOrderStatusDistribution,
  exportOrderData,
  type OrderTrendData,
  type OrderStatusDistribution,
  type TimeDimension
} from '@/api/admin/dataStatistics'
import { Back, Search, Download } from '@element-plus/icons-vue'

const dateRange = ref<[string, string]>()
const dimension = ref<TimeDimension>('day')
const orderType = ref<'all' | 'service' | 'product'>('all')
const trendChartRef = ref<HTMLElement>()
const typeChartRef = ref<HTMLElement>()
const statusChartRef = ref<HTMLElement>()

let trendChart: echarts.ECharts | null = null
let typeChart: echarts.ECharts | null = null
let statusChart: echarts.ECharts | null = null

const trendData = ref<OrderTrendData[]>([])
const statusDistribution = ref<OrderStatusDistribution>({
  pending: 0,
  paid: 0,
  shipped: 0,
  completed: 0,
  cancelled: 0
})

const tableData = ref<OrderTrendData[]>([])

const serviceColor = [{ color: '#409EFF', percentage: 50 }]
const productColor = [{ color: '#67C23A', percentage: 50 }]

const statusLegend = computed(() => {
  const total = Object.values(statusDistribution.value).reduce((a, b) => a + b, 0)
  return [
    { name: '待支付', value: statusDistribution.value.pending, color: '#F56C6C', percentage: total ? ((statusDistribution.value.pending / total) * 100).toFixed(1) : 0 },
    { name: '已支付', value: statusDistribution.value.paid, color: '#409EFF', percentage: total ? ((statusDistribution.value.paid / total) * 100).toFixed(1) : 0 },
    { name: '已发货', value: statusDistribution.value.shipped, color: '#E6A23C', percentage: total ? ((statusDistribution.value.shipped / total) * 100).toFixed(1) : 0 },
    { name: '已完成', value: statusDistribution.value.completed, color: '#67C23A', percentage: total ? ((statusDistribution.value.completed / total) * 100).toFixed(1) : 0 },
    { name: '已取消', value: statusDistribution.value.cancelled, color: '#909399', percentage: total ? ((statusDistribution.value.cancelled / total) * 100).toFixed(1) : 0 }
  ]
})

const formatNumber = (num: number): string => {
  return num.toLocaleString('zh-CN')
}

const calculateServicePercentage = (row: OrderTrendData): number => {
  if (row.totalOrders === 0) return 0
  return Math.round((row.serviceOrders / row.totalOrders) * 100)
}

const calculateProductPercentage = (row: OrderTrendData): number => {
  if (row.totalOrders === 0) return 0
  return Math.round((row.productOrders / row.totalOrders) * 100)
}

const loadData = async () => {
  if (!dateRange.value) {
    const endDate = new Date()
    const startDate = new Date()
    startDate.setDate(startDate.getDate() - 7)
    dateRange.value = [
      startDate.toISOString().split('T')[0],
      endDate.toISOString().split('T')[0]
    ]
  }
  
  await loadTrendData()
  await loadStatusDistribution()
}

const loadTrendData = async () => {
  if (!trendChartRef.value || !dateRange.value) return
  
  try {
    const [startDate, endDate] = dateRange.value
    
    trendData.value = await getOrderTrend({
      startDate,
      endDate,
      dimension: dimension.value,
      type: orderType.value === 'all' ? undefined : orderType.value
    })
    
    tableData.value = trendData.value
    
    initTrendChart()
    initTypeChart()
  } catch (error) {
    ElMessage.error('加载订单趋势数据失败')
  }
}

const loadStatusDistribution = async () => {
  if (!statusChartRef.value || !dateRange.value) return
  
  try {
    const [startDate, endDate] = dateRange.value
    
    statusDistribution.value = await getOrderStatusDistribution({
      startDate,
      endDate
    })
    
    initStatusChart()
  } catch (error) {
    ElMessage.error('加载订单状态分布失败')
  }
}

const initTrendChart = () => {
  if (!trendChartRef.value) return
  
  if (!trendChart) {
    trendChart = echarts.init(trendChartRef.value)
  }
  
  const option: EChartsOption = {
    tooltip: {
      trigger: 'axis'
    },
    legend: {
      data: ['服务订单', '商品订单', '总订单']
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: trendData.value.map(item => item.date)
    },
    yAxis: {
      type: 'value'
    },
    series: [
      {
        name: '服务订单',
        type: 'line',
        smooth: true,
        data: trendData.value.map(item => item.serviceOrders),
        itemStyle: { color: '#409EFF' }
      },
      {
        name: '商品订单',
        type: 'line',
        smooth: true,
        data: trendData.value.map(item => item.productOrders),
        itemStyle: { color: '#67C23A' }
      },
      {
        name: '总订单',
        type: 'line',
        smooth: true,
        data: trendData.value.map(item => item.totalOrders),
        itemStyle: { color: '#E6A23C' },
        lineStyle: { width: 3 }
      }
    ]
  }
  
  trendChart.setOption(option)
}

const initTypeChart = () => {
  if (!typeChartRef.value) return
  
  if (!typeChart) {
    typeChart = echarts.init(typeChartRef.value)
  }
  
  const totalService = trendData.value.reduce((sum, item) => sum + item.serviceOrders, 0)
  const totalProduct = trendData.value.reduce((sum, item) => sum + item.productOrders, 0)
  
  const option: EChartsOption = {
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
        name: '订单类型',
        type: 'pie',
        radius: '60%',
        data: [
          {
            value: totalService,
            name: '服务订单',
            itemStyle: { color: '#409EFF' }
          },
          {
            value: totalProduct,
            name: '商品订单',
            itemStyle: { color: '#67C23A' }
          }
        ],
        emphasis: {
          itemStyle: {
            shadowBlur: 10,
            shadowOffsetX: 0,
            shadowColor: 'rgba(0, 0, 0, 0.5)'
          }
        }
      }
    ]
  }
  
  typeChart.setOption(option)
}

const initStatusChart = () => {
  if (!statusChartRef.value) return
  
  if (!statusChart) {
    statusChart = echarts.init(statusChartRef.value)
  }
  
  const option: EChartsOption = {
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
        name: '订单状态',
        type: 'pie',
        radius: '60%',
        data: [
          {
            value: statusDistribution.value.pending,
            name: '待支付',
            itemStyle: { color: '#F56C6C' }
          },
          {
            value: statusDistribution.value.paid,
            name: '已支付',
            itemStyle: { color: '#409EFF' }
          },
          {
            value: statusDistribution.value.shipped,
            name: '已发货',
            itemStyle: { color: '#E6A23C' }
          },
          {
            value: statusDistribution.value.completed,
            name: '已完成',
            itemStyle: { color: '#67C23A' }
          },
          {
            value: statusDistribution.value.cancelled,
            name: '已取消',
            itemStyle: { color: '#909399' }
          }
        ],
        emphasis: {
          itemStyle: {
            shadowBlur: 10,
            shadowOffsetX: 0,
            shadowColor: 'rgba(0, 0, 0, 0.5)'
          }
        }
      }
    ]
  }
  
  statusChart.setOption(option)
}

const handleExport = async () => {
  if (!dateRange.value) {
    ElMessage.warning('请选择日期范围')
    return
  }
  
  try {
    const [startDate, endDate] = dateRange.value
    
    const blob = await exportOrderData({
      startDate,
      endDate,
      dimension: dimension.value,
      type: orderType.value === 'all' ? undefined : orderType.value
    })
    
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `订单统计报表_${startDate}_${endDate}.xlsx`
    link.click()
    window.URL.revokeObjectURL(url)
    
    ElMessage.success('导出成功')
  } catch (error) {
    ElMessage.error('导出失败')
  }
}

const handleResize = () => {
  trendChart?.resize()
  typeChart?.resize()
  statusChart?.resize()
}

onMounted(() => {
  const endDate = new Date()
  const startDate = new Date()
  startDate.setDate(startDate.getDate() - 7)
  dateRange.value = [
    startDate.toISOString().split('T')[0],
    endDate.toISOString().split('T')[0]
  ]
  
  loadData()
  window.addEventListener('resize', handleResize)
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', handleResize)
  trendChart?.dispose()
  typeChart?.dispose()
  statusChart?.dispose()
})
</script>

<style scoped lang="scss">
.order-statistics-container {
  padding: 20px;
  
  .header-card {
    margin-bottom: 20px;
    
    .header-content {
      display: flex;
      justify-content: space-between;
      align-items: center;
      
      .page-title {
        font-size: 24px;
        font-weight: bold;
        margin: 0 0 8px 0;
        color: #303133;
      }
      
      .page-description {
        font-size: 14px;
        color: #909399;
        margin: 0;
      }
    }
  }
  
  .filter-card {
    margin-bottom: 20px;
    
    .filter-content {
      .el-form {
        display: flex;
        flex-wrap: wrap;
        gap: 12px;
      }
    }
  }
  
  .chart-row {
    margin-bottom: 20px;
    
    .chart-card {
      .card-title {
        font-size: 16px;
        font-weight: bold;
        color: #303133;
      }
      
      .chart-container {
        height: 350px;
        width: 100%;
      }
      
      .status-legend {
        margin-top: 20px;
        padding: 16px;
        background: #f5f7fa;
        border-radius: 4px;
        
        .legend-item {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 8px 0;
          border-bottom: 1px solid #e4e7ed;
          
          &:last-child {
            border-bottom: none;
          }
          
          .dot {
            width: 12px;
            height: 12px;
            border-radius: 50%;
            flex-shrink: 0;
          }
          
          .label {
            flex: 1;
            font-size: 14px;
            color: #606266;
          }
          
          .value {
            font-size: 14px;
            font-weight: bold;
            color: #303133;
          }
        }
      }
    }
  }
}
</style>

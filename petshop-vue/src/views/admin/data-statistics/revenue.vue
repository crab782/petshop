<template>
  <div class="revenue-statistics-container">
    <el-card class="header-card">
      <div class="header-content">
        <div>
          <h2 class="page-title">营收统计</h2>
          <p class="page-description">平台营收数据分析与趋势</p>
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
            <span class="card-title">营收趋势图</span>
          </template>
          <div ref="trendChartRef" class="chart-container"></div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" class="chart-row">
      <el-col :span="12">
        <el-card class="chart-card">
          <template #header>
            <span class="card-title">营收构成</span>
          </template>
          <div ref="compositionChartRef" class="chart-container"></div>
          <div class="composition-summary">
            <div class="summary-item">
              <span class="label">服务收入</span>
              <span class="value" style="color: #409EFF">¥{{ formatNumber(compositionData.serviceRevenue) }}</span>
              <span class="rate">{{ compositionData.serviceRate }}%</span>
            </div>
            <div class="summary-item">
              <span class="label">商品收入</span>
              <span class="value" style="color: #67C23A">¥{{ formatNumber(compositionData.productRevenue) }}</span>
              <span class="rate">{{ compositionData.productRate }}%</span>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card class="chart-card">
          <template #header>
            <span class="card-title">数据表格</span>
          </template>
          <el-table :data="tableData" style="width: 100%" max-height="400">
            <el-table-column prop="date" label="日期" width="120" />
            <el-table-column prop="serviceRevenue" label="服务收入 (¥)" width="120">
              <template #default="{ row }">
                {{ formatNumber(row.serviceRevenue) }}
              </template>
            </el-table-column>
            <el-table-column prop="productRevenue" label="商品收入 (¥)" width="120">
              <template #default="{ row }">
                {{ formatNumber(row.productRevenue) }}
              </template>
            </el-table-column>
            <el-table-column prop="totalRevenue" label="总收入 (¥)" width="120">
              <template #default="{ row }">
                <strong>{{ formatNumber(row.totalRevenue) }}</strong>
              </template>
            </el-table-column>
            <el-table-column label="占比">
              <template #default="{ row }">
                <el-progress
                  :percentage="calculatePercentage(row)"
                  :color="customColors"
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
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { ElMessage } from 'element-plus'
import * as echarts from 'echarts'
import type { EChartsOption } from 'echarts'
import {
  getRevenueTrend,
  getRevenueComposition,
  exportRevenueData,
  type RevenueTrendData,
  type RevenueComposition,
  type TimeDimension
} from '@/api/admin/dataStatistics'
import { Back, Search, Download } from '@element-plus/icons-vue'

const dateRange = ref<[string, string]>()
const dimension = ref<TimeDimension>('day')
const trendChartRef = ref<HTMLElement>()
const compositionChartRef = ref<HTMLElement>()

let trendChart: echarts.ECharts | null = null
let compositionChart: echarts.ECharts | null = null

const trendData = ref<RevenueTrendData[]>([])
const compositionData = ref<RevenueComposition>({
  serviceRevenue: 0,
  productRevenue: 0,
  serviceRate: 0,
  productRate: 0
})

const tableData = ref<RevenueTrendData[]>([])

const customColors = [
  { color: '#409EFF', percentage: 50 },
  { color: '#67C23A', percentage: 100 }
]

const formatNumber = (num: number): string => {
  return num.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

const calculatePercentage = (row: RevenueTrendData): number => {
  if (row.totalRevenue === 0) return 0
  return Math.round((row.serviceRevenue / row.totalRevenue) * 100)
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
  await loadCompositionData()
}

const loadTrendData = async () => {
  if (!trendChartRef.value || !dateRange.value) return
  
  try {
    const [startDate, endDate] = dateRange.value
    
    trendData.value = await getRevenueTrend({
      startDate,
      endDate,
      dimension: dimension.value
    })
    
    tableData.value = trendData.value
    
    initTrendChart()
  } catch (error) {
    ElMessage.error('加载营收趋势数据失败')
  }
}

const loadCompositionData = async () => {
  if (!compositionChartRef.value || !dateRange.value) return
  
  try {
    const [startDate, endDate] = dateRange.value
    
    compositionData.value = await getRevenueComposition({
      startDate,
      endDate
    })
    
    initCompositionChart()
  } catch (error) {
    ElMessage.error('加载营收构成数据失败')
  }
}

const initTrendChart = () => {
  if (!trendChartRef.value) return
  
  if (!trendChart) {
    trendChart = echarts.init(trendChartRef.value)
  }
  
  const option: EChartsOption = {
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' }
    },
    legend: {
      data: ['服务收入', '商品收入', '总收入']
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
      type: 'value',
      axisLabel: {
        formatter: (value: number) => `¥${(value / 10000).toFixed(0)}万`
      }
    },
    series: [
      {
        name: '服务收入',
        type: 'bar',
        stack: 'total',
        data: trendData.value.map(item => item.serviceRevenue),
        itemStyle: { color: '#409EFF' }
      },
      {
        name: '商品收入',
        type: 'bar',
        stack: 'total',
        data: trendData.value.map(item => item.productRevenue),
        itemStyle: { color: '#67C23A' }
      },
      {
        name: '总收入',
        type: 'line',
        data: trendData.value.map(item => item.totalRevenue),
        itemStyle: { color: '#E6A23C' },
        lineStyle: { width: 3 }
      }
    ]
  }
  
  trendChart.setOption(option)
}

const initCompositionChart = () => {
  if (!compositionChartRef.value) return
  
  if (!compositionChart) {
    compositionChart = echarts.init(compositionChartRef.value)
  }
  
  const option: EChartsOption = {
    tooltip: {
      trigger: 'item',
      formatter: '{b}: ¥{c} ({d}%)'
    },
    legend: {
      orient: 'vertical',
      left: 'left'
    },
    series: [
      {
        name: '营收构成',
        type: 'pie',
        radius: '60%',
        data: [
          {
            value: compositionData.value.serviceRevenue,
            name: '服务收入',
            itemStyle: { color: '#409EFF' }
          },
          {
            value: compositionData.value.productRevenue,
            name: '商品收入',
            itemStyle: { color: '#67C23A' }
          }
        ],
        emphasis: {
          itemStyle: {
            shadowBlur: 10,
            shadowOffsetX: 0,
            shadowColor: 'rgba(0, 0, 0, 0.5)'
          }
        },
        label: {
          formatter: '{b}: ¥{c} ({d}%)'
        }
      }
    ]
  }
  
  compositionChart.setOption(option)
}

const handleExport = async () => {
  if (!dateRange.value) {
    ElMessage.warning('请选择日期范围')
    return
  }
  
  try {
    const [startDate, endDate] = dateRange.value
    
    const blob = await exportRevenueData({
      startDate,
      endDate,
      dimension: dimension.value
    })
    
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `营收统计报表_${startDate}_${endDate}.xlsx`
    link.click()
    window.URL.revokeObjectURL(url)
    
    ElMessage.success('导出成功')
  } catch (error) {
    ElMessage.error('导出失败')
  }
}

const handleResize = () => {
  trendChart?.resize()
  compositionChart?.resize()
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
  compositionChart?.dispose()
})
</script>

<style scoped lang="scss">
.revenue-statistics-container {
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
      
      .composition-summary {
        margin-top: 20px;
        padding: 16px;
        background: #f5f7fa;
        border-radius: 4px;
        
        .summary-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 8px 0;
          border-bottom: 1px solid #e4e7ed;
          
          &:last-child {
            border-bottom: none;
          }
          
          .label {
            font-size: 14px;
            color: #606266;
          }
          
          .value {
            font-size: 18px;
            font-weight: bold;
          }
          
          .rate {
            font-size: 14px;
            color: #909399;
            margin-left: 12px;
          }
        }
      }
    }
  }
}
</style>

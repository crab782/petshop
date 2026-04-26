<template>
  <div class="product-statistics-container">
    <el-card class="header-card">
      <div class="header-content">
        <div>
          <h2 class="page-title">商品统计</h2>
          <p class="page-description">平台商品数据分析与趋势</p>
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
          <el-form-item label="商品类目">
            <el-select v-model="categoryFilter" placeholder="全部类目" clearable @change="loadData">
              <el-option label="食品粮草" value="食品粮草" />
              <el-option label="清洁用品" value="清洁用品" />
              <el-option label "玩具用品" value="玩具用品" />
              <el-option label="服饰用品" value="服饰用品" />
              <el-option label="医疗用品" value="医疗用品" />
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
            <span class="card-title">商品增长趋势</span>
          </template>
          <div ref="trendChartRef" class="chart-container"></div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" class="chart-row">
      <el-col :span="12">
        <el-card class="chart-card">
          <template #header>
            <span class="card-title">商品类目分布</span>
          </template>
          <div ref="categoryChartRef" class="chart-container"></div>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card class="chart-card">
          <template #header>
            <span class="card-title">商品状态分布</span>
          </template>
          <div ref="statusChartRef" class="chart-container"></div>
          <div class="status-legend">
            <div class="legend-item" v-for="item in statusLegend" :key="item.name">
              <span class="dot" :style="{ backgroundColor: item.color }"></span>
              <span class="label">{{ item.name }}</span>
              <span class="value">{{ item.value }} 个</span>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" class="chart-row">
      <el-col :span="24">
        <el-card class="chart-card">
          <template #header>
            <span class="card-title">商品销量 TOP10</span>
          </template>
          <div ref="salesRankChartRef" class="chart-container"></div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" class="chart-row">
      <el-col :span="24">
        <el-card class="chart-card">
          <template #header>
            <span class="card-title">商品数据表格</span>
          </template>
          <el-table :data="tableData" style="width: 100%" max-height="400">
            <el-table-column prop="date" label="日期" width="120" />
            <el-table-column prop="newProducts" label="新增商品" width="100" />
            <el-table-column prop="activeProducts" label="上架商品" width="100" />
            <el-table-column label="上架率">
              <template #default="{ row }">
                <el-progress
                  :percentage="calculateActiveRate(row)"
                  :color="activeColor"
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
  getProductTrend,
  getProductCategoryDistribution,
  getProductStatusDistribution,
  getProductSalesRank,
  exportProductData,
  type ProductTrendData,
  type ProductCategoryDistribution,
  type ProductStatusDistribution,
  type ProductSalesRank
} from '@/api/admin/dataStatistics'
import { Back, Search, Download } from '@element-plus/icons-vue'

const dateRange = ref<[string, string]>()
const categoryFilter = ref<string>('')
const trendChartRef = ref<HTMLElement>()
const categoryChartRef = ref<HTMLElement>()
const statusChartRef = ref<HTMLElement>()
const salesRankChartRef = ref<HTMLElement>()

let trendChart: echarts.ECharts | null = null
let categoryChart: echarts.ECharts | null = null
let statusChart: echarts.ECharts | null = null
let salesRankChart: echarts.ECharts | null = null

const trendData = ref<ProductTrendData[]>([])
const categoryDistribution = ref<ProductCategoryDistribution[]>([])
const statusDistribution = ref<ProductStatusDistribution>({
  active: 0,
  inactive: 0,
  outOfStock: 0
})
const salesRankData = ref<ProductSalesRank[]>([])

const tableData = ref<ProductTrendData[]>([])

const statusLegend = computed(() => [
  { name: '上架中', value: statusDistribution.value.active, color: '#67C23A' },
  { name: '已下架', value: statusDistribution.value.inactive, color: '#909399' },
  { name: '缺货', value: statusDistribution.value.outOfStock, color: '#F56C6C' }
])

const activeColor = [{ color: '#67C23A', percentage: 50 }]

const formatNumber = (num: number): string => {
  return num.toLocaleString('zh-CN')
}

const calculateActiveRate = (row: ProductTrendData): number => {
  if (row.newProducts === 0) return 0
  return Math.round((row.activeProducts / row.newProducts) * 100)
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
  await loadCategoryDistribution()
  await loadStatusDistribution()
  await loadSalesRank()
}

const loadTrendData = async () => {
  if (!trendChartRef.value || !dateRange.value) return
  
  try {
    const [startDate, endDate] = dateRange.value
    
    trendData.value = await getProductTrend({
      startDate,
      endDate
    })
    
    tableData.value = trendData.value
    
    initTrendChart()
  } catch (error) {
    ElMessage.error('加载商品趋势数据失败')
  }
}

const loadCategoryDistribution = async () => {
  if (!categoryChartRef.value) return
  
  try {
    categoryDistribution.value = await getProductCategoryDistribution()
    
    initCategoryChart()
  } catch (error) {
    ElMessage.error('加载商品类目分布失败')
  }
}

const loadStatusDistribution = async () => {
  if (!statusChartRef.value) return
  
  try {
    statusDistribution.value = await getProductStatusDistribution()
    
    initStatusChart()
  } catch (error) {
    ElMessage.error('加载商品状态分布失败')
  }
}

const loadSalesRank = async () => {
  if (!salesRankChartRef.value) return
  
  try {
    salesRankData.value = await getProductSalesRank({ limit: 10, type: 'sales' })
    
    initSalesRankChart()
  } catch (error) {
    ElMessage.error('加载商品销量排行失败')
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
      data: ['新增商品', '上架商品']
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
        name: '新增商品',
        type: 'bar',
        data: trendData.value.map(item => item.newProducts),
        itemStyle: { color: '#409EFF' }
      },
      {
        name: '上架商品',
        type: 'line',
        smooth: true,
        data: trendData.value.map(item => item.activeProducts),
        itemStyle: { color: '#67C23A' },
        lineStyle: { width: 3 }
      }
    ]
  }
  
  trendChart.setOption(option)
}

const initCategoryChart = () => {
  if (!categoryChartRef.value) return
  
  if (!categoryChart) {
    categoryChart = echarts.init(categoryChartRef.value)
  }
  
  const colors = ['#409EFF', '#67C23A', '#E6A23C', '#F56C6C', '#909399']
  
  const option: EChartsOption = {
    tooltip: {
      trigger: 'item',
      formatter: '{b}: {c} 个 ({d}%)'
    },
    legend: {
      orient: 'vertical',
      left: 'left'
    },
    series: [
      {
        name: '商品类目',
        type: 'pie',
        radius: '60%',
        data: categoryDistribution.value.map((item, index) => ({
          value: item.count,
          name: item.category,
          itemStyle: { color: colors[index % colors.length] }
        })),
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
  
  categoryChart.setOption(option)
}

const initStatusChart = () => {
  if (!statusChartRef.value) return
  
  if (!statusChart) {
    statusChart = echarts.init(statusChartRef.value)
  }
  
  const option: EChartsOption = {
    tooltip: {
      trigger: 'item',
      formatter: '{b}: {c} 个 ({d}%)'
    },
    legend: {
      orient: 'vertical',
      left: 'left'
    },
    series: [
      {
        name: '商品状态',
        type: 'pie',
        radius: '60%',
        data: [
          {
            value: statusDistribution.value.active,
            name: '上架中',
            itemStyle: { color: '#67C23A' }
          },
          {
            value: statusDistribution.value.inactive,
            name: '已下架',
            itemStyle: { color: '#909399' }
          },
          {
            value: statusDistribution.value.outOfStock,
            name: '缺货',
            itemStyle: { color: '#F56C6C' }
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

const initSalesRankChart = () => {
  if (!salesRankChartRef.value) return
  
  if (!salesRankChart) {
    salesRankChart = echarts.init(salesRankChartRef.value)
  }
  
  const option: EChartsOption = {
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' }
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'value',
      name: '销量'
    },
    yAxis: {
      type: 'category',
      data: salesRankData.value.map(item => item.name).reverse()
    },
    series: [
      {
        name: '销量',
        type: 'bar',
        data: salesRankData.value.map(item => item.sales).reverse(),
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 1, 0, [
            { offset: 0, color: '#83bff6' },
            { offset: 0.5, color: '#188df0' },
            { offset: 1, color: '#188df0' }
          ])
        },
        label: {
          show: true,
          position: 'right',
          formatter: '{c}'
        }
      }
    ]
  }
  
  salesRankChart.setOption(option)
}

const handleExport = async () => {
  if (!dateRange.value) {
    ElMessage.warning('请选择日期范围')
    return
  }
  
  try {
    const [startDate, endDate] = dateRange.value
    
    const blob = await exportProductData({
      startDate,
      endDate
    })
    
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `商品统计报表_${startDate}_${endDate}.xlsx`
    link.click()
    window.URL.revokeObjectURL(url)
    
    ElMessage.success('导出成功')
  } catch (error) {
    ElMessage.error('导出失败')
  }
}

const handleResize = () => {
  trendChart?.resize()
  categoryChart?.resize()
  statusChart?.resize()
  salesRankChart?.resize()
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
  categoryChart?.dispose()
  statusChart?.dispose()
  salesRankChart?.dispose()
})
</script>

<style scoped lang="scss">
.product-statistics-container {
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

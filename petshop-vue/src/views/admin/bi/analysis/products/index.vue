<script setup lang="ts">
import { ref, onMounted, onUnmounted, reactive } from 'vue'
import { ElMessage } from 'element-plus'
import { Download, Refresh, Search } from '@element-plus/icons-vue'
import type { EChartsOption } from 'echarts'
import * as echarts from 'echarts'
import { getProductAnalysis } from '@/api/bi/analysis'
import type { ProductAnalysis } from '@/api/bi/analysis'

const loading = ref(false)
const chartLoading = ref(false)

const productAnalysisData = ref<ProductAnalysis | null>(null)

const dateRange = ref<[string, string]>([
  new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
  new Date().toISOString().split('T')[0]
])

let salesTrendChartInstance: echarts.ECharts | null = null
let inventoryHeatmapInstance: echarts.ECharts | null = null
let profitChartInstance: echarts.ECharts | null = null
let abcClassificationChartInstance: echarts.ECharts | null = null

const timeDimension = ref('day')

const timeOptions = [
  { label: '按天', value: 'day' },
  { label: '按周', value: 'week' },
  { label: '按月', value: 'month' }
]

const searchForm = reactive({
  productName: '',
  categoryId: '',
  minPrice: null,
  maxPrice: null,
  stockStatus: ''
})

const categoryOptions = [
  { label: '全部', value: '' },
  { label: '宠物食品', value: 'food' },
  { label: '宠物用品', value: 'supplies' },
  { label: '宠物玩具', value: 'toys' },
  { label: '宠物服饰', value: 'clothing' },
  { label: '清洁用品', value: 'cleaning' }
]

const stockStatusOptions = [
  { label: '全部', value: '' },
  { label: '有货', value: 'in_stock' },
  { label: '缺货', value: 'out_of_stock' },
  { label: '预警', value: 'warning' }
]

const statisticsCards = ref([
  { title: '总商品数', value: 0, growth: 0, unit: '件' },
  { title: '在售商品数', value: 0, growth: 0, unit: '件' },
  { title: '总销量', value: 0, growth: 0, unit: '件' },
  { title: '总销售额', value: 0, growth: 0, unit: '元' },
  { title: '平均价格', value: 0, growth: 0, unit: '元' },
  { title: '平均评分', value: 0, growth: 0, unit: '分' }
])

const hotSellingProducts = ref([
  { rank: 1, name: '天然狗粮 10kg', sales: 2568, revenue: 512600, stock: 856, growth: 25.3 },
  { rank: 2, name: '猫砂 20L', sales: 2145, revenue: 214500, stock: 1203, growth: 18.7 },
  { rank: 3, name: '宠物零食礼包', sales: 1876, revenue: 187600, stock: 654, growth: 32.1 },
  { rank: 4, name: '猫粮 5kg', sales: 1654, revenue: 330800, stock: 432, growth: 15.2 },
  { rank: 5, name: '宠物沐浴露', sales: 1432, revenue: 114560, stock: 987, growth: 22.5 }
])

const slowSellingProducts = ref([
  { rank: 1, name: '宠物服饰 XL', sales: 45, revenue: 4500, stock: 356, days: 125 },
  { rank: 2, name: '豪华猫窝', sales: 67, revenue: 13400, stock: 234, days: 98 },
  { rank: 3, name: '宠物牵引绳', sales: 89, revenue: 8900, stock: 567, days: 87 },
  { rank: 4, name: '宠物玩具球', sales: 102, revenue: 5100, stock: 789, days: 76 },
  { rank: 5, name: '宠物食盆', sales: 123, revenue: 6150, stock: 456, days: 65 }
])

const initSalesTrendChart = () => {
  const chartDom = document.getElementById('sales-trend')
  if (!chartDom) return
  
  salesTrendChartInstance = echarts.init(chartDom)
  
  const option: EChartsOption = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      }
    },
    legend: {
      data: ['销量', '销售额', '订单数'],
      bottom: 0
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '10%',
      top: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: ['1 月', '2 月', '3 月', '4 月', '5 月', '6 月']
    },
    yAxis: [
      {
        type: 'value',
        name: '销量/订单数',
        position: 'left'
      },
      {
        type: 'value',
        name: '销售额 (元)',
        position: 'right'
      }
    ],
    series: [
      {
        name: '销量',
        type: 'bar',
        barWidth: '20%',
        data: [8500, 9200, 10500, 9800, 11200, 12000],
        itemStyle: { color: '#5470c6' }
      },
      {
        name: '销售额',
        type: 'line',
        yAxisIndex: 1,
        smooth: true,
        data: [425000, 460000, 525000, 490000, 560000, 600000],
        itemStyle: { color: '#91cc75' },
        lineStyle: { width: 3 }
      },
      {
        name: '订单数',
        type: 'line',
        smooth: true,
        data: [3200, 3500, 3800, 3600, 4000, 4200],
        itemStyle: { color: '#fac858' },
        lineStyle: { width: 3 }
      }
    ]
  }
  
  salesTrendChartInstance.setOption(option)
}

const initInventoryHeatmap = () => {
  const chartDom = document.getElementById('inventory-heatmap')
  if (!chartDom) return
  
  inventoryHeatmapInstance = echarts.init(chartDom)
  
  const categories = ['宠物食品', '宠物用品', '宠物玩具', '宠物服饰', '清洁用品']
  const hours = Array.from({ length: 12 }, (_, i) => `${i + 1}月`)
  
  const data = categories.flatMap((category, i) =>
    hours.map((hour, j) => ({
      value: [j, i, Math.floor(Math.random() * 100)],
      itemStyle: {
        opacity: 0.8
      }
    }))
  )
  
  const option: EChartsOption = {
    tooltip: {
      position: 'top',
      formatter: (params: any) => {
        return `${categories[params.value[1]]} ${hours[params.value[0]]}: 周转率 ${params.value[2]}%`
      }
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '10%',
      top: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: hours,
      splitArea: {
        show: true
      }
    },
    yAxis: {
      type: 'category',
      data: categories,
      splitArea: {
        show: true
      }
    },
    visualMap: {
      min: 0,
      max: 100,
      calculable: true,
      orient: 'horizontal',
      left: 'center',
      bottom: '0%',
      inRange: {
        color: ['#313695', '#4575b4', '#74add1', '#abd9e9', '#e0f3f8', '#ffffbf', '#fee090', '#fdae61', '#f46d43', '#d73027', '#a50026']
      }
    },
    series: [
      {
        name: '库存周转率',
        type: 'heatmap',
        data: data,
        label: {
          show: true,
          fontSize: 12,
          color: '#333',
          formatter: '{c}%'
        },
        emphasis: {
          itemStyle: {
            shadowBlur: 10,
            shadowColor: 'rgba(0, 0, 0, 0.5)'
          }
        }
      }
    ]
  }
  
  inventoryHeatmapInstance.setOption(option)
}

const initProfitChart = () => {
  const chartDom = document.getElementById('profit-chart')
  if (!chartDom) return
  
  profitChartInstance = echarts.init(chartDom)
  
  const option: EChartsOption = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      }
    },
    legend: {
      data: ['销售收入', '成本', '毛利润', '利润率'],
      bottom: 0
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '10%',
      top: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: ['宠物食品', '宠物用品', '宠物玩具', '宠物服饰', '清洁用品', '其他']
    },
    yAxis: [
      {
        type: 'value',
        name: '金额 (元)',
        position: 'left'
      },
      {
        type: 'value',
        name: '利润率 (%)',
        position: 'right',
        max: 100
      }
    ],
    series: [
      {
        name: '销售收入',
        type: 'bar',
        barWidth: '15%',
        stack: 'total',
        data: [250000, 180000, 120000, 95000, 78000, 45000],
        itemStyle: { color: '#5470c6' }
      },
      {
        name: '成本',
        type: 'bar',
        barWidth: '15%',
        stack: 'total',
        data: [150000, 108000, 60000, 57000, 39000, 27000],
        itemStyle: { color: '#fac858' }
      },
      {
        name: '毛利润',
        type: 'bar',
        barWidth: '15%',
        stack: 'total',
        data: [100000, 72000, 60000, 38000, 39000, 18000],
        itemStyle: { color: '#91cc75' }
      },
      {
        name: '利润率',
        type: 'line',
        yAxisIndex: 1,
        smooth: true,
        data: [40, 40, 50, 40, 50, 40],
        itemStyle: { color: '#ee6666' },
        symbolSize: 10,
        lineStyle: { width: 3 }
      }
    ]
  }
  
  profitChartInstance.setOption(option)
}

const initAbcClassificationChart = () => {
  const chartDom = document.getElementById('abc-classification')
  if (!chartDom) return
  
  abcClassificationChartInstance = echarts.init(chartDom)
  
  const option: EChartsOption = {
    tooltip: {
      trigger: 'item',
      formatter: '{a} <br/>{b}: {c} ({d}%)'
    },
    legend: {
      orient: 'vertical',
      left: 'left',
      top: 'middle',
      data: ['A 类 (70%)', 'B 类 (20%)', 'C 类 (10%)']
    },
    series: [
      {
        name: 'ABC 分类',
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
            fontSize: 18,
            fontWeight: 'bold'
          }
        },
        labelLine: {
          show: false
        },
        data: [
          {
            value: 70,
            name: 'A 类 (70%)',
            itemStyle: { color: '#67c23a' }
          },
          {
            value: 20,
            name: 'B 类 (20%)',
            itemStyle: { color: '#409eff' }
          },
          {
            value: 10,
            name: 'C 类 (10%)',
            itemStyle: { color: '#e6a23c' }
          }
        ]
      }
    ]
  }
  
  abcClassificationChartInstance.setOption(option)
}

const loadProductAnalysis = async () => {
  try {
    loading.value = true
    chartLoading.value = true
    
    const data = await getProductAnalysis({
      startDate: dateRange.value[0],
      endDate: dateRange.value[1],
      includeElasticity: true
    })
    
    productAnalysisData.value = data
    
    statisticsCards.value = [
      { title: '总商品数', value: data.totalProducts, growth: 5.8, unit: '件' },
      { title: '在售商品数', value: data.activeProducts, growth: 8.2, unit: '件' },
      { title: '总销量', value: data.totalSales, growth: 15.3, unit: '件' },
      { title: '总销售额', value: data.totalRevenue, growth: 18.5, unit: '元' },
      { title: '平均价格', value: data.avgPrice, growth: 2.1, unit: '元' },
      { title: '平均评分', value: data.avgRating, growth: 3.5, unit: '分' }
    ]
    
    setTimeout(() => {
      initSalesTrendChart()
      initInventoryHeatmap()
      initProfitChart()
      initAbcClassificationChart()
      chartLoading.value = false
    }, 100)
    
    ElMessage.success('商品销售数据加载成功')
  } catch (error) {
    console.error('加载商品销售数据失败:', error)
    ElMessage.error('加载商品销售数据失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  ElMessage.info('搜索功能开发中...')
  loadProductAnalysis()
}

const handleReset = () => {
  searchForm.productName = ''
  searchForm.categoryId = ''
  searchForm.minPrice = null
  searchForm.maxPrice = null
  searchForm.stockStatus = ''
  loadProductAnalysis()
}

const handleExport = () => {
  ElMessage.success('正在导出数据，请稍候...')
  setTimeout(() => {
    ElMessage.success('导出成功')
  }, 1500)
}

const handleTimeDimensionChange = () => {
  loadProductAnalysis()
}

const handleResize = () => {
  salesTrendChartInstance?.resize()
  inventoryHeatmapInstance?.resize()
  profitChartInstance?.resize()
  abcClassificationChartInstance?.resize()
}

onMounted(() => {
  loadProductAnalysis()
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
  salesTrendChartInstance?.dispose()
  inventoryHeatmapInstance?.dispose()
  profitChartInstance?.dispose()
  abcClassificationChartInstance?.dispose()
})
</script>

<template>
  <div class="product-analysis-page">
    <div class="page-header">
      <h2 class="page-title">商品销售分析</h2>
      <div class="header-actions">
        <el-date-picker
          v-model="dateRange"
          type="daterange"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          @change="loadProductAnalysis"
          style="width: 240px; margin-right: 12px;"
        />
        <el-select v-model="timeDimension" @change="handleTimeDimensionChange" style="width: 120px; margin-right: 12px;">
          <el-option
            v-for="item in timeOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
        <el-button type="primary" :icon="Refresh" @click="loadProductAnalysis" :loading="loading">
          刷新
        </el-button>
        <el-button type="success" :icon="Download" @click="handleExport">
          导出
        </el-button>
      </div>
    </div>
    
    <el-card shadow="hover" class="filter-card" style="margin-bottom: 24px;">
      <el-form :inline="true" :model="searchForm" class="filter-form">
        <el-form-item label="商品名称">
          <el-input
            v-model="searchForm.productName"
            placeholder="请输入商品名称"
            clearable
            style="width: 200px;"
          />
        </el-form-item>
        <el-form-item label="分类">
          <el-select v-model="searchForm.categoryId" placeholder="请选择分类" clearable style="width: 120px;">
            <el-option
              v-for="item in categoryOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="价格区间">
          <el-input-number v-model="searchForm.minPrice" placeholder="最低价" :min="0" controls-position="right" style="width: 100px;" />
          <span style="margin: 0 8px;">-</span>
          <el-input-number v-model="searchForm.maxPrice" placeholder="最高价" :min="0" controls-position="right" style="width: 100px;" />
        </el-form-item>
        <el-form-item label="库存状态">
          <el-select v-model="searchForm.stockStatus" placeholder="请选择" clearable style="width: 100px;">
            <el-option
              v-for="item in stockStatusOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" :icon="Search" @click="handleSearch">搜索</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>
    
    <el-row :gutter="20" class="statistics-row">
      <el-col :span="4" v-for="(stat, index) in statisticsCards" :key="index">
        <el-card shadow="hover" class="statistic-card">
          <div class="statistic-content">
            <div class="statistic-label">{{ stat.title }}</div>
            <div class="statistic-value">
              {{ typeof stat.value === 'number' ? stat.value.toLocaleString() : stat.value }}
              <span class="statistic-unit">{{ stat.unit }}</span>
            </div>
            <div class="statistic-growth" :class="{ 'positive': stat.growth > 0, 'negative': stat.growth < 0 }">
              <span>{{ stat.growth > 0 ? '↑' : '↓' }} {{ Math.abs(stat.growth) }}%</span>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>
    
    <el-row :gutter="20" class="chart-row">
      <el-col :span="16">
        <el-card shadow="hover">
          <template #header>
            <div class="card-header">
              <span>销售趋势分析</span>
              <el-tag type="info">{{ timeDimension === 'day' ? '按天' : timeDimension === 'week' ? '按周' : '按月' }}</el-tag>
            </div>
          </template>
          <div id="sales-trend" class="chart-container" style="height: 400px;"></div>
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card shadow="hover">
          <template #header>
            <div class="card-header">
              <span>商品 ABC 分类</span>
              <el-tag type="warning">帕累托分析</el-tag>
            </div>
          </template>
          <div id="abc-classification" class="chart-container" style="height: 400px;"></div>
        </el-card>
      </el-col>
    </el-row>
    
    <el-row :gutter="20" class="chart-row">
      <el-col :span="24">
        <el-card shadow="hover">
          <template #header>
            <div class="card-header">
              <span>库存周转率热力图</span>
              <el-tag type="info">品类×月份</el-tag>
            </div>
          </template>
          <div id="inventory-heatmap" class="chart-container" style="height: 350px;"></div>
        </el-card>
      </el-col>
    </el-row>
    
    <el-row :gutter="20" class="chart-row">
      <el-col :span="16">
        <el-card shadow="hover">
          <template #header>
            <div class="card-header">
              <span>利润分析</span>
              <el-tag type="success">品类对比</el-tag>
            </div>
          </template>
          <div id="profit-chart" class="chart-container" style="height: 350px;"></div>
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card shadow="hover">
          <template #header>
            <div class="card-header">
              <span>热销商品 TOP5</span>
              <el-tag type="danger">销量排行</el-tag>
            </div>
          </template>
          <el-table :data="hotSellingProducts" style="width: 100%" :show-header="true" height="350">
            <el-table-column type="index" label="排名" width="60" align="center">
              <template #default="{ $index }">
                <el-tag
                  :type="$index === 0 ? 'warning' : $index === 1 ? '' : $index === 2 ? '' : 'info'"
                  size="small"
                  effect="dark"
                >
                  {{ $index + 1 }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="name" label="商品名称" show-overflow-tooltip />
            <el-table-column prop="sales" label="销量" align="right" />
            <el-table-column prop="revenue" label="销售额 (元)" align="right">
              <template #default="{ row }">
                {{ row.revenue.toLocaleString() }}
              </template>
            </el-table-column>
            <el-table-column prop="growth" label="增长率" align="right">
              <template #default="{ row }">
                <span :class="{ 'text-success': row.growth > 0, 'text-danger': row.growth < 0 }">
                  {{ row.growth > 0 ? '+' : '' }}{{ row.growth }}%
                </span>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>
    </el-row>
    
    <el-row :gutter="20" class="chart-row">
      <el-col :span="24">
        <el-card shadow="hover">
          <template #header>
            <div class="card-header">
              <span>滞销商品 TOP5</span>
              <el-tag type="warning">库存预警</el-tag>
            </div>
          </template>
          <el-table :data="slowSellingProducts" style="width: 100%">
            <el-table-column type="index" label="排名" width="60" align="center">
              <template #default="{ $index }">
                <el-tag type="info" size="small" effect="dark">
                  {{ $index + 1 }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="name" label="商品名称" show-overflow-tooltip />
            <el-table-column prop="sales" label="销量" align="right" />
            <el-table-column prop="revenue" label="销售额 (元)" align="right">
              <template #default="{ row }">
                {{ row.revenue.toLocaleString() }}
              </template>
            </el-table-column>
            <el-table-column prop="stock" label="当前库存" align="right">
              <template #default="{ row }">
                <el-tag :type="row.stock > 500 ? 'danger' : row.stock > 200 ? 'warning' : 'info'" size="small">
                  {{ row.stock }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="days" label="滞销天数" align="right">
              <template #default="{ row }">
                <span class="text-danger">{{ row.days }}天</span>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<style scoped>
.product-analysis-page {
  padding: 20px;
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
  margin: 0;
}

.header-actions {
  display: flex;
  align-items: center;
}

.filter-card {
  margin-bottom: 24px;
}

.filter-form {
  display: flex;
  flex-wrap: wrap;
}

.statistics-row {
  margin-bottom: 24px;
}

.statistic-card {
  margin-bottom: 20px;
}

.statistic-content {
  text-align: center;
}

.statistic-label {
  font-size: 14px;
  color: #666;
  margin-bottom: 12px;
}

.statistic-value {
  font-size: 28px;
  font-weight: bold;
  color: #333;
  margin-bottom: 8px;
}

.statistic-unit {
  font-size: 14px;
  color: #999;
  margin-left: 4px;
}

.statistic-growth {
  font-size: 14px;
  font-weight: 500;
}

.statistic-growth.positive {
  color: #67c23a;
}

.statistic-growth.negative {
  color: #f56c6c;
}

.chart-row {
  margin-bottom: 24px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.chart-container {
  width: 100%;
}

.text-success {
  color: #67c23a;
}

.text-danger {
  color: #f56c6c;
}
</style>

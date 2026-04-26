<template>
  <div class="data-statistics-container">
    <el-card class="header-card">
      <div class="header-content">
        <div>
          <h2 class="page-title">数据统计</h2>
          <p class="page-description">平台运营数据概览与分析</p>
        </div>
        <div class="update-time">
          <el-icon><Clock /></el-icon>
          <span>数据更新时间：{{ updateTime }}</span>
        </div>
      </div>
    </el-card>

    <el-row :gutter="20" class="overview-cards">
      <el-col :span="4" v-for="(item, index) in overviewData" :key="index">
        <el-card class="overview-card" shadow="hover">
          <div class="card-content">
            <div class="card-icon" :style="{ backgroundColor: item.color }">
              <el-icon :size="28" color="#fff">
                <component :is="item.icon" />
              </el-icon>
            </div>
            <div class="card-info">
              <div class="card-label">{{ item.label }}</div>
              <div class="card-value">{{ formatNumber(item.value) }}</div>
              <div class="card-growth" :class="{ 'growth-up': item.growth >= 0, 'growth-down': item.growth < 0 }">
                <el-icon><component :is="item.growth >= 0 ? 'Top' : 'Bottom'" /></el-icon>
                <span>{{ Math.abs(item.growth) }}%</span>
              </div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" class="chart-row">
      <el-col :span="12">
        <el-card class="chart-card">
          <template #header>
            <div class="card-header">
              <span class="card-title">营收趋势</span>
              <el-button type="primary" size="small" @click="navigateTo('/admin/data-statistics/revenue')">
                查看详情 <el-icon><ArrowRight /></el-icon>
              </el-button>
            </div>
          </template>
          <div ref="revenueChartRef" class="chart-container"></div>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card class="chart-card">
          <template #header>
            <div class="card-header">
              <span class="card-title">订单趋势</span>
              <el-button type="primary" size="small" @click="navigateTo('/admin/data-statistics/orders')">
                查看详情 <el-icon><ArrowRight /></el-icon>
              </el-button>
            </div>
          </template>
          <div ref="orderChartRef" class="chart-container"></div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" class="chart-row">
      <el-col :span="12">
        <el-card class="chart-card">
          <template #header>
            <div class="card-header">
              <span class="card-title">用户增长</span>
              <el-button type="primary" size="small" @click="navigateTo('/admin/data-statistics/users')">
                查看详情 <el-icon><ArrowRight /></el-icon>
              </el-button>
            </div>
          </template>
          <div ref="userChartRef" class="chart-container"></div>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card class="chart-card">
          <template #header>
            <div class="card-header">
              <span class="card-title">商品销量 TOP10</span>
              <el-button type="primary" size="small" @click="navigateTo('/admin/data-statistics/products')">
                查看详情 <el-icon><ArrowRight /></el-icon>
              </el-button>
            </div>
          </template>
          <div ref="productRankChartRef" class="chart-container"></div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" class="quick-actions">
      <el-col :span="24">
        <el-card class="action-card">
          <template #header>
            <span class="card-title">快捷入口</span>
          </template>
          <div class="action-buttons">
            <el-button type="primary" @click="navigateTo('/admin/data-statistics/revenue')">
              <el-icon><Money /></el-icon>
              营收统计
            </el-button>
            <el-button type="success" @click="navigateTo('/admin/data-statistics/orders')">
              <el-icon><List /></el-icon>
              订单统计
            </el-button>
            <el-button type="warning" @click="navigateTo('/admin/data-statistics/users')">
              <el-icon><User /></el-icon>
              用户统计
            </el-button>
            <el-button type="info" @click="navigateTo('/admin/data-statistics/shops')">
              <el-icon><Shop /></el-icon>
              店铺统计
            </el-button>
            <el-button type="danger" @click="navigateTo('/admin/data-statistics/products')">
              <el-icon><Goods /></el-icon>
              商品统计
            </el-button>
            <el-button type="warning" @click="navigateTo('/admin/data-statistics/warning')">
              <el-icon><WarningFilled /></el-icon>
              数据预警
            </el-button>
          </div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import * as echarts from 'echarts'
import type { EChartsOption } from 'echarts'
import {
  getOverviewData,
  getRevenueTrend,
  getOrderTrend,
  getUserTrend,
  getProductSalesRank
} from '@/api/admin/dataStatistics'
import {
  Money,
  List,
  User,
  Shop,
  Goods,
  WarningFilled,
  Clock,
  ArrowRight,
  Top,
  Bottom,
  TrendCharts
} from '@element-plus/icons-vue'

const router = useRouter()

const updateTime = ref<string>('')
const revenueChartRef = ref<HTMLElement>()
const orderChartRef = ref<HTMLElement>()
const userChartRef = ref<HTMLElement>()
const productRankChartRef = ref<HTMLElement>()

let revenueChart: echarts.ECharts | null = null
let orderChart: echarts.ECharts | null = null
let userChart: echarts.ECharts | null = null
let productRankChart: echarts.ECharts | null = null

const overviewData = ref([
  { label: '总营收', value: 0, growth: 0, icon: 'Money', color: '#409EFF' },
  { label: '总订单', value: 0, growth: 0, icon: 'List', color: '#67C23A' },
  { label: '总用户', value: 0, growth: 0, icon: 'User', color: '#E6A23C' },
  { label: '总店铺', value: 0, growth: 0, icon: 'Shop', color: '#909399' },
  { label: '总商品', value: 0, growth: 0, icon: 'Goods', color: '#F56C6C' }
])

const navigateTo = (path: string) => {
  router.push(path)
}

const formatNumber = (num: number): string => {
  if (num >= 10000) {
    return (num / 10000).toFixed(2) + '万'
  }
  return num.toString()
}

const loadOverviewData = async () => {
  try {
    const data = await getOverviewData()
    updateTime.value = new Date(data.updateTime).toLocaleString('zh-CN')
    
    overviewData.value = [
      { label: '总营收', value: data.totalRevenue, growth: data.revenueGrowth, icon: 'Money', color: '#409EFF' },
      { label: '总订单', value: data.totalOrders, growth: data.ordersGrowth, icon: 'List', color: '#67C23A' },
      { label: '总用户', value: data.totalUsers, growth: data.usersGrowth, icon: 'User', color: '#E6A23C' },
      { label: '总店铺', value: data.totalShops, growth: data.shopsGrowth, icon: 'Shop', color: '#909399' },
      { label: '总商品', value: data.totalProducts, growth: data.productsGrowth, icon: 'Goods', color: '#F56C6C' }
    ]
  } catch (error) {
    ElMessage.error('加载概览数据失败')
  }
}

const initRevenueChart = async () => {
  if (!revenueChartRef.value) return
  
  revenueChart = echarts.init(revenueChartRef.value)
  
  try {
    const endDate = new Date()
    const startDate = new Date()
    startDate.setDate(startDate.getDate() - 7)
    
    const data = await getRevenueTrend({
      startDate: startDate.toISOString().split('T')[0],
      endDate: endDate.toISOString().split('T')[0],
      dimension: 'day'
    })
    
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
        data: data.map(item => item.date)
      },
      yAxis: {
        type: 'value'
      },
      series: [
        {
          name: '服务收入',
          type: 'bar',
          stack: 'total',
          data: data.map(item => item.serviceRevenue),
          itemStyle: { color: '#409EFF' }
        },
        {
          name: '商品收入',
          type: 'bar',
          stack: 'total',
          data: data.map(item => item.productRevenue),
          itemStyle: { color: '#67C23A' }
        },
        {
          name: '总收入',
          type: 'line',
          data: data.map(item => item.totalRevenue),
          itemStyle: { color: '#E6A23C' },
          lineStyle: { width: 3 }
        }
      ]
    }
    
    revenueChart.setOption(option)
  } catch (error) {
    console.error('加载营收图表失败:', error)
  }
}

const initOrderChart = async () => {
  if (!orderChartRef.value) return
  
  orderChart = echarts.init(orderChartRef.value)
  
  try {
    const endDate = new Date()
    const startDate = new Date()
    startDate.setDate(startDate.getDate() - 7)
    
    const data = await getOrderTrend({
      startDate: startDate.toISOString().split('T')[0],
      endDate: endDate.toISOString().split('T')[0],
      dimension: 'day'
    })
    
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
        data: data.map(item => item.date)
      },
      yAxis: {
        type: 'value'
      },
      series: [
        {
          name: '服务订单',
          type: 'line',
          smooth: true,
          data: data.map(item => item.serviceOrders),
          itemStyle: { color: '#409EFF' }
        },
        {
          name: '商品订单',
          type: 'line',
          smooth: true,
          data: data.map(item => item.productOrders),
          itemStyle: { color: '#67C23A' }
        },
        {
          name: '总订单',
          type: 'line',
          smooth: true,
          data: data.map(item => item.totalOrders),
          itemStyle: { color: '#E6A23C' },
          lineStyle: { width: 3 }
        }
      ]
    }
    
    orderChart.setOption(option)
  } catch (error) {
    console.error('加载订单图表失败:', error)
  }
}

const initUserChart = async () => {
  if (!userChartRef.value) return
  
  userChart = echarts.init(userChartRef.value)
  
  try {
    const endDate = new Date()
    const startDate = new Date()
    startDate.setDate(startDate.getDate() - 7)
    
    const data = await getUserTrend({
      startDate: startDate.toISOString().split('T')[0],
      endDate: endDate.toISOString().split('T')[0]
    })
    
    const option: EChartsOption = {
      tooltip: {
        trigger: 'axis'
      },
      legend: {
        data: ['新增用户', '活跃用户']
      },
      grid: {
        left: '3%',
        right: '4%',
        bottom: '3%',
        containLabel: true
      },
      xAxis: {
        type: 'category',
        data: data.map(item => item.date)
      },
      yAxis: {
        type: 'value'
      },
      series: [
        {
          name: '新增用户',
          type: 'bar',
          data: data.map(item => item.newUsers),
          itemStyle: { color: '#409EFF' }
        },
        {
          name: '活跃用户',
          type: 'line',
          smooth: true,
          data: data.map(item => item.activeUsers),
          itemStyle: { color: '#67C23A' },
          lineStyle: { width: 3 }
        }
      ]
    }
    
    userChart.setOption(option)
  } catch (error) {
    console.error('加载用户图表失败:', error)
  }
}

const initProductRankChart = async () => {
  if (!productRankChartRef.value) return
  
  productRankChart = echarts.init(productRankChartRef.value)
  
  try {
    const data = await getProductSalesRank({ limit: 10, type: 'sales' })
    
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
        data: data.map(item => item.name).reverse()
      },
      series: [
        {
          name: '销量',
          type: 'bar',
          data: data.map(item => item.sales).reverse(),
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
    
    productRankChart.setOption(option)
  } catch (error) {
    console.error('加载商品排行图表失败:', error)
  }
}

const handleResize = () => {
  revenueChart?.resize()
  orderChart?.resize()
  userChart?.resize()
  productRankChart?.resize()
}

onMounted(async () => {
  await loadOverviewData()
  await initRevenueChart()
  await initOrderChart()
  await initUserChart()
  await initProductRankChart()
  
  window.addEventListener('resize', handleResize)
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', handleResize)
  revenueChart?.dispose()
  orderChart?.dispose()
  userChart?.dispose()
  productRankChart?.dispose()
})
</script>

<style scoped lang="scss">
.data-statistics-container {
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
      
      .update-time {
        display: flex;
        align-items: center;
        gap: 6px;
        font-size: 14px;
        color: #909399;
        
        .el-icon {
          font-size: 16px;
        }
      }
    }
  }
  
  .overview-cards {
    margin-bottom: 20px;
    
    .overview-card {
      .card-content {
        display: flex;
        align-items: center;
        gap: 16px;
        
        .card-icon {
          width: 60px;
          height: 60px;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }
        
        .card-info {
          flex: 1;
          
          .card-label {
            font-size: 14px;
            color: #909399;
            margin-bottom: 8px;
          }
          
          .card-value {
            font-size: 28px;
            font-weight: bold;
            color: #303133;
            margin-bottom: 8px;
          }
          
          .card-growth {
            display: flex;
            align-items: center;
            gap: 4px;
            font-size: 12px;
            
            &.growth-up {
              color: #67C23A;
            }
            
            &.growth-down {
              color: #F56C6C;
            }
          }
        }
      }
    }
  }
  
  .chart-row {
    margin-bottom: 20px;
    
    .chart-card {
      .card-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        
        .card-title {
          font-size: 16px;
          font-weight: bold;
          color: #303133;
        }
      }
      
      .chart-container {
        height: 300px;
        width: 100%;
      }
    }
  }
  
  .quick-actions {
    .action-card {
      .action-buttons {
        display: flex;
        gap: 12px;
        flex-wrap: wrap;
        
        .el-button {
          min-width: 120px;
        }
      }
    }
  }
}
</style>

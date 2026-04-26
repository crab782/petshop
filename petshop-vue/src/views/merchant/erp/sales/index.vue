<template>
  <div class="sales-overview">
    <el-row :gutter="20" class="mb-4">
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon today-sales">
              <el-icon><Money /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-label">今日销售额</div>
              <div class="stat-value">¥{{ stats.todaySales }}</div>
              <div class="stat-trend" :class="stats.todaySalesTrend >= 0 ? 'up' : 'down'">
                <el-icon><Arrow-Up v-if="stats.todaySalesTrend >= 0" /><Arrow-Down v-else /></el-icon>
                {{ Math.abs(stats.todaySalesTrend) }}%
              </div>
            </div>
          </div>
        </el-card>
      </el-col>
      
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon today-orders">
              <el-icon><ShoppingCart /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-label">今日订单数</div>
              <div class="stat-value">{{ stats.todayOrders }}</div>
              <div class="stat-trend" :class="stats.todayOrdersTrend >= 0 ? 'up' : 'down'">
                <el-icon><Arrow-Up v-if="stats.todayOrdersTrend >= 0" /><Arrow-Down v-else /></el-icon>
                {{ Math.abs(stats.todayOrdersTrend) }}%
              </div>
            </div>
          </div>
        </el-card>
      </el-col>
      
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon month-sales">
              <el-icon><Coin /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-label">本月销售额</div>
              <div class="stat-value">¥{{ stats.monthSales }}</div>
              <div class="stat-trend" :class="stats.monthSalesTrend >= 0 ? 'up' : 'down'">
                <el-icon><Arrow-Up v-if="stats.monthSalesTrend >= 0" /><Arrow-Down v-else /></el-icon>
                {{ Math.abs(stats.monthSalesTrend) }}%
              </div>
            </div>
          </div>
        </el-card>
      </el-col>
      
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon month-orders">
              <el-icon><List /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-label">本月订单数</div>
              <div class="stat-value">{{ stats.monthOrders }}</div>
              <div class="stat-trend" :class="stats.monthOrdersTrend >= 0 ? 'up' : 'down'">
                <el-icon><Arrow-Up v-if="stats.monthOrdersTrend >= 0" /><Arrow-Down v-else /></el-icon>
                {{ Math.abs(stats.monthOrdersTrend) }}%
              </div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" class="mb-4">
      <el-col :span="16">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>销售趋势</span>
              <el-radio-group v-model="trendPeriod" size="small">
                <el-radio-button label="7">近 7 天</el-radio-button>
                <el-radio-button label="30">近 30 天</el-radio-button>
              </el-radio-group>
            </div>
          </template>
          <div ref="trendChartRef" class="chart-container"></div>
        </el-card>
      </el-col>
      
      <el-col :span="8">
        <el-card>
          <template #header>
            <span>快捷入口</span>
          </template>
          <div class="quick-actions">
            <el-button type="primary" @click="$router.push('/merchant/erp/sales/statistics')">
              <el-icon><DataAnalysis /></el-icon>
              销售统计
            </el-button>
            <el-button type="success" @click="$router.push('/merchant/erp/sales/analysis')">
              <el-icon><TrendCharts /></el-icon>
              销售分析
            </el-button>
            <el-button type="warning" @click="$router.push('/merchant/erp/sales/ranking')">
              <el-icon><Rank /></el-icon>
              销量排行
            </el-button>
            <el-button type="danger" @click="$router.push('/merchant/erp/sales/discount')">
              <el-icon><Discount /></el-icon>
              销售优惠
            </el-button>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-row>
      <el-col :span="24">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>实时订单</span>
              <el-button type="primary" link @click="$router.push('/merchant/erp/orders')">
                查看全部
              </el-button>
            </div>
          </template>
          <el-table :data="recentOrders" style="width: 100%">
            <el-table-column prop="orderNo" label="订单编号" />
            <el-table-column prop="customerName" label="客户名称" />
            <el-table-column prop="productName" label="商品名称" />
            <el-table-column prop="amount" label="金额">
              <template #default="{ row }">
                ¥{{ row.amount }}
              </template>
            </el-table-column>
            <el-table-column prop="status" label="状态">
              <template #default="{ row }">
                <el-tag :type="getStatusType(row.status)">
                  {{ getStatusText(row.status) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="createTime" label="下单时间" />
          </el-table>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { 
  Money, 
  ShoppingCart, 
  Coin, 
  List, 
  ArrowUp, 
  ArrowDown, 
  DataAnalysis, 
  TrendCharts, 
  Rank, 
  Discount 
} from '@element-plus/icons-vue'
import * as echarts from 'echarts'
import type { ECharts } from 'echarts'

interface Stats {
  todaySales: number
  todaySalesTrend: number
  todayOrders: number
  todayOrdersTrend: number
  monthSales: number
  monthSalesTrend: number
  monthOrders: number
  monthOrdersTrend: number
}

interface Order {
  orderNo: string
  customerName: string
  productName: string
  amount: number
  status: string
  createTime: string
}

const stats = ref<Stats>({
  todaySales: 0,
  todaySalesTrend: 0,
  todayOrders: 0,
  todayOrdersTrend: 0,
  monthSales: 0,
  monthSalesTrend: 0,
  monthOrders: 0,
  monthOrdersTrend: 0
})

const trendPeriod = ref('30')
const trendChartRef = ref<HTMLElement | null>(null)
let trendChart: ECharts | null = null

const recentOrders = ref<Order[]>([
  { orderNo: 'ORD202604260001', customerName: '张三', productName: '宠物洗护服务', amount: 199.00, status: 'paid', createTime: '2026-04-26 10:30:00' },
  { orderNo: 'ORD202604260002', customerName: '李四', productName: '宠物美容', amount: 299.00, status: 'completed', createTime: '2026-04-26 10:25:00' },
  { orderNo: 'ORD202604260003', customerName: '王五', productName: '宠物粮食', amount: 159.00, status: 'pending', createTime: '2026-04-26 10:20:00' },
  { orderNo: 'ORD202604260004', customerName: '赵六', productName: '宠物玩具', amount: 89.00, status: 'paid', createTime: '2026-04-26 10:15:00' },
  { orderNo: 'ORD202604260005', customerName: '钱七', productName: '宠物疫苗', amount: 399.00, status: 'completed', createTime: '2026-04-26 10:10:00' },
  { orderNo: 'ORD202604260006', customerName: '孙八', productName: '宠物寄养', amount: 500.00, status: 'paid', createTime: '2026-04-26 10:05:00' },
  { orderNo: 'ORD202604260007', customerName: '周九', productName: '宠物训练', amount: 800.00, status: 'pending', createTime: '2026-04-26 10:00:00' },
  { orderNo: 'ORD202604260008', customerName: '吴十', productName: '宠物用品', amount: 259.00, status: 'completed', createTime: '2026-04-26 09:55:00' },
  { orderNo: 'ORD202604260009', customerName: '郑十一', productName: '宠物体检', amount: 599.00, status: 'paid', createTime: '2026-04-26 09:50:00' },
  { orderNo: 'ORD202604260010', customerName: '王十二', productName: '宠物摄影', amount: 999.00, status: 'pending', createTime: '2026-04-26 09:45:00' }
])

const loadStats = () => {
  stats.value = {
    todaySales: 12580.00,
    todaySalesTrend: 15.5,
    todayOrders: 68,
    todayOrdersTrend: 8.2,
    monthSales: 256800.00,
    monthSalesTrend: 22.3,
    monthOrders: 1520,
    monthOrdersTrend: 18.6
  }
}

const initTrendChart = () => {
  if (!trendChartRef.value) return
  
  trendChart = echarts.init(trendChartRef.value)
  
  const days = Array.from({ length: 30 }, (_, i) => {
    const date = new Date()
    date.setDate(date.getDate() - (29 - i))
    return date.toISOString().split('T')[0]
  })
  
  const salesData = days.map(() => Math.floor(Math.random() * 5000) + 3000)
  const ordersData = days.map(() => Math.floor(Math.random() * 50) + 30)
  
  const option = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'cross'
      }
    },
    legend: {
      data: ['销售额', '订单数']
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: days,
      axisLabel: {
        rotate: 45,
        interval: Math.floor(days.length / 15)
      }
    },
    yAxis: [
      {
        type: 'value',
        name: '销售额',
        position: 'left',
        axisLabel: {
          formatter: '¥{value}'
        }
      },
      {
        type: 'value',
        name: '订单数',
        position: 'right',
        axisLabel: {
          formatter: '{value}单'
        }
      }
    ],
    series: [
      {
        name: '销售额',
        type: 'line',
        data: salesData,
        smooth: true,
        itemStyle: {
          color: '#409EFF'
        },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(64, 158, 255, 0.5)' },
            { offset: 1, color: 'rgba(64, 158, 255, 0.05)' }
          ])
        }
      },
      {
        name: '订单数',
        type: 'line',
        yAxisIndex: 1,
        data: ordersData,
        smooth: true,
        itemStyle: {
          color: '#67C23A'
        }
      }
    ]
  }
  
  trendChart.setOption(option)
}

const resizeChart = () => {
  trendChart?.resize()
}

const getStatusType = (status: string): string => {
  const typeMap: Record<string, string> = {
    'pending': 'warning',
    'paid': 'primary',
    'shipped': 'success',
    'completed': 'success',
    'cancelled': 'danger'
  }
  return typeMap[status] || 'info'
}

const getStatusText = (status: string): string => {
  const textMap: Record<string, string> = {
    'pending': '待支付',
    'paid': '已支付',
    'shipped': '已发货',
    'completed': '已完成',
    'cancelled': '已取消'
  }
  return textMap[status] || status
}

onMounted(() => {
  loadStats()
  setTimeout(() => {
    initTrendChart()
  }, 100)
  window.addEventListener('resize', resizeChart)
})

onUnmounted(() => {
  trendChart?.dispose()
  window.removeEventListener('resize', resizeChart)
})
</script>

<style scoped>
.sales-overview {
  padding: 20px;
}

.mb-4 {
  margin-bottom: 20px;
}

.stat-card {
  border-radius: 8px;
  transition: transform 0.2s;
}

.stat-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.stat-content {
  display: flex;
  align-items: center;
  gap: 16px;
}

.stat-icon {
  width: 60px;
  height: 60px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28px;
  color: white;
}

.today-sales {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.today-orders {
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
}

.month-sales {
  background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
}

.month-orders {
  background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);
}

.stat-info {
  flex: 1;
}

.stat-label {
  font-size: 14px;
  color: #666;
  margin-bottom: 8px;
}

.stat-value {
  font-size: 24px;
  font-weight: bold;
  color: #333;
  margin-bottom: 4px;
}

.stat-trend {
  font-size: 12px;
  display: flex;
  align-items: center;
  gap: 4px;
}

.stat-trend.up {
  color: #f56c6c;
}

.stat-trend.down {
  color: #67c23a;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.chart-container {
  height: 350px;
  width: 100%;
}

.quick-actions {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.quick-actions .el-button {
  width: 100%;
  justify-content: flex-start;
  gap: 8px;
}
</style>

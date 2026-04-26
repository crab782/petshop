<template>
  <div class="average-order-analysis">
    <el-row :gutter="20" class="mb-4">
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon avg">
              <el-icon><Money /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-label">平均订单金额</div>
              <div class="stat-value">¥{{ stats.avgOrderValue }}</div>
              <div class="stat-trend">
                较上月：<span :class="stats.avgTrend >= 0 ? 'up' : 'down'">
                  {{ stats.avgTrend >= 0 ? '+' : '' }}{{ stats.avgTrend }}%
                </span>
              </div>
            </div>
          </div>
        </el-card>
      </el-col>
      
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon max">
              <el-icon><Coin /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-label">最高订单金额</div>
              <div class="stat-value">¥{{ stats.maxOrderValue }}</div>
              <div class="stat-date">{{ stats.maxOrderDate }}</div>
            </div>
          </div>
        </el-card>
      </el-col>
      
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon min">
              <el-icon><Wallet /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-label">最低订单金额</div>
              <div class="stat-value">¥{{ stats.minOrderValue }}</div>
              <div class="stat-date">{{ stats.minOrderDate }}</div>
            </div>
          </div>
        </el-card>
      </el-col>
      
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon median">
              <el-icon><TrendCharts /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-label">中位数订单金额</div>
              <div class="stat-value">¥{{ stats.medianOrderValue }}</div>
              <div class="stat-trend">
                占比：<span>{{ stats.medianPercentage }}%</span>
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
              <span>客单价趋势</span>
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
            <span>客户价值分层</span>
          </template>
          <div ref="customerChartRef" class="chart-container-small"></div>
        </el-card>
      </el-col>
    </el-row>

    <el-row>
      <el-col :span="24">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>提升客单价建议</span>
            </div>
          </template>
          <el-descriptions :column="2" border>
            <el-descriptions-item label="当前客单价">
              <el-tag type="primary">¥{{ stats.avgOrderValue }}</el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="行业平均">
              <el-tag type="info">¥280</el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="差距">
              <span :class="stats.industryGap >= 0 ? 'up' : 'down'">
                {{ stats.industryGap >= 0 ? '高于' : '低于' }}行业 {{ Math.abs(stats.industryGap) }}%
              </span>
            </el-descriptions-item>
            <el-descriptions-item label="目标客单价">
              <el-tag type="success">¥300</el-tag>
            </el-descriptions-item>
          </el-descriptions>
          
          <el-divider>优化建议</el-divider>
          
          <el-timeline>
            <el-timeline-item
              v-for="(suggestion, index) in suggestions"
              :key="index"
              :type="suggestion.type"
              :icon="suggestion.icon"
            >
              <el-card>
                <h4>{{ suggestion.title }}</h4>
                <p>{{ suggestion.description }}</p>
                <el-tag :type="suggestion.priority === 'high' ? 'danger' : suggestion.priority === 'medium' ? 'warning' : 'info'" size="small">
                  {{ suggestion.priority === 'high' ? '高优先级' : suggestion.priority === 'medium' ? '中优先级' : '低优先级' }}
                </el-tag>
              </el-card>
            </el-timeline-item>
          </el-timeline>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { 
  Money, 
  Coin, 
  Wallet, 
  TrendCharts 
} from '@element-plus/icons-vue'
import * as echarts from 'echarts'
import type { ECharts } from 'echarts'

interface Stats {
  avgOrderValue: number
  avgTrend: number
  maxOrderValue: number
  maxOrderDate: string
  minOrderValue: number
  minOrderDate: string
  medianOrderValue: number
  medianPercentage: number
  industryGap: number
}

interface Suggestion {
  title: string
  description: string
  priority: 'high' | 'medium' | 'low'
  type: 'primary' | 'success' | 'warning'
  icon: any
}

const trendPeriod = ref('30')
const trendChartRef = ref<HTMLElement | null>(null)
const customerChartRef = ref<HTMLElement | null>(null)

let trendChart: ECharts | null = null
let customerChart: ECharts | null = null

const stats = ref<Stats>({
  avgOrderValue: 0,
  avgTrend: 0,
  maxOrderValue: 0,
  maxOrderDate: '',
  minOrderValue: 0,
  minOrderDate: '',
  medianOrderValue: 0,
  medianPercentage: 0,
  industryGap: 0
})

const suggestions: Suggestion[] = [
  {
    title: '组合套餐推荐',
    description: '推出宠物洗护 + 美容的组合套餐，价格优惠 15%，引导客户选择更高价值的服务组合',
    priority: 'high',
    type: 'primary',
    icon: null
  },
  {
    title: '满减活动优化',
    description: '设置满 300 减 30、满 500 减 80 等梯度满减活动，激励客户增加购买金额',
    priority: 'high',
    type: 'success',
    icon: null
  },
  {
    title: '关联商品推荐',
    description: '在客户购买主商品时，推荐相关配件和耗材，如购买宠物粮食时推荐零食和营养品',
    priority: 'medium',
    type: 'warning',
    icon: null
  },
  {
    title: '会员升级激励',
    description: '设置会员等级，高等级会员享受更多优惠，鼓励客户通过消费提升等级',
    priority: 'medium',
    type: 'primary',
    icon: null
  },
  {
    title: '限时加价购',
    description: '在结算页提供加价购选项，如 +99 元可获得价值 199 元的宠物体检服务',
    priority: 'low',
    type: 'success',
    icon: null
  }
]

const initTrendChart = () => {
  if (!trendChartRef.value) return
  
  trendChart = echarts.init(trendChartRef.value)
  
  const days = Array.from({ length: 30 }, (_, i) => {
    const date = new Date()
    date.setDate(date.getDate() - (29 - i))
    return date.toISOString().split('T')[0]
  })
  
  const avgOrderData = days.map(() => Number((Math.random() * 80 + 150).toFixed(2)))
  
  const option = {
    tooltip: {
      trigger: 'axis',
      formatter: '{b}<br/>客单价：¥{c}'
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
    yAxis: {
      type: 'value',
      name: '客单价',
      axisLabel: {
        formatter: '¥{value}'
      }
    },
    series: [
      {
        name: '客单价',
        type: 'line',
        data: avgOrderData,
        smooth: true,
        itemStyle: {
          color: '#67C23A'
        },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(103, 194, 58, 0.5)' },
            { offset: 1, color: 'rgba(103, 194, 58, 0.05)' }
          ])
        },
        markLine: {
          data: [
            {
              name: '平均值',
              yAxis: avgOrderData.reduce((a, b) => a + b, 0) / avgOrderData.length,
              lineStyle: {
                color: '#F56C6C',
                type: 'dashed'
              }
            }
          ]
        }
      }
    ]
  }
  
  trendChart.setOption(option)
}

const initCustomerChart = () => {
  if (!customerChartRef.value) return
  
  customerChart = echarts.init(customerChartRef.value)
  
  const option = {
    tooltip: {
      trigger: 'item',
      formatter: '{b}: {c}人 ({d}%)'
    },
    legend: {
      orient: 'vertical',
      left: 'left'
    },
    series: [
      {
        name: '客户价值',
        type: 'pie',
        radius: ['40%', '70%'],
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
            fontSize: 20,
            fontWeight: 'bold'
          }
        },
        labelLine: {
          show: false
        },
        data: [
          { 
            value: 156, 
            name: '高价值客户',
            itemStyle: { color: '#F56C6C' }
          },
          { 
            value: 428, 
            name: '普通客户',
            itemStyle: { color: '#409EFF' }
          },
          { 
            value: 272, 
            name: '低价值客户',
            itemStyle: { color: '#909399' }
          }
        ]
      }
    ]
  }
  
  customerChart.setOption(option)
}

const loadStats = () => {
  stats.value = {
    avgOrderValue: 245.68,
    avgTrend: 8.5,
    maxOrderValue: 2899.00,
    maxOrderDate: '2026-04-15',
    minOrderValue: 39.00,
    minOrderDate: '2026-04-22',
    medianOrderValue: 199.00,
    medianPercentage: 65.2,
    industryGap: -12.3
  }
}

const resizeCharts = () => {
  trendChart?.resize()
  customerChart?.resize()
}

onMounted(() => {
  loadStats()
  setTimeout(() => {
    initTrendChart()
    initCustomerChart()
  }, 100)
  window.addEventListener('resize', resizeCharts)
})

onUnmounted(() => {
  trendChart?.dispose()
  customerChart?.dispose()
  window.removeEventListener('resize', resizeCharts)
})
</script>

<style scoped>
.average-order-analysis {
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

.stat-icon.avg {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.stat-icon.max {
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
}

.stat-icon.min {
  background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
}

.stat-icon.median {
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

.stat-date {
  font-size: 12px;
  color: #999;
}

.stat-trend {
  font-size: 12px;
  color: #666;
}

.up {
  color: #f56c6c;
  font-weight: 500;
}

.down {
  color: #67c23a;
  font-weight: 500;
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

.chart-container-small {
  height: 300px;
  width: 100%;
}

.el-timeline {
  margin-top: 20px;
}

.el-timeline-item {
  margin-bottom: 16px;
}

.el-timeline-item :deep(.el-card) {
  background: #f5f7fa;
}

.el-timeline-item h4 {
  margin: 0 0 8px 0;
  font-size: 16px;
  color: #333;
}

.el-timeline-item p {
  margin: 0 0 12px 0;
  color: #666;
  line-height: 1.6;
}
</style>

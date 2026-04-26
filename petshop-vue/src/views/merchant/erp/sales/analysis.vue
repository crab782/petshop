<template>
  <div class="sales-analysis">
    <el-card class="mb-4">
      <el-form :inline="true" :model="filterForm">
        <el-form-item label="时间范围">
          <el-date-picker
            v-model="filterForm.dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            value-format="YYYY-MM-DD"
            :shortcuts="dateShortcuts"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">
            <el-icon><Search /></el-icon>
            查询
          </el-button>
          <el-button @click="handleReset">
            <el-icon><Refresh /></el-icon>
            重置
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-row :gutter="20" class="mb-4">
      <el-col :span="24">
        <el-card>
          <template #header>
            <span>销售趋势分析</span>
          </template>
          <div ref="trendChartRef" class="chart-container"></div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" class="mb-4">
      <el-col :span="12">
        <el-card>
          <template #header>
            <span>品类占比分析</span>
          </template>
          <div ref="categoryChartRef" class="chart-container-small"></div>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card>
          <template #header>
            <span>渠道分析</span>
          </template>
          <div ref="channelChartRef" class="chart-container-small"></div>
        </el-card>
      </el-col>
    </el-row>

    <el-row>
      <el-col :span="24">
        <el-card>
          <template #header>
            <span>详细数据</span>
          </template>
          <el-table :data="analysisData" style="width: 100%" border>
            <el-table-column prop="category" label="品类" />
            <el-table-column prop="sales" label="销售额" sortable>
              <template #default="{ row }">
                ¥{{ row.sales }}
              </template>
            </el-table-column>
            <el-table-column prop="orders" label="订单数" sortable />
            <el-table-column prop="percentage" label="占比" sortable>
              <template #default="{ row }">
                {{ row.percentage }}%
              </template>
            </el-table-column>
            <el-table-column prop="growth" label="同比增长" sortable>
              <template #default="{ row }">
                <span :class="row.growth >= 0 ? 'up' : 'down'">
                  {{ row.growth >= 0 ? '+' : '' }}{{ row.growth }}%
                </span>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, onUnmounted } from 'vue'
import { Search, Refresh } from '@element-plus/icons-vue'
import * as echarts from 'echarts'
import type { ECharts } from 'echarts'

interface FilterForm {
  dateRange: string[]
}

interface AnalysisItem {
  category: string
  sales: number
  orders: number
  percentage: number
  growth: number
}

const filterForm = reactive<FilterForm>({
  dateRange: ['2026-03-27', '2026-04-26']
})

const dateShortcuts = [
  {
    text: '最近 7 天',
    value: () => {
      const end = new Date()
      const start = new Date()
      start.setTime(start.getTime() - 3600 * 1000 * 24 * 7)
      return [start, end]
    }
  },
  {
    text: '最近 30 天',
    value: () => {
      const end = new Date()
      const start = new Date()
      start.setTime(start.getTime() - 3600 * 1000 * 24 * 30)
      return [start, end]
    }
  },
  {
    text: '本月',
    value: () => {
      const end = new Date()
      const start = new Date(end.getFullYear(), end.getMonth(), 1)
      return [start, end]
    }
  }
]

const trendChartRef = ref<HTMLElement | null>(null)
const categoryChartRef = ref<HTMLElement | null>(null)
const channelChartRef = ref<HTMLElement | null>(null)

let trendChart: ECharts | null = null
let categoryChart: ECharts | null = null
let channelChart: ECharts | null = null

const analysisData = ref<AnalysisItem[]>([])

const initTrendChart = () => {
  if (!trendChartRef.value) return
  
  trendChart = echarts.init(trendChartRef.value)
  
  const days = Array.from({ length: 30 }, (_, i) => {
    const date = new Date()
    date.setDate(date.getDate() - (29 - i))
    return date.toISOString().split('T')[0]
  })
  
  const salesData = days.map(() => Math.floor(Math.random() * 8000) + 4000)
  const ordersData = days.map(() => Math.floor(Math.random() * 60) + 40)
  
  const option = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'cross'
      }
    },
    legend: {
      data: ['销售额', '订单数', '客单价']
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
        name: '订单数/客单价',
        position: 'right',
        axisLabel: {
          formatter: '{value}'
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
      },
      {
        name: '客单价',
        type: 'line',
        yAxisIndex: 1,
        data: salesData.map((s, i) => (s / ordersData[i]).toFixed(2)),
        smooth: true,
        itemStyle: {
          color: '#E6A23C'
        },
        lineStyle: {
          type: 'dashed'
        }
      }
    ]
  }
  
  trendChart.setOption(option)
}

const initCategoryChart = () => {
  if (!categoryChartRef.value) return
  
  categoryChart = echarts.init(categoryChartRef.value)
  
  const option = {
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
        name: '品类',
        type: 'pie',
        radius: '60%',
        data: [
          { value: 58600, name: '宠物食品' },
          { value: 42300, name: '宠物用品' },
          { value: 35800, name: '宠物服务' },
          { value: 28900, name: '宠物医疗' },
          { value: 22400, name: '宠物玩具' },
          { value: 18600, name: '宠物服饰' }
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
  
  categoryChart.setOption(option)
}

const initChannelChart = () => {
  if (!channelChartRef.value) return
  
  channelChart = echarts.init(channelChartRef.value)
  
  const option = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      }
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'value',
      axisLabel: {
        formatter: '¥{value}'
      }
    },
    yAxis: {
      type: 'category',
      data: ['线上商城', '线下门店', '微信小程序', '第三方平台', '电话订购']
    },
    series: [
      {
        name: '销售额',
        type: 'bar',
        data: [
          85600,
          62300,
          48900,
          35200,
          24800
        ],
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
          formatter: '¥{c}'
        }
      }
    ]
  }
  
  channelChart.setOption(option)
}

const loadAnalysisData = () => {
  analysisData.value = [
    { category: '宠物食品', sales: 58600, orders: 356, percentage: 28.5, growth: 15.2 },
    { category: '宠物用品', sales: 42300, orders: 289, percentage: 20.6, growth: 12.8 },
    { category: '宠物服务', sales: 35800, orders: 198, percentage: 17.4, growth: 22.5 },
    { category: '宠物医疗', sales: 28900, orders: 156, percentage: 14.1, growth: 18.3 },
    { category: '宠物玩具', sales: 22400, orders: 245, percentage: 10.9, growth: 8.6 },
    { category: '宠物服饰', sales: 18600, orders: 178, percentage: 9.1, growth: 5.4 }
  ]
}

const handleSearch = () => {
  initTrendChart()
  initCategoryChart()
  initChannelChart()
  loadAnalysisData()
}

const handleReset = () => {
  filterForm.dateRange = ['2026-03-27', '2026-04-26']
  handleSearch()
}

const resizeCharts = () => {
  trendChart?.resize()
  categoryChart?.resize()
  channelChart?.resize()
}

onMounted(() => {
  setTimeout(() => {
    initTrendChart()
    initCategoryChart()
    initChannelChart()
  }, 100)
  loadAnalysisData()
  window.addEventListener('resize', resizeCharts)
})

onUnmounted(() => {
  trendChart?.dispose()
  categoryChart?.dispose()
  channelChart?.dispose()
  window.removeEventListener('resize', resizeCharts)
})
</script>

<style scoped>
.sales-analysis {
  padding: 20px;
}

.mb-4 {
  margin-bottom: 20px;
}

.chart-container {
  height: 400px;
  width: 100%;
}

.chart-container-small {
  height: 300px;
  width: 100%;
}

.up {
  color: #f56c6c;
  font-weight: 500;
}

.down {
  color: #67c23a;
  font-weight: 500;
}
</style>

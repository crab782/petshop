<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { ElCard, ElButton, ElRow, ElCol, ElSelect, ElOption, Empty, Icon } from 'element-plus'
import { Download, TrendCharts, PieChart, Timer } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import * as echarts from 'echarts'
import type { EChartsOption } from 'echarts'

interface TurnoverData {
  category: string
  turnoverRate: number
  avgTurnoverDays: number
}

interface StructureData {
  name: string
  value: number
  percentage: number
}

interface AgeData {
  range: string
  count: number
  percentage: number
}

const dateRangeType = ref<'month' | 'quarter' | 'year'>('month')
const chartRefs = {
  turnover: ref<HTMLElement | null>(null),
  structure: ref<HTMLElement | null>(null),
  age: ref<HTMLElement | null>(null)
}

const charts: {
  turnover: echarts.ECharts | null
  structure: echarts.ECharts | null
  age: echarts.ECharts | null
} = {
  turnover: null,
  structure: null,
  age: null
}

const turnoverData = ref<TurnoverData[]>([
  { category: '主粮', turnoverRate: 0.85, avgTurnoverDays: 12 },
  { category: '零食', turnoverRate: 0.72, avgTurnoverDays: 15 },
  { category: '用品', turnoverRate: 0.65, avgTurnoverDays: 18 },
  { category: '药品', turnoverRate: 0.58, avgTurnoverDays: 22 },
  { category: '玩具', turnoverRate: 0.45, avgTurnoverDays: 28 }
])

const structureData = ref<StructureData[]>([
  { name: '主粮', value: 125000, percentage: 35 },
  { name: '零食', value: 85000, percentage: 24 },
  { name: '用品', value: 72000, percentage: 20 },
  { name: '药品', value: 50000, percentage: 14 },
  { name: '玩具', value: 25000, percentage: 7 }
])

const ageData = ref<AgeData[]>([
  { range: '0-7 天', count: 150, percentage: 25 },
  { range: '8-15 天', count: 180, percentage: 30 },
  { range: '16-30 天', count: 150, percentage: 25 },
  { range: '31-60 天', count: 80, percentage: 13 },
  { range: '60 天以上', count: 40, percentage: 7 }
])

const initTurnoverChart = () => {
  if (!chartRefs.turnover.current) return
  
  charts.turnover = echarts.init(chartRefs.turnover.current)
  
  const option: EChartsOption = {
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
      top: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: turnoverData.value.map(item => item.category),
      axisTick: {
        alignWithLabel: true
      }
    },
    yAxis: [
      {
        type: 'value',
        name: '周转率',
        position: 'left'
      },
      {
        type: 'value',
        name: '平均周转天数',
        position: 'right'
      }
    ],
    series: [
      {
        name: '周转率',
        type: 'bar',
        data: turnoverData.value.map(item => item.turnoverRate),
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: '#409eff' },
            { offset: 1, color: '#66b1ff' }
          ])
        },
        barWidth: '40%'
      },
      {
        name: '平均周转天数',
        type: 'line',
        yAxisIndex: 1,
        data: turnoverData.value.map(item => item.avgTurnoverDays),
        itemStyle: {
          color: '#67c23a'
        },
        lineStyle: {
          width: 3
        },
        symbolSize: 8
      }
    ]
  }
  
  charts.turnover.setOption(option)
}

const initStructureChart = () => {
  if (!chartRefs.structure.current) return
  
  charts.structure = echarts.init(chartRefs.structure.current)
  
  const option: EChartsOption = {
    tooltip: {
      trigger: 'item',
      formatter: '{b}: {c} ({d}%)'
    },
    legend: {
      bottom: '5%',
      left: 'center'
    },
    series: [
      {
        name: '库存结构',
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
            fontSize: 16,
            fontWeight: 'bold'
          }
        },
        labelLine: {
          show: false
        },
        data: structureData.value.map((item, index) => ({
          ...item,
          itemStyle: {
            color: ['#409eff', '#67c23a', '#e6a23c', '#f56c6c', '#909399'][index]
          }
        }))
      }
    ]
  }
  
  charts.structure.setOption(option)
}

const initAgeChart = () => {
  if (!chartRefs.age.current) return
  
  charts.age = echarts.init(chartRefs.age.current)
  
  const option: EChartsOption = {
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
      top: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: ageData.value.map(item => item.range)
    },
    yAxis: {
      type: 'value',
      name: '商品数量'
    },
    series: [
      {
        name: '商品数量',
        type: 'bar',
        data: ageData.value.map(item => item.count),
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: '#e6a23c' },
            { offset: 1, color: '#ebb563' }
          ])
        },
        barWidth: '50%',
        label: {
          show: true,
          position: 'top',
          formatter: '{c} ({d}%)',
          formatterParams: {
            d: ageData.value.map(item => item.percentage)
          }
        }
      }
    ]
  }
  
  charts.age.setOption(option)
}

const handleResize = () => {
  Object.values(charts).forEach(chart => {
    chart?.resize()
  })
}

const handleExport = () => {
  ElMessage.success('报表导出成功')
}

onMounted(() => {
  setTimeout(() => {
    initTurnoverChart()
    initStructureChart()
    initAgeChart()
  }, 100)
  
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
  Object.values(charts).forEach(chart => {
    chart?.dispose()
  })
})
</script>

<template>
  <div class="inventory-report">
    <el-card shadow="hover" class="filter-card">
      <template #header>
        <div class="card-header">
          <span class="page-title">库存报表</span>
          <div class="header-actions">
            <el-select v-model="dateRangeType" style="width: 150px">
              <el-option label="本月" value="month" />
              <el-option label="本季度" value="quarter" />
              <el-option label="本年" value="year" />
            </el-select>
            <el-button :icon="Download" @click="handleExport">导出报表</el-button>
          </div>
        </div>
      </template>
    </el-card>

    <el-row :gutter="16" class="chart-row">
      <el-col :span="14">
        <el-card shadow="hover" class="chart-card">
          <template #header>
            <div class="card-title">
              <el-icon><TrendCharts /></el-icon>
              库存周转率分析
            </div>
          </template>
          <div ref="chartRefs.turnover" class="chart-container"></div>
          <el-empty v-if="!turnoverData.length" description="暂无周转率数据" />
        </el-card>
      </el-col>

      <el-col :span="10">
        <el-card shadow="hover" class="chart-card">
          <template #header>
            <div class="card-title">
              <el-icon><PieChart /></el-icon>
              库存结构分析
            </div>
          </template>
          <div ref="chartRefs.structure" class="chart-container"></div>
          <el-empty v-if="!structureData.length" description="暂无库存结构数据" />
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="16" class="chart-row">
      <el-col :span="24">
        <el-card shadow="hover" class="chart-card">
          <template #header>
            <div class="card-title">
              <el-icon><Timer /></el-icon>
              库龄分析
            </div>
          </template>
          <div ref="chartRefs.age" class="chart-container age-chart"></div>
          <el-empty v-if="!ageData.length" description="暂无库龄数据" />
        </el-card>
      </el-col>
    </el-row>

    <el-card shadow="hover" class="summary-card">
      <template #header>
        <span class="card-title">报表摘要</span>
      </template>
      <el-descriptions :column="4" border>
        <el-descriptions-item label="总库存金额">
          ¥357,000.00
        </el-descriptions-item>
        <el-descriptions-item label="平均周转率">
          65%
        </el-descriptions-item>
        <el-descriptions-item label="平均周转天数">
          19 天
        </el-descriptions-item>
        <el-descriptions-item label="库龄健康度">
          <el-tag type="success">良好</el-tag>
        </el-descriptions-item>
      </el-descriptions>
    </el-card>
  </div>
</template>

<style scoped>
.inventory-report {
  padding: 0;
}

.filter-card {
  border-radius: 12px;
  margin-bottom: 16px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 12px;
}

.page-title {
  font-size: 18px;
  font-weight: 600;
  color: #303133;
}

.chart-row {
  margin-bottom: 16px;
}

.chart-card {
  border-radius: 12px;
  height: 100%;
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

.chart-container {
  height: 320px;
  width: 100%;
}

.age-chart {
  height: 280px;
}

.summary-card {
  border-radius: 12px;
}
</style>

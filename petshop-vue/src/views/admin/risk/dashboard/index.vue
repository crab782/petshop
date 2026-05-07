﻿<script setup lang="ts">
import { ref, onMounted, onUnmounted, nextTick } from 'vue'
import { toast } from 'sonner'
import { AlertTriangle, TrendingUp, FileCheck, Shield, Lock, ArrowUp, ArrowDown, Minus } from 'lucide-vue-next'
import * as echarts from 'echarts'
import type { EChartsOption } from 'echarts'
import { getRiskDashboardData, getPendingRisks, type RiskDashboardData, type PendingRiskItem } from '@/api/risk/dashboard'
import Card from '@/components/ui/card/Card.vue'
import CardContent from '@/components/ui/card/CardContent.vue'
import CardHeader from '@/components/ui/card/CardHeader.vue'
import CardTitle from '@/components/ui/card/CardTitle.vue'
import Button from '@/components/ui/button/Button.vue'
import Badge from '@/components/ui/badge/Badge.vue'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

interface RiskCard {
  title: string
  value: number
  subtitle: string
  icon: any
  iconColor: string
  trend?: 'up' | 'down' | 'stable'
  trendValue?: number
}

const loading = ref(false)
const timeRange = ref('week')
const dashboardData = ref<RiskDashboardData | null>(null)
const pendingRisks = ref<PendingRiskItem[]>([])
const trendChartRef = ref<HTMLElement | null>(null)
const pieChartRef = ref<HTMLElement | null>(null)
let trendChart: echarts.ECharts | null = null
let pieChart: echarts.ECharts | null = null
let refreshTimer: NodeJS.Timeout | null = null

const riskCards = ref<RiskCard[]>([
  {
    title: '交易风险',
    value: 0,
    subtitle: '待处理风险',
    icon: TrendingUp,
    iconColor: 'text-blue-500'
  },
  {
    title: '内容风险',
    value: 0,
    subtitle: '待处理风险',
    icon: FileCheck,
    iconColor: 'text-green-500'
  },
  {
    title: '资质风险',
    value: 0,
    subtitle: '待处理风险',
    icon: Shield,
    iconColor: 'text-orange-500'
  },
  {
    title: '数据风险',
    value: 0,
    subtitle: '待处理风险',
    icon: AlertTriangle,
    iconColor: 'text-red-500'
  },
  {
    title: '安全风险',
    value: 0,
    subtitle: '待处理风险',
    icon: Lock,
    iconColor: 'text-purple-500'
  }
])

const quickActions = [
  {
    title: '交易风控',
    icon: 'fa fa-line-chart',
    iconColor: 'text-blue-500',
    path: '/admin/risk/transaction/false-trade',
    description: '虚假交易检测'
  },
  {
    title: '恶意订单',
    icon: 'fa fa-exclamation-triangle',
    iconColor: 'text-red-500',
    path: '/admin/risk/transaction/malicious-order',
    description: '恶意下单识别'
  },
  {
    title: '刷单检测',
    icon: 'fa fa-shopping-cart',
    iconColor: 'text-orange-500',
    path: '/admin/risk/transaction/brush-order',
    description: '刷单行为分析'
  },
  {
    title: '异常预警',
    icon: 'fa fa-bell',
    iconColor: 'text-yellow-500',
    path: '/admin/risk/transaction/abnormal-warning',
    description: '交易异常预警'
  },
  {
    title: '规则管理',
    icon: 'fa fa-cog',
    iconColor: 'text-gray-500',
    path: '/admin/risk/rules',
    description: '风控规则配置'
  }
]

const getRiskLevelColor = (level: string): 'default' | 'secondary' | 'destructive' | 'outline' => {
  const colors: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
    low: 'default',
    medium: 'secondary',
    high: 'destructive',
    critical: 'destructive'
  }
  return colors[level] || 'outline'
}

const getRiskLevelText = (level: string) => {
  const texts: Record<string, string> = {
    low: '低风险',
    medium: '中风险',
    high: '高风险',
    critical: '严重'
  }
  return texts[level] || '未知'
}

const fetchDashboardData = async () => {
  try {
    loading.value = true
    const response = await getRiskDashboardData({ timeRange: timeRange.value as any })
    dashboardData.value = response.data
    
    riskCards.value = [
      {
        title: '交易风险',
        value: response.data.overview.todayRisks || 0,
        subtitle: '今日新增',
        icon: TrendingUp,
        iconColor: 'text-blue-500',
        trend: response.data.overview.环比增长率 > 0 ? 'up' : 'down',
        trendValue: Math.abs(response.data.overview.环比增长率 || 0)
      },
      {
        title: '内容风险',
        value: Math.floor((response.data.overview.todayRisks || 0) * 0.3),
        subtitle: '今日新增',
        icon: FileCheck,
        iconColor: 'text-green-500',
        trend: 'stable',
        trendValue: 0
      },
      {
        title: '资质风险',
        value: Math.floor((response.data.overview.todayRisks || 0) * 0.2),
        subtitle: '今日新增',
        icon: Shield,
        iconColor: 'text-orange-500',
        trend: 'down',
        trendValue: 5
      },
      {
        title: '数据风险',
        value: Math.floor((response.data.overview.todayRisks || 0) * 0.25),
        subtitle: '今日新增',
        icon: AlertTriangle,
        iconColor: 'text-red-500',
        trend: 'up',
        trendValue: 8
      },
      {
        title: '安全风险',
        value: Math.floor((response.data.overview.todayRisks || 0) * 0.25),
        subtitle: '今日新增',
        icon: Lock,
        iconColor: 'text-purple-500',
        trend: 'stable',
        trendValue: 0
      }
    ]

    initTrendChart()
    initPieChart()
  } catch (error) {
    toast.error('获取风控数据失败')
    console.error('Error fetching dashboard data:', error)
  } finally {
    loading.value = false
  }
}

const fetchPendingRisksData = async () => {
  try {
    const response = await getPendingRisks({ page: 0, pageSize: 10, riskLevel: 'high,critical' })
    pendingRisks.value = response.data
  } catch (error) {
    console.error('Error fetching pending risks:', error)
  }
}

const initTrendChart = () => {
  if (!trendChartRef.value) return
  
  if (!trendChart) {
    trendChart = echarts.init(trendChartRef.value)
  }

  const mockTrendData = Array.from({ length: 7 }, (_, i) => {
    const date = new Date()
    date.setDate(date.getDate() - (6 - i))
    return {
      date: date.toISOString().split('T')[0],
      totalRisks: Math.floor(Math.random() * 100) + 50,
      handledRisks: Math.floor(Math.random() * 80) + 30
    }
  })

  const option: EChartsOption = {
    tooltip: {
      trigger: 'axis'
    },
    legend: {
      data: ['总风险数', '已处理'],
      top: 0
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: mockTrendData.map(item => item.date.substring(5))
    },
    yAxis: {
      type: 'value'
    },
    series: [
      {
        name: '总风险数',
        type: 'line',
        smooth: true,
        data: mockTrendData.map(item => item.totalRisks),
        itemStyle: { color: '#F56C6C' },
        areaStyle: { opacity: 0.3 }
      },
      {
        name: '已处理',
        type: 'line',
        smooth: true,
        data: mockTrendData.map(item => item.handledRisks),
        itemStyle: { color: '#67C23A' },
        areaStyle: { opacity: 0.3 }
      }
    ]
  }

  trendChart.setOption(option)
}

const initPieChart = () => {
  if (!pieChartRef.value) return
  
  if (!pieChart) {
    pieChart = echarts.init(pieChartRef.value)
  }

  const option: EChartsOption = {
    tooltip: {
      trigger: 'item'
    },
    legend: {
      orient: 'vertical',
      left: 'left',
      top: 'middle'
    },
    series: [
      {
        name: '风险类型',
        type: 'pie',
        radius: '60%',
        data: [
          { value: 35, name: '交易风险', itemStyle: { color: '#409EFF' } },
          { value: 25, name: '内容风险', itemStyle: { color: '#67C23A' } },
          { value: 15, name: '资质风险', itemStyle: { color: '#E6A23C' } },
          { value: 15, name: '数据风险', itemStyle: { color: '#F56C6C' } },
          { value: 10, name: '安全风险', itemStyle: { color: '#909399' } }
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

  pieChart.setOption(option)
}

const handleTimeRangeChange = (value: string) => {
  timeRange.value = value
  fetchDashboardData()
}

const handlePendingRiskClick = (risk: PendingRiskItem) => {
  console.log('处理风险:', risk)
  toast.info('跳转到风险处理页面')
}

const handleQuickAction = (action: any) => {
  console.log('快捷操作:', action)
}

const startAutoRefresh = () => {
  refreshTimer = setInterval(() => {
    fetchDashboardData()
    fetchPendingRisksData()
  }, 60000)
}

onMounted(async () => {
  await fetchDashboardData()
  await fetchPendingRisksData()
  startAutoRefresh()
  
  nextTick(() => {
    window.addEventListener('resize', () => {
      trendChart?.resize()
      pieChart?.resize()
    })
  })
})

onUnmounted(() => {
  if (refreshTimer) {
    clearInterval(refreshTimer)
  }
  trendChart?.dispose()
  pieChart?.dispose()
  window.removeEventListener('resize', () => {
    trendChart?.resize()
    pieChart?.resize()
  })
})
</script>

<template>
  <div class="risk-dashboard">
    <div class="header-section">
      <Card class="header-card">
        <CardContent class="p-6">
          <div class="header-content">
            <h1 class="page-title">风控系统首页</h1>
            <div class="header-actions">
              <Select v-model="timeRange" @update:model-value="handleTimeRangeChange">
                <SelectTrigger class="w-[150px]">
                  <SelectValue placeholder="选择时间范围" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="today">今日</SelectItem>
                  <SelectItem value="week">近 7 天</SelectItem>
                  <SelectItem value="month">近 30 天</SelectItem>
                  <SelectItem value="quarter">近 90 天</SelectItem>
                </SelectContent>
              </Select>
              <Button @click="fetchDashboardData" :disabled="loading">
                {{ loading ? '刷新中...' : '刷新数据' }}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>

    <div class="stats-section" v-loading="loading">
      <div class="stats-grid">
        <div v-for="(card, index) in riskCards" :key="index" class="stat-card">
          <Card class="risk-card">
            <CardContent class="p-6">
              <div class="card-header">
                <div class="icon-wrapper" :class="`bg-${card.iconColor.replace('text-', '')}/20`">
                  <component :is="card.icon" :size="24" :class="card.iconColor" />
                </div>
                <div class="card-info">
                  <h3 class="card-title">{{ card.title }}</h3>
                  <p class="card-value">{{ card.value }}</p>
                  <p class="card-subtitle">{{ card.subtitle }}</p>
                </div>
              </div>
              <div v-if="card.trend" class="card-footer">
                <span class="trend-text" :class="{
                  'trend-up': card.trend === 'up',
                  'trend-down': card.trend === 'down'
                }">
                  <ArrowUp v-if="card.trend === 'up'" :size="16" />
                  <ArrowDown v-else-if="card.trend === 'down'" :size="16" />
                  <Minus v-else :size="16" />
                  {{ card.trendValue }}%
                </span>
                <span class="trend-label">较昨日</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>

    <div class="main-content">
      <div class="left-content">
        <div class="chart-section">
          <Card class="chart-card">
            <CardHeader>
              <CardTitle>风险趋势分析</CardTitle>
            </CardHeader>
            <CardContent>
              <div ref="trendChartRef" class="chart-container" style="height: 350px;"></div>
            </CardContent>
          </Card>
        </div>

        <div class="pending-risks-section">
          <Card class="risks-card">
            <CardHeader>
              <div class="section-header">
                <CardTitle>待处理风险</CardTitle>
                <Button variant="link" @click="handleQuickAction({ path: '/admin/risk/pending' })">
                  查看全部
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div class="risks-table">
                <div class="table-wrapper">
                  <table class="w-full">
                    <thead>
                      <tr class="border-b bg-muted/50">
                        <th class="h-12 px-4 text-left align-middle font-medium text-muted-foreground">风险标题</th>
                        <th class="h-12 px-4 text-left align-middle font-medium text-muted-foreground">风险类型</th>
                        <th class="h-12 px-4 text-left align-middle font-medium text-muted-foreground">风险级别</th>
                        <th class="h-12 px-4 text-left align-middle font-medium text-muted-foreground">发现时间</th>
                        <th class="h-12 px-4 text-right align-middle font-medium text-muted-foreground">操作</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr v-for="risk in pendingRisks" :key="risk.id" class="border-b transition-colors hover:bg-muted/50">
                        <td class="p-4 align-middle">{{ risk.riskTitle }}</td>
                        <td class="p-4 align-middle">
                          <Badge variant="outline">{{ risk.riskTypeName }}</Badge>
                        </td>
                        <td class="p-4 align-middle">
                          <Badge :variant="getRiskLevelColor(risk.riskLevel)">
                            {{ getRiskLevelText(risk.riskLevel) }}
                          </Badge>
                        </td>
                        <td class="p-4 align-middle">{{ new Date(risk.createTime).toLocaleString('zh-CN') }}</td>
                        <td class="p-4 align-middle text-right">
                          <Button variant="link" size="sm" @click="handlePendingRiskClick(risk)">
                            处理
                          </Button>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
                <div v-if="!loading && pendingRisks.length === 0" class="flex items-center justify-center py-8">
                  <p class="text-muted-foreground">暂无待处理风险</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <div class="right-content">
        <div class="pie-chart-section">
          <Card class="chart-card">
            <CardHeader>
              <CardTitle>风险类型分布</CardTitle>
            </CardHeader>
            <CardContent>
              <div ref="pieChartRef" class="chart-container" style="height: 300px;"></div>
            </CardContent>
          </Card>
        </div>

        <div class="quick-actions-section">
          <Card class="quick-card">
            <CardHeader>
              <CardTitle>快捷操作</CardTitle>
            </CardHeader>
            <CardContent>
              <div class="quick-actions">
                <div
                  v-for="(action, index) in quickActions"
                  :key="index"
                  class="quick-action-item"
                  @click="handleQuickAction(action)"
                >
                  <div class="action-icon" :class="`bg-${action.iconColor.replace('text-', '')}/20`">
                    <i :class="`${action.icon} ${action.iconColor} text-xl`"></i>
                  </div>
                  <div class="action-info">
                    <h3 class="action-title">{{ action.title }}</h3>
                    <p class="action-desc">{{ action.description }}</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.risk-dashboard {
  min-height: 100%;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.header-section {
  margin-bottom: 8px;
}

.header-card {
  border-radius: 8px;
  overflow: hidden;
}

.header-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.page-title {
  font-size: 24px;
  font-weight: bold;
  color: hsl(var(--foreground));
  margin: 0;
}

.header-actions {
  display: flex;
  gap: 12px;
  align-items: center;
}

.stats-section {
  margin-bottom: 8px;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
}

.stat-card {
  min-width: 0;
}

.risk-card {
  border-radius: 8px;
  overflow: hidden;
  height: 100%;
}

.card-header {
  display: flex;
  align-items: flex-start;
  gap: 16px;
}

.icon-wrapper {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.card-info {
  flex: 1;
}

.card-title {
  font-size: 14px;
  font-weight: 500;
  color: hsl(var(--muted-foreground));
  margin: 0 0 8px 0;
}

.card-value {
  font-size: 28px;
  font-weight: bold;
  color: hsl(var(--foreground));
  margin: 0;
  line-height: 1;
}

.card-subtitle {
  font-size: 12px;
  color: hsl(var(--muted-foreground));
  margin: 4px 0 0 0;
}

.card-footer {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px solid hsl(var(--border));
}

.trend-text {
  font-size: 13px;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 4px;
}

.trend-up {
  color: hsl(var(--destructive));
}

.trend-down {
  color: hsl(var(--success));
}

.trend-label {
  font-size: 12px;
  color: hsl(var(--muted-foreground));
}

.main-content {
  display: grid;
  grid-template-columns: 1fr 400px;
  gap: 24px;
}

.left-content {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.right-content {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.chart-card,
.risks-card,
.quick-card {
  border-radius: 8px;
  overflow: hidden;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.chart-container {
  width: 100%;
}

.risks-table {
  margin-top: 16px;
}

.table-wrapper {
  max-height: 300px;
  overflow-y: auto;
}

.quick-actions {
  display: grid;
  gap: 12px;
  margin-top: 16px;
}

.quick-action-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  border: 1px solid hsl(var(--border));
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.quick-action-item:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  transform: translateY(-2px);
  border-color: hsl(var(--primary));
}

.action-icon {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.action-info {
  flex: 1;
}

.action-title {
  font-size: 14px;
  font-weight: 600;
  color: hsl(var(--foreground));
  margin: 0 0 4px 0;
}

.action-desc {
  font-size: 12px;
  color: hsl(var(--muted-foreground));
  margin: 0;
}

@media (max-width: 1400px) {
  .main-content {
    grid-template-columns: 1fr;
  }

  .right-content {
    flex-direction: row;
  }

  .pie-chart-section,
  .quick-actions-section {
    flex: 1;
  }
}

@media (max-width: 768px) {
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }

  .header-content {
    flex-direction: column;
    gap: 12px;
    align-items: flex-start;
  }

  .header-actions {
    width: 100%;
    justify-content: space-between;
  }
}
</style>

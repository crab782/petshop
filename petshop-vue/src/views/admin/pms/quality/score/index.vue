<template>
  <div class="score-container">
    <!-- 统计概览 -->
    <el-row :gutter="20" class="stats-cards">
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-content">
            <div class="stat-icon average">
              <el-icon><TrendCharts /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ stats.averageScore.toFixed(2) }}</div>
              <div class="stat-label">平均评分</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-content">
            <div class="stat-icon highest">
              <el-icon><ArrowUp /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ stats.highestScore }}</div>
              <div class="stat-label">最高评分</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-content">
            <div class="stat-icon lowest">
              <el-icon><ArrowDown /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ stats.lowestScore }}</div>
              <div class="stat-label">最低评分</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-content">
            <div class="stat-icon total">
              <el-icon><Document /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ stats.totalReviews }}</div>
              <div class="stat-label">评价总数</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 评分趋势和排名 -->
    <el-row :gutter="20" class="charts-section">
      <el-col :span="16">
        <el-card shadow="always">
          <template #header>
            <div class="card-header">
              <span>评分趋势</span>
              <el-radio-group v-model="trendPeriod" size="small" @change="loadTrendData">
                <el-radio-button label="week">近 7 天</el-radio-button>
                <el-radio-button label="month">近 30 天</el-radio-button>
                <el-radio-button label="quarter">近 90 天</el-radio-button>
              </el-radio-group>
            </div>
          </template>
          <div ref="trendChart" class="chart-container"></div>
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card shadow="always">
          <template #header>
            <div class="card-header">
              <span>Top 10 榜单</span>
            </div>
          </template>
          <div class="top-list">
            <div
              v-for="(merchant, index) in topMerchants"
              :key="merchant.id"
              class="top-item"
              :class="{ 'top-3': index < 3 }"
            >
              <div class="rank">
                <span :class="['rank-num', `rank-${index + 1}`]">
                  {{ index + 1 }}
                </span>
              </div>
              <div class="merchant-info">
                <div class="merchant-name">{{ merchant.name }}</div>
                <div class="merchant-score">
                  <el-rate v-model="merchant.score" disabled />
                  <span class="score-text">{{ merchant.score.toFixed(2) }}</span>
                </div>
              </div>
              <div class="review-count">
                {{ merchant.reviewCount }}条评价
              </div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 评分维度分析 -->
    <el-row :gutter="20" class="charts-section">
      <el-col :span="12">
        <el-card shadow="always">
          <template #header>
            <div class="card-header">
              <span>评分维度分析</span>
            </div>
          </template>
          <div ref="dimensionChart" class="chart-container"></div>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card shadow="always">
          <template #header>
            <div class="card-header">
              <span>评分统计</span>
            </div>
          </template>
          <el-descriptions :column="1" border>
            <el-descriptions-item label="平均分">
              <span class="highlight">{{ stats.averageScore.toFixed(2) }}</span>
            </el-descriptions-item>
            <el-descriptions-item label="最高分">
              <span class="highlight">{{ stats.highestScore }}</span>
            </el-descriptions-item>
            <el-descriptions-item label="最低分">
              <span class="highlight">{{ stats.lowestScore }}</span>
            </el-descriptions-item>
            <el-descriptions-item label="中位数">
              <span class="highlight">{{ stats.medianScore }}</span>
            </el-descriptions-item>
            <el-descriptions-item label="标准差">
              <span class="highlight">{{ stats.stdDeviation.toFixed(2) }}</span>
            </el-descriptions-item>
            <el-descriptions-item label="评价总数">
              <span class="highlight">{{ stats.totalReviews }}</span>
            </el-descriptions-item>
          </el-descriptions>
        </el-card>
      </el-col>
    </el-row>

    <!-- 筛选和时间范围 -->
    <el-card shadow="always" class="filter-section">
      <el-form :inline="true" :model="filterForm" class="filter-form">
        <el-form-item label="商家">
          <el-select
            v-model="filterForm.merchantId"
            placeholder="全部商家"
            clearable
            filterable
            style="width: 200px"
          >
            <el-option
              v-for="merchant in merchants"
              :key="merchant.id"
              :label="merchant.name"
              :value="merchant.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="时间范围">
          <el-select
            v-model="filterForm.timeRange"
            placeholder="选择时间范围"
            style="width: 150px"
            @change="handleTimeRangeChange"
          >
            <el-option label="近 7 天" value="week" />
            <el-option label="近 15 天" value="halfMonth" />
            <el-option label="近 30 天" value="month" />
            <el-option label="近 90 天" value="quarter" />
            <el-option label="自定义" value="custom" />
          </el-select>
        </el-form-item>
        <el-form-item v-if="filterForm.timeRange === 'custom'" label="">
          <el-date-picker
            v-model="filterForm.dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            style="width: 240px"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">
            <el-icon><Search /></el-icon>
            搜索
          </el-button>
          <el-button @click="handleReset">
            <el-icon><Refresh /></el-icon>
            重置
          </el-button>
          <el-button type="success" @click="handleExport">
            <el-icon><Download /></el-icon>
            导出
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 评分列表 -->
    <el-card shadow="always" class="table-section">
      <template #header>
        <div class="card-header">
          <span>商家评分列表</span>
        </div>
      </template>
      <el-table
        v-loading="loading"
        :data="scoreList"
        border
        stripe
        style="width: 100%"
        @sort-change="handleSortChange"
      >
        <el-table-column prop="rank" label="排名" width="80" sortable>
          <template #default="{ row }">
            <span :class="['rank-badge', `rank-${row.rank}`]">{{ row.rank }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="merchantName" label="商家" min-width="200" />
        <el-table-column label="评分" width="200">
          <template #default="{ row }">
            <div class="score-display">
              <el-rate v-model="row.score" disabled show-score text-color="#ff9900" />
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="reviewCount" label="评价数" width="100" sortable />
        <el-table-column label="维度评分" min-width="250">
          <template #default="{ row }">
            <div class="dimension-scores">
              <el-tag size="small" type="info" style="margin-right: 5px">
                服务：{{ row.serviceScore }}
              </el-tag>
              <el-tag size="small" type="success" style="margin-right: 5px">
                质量：{{ row.qualityScore }}
              </el-tag>
              <el-tag size="small" type="warning">
                环境：{{ row.environmentScore }}
              </el-tag>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="monthOverMonth" label="环比" width="100" sortable>
          <template #default="{ row }">
            <span :class="['trend', row.monthOverMonth >= 0 ? 'up' : 'down']">
              {{ row.monthOverMonth >= 0 ? '+' : '' }}{{ row.monthOverMonth }}%
            </span>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="handleViewDetail(row)">评分明细</el-button>
            <el-button link type="success" @click="handleViewTrend(row)">趋势</el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination-container">
        <el-pagination
          v-model:current-page="pagination.currentPage"
          v-model:page-size="pagination.pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="pagination.total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>

    <!-- 评分详情弹窗 -->
    <el-dialog
      v-model="detailDialogVisible"
      title="评分明细"
      width="800px"
      :close-on-click-modal="false"
    >
      <el-tabs v-if="currentMerchant">
        <el-tab-pane label="基本信息">
          <el-descriptions :column="2" border>
            <el-descriptions-item label="商家名称">
              {{ currentMerchant.merchantName }}
            </el-descriptions-item>
            <el-descriptions-item label="综合评分">
              <el-rate v-model="currentMerchant.score" disabled show-score text-color="#ff9900" />
            </el-descriptions-item>
            <el-descriptions-item label="评价总数">
              {{ currentMerchant.reviewCount }}
            </el-descriptions-item>
            <el-descriptions-item label="环比变化">
              <span :class="['trend', currentMerchant.monthOverMonth >= 0 ? 'up' : 'down']">
                {{ currentMerchant.monthOverMonth >= 0 ? '+' : '' }}{{ currentMerchant.monthOverMonth }}%
              </span>
            </el-descriptions-item>
            <el-descriptions-item label="服务态度">
              {{ currentMerchant.serviceScore }}
            </el-descriptions-item>
            <el-descriptions-item label="服务质量">
              {{ currentMerchant.qualityScore }}
            </el-descriptions-item>
            <el-descriptions-item label="服务环境">
              {{ currentMerchant.environmentScore }}
            </el-descriptions-item>
          </el-descriptions>
        </el-tab-pane>
        <el-tab-pane label="评价明细">
          <el-table :data="currentMerchant.reviews" border stripe>
            <el-table-column prop="username" label="用户" width="120" />
            <el-table-column label="评分" width="150">
              <template #default="{ row }">
                <el-rate v-model="row.rating" disabled />
              </template>
            </el-table-column>
            <el-table-column prop="content" label="评价内容" min-width="200" show-overflow-tooltip />
            <el-table-column prop="createdAt" label="时间" width="160">
              <template #default="{ row }">
                {{ formatDate(row.createdAt) }}
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>
      </el-tabs>
      <template #footer>
        <el-button @click="detailDialogVisible = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  TrendCharts,
  Document,
  ArrowUp,
  ArrowDown,
  Search,
  Refresh,
  Download
} from '@element-plus/icons-vue'
import * as echarts from 'echarts'
import type { ECharts } from 'echarts'
import {
  getScoreStats,
  getScoreList,
  getTrendData,
  getMerchants,
  exportScores
} from '@/api/pms/quality-control'

// 类型定义
interface ScoreStats {
  averageScore: number
  highestScore: number
  lowestScore: number
  medianScore: number
  stdDeviation: number
  totalReviews: number
}

interface Merchant {
  id: number
  name: string
}

interface ScoreItem {
  rank: number
  merchantName: string
  score: number
  reviewCount: number
  serviceScore: number
  qualityScore: number
  environmentScore: number
  monthOverMonth: number
  reviews: any[]
}

interface FilterForm {
  merchantId: number | null
  timeRange: string
  dateRange: [Date, Date] | null
}

interface Pagination {
  currentPage: number
  pageSize: number
  total: number
}

// 响应式数据
const loading = ref(false)
const stats = reactive<ScoreStats>({
  averageScore: 0,
  highestScore: 0,
  lowestScore: 0,
  medianScore: 0,
  stdDeviation: 0,
  totalReviews: 0
})
const topMerchants = ref<any[]>([])
const scoreList = ref<ScoreItem[]>([])
const merchants = ref<Merchant[]>([])
const detailDialogVisible = ref(false)
const currentMerchant = ref<ScoreItem | null>(null)
const trendPeriod = ref('week')

const filterForm = reactive<FilterForm>({
  merchantId: null,
  timeRange: 'month',
  dateRange: null
})

const pagination = reactive<Pagination>({
  currentPage: 1,
  pageSize: 10,
  total: 0
})

// 图表实例
let trendChartRef: ECharts | null = null
let dimensionChartRef: ECharts | null = null

// 图表 DOM 引用
const trendChart = ref<HTMLElement | null>(null)
const dimensionChart = ref<HTMLElement | null>(null)

// 格式化日期
const formatDate = (date: string) => {
  return new Date(date).toLocaleString('zh-CN')
}

// 加载统计数据
const loadStats = async () => {
  try {
    const data = await getScoreStats({
      merchantId: filterForm.merchantId || undefined,
      timeRange: filterForm.timeRange
    })
    stats.averageScore = data.averageScore
    stats.highestScore = data.highestScore
    stats.lowestScore = data.lowestScore
    stats.medianScore = data.medianScore
    stats.stdDeviation = data.stdDeviation
    stats.totalReviews = data.totalReviews
  } catch (error) {
    ElMessage.error('加载统计数据失败')
  }
}

// 加载评分列表
const loadScoreList = async () => {
  loading.value = true
  try {
    const params = {
      page: pagination.currentPage,
      size: pagination.pageSize,
      merchantId: filterForm.merchantId || undefined,
      timeRange: filterForm.timeRange
    }
    const data = await getScoreList(params)
    scoreList.value = data.list
    pagination.total = data.total
    topMerchants.value = data.topMerchants || []
  } catch (error) {
    ElMessage.error('加载评分列表失败')
  } finally {
    loading.value = false
  }
}

// 加载趋势数据
const loadTrendData = async () => {
  try {
    const data = await getTrendData({
      period: trendPeriod.value,
      merchantId: filterForm.merchantId || undefined
    })
    
    if (trendChartRef) {
      trendChartRef.setOption({
        xAxis: {
          data: data.dates
        },
        series: [{
          name: '平均评分',
          data: data.scores
        }]
      })
    }
  } catch (error) {
    ElMessage.error('加载趋势数据失败')
  }
}

// 加载商家列表
const loadMerchants = async () => {
  try {
    merchants.value = await getMerchants()
  } catch (error) {
    ElMessage.error('加载商家列表失败')
  }
}

// 初始化趋势图表
const initTrendChart = () => {
  if (!trendChart.value) return
  
  trendChartRef = echarts.init(trendChart.value)
  
  const option = {
    tooltip: {
      trigger: 'axis'
    },
    legend: {
      data: ['平均评分']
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
      data: []
    },
    yAxis: {
      type: 'value',
      min: 0,
      max: 5
    },
    series: [
      {
        name: '平均评分',
        type: 'line',
        smooth: true,
        data: [],
        itemStyle: {
          color: '#409eff'
        },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(64, 158, 255, 0.5)' },
            { offset: 1, color: 'rgba(64, 158, 255, 0.05)' }
          ])
        }
      }
    ]
  }
  
  trendChartRef.setOption(option)
}

// 初始化维度分析图表
const initDimensionChart = () => {
  if (!dimensionChart.value) return
  
  dimensionChartRef = echarts.init(dimensionChart.value)
  
  const option = {
    tooltip: {
      trigger: 'item'
    },
    radar: {
      indicator: [
        { name: '服务态度', max: 5 },
        { name: '服务质量', max: 5 },
        { name: '服务环境', max: 5 },
        { name: '性价比', max: 5 },
        { name: '响应速度', max: 5 }
      ],
      radius: '65%'
    },
    series: [
      {
        name: '评分维度分析',
        type: 'radar',
        data: [
          {
            value: [4.8, 4.7, 4.5, 4.6, 4.9],
            name: '平均分',
            itemStyle: { color: '#409eff' },
            areaStyle: {
              color: 'rgba(64, 158, 255, 0.3)'
            }
          }
        ]
      }
    ]
  }
  
  dimensionChartRef.setOption(option)
}

// 处理时间范围变化
const handleTimeRangeChange = (value: string) => {
  if (value !== 'custom') {
    filterForm.dateRange = null
  }
}

// 处理搜索
const handleSearch = () => {
  pagination.currentPage = 1
  loadScoreList()
  loadStats()
  loadTrendData()
}

// 处理重置
const handleReset = () => {
  filterForm.merchantId = null
  filterForm.timeRange = 'month'
  filterForm.dateRange = null
  pagination.currentPage = 1
  loadScoreList()
  loadStats()
  loadTrendData()
}

// 处理导出
const handleExport = async () => {
  try {
    await ElMessageBox.confirm('确定要导出评分数据吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    await exportScores({
      merchantId: filterForm.merchantId || undefined,
      timeRange: filterForm.timeRange
    })
    
    ElMessage.success('导出成功')
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error('导出失败')
    }
  }
}

// 处理查看详情
const handleViewDetail = (merchant: ScoreItem) => {
  currentMerchant.value = merchant
  detailDialogVisible.value = true
}

// 处理查看趋势
const handleViewTrend = (merchant: ScoreItem) => {
  filterForm.merchantId = merchants.value.find(m => m.name === merchant.merchantName)?.id || null
  trendPeriod.value = 'month'
  loadTrendData()
  ElMessage.success('已切换到该商家的评分趋势')
}

// 处理排序变化
const handleSortChange = (prop: any) => {
  console.log('排序变化:', prop)
}

// 处理每页条数变化
const handleSizeChange = (size: number) => {
  pagination.pageSize = size
  pagination.currentPage = 1
  loadScoreList()
}

// 处理页码变化
const handleCurrentChange = (page: number) => {
  pagination.currentPage = page
  loadScoreList()
}

// 窗口大小变化时重新渲染图表
const handleResize = () => {
  trendChartRef?.resize()
  dimensionChartRef?.resize()
}

// 生命周期钩子
onMounted(() => {
  loadStats()
  loadScoreList()
  loadMerchants()
  
  // 延迟初始化图表
  setTimeout(() => {
    initTrendChart()
    initDimensionChart()
    loadTrendData()
  }, 100)
  
  window.addEventListener('resize', handleResize)
})

// 监听筛选条件变化
watch(() => filterForm, () => {
  if (filterForm.timeRange !== 'custom') {
    handleSearch()
  }
}, { deep: true })
</script>

<style scoped>
.score-container {
  padding: 20px;
}

.stats-cards {
  margin-bottom: 20px;
}

.stat-card {
  border-radius: 8px;
}

.stat-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.stat-icon {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28px;
  color: white;
}

.stat-icon.average {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.stat-icon.highest {
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
}

.stat-icon.lowest {
  background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
}

.stat-icon.total {
  background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);
}

.stat-info {
  text-align: right;
}

.stat-value {
  font-size: 28px;
  font-weight: bold;
  color: #303133;
  line-height: 1;
}

.stat-label {
  font-size: 14px;
  color: #909399;
  margin-top: 8px;
}

.charts-section {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-weight: bold;
}

.chart-container {
  height: 300px;
  width: 100%;
}

.top-list {
  max-height: 400px;
  overflow-y: auto;
}

.top-item {
  display: flex;
  align-items: center;
  padding: 12px;
  border-bottom: 1px solid #f0f0f0;
  transition: all 0.3s;
}

.top-item:last-child {
  border-bottom: none;
}

.top-item:hover {
  background-color: #f5f7fa;
}

.top-3 {
  background: linear-gradient(90deg, rgba(255, 215, 0, 0.1) 0%, transparent 100%);
}

.rank {
  margin-right: 12px;
}

.rank-num {
  display: inline-block;
  width: 24px;
  height: 24px;
  line-height: 24px;
  text-align: center;
  border-radius: 50%;
  font-weight: bold;
  font-size: 14px;
  color: #909399;
}

.rank-1 {
  background: linear-gradient(135deg, #ffd700 0%, #ffed4e 100%);
  color: #fff;
}

.rank-2 {
  background: linear-gradient(135deg, #c0c0c0 0%, #e8e8e8 100%);
  color: #fff;
}

.rank-3 {
  background: linear-gradient(135deg, #cd7f32 0%, #e0a06a 100%);
  color: #fff;
}

.merchant-info {
  flex: 1;
}

.merchant-name {
  font-weight: bold;
  margin-bottom: 4px;
}

.merchant-score {
  display: flex;
  align-items: center;
  gap: 8px;
}

.score-text {
  font-size: 14px;
  color: #ff9900;
  font-weight: bold;
}

.review-count {
  font-size: 12px;
  color: #909399;
}

.filter-section {
  margin-bottom: 20px;
}

.filter-form {
  display: flex;
  flex-wrap: wrap;
}

.table-section {
  margin-bottom: 20px;
}

.score-display {
  display: flex;
  align-items: center;
}

.dimension-scores {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
}

.trend {
  font-weight: bold;
}

.trend.up {
  color: #67c23a;
}

.trend.down {
  color: #f56c6c;
}

.rank-badge {
  display: inline-block;
  width: 24px;
  height: 24px;
  line-height: 24px;
  text-align: center;
  border-radius: 50%;
  font-weight: bold;
  font-size: 12px;
  color: white;
}

.rank-badge.rank-1 {
  background: linear-gradient(135deg, #ffd700 0%, #ffed4e 100%);
}

.rank-badge.rank-2 {
  background: linear-gradient(135deg, #c0c0c0 0%, #e8e8e8 100%);
}

.rank-badge.rank-3 {
  background: linear-gradient(135deg, #cd7f32 0%, #e0a06a 100%);
}

.pagination-container {
  display: flex;
  justify-content: flex-end;
  margin-top: 20px;
}

.highlight {
  color: #409eff;
  font-weight: bold;
  font-size: 16px;
}
</style>

<template>
  <div class="review-summary-container">
    <!-- 统计概览卡片 -->
    <el-row :gutter="20" class="stats-cards">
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
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-content">
            <div class="stat-icon excellent">
              <el-icon><StarFilled /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ stats.excellentRate }}%</div>
              <div class="stat-label">好评率</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-content">
            <div class="stat-icon average">
              <el-icon><TrendCharts /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ stats.averageScore }}</div>
              <div class="stat-label">平均评分</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-content">
            <div class="stat-icon today">
              <el-icon><Calendar /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ stats.todayReviews }}</div>
              <div class="stat-label">今日评价</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 图表分析区域 -->
    <el-row :gutter="20" class="charts-section">
      <el-col :span="12">
        <el-card shadow="always">
          <template #header>
            <div class="card-header">
              <span>评分分布</span>
            </div>
          </template>
          <div ref="scoreDistributionChart" class="chart-container"></div>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card shadow="always">
          <template #header>
            <div class="card-header">
              <span>评价趋势</span>
            </div>
          </template>
          <div ref="reviewTrendChart" class="chart-container"></div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 商家评价对比 -->
    <el-row :gutter="20" class="charts-section">
      <el-col :span="24">
        <el-card shadow="always">
          <template #header>
            <div class="card-header">
              <span>商家评价对比</span>
            </div>
          </template>
          <div ref="merchantComparisonChart" class="chart-container"></div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 搜索和筛选 -->
    <el-card shadow="always" class="filter-section">
      <el-form :inline="true" :model="filterForm" class="filter-form">
        <el-form-item label="评分">
          <el-select v-model="filterForm.rating" placeholder="全部评分" clearable style="width: 150px">
            <el-option label="5 星" :value="5" />
            <el-option label="4 星" :value="4" />
            <el-option label="3 星" :value="3" />
            <el-option label="2 星" :value="2" />
            <el-option label="1 星" :value="1" />
          </el-select>
        </el-form-item>
        <el-form-item label="商家">
          <el-select v-model="filterForm.merchantId" placeholder="选择商家" clearable filterable style="width: 200px">
            <el-option
              v-for="merchant in merchants"
              :key="merchant.id"
              :label="merchant.name"
              :value="merchant.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="服务类型">
          <el-select v-model="filterForm.serviceType" placeholder="全部类型" clearable style="width: 150px">
            <el-option label="洗澡美容" value="grooming" />
            <el-option label="医疗服务" value="medical" />
            <el-option label="寄养服务" value="boarding" />
            <el-option label="训练服务" value="training" />
          </el-select>
        </el-form-item>
        <el-form-item label="时间范围">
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

    <!-- 评价列表 -->
    <el-card shadow="always" class="table-section">
      <template #header>
        <div class="card-header">
          <span>评价列表</span>
        </div>
      </template>
      <el-table
        v-loading="loading"
        :data="reviewList"
        border
        stripe
        style="width: 100%"
        @sort-change="handleSortChange"
      >
        <el-table-column prop="id" label="评价 ID" width="80" sortable />
        <el-table-column label="用户" width="150">
          <template #default="{ row }">
            <div class="user-info">
              <el-avatar :size="32" :src="row.userAvatar" />
              <span>{{ row.username }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="merchantName" label="商家" width="150" />
        <el-table-column prop="serviceName" label="服务" width="150" />
        <el-table-column label="评分" width="100">
          <template #default="{ row }">
            <el-rate v-model="row.rating" disabled show-score text-color="#ff9900" />
          </template>
        </el-table-column>
        <el-table-column prop="sentiment" label="情感分析" width="100">
          <template #default="{ row }">
            <el-tag :type="getSentimentType(row.sentiment)">
              {{ getSentimentLabel(row.sentiment) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="content" label="评价内容" min-width="200" show-overflow-tooltip />
        <el-table-column prop="createdAt" label="评价时间" width="160" sortable>
          <template #default="{ row }">
            {{ formatDate(row.createdAt) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="120" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="handleViewDetail(row)">详情</el-button>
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

    <!-- 评价详情弹窗 -->
    <el-dialog
      v-model="detailDialogVisible"
      title="评价详情"
      width="600px"
      :close-on-click-modal="false"
    >
      <el-descriptions :column="1" border v-if="currentReview">
        <el-descriptions-item label="用户">{{ currentReview.username }}</el-descriptions-item>
        <el-descriptions-item label="商家">{{ currentReview.merchantName }}</el-descriptions-item>
        <el-descriptions-item label="服务">{{ currentReview.serviceName }}</el-descriptions-item>
        <el-descriptions-item label="评分">
          <el-rate v-model="currentReview.rating" disabled show-score text-color="#ff9900" />
        </el-descriptions-item>
        <el-descriptions-item label="情感分析">
          <el-tag :type="getSentimentType(currentReview.sentiment)">
            {{ getSentimentLabel(currentReview.sentiment) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="评价内容" :span="2">
          {{ currentReview.content }}
        </el-descriptions-item>
        <el-descriptions-item label="评价时间">
          {{ formatDate(currentReview.createdAt) }}
        </el-descriptions-item>
        <el-descriptions-item label="图片" :span="2" v-if="currentReview.images && currentReview.images.length > 0">
          <el-image
            v-for="(image, index) in currentReview.images"
            :key="index"
            :src="image"
            :preview-src-list="currentReview.images"
            :initial-index="index"
            fit="cover"
            style="width: 100px; height: 100px; margin-right: 10px"
          />
        </el-descriptions-item>
        <el-descriptions-item label="商家回复" :span="2" v-if="currentReview.merchantReply">
          {{ currentReview.merchantReply }}
        </el-descriptions-item>
      </el-descriptions>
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
  Document,
  StarFilled,
  TrendCharts,
  Calendar,
  Search,
  Refresh,
  Download
} from '@element-plus/icons-vue'
import * as echarts from 'echarts'
import type { ECharts } from 'echarts'
import {
  getReviewStats,
  getReviewList,
  getMerchants,
  exportReviews
} from '@/api/pms/quality-control'

// 类型定义
interface Review {
  id: number
  username: string
  userAvatar: string
  merchantName: string
  serviceName: string
  rating: number
  sentiment: 'positive' | 'neutral' | 'negative'
  content: string
  createdAt: string
  images?: string[]
  merchantReply?: string
}

interface ReviewStats {
  totalReviews: number
  excellentRate: number
  averageScore: number
  todayReviews: number
}

interface Merchant {
  id: number
  name: string
}

interface FilterForm {
  rating: number | null
  merchantId: number | null
  serviceType: string | null
  dateRange: [Date, Date] | null
}

interface Pagination {
  currentPage: number
  pageSize: number
  total: number
}

// 响应式数据
const loading = ref(false)
const stats = reactive<ReviewStats>({
  totalReviews: 0,
  excellentRate: 0,
  averageScore: 0,
  todayReviews: 0
})
const reviewList = ref<Review[]>([])
const merchants = ref<Merchant[]>([])
const detailDialogVisible = ref(false)
const currentReview = ref<Review | null>(null)

const filterForm = reactive<FilterForm>({
  rating: null,
  merchantId: null,
  serviceType: null,
  dateRange: null
})

const pagination = reactive<Pagination>({
  currentPage: 1,
  pageSize: 10,
  total: 0
})

// 图表实例
let scoreDistributionChartRef: ECharts | null = null
let reviewTrendChartRef: ECharts | null = null
let merchantComparisonChartRef: ECharts | null = null

// 图表 DOM 引用
const scoreDistributionChart = ref<HTMLElement | null>(null)
const reviewTrendChart = ref<HTMLElement | null>(null)
const merchantComparisonChart = ref<HTMLElement | null>(null)

// 格式化日期
const formatDate = (date: string) => {
  return new Date(date).toLocaleString('zh-CN')
}

// 获取情感类型
const getSentimentType = (sentiment: string) => {
  const typeMap = {
    positive: 'success',
    neutral: 'warning',
    negative: 'danger'
  }
  return typeMap[sentiment as keyof typeof typeMap] || 'info'
}

// 获取情感标签
const getSentimentLabel = (sentiment: string) => {
  const labelMap = {
    positive: '正面',
    neutral: '中性',
    negative: '负面'
  }
  return labelMap[sentiment as keyof typeof labelMap] || sentiment
}

// 加载统计数据
const loadStats = async () => {
  try {
    const data = await getReviewStats()
    stats.totalReviews = data.totalReviews
    stats.excellentRate = data.excellentRate
    stats.averageScore = data.averageScore
    stats.todayReviews = data.todayReviews
  } catch (error) {
    ElMessage.error('加载统计数据失败')
  }
}

// 加载评价列表
const loadReviewList = async () => {
  loading.value = true
  try {
    const params = {
      page: pagination.currentPage,
      size: pagination.pageSize,
      rating: filterForm.rating || undefined,
      merchantId: filterForm.merchantId || undefined,
      serviceType: filterForm.serviceType || undefined,
      startDate: filterForm.dateRange?.[0].toISOString().split('T')[0],
      endDate: filterForm.dateRange?.[1].toISOString().split('T')[0]
    }
    const data = await getReviewList(params)
    reviewList.value = data.list
    pagination.total = data.total
  } catch (error) {
    ElMessage.error('加载评价列表失败')
  } finally {
    loading.value = false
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

// 初始化评分分布图表
const initScoreDistributionChart = () => {
  if (!scoreDistributionChart.value) return
  
  scoreDistributionChartRef = echarts.init(scoreDistributionChart.value)
  
  const option = {
    tooltip: {
      trigger: 'item',
      formatter: '{a} <br/>{b}: {c} ({d}%)'
    },
    legend: {
      orient: 'vertical',
      left: 'left'
    },
    series: [
      {
        name: '评分分布',
        type: 'pie',
        radius: '60%',
        data: [
          { value: 300, name: '5 星', itemStyle: { color: '#67c23a' } },
          { value: 200, name: '4 星', itemStyle: { color: '#409eff' } },
          { value: 100, name: '3 星', itemStyle: { color: '#e6a23c' } },
          { value: 50, name: '2 星', itemStyle: { color: '#f56c6c' } },
          { value: 30, name: '1 星', itemStyle: { color: '#909399' } }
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
  
  scoreDistributionChartRef.setOption(option)
}

// 初始化评价趋势图表
const initReviewTrendChart = () => {
  if (!reviewTrendChart.value) return
  
  reviewTrendChartRef = echarts.init(reviewTrendChart.value)
  
  const option = {
    tooltip: {
      trigger: 'axis'
    },
    legend: {
      data: ['好评', '中评', '差评']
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
      data: ['周一', '周二', '周三', '周四', '周五', '周六', '周日']
    },
    yAxis: {
      type: 'value'
    },
    series: [
      {
        name: '好评',
        type: 'line',
        stack: 'Total',
        data: [120, 132, 101, 134, 90, 230, 210],
        itemStyle: { color: '#67c23a' }
      },
      {
        name: '中评',
        type: 'line',
        stack: 'Total',
        data: [20, 32, 21, 34, 19, 43, 30],
        itemStyle: { color: '#e6a23c' }
      },
      {
        name: '差评',
        type: 'line',
        stack: 'Total',
        data: [5, 12, 8, 14, 9, 23, 20],
        itemStyle: { color: '#f56c6c' }
      }
    ]
  }
  
  reviewTrendChartRef.setOption(option)
}

// 初始化商家对比图表
const initMerchantComparisonChart = () => {
  if (!merchantComparisonChart.value) return
  
  merchantComparisonChartRef = echarts.init(merchantComparisonChart.value)
  
  const option = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      }
    },
    legend: {
      data: ['平均评分', '评价数量']
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: ['商家 A', '商家 B', '商家 C', '商家 D', '商家 E']
    },
    yAxis: [
      {
        type: 'value',
        name: '平均评分',
        min: 0,
        max: 5
      },
      {
        type: 'value',
        name: '评价数量'
      }
    ],
    series: [
      {
        name: '平均评分',
        type: 'bar',
        data: [4.8, 4.5, 4.2, 3.9, 4.6],
        itemStyle: { color: '#409eff' }
      },
      {
        name: '评价数量',
        type: 'line',
        yAxisIndex: 1,
        data: [500, 450, 380, 320, 480],
        itemStyle: { color: '#67c23a' }
      }
    ]
  }
  
  merchantComparisonChartRef.setOption(option)
}

// 处理搜索
const handleSearch = () => {
  pagination.currentPage = 1
  loadReviewList()
}

// 处理重置
const handleReset = () => {
  filterForm.rating = null
  filterForm.merchantId = null
  filterForm.serviceType = null
  filterForm.dateRange = null
  pagination.currentPage = 1
  loadReviewList()
}

// 处理导出
const handleExport = async () => {
  try {
    await ElMessageBox.confirm('确定要导出评价数据吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    await exportReviews({
      rating: filterForm.rating || undefined,
      merchantId: filterForm.merchantId || undefined,
      serviceType: filterForm.serviceType || undefined,
      startDate: filterForm.dateRange?.[0].toISOString().split('T')[0],
      endDate: filterForm.dateRange?.[1].toISOString().split('T')[0]
    })
    
    ElMessage.success('导出成功')
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error('导出失败')
    }
  }
}

// 处理查看详情
const handleViewDetail = (review: Review) => {
  currentReview.value = review
  detailDialogVisible.value = true
}

// 处理排序变化
const handleSortChange = (prop: any) => {
  // 实现排序逻辑
  console.log('排序变化:', prop)
}

// 处理每页条数变化
const handleSizeChange = (size: number) => {
  pagination.pageSize = size
  pagination.currentPage = 1
  loadReviewList()
}

// 处理页码变化
const handleCurrentChange = (page: number) => {
  pagination.currentPage = page
  loadReviewList()
}

// 窗口大小变化时重新渲染图表
const handleResize = () => {
  scoreDistributionChartRef?.resize()
  reviewTrendChartRef?.resize()
  merchantComparisonChartRef?.resize()
}

// 生命周期钩子
onMounted(() => {
  loadStats()
  loadReviewList()
  loadMerchants()
  
  // 延迟初始化图表，确保 DOM 已渲染
  setTimeout(() => {
    initScoreDistributionChart()
    initReviewTrendChart()
    initMerchantComparisonChart()
  }, 100)
  
  window.addEventListener('resize', handleResize)
})

// 监听筛选条件变化
watch(() => filterForm, () => {
  handleSearch()
}, { deep: true })
</script>

<style scoped>
.review-summary-container {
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

.stat-icon.total {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.stat-icon.excellent {
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
}

.stat-icon.average {
  background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
}

.stat-icon.today {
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

.user-info {
  display: flex;
  align-items: center;
  gap: 8px;
}

.pagination-container {
  display: flex;
  justify-content: flex-end;
  margin-top: 20px;
}
</style>

<template>
  <div class="standard-optimize-container">
    <!-- 统计概览 -->
    <el-row :gutter="20" class="stats-cards">
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-content">
            <div class="stat-icon total">
              <el-icon><Document /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ stats.totalSuggestions }}</div>
              <div class="stat-label">建议总数</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-content">
            <div class="stat-icon pending">
              <el-icon><Clock /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ stats.pendingSuggestions }}</div>
              <div class="stat-label">待审核</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-content">
            <div class="stat-icon adopted">
              <el-icon><CircleCheck /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ stats.adoptedSuggestions }}</div>
              <div class="stat-label">已采纳</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-content">
            <div class="stat-icon implemented">
              <el-icon><TrendCharts /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ stats.implementedSuggestions }}</div>
              <div class="stat-label">已实施</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 数据分析 -->
    <el-row :gutter="20" class="charts-section">
      <el-col :span="12">
        <el-card shadow="always">
          <template #header>
            <div class="card-header">
              <span>质量问题统计</span>
            </div>
          </template>
          <div ref="qualityIssueChart" class="chart-container"></div>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card shadow="always">
          <template #header>
            <div class="card-header">
              <span>用户反馈汇总</span>
            </div>
          </template>
          <div ref="feedbackChart" class="chart-container"></div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 筛选区域 -->
    <el-card shadow="always" class="filter-section">
      <el-form :inline="true" :model="filterForm" class="filter-form">
        <el-form-item label="建议类型">
          <el-select
            v-model="filterForm.type"
            placeholder="全部类型"
            clearable
            style="width: 150px"
          >
            <el-option label="服务流程" value="process" />
            <el-option label="服务质量" value="quality" />
            <el-option label="服务标准" value="standard" />
            <el-option label="培训建议" value="training" />
            <el-option label="其他" value="other" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select
            v-model="filterForm.status"
            placeholder="全部状态"
            clearable
            style="width: 120px"
          >
            <el-option label="待审核" value="pending" />
            <el-option label="审核中" value="reviewing" />
            <el-option label="已采纳" value="adopted" />
            <el-option label="已拒绝" value="rejected" />
            <el-option label="已实施" value="implemented" />
          </el-select>
        </el-form-item>
        <el-form-item label="优先级">
          <el-select
            v-model="filterForm.priority"
            placeholder="全部优先级"
            clearable
            style="width: 120px"
          >
            <el-option label="紧急" value="urgent" />
            <el-option label="高" value="high" />
            <el-option label="中" value="medium" />
            <el-option label="低" value="low" />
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
          <el-button type="success" @click="handleCreateSuggestion">
            <el-icon><Plus /></el-icon>
            新建建议
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 优化建议列表 -->
    <el-card shadow="always" class="table-section">
      <template #header>
        <div class="card-header">
          <span>优化建议列表</span>
        </div>
      </template>
      <el-table
        v-loading="loading"
        :data="suggestionList"
        border
        stripe
        style="width: 100%"
      >
        <el-table-column prop="id" label="建议 ID" width="90" sortable />
        <el-table-column prop="title" label="建议标题" min-width="200" show-overflow-tooltip />
        <el-table-column prop="type" label="类型" width="120">
          <template #default="{ row }">
            <el-tag :type="getTypeTag(row.type)">
              {{ getTypeLabel(row.type) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="priority" label="优先级" width="100">
          <template #default="{ row }">
            <el-tag :type="getPriorityTag(row.priority)" size="small">
              {{ getPriorityLabel(row.priority) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusTag(row.status)">
              {{ getStatusLabel(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="submitter" label="提交人" width="120" />
        <el-table-column prop="createdAt" label="提交时间" width="160" sortable>
          <template #default="{ row }">
            {{ formatDate(row.createdAt) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="250" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="handleViewDetail(row)">详情</el-button>
            <el-button
              link
              type="success"
              @click="handleReview(row)"
              v-if="row.status === 'pending' || row.status === 'reviewing'"
            >
              审核
            </el-button>
            <el-button
              link
              type="warning"
              @click="handleImplement(row)"
              v-if="row.status === 'adopted'"
            >
              实施
            </el-button>
            <el-button
              link
              type="info"
              @click="handleCompareVersion(row)"
              v-if="row.relatedStandardId"
            >
              版本对比
            </el-button>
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

    <!-- 建议详情弹窗 -->
    <el-dialog
      v-model="detailDialogVisible"
      title="建议详情"
      width="800px"
      :close-on-click-modal="false"
    >
      <el-tabs v-if="currentSuggestion">
        <el-tab-pane label="基本信息">
          <el-descriptions :column="2" border>
            <el-descriptions-item label="建议 ID">
              {{ currentSuggestion.id }}
            </el-descriptions-item>
            <el-descriptions-item label="建议标题">
              {{ currentSuggestion.title }}
            </el-descriptions-item>
            <el-descriptions-item label="建议类型">
              <el-tag :type="getTypeTag(currentSuggestion.type)">
                {{ getTypeLabel(currentSuggestion.type) }}
              </el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="优先级">
              <el-tag :type="getPriorityTag(currentSuggestion.priority)">
                {{ getPriorityLabel(currentSuggestion.priority) }}
              </el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="状态">
              <el-tag :type="getStatusTag(currentSuggestion.status)">
                {{ getStatusLabel(currentSuggestion.status) }}
              </el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="提交人">
              {{ currentSuggestion.submitter }}
            </el-descriptions-item>
            <el-descriptions-item label="提交时间">
              {{ formatDate(currentSuggestion.createdAt) }}
            </el-descriptions-item>
            <el-descriptions-item label="期望完成时间">
              {{ formatDate(currentSuggestion.expectedCompletionDate) }}
            </el-descriptions-item>
            <el-descriptions-item label="建议描述" :span="2">
              {{ currentSuggestion.description }}
            </el-descriptions-item>
            <el-descriptions-item label="预期效果" :span="2">
              {{ currentSuggestion.expectedEffect }}
            </el-descriptions-item>
            <el-descriptions-item label="附件" :span="2" v-if="currentSuggestion.attachments && currentSuggestion.attachments.length > 0">
              <el-link
                v-for="(file, index) in currentSuggestion.attachments"
                :key="index"
                :href="file.url"
                :underline="false"
                style="display: block; margin-bottom: 5px"
              >
                <el-icon><Document /></el-icon>
                {{ file.name }}
              </el-link>
            </el-descriptions-item>
          </el-descriptions>
        </el-tab-pane>
        <el-tab-pane label="审核记录">
          <el-timeline>
            <el-timeline-item
              v-for="(record, index) in currentSuggestion.reviewRecords"
              :key="index"
              :timestamp="formatDate(record.createdAt)"
              placement="top"
            >
              <el-card>
                <h4>{{ record.action }}</h4>
                <p>审核人：{{ record.reviewer }}</p>
                <p>审核意见：{{ record.comment }}</p>
              </el-card>
            </el-timeline-item>
          </el-timeline>
        </el-tab-pane>
        <el-tab-pane label="实施跟踪">
          <el-timeline>
            <el-timeline-item
              v-for="(record, index) in currentSuggestion.implementationRecords"
              :key="index"
              :timestamp="formatDate(record.createdAt)"
              placement="top"
            >
              <el-card>
                <h4>{{ record.stage }}</h4>
                <p>负责人：{{ record.responsiblePerson }}</p>
                <p>进度：{{ record.progress }}%</p>
                <p>说明：{{ record.description }}</p>
              </el-card>
            </el-timeline-item>
          </el-timeline>
        </el-tab-pane>
      </el-tabs>
      <template #footer>
        <el-button @click="detailDialogVisible = false">关闭</el-button>
      </template>
    </el-dialog>

    <!-- 审核弹窗 -->
    <el-dialog
      v-model="reviewDialogVisible"
      title="审核建议"
      width="600px"
      :close-on-click-modal="false"
    >
      <el-form :model="reviewForm" label-width="100px">
        <el-form-item label="审核结果">
          <el-radio-group v-model="reviewForm.result">
            <el-radio label="adopted">采纳</el-radio>
            <el-radio label="rejected">拒绝</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="优先级">
          <el-select v-model="reviewForm.priority" style="width: 100%">
            <el-option label="紧急" value="urgent" />
            <el-option label="高" value="high" />
            <el-option label="中" value="medium" />
            <el-option label="低" value="low" />
          </el-select>
        </el-form-item>
        <el-form-item label="审核意见">
          <el-input
            v-model="reviewForm.comment"
            type="textarea"
            :rows="4"
            placeholder="请输入审核意见"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="reviewDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmitReview" :loading="submitting">
          提交
        </el-button>
      </template>
    </el-dialog>

    <!-- 新建建议弹窗 -->
    <el-dialog
      v-model="createDialogVisible"
      title="新建优化建议"
      width="700px"
      :close-on-click-modal="false"
    >
      <el-form :model="createForm" label-width="120px">
        <el-form-item label="建议标题" required>
          <el-input v-model="createForm.title" placeholder="请输入建议标题" />
        </el-form-item>
        <el-form-item label="建议类型" required>
          <el-select v-model="createForm.type" style="width: 100%">
            <el-option label="服务流程" value="process" />
            <el-option label="服务质量" value="quality" />
            <el-option label="服务标准" value="standard" />
            <el-option label="培训建议" value="training" />
            <el-option label="其他" value="other" />
          </el-select>
        </el-form-item>
        <el-form-item label="优先级" required>
          <el-select v-model="createForm.priority" style="width: 100%">
            <el-option label="紧急" value="urgent" />
            <el-option label="高" value="high" />
            <el-option label="中" value="medium" />
            <el-option label="低" value="low" />
          </el-select>
        </el-form-item>
        <el-form-item label="建议描述" required>
          <el-input
            v-model="createForm.description"
            type="textarea"
            :rows="4"
            placeholder="请详细描述建议内容"
          />
        </el-form-item>
        <el-form-item label="预期效果" required>
          <el-input
            v-model="createForm.expectedEffect"
            type="textarea"
            :rows="3"
            placeholder="请描述预期达到的效果"
          />
        </el-form-item>
        <el-form-item label="期望完成时间">
          <el-date-picker
            v-model="createForm.expectedCompletionDate"
            type="date"
            placeholder="选择日期"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="附件">
          <el-upload
            action="/api/upload"
            :on-change="handleFileChange"
            :file-list="createForm.attachments"
            multiple
          >
            <el-button type="primary">
              <el-icon><Upload /></el-icon>
              上传附件
            </el-button>
          </el-upload>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="createDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmitSuggestion" :loading="submitting">
          提交
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import {
  Document,
  Clock,
  CircleCheck,
  TrendCharts,
  Search,
  Refresh,
  Plus,
  Upload
} from '@element-plus/icons-vue'
import * as echarts from 'echarts'
import type { ECharts } from 'echarts'
import {
  getSuggestionStats,
  getSuggestionList,
  createSuggestion,
  reviewSuggestion,
  implementSuggestion
} from '@/api/pms/quality-control'

// 类型定义
interface SuggestionStats {
  totalSuggestions: number
  pendingSuggestions: number
  adoptedSuggestions: number
  implementedSuggestions: number
}

interface SuggestionItem {
  id: number
  title: string
  type: string
  priority: string
  status: string
  submitter: string
  createdAt: string
  expectedCompletionDate: string
  description: string
  expectedEffect: string
  attachments?: any[]
  relatedStandardId?: number
  reviewRecords: any[]
  implementationRecords: any[]
}

interface FilterForm {
  type: string | null
  status: string | null
  priority: string | null
  dateRange: [Date, Date] | null
}

interface Pagination {
  currentPage: number
  pageSize: number
  total: number
}

interface ReviewForm {
  result: string
  priority: string
  comment: string
}

interface CreateForm {
  title: string
  type: string
  priority: string
  description: string
  expectedEffect: string
  expectedCompletionDate: Date | null
  attachments: any[]
}

// 响应式数据
const loading = ref(false)
const submitting = ref(false)
const stats = reactive<SuggestionStats>({
  totalSuggestions: 0,
  pendingSuggestions: 0,
  adoptedSuggestions: 0,
  implementedSuggestions: 0
})
const suggestionList = ref<SuggestionItem[]>([])
const detailDialogVisible = ref(false)
const reviewDialogVisible = ref(false)
const createDialogVisible = ref(false)
const currentSuggestion = ref<SuggestionItem | null>(null)

const filterForm = reactive<FilterForm>({
  type: null,
  status: null,
  priority: null,
  dateRange: null
})

const reviewForm = reactive<ReviewForm>({
  result: 'adopted',
  priority: 'medium',
  comment: ''
})

const createForm = reactive<CreateForm>({
  title: '',
  type: 'quality',
  priority: 'medium',
  description: '',
  expectedEffect: '',
  expectedCompletionDate: null,
  attachments: []
})

const pagination = reactive<Pagination>({
  currentPage: 1,
  pageSize: 10,
  total: 0
})

// 图表实例
let qualityIssueChartRef: ECharts | null = null
let feedbackChartRef: ECharts | null = null

// 图表 DOM 引用
const qualityIssueChart = ref<HTMLElement | null>(null)
const feedbackChart = ref<HTMLElement | null>(null)

// 格式化日期
const formatDate = (date: string | Date | null) => {
  if (!date) return '-'
  return new Date(date).toLocaleString('zh-CN')
}

// 获取类型标签
const getTypeLabel = (type: string) => {
  const labelMap: Record<string, string> = {
    process: '服务流程',
    quality: '服务质量',
    standard: '服务标准',
    training: '培训建议',
    other: '其他'
  }
  return labelMap[type] || type
}

// 获取类型标签颜色
const getTypeTag = (type: string) => {
  const typeMap: Record<string, any> = {
    process: 'primary',
    quality: 'success',
    standard: 'warning',
    training: 'info',
    other: 'info'
  }
  return typeMap[type] || 'info'
}

// 获取优先级标签
const getPriorityLabel = (priority: string) => {
  const labelMap: Record<string, string> = {
    urgent: '紧急',
    high: '高',
    medium: '中',
    low: '低'
  }
  return labelMap[priority] || priority
}

// 获取优先级标签颜色
const getPriorityTag = (priority: string) => {
  const typeMap: Record<string, any> = {
    urgent: 'danger',
    high: 'warning',
    medium: 'primary',
    low: 'info'
  }
  return typeMap[priority] || 'info'
}

// 获取状态标签
const getStatusLabel = (status: string) => {
  const labelMap: Record<string, string> = {
    pending: '待审核',
    reviewing: '审核中',
    adopted: '已采纳',
    rejected: '已拒绝',
    implemented: '已实施'
  }
  return labelMap[status] || status
}

// 获取状态标签颜色
const getStatusTag = (status: string) => {
  const typeMap: Record<string, any> = {
    pending: 'info',
    reviewing: 'primary',
    adopted: 'success',
    rejected: 'danger',
    implemented: 'success'
  }
  return typeMap[status] || 'info'
}

// 加载统计数据
const loadStats = async () => {
  try {
    const data = await getSuggestionStats({
      type: filterForm.type || undefined,
      status: filterForm.status || undefined,
      startDate: filterForm.dateRange?.[0].toISOString().split('T')[0],
      endDate: filterForm.dateRange?.[1].toISOString().split('T')[0]
    })
    stats.totalSuggestions = data.totalSuggestions
    stats.pendingSuggestions = data.pendingSuggestions
    stats.adoptedSuggestions = data.adoptedSuggestions
    stats.implementedSuggestions = data.implementedSuggestions
  } catch (error) {
    ElMessage.error('加载统计数据失败')
  }
}

// 加载建议列表
const loadSuggestionList = async () => {
  loading.value = true
  try {
    const params = {
      page: pagination.currentPage,
      size: pagination.pageSize,
      type: filterForm.type || undefined,
      status: filterForm.status || undefined,
      priority: filterForm.priority || undefined,
      startDate: filterForm.dateRange?.[0].toISOString().split('T')[0],
      endDate: filterForm.dateRange?.[1].toISOString().split('T')[0]
    }
    const data = await getSuggestionList(params)
    suggestionList.value = data.list
    pagination.total = data.total
  } catch (error) {
    ElMessage.error('加载建议列表失败')
  } finally {
    loading.value = false
  }
}

// 初始化质量问题统计图表
const initQualityIssueChart = () => {
  if (!qualityIssueChart.value) return
  
  qualityIssueChartRef = echarts.init(qualityIssueChart.value)
  
  const option = {
    tooltip: {
      trigger: 'item'
    },
    legend: {
      orient: 'vertical',
      left: 'left'
    },
    series: [
      {
        name: '质量问题类型',
        type: 'pie',
        radius: '60%',
        data: [
          { value: 40, name: '服务流程', itemStyle: { color: '#409eff' } },
          { value: 30, name: '服务质量', itemStyle: { color: '#67c23a' } },
          { value: 20, name: '服务标准', itemStyle: { color: '#e6a23c' } },
          { value: 10, name: '其他', itemStyle: { color: '#909399' } }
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
  
  qualityIssueChartRef.setOption(option)
}

// 初始化用户反馈汇总图表
const initFeedbackChart = () => {
  if (!feedbackChart.value) return
  
  feedbackChartRef = echarts.init(feedbackChart.value)
  
  const option = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      }
    },
    legend: {
      data: ['好评', '中评', '差评', '建议']
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: ['周一', '周二', '周三', '周四', '周五', '周六', '周日']
    },
    yAxis: {
      type: 'value'
    },
    series: [
      {
        name: '好评',
        type: 'bar',
        stack: 'total',
        data: [120, 132, 101, 134, 90, 230, 210],
        itemStyle: { color: '#67c23a' }
      },
      {
        name: '中评',
        type: 'bar',
        stack: 'total',
        data: [20, 32, 21, 34, 19, 43, 30],
        itemStyle: { color: '#e6a23c' }
      },
      {
        name: '差评',
        type: 'bar',
        stack: 'total',
        data: [5, 12, 8, 14, 9, 23, 20],
        itemStyle: { color: '#f56c6c' }
      },
      {
        name: '建议',
        type: 'bar',
        stack: 'total',
        data: [15, 22, 18, 24, 19, 33, 30],
        itemStyle: { color: '#409eff' }
      }
    ]
  }
  
  feedbackChartRef.setOption(option)
}

// 处理搜索
const handleSearch = () => {
  pagination.currentPage = 1
  loadSuggestionList()
  loadStats()
}

// 处理重置
const handleReset = () => {
  filterForm.type = null
  filterForm.status = null
  filterForm.priority = null
  filterForm.dateRange = null
  pagination.currentPage = 1
  loadSuggestionList()
  loadStats()
}

// 处理查看详情
const handleViewDetail = (suggestion: SuggestionItem) => {
  currentSuggestion.value = suggestion
  detailDialogVisible.value = true
}

// 处理审核
const handleReview = (suggestion: SuggestionItem) => {
  currentSuggestion.value = suggestion
  reviewForm.result = 'adopted'
  reviewForm.priority = suggestion.priority
  reviewForm.comment = ''
  reviewDialogVisible.value = true
}

// 提交审核
const handleSubmitReview = async () => {
  if (!reviewForm.comment) {
    ElMessage.warning('请输入审核意见')
    return
  }
  
  submitting.value = true
  try {
    await reviewSuggestion({
      suggestionId: currentSuggestion.value?.id,
      result: reviewForm.result,
      priority: reviewForm.priority,
      comment: reviewForm.comment
    })
    
    ElMessage.success('审核成功')
    reviewDialogVisible.value = false
    loadSuggestionList()
    loadStats()
  } catch (error) {
    ElMessage.error('审核失败')
  } finally {
    submitting.value = false
  }
}

// 处理实施
const handleImplement = async (suggestion: SuggestionItem) => {
  try {
    await ElMessageBox.confirm(`确定要实施该建议吗？`, '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    await implementSuggestion({
      suggestionId: suggestion.id
    })
    
    ElMessage.success('实施成功')
    loadSuggestionList()
    loadStats()
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error('实施失败')
    }
  }
}

// 处理版本对比
const handleCompareVersion = (suggestion: SuggestionItem) => {
  ElMessage.info('版本对比功能开发中')
}

// 处理新建建议
const handleCreateSuggestion = () => {
  createForm.title = ''
  createForm.type = 'quality'
  createForm.priority = 'medium'
  createForm.description = ''
  createForm.expectedEffect = ''
  createForm.expectedCompletionDate = null
  createForm.attachments = []
  createDialogVisible.value = true
}

// 处理文件变化
const handleFileChange = (file: any, fileList: any[]) => {
  createForm.attachments = fileList
}

// 提交建议
const handleSubmitSuggestion = async () => {
  if (!createForm.title) {
    ElMessage.warning('请输入建议标题')
    return
  }
  if (!createForm.description) {
    ElMessage.warning('请输入建议描述')
    return
  }
  
  submitting.value = true
  try {
    await createSuggestion({
      title: createForm.title,
      type: createForm.type,
      priority: createForm.priority,
      description: createForm.description,
      expectedEffect: createForm.expectedEffect,
      expectedCompletionDate: createForm.expectedCompletionDate?.toISOString().split('T')[0],
      attachments: createForm.attachments
    })
    
    ElMessage.success('建议提交成功')
    createDialogVisible.value = false
    loadSuggestionList()
    loadStats()
  } catch (error) {
    ElMessage.error('建议提交失败')
  } finally {
    submitting.value = false
  }
}

// 处理每页条数变化
const handleSizeChange = (size: number) => {
  pagination.pageSize = size
  pagination.currentPage = 1
  loadSuggestionList()
}

// 处理页码变化
const handleCurrentChange = (page: number) => {
  pagination.currentPage = page
  loadSuggestionList()
}

// 窗口大小变化时重新渲染图表
const handleResize = () => {
  qualityIssueChartRef?.resize()
  feedbackChartRef?.resize()
}

// 生命周期钩子
onMounted(() => {
  loadStats()
  loadSuggestionList()
  
  // 延迟初始化图表
  setTimeout(() => {
    initQualityIssueChart()
    initFeedbackChart()
  }, 100)
  
  window.addEventListener('resize', handleResize)
})
</script>

<style scoped>
.standard-optimize-container {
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

.stat-icon.pending {
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
}

.stat-icon.adopted {
  background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);
}

.stat-icon.implemented {
  background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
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

.pagination-container {
  display: flex;
  justify-content: flex-end;
  margin-top: 20px;
}
</style>

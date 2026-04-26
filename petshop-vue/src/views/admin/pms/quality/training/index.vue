<template>
  <div class="training-container">
    <!-- 统计概览 -->
    <el-row :gutter="20" class="stats-cards">
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-content">
            <div class="stat-icon total">
              <el-icon><Document /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ stats.totalTrainings }}</div>
              <div class="stat-label">培训总数</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-content">
            <div class="stat-icon ongoing">
              <el-icon><VideoCamera /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ stats.ongoingTrainings }}</div>
              <div class="stat-label">进行中</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-content">
            <div class="stat-icon participants">
              <el-icon><User /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ stats.totalParticipants }}</div>
              <div class="stat-label">参训人数</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-content">
            <div class="stat-icon pass">
              <el-icon><CircleCheck /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ stats.passRate }}%</div>
              <div class="stat-label">通过率</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 培训统计图表 -->
    <el-row :gutter="20" class="charts-section">
      <el-col :span="12">
        <el-card shadow="always">
          <template #header>
            <div class="card-header">
              <span>培训统计</span>
            </div>
          </template>
          <div ref="trainingStatsChart" class="chart-container"></div>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card shadow="always">
          <template #header>
            <div class="card-header">
              <span>商家培训统计</span>
            </div>
          </template>
          <div ref="merchantTrainingChart" class="chart-container"></div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 筛选区域 -->
    <el-card shadow="always" class="filter-section">
      <el-form :inline="true" :model="filterForm" class="filter-form">
        <el-form-item label="培训类型">
          <el-select
            v-model="filterForm.type"
            placeholder="全部类型"
            clearable
            style="width: 150px"
          >
            <el-option label="入职培训" value="orientation" />
            <el-option label="技能培训" value="skill" />
            <el-option label="服务规范" value="standard" />
            <el-option label="安全培训" value="safety" />
            <el-option label="其他" value="other" />
          </el-select>
        </el-form-item>
        <el-form-item label="培训状态">
          <el-select
            v-model="filterForm.status"
            placeholder="全部状态"
            clearable
            style="width: 120px"
          >
            <el-option label="计划中" value="planned" />
            <el-option label="进行中" value="ongoing" />
            <el-option label="已结束" value="completed" />
            <el-option label="已取消" value="cancelled" />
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
          <el-button type="success" @click="handleCreateTraining">
            <el-icon><Plus /></el-icon>
            创建计划
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 培训计划列表 -->
    <el-card shadow="always" class="table-section">
      <template #header>
        <div class="card-header">
          <span>培训计划列表</span>
        </div>
      </template>
      <el-table
        v-loading="loading"
        :data="trainingList"
        border
        stripe
        style="width: 100%"
      >
        <el-table-column prop="id" label="培训 ID" width="90" sortable />
        <el-table-column prop="title" label="培训名称" min-width="200" show-overflow-tooltip />
        <el-table-column prop="type" label="类型" width="120">
          <template #default="{ row }">
            <el-tag :type="getTypeTag(row.type)">
              {{ getTypeLabel(row.type) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="instructor" label="讲师" width="120" />
        <el-table-column prop="scheduledTime" label="培训时间" width="160" sortable>
          <template #default="{ row }">
            {{ formatDate(row.scheduledTime) }}
          </template>
        </el-table-column>
        <el-table-column prop="participantCount" label="参训人数" width="100" sortable />
        <el-table-column prop="passRate" label="通过率" width="100">
          <template #default="{ row }">
            <el-progress :percentage="row.passRate" :stroke-width="10" />
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusTag(row.status)">
              {{ getStatusLabel(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="300" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="handleViewDetail(row)">详情</el-button>
            <el-button
              link
              type="success"
              @click="handleViewRecord(row)"
              v-if="row.status === 'ongoing' || row.status === 'completed'"
            >
              培训记录
            </el-button>
            <el-button
              link
              type="warning"
              @click="handleManageExam(row)"
              v-if="row.status === 'ongoing' || row.status === 'completed'"
            >
              考核管理
            </el-button>
            <el-button
              link
              type="info"
              @click="handleManageMaterials(row)"
            >
              资料管理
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

    <!-- 培训详情弹窗 -->
    <el-dialog
      v-model="detailDialogVisible"
      title="培训详情"
      width="900px"
      :close-on-click-modal="false"
    >
      <el-tabs v-if="currentTraining">
        <el-tab-pane label="基本信息">
          <el-descriptions :column="2" border>
            <el-descriptions-item label="培训 ID">
              {{ currentTraining.id }}
            </el-descriptions-item>
            <el-descriptions-item label="培训名称">
              {{ currentTraining.title }}
            </el-descriptions-item>
            <el-descriptions-item label="培训类型">
              <el-tag :type="getTypeTag(currentTraining.type)">
                {{ getTypeLabel(currentTraining.type) }}
              </el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="讲师">
              {{ currentTraining.instructor }}
            </el-descriptions-item>
            <el-descriptions-item label="培训时间">
              {{ formatDate(currentTraining.scheduledTime) }}
            </el-descriptions-item>
            <el-descriptions-item label="培训地点">
              {{ currentTraining.location }}
            </el-descriptions-item>
            <el-descriptions-item label="参训人数">
              {{ currentTraining.participantCount }}
            </el-descriptions-item>
            <el-descriptions-item label="状态">
              <el-tag :type="getStatusTag(currentTraining.status)">
                {{ getStatusLabel(currentTraining.status) }}
              </el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="目标受众" :span="2">
              {{ currentTraining.targetAudience }}
            </el-descriptions-item>
            <el-descriptions-item label="培训内容" :span="2">
              {{ currentTraining.content }}
            </el-descriptions-item>
          </el-descriptions>
        </el-tab-pane>
        <el-tab-pane label="参训人员">
          <el-table :data="currentTraining.participants" border stripe>
            <el-table-column prop="name" label="姓名" width="120" />
            <el-table-column prop="organization" label="单位" width="150" />
            <el-table-column prop="attendance" label="出勤" width="100">
              <template #default="{ row }">
                <el-tag :type="row.attendance ? 'success' : 'danger'">
                  {{ row.attendance ? '出勤' : '缺勤' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="score" label="成绩" width="100" />
            <el-table-column prop="passed" label="是否通过" width="100">
              <template #default="{ row }">
                <el-tag :type="row.passed ? 'success' : 'danger'">
                  {{ row.passed ? '通过' : '未通过' }}
                </el-tag>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>
        <el-tab-pane label="培训资料">
          <el-table :data="currentTraining.materials" border stripe>
            <el-table-column prop="name" label="资料名称" min-width="200" />
            <el-table-column prop="type" label="类型" width="120">
              <template #default="{ row }">
                <el-tag size="small">{{ row.type }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="size" label="大小" width="100" />
            <el-table-column prop="uploadedAt" label="上传时间" width="160">
              <template #default="{ row }">
                {{ formatDate(row.uploadedAt) }}
              </template>
            </el-table-column>
            <el-table-column label="操作" width="120">
              <template #default="{ row }">
                <el-button link type="primary" @click="handleDownloadMaterial(row)">
                  下载
                </el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>
      </el-tabs>
      <template #footer>
        <el-button @click="detailDialogVisible = false">关闭</el-button>
      </template>
    </el-dialog>

    <!-- 创建培训计划弹窗 -->
    <el-dialog
      v-model="createDialogVisible"
      title="创建培训计划"
      width="700px"
      :close-on-click-modal="false"
    >
      <el-form :model="createForm" label-width="120px">
        <el-form-item label="培训名称" required>
          <el-input v-model="createForm.title" placeholder="请输入培训名称" />
        </el-form-item>
        <el-form-item label="培训类型" required>
          <el-select v-model="createForm.type" style="width: 100%">
            <el-option label="入职培训" value="orientation" />
            <el-option label="技能培训" value="skill" />
            <el-option label="服务规范" value="standard" />
            <el-option label="安全培训" value="safety" />
            <el-option label="其他" value="other" />
          </el-select>
        </el-form-item>
        <el-form-item label="讲师" required>
          <el-input v-model="createForm.instructor" placeholder="请输入讲师姓名" />
        </el-form-item>
        <el-form-item label="培训内容" required>
          <el-input
            v-model="createForm.content"
            type="textarea"
            :rows="4"
            placeholder="请描述培训内容"
          />
        </el-form-item>
        <el-form-item label="目标受众" required>
          <el-input
            v-model="createForm.targetAudience"
            type="textarea"
            :rows="2"
            placeholder="请描述目标受众"
          />
        </el-form-item>
        <el-form-item label="培训时间" required>
          <el-date-picker
            v-model="createForm.scheduledTime"
            type="datetime"
            placeholder="选择日期时间"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="培训地点" required>
          <el-input v-model="createForm.location" placeholder="请输入培训地点" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="createDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmitTraining" :loading="submitting">
          创建
        </el-button>
      </template>
    </el-dialog>

    <!-- 考核管理弹窗 -->
    <el-dialog
      v-model="examDialogVisible"
      title="考核管理"
      width="800px"
      :close-on-click-modal="false"
    >
      <el-tabs>
        <el-tab-pane label="成绩录入">
          <el-table :data="examParticipants" border stripe>
            <el-table-column prop="name" label="姓名" width="120" />
            <el-table-column prop="organization" label="单位" width="150" />
            <el-table-column label="成绩" width="150">
              <template #default="{ row }">
                <el-input-number
                  v-model="row.score"
                  :min="0"
                  :max="100"
                  :step="1"
                  style="width: 100%"
                />
              </template>
            </el-table-column>
            <el-table-column label="是否通过" width="120">
              <template #default="{ row }">
                <el-switch v-model="row.passed" :active-value="true" :inactive-value="false" />
              </template>
            </el-table-column>
            <el-table-column label="操作" width="120">
              <template #default="{ row, $index }">
                <el-button
                  link
                  type="success"
                  @click="handleSaveScore($index)"
                >
                  保存
                </el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>
        <el-tab-pane label="考核统计">
          <el-descriptions :column="2" border>
            <el-descriptions-item label="参训人数">
              {{ currentTraining?.participantCount }}
            </el-descriptions-item>
            <el-descriptions-item label="考核人数">
              {{ examParticipants.length }}
            </el-descriptions-item>
            <el-descriptions-item label="平均分">
              {{ averageScore }}
            </el-descriptions-item>
            <el-descriptions-item label="通过率">
              {{ passRate }}%
            </el-descriptions-item>
            <el-descriptions-item label="最高分">
              {{ highestScore }}
            </el-descriptions-item>
            <el-descriptions-item label="最低分">
              {{ lowestScore }}
            </el-descriptions-item>
          </el-descriptions>
        </el-tab-pane>
      </el-tabs>
      <template #footer>
        <el-button @click="examDialogVisible = false">关闭</el-button>
        <el-button type="primary" @click="handleSaveAllScores">
          保存全部
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue'
import { ElMessage } from 'element-plus'
import {
  Document,
  VideoCamera,
  User,
  CircleCheck,
  Search,
  Refresh,
  Plus
} from '@element-plus/icons-vue'
import * as echarts from 'echarts'
import type { ECharts } from 'echarts'
import {
  getTrainingStats,
  getTrainingList,
  createTraining,
  getTrainingDetail,
  saveExamScores
} from '@/api/pms/quality-control'

// 类型定义
interface TrainingStats {
  totalTrainings: number
  ongoingTrainings: number
  totalParticipants: number
  passRate: number
}

interface TrainingItem {
  id: number
  title: string
  type: string
  instructor: string
  scheduledTime: string
  participantCount: number
  passRate: number
  status: string
  content: string
  targetAudience: string
  location: string
  participants: any[]
  materials: any[]
}

interface FilterForm {
  type: string | null
  status: string | null
  dateRange: [Date, Date] | null
}

interface Pagination {
  currentPage: number
  pageSize: number
  total: number
}

interface CreateForm {
  title: string
  type: string
  instructor: string
  content: string
  targetAudience: string
  scheduledTime: Date | null
  location: string
}

// 响应式数据
const loading = ref(false)
const submitting = ref(false)
const stats = reactive<TrainingStats>({
  totalTrainings: 0,
  ongoingTrainings: 0,
  totalParticipants: 0,
  passRate: 0
})
const trainingList = ref<TrainingItem[]>([])
const detailDialogVisible = ref(false)
const createDialogVisible = ref(false)
const examDialogVisible = ref(false)
const currentTraining = ref<TrainingItem | null>(null)
const examParticipants = ref<any[]>([])

const filterForm = reactive<FilterForm>({
  type: null,
  status: null,
  dateRange: null
})

const createForm = reactive<CreateForm>({
  title: '',
  type: 'orientation',
  instructor: '',
  content: '',
  targetAudience: '',
  scheduledTime: null,
  location: ''
})

const pagination = reactive<Pagination>({
  currentPage: 1,
  pageSize: 10,
  total: 0
})

// 图表实例
let trainingStatsChartRef: ECharts | null = null
let merchantTrainingChartRef: ECharts | null = null

// 图表 DOM 引用
const trainingStatsChart = ref<HTMLElement | null>(null)
const merchantTrainingChart = ref<HTMLElement | null>(null)

// 计算属性
const averageScore = computed(() => {
  if (examParticipants.value.length === 0) return 0
  const sum = examParticipants.value.reduce((acc, p) => acc + (p.score || 0), 0)
  return (sum / examParticipants.value.length).toFixed(1)
})

const passRate = computed(() => {
  if (examParticipants.value.length === 0) return 0
  const passed = examParticipants.value.filter(p => p.passed).length
  return ((passed / examParticipants.value.length) * 100).toFixed(1)
})

const highestScore = computed(() => {
  if (examParticipants.value.length === 0) return 0
  return Math.max(...examParticipants.value.map(p => p.score || 0))
})

const lowestScore = computed(() => {
  if (examParticipants.value.length === 0) return 0
  return Math.min(...examParticipants.value.map(p => p.score || 0))
})

// 格式化日期
const formatDate = (date: string | Date | null) => {
  if (!date) return '-'
  return new Date(date).toLocaleString('zh-CN')
}

// 获取类型标签
const getTypeLabel = (type: string) => {
  const labelMap: Record<string, string> = {
    orientation: '入职培训',
    skill: '技能培训',
    standard: '服务规范',
    safety: '安全培训',
    other: '其他'
  }
  return labelMap[type] || type
}

// 获取类型标签颜色
const getTypeTag = (type: string) => {
  const typeMap: Record<string, any> = {
    orientation: 'primary',
    skill: 'success',
    standard: 'warning',
    safety: 'danger',
    other: 'info'
  }
  return typeMap[type] || 'info'
}

// 获取状态标签
const getStatusLabel = (status: string) => {
  const labelMap: Record<string, string> = {
    planned: '计划中',
    ongoing: '进行中',
    completed: '已结束',
    cancelled: '已取消'
  }
  return labelMap[status] || status
}

// 获取状态标签颜色
const getStatusTag = (status: string) => {
  const typeMap: Record<string, any> = {
    planned: 'info',
    ongoing: 'primary',
    completed: 'success',
    cancelled: 'danger'
  }
  return typeMap[status] || 'info'
}

// 加载统计数据
const loadStats = async () => {
  try {
    const data = await getTrainingStats({
      type: filterForm.type || undefined,
      status: filterForm.status || undefined,
      startDate: filterForm.dateRange?.[0].toISOString().split('T')[0],
      endDate: filterForm.dateRange?.[1].toISOString().split('T')[0]
    })
    stats.totalTrainings = data.totalTrainings
    stats.ongoingTrainings = data.ongoingTrainings
    stats.totalParticipants = data.totalParticipants
    stats.passRate = data.passRate
  } catch (error) {
    ElMessage.error('加载统计数据失败')
  }
}

// 加载培训列表
const loadTrainingList = async () => {
  loading.value = true
  try {
    const params = {
      page: pagination.currentPage,
      size: pagination.pageSize,
      type: filterForm.type || undefined,
      status: filterForm.status || undefined,
      startDate: filterForm.dateRange?.[0].toISOString().split('T')[0],
      endDate: filterForm.dateRange?.[1].toISOString().split('T')[0]
    }
    const data = await getTrainingList(params)
    trainingList.value = data.list
    pagination.total = data.total
  } catch (error) {
    ElMessage.error('加载培训列表失败')
  } finally {
    loading.value = false
  }
}

// 初始化培训统计图表
const initTrainingStatsChart = () => {
  if (!trainingStatsChart.value) return
  
  trainingStatsChartRef = echarts.init(trainingStatsChart.value)
  
  const option = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      }
    },
    legend: {
      data: ['计划中', '进行中', '已结束']
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: ['入职培训', '技能培训', '服务规范', '安全培训', '其他']
    },
    yAxis: {
      type: 'value'
    },
    series: [
      {
        name: '计划中',
        type: 'bar',
        stack: 'total',
        data: [5, 8, 6, 4, 2],
        itemStyle: { color: '#909399' }
      },
      {
        name: '进行中',
        type: 'bar',
        stack: 'total',
        data: [3, 5, 4, 3, 1],
        itemStyle: { color: '#409eff' }
      },
      {
        name: '已结束',
        type: 'bar',
        stack: 'total',
        data: [20, 25, 18, 15, 8],
        itemStyle: { color: '#67c23a' }
      }
    ]
  }
  
  trainingStatsChartRef.setOption(option)
}

// 初始化商家培训统计图表
const initMerchantTrainingChart = () => {
  if (!merchantTrainingChart.value) return
  
  merchantTrainingChartRef = echarts.init(merchantTrainingChart.value)
  
  const option = {
    tooltip: {
      trigger: 'item',
      formatter: '{a} <br/>{b}: {c} 次 ({d}%)'
    },
    legend: {
      orient: 'vertical',
      left: 'left'
    },
    series: [
      {
        name: '商家培训次数',
        type: 'pie',
        radius: '60%',
        data: [
          { value: 50, name: '商家 A', itemStyle: { color: '#409eff' } },
          { value: 45, name: '商家 B', itemStyle: { color: '#67c23a' } },
          { value: 38, name: '商家 C', itemStyle: { color: '#e6a23c' } },
          { value: 30, name: '商家 D', itemStyle: { color: '#f56c6c' } },
          { value: 25, name: '商家 E', itemStyle: { color: '#909399' } }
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
  
  merchantTrainingChartRef.setOption(option)
}

// 处理搜索
const handleSearch = () => {
  pagination.currentPage = 1
  loadTrainingList()
  loadStats()
}

// 处理重置
const handleReset = () => {
  filterForm.type = null
  filterForm.status = null
  filterForm.dateRange = null
  pagination.currentPage = 1
  loadTrainingList()
  loadStats()
}

// 处理查看详情
const handleViewDetail = async (training: TrainingItem) => {
  try {
    const data = await getTrainingDetail(training.id)
    currentTraining.value = data
    detailDialogVisible.value = true
  } catch (error) {
    ElMessage.error('加载培训详情失败')
  }
}

// 处理创建培训
const handleCreateTraining = () => {
  createForm.title = ''
  createForm.type = 'orientation'
  createForm.instructor = ''
  createForm.content = ''
  createForm.targetAudience = ''
  createForm.scheduledTime = null
  createForm.location = ''
  createDialogVisible.value = true
}

// 提交培训
const handleSubmitTraining = async () => {
  if (!createForm.title) {
    ElMessage.warning('请输入培训名称')
    return
  }
  if (!createForm.instructor) {
    ElMessage.warning('请输入讲师')
    return
  }
  
  submitting.value = true
  try {
    await createTraining({
      title: createForm.title,
      type: createForm.type,
      instructor: createForm.instructor,
      content: createForm.content,
      targetAudience: createForm.targetAudience,
      scheduledTime: createForm.scheduledTime?.toISOString(),
      location: createForm.location
    })
    
    ElMessage.success('创建成功')
    createDialogVisible.value = false
    loadTrainingList()
    loadStats()
  } catch (error) {
    ElMessage.error('创建失败')
  } finally {
    submitting.value = false
  }
}

// 处理查看培训记录
const handleViewRecord = (training: TrainingItem) => {
  ElMessage.info('查看培训记录功能')
}

// 处理考核管理
const handleManageExam = async (training: TrainingItem) => {
  try {
    const data = await getTrainingDetail(training.id)
    currentTraining.value = data
    examParticipants.value = data.participants.map((p: any) => ({
      ...p,
      score: p.score || 0,
      passed: p.passed || false
    }))
    examDialogVisible.value = true
  } catch (error) {
    ElMessage.error('加载考核数据失败')
  }
}

// 处理资料管理
const handleManageMaterials = (training: TrainingItem) => {
  ElMessage.info('资料管理功能')
}

// 处理下载资料
const handleDownloadMaterial = (material: any) => {
  ElMessage.success(`正在下载：${material.name}`)
}

// 保存单个成绩
const handleSaveScore = async (index: number) => {
  try {
    const participant = examParticipants.value[index]
    participant.passed = participant.score >= 60
    ElMessage.success('保存成功')
  } catch (error) {
    ElMessage.error('保存失败')
  }
}

// 保存全部成绩
const handleSaveAllScores = async () => {
  try {
    examParticipants.value.forEach(p => {
      p.passed = p.score >= 60
    })
    
    await saveExamScores({
      trainingId: currentTraining.value?.id,
      scores: examParticipants.value.map(p => ({
        participantId: p.id,
        score: p.score,
        passed: p.passed
      }))
    })
    
    ElMessage.success('保存全部成绩成功')
    examDialogVisible.value = false
  } catch (error) {
    ElMessage.error('保存失败')
  }
}

// 处理每页条数变化
const handleSizeChange = (size: number) => {
  pagination.pageSize = size
  pagination.currentPage = 1
  loadTrainingList()
}

// 处理页码变化
const handleCurrentChange = (page: number) => {
  pagination.currentPage = page
  loadTrainingList()
}

// 窗口大小变化时重新渲染图表
const handleResize = () => {
  trainingStatsChartRef?.resize()
  merchantTrainingChartRef?.resize()
}

// 生命周期钩子
onMounted(() => {
  loadStats()
  loadTrainingList()
  
  // 延迟初始化图表
  setTimeout(() => {
    initTrainingStatsChart()
    initMerchantTrainingChart()
  }, 100)
  
  window.addEventListener('resize', handleResize)
})
</script>

<style scoped>
.training-container {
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

.stat-icon.ongoing {
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
}

.stat-icon.participants {
  background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
}

.stat-icon.pass {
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

.pagination-container {
  display: flex;
  justify-content: flex-end;
  margin-top: 20px;
}
</style>

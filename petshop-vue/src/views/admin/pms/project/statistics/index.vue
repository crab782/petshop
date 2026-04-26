<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import type { ProjectEffectiveness } from '@/api/pms/operation-project'
import {
  getAllProjectEffectiveness,
  getOperationProjectStatistics
} from '@/api/pms/operation-project'

const router = useRouter()

// 加载状态
const loading = ref(false)

// 筛选参数
const searchForm = reactive({
  projectType: '',
  dateRange: [] as string[],
  projectId: undefined
})

// 项目效果数据
const effectivenessData = ref<ProjectEffectiveness[]>([])

// 项目统计数据
const statisticsData = ref({
  totalProjects: 0,
  planningProjects: 0,
  ongoingProjects: 0,
  completedProjects: 0,
  cancelledProjects: 0,
  totalBudget: 0,
  totalTasks: 0,
  completedTasks: 0,
  taskCompletionRate: 0
})

// 效果评估等级
const evaluationLevels = {
  excellent: { text: '优秀', type: 'success', range: [80, 100] },
  good: { text: '良好', type: 'primary', range: [60, 80] },
  average: { text: '一般', type: 'warning', range: [40, 60] },
  poor: { text: '差', type: 'danger', range: [0, 40] }
}

// 图表实例
const trendChartRef = ref<any>(null)
const comparisonChartRef = ref<any>(null)
const pieChartRef = ref<any>(null)

// 统计卡片数据
const statCards = computed(() => [
  {
    title: '总项目数',
    value: statisticsData.value.totalProjects,
    subtitle: '个项目',
    icon: 'fa fa-folder',
    iconColor: 'primary'
  },
  {
    title: '进行中项目',
    value: statisticsData.value.ongoingProjects,
    subtitle: '个项目',
    icon: 'fa fa-spinner',
    iconColor: 'success'
  },
  {
    title: '已完成项目',
    value: statisticsData.value.completedProjects,
    subtitle: '个项目',
    icon: 'fa fa-check-circle',
    iconColor: 'green-500'
  },
  {
    title: '平均参与人数',
    value: averageParticipation.value,
    subtitle: '人',
    icon: 'fa fa-users',
    iconColor: 'blue-500'
  },
  {
    title: '平均转化率',
    value: `${averageConversionRate.value}%`,
    subtitle: '转化率',
    icon: 'fa fa-line-chart',
    iconColor: 'orange-500'
  },
  {
    title: '平均 ROI',
    value: averageROI.value.toFixed(2),
    subtitle: '投资回报',
    icon: 'fa fa-money',
    iconColor: 'green-600'
  }
])

// 计算平均值
const averageParticipation = computed(() => {
  if (effectivenessData.value.length === 0) return 0
  const total = effectivenessData.value.reduce((sum, item) => sum + item.participationCount, 0)
  return Math.round(total / effectivenessData.value.length)
})

const averageConversionRate = computed(() => {
  if (effectivenessData.value.length === 0) return 0
  const total = effectivenessData.value.reduce((sum, item) => sum + item.conversionRate, 0)
  return (total / effectivenessData.value.length).toFixed(2)
})

const averageROI = computed(() => {
  if (effectivenessData.value.length === 0) return 0
  const total = effectivenessData.value.reduce((sum, item) => sum + item.roi, 0)
  return total / effectivenessData.value.length
})

// 获取效果评估等级
const getEvaluationLevel = (score: number) => {
  if (score >= 80) return evaluationLevels.excellent
  if (score >= 60) return evaluationLevels.good
  if (score >= 40) return evaluationLevels.average
  return evaluationLevels.poor
}

// 计算项目得分
const calculateProjectScore = (item: ProjectEffectiveness) => {
  // 简单算法：转化率 * 0.4 + ROI 标准化 * 0.4 + 满意度 * 0.2
  const roiScore = Math.min(item.roi / 10, 100) // 假设 ROI 最大为 10
  const score = item.conversionRate * 0.4 + roiScore * 0.4 + item.satisfactionRate * 0.2
  return Math.round(score)
}

// 获取项目效果数据
const fetchEffectivenessData = async () => {
  loading.value = true
  try {
    const params: any = {}
    if (searchForm.projectType) {
      params.projectType = searchForm.projectType
    }
    if (searchForm.dateRange && searchForm.dateRange.length === 2) {
      params.startDate = searchForm.dateRange[0]
      params.endDate = searchForm.dateRange[1]
    }

    const response = await getAllProjectEffectiveness(params)
    effectivenessData.value = response.data || []

    // 初始化图表
    initTrendChart()
    initComparisonChart()
    initPieChart()
  } catch (error) {
    ElMessage.error('获取效果数据失败')
    console.error('Error fetching effectiveness data:', error)
  } finally {
    loading.value = false
  }
}

// 获取项目统计数据
const fetchStatistics = async () => {
  try {
    const params: any = {}
    if (searchForm.dateRange && searchForm.dateRange.length === 2) {
      params.startDate = searchForm.dateRange[0]
      params.endDate = searchForm.dateRange[1]
    }
    if (searchForm.projectType) {
      params.projectType = searchForm.projectType
    }

    const response = await getOperationProjectStatistics(params)
    statisticsData.value = response.data
  } catch (error) {
    console.error('Error fetching statistics:', error)
  }
}

// 搜索
const handleSearch = () => {
  Promise.all([fetchEffectivenessData(), fetchStatistics()])
}

// 重置搜索
const handleReset = () => {
  searchForm.projectType = ''
  searchForm.dateRange = []
  searchForm.projectId = undefined
  Promise.all([fetchEffectivenessData(), fetchStatistics()])
}

// 导出 Excel
const handleExportExcel = () => {
  ElMessage.info('导出 Excel 功能开发中')
  // 实际实现可以使用 xlsx 库
}

// 导出 PDF
const handleExportPDF = () => {
  ElMessage.info('导出 PDF 功能开发中')
  // 实际实现可以使用 jspdf 库
}

// 自定义报表
const customReportVisible = ref(false)
const customReportForm = reactive({
  metrics: [] as string[],
  dateRange: [] as string[],
  projectTypes: [] as string[]
})

const handleCustomReport = () => {
  customReportVisible.value = true
}

const handleSaveCustomReport = () => {
  ElMessage.success('报表生成成功')
  customReportVisible.value = false
}

// 初始化趋势图
const initTrendChart = () => {
  // 使用 ECharts 绘制效果趋势图
  // 这里简化处理
}

// 初始化对比图
const initComparisonChart = () => {
  // 使用 ECharts 绘制渠道效果对比图
  // 这里简化处理
}

// 初始化饼图
const initPieChart = () => {
  // 使用 ECharts 绘制投入产出分析饼图
  // 这里简化处理
}

// 项目详情
const handleViewDetail = (projectId: number) => {
  router.push(`/admin/pms/project/monitor?id=${projectId}`)
}

onMounted(() => {
  Promise.all([fetchEffectivenessData(), fetchStatistics()])
  initTrendChart()
  initComparisonChart()
  initPieChart()
})
</script>

<template>
  <div class="project-statistics">
    <!-- 搜索筛选区 -->
    <el-card shadow="hover" class="search-card">
      <el-form :model="searchForm" inline>
        <el-form-item label="项目类型">
          <el-select v-model="searchForm.projectType" placeholder="请选择" clearable style="width: 150px">
            <el-option label="推广活动" value="promotion" />
            <el-option label="营销活动" value="activity" />
            <el-option label="合作项目" value="cooperation" />
          </el-select>
        </el-form-item>
        <el-form-item label="时间范围">
          <el-date-picker
            v-model="searchForm.dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            style="width: 240px"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">
            <i class="fa fa-search"></i> 查询
          </el-button>
          <el-button @click="handleReset">
            <i class="fa fa-redo"></i> 重置
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 统计卡片 -->
    <el-row :gutter="16" class="stats-row" v-loading="loading">
      <el-col :span="4" v-for="(card, index) in statCards" :key="index">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-content">
            <div class="stat-icon" :class="`bg-${card.iconColor}/20`">
              <i :class="`${card.icon} text-${card.iconColor}`"></i>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ card.value }}</div>
              <div class="stat-label">{{ card.title }}</div>
              <div class="stat-sub">{{ card.subtitle }}</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 效果趋势图 -->
    <el-row :gutter="16" class="chart-row">
      <el-col :span="12">
        <el-card shadow="hover" class="chart-card">
          <template #header>
            <div class="card-header">
              <h3>效果趋势图</h3>
            </div>
          </template>
          <div class="chart-container" id="trendChart">
            <el-empty v-if="effectivenessData.length === 0" description="暂无数据" />
            <div v-else class="chart-placeholder">
              <p>效果趋势图表区域（使用 ECharts 绘制）</p>
              <p>显示参与人数、转化率等指标的月度趋势</p>
            </div>
          </div>
        </el-card>
      </el-col>

      <el-col :span="12">
        <el-card shadow="hover" class="chart-card">
          <template #header>
            <div class="card-header">
              <h3>渠道效果对比</h3>
            </div>
          </template>
          <div class="chart-container" id="comparisonChart">
            <el-empty v-if="effectivenessData.length === 0" description="暂无数据" />
            <div v-else class="chart-placeholder">
              <p>渠道效果对比图表区域（使用 ECharts 绘制）</p>
              <p>对比不同类型项目的 ROI、转化率等指标</p>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 投入产出分析 -->
    <el-row :gutter="16" class="chart-row">
      <el-col :span="12">
        <el-card shadow="hover" class="chart-card">
          <template #header>
            <div class="card-header">
              <h3>投入产出分析</h3>
            </div>
          </template>
          <div class="chart-container" id="pieChart">
            <el-empty v-if="effectivenessData.length === 0" description="暂无数据" />
            <div v-else class="chart-placeholder">
              <p>投入产出分析饼图区域（使用 ECharts 绘制）</p>
              <p>显示成本与收益的占比分布</p>
            </div>
          </div>
        </el-card>
      </el-col>

      <el-col :span="12">
        <el-card shadow="hover" class="evaluation-card">
          <template #header>
            <div class="card-header">
              <h3>项目效果评估</h3>
              <el-button type="primary" size="small" @click="handleCustomReport">
                <i class="fa fa-cog"></i> 自定义报表
              </el-button>
            </div>
          </template>
          <el-table :data="effectivenessData" style="width: 100%" v-loading="loading">
            <el-table-column prop="projectId" label="项目 ID" width="80" />
            <el-table-column prop="projectName" label="项目名称" min-width="150" />
            <el-table-column prop="participationCount" label="参与人数" width="100" />
            <el-table-column label="转化率" width="100">
              <template #default="{ row }">
                <span>{{ row.conversionRate.toFixed(2) }}%</span>
              </template>
            </el-table-column>
            <el-table-column label="收入" width="120">
              <template #default="{ row }">
                <span>¥{{ row.revenue.toLocaleString() }}</span>
              </template>
            </el-table-column>
            <el-table-column label="成本" width="120">
              <template #default="{ row }">
                <span>¥{{ row.cost.toLocaleString() }}</span>
              </template>
            </el-table-column>
            <el-table-column label="ROI" width="100">
              <template #default="{ row }">
                <span :class="row.roi >= 0 ? 'text-success' : 'text-danger'">
                  {{ row.roi.toFixed(2) }}
                </span>
              </template>
            </el-table-column>
            <el-table-column label="满意度" width="100">
              <template #default="{ row }">
                <el-progress
                  :percentage="row.satisfactionRate"
                  :stroke-width="10"
                  :text-inside="false"
                  style="width: 80px"
                />
              </template>
            </el-table-column>
            <el-table-column label="评估等级" width="100">
              <template #default="{ row }">
                <el-tag :type="getEvaluationLevel(calculateProjectScore(row)).type">
                  {{ getEvaluationLevel(calculateProjectScore(row)).text }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="100" fixed="right">
              <template #default="{ row }">
                <el-button type="primary" link size="small" @click="handleViewDetail(row.projectId)">
                  详情
                </el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>
    </el-row>

    <!-- 导出按钮 -->
    <el-card shadow="hover" class="export-card">
      <div class="export-actions">
        <h3>数据导出</h3>
        <div class="export-buttons">
          <el-button type="success" @click="handleExportExcel">
            <i class="fa fa-file-excel"></i> 导出 Excel
          </el-button>
          <el-button type="danger" @click="handleExportPDF">
            <i class="fa fa-file-pdf"></i> 导出 PDF
          </el-button>
        </div>
      </div>
    </el-card>

    <!-- 自定义报表对话框 -->
    <el-dialog
      v-model="customReportVisible"
      title="自定义报表"
      width="600px"
    >
      <el-form :model="customReportForm" label-width="120px">
        <el-form-item label="选择指标">
          <el-checkbox-group v-model="customReportForm.metrics">
            <el-checkbox label="participation">参与人数</el-checkbox>
            <el-checkbox label="conversion">转化率</el-checkbox>
            <el-checkbox label="revenue">收入</el-checkbox>
            <el-checkbox label="cost">成本</el-checkbox>
            <el-checkbox label="roi">ROI</el-checkbox>
            <el-checkbox label="satisfaction">满意度</el-checkbox>
          </el-checkbox-group>
        </el-form-item>
        <el-form-item label="时间范围">
          <el-date-picker
            v-model="customReportForm.dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="项目类型">
          <el-checkbox-group v-model="customReportForm.projectTypes">
            <el-checkbox label="promotion">推广活动</el-checkbox>
            <el-checkbox label="activity">营销活动</el-checkbox>
            <el-checkbox label="cooperation">合作项目</el-checkbox>
          </el-checkbox-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="customReportVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSaveCustomReport">生成报表</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.project-statistics {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.search-card,
.stat-card,
.chart-card,
.evaluation-card,
.export-card {
  border-radius: 8px;
  overflow: hidden;
}

.stats-row {
  margin-bottom: 8px;
}

.stat-card {
  margin-bottom: 16px;
}

.stat-content {
  display: flex;
  align-items: center;
  gap: 16px;
}

.stat-icon {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.stat-info {
  flex: 1;
}

.stat-value {
  font-size: 28px;
  font-weight: bold;
  color: #333333;
  line-height: 1;
  margin-bottom: 4px;
}

.stat-label {
  font-size: 14px;
  color: #666666;
  margin-bottom: 2px;
}

.stat-sub {
  font-size: 12px;
  color: #999999;
}

.chart-row {
  margin-bottom: 16px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-header h3 {
  font-size: 16px;
  font-weight: semibold;
  color: #333333;
  margin: 0;
}

.chart-container {
  height: 300px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.chart-placeholder {
  text-align: center;
  color: #999999;
}

.chart-placeholder p {
  margin: 8px 0;
  font-size: 14px;
}

.text-success {
  color: #67c23a;
  font-weight: semibold;
}

.text-danger {
  color: #f56c6c;
  font-weight: semibold;
}

.evaluation-card {
  border-radius: 8px;
  overflow: hidden;
}

.export-card {
  border-radius: 8px;
  overflow: hidden;
}

.export-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.export-actions h3 {
  font-size: 16px;
  font-weight: semibold;
  color: #333333;
  margin: 0;
}

.export-buttons {
  display: flex;
  gap: 12px;
}

:deep(.el-table) {
  font-size: 13px;
}

:deep(.el-progress__text) {
  font-size: 12px !important;
}
</style>

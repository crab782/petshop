<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  ArrowLeft,
  Check,
  Close,
  Star,
  TrendCharts,
  Timer,
  User,
  DataLine,
  CircleCheck,
  Warning,
  Document,
  Download,
  ChatDotSquare
} from '@element-plus/icons-vue'
import type { Recommendation, RecommendationAction } from '@/api/bi/recommendations'
import {
  getRecommendationDetail,
  updateRecommendationStatus,
  getRecommendationActions,
  createRecommendationAction,
  updateRecommendationAction
} from '@/api/bi/recommendations'
import * as echarts from 'echarts'
import type { EChartsOption } from 'echarts'

const router = useRouter()
const route = useRoute()

const recommendation = ref<Recommendation | null>(null)
const loading = ref(false)
const actions = ref<RecommendationAction[]>([])
const actionLoading = ref(false)
const chartRef = ref<HTMLElement | null>(null)
const chartInstance = ref<echarts.ECharts | null>(null)

const showFeedbackDialog = ref(false)
const feedbackForm = reactive({
  rating: 5,
  comment: ''
})

const categoryMap: Record<string, string> = {
  'pricing': '定价优化',
  'inventory': '库存管理',
  'marketing': '营销策略',
  'service': '服务质量',
  'product': '产品优化',
  'customer': '客户管理'
}

const typeMap: Record<string, string> = {
  'revenue': '营收增长',
  'cost': '成本优化',
  'efficiency': '效率提升',
  'quality': '质量改进',
  'growth': '业务增长',
  'retention': '客户留存'
}

const priorityMap: Record<string, string> = {
  'critical': '紧急',
  'high': '高',
  'medium': '中',
  'low': '低'
}

const statusMap: Record<string, string> = {
  'new': '未读',
  'reviewing': '审阅中',
  'accepted': '已采纳',
  'rejected': '已拒绝',
  'implemented': '已执行'
}

const getStatusType = (status: string) => {
  const typeMap: Record<string, any> = {
    'new': 'primary',
    'reviewing': 'warning',
    'accepted': 'success',
    'rejected': 'info',
    'implemented': 'success'
  }
  return typeMap[status] || 'info'
}

const getPriorityType = (priority: string) => {
  const typeMap: Record<string, any> = {
    'critical': 'danger',
    'high': 'warning',
    'medium': 'info',
    'low': 'success'
  }
  return typeMap[priority] || 'info'
}

const loadRecommendation = async () => {
  const id = Number(route.params.id)
  if (!id) {
    ElMessage.error('无效的推荐 ID')
    router.push('/admin/bi/recommendations')
    return
  }

  loading.value = true
  try {
    const data = await getRecommendationDetail(id)
    recommendation.value = data
    await loadActions(id)
    initChart()
  } catch (error) {
    ElMessage.error('加载推荐详情失败')
  } finally {
    loading.value = false
  }
}

const loadActions = async (id: number) => {
  actionLoading.value = true
  try {
    actions.value = await getRecommendationActions(id)
  } catch (error) {
    console.error('加载行动列表失败', error)
  } finally {
    actionLoading.value = false
  }
}

const initChart = () => {
  if (!chartRef.value || !recommendation.value) return

  if (!chartInstance.value) {
    chartInstance.value = echarts.init(chartRef.value)
  }

  const option: EChartsOption = {
    title: {
      text: '预期影响分析',
      left: 'center'
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      }
    },
    legend: {
      data: ['预期提升'],
      top: '10%'
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'value',
      name: '影响值'
    },
    yAxis: {
      type: 'category',
      data: recommendation.value.expectedImpact?.map(item => item.metric) || []
    },
    series: [
      {
        name: '预期提升',
        type: 'bar',
        data: recommendation.value.expectedImpact?.map(item => item.value) || [],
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
          formatter: '{c} {dataName}'
        }
      }
    ]
  }

  chartInstance.value.setOption(option)
  
  window.addEventListener('resize', () => {
    chartInstance.value?.resize()
  })
}

const handleBack = () => {
  router.push('/admin/bi/recommendations')
}

const handleAccept = async () => {
  if (!recommendation.value) return
  
  try {
    await ElMessageBox.confirm(
      '确定要采纳该建议吗？',
      '采纳建议',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    await updateRecommendationStatus(recommendation.value.id, 'accepted')
    ElMessage.success('建议已采纳')
    await loadRecommendation()
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error('操作失败')
    }
  }
}

const handleReject = async () => {
  if (!recommendation.value) return
  
  try {
    const { value } = await ElMessageBox.prompt(
      '请输入拒绝原因（可选）',
      '拒绝建议',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        inputPattern: /.{0,500}/,
        inputErrorMessage: '原因不能超过 500 字'
      }
    )
    
    await updateRecommendationStatus(recommendation.value.id, 'rejected', value)
    ElMessage.success('建议已拒绝')
    await loadRecommendation()
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error('操作失败')
    }
  }
}

const handleImplement = async () => {
  if (!recommendation.value) return
  
  try {
    await ElMessageBox.confirm(
      '确定要标记为已执行吗？',
      '确认执行',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    await updateRecommendationStatus(recommendation.value.id, 'implemented')
    ElMessage.success('已标记为已执行')
    await loadRecommendation()
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error('操作失败')
    }
  }
}

const handleAddAction = async () => {
  if (!recommendation.value) return
  
  try {
    const { value } = await ElMessageBox.prompt(
      '请输入行动内容',
      '添加执行行动',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        inputPattern: /.{1,500}/,
        inputErrorMessage: '行动内容不能为空'
      }
    )
    
    await createRecommendationAction(recommendation.value.id, {
      action: value,
      status: 'pending'
    })
    ElMessage.success('行动已添加')
    await loadActions(recommendation.value.id)
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error('操作失败')
    }
  }
}

const handleUpdateActionStatus = async (action: RecommendationAction, status: RecommendationAction['status']) => {
  if (!recommendation.value) return
  
  try {
    await updateRecommendationAction(recommendation.value.id, action.id, { status })
    ElMessage.success('状态已更新')
    await loadActions(recommendation.value.id)
  } catch (error) {
    ElMessage.error('更新状态失败')
  }
}

const handleFeedback = () => {
  showFeedbackDialog.value = true
}

const submitFeedback = async () => {
  try {
    ElMessage.success('反馈已提交')
    showFeedbackDialog.value = false
    feedbackForm.rating = 5
    feedbackForm.comment = ''
  } catch (error) {
    ElMessage.error('提交反馈失败')
  }
}

const handleExport = async () => {
  ElMessage.info('导出功能开发中')
}

onMounted(() => {
  loadRecommendation()
})
</script>

<template>
  <div class="recommendation-detail" v-loading="loading">
    <div class="page-header">
      <el-button :icon="ArrowLeft" text @click="handleBack">
        返回列表
      </el-button>
      <div class="header-actions">
        <el-button
          v-if="recommendation?.status === 'accepted'"
          type="success"
          :icon="CircleCheck"
          @click="handleImplement"
        >
          确认执行
        </el-button>
        <el-button
          v-if="recommendation?.status === 'new' || recommendation?.status === 'reviewing'"
          type="success"
          :icon="Check"
          @click="handleAccept"
        >
          采纳建议
        </el-button>
        <el-button
          v-if="recommendation?.status === 'new' || recommendation?.status === 'reviewing'"
          type="danger"
          :icon="Close"
          @click="handleReject"
        >
          拒绝
        </el-button>
        <el-button :icon="Download" @click="handleExport">
          导出
        </el-button>
      </div>
    </div>

    <div v-if="recommendation" class="detail-content">
      <el-row :gutter="24">
        <el-col :span="16">
          <el-card shadow="never" class="mb-6">
            <template #header>
              <div class="card-header">
                <h3 class="detail-title">{{ recommendation.title }}</h3>
                <div class="status-badges">
                  <el-tag :type="getPriorityType(recommendation.priority)" size="small" class="mr-2">
                    {{ priorityMap[recommendation.priority] }}优先级
                  </el-tag>
                  <el-tag :type="getStatusType(recommendation.status)" size="small" class="mr-2">
                    {{ statusMap[recommendation.status] }}
                  </el-tag>
                  <el-tag size="small" effect="plain">
                    {{ categoryMap[recommendation.category] }}
                  </el-tag>
                </div>
              </div>
            </template>

            <div class="detail-section">
              <h4 class="section-title">
                <el-icon><Document /></el-icon>
                建议描述
              </h4>
              <p class="description">{{ recommendation.description }}</p>
            </div>

            <div class="detail-section">
              <h4 class="section-title">
                <el-icon><DataLine /></el-icon>
                预期影响
              </h4>
              <el-descriptions :column="2" border>
                <el-descriptions-item
                  v-for="(impact, index) in recommendation.expectedImpact"
                  :key="index"
                  :label="impact.metric"
                >
                  <el-tag type="success" size="small">
                    {{ impact.value }}{{ impact.unit }}
                  </el-tag>
                  <span class="text-gray-500 ml-2">({{ impact.timeframe }})</span>
                </el-descriptions-item>
              </el-descriptions>
            </div>

            <div class="detail-section">
              <h4 class="section-title">
                <el-icon><TrendCharts /></el-icon>
                影响分析图表
              </h4>
              <div ref="chartRef" class="chart-container" style="height: 300px;"></div>
            </div>

            <div class="detail-section">
              <h4 class="section-title">
                <el-icon><CircleCheck /></el-icon>
                实施步骤
              </h4>
              <el-timeline>
                <el-timeline-item
                  v-for="(step, index) in recommendation.implementationSteps"
                  :key="index"
                  :timestamp="`步骤 ${index + 1}`"
                  placement="top"
                >
                  <el-card>
                    <p>{{ step }}</p>
                  </el-card>
                </el-timeline-item>
              </el-timeline>
            </div>

            <div class="detail-section">
              <h4 class="section-title">
                <el-icon><Warning /></el-icon>
                相关数据
              </h4>
              <el-card shadow="never" class="related-data">
                <pre>{{ JSON.stringify(recommendation.relatedData, null, 2) }}</pre>
              </el-card>
            </div>
          </el-card>
        </el-col>

        <el-col :span="8">
          <el-card shadow="never" class="mb-6">
            <template #header>
              <span class="font-bold">基本信息</span>
            </template>
            <el-descriptions :column="1" border>
              <el-descriptions-item label="创建时间">
                {{ new Date(recommendation.createdAt).toLocaleString() }}
              </el-descriptions-item>
              <el-descriptions-item label="更新时间">
                {{ new Date(recommendation.updatedAt).toLocaleString() }}
              </el-descriptions-item>
              <el-descriptions-item label="置信度">
                <el-progress
                  :percentage="recommendation.confidence * 100"
                  :format="percentage => `${percentage.toFixed(1)}%`"
                />
              </el-descriptions-item>
              <el-descriptions-item label="负责人" v-if="recommendation.assignedToName">
                <el-icon><User /></el-icon>
                {{ recommendation.assignedToName }}
              </el-descriptions-item>
              <el-descriptions-item label="截止日期" v-if="recommendation.dueDate">
                <el-icon><Timer /></el-icon>
                {{ new Date(recommendation.dueDate).toLocaleDateString() }}
              </el-descriptions-item>
              <el-descriptions-item label="审阅时间" v-if="recommendation.reviewedAt">
                {{ new Date(recommendation.reviewedAt).toLocaleString() }}
              </el-descriptions-item>
              <el-descriptions-item label="审阅人" v-if="recommendation.reviewedByName">
                {{ recommendation.reviewedByName }}
              </el-descriptions-item>
            </el-descriptions>
          </el-card>

          <el-card shadow="never" class="mb-6">
            <template #header>
              <div class="card-header">
                <span class="font-bold">执行行动</span>
                <el-button type="primary" size="small" @click="handleAddAction">
                  添加行动
                </el-button>
              </div>
            </template>
            <div v-loading="actionLoading">
              <div v-if="actions.length === 0" class="empty-actions">
                <el-empty description="暂无执行行动" :image-size="80" />
              </div>
              <div v-else class="action-list">
                <div
                  v-for="action in actions"
                  :key="action.id"
                  class="action-item"
                >
                  <div class="action-content">
                    <p class="action-text">{{ action.action }}</p>
                    <div class="action-meta">
                      <el-tag
                        :type="action.status === 'completed' ? 'success' : action.status === 'in_progress' ? 'warning' : 'info'"
                        size="small"
                      >
                        {{ action.status === 'pending' ? '待处理' : action.status === 'in_progress' ? '进行中' : action.status === 'completed' ? '已完成' : '已阻塞' }}
                      </el-tag>
                      <span v-if="action.progress" class="ml-2 text-sm">
                        进度：{{ action.progress }}%
                      </span>
                    </div>
                  </div>
                  <div class="action-actions">
                    <el-button
                      v-if="action.status === 'pending'"
                      type="warning"
                      size="small"
                      @click="handleUpdateActionStatus(action, 'in_progress')"
                    >
                      开始
                    </el-button>
                    <el-button
                      v-if="action.status === 'in_progress'"
                      type="success"
                      size="small"
                      @click="handleUpdateActionStatus(action, 'completed')"
                    >
                      完成
                    </el-button>
                  </div>
                </div>
              </div>
            </div>
          </el-card>

          <el-card shadow="never">
            <template #header>
              <span class="font-bold">相关建议</span>
            </template>
            <div class="related-recommendations">
              <el-empty description="暂无相关建议" :image-size="60" />
            </div>
          </el-card>

          <el-card shadow="never" class="mt-6">
            <template #header>
              <span class="font-bold">反馈评价</span>
            </template>
            <div class="feedback-section">
              <p class="feedback-text">这条建议对您有帮助吗？</p>
              <el-button type="primary" :icon="ChatDotSquare" @click="handleFeedback" block>
                提交反馈
              </el-button>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </div>

    <el-dialog
      v-model="showFeedbackDialog"
      title="提交反馈"
      width="500px"
    >
      <el-form :model="feedbackForm" label-width="80px">
        <el-form-item label="满意度">
          <el-rate v-model="feedbackForm.rating" :colors="['#99A9BF', '#F7BA2A', '#FF9900']" />
        </el-form-item>
        <el-form-item label="评价内容">
          <el-input
            v-model="feedbackForm.comment"
            type="textarea"
            :rows="4"
            placeholder="请输入您的评价（可选）"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showFeedbackDialog = false">取消</el-button>
        <el-button type="primary" @click="submitFeedback">提交</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.recommendation-detail {
  padding: 0;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.header-actions {
  display: flex;
  gap: 12px;
}

.mb-6 {
  margin-bottom: 24px;
}

.mt-6 {
  margin-top: 24px;
}

.mr-2 {
  margin-right: 8px;
}

.ml-2 {
  margin-left: 8px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.detail-title {
  font-size: 20px;
  font-weight: bold;
  margin: 0;
  color: #303133;
}

.status-badges {
  display: flex;
  gap: 8px;
}

.detail-content {
  min-height: calc(100vh - 200px);
}

.detail-section {
  margin-bottom: 32px;
}

.section-title {
  font-size: 16px;
  font-weight: bold;
  color: #303133;
  margin-bottom: 16px;
  display: flex;
  align-items: center;
  gap: 8px;
}

.description {
  color: #606266;
  line-height: 1.8;
  font-size: 14px;
}

.chart-container {
  width: 100%;
  border: 1px solid #e4e7ed;
  border-radius: 8px;
  padding: 16px;
}

.related-data {
  background-color: #f5f7fa;
}

.related-data pre {
  margin: 0;
  padding: 16px;
  background-color: #fff;
  border-radius: 4px;
  font-size: 12px;
  color: #606266;
  max-height: 300px;
  overflow-y: auto;
}

.empty-actions {
  padding: 20px;
}

.action-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.action-item {
  border: 1px solid #e4e7ed;
  border-radius: 8px;
  padding: 12px;
  background-color: white;
}

.action-content {
  margin-bottom: 8px;
}

.action-text {
  color: #303133;
  font-size: 14px;
  margin-bottom: 8px;
}

.action-meta {
  display: flex;
  align-items: center;
  gap: 8px;
}

.action-actions {
  display: flex;
  gap: 8px;
  justify-content: flex-end;
}

.related-recommendations {
  padding: 20px;
}

.feedback-section {
  padding: 16px 0;
}

.feedback-text {
  text-align: center;
  margin-bottom: 16px;
  color: #606266;
}

.font-bold {
  font-weight: bold;
}

.text-gray-500 {
  color: #909399;
}

.text-sm {
  font-size: 12px;
}

.text-success {
  color: #67c23a;
}

@media (max-width: 768px) {
  .page-header {
    flex-direction: column;
    gap: 12px;
    align-items: flex-start;
  }

  .header-actions {
    flex-wrap: wrap;
  }
}
</style>

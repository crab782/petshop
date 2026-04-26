<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  getPlatformSurveys,
  getPlatformSurvey,
  createPlatformSurvey,
  updatePlatformSurvey,
  deletePlatformSurvey,
  publishSurvey,
  pauseSurvey,
  closeSurvey,
  getSurveyResponses,
  getSurveyStats,
  grantReward,
  type PlatformSurvey,
  type SurveyQuestion,
  type SurveyResponse,
  type SurveyStats
} from '@/api/platform-operations'

const loading = ref(false)
const dialogVisible = ref(false)
const responsesDialogVisible = ref(false)
const statsDialogVisible = ref(false)
const rewardDialogVisible = ref(false)
const formRef = ref()

const currentSurvey = ref<Partial<PlatformSurvey>>({
  type: 'satisfaction',
  status: 'draft',
  questions: [],
  rewardType: 'none'
})
const currentResponses = ref<SurveyResponse[]>([])
const currentStats = ref<SurveyStats | null>(null)
const selectedResponse = ref<any>(null)

const searchForm = reactive({
  keyword: '',
  type: '',
  status: ''
})

const pagination = reactive({
  page: 1,
  size: 10,
  total: 0
})

const surveyList = ref<PlatformSurvey[]>([])

const questionTypes = [
  { value: 'single_choice', label: '单选题' },
  { value: 'multiple_choice', label: '多选题' },
  { value: 'text', label: '文本题' },
  { value: 'rating', label: '评分题' },
  { value: 'scale', label: '量表题' }
]

const rules = {
  title: [{ required: true, message: '请输入调查名称', trigger: 'blur' }],
  type: [{ required: true, message: '请选择调查类型', trigger: 'change' }],
  startDate: [{ required: true, message: '请选择开始时间', trigger: 'change' }],
  endDate: [{ required: true, message: '请选择结束时间', trigger: 'change' }]
}

const fetchSurveys = async () => {
  loading.value = true
  try {
    const params = {
      page: pagination.page,
      size: pagination.size,
      type: searchForm.type || undefined,
      status: searchForm.status || undefined
    }
    
    const response = await getPlatformSurveys(params)
    if (response.data && response.data.data) {
      const data = response.data.data as any
      surveyList.value = data.data || []
      pagination.total = data.total || 0
    }
  } catch (error) {
    ElMessage.error('获取调查列表失败')
    console.error('Error fetching surveys:', error)
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.page = 1
  fetchSurveys()
}

const handleReset = () => {
  searchForm.keyword = ''
  searchForm.type = ''
  searchForm.status = ''
  pagination.page = 1
  fetchSurveys()
}

const handleAdd = () => {
  currentSurvey.value = {
    type: 'satisfaction',
    status: 'draft',
    questions: [],
    rewardType: 'none'
  }
  dialogVisible.value = true
}

const handleEdit = async (row: PlatformSurvey) => {
  try {
    const response = await getPlatformSurvey(row.id)
    if (response.data && response.data.data) {
      currentSurvey.value = response.data.data
      dialogVisible.value = true
    }
  } catch (error) {
    ElMessage.error('获取调查详情失败')
  }
}

const handleDelete = async (row: PlatformSurvey) => {
  try {
    await ElMessageBox.confirm('确定要删除该调查吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    await deletePlatformSurvey(row.id)
    
    ElMessage.success('删除成功')
    fetchSurveys()
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败')
    }
  }
}

const handlePublish = async (row: PlatformSurvey) => {
  try {
    await ElMessageBox.confirm('确定要发布该调查吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消'
    })
    
    await publishSurvey(row.id)
    
    ElMessage.success('发布成功')
    fetchSurveys()
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error('发布失败')
    }
  }
}

const handlePause = async (row: PlatformSurvey) => {
  try {
    await pauseSurvey(row.id)
    ElMessage.success('已暂停调查')
    fetchSurveys()
  } catch (error) {
    ElMessage.error('暂停失败')
  }
}

const handleClose = async (row: PlatformSurvey) => {
  try {
    await ElMessageBox.confirm('确定要关闭该调查吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消'
    })
    
    await closeSurvey(row.id)
    
    ElMessage.success('关闭成功')
    fetchSurveys()
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error('关闭失败')
    }
  }
}

const handleViewResponses = async (row: PlatformSurvey) => {
  try {
    const response = await getSurveyResponses(row.id, { page: 1, size: 100 })
    if (response.data && response.data.data) {
      currentResponses.value = response.data.data.data || []
      responsesDialogVisible.value = true
    }
  } catch (error) {
    ElMessage.error('获取回复数据失败')
  }
}

const handleViewStats = async (row: PlatformSurvey) => {
  try {
    const response = await getSurveyStats(row.id)
    if (response.data && response.data.data) {
      currentStats.value = response.data.data
      statsDialogVisible.value = true
    }
  } catch (error) {
    ElMessage.error('获取统计数据失败')
  }
}

const handleGrantReward = (response: any) => {
  selectedResponse.value = response
  rewardDialogVisible.value = true
}

const handleSubmitReward = async () => {
  try {
    if (!selectedResponse.value || !currentSurvey.value.rewardType || !currentSurvey.value.rewardAmount) {
      ElMessage.warning('请选择奖励类型和金额')
      return
    }
    
    await grantReward(selectedResponse.value.id, {
      rewardType: currentSurvey.value.rewardType!,
      rewardAmount: Number(currentSurvey.value.rewardAmount)
    })
    
    ElMessage.success('奖励发放成功')
    rewardDialogVisible.value = false
  } catch (error) {
    ElMessage.error('奖励发放失败')
  }
}

const handleSubmit = async () => {
  try {
    await formRef.value.validate()
    
    const data: any = {
      title: currentSurvey.value.title,
      description: currentSurvey.value.description,
      type: currentSurvey.value.type,
      questions: currentSurvey.value.questions,
      startDate: currentSurvey.value.startDate,
      endDate: currentSurvey.value.endDate,
      status: currentSurvey.value.status,
      rewardType: currentSurvey.value.rewardType,
      rewardAmount: currentSurvey.value.rewardAmount ? Number(currentSurvey.value.rewardAmount) : undefined
    }
    
    if (currentSurvey.value.id) {
      await updatePlatformSurvey(currentSurvey.value.id, data)
    } else {
      await createPlatformSurvey(data)
    }
    
    ElMessage.success('保存成功')
    dialogVisible.value = false
    fetchSurveys()
  } catch (error: any) {
    if (error?.message !== 'validate') {
      ElMessage.error('保存失败')
    }
  }
}

const handlePageChange = (page: number) => {
  pagination.page = page
  fetchSurveys()
}

const handleSizeChange = (size: number) => {
  pagination.size = size
  pagination.page = 1
  fetchSurveys()
}

const getStatusTag = (status: string) => {
  const statusMap: Record<string, string> = {
    draft: 'info',
    active: 'success',
    paused: 'warning',
    closed: ''
  }
  const textMap: Record<string, string> = {
    draft: '草稿',
    active: '进行中',
    paused: '已暂停',
    closed: '已关闭'
  }
  return {
    type: statusMap[status] || 'info',
    text: textMap[status] || status
  }
}

const getTypeTag = (type: string) => {
  const typeMap: Record<string, string> = {
    satisfaction: '',
    feedback: 'success',
    research: 'warning',
    other: 'info'
  }
  const textMap: Record<string, string> = {
    satisfaction: '满意度调查',
    feedback: '意见反馈',
    research: '市场调研',
    other: '其他'
  }
  return {
    type: typeMap[type] || 'info',
    text: textMap[type] || type
  }
}

const addQuestion = () => {
  if (!currentSurvey.value.questions) {
    currentSurvey.value.questions = []
  }
  currentSurvey.value.questions.push({
    id: Date.now(),
    type: 'single_choice',
    question: '',
    options: [],
    required: false,
    order: currentSurvey.value.questions.length
  })
}

const removeQuestion = (index: number) => {
  currentSurvey.value.questions?.splice(index, 1)
}

const addOption = (question: SurveyQuestion) => {
  if (!question.options) {
    question.options = []
  }
  question.options.push('')
}

const removeOption = (question: SurveyQuestion, optionIndex: number) => {
  question.options?.splice(optionIndex, 1)
}

onMounted(() => {
  fetchSurveys()
})
</script>

<template>
  <div class="satisfaction-survey">
    <el-card shadow="hover">
      <template #header>
        <div class="card-header">
          <span class="page-title">满意度调查管理</span>
          <el-button type="primary" @click="handleAdd">
            <i class="fa fa-plus"></i> 创建调查
          </el-button>
        </div>
      </template>

      <div class="search-form">
        <el-form :inline="true" :model="searchForm">
          <el-form-item label="调查名称">
            <el-input
              v-model="searchForm.keyword"
              placeholder="请输入调查名称"
              clearable
              style="width: 200px"
            />
          </el-form-item>
          <el-form-item label="调查类型">
            <el-select v-model="searchForm.type" placeholder="请选择类型" clearable style="width: 150px">
              <el-option label="满意度调查" value="satisfaction" />
              <el-option label="意见反馈" value="feedback" />
              <el-option label="市场调研" value="research" />
              <el-option label="其他" value="other" />
            </el-select>
          </el-form-item>
          <el-form-item label="状态">
            <el-select v-model="searchForm.status" placeholder="请选择状态" clearable style="width: 120px">
              <el-option label="草稿" value="draft" />
              <el-option label="进行中" value="active" />
              <el-option label="已暂停" value="paused" />
              <el-option label="已关闭" value="closed" />
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleSearch">
              <i class="fa fa-search"></i> 搜索
            </el-button>
            <el-button @click="handleReset">
              <i class="fa fa-redo"></i> 重置
            </el-button>
          </el-form-item>
        </el-form>
      </div>

      <div class="survey-table" v-loading="loading">
        <el-table :data="surveyList" style="width: 100%">
          <el-table-column prop="id" label="调查 ID" width="80" />
          <el-table-column prop="title" label="调查名称" min-width="200" />
          <el-table-column label="类型" width="120">
            <template #default="{ row }">
              <el-tag :type="getTypeTag(row.type).type">
                {{ getTypeTag(row.type).text }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="状态" width="100">
            <template #default="{ row }">
              <el-tag :type="getStatusTag(row.status).type">
                {{ getStatusTag(row.status).text }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="currentParticipants" label="回复数" width="100" />
          <el-table-column label="平均评分" width="100">
            <template #default="{ row }">
              <el-rate v-model="row.averageScore" disabled v-if="row.averageScore" />
              <span v-else>-</span>
            </template>
          </el-table-column>
          <el-table-column prop="startDate" label="开始时间" width="160">
            <template #default="{ row }">
              {{ new Date(row.startDate).toLocaleString('zh-CN') }}
            </template>
          </el-table-column>
          <el-table-column prop="endDate" label="结束时间" width="160">
            <template #default="{ row }">
              {{ new Date(row.endDate).toLocaleString('zh-CN') }}
            </template>
          </el-table-column>
          <el-table-column label="操作" width="320" fixed="right">
            <template #default="{ row }">
              <el-button
                v-if="row.status === 'draft'"
                type="success"
                size="small"
                link
                @click="handlePublish(row)"
              >
                发布
              </el-button>
              <el-button
                v-if="row.status === 'active'"
                type="warning"
                size="small"
                link
                @click="handlePause(row)"
              >
                暂停
              </el-button>
              <el-button
                v-if="row.status === 'paused'"
                type="success"
                size="small"
                link
                @click="handlePublish(row)"
              >
                恢复
              </el-button>
              <el-button
                v-if="row.status !== 'closed'"
                type="info"
                size="small"
                link
                @click="handleClose(row)"
              >
                关闭
              </el-button>
              <el-button type="primary" size="small" link @click="handleEdit(row)">
                编辑
              </el-button>
              <el-button type="success" size="small" link @click="handleViewResponses(row)">
                回复
              </el-button>
              <el-button type="warning" size="small" link @click="handleViewStats(row)">
                统计
              </el-button>
              <el-button type="danger" size="small" link @click="handleDelete(row)">
                删除
              </el-button>
            </template>
          </el-table-column>
        </el-table>
        
        <div class="pagination">
          <el-pagination
            v-model:current-page="pagination.page"
            v-model:page-size="pagination.size"
            :page-sizes="[10, 20, 50, 100]"
            :total="pagination.total"
            layout="total, sizes, prev, pager, next, jumper"
            @size-change="handleSizeChange"
            @current-change="handlePageChange"
          />
        </div>
      </div>
    </el-card>

    <el-dialog
      v-model="dialogVisible"
      :title="currentSurvey.id ? '编辑调查' : '创建调查'"
      width="800px"
      :close-on-click-modal="false"
    >
      <el-form :model="currentSurvey" :rules="rules" ref="formRef" label-width="100px">
        <el-form-item label="调查名称" prop="title">
          <el-input v-model="currentSurvey.title" placeholder="请输入调查名称" />
        </el-form-item>
        <el-form-item label="调查描述" prop="description">
          <el-input
            v-model="currentSurvey.description"
            type="textarea"
            :rows="3"
            placeholder="请输入调查描述"
          />
        </el-form-item>
        <el-form-item label="调查类型" prop="type">
          <el-select v-model="currentSurvey.type" style="width: 100%">
            <el-option label="满意度调查" value="satisfaction" />
            <el-option label="意见反馈" value="feedback" />
            <el-option label="市场调研" value="research" />
            <el-option label="其他" value="other" />
          </el-select>
        </el-form-item>
        <el-form-item label="奖励设置" prop="rewardType">
          <el-select v-model="currentSurvey.rewardType" style="width: 150px">
            <el-option label="无奖励" value="none" />
            <el-option label="积分" value="points" />
            <el-option label="优惠券" value="coupon" />
          </el-select>
          <el-input-number
            v-if="currentSurvey.rewardType && currentSurvey.rewardType !== 'none'"
            v-model="currentSurvey.rewardAmount"
            :min="0"
            :precision="2"
            placeholder="奖励金额"
            style="width: 150px; margin-left: 10px"
          />
        </el-form-item>
        <el-form-item label="开始时间" prop="startDate">
          <el-date-picker
            v-model="currentSurvey.startDate"
            type="datetime"
            placeholder="选择开始时间"
            style="width: 100%"
            value-format="YYYY-MM-DD HH:mm:ss"
          />
        </el-form-item>
        <el-form-item label="结束时间" prop="endDate">
          <el-date-picker
            v-model="currentSurvey.endDate"
            type="datetime"
            placeholder="选择结束时间"
            style="width: 100%"
            value-format="YYYY-MM-DD HH:mm:ss"
          />
        </el-form-item>
        
        <el-divider>问题配置</el-divider>
        
        <div class="questions-config">
          <div v-for="(question, qIndex) in currentSurvey.questions" :key="question.id" class="question-item">
            <el-card shadow="hover" class="question-card">
              <div class="question-header">
                <span class="question-title">问题 {{ qIndex + 1 }}</span>
                <el-button type="danger" size="small" link @click="removeQuestion(qIndex)">
                  <i class="fa fa-trash"></i> 删除
                </el-button>
              </div>
              
              <el-form :model="question" label-width="80px">
                <el-form-item label="问题类型">
                  <el-select v-model="question.type" style="width: 100%">
                    <el-option
                      v-for="type in questionTypes"
                      :key="type.value"
                      :label="type.label"
                      :value="type.value"
                    />
                  </el-select>
                </el-form-item>
                
                <el-form-item label="问题内容">
                  <el-input
                    v-model="question.question"
                    type="textarea"
                    :rows="2"
                    placeholder="请输入问题内容"
                  />
                </el-form-item>
                
                <el-form-item label="是否必填">
                  <el-switch v-model="question.required" />
                </el-form-item>
                
                <el-form-item
                  v-if="['single_choice', 'multiple_choice', 'scale'].includes(question.type)"
                  label="选项列表"
                >
                  <div v-for="(option, oIndex) in question.options" :key="oIndex" class="option-item">
                    <el-input
                      v-model="question.options[oIndex]"
                      placeholder="请输入选项内容"
                      style="width: calc(100% - 60px)"
                    />
                    <el-button
                      type="danger"
                      size="small"
                      link
                      @click="removeOption(question, oIndex)"
                      style="margin-left: 10px"
                    >
                      <i class="fa fa-trash"></i>
                    </el-button>
                  </div>
                  <el-button type="primary" size="small" @click="addOption(question)" style="margin-top: 10px">
                    <i class="fa fa-plus"></i> 添加选项
                  </el-button>
                </el-form-item>
              </el-form>
            </el-card>
          </div>
          
          <el-button type="primary" @click="addQuestion" style="width: 100%; margin-top: 10px">
            <i class="fa fa-plus"></i> 添加问题
          </el-button>
        </div>
      </el-form>
      
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="responsesDialogVisible" title="调查回复" width="800px">
      <el-table :data="currentResponses" style="width: 100%">
        <el-table-column prop="username" label="用户" width="120" />
        <el-table-column label="评分" width="100">
          <template #default="{ row }">
            <el-rate v-model="row.score" disabled v-if="row.score" />
            <span v-else>-</span>
          </template>
        </el-table-column>
        <el-table-column prop="createdAt" label="回复时间" width="160">
          <template #default="{ row }">
            {{ new Date(row.createdAt).toLocaleString('zh-CN') }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="120">
          <template #default="{ row }">
            <el-button type="primary" size="small" link @click="handleGrantReward(row)">
              发放奖励
            </el-button>
          </template>
        </el-table-column>
      </el-table>
      <template #footer>
        <el-button @click="responsesDialogVisible = false">关闭</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="statsDialogVisible" title="调查统计" width="600px">
      <div v-if="currentStats" class="stats-content">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="总参与人数">{{ currentStats.totalParticipants }}</el-descriptions-item>
          <el-descriptions-item label="完成率">
            {{ (currentStats.completionRate * 100).toFixed(2) }}%
          </el-descriptions-item>
          <el-descriptions-item label="平均评分" v-if="currentStats.averageScore">
            {{ currentStats.averageScore.toFixed(2) }}
          </el-descriptions-item>
        </el-descriptions>
        
        <el-divider>问题统计</el-divider>
        
        <div v-for="stat in currentStats.questionStats" :key="stat.questionId" class="question-stat">
          <div class="stat-question">{{ stat.question }}</div>
          <div v-for="answer in stat.answers" :key="answer.option" class="stat-answer">
            <el-progress
              :percentage="answer.percentage * 100"
              :format="() => `${answer.option}: ${answer.count} (${answer.percentage.toFixed(2)}%)`"
            />
          </div>
        </div>
      </div>
      <template #footer>
        <el-button @click="statsDialogVisible = false">关闭</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="rewardDialogVisible" title="发放奖励" width="400px">
      <el-form :model="currentSurvey" label-width="100px">
        <el-form-item label="奖励类型">
          <el-select v-model="currentSurvey.rewardType" style="width: 100%">
            <el-option label="积分" value="points" />
            <el-option label="优惠券" value="coupon" />
          </el-select>
        </el-form-item>
        <el-form-item label="奖励数量">
          <el-input-number
            v-model="currentSurvey.rewardAmount"
            :min="0"
            :precision="2"
            style="width: 100%"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="rewardDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmitReward">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.satisfaction-survey {
  min-height: 100%;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.page-title {
  font-size: 18px;
  font-weight: bold;
  color: #333;
}

.search-form {
  margin-bottom: 20px;
}

.survey-table {
  margin-top: 20px;
}

.pagination {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

.questions-config {
  margin-top: 20px;
}

.question-item {
  margin-bottom: 15px;
}

.question-card {
  border-radius: 8px;
}

.question-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
}

.question-title {
  font-size: 16px;
  font-weight: bold;
  color: #333;
}

.option-item {
  display: flex;
  align-items: center;
  margin-bottom: 10px;
}

.stats-content {
  padding: 10px 0;
}

.question-stat {
  margin-bottom: 20px;
}

.stat-question {
  font-size: 14px;
  font-weight: bold;
  color: #333;
  margin-bottom: 10px;
}

.stat-answer {
  margin-bottom: 10px;
}
</style>

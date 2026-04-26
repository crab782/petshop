<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import {
  ElCard, ElTable, ElTableColumn, ElButton, ElForm, ElFormItem, ElInput,
  ElMessage, ElPagination, ElSelect, ElOption, ElTag, ElDialog,
  ElRow, ElCol, ElSpace, ElEmpty, ElRate, ElProgress, ElDescriptions,
  ElDescriptionsItem, ElTabs, ElTabPane
} from 'element-plus'
import {
  Plus, Search, Refresh, View, Delete, Edit, Download
} from '@element-plus/icons-vue'
import {
  getServiceSurveys, createSurvey, getSurveyStats, type ServiceSurvey, type ServiceSurveyListParams,
  type SurveyQuestion, type SurveyStats
} from '@/api/crm'
import { useAsync } from '@/composables/useAsync'
import { usePagination } from '@/composables/usePagination'

const router = useRouter()

const surveys = ref<ServiceSurvey[]>([])
const dialogVisible = ref(false)
const statsDialogVisible = ref(false)
const selectedSurvey = ref<ServiceSurvey | null>(null)
const surveyStats = ref<SurveyStats | null>(null)

const queryParams = ref<ServiceSurveyListParams>({
  page: 1,
  pageSize: 10,
  keyword: '',
  type: undefined,
  status: undefined
})

const { loading, error, execute } = useAsync(getServiceSurveys)
const pagination = usePagination(1, 10)

const surveyForm = ref<Partial<ServiceSurvey>>({
  title: '',
  description: '',
  type: 'service',
  questions: [],
  status: 'draft'
})

const questionForm = ref<Partial<SurveyQuestion>>({
  type: 'rating',
  content: '',
  required: true,
  sort: 0
})

const statusMap: Record<string, { text: string; type: 'primary' | 'success' | 'warning' | 'info' }> = {
  draft: { text: '草稿', type: 'info' },
  active: { text: '进行中', type: 'success' },
  ended: { text: '已结束', type: 'warning' }
}

const typeMap: Record<string, { text: string; type: 'primary' | 'success' | 'warning' }> = {
  service: { text: '服务调查', type: 'primary' },
  product: { text: '商品调查', type: 'success' },
  overall: { text: '总体调查', type: 'warning' }
}

const fetchSurveys = async () => {
  const params: ServiceSurveyListParams = {
    page: pagination.page.value - 1,
    pageSize: pagination.pageSize.value,
    keyword: queryParams.value.keyword || undefined,
    type: queryParams.value.type,
    status: queryParams.value.status
  }

  const result = await execute(params)
  if (result) {
    surveys.value = result.data || []
    pagination.setTotal(result.total || 0)
  }

  if (error.value) {
    ElMessage.error('获取调查列表失败')
  }
}

const handleSearch = () => {
  pagination.firstPage()
  fetchSurveys()
}

const handleReset = () => {
  queryParams.value = {
    page: 1,
    pageSize: 10,
    keyword: '',
    type: undefined,
    status: undefined
  }
  pagination.reset()
  fetchSurveys()
}

const handlePageChange = (page: number) => {
  pagination.setPage(page)
  fetchSurveys()
}

const handleSizeChange = (size: number) => {
  pagination.setPageSize(size)
  fetchSurveys()
}

const handleView = (row: ServiceSurvey) => {
  router.push(`/merchant/crm/service/surveys/${row.id}`)
}

const handleStats = async (row: ServiceSurvey) => {
  try {
    const stats = await getSurveyStats(row.id)
    surveyStats.value = stats
    selectedSurvey.value = row
    statsDialogVisible.value = true
  } catch (error) {
    ElMessage.error('获取统计信息失败')
  }
}

const handleCreate = () => {
  surveyForm.value = {
    title: '',
    description: '',
    type: 'service',
    questions: [],
    status: 'draft'
  }
  dialogVisible.value = true
}

const handleAddQuestion = () => {
  if (!surveyForm.value.questions) {
    surveyForm.value.questions = []
  }
  surveyForm.value.questions.push({
    id: Date.now(),
    type: 'rating',
    content: '',
    required: true,
    sort: surveyForm.value.questions.length
  })
}

const handleRemoveQuestion = (index: number) => {
  surveyForm.value.questions?.splice(index, 1)
}

const handleSubmit = async () => {
  if (!surveyForm.value.title) {
    ElMessage.warning('请输入调查标题')
    return
  }

  if (!surveyForm.value.questions?.length) {
    ElMessage.warning('请至少添加一个问题')
    return
  }

  try {
    await createSurvey(surveyForm.value as ServiceSurvey)
    ElMessage.success('创建成功')
    dialogVisible.value = false
    fetchSurveys()
  } catch (error) {
    ElMessage.error('创建失败')
  }
}

const formatDateTime = (dateStr: string) => {
  return new Date(dateStr).toLocaleString('zh-CN')
}

onMounted(() => {
  fetchSurveys()
})
</script>

<template>
  <div class="service-surveys-page">
    <el-card shadow="hover" class="title-card">
      <template #header>
        <div class="card-header">
          <span class="page-title">满意度调查</span>
          <el-button type="primary" :icon="Plus" @click="handleCreate">
            创建调查
          </el-button>
        </div>
      </template>
    </el-card>

    <el-card shadow="hover" class="filter-card">
      <el-form :model="queryParams" inline>
        <el-form-item label="关键字">
          <el-input
            v-model="queryParams.keyword"
            placeholder="调查名称"
            clearable
            style="width: 200px"
          />
        </el-form-item>
        <el-form-item label="调查类型">
          <el-select v-model="queryParams.type" placeholder="全部" clearable style="width: 120px">
            <el-option label="服务调查" value="service" />
            <el-option label="商品调查" value="product" />
            <el-option label="总体调查" value="overall" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="queryParams.status" placeholder="全部" clearable style="width: 100px">
            <el-option label="草稿" value="draft" />
            <el-option label="进行中" value="active" />
            <el-option label="已结束" value="ended" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-space>
            <el-button type="primary" :icon="Search" @click="handleSearch">查询</el-button>
            <el-button :icon="Refresh" @click="handleReset">重置</el-button>
          </el-space>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card shadow="hover" class="table-card" v-loading="loading">
      <el-table :data="surveys" stripe border>
        <el-table-column prop="id" label="调查 ID" width="80" />
        <el-table-column prop="title" label="调查名称" min-width="200" show-overflow-tooltip />
        <el-table-column prop="type" label="类型" width="100">
          <template #default="{ row }">
            <el-tag :type="typeMap[row.type]?.type">
              {{ typeMap[row.type]?.text }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="statusMap[row.status]?.type">
              {{ statusMap[row.status]?.text }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="responseCount" label="回收数" width="80" />
        <el-table-column prop="avgSatisfaction" label="平均评分" width="100">
          <template #default="{ row }">
            <span v-if="row.avgSatisfaction">{{ row.avgSatisfaction.toFixed(1) }}分</span>
            <span v-else>-</span>
          </template>
        </el-table-column>
        <el-table-column prop="startTime" label="开始时间" width="160" />
        <el-table-column prop="endTime" label="结束时间" width="160" />
        <el-table-column label="操作" width="220" fixed="right">
          <template #default="{ row }">
            <el-space>
              <el-button
                type="primary"
                size="small"
                :icon="View"
                @click="handleView(row)"
              >
                详情
              </el-button>
              <el-button
                type="success"
                size="small"
                :icon="Download"
                @click="handleStats(row)"
              >
                统计
              </el-button>
            </el-space>
          </template>
        </el-table-column>
      </el-table>

      <el-pagination
        v-model:current-page="pagination.page.value"
        v-model:page-size="pagination.pageSize.value"
        :total="pagination.total.value"
        :page-sizes="[10, 20, 50, 100]"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="handleSizeChange"
        @current-change="handlePageChange"
        class="pagination"
      />
    </el-card>

    <el-dialog
      v-model="dialogVisible"
      title="创建调查"
      width="800px"
    >
      <el-form :model="surveyForm" label-width="100px">
        <el-form-item label="调查标题" required>
          <el-input v-model="surveyForm.title" placeholder="请输入调查标题" />
        </el-form-item>
        <el-form-item label="调查描述">
          <el-input
            v-model="surveyForm.description"
            type="textarea"
            :rows="3"
            placeholder="请输入调查描述"
          />
        </el-form-item>
        <el-form-item label="调查类型" required>
          <el-select v-model="surveyForm.type" style="width: 100%">
            <el-option label="服务调查" value="service" />
            <el-option label="商品调查" value="product" />
            <el-option label="总体调查" value="overall" />
          </el-select>
        </el-form-item>
        <el-form-item label="问题列表" required>
          <el-button type="primary" size="small" @click="handleAddQuestion">
            添加问题
          </el-button>
          <div class="questions-list">
            <div
              v-for="(question, index) in surveyForm.questions"
              :key="question.id"
              class="question-item"
            >
              <el-form :model="question" label-width="80px" inline>
                <el-form-item label="问题类型">
                  <el-select v-model="question.type" size="small">
                    <el-option label="评分题" value="rating" />
                    <el-option label="选择题" value="choice" />
                    <el-option label="文本题" value="text" />
                  </el-select>
                </el-form-item>
                <el-form-item label="问题内容" required>
                  <el-input
                    v-model="question.content"
                    size="small"
                    placeholder="请输入问题"
                    style="width: 400px"
                  />
                </el-form-item>
                <el-form-item label="必填">
                  <el-switch v-model="question.required" />
                </el-form-item>
                <el-form-item>
                  <el-button
                    type="danger"
                    size="small"
                    :icon="Delete"
                    @click="handleRemoveQuestion(index)"
                  />
                </el-form-item>
              </el-form>
            </div>
          </div>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>

    <el-dialog
      v-model="statsDialogVisible"
      title="调查统计"
      width="800px"
    >
      <div v-if="surveyStats && selectedSurvey">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="调查名称">{{ selectedSurvey.title }}</el-descriptions-item>
          <el-descriptions-item label="回收数量">{{ surveyStats.totalResponses }}</el-descriptions-item>
          <el-descriptions-item label="平均满意度">
            <el-rate v-model="surveyStats.avgSatisfaction" disabled />
          </el-descriptions-item>
        </el-descriptions>

        <el-divider>满意度分布</el-divider>
        <div class="satisfaction-distribution">
          <div
            v-for="item in surveyStats.satisfactionDistribution"
            :key="item.rating"
            class="distribution-item"
          >
            <span class="rating-label">{{ item.rating }}星</span>
            <el-progress
              :percentage="item.percentage"
              :color="item.rating >= 4 ? '#67C23A' : item.rating >= 3 ? '#E6A23C' : '#F56C6C'"
            />
            <span class="count-label">{{ item.count }}人 ({{ item.percentage }}%)</span>
          </div>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<style scoped>
.service-surveys-page {
  padding: 20px;
}

.title-card {
  margin-bottom: 16px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.page-title {
  font-size: 18px;
  font-weight: bold;
}

.filter-card {
  margin-bottom: 16px;
}

.table-card {
  min-height: 500px;
}

.pagination {
  margin-top: 20px;
  justify-content: flex-end;
}

.questions-list {
  margin-top: 12px;
  border: 1px solid #e0e0e0;
  border-radius: 4px;
  padding: 12px;
}

.question-item {
  border-bottom: 1px solid #e0e0e0;
  padding: 12px 0;
}

.question-item:last-child {
  border-bottom: none;
}

.satisfaction-distribution {
  margin-top: 20px;
}

.distribution-item {
  display: flex;
  align-items: center;
  margin-bottom: 12px;
}

.rating-label {
  width: 50px;
  text-align: right;
  margin-right: 12px;
  font-weight: bold;
}

.count-label {
  width: 150px;
  margin-left: 12px;
  text-align: right;
  color: #909399;
}
</style>

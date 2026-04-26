<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import {
  ElTable,
  ElTableColumn,
  ElButton,
  ElTag,
  ElCard,
  ElPagination,
  ElEmpty,
  ElInput,
  ElSelect,
  ElOption,
  ElMessage,
  ElDialog,
  ElForm,
  ElFormItem,
  ElRate,
  ElIcon,
  ElStatistic,
  ElRow,
  ElCol,
  ElTabs,
  ElTabPane
} from 'element-plus'
import {
  Search,
  Refresh,
  Star,
  ChatDotRound,
  Check,
  Close
} from '@element-plus/icons-vue'
import { getServiceRecords, addServiceFeedback } from '@/api/pms/serviceRecord'
import dayjs from 'dayjs'

interface FeedbackItem {
  id: number
  recordId: number
  userId: number
  userName: string
  serviceName: string
  rating: number
  content: string
  type: 'positive' | 'neutral' | 'negative'
  isImportant: boolean
  responded: boolean
  responseContent?: string
  createdAt: string
}

const feedbacks = ref<FeedbackItem[]>([])
const loading = ref(false)
const replyDialogVisible = ref(false)
const currentFeedback = ref<FeedbackItem | null>(null)
const replyContent = ref('')

const searchKeyword = ref('')
const filterType = ref('all')

const page = ref(1)
const pageSize = ref(10)

const typeOptions = [
  { value: 'all', label: '全部' },
  { value: 'positive', label: '好评' },
  { value: 'neutral', label: '中评' },
  { value: 'negative', label: '差评' }
]

const filteredFeedbacks = computed(() => {
  let result = feedbacks.value

  if (searchKeyword.value) {
    const keyword = searchKeyword.value.toLowerCase()
    result = result.filter(item =>
      item.userName.toLowerCase().includes(keyword) ||
      item.serviceName.toLowerCase().includes(keyword) ||
      item.content.toLowerCase().includes(keyword)
    )
  }

  if (filterType.value !== 'all') {
    result = result.filter(item => item.type === filterType.value)
  }

  return result
})

const paginatedFeedbacks = computed(() => {
  const start = (page.value - 1) * pageSize.value
  const end = start + pageSize.value
  return filteredFeedbacks.value.slice(start, end)
})

const totalCount = computed(() => filteredFeedbacks.value.length)

const stats = computed(() => {
  const total = feedbacks.value.length
  const positive = feedbacks.value.filter(f => f.type === 'positive').length
  const neutral = feedbacks.value.filter(f => f.type === 'neutral').length
  const negative = feedbacks.value.filter(f => f.type === 'negative').length
  const avgRating = total > 0
    ? feedbacks.value.reduce((sum, f) => sum + f.rating, 0) / total
    : 0
  const responded = feedbacks.value.filter(f => f.responded).length

  return {
    total,
    positive,
    neutral,
    negative,
    avgRating: avgRating.toFixed(1),
    responded,
    responseRate: total > 0 ? ((responded / total) * 100).toFixed(1) : '0'
  }
})

const getTypeTag = (type: string) => {
  const map: Record<string, { type: 'success' | 'warning' | 'danger'; text: string }> = {
    positive: { type: 'success', text: '好评' },
    neutral: { type: 'warning', text: '中评' },
    negative: { type: 'danger', text: '差评' }
  }
  return map[type] || { type: 'info', text: '未知' }
}

const getRatingType = (rating: number): 'positive' | 'neutral' | 'negative' => {
  if (rating >= 4) return 'positive'
  if (rating >= 3) return 'neutral'
  return 'negative'
}

const fetchFeedbacks = async () => {
  loading.value = true
  try {
    const res = await getServiceRecords({
      page: 0,
      size: 1000,
      sortBy: 'createdAt',
      sortDir: 'desc'
    })

    if (res && res.list) {
      feedbacks.value = res.list
        .filter((r: any) => r.customerSatisfaction || r.serviceResult)
        .map((r: any) => ({
          id: r.id,
          recordId: r.id,
          userId: r.userId || 0,
          userName: r.userName || '匿名用户',
          serviceName: r.serviceItemName || '-',
          rating: r.customerSatisfaction || 5,
          content: r.serviceResult || '暂无评价内容',
          type: getRatingType(r.customerSatisfaction || 5),
          isImportant: (r.customerSatisfaction || 5) < 3,
          responded: false,
          createdAt: r.createdAt
        }))
    } else {
      feedbacks.value = []
    }
  } catch (error) {
    console.error('获取服务反馈失败:', error)
    ElMessage.error('获取服务反馈失败，请稍后重试')
    feedbacks.value = []
  } finally {
    loading.value = false
  }
}

const handleReply = (row: FeedbackItem) => {
  currentFeedback.value = row
  replyContent.value = ''
  replyDialogVisible.value = true
}

const submitReply = async () => {
  if (!currentFeedback.value) return
  if (!replyContent.value.trim()) {
    ElMessage.warning('请填写回复内容')
    return
  }

  try {
    await addServiceFeedback(currentFeedback.value.recordId, {
      content: replyContent.value,
      feedbackType: 'response'
    })

    const feedback = feedbacks.value.find(f => f.id === currentFeedback.value?.id)
    if (feedback) {
      feedback.responded = true
      feedback.responseContent = replyContent.value
    }

    ElMessage.success('回复成功')
    replyDialogVisible.value = false
    currentFeedback.value = null
    replyContent.value = ''
  } catch (error) {
    console.error('回复失败:', error)
    ElMessage.error('回复失败，请稍后重试')
  }
}

const toggleImportant = (row: FeedbackItem) => {
  row.isImportant = !row.isImportant
  ElMessage.success(row.isImportant ? '已标记为重要' : '已取消重要标记')
}

const handlePageChange = (newPage: number) => {
  page.value = newPage
}

const handleSizeChange = (newSize: number) => {
  pageSize.value = newSize
  page.value = 1
}

const resetFilters = () => {
  searchKeyword.value = ''
  filterType.value = 'all'
  page.value = 1
}

onMounted(() => {
  fetchFeedbacks()
})
</script>

<template>
  <div class="service-feedback">
    <el-card shadow="hover" class="stats-card">
      <el-row :gutter="20">
        <el-col :span="4">
          <el-statistic title="反馈总数" :value="stats.total">
            <template #prefix>
              <el-icon><ChatDotRound /></el-icon>
            </template>
          </el-statistic>
        </el-col>
        <el-col :span="4">
          <el-statistic title="好评数" :value="stats.positive">
            <template #prefix>
              <el-icon style="color: #67c23a"><Star /></el-icon>
            </template>
          </el-statistic>
        </el-col>
        <el-col :span="4">
          <el-statistic title="中评数" :value="stats.neutral">
            <template #prefix>
              <el-icon style="color: #e6a23c"><Star /></el-icon>
            </template>
          </el-statistic>
        </el-col>
        <el-col :span="4">
          <el-statistic title="差评数" :value="stats.negative">
            <template #prefix>
              <el-icon style="color: #f56c6c"><Star /></el-icon>
            </template>
          </el-statistic>
        </el-col>
        <el-col :span="4">
          <el-statistic title="好评率" :value="`${stats.positive > 0 ? ((stats.positive / stats.total) * 100).toFixed(1) : 0}%`">
            <template #prefix>
              <el-icon><Check /></el-icon>
            </template>
          </el-statistic>
        </el-col>
        <el-col :span="4">
          <el-statistic title="平均分" :value="stats.avgRating">
            <template #prefix>
              <el-icon><Star /></el-icon>
            </template>
          </el-statistic>
        </el-col>
      </el-row>
    </el-card>

    <el-card shadow="hover" class="feedback-card">
      <template #header>
        <div class="card-header">
          <span class="card-title">服务反馈管理</span>
          <el-button type="primary" :icon="Refresh" @click="fetchFeedbacks">刷新</el-button>
        </div>
      </template>

      <el-tabs v-model="filterType">
        <el-tab-pane
          v-for="tab in typeOptions"
          :key="tab.value"
          :label="tab.label"
          :name="tab.value"
        />
      </el-tabs>

      <div class="search-bar">
        <el-input
          v-model="searchKeyword"
          placeholder="搜索用户/服务/反馈内容"
          style="width: 200px"
          clearable
          @keyup.enter="page = 1"
        >
          <template #prefix>
            <el-icon><Search /></el-icon>
          </template>
        </el-input>
        <el-button @click="resetFilters">重置</el-button>
      </div>

      <el-table :data="paginatedFeedbacks" v-loading="loading" style="width: 100%">
        <el-table-column label="重要" width="60" align="center">
          <template #default="{ row }">
            <el-icon
              v-if="row.isImportant"
              style="color: #f56c6c; cursor: pointer"
              @click="toggleImportant(row)"
            >
              <Star />
            </el-icon>
            <el-icon
              v-else
              style="color: #dcdfe6; cursor: pointer"
              @click="toggleImportant(row)"
            >
              <Star />
            </el-icon>
          </template>
        </el-table-column>
        <el-table-column prop="userName" label="用户名称" width="120" />
        <el-table-column prop="serviceName" label="服务名称" min-width="150" />
        <el-table-column label="评分" width="120">
          <template #default="{ row }">
            <el-rate v-model="row.rating" disabled show-score text-color="#ff9900" />
          </template>
        </el-table-column>
        <el-table-column label="反馈类型" width="80">
          <template #default="{ row }">
            <el-tag :type="getTypeTag(row.type).type" size="small">
              {{ getTypeTag(row.type).text }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="content" label="反馈内容" min-width="300" show-overflow-tooltip />
        <el-table-column label="回复状态" width="100">
          <template #default="{ row }">
            <el-tag v-if="row.responded" type="success" size="small">已回复</el-tag>
            <el-tag v-else type="info" size="small">待回复</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="反馈时间" width="160">
          <template #default="{ row }">
            {{ row.createdAt ? dayjs(row.createdAt).format('YYYY-MM-DD HH:mm') : '-' }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="120" fixed="right">
          <template #default="{ row }">
            <el-button
              type="primary"
              size="small"
              link
              @click="handleReply(row)"
            >
              {{ row.responded ? '追加回复' : '回复' }}
            </el-button>
          </template>
        </el-table-column>
        <template #empty>
          <el-empty description="暂无服务反馈数据" />
        </template>
      </el-table>

      <div class="pagination-wrapper">
        <el-pagination
          v-model:current-page="page"
          v-model:page-size="pageSize"
          :page-sizes="[10, 20, 50]"
          :total="totalCount"
          layout="total, sizes, prev, pager, next, jumper"
          @current-change="handlePageChange"
          @size-change="handleSizeChange"
        />
      </div>
    </el-card>

    <el-dialog
      v-model="replyDialogVisible"
      :title="currentFeedback?.responded ? '追加回复' : '回复反馈'"
      width="600px"
    >
      <div v-if="currentFeedback" class="reply-dialog">
        <div class="feedback-info">
          <p><strong>用户:</strong> {{ currentFeedback.userName }}</p>
          <p><strong>服务:</strong> {{ currentFeedback.serviceName }}</p>
          <p><strong>评分:</strong> <el-rate v-model="currentFeedback.rating" disabled /></p>
          <p><strong>反馈内容:</strong></p>
          <p class="feedback-content">{{ currentFeedback.content }}</p>
          <div v-if="currentFeedback.responseContent" class="response-info">
            <p><strong>已回复:</strong></p>
            <p class="response-content">{{ currentFeedback.responseContent }}</p>
          </div>
        </div>

        <el-form label-width="80px">
          <el-form-item label="回复内容" required>
            <el-input
              v-model="replyContent"
              type="textarea"
              :rows="4"
              placeholder="请输入回复内容"
            />
          </el-form-item>
        </el-form>
      </div>
      <template #footer>
        <el-button @click="replyDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitReply">提交回复</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.service-feedback {
  padding: 0;
}

.stats-card {
  border-radius: 12px;
  margin-bottom: 16px;
}

.feedback-card {
  border-radius: 12px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-title {
  font-size: 18px;
  font-weight: 600;
  color: #303133;
}

.search-bar {
  display: flex;
  gap: 12px;
  margin-bottom: 16px;
}

.pagination-wrapper {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
}

.reply-dialog {
  max-height: 500px;
  overflow-y: auto;
}

.feedback-info {
  background: #f5f7fa;
  padding: 16px;
  border-radius: 8px;
  margin-bottom: 16px;
}

.feedback-info p {
  margin: 8px 0;
  color: #606266;
}

.feedback-content {
  background: #fff;
  padding: 12px;
  border-radius: 4px;
  margin: 8px 0;
  border-left: 3px solid #409eff;
}

.response-info {
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid #e4e7ed;
}

.response-content {
  background: #fff;
  padding: 12px;
  border-radius: 4px;
  margin: 8px 0;
  border-left: 3px solid #67c23a;
}

:deep(.el-statistic__head) {
  font-size: 14px;
  color: #909399;
}

:deep(.el-statistic__content) {
  font-size: 24px;
  font-weight: 600;
}

:deep(.el-rate) {
  display: inline-flex;
}
</style>

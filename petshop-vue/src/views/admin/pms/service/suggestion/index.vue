<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  getImprovementSuggestions,
  getImprovementSuggestionDetail,
  handleImprovementSuggestion,
  getImprovementSuggestionStatistics,
  type ImprovementSuggestion,
  type SuggestionHandleRequest
} from '@/api/pms/service-control'
import { usePagination } from '@/composables/usePagination'
import {
  Search,
  Refresh,
  View,
  Star,
  Check,
  Close,
  Edit,
  PieChart,
  TrendCharts
} from '@element-plus/icons-vue'

const loading = ref(false)
const suggestionList = ref<ImprovementSuggestion[]>([])
const searchQuery = ref('')

const { page, pageSize, total, setPage, setPageSize, setTotal } = usePagination(1, 10)

const statusFilter = ref('')
const priorityFilter = ref('')
const typeFilter = ref('')

const dialogVisible = ref(false)
const handleDialogVisible = ref(false)
const currentSuggestion = ref<ImprovementSuggestion | null>(null)
const submitting = ref(false)

const handleForm = ref<SuggestionHandleRequest>({
  status: 'reviewing',
  handleResult: ''
})

const formRef = ref()

const statistics = ref({
  totalCount: 0,
  pendingCount: 0,
  reviewingCount: 0,
  adoptedCount: 0,
  rejectedCount: 0,
  adoptionRate: 0
})

const filteredList = computed(() => {
  let result = suggestionList.value

  if (statusFilter.value) {
    result = result.filter(item => item.status === statusFilter.value)
  }

  if (priorityFilter.value) {
    result = result.filter(item => item.priority === priorityFilter.value)
  }

  if (typeFilter.value) {
    result = result.filter(item => item.suggestionType === typeFilter.value)
  }

  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    result = result.filter(
      item =>
        item.title?.toLowerCase().includes(query) ||
        item.content?.toLowerCase().includes(query) ||
        item.sourceName?.toLowerCase().includes(query)
    )
  }

  return result
})

const paginatedList = computed(() => {
  const start = (page.value - 1) * pageSize.value
  const end = start + pageSize.value
  return filteredList.value.slice(start, end)
})

const handleSearch = () => {
  setPage(1)
  setTotal(filteredList.value.length)
}

const handleReset = () => {
  searchQuery.value = ''
  statusFilter.value = ''
  priorityFilter.value = ''
  typeFilter.value = ''
  loadSuggestions()
}

const handleViewDetail = async (suggestion: ImprovementSuggestion) => {
  try {
    const res = await getImprovementSuggestionDetail(suggestion.id)
    if (res.code === 200 && res.data) {
      currentSuggestion.value = res.data
      dialogVisible.value = true
    }
  } catch (error) {
    ElMessage.error('获取建议详情失败')
    console.error('Error getting suggestion detail:', error)
  }
}

const handleProcess = (suggestion: ImprovementSuggestion) => {
  currentSuggestion.value = suggestion
  handleForm.value = {
    status: 'reviewing',
    handleResult: ''
  }
  handleDialogVisible.value = true
}

const handleSubmitHandle = async () => {
  if (!currentSuggestion.value) return

  try {
    await formRef.value.validate()

    submitting.value = true
    const res = await handleImprovementSuggestion(currentSuggestion.value.id, handleForm.value)
    
    if (res.code === 200) {
      ElMessage.success('处理成功')
      handleDialogVisible.value = false
      loadSuggestions()
    }
  } catch (error: any) {
    if (error.message !== 'cancel') {
      ElMessage.error('处理失败')
      console.error('Error handling suggestion:', error)
    }
  } finally {
    submitting.value = false
  }
}

const loadSuggestions = async () => {
  loading.value = true
  try {
    const params: any = {
      status: statusFilter.value || undefined,
      priority: priorityFilter.value || undefined,
      suggestionType: typeFilter.value || undefined,
      page: page.value,
      pageSize: pageSize.value
    }

    const res = await getImprovementSuggestions(params)
    if (res.code === 200 && res.data) {
      suggestionList.value = res.data
      setTotal(res.data.length)
    }

    loadStatistics()
  } catch (error) {
    ElMessage.error('加载优化建议失败')
    console.error('Error loading suggestions:', error)
  } finally {
    loading.value = false
  }
}

const loadStatistics = async () => {
  try {
    const res = await getImprovementSuggestionStatistics({})
    if (res.code === 200 && res.data) {
      statistics.value = res.data
    }
  } catch (error) {
    console.error('Error loading statistics:', error)
  }
}

const getStatusTagType = (status: string) => {
  const types: Record<string, string> = {
    pending: 'info',
    reviewing: 'warning',
    adopted: 'success',
    rejected: 'danger'
  }
  return types[status] || 'info'
}

const getStatusText = (status: string) => {
  const texts: Record<string, string> = {
    pending: '待审核',
    reviewing: '审核中',
    adopted: '已采纳',
    rejected: '已拒绝'
  }
  return texts[status] || status
}

const getPriorityTagType = (priority: string) => {
  const types: Record<string, string> = {
    low: 'info',
    medium: 'warning',
    high: 'danger'
  }
  return types[priority] || 'info'
}

const getPriorityText = (priority: string) => {
  const texts: Record<string, string> = {
    low: '低优先级',
    medium: '中优先级',
    high: '高优先级'
  }
  return texts[priority] || priority
}

const getTypeText = (type: string) => {
  const texts: Record<string, string> = {
    service: '服务优化',
    process: '流程优化',
    product: '产品优化',
    other: '其他'
  }
  return texts[type] || type
}

const getSourceText = (source: string) => {
  const texts: Record<string, string> = {
    system: '系统自动',
    user: '用户提交',
    merchant: '商家提交',
    admin: '管理员提交'
  }
  return texts[source] || source
}

onMounted(() => {
  loadSuggestions()
})
</script>

<template>
  <div class="suggestion-management">
    <el-breadcrumb separator="/">
      <el-breadcrumb-item :to="{ path: '/pms/dashboard' }">PMS 首页</el-breadcrumb-item>
      <el-breadcrumb-item>服务项目管控</el-breadcrumb-item>
      <el-breadcrumb-item>优化建议管理</el-breadcrumb-item>
    </el-breadcrumb>

    <el-row :gutter="20" class="stats-row">
      <el-col :span="5">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-icon" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);">
            <el-icon :size="30"><Edit /></el-icon>
          </div>
          <div class="stat-content">
            <div class="stat-title">建议总数</div>
            <div class="stat-value">{{ statistics.totalCount }}</div>
          </div>
        </el-card>
      </el-col>

      <el-col :span="5">
        <el-card shadow="hover" class="stat-card warning-card">
          <div class="stat-icon" style="background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);">
            <el-icon :size="30"><Clock /></el-icon>
          </div>
          <div class="stat-content">
            <div class="stat-title">待审核</div>
            <div class="stat-value">{{ statistics.pendingCount }}</div>
          </div>
        </el-card>
      </el-col>

      <el-col :span="5">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-icon" style="background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);">
            <el-icon :size="30"><Search /></el-icon>
          </div>
          <div class="stat-content">
            <div class="stat-title">审核中</div>
            <div class="stat-value">{{ statistics.reviewingCount }}</div>
          </div>
        </el-card>
      </el-col>

      <el-col :span="5">
        <el-card shadow="hover" class="stat-card success-card">
          <div class="stat-icon" style="background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);">
            <el-icon :size="30"><Check /></el-icon>
          </div>
          <div class="stat-content">
            <div class="stat-title">已采纳</div>
            <div class="stat-value">{{ statistics.adoptedCount }}</div>
          </div>
        </el-card>
      </el-col>

      <el-col :span="4">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-icon" style="background: linear-gradient(135deg, #fa709a 0%, #fee140 100%);">
            <el-icon :size="30"><PieChart /></el-icon>
          </div>
          <div class="stat-content">
            <div class="stat-title">采纳率</div>
            <div class="stat-value">{{ statistics.adoptionRate }}%</div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-card shadow="hover" class="search-card">
      <el-form :inline="true" class="search-form">
        <el-form-item label="关键词搜索">
          <el-input
            v-model="searchQuery"
            placeholder="请输入建议标题、内容或来源"
            clearable
            style="width: 280px"
            @keyup.enter="handleSearch"
          >
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input>
        </el-form-item>

        <el-form-item label="建议类型">
          <el-select v-model="typeFilter" placeholder="全部" clearable style="width: 140px">
            <el-option label="服务优化" value="service" />
            <el-option label="流程优化" value="process" />
            <el-option label="产品优化" value="product" />
            <el-option label="其他" value="other" />
          </el-select>
        </el-form-item>

        <el-form-item label="处理状态">
          <el-select v-model="statusFilter" placeholder="全部" clearable style="width: 120px">
            <el-option label="待审核" value="pending" />
            <el-option label="审核中" value="reviewing" />
            <el-option label="已采纳" value="adopted" />
            <el-option label="已拒绝" value="rejected" />
          </el-select>
        </el-form-item>

        <el-form-item label="优先级">
          <el-select v-model="priorityFilter" placeholder="全部" clearable style="width: 120px">
            <el-option label="低优先级" value="low" />
            <el-option label="中优先级" value="medium" />
            <el-option label="高优先级" value="high" />
          </el-select>
        </el-form-item>

        <el-form-item>
          <el-button type="primary" @click="handleSearch">
            <el-icon><Search /></el-icon> 搜索
          </el-button>
          <el-button @click="handleReset">
            <el-icon><Refresh /></el-icon> 重置
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card shadow="hover" class="table-card">
      <el-table
        :data="paginatedList"
        v-loading="loading"
        stripe
        style="width: 100%"
      >
        <el-table-column prop="id" label="建议 ID" width="80" />
        <el-table-column prop="title" label="建议标题" min-width="200" show-overflow-tooltip />
        
        <el-table-column prop="suggestionType" label="类型" width="100">
          <template #default="{ row }">
            <el-tag size="small" type="info">
              {{ getTypeText(row.suggestionType) }}
            </el-tag>
          </template>
        </el-table-column>

        <el-table-column prop="priority" label="优先级" width="100">
          <template #default="{ row }">
            <el-tag :type="getPriorityTagType(row.priority)" size="small">
              {{ getPriorityText(row.priority) }}
            </el-tag>
          </template>
        </el-table-column>

        <el-table-column prop="source" label="来源" width="100">
          <template #default="{ row }">
            <el-tag size="small" effect="plain">
              {{ getSourceText(row.source) }}
            </el-tag>
          </template>
        </el-table-column>

        <el-table-column prop="sourceName" label="来源人" width="120" />

        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusTagType(row.status)" size="small">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>

        <el-table-column prop="handlerName" label="处理人" width="100" />
        <el-table-column prop="createdAt" label="提交时间" width="160" />

        <el-table-column label="操作" width="180" fixed="right">
          <template #default="{ row }">
            <el-button
              type="primary"
              size="small"
              :icon="View"
              @click="handleViewDetail(row)"
            >
              详情
            </el-button>
            <el-button
              v-if="row.status !== 'adopted' && row.status !== 'rejected'"
              type="success"
              size="small"
              @click="handleProcess(row)"
            >
              处理
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-wrapper">
        <el-pagination
          v-model:current-page="page"
          v-model:page-size="pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="total"
          layout="total, sizes, prev, pager, next, jumper"
          @current-change="setPage"
          @size-change="setPageSize"
        />
      </div>
    </el-card>

    <el-dialog
      v-model="dialogVisible"
      title="建议详情"
      width="700px"
    >
      <el-descriptions :column="2" border v-if="currentSuggestion">
        <el-descriptions-item label="建议 ID">{{ currentSuggestion.id }}</el-descriptions-item>
        <el-descriptions-item label="建议标题">{{ currentSuggestion.title }}</el-descriptions-item>
        <el-descriptions-item label="建议类型">
          <el-tag size="small">
            {{ getTypeText(currentSuggestion.suggestionType) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="优先级">
          <el-tag :type="getPriorityTagType(currentSuggestion.priority)" size="small">
            {{ getPriorityText(currentSuggestion.priority) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="来源">
          {{ getSourceText(currentSuggestion.source) }}
        </el-descriptions-item>
        <el-descriptions-item label="来源人">{{ currentSuggestion.sourceName || '匿名' }}</el-descriptions-item>
        <el-descriptions-item label="处理状态">
          <el-tag :type="getStatusTagType(currentSuggestion.status)" size="small">
            {{ getStatusText(currentSuggestion.status) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="处理人">{{ currentSuggestion.handlerName || '-' }}</el-descriptions-item>
        <el-descriptions-item label="提交时间">{{ currentSuggestion.createdAt }}</el-descriptions-item>
        <el-descriptions-item label="建议内容" :span="2">
          <div class="suggestion-content">{{ currentSuggestion.content }}</div>
        </el-descriptions-item>
        <el-descriptions-item
          v-if="currentSuggestion.handleResult"
          label="处理结果"
          :span="2"
        >
          <div class="handle-result">{{ currentSuggestion.handleResult }}</div>
        </el-descriptions-item>
      </el-descriptions>
    </el-dialog>

    <el-dialog
      v-model="handleDialogVisible"
      title="处理建议"
      width="600px"
    >
      <el-form
        ref="formRef"
        :model="handleForm"
        label-width="120px"
      >
        <el-form-item label="当前状态">
          <el-tag :type="getStatusTagType(currentSuggestion?.status || 'pending')" size="small">
            {{ getStatusText(currentSuggestion?.status || 'pending') }}
          </el-tag>
        </el-form-item>

        <el-form-item label="处理结果" required>
          <el-radio-group v-model="handleForm.status">
            <el-radio label="reviewing">审核中</el-radio>
            <el-radio label="adopted">已采纳</el-radio>
            <el-radio label="rejected">已拒绝</el-radio>
          </el-radio-group>
        </el-form-item>

        <el-form-item
          v-if="handleForm.status === 'adopted'"
          label="采纳说明"
        >
          <el-alert
            title="恭喜！该建议已被采纳"
            type="success"
            :closable="false"
            show-icon
          />
        </el-form-item>

        <el-form-item
          v-if="handleForm.status === 'rejected'"
          label="拒绝说明"
        >
          <el-alert
            title="该建议未被采纳"
            type="error"
            :closable="false"
            show-icon
          />
        </el-form-item>

        <el-form-item label="处理反馈" required>
          <el-input
            v-model="handleForm.handleResult"
            type="textarea"
            :rows="4"
            placeholder="请输入处理反馈说明"
          />
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="handleDialogVisible = false">取消</el-button>
        <el-button
          type="primary"
          :loading="submitting"
          @click="handleSubmitHandle"
        >
          提交处理
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped lang="scss">
.suggestion-management {
  padding: 20px;

  .el-breadcrumb {
    margin-bottom: 20px;
  }

  .stats-row {
    margin-bottom: 20px;

    .stat-card {
      display: flex;
      align-items: center;
      padding: 20px;
      border-radius: 8px;

      .stat-icon {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 60px;
        height: 60px;
        border-radius: 50%;
        margin-right: 15px;
        color: white;
      }

      .stat-content {
        .stat-title {
          font-size: 14px;
          color: #909399;
          margin-bottom: 5px;
        }

        .stat-value {
          font-size: 24px;
          font-weight: bold;
          color: #303133;
        }
      }
    }

    .warning-card .stat-value {
      color: #E6A23C;
    }

    .success-card .stat-value {
      color: #67C23A;
    }
  }

  .search-card {
    margin-top: 20px;

    .search-form {
      margin-bottom: 0;
    }
  }

  .table-card {
    margin-top: 20px;

    .pagination-wrapper {
      margin-top: 20px;
      display: flex;
      justify-content: flex-end;
    }
  }

  .suggestion-content {
    line-height: 1.8;
    white-space: pre-wrap;
  }

  .handle-result {
    line-height: 1.8;
    white-space: pre-wrap;
    color: #606266;
  }
}
</style>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  getViolationRecords,
  getViolationRecordDetail,
  handleViolationRecord,
  getViolationStatistics,
  type ViolationRecord,
  type ViolationHandleRequest
} from '@/api/pms/service-control'
import { usePagination } from '@/composables/usePagination'
import {
  Search,
  Refresh,
  View,
  Warning,
  CircleCheck,
  CircleClose,
  DocumentChecked,
  PieChart
} from '@element-plus/icons-vue'

const loading = ref(false)
const violationList = ref<ViolationRecord[]>([])
const searchQuery = ref('')

const { page, pageSize, total, setPage, setPageSize, setTotal } = usePagination(1, 10)

const statusFilter = ref('')
const violationTypeFilter = ref('')
const severityFilter = ref('')

const dialogVisible = ref(false)
const handleDialogVisible = ref(false)
const currentViolation = ref<ViolationRecord | null>(null)
const submitting = ref(false)

const handleForm = ref<ViolationHandleRequest>({
  status: 'investigating',
  penaltyType: '',
  penaltyAmount: undefined,
  handleResult: ''
})

const formRef = ref()

const statistics = ref({
  totalCount: 0,
  pendingCount: 0,
  investigatingCount: 0,
  penalizedCount: 0,
  closedCount: 0,
  totalPenaltyAmount: 0
})

const filteredList = computed(() => {
  let result = violationList.value

  if (statusFilter.value) {
    result = result.filter(item => item.status === statusFilter.value)
  }

  if (violationTypeFilter.value) {
    result = result.filter(item => item.violationType === violationTypeFilter.value)
  }

  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    result = result.filter(
      item =>
        item.merchantName?.toLowerCase().includes(query) ||
        item.serviceName?.toLowerCase().includes(query) ||
        item.description?.toLowerCase().includes(query)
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
  violationTypeFilter.value = ''
  severityFilter.value = ''
  loadViolations()
}

const handleViewDetail = async (violation: ViolationRecord) => {
  try {
    const res = await getViolationRecordDetail(violation.id)
    if (res.code === 200 && res.data) {
      currentViolation.value = res.data
      dialogVisible.value = true
    }
  } catch (error) {
    ElMessage.error('获取违规详情失败')
    console.error('Error getting violation detail:', error)
  }
}

const handleProcess = (violation: ViolationRecord) => {
  currentViolation.value = violation
  handleForm.value = {
    status: 'investigating',
    penaltyType: '',
    penaltyAmount: undefined,
    handleResult: ''
  }
  handleDialogVisible.value = true
}

const handleSubmitHandle = async () => {
  if (!currentViolation.value) return

  try {
    await formRef.value.validate()

    submitting.value = true
    const res = await handleViolationRecord(currentViolation.value.id, handleForm.value)
    
    if (res.code === 200) {
      ElMessage.success('处理成功')
      handleDialogVisible.value = false
      loadViolations()
    }
  } catch (error: any) {
    if (error.message !== 'cancel') {
      ElMessage.error('处理失败')
      console.error('Error handling violation:', error)
    }
  } finally {
    submitting.value = false
  }
}

const loadViolations = async () => {
  loading.value = true
  try {
    const params: any = {
      status: statusFilter.value || undefined,
      violationType: violationTypeFilter.value || undefined,
      page: page.value,
      pageSize: pageSize.value
    }

    const res = await getViolationRecords(params)
    if (res.code === 200 && res.data) {
      violationList.value = res.data
      setTotal(res.data.length)
    }

    loadStatistics()
  } catch (error) {
    ElMessage.error('加载违规记录失败')
    console.error('Error loading violations:', error)
  } finally {
    loading.value = false
  }
}

const loadStatistics = async () => {
  try {
    const res = await getViolationStatistics({})
    if (res.code === 200 && res.data) {
      statistics.value = res.data
    }
  } catch (error) {
    console.error('Error loading statistics:', error)
  }
}

const getStatusTagType = (status: string) => {
  const types: Record<string, string> = {
    pending: 'warning',
    investigating: 'primary',
    penalized: 'danger',
    closed: 'info'
  }
  return types[status] || 'info'
}

const getStatusText = (status: string) => {
  const texts: Record<string, string> = {
    pending: '待处理',
    investigating: '调查中',
    penalized: '已处罚',
    closed: '已关闭'
  }
  return texts[status] || status
}

const getSeverityTagType = (severity: string) => {
  const types: Record<string, string> = {
    low: 'info',
    medium: 'warning',
    high: 'danger'
  }
  return types[severity] || 'info'
}

const getSeverityText = (severity: string) => {
  const texts: Record<string, string> = {
    low: '轻微',
    medium: '中等',
    high: '严重'
  }
  return texts[severity] || severity
}

const getViolationTypeText = (type: string) => {
  const texts: Record<string, string> = {
    'price_fraud': '价格欺诈',
    'service_quality': '服务质量问题',
    'false_propaganda': '虚假宣传',
    'contract_breach': '违约行为',
    'other': '其他'
  }
  return texts[type] || type
}

onMounted(() => {
  loadViolations()
})
</script>

<template>
  <div class="violation-management">
    <el-breadcrumb separator="/">
      <el-breadcrumb-item :to="{ path: '/pms/dashboard' }">PMS 首页</el-breadcrumb-item>
      <el-breadcrumb-item>服务项目管控</el-breadcrumb-item>
      <el-breadcrumb-item>违规处理管理</el-breadcrumb-item>
    </el-breadcrumb>

    <el-row :gutter="20" class="stats-row">
      <el-col :span="5">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-icon" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);">
            <el-icon :size="30"><Warning /></el-icon>
          </div>
          <div class="stat-content">
            <div class="stat-title">违规总数</div>
            <div class="stat-value">{{ statistics.totalCount }}</div>
          </div>
        </el-card>
      </el-col>

      <el-col :span="5">
        <el-card shadow="hover" class="stat-card warning-card">
          <div class="stat-icon" style="background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);">
            <el-icon :size="30"><CircleClose /></el-icon>
          </div>
          <div class="stat-content">
            <div class="stat-title">待处理</div>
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
            <div class="stat-title">调查中</div>
            <div class="stat-value">{{ statistics.investigatingCount }}</div>
          </div>
        </el-card>
      </el-col>

      <el-col :span="5">
        <el-card shadow="hover" class="stat-card danger-card">
          <div class="stat-icon" style="background: linear-gradient(135deg, #fa709a 0%, #fee140 100%);">
            <el-icon :size="30"><DocumentChecked /></el-icon>
          </div>
          <div class="stat-content">
            <div class="stat-title">已处罚</div>
            <div class="stat-value">{{ statistics.penalizedCount }}</div>
          </div>
        </el-card>
      </el-col>

      <el-col :span="4">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-icon" style="background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);">
            <el-icon :size="30"><PieChart /></el-icon>
          </div>
          <div class="stat-content">
            <div class="stat-title">罚款总额</div>
            <div class="stat-value">¥{{ statistics.totalPenaltyAmount }}</div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-card shadow="hover" class="search-card">
      <el-form :inline="true" class="search-form">
        <el-form-item label="关键词搜索">
          <el-input
            v-model="searchQuery"
            placeholder="请输入商家名称、服务名称或违规描述"
            clearable
            style="width: 280px"
            @keyup.enter="handleSearch"
          >
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input>
        </el-form-item>

        <el-form-item label="违规类型">
          <el-select v-model="violationTypeFilter" placeholder="全部" clearable style="width: 150px">
            <el-option label="价格欺诈" value="price_fraud" />
            <el-option label="服务质量问题" value="service_quality" />
            <el-option label="虚假宣传" value="false_propaganda" />
            <el-option label="违约行为" value="contract_breach" />
            <el-option label="其他" value="other" />
          </el-select>
        </el-form-item>

        <el-form-item label="处理状态">
          <el-select v-model="statusFilter" placeholder="全部" clearable style="width: 120px">
            <el-option label="待处理" value="pending" />
            <el-option label="调查中" value="investigating" />
            <el-option label="已处罚" value="penalized" />
            <el-option label="已关闭" value="closed" />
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
        <el-table-column prop="id" label="违规 ID" width="80" />
        <el-table-column prop="merchantName" label="商家名称" min-width="150" />
        <el-table-column prop="serviceName" label="服务名称" min-width="120" />
        
        <el-table-column prop="violationType" label="违规类型" width="140">
          <template #default="{ row }">
            <el-tag size="small" type="info">
              {{ getViolationTypeText(row.violationType) }}
            </el-tag>
          </template>
        </el-table-column>

        <el-table-column prop="description" label="违规描述" min-width="200" show-overflow-tooltip />
        
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusTagType(row.status)" size="small">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>

        <el-table-column prop="penaltyAmount" label="罚款金额" width="100">
          <template #default="{ row }">
            <span v-if="row.penaltyAmount" style="color: #F56C6C; font-weight: bold">
              ¥{{ row.penaltyAmount }}
            </span>
            <span v-else>-</span>
          </template>
        </el-table-column>

        <el-table-column prop="createdAt" label="发现时间" width="160" />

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
              v-if="row.status !== 'closed'"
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
      title="违规详情"
      width="700px"
    >
      <el-descriptions :column="2" border v-if="currentViolation">
        <el-descriptions-item label="违规 ID">{{ currentViolation.id }}</el-descriptions-item>
        <el-descriptions-item label="商家名称">{{ currentViolation.merchantName }}</el-descriptions-item>
        <el-descriptions-item label="服务名称">{{ currentViolation.serviceName || '-' }}</el-descriptions-item>
        <el-descriptions-item label="违规类型">
          <el-tag size="small">
            {{ getViolationTypeText(currentViolation.violationType) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="处理状态">
          <el-tag :type="getStatusTagType(currentViolation.status)" size="small">
            {{ getStatusText(currentViolation.status) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="举报人">{{ currentViolation.reporterName || '匿名' }}</el-descriptions-item>
        <el-descriptions-item label="发现时间">{{ currentViolation.createdAt }}</el-descriptions-item>
        <el-descriptions-item label="处理人">{{ currentViolation.handlerName || '-' }}</el-descriptions-item>
        <el-descriptions-item label="违规描述" :span="2">
          {{ currentViolation.description }}
        </el-descriptions-item>
        <el-descriptions-item
          v-if="currentViolation.evidence"
          label="证据材料"
          :span="2"
        >
          <el-image
            :src="currentViolation.evidence"
            :preview-src-list="[currentViolation.evidence]"
            style="width: 200px; height: 150px"
            fit="cover"
          />
        </el-descriptions-item>
        <el-descriptions-item
          v-if="currentViolation.penaltyType"
          label="处罚类型"
        >
          {{ currentViolation.penaltyType }}
        </el-descriptions-item>
        <el-descriptions-item
          v-if="currentViolation.penaltyAmount"
          label="罚款金额"
        >
          <span style="color: #F56C6C; font-weight: bold">¥{{ currentViolation.penaltyAmount }}</span>
        </el-descriptions-item>
      </el-descriptions>
    </el-dialog>

    <el-dialog
      v-model="handleDialogVisible"
      title="处理违规"
      width="600px"
    >
      <el-form
        ref="formRef"
        :model="handleForm"
        label-width="120px"
      >
        <el-form-item label="当前状态">
          <el-tag :type="getStatusTagType(currentViolation?.status || 'pending')" size="small">
            {{ getStatusText(currentViolation?.status || 'pending') }}
          </el-tag>
        </el-form-item>

        <el-form-item label="处理阶段" required>
          <el-radio-group v-model="handleForm.status">
            <el-radio label="investigating">调查中</el-radio>
            <el-radio label="penalized">已处罚</el-radio>
            <el-radio label="closed">已关闭</el-radio>
          </el-radio-group>
        </el-form-item>

        <el-form-item
          v-if="handleForm.status === 'penalized'"
          label="处罚类型"
        >
          <el-select v-model="handleForm.penaltyType" placeholder="请选择处罚类型" style="width: 100%">
            <el-option label="警告" value="warning" />
            <el-option label="罚款" value="fine" />
            <el-option label="停业整顿" value="suspension" />
            <el-option label="永久封禁" value="ban" />
          </el-select>
        </el-form-item>

        <el-form-item
          v-if="handleForm.penaltyType === 'fine'"
          label="罚款金额"
        >
          <el-input-number
            v-model="handleForm.penaltyAmount"
            :min="0"
            :precision="2"
            :step="100"
            style="width: 200px"
          />
          <span style="margin-left: 10px; color: #909399">元</span>
        </el-form-item>

        <el-form-item label="处理结果说明" required>
          <el-input
            v-model="handleForm.handleResult"
            type="textarea"
            :rows="4"
            placeholder="请输入处理结果说明"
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
.violation-management {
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
      color: #F56C6C;
    }

    .danger-card .stat-value {
      color: #F56C6C;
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
}
</style>

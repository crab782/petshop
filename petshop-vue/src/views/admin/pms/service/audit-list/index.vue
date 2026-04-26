<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  getServiceAudits,
  getServiceAuditDetail,
  auditService,
  batchAuditServices,
  type ServiceAudit
} from '@/api/pms/service-control'
import { usePagination } from '@/composables/usePagination'
import {
  Search,
  Refresh,
  Check,
  Close,
  View,
  DocumentChecked,
  Delete
} from '@element-plus/icons-vue'

const loading = ref(false)
const auditList = ref<ServiceAudit[]>([])
const searchQuery = ref('')
const selectedAudits = ref<ServiceAudit[]>([])

const { page, pageSize, total, setPage, setPageSize, setTotal } = usePagination(1, 10)

const statusFilter = ref('')
const auditTypeFilter = ref('')

const dialogVisible = ref(false)
const currentAudit = ref<ServiceAudit | null>(null)
const auditForm = ref({
  status: 'approved' as 'approved' | 'rejected',
  reason: ''
})
const submitting = ref(false)

const filteredList = computed(() => {
  let result = auditList.value

  if (statusFilter.value) {
    result = result.filter(item => item.status === statusFilter.value)
  }

  if (auditTypeFilter.value) {
    result = result.filter(item => item.auditType === auditTypeFilter.value)
  }

  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    result = result.filter(
      item =>
        item.serviceName?.toLowerCase().includes(query) ||
        item.merchantName?.toLowerCase().includes(query)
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
  auditTypeFilter.value = ''
  loadAudits()
}

const handleSelectionChange = (selection: ServiceAudit[]) => {
  selectedAudits.value = selection
}

const handleViewDetail = async (audit: ServiceAudit) => {
  try {
    const res = await getServiceAuditDetail(audit.id)
    if (res.code === 200 && res.data) {
      currentAudit.value = res.data
      dialogVisible.value = true
    }
  } catch (error) {
    ElMessage.error('获取审核详情失败')
    console.error('Error getting audit detail:', error)
  }
}

const handleAudit = (audit: ServiceAudit) => {
  currentAudit.value = audit
  auditForm.value = {
    status: 'approved',
    reason: ''
  }
  dialogVisible.value = true
}

const submitAudit = async () => {
  if (!currentAudit.value) return

  if (auditForm.value.status === 'rejected' && !auditForm.value.reason) {
    ElMessage.warning('请填写拒绝原因')
    return
  }

  submitting.value = true
  try {
    const res = await auditService(currentAudit.value.id, auditForm.value)
    if (res.code === 200) {
      ElMessage.success('审核成功')
      dialogVisible.value = false
      loadAudits()
    }
  } catch (error) {
    ElMessage.error('审核失败')
    console.error('Error auditing service:', error)
  } finally {
    submitting.value = false
  }
}

const handleBatchAudit = async (status: 'approved' | 'rejected') => {
  if (selectedAudits.value.length === 0) {
    ElMessage.warning('请先选择要审核的记录')
    return
  }

  const action = status === 'approved' ? '通过' : '拒绝'
  try {
    await ElMessageBox.confirm(
      `确定要${action}选中的 ${selectedAudits.value.length} 条记录吗？`,
      '批量审核确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )

    const ids = selectedAudits.value.map(a => a.id)
    const res = await batchAuditServices(ids, status, auditForm.value.reason)
    if (res.code === 200) {
      ElMessage.success(`批量${action}成功`)
      loadAudits()
    }
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error(`批量${action}失败`)
      console.error('Error batch auditing:', error)
    }
  }
}

const loadAudits = async () => {
  loading.value = true
  try {
    const res = await getServiceAudits({
      status: statusFilter.value || undefined,
      auditType: auditTypeFilter.value || undefined,
      keyword: searchQuery.value || undefined,
      page: page.value,
      pageSize: pageSize.value
    })
    if (res.code === 200 && res.data) {
      auditList.value = res.data
      setTotal(res.data.length)
    }
  } catch (error) {
    ElMessage.error('加载审核列表失败')
    console.error('Error loading audits:', error)
  } finally {
    loading.value = false
  }
}

const getStatusTagType = (status: string) => {
  const types: Record<string, string> = {
    pending: 'warning',
    approved: 'success',
    rejected: 'danger'
  }
  return types[status] || 'info'
}

const getStatusText = (status: string) => {
  const texts: Record<string, string> = {
    pending: '待审核',
    approved: '已通过',
    rejected: '已拒绝'
  }
  return texts[status] || status
}

const getAuditTypeText = (type: string) => {
  const texts: Record<string, string> = {
    new: '新增审核',
    modify: '变更审核',
    offline: '下架审核'
  }
  return texts[type] || type
}

onMounted(() => {
  loadAudits()
})
</script>

<template>
  <div class="service-audit-list">
    <el-breadcrumb separator="/">
      <el-breadcrumb-item :to="{ path: '/pms/dashboard' }">PMS 首页</el-breadcrumb-item>
      <el-breadcrumb-item>服务项目管控</el-breadcrumb-item>
      <el-breadcrumb-item>服务审核管理</el-breadcrumb-item>
    </el-breadcrumb>

    <el-card shadow="hover" class="search-card">
      <el-form :inline="true" class="search-form">
        <el-form-item label="关键词搜索">
          <el-input
            v-model="searchQuery"
            placeholder="请输入服务名称或商家名称"
            clearable
            style="width: 250px"
            @keyup.enter="handleSearch"
          >
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input>
        </el-form-item>

        <el-form-item label="审核状态">
          <el-select v-model="statusFilter" placeholder="全部" clearable style="width: 120px">
            <el-option label="待审核" value="pending" />
            <el-option label="已通过" value="approved" />
            <el-option label="已拒绝" value="rejected" />
          </el-select>
        </el-form-item>

        <el-form-item label="审核类型">
          <el-select v-model="auditTypeFilter" placeholder="全部" clearable style="width: 120px">
            <el-option label="新增审核" value="new" />
            <el-option label="变更审核" value="modify" />
            <el-option label="下架审核" value="offline" />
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
      <div class="batch-actions">
        <span class="selected-info">已选择 {{ selectedAudits.length }} 项</span>
        <el-button
          type="success"
          size="small"
          :disabled="selectedAudits.length === 0"
          @click="handleBatchAudit('approved')"
        >
          <el-icon><Check /></el-icon> 批量通过
        </el-button>
        <el-button
          type="danger"
          size="small"
          :disabled="selectedAudits.length === 0"
          @click="handleBatchAudit('rejected')"
        >
          <el-icon><Close /></el-icon> 批量拒绝
        </el-button>
      </div>

      <el-table
        :data="paginatedList"
        v-loading="loading"
        stripe
        style="width: 100%"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="id" label="审核 ID" width="80" />
        <el-table-column prop="serviceName" label="服务名称" min-width="150" />
        <el-table-column prop="merchantName" label="商家名称" min-width="150" />
        <el-table-column prop="auditType" label="审核类型" width="120">
          <template #default="{ row }">
            <el-tag size="small" type="info">
              {{ getAuditTypeText(row.auditType) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="审核状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusTagType(row.status)" size="small">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createdAt" label="提交时间" width="180" />
        <el-table-column label="操作" width="220" fixed="right">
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
              v-if="row.status === 'pending'"
              type="success"
              size="small"
              :icon="Check"
              @click="handleAudit(row)"
            >
              通过
            </el-button>
            <el-button
              v-if="row.status === 'pending'"
              type="danger"
              size="small"
              :icon="Close"
              @click="handleAudit(row)"
            >
              拒绝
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
      :title="currentAudit ? `${getAuditTypeText(currentAudit.auditType)} - 审核` : '审核详情'"
      width="600px"
      @close="currentAudit = null"
    >
      <el-form v-if="currentAudit" label-width="100px">
        <el-form-item label="服务名称">
          <span>{{ currentAudit.serviceName }}</span>
        </el-form-item>
        <el-form-item label="商家名称">
          <span>{{ currentAudit.merchantName }}</span>
        </el-form-item>
        <el-form-item label="审核类型">
          <el-tag size="small">
            {{ getAuditTypeText(currentAudit.auditType) }}
          </el-tag>
        </el-form-item>
        <el-form-item label="当前状态">
          <el-tag :type="getStatusTagType(currentAudit.status)" size="small">
            {{ getStatusText(currentAudit.status) }}
          </el-tag>
        </el-form-item>
        <el-form-item label="提交时间">
          <span>{{ currentAudit.createdAt }}</span>
        </el-form-item>
        <el-form-item
          v-if="currentAudit.auditTime"
          label="审核时间"
        >
          <span>{{ currentAudit.auditTime }}</span>
        </el-form-item>
        <el-form-item
          v-if="currentAudit.auditorName"
          label="审核人"
        >
          <span>{{ currentAudit.auditorName }}</span>
        </el-form-item>
        <el-form-item
          v-if="currentAudit.reason"
          label="审核原因"
        >
          <span>{{ currentAudit.reason }}</span>
        </el-form-item>

        <el-form-item
          v-if="currentAudit.status === 'pending'"
          label="审核结果"
          required
        >
          <el-radio-group v-model="auditForm.status">
            <el-radio label="approved">通过</el-radio>
            <el-radio label="rejected">拒绝</el-radio>
          </el-radio-group>
        </el-form-item>

        <el-form-item
          v-if="currentAudit.status === 'pending' && auditForm.status === 'rejected'"
          label="拒绝原因"
          required
        >
          <el-input
            v-model="auditForm.reason"
            type="textarea"
            :rows="3"
            placeholder="请输入拒绝原因"
          />
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button
          v-if="currentAudit?.status === 'pending'"
          type="primary"
          :loading="submitting"
          @click="submitAudit"
        >
          提交审核
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped lang="scss">
.service-audit-list {
  padding: 20px;

  .el-breadcrumb {
    margin-bottom: 20px;
  }

  .search-card {
    margin-top: 20px;

    .search-form {
      margin-bottom: 0;
    }
  }

  .table-card {
    margin-top: 20px;

    .batch-actions {
      margin-bottom: 16px;
      padding-bottom: 16px;
      border-bottom: 1px solid #ebeef5;
      display: flex;
      align-items: center;
      gap: 12px;

      .selected-info {
        color: #909399;
        font-size: 14px;
        margin-right: 8px;
      }
    }

    .pagination-wrapper {
      margin-top: 20px;
      display: flex;
      justify-content: flex-end;
    }
  }
}
</style>

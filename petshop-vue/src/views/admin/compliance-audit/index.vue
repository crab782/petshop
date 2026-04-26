<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  getQualificationAudits,
  getPendingAudits,
  getExpiringAudits,
  auditQualification,
  sendReminder,
  type QualificationAudit
} from '@/api/platform-operations'
import {
  Search,
  Refresh,
  View,
  Check,
  Close,
  Bell,
  Warning,
  Clock
} from '@element-plus/icons-vue'

defineOptions({
  name: 'ComplianceAudit'
})

const loading = ref(false)
const detailDialogVisible = ref(false)
const auditDialogVisible = ref(false)
const rejectReason = ref('')
const auditLoading = ref(false)

const activeTab = ref('pending')
const searchForm = ref({
  keyword: '',
  qualificationType: ''
})

const pendingAudits = ref<QualificationAudit[]>([])
const expiringAudits = ref<QualificationAudit[]>([])
const selectedAudit = ref<QualificationAudit | null>(null)
const selectedRows = ref<QualificationAudit[]>([])
const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 0
})

const qualificationTypeOptions = [
  { label: '营业执照', value: 'business_license' },
  { label: '食品经营许可证', value: 'food_operation_license' },
  { label: '动物防疫条件合格证', value: 'animal_quarantine_cert' },
  { label: '从业人员健康证', value: 'health_cert' },
  { label: '消防验收合格证', value: 'fire_safety_cert' },
  { label: '环保审批文件', value: 'environmental_approval' },
  { label: '其他资质', value: 'other' }
]

const statusOptions = [
  { label: '待审核', value: 'pending' },
  { label: '已通过', value: 'approved' },
  { label: '已拒绝', value: 'rejected' },
  { label: '已过期', value: 'expired' }
]

const currentList = computed(() => {
  return activeTab.value === 'pending' ? pendingAudits.value : expiringAudits.value
})

const filteredList = computed(() => {
  let result = currentList.value
  
  if (searchForm.value.keyword) {
    const keyword = searchForm.value.keyword.toLowerCase()
    result = result.filter(item => 
      item.merchantName.toLowerCase().includes(keyword) ||
      item.qualificationName.toLowerCase().includes(keyword)
    )
  }
  
  if (searchForm.value.qualificationType) {
    result = result.filter(item => item.qualificationType === searchForm.value.qualificationType)
  }
  
  return result
})

const paginatedList = computed(() => {
  const start = (pagination.value.current - 1) * pagination.value.pageSize
  const end = start + pagination.value.pageSize
  return filteredList.value.slice(start, end)
})

const loadPendingAudits = async () => {
  loading.value = true
  try {
    const res = await getPendingAudits()
    
    if (res.code === 200 && res.data) {
      pendingAudits.value = Array.isArray(res.data) ? res.data : []
      pagination.value.total = pendingAudits.value.length
    }
  } catch (error) {
    ElMessage.error('加载待审核列表失败')
    console.error('Error loading pending audits:', error)
  } finally {
    loading.value = false
  }
}

const loadExpiringAudits = async () => {
  loading.value = true
  try {
    const res = await getExpiringAudits({ days: 30 })
    
    if (res.code === 200 && res.data) {
      expiringAudits.value = Array.isArray(res.data) ? res.data : []
      pagination.value.total = expiringAudits.value.length
    }
  } catch (error) {
    ElMessage.error('加载即将到期列表失败')
    console.error('Error loading expiring audits:', error)
  } finally {
    loading.value = false
  }
}

const loadData = () => {
  if (activeTab.value === 'pending') {
    loadPendingAudits()
  } else {
    loadExpiringAudits()
  }
}

const handleSearch = () => {
  pagination.value.current = 1
}

const handleReset = () => {
  searchForm.value = {
    keyword: '',
    qualificationType: ''
  }
  pagination.value.current = 1
}

const handlePageChange = (page: number) => {
  pagination.value.current = page
}

const handlePageSizeChange = (size: number) => {
  pagination.value.pageSize = size
  pagination.value.current = 1
}

const handleSelectionChange = (selection: QualificationAudit[]) => {
  selectedRows.value = selection
}

const handleViewDetail = (row: QualificationAudit) => {
  selectedAudit.value = row
  rejectReason.value = ''
  detailDialogVisible.value = true
}

const handleAudit = (row: QualificationAudit) => {
  selectedAudit.value = row
  rejectReason.value = ''
  auditDialogVisible.value = true
}

const handleApprove = async () => {
  if (!selectedAudit.value) return
  
  try {
    await ElMessageBox.confirm(
      '确认通过该资质审核？',
      '审核确认',
      {
        confirmButtonText: '确认',
        cancelButtonText: '取消',
        type: 'success'
      }
    )
    
    auditLoading.value = true
    await auditQualification(selectedAudit.value.id, {
      status: 'approved'
    })
    
    ElMessage.success('审核已通过')
    auditDialogVisible.value = false
    detailDialogVisible.value = false
    loadData()
  } catch (err: unknown) {
    if (err !== 'cancel') {
      ElMessage.error('操作失败')
      console.error('Error approving audit:', err)
    }
  } finally {
    auditLoading.value = false
  }
}

const handleReject = async () => {
  if (!rejectReason.value.trim()) {
    ElMessage.warning('请填写拒绝原因')
    return
  }
  
  if (!selectedAudit.value) return
  
  try {
    auditLoading.value = true
    await auditQualification(selectedAudit.value.id, {
      status: 'rejected',
      reason: rejectReason.value
    })
    
    ElMessage.success('已拒绝该资质')
    auditDialogVisible.value = false
    detailDialogVisible.value = false
    loadData()
  } catch (error) {
    ElMessage.error('操作失败')
    console.error('Error rejecting audit:', error)
  } finally {
    auditLoading.value = false
  }
}

const handleSendReminder = async (row: QualificationAudit) => {
  try {
    await ElMessageBox.confirm(
      `确定要向商家 "${row.merchantName}" 发送资质到期提醒吗？`,
      '发送提醒',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    await sendReminder(row.id)
    ElMessage.success('提醒已发送')
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('发送提醒失败')
      console.error('Error sending reminder:', error)
    }
  }
}

const handleBatchApprove = async () => {
  if (selectedRows.value.length === 0) {
    ElMessage.warning('请先选择要操作的资质')
    return
  }
  
  try {
    await ElMessageBox.confirm(
      `确认通过选中的 ${selectedRows.value.length} 项资质审核？`,
      '批量审核确认',
      {
        confirmButtonText: '确认',
        cancelButtonText: '取消',
        type: 'success'
      }
    )
    
    auditLoading.value = true
    for (const row of selectedRows.value) {
      await auditQualification(row.id, { status: 'approved' })
    }
    
    ElMessage.success('批量审核已通过')
    loadData()
  } catch (err: unknown) {
    if (err !== 'cancel') {
      ElMessage.error('操作失败')
      console.error('Error batch approving:', err)
    }
  } finally {
    auditLoading.value = false
  }
}

const handleBatchReject = async () => {
  if (selectedRows.value.length === 0) {
    ElMessage.warning('请先选择要操作的资质')
    return
  }
  
  try {
    await ElMessageBox.confirm(
      `确认拒绝选中的 ${selectedRows.value.length} 项资质审核？`,
      '批量审核确认',
      {
        confirmButtonText: '确认',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    auditLoading.value = true
    for (const row of selectedRows.value) {
      await auditQualification(row.id, { status: 'rejected', reason: '批量审核拒绝' })
    }
    
    ElMessage.success('批量已拒绝')
    loadData()
  } catch (err: unknown) {
    if (err !== 'cancel') {
      ElMessage.error('操作失败')
      console.error('Error batch rejecting:', err)
    }
  } finally {
    auditLoading.value = false
  }
}

const handleTabChange = () => {
  pagination.value.current = 1
  loadData()
}

const getStatusLabel = (status: string) => {
  const statusMap: Record<string, string> = {
    pending: '待审核',
    approved: '已通过',
    rejected: '已拒绝',
    expired: '已过期'
  }
  return statusMap[status] || status
}

const getStatusType = (status: string) => {
  const typeMap: Record<string, string> = {
    pending: 'warning',
    approved: 'success',
    rejected: 'danger',
    expired: 'info'
  }
  return typeMap[status] || 'info'
}

const getQualificationTypeLabel = (type: string) => {
  return qualificationTypeOptions.find(opt => opt.value === type)?.label || type
}

const formatDate = (dateStr: string) => {
  return new Date(dateStr).toLocaleDateString('zh-CN')
}

const getDaysUntilExpiry = (validTo: string) => {
  const now = new Date()
  const expiry = new Date(validTo)
  const diffTime = expiry.getTime() - now.getTime()
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
  return diffDays
}

onMounted(() => {
  loadData()
})
</script>

<template>
  <div class="compliance-audit-page">
    <el-breadcrumb separator="/">
      <el-breadcrumb-item :to="{ path: '/admin/dashboard' }">首页</el-breadcrumb-item>
      <el-breadcrumb-item>合规运营</el-breadcrumb-item>
      <el-breadcrumb-item>合规审核</el-breadcrumb-item>
    </el-breadcrumb>

    <el-card shadow="hover" class="search-card">
      <el-tabs v-model="activeTab" @tab-change="handleTabChange">
        <el-tab-pane label="待审核列表" name="pending">
          <template #label>
            <span>
              <el-icon><Clock /></el-icon>
              待审核列表
              <el-tag v-if="pendingAudits.length > 0" type="warning" size="small" style="margin-left: 8px">
                {{ pendingAudits.length }}
              </el-tag>
            </span>
          </template>
        </el-tab-pane>
        <el-tab-pane label="即将到期列表" name="expiring">
          <template #label>
            <span>
              <el-icon><Warning /></el-icon>
              即将到期
              <el-tag v-if="expiringAudits.length > 0" type="danger" size="small" style="margin-left: 8px">
                {{ expiringAudits.length }}
              </el-tag>
            </span>
          </template>
        </el-tab-pane>
      </el-tabs>

      <el-form :inline="true" class="search-form" style="margin-top: 20px">
        <el-form-item label="关键字">
          <el-input
            v-model="searchForm.keyword"
            placeholder="商家名称或资质名称"
            clearable
            style="width: 200px"
            @keyup.enter="handleSearch"
          >
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input>
        </el-form-item>
        <el-form-item label="资质类型">
          <el-select
            v-model="searchForm.qualificationType"
            placeholder="请选择"
            clearable
            style="width: 180px"
          >
            <el-option
              v-for="opt in qualificationTypeOptions"
              :key="opt.value"
              :label="opt.label"
              :value="opt.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" :icon="Search" @click="handleSearch">
            搜索
          </el-button>
          <el-button :icon="Refresh" @click="handleReset">
            重置
          </el-button>
          <el-button :icon="Refresh" @click="loadData">
            刷新
          </el-button>
        </el-form-item>
      </el-form>

      <div class="batch-actions" v-if="selectedRows.length > 0 && activeTab === 'pending'">
        <span class="selected-info">已选择 {{ selectedRows.length }} 项</span>
        <el-button
          type="success"
          size="small"
          :disabled="selectedRows.length === 0"
          :loading="auditLoading"
          @click="handleBatchApprove"
        >
          批量通过
        </el-button>
        <el-button
          type="danger"
          size="small"
          :disabled="selectedRows.length === 0"
          :loading="auditLoading"
          @click="handleBatchReject"
        >
          批量拒绝
        </el-button>
      </div>
    </el-card>

    <el-card shadow="hover" class="table-card">
      <el-table
        :data="paginatedList"
        v-loading="loading"
        stripe
        style="width: 100%"
        @selection-change="handleSelectionChange"
      >
        <el-table-column
          v-if="activeTab === 'pending'"
          type="selection"
          width="55"
        />
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="merchantName" label="商家名称" min-width="150" />
        <el-table-column prop="qualificationType" label="资质类型" width="140">
          <template #default="{ row }">
            <el-tag size="small">{{ getQualificationTypeLabel(row.qualificationType) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="qualificationName" label="资质名称" min-width="180" show-overflow-tooltip />
        <el-table-column prop="certificateNumber" label="证书编号" width="150" />
        <el-table-column label="有效期" width="200">
          <template #default="{ row }">
            {{ formatDate(row.validFrom) }} 至 {{ formatDate(row.validTo) }}
          </template>
        </el-table-column>
        <el-table-column
          v-if="activeTab === 'expiring'"
          label="剩余天数"
          width="100"
        >
          <template #default="{ row }">
            <el-tag :type="getDaysUntilExpiry(row.validTo) <= 7 ? 'danger' : 'warning'" size="small">
              {{ getDaysUntilExpiry(row.validTo) }}天
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)" size="small">
              {{ getStatusLabel(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createdAt" label="提交时间" width="180" />
        <el-table-column label="操作" width="280" fixed="right">
          <template #default="{ row }">
            <el-button
              v-if="activeTab === 'pending'"
              type="success"
              size="small"
              :icon="Check"
              @click="handleAudit(row)"
            >
              通过
            </el-button>
            <el-button
              v-if="activeTab === 'pending'"
              type="danger"
              size="small"
              :icon="Close"
              @click="handleAudit(row)"
            >
              拒绝
            </el-button>
            <el-button
              v-if="activeTab === 'expiring'"
              type="warning"
              size="small"
              :icon="Bell"
              @click="handleSendReminder(row)"
            >
              发送提醒
            </el-button>
            <el-button
              type="primary"
              size="small"
              :icon="View"
              @click="handleViewDetail(row)"
            >
              详情
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-wrapper">
        <el-pagination
          v-model:current-page="pagination.current"
          v-model:page-size="pagination.pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="pagination.total"
          layout="total, sizes, prev, pager, next, jumper"
          @current-change="handlePageChange"
          @size-change="handlePageSizeChange"
        />
      </div>

      <el-empty
        v-if="!loading && paginatedList.length === 0"
        :description="activeTab === 'pending' ? '暂无待审核资质' : '暂无即将到期资质'"
      />
    </el-card>

    <el-dialog
      v-model="detailDialogVisible"
      title="资质详情"
      width="800px"
    >
      <div v-if="selectedAudit" class="audit-detail">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="ID">{{ selectedAudit.id }}</el-descriptions-item>
          <el-descriptions-item label="商家 ID">{{ selectedAudit.merchantId }}</el-descriptions-item>
          <el-descriptions-item label="商家名称">{{ selectedAudit.merchantName }}</el-descriptions-item>
          <el-descriptions-item label="资质类型">{{ getQualificationTypeLabel(selectedAudit.qualificationType) }}</el-descriptions-item>
          <el-descriptions-item label="资质名称" :span="2">{{ selectedAudit.qualificationName }}</el-descriptions-item>
          <el-descriptions-item label="证书编号" :span="2">{{ selectedAudit.certificateNumber }}</el-descriptions-item>
          <el-descriptions-item label="有效期" :span="2">
            {{ formatDate(selectedAudit.validFrom) }} 至 {{ formatDate(selectedAudit.validTo) }}
          </el-descriptions-item>
          <el-descriptions-item label="状态">
            <el-tag :type="getStatusType(selectedAudit.status)">
              {{ getStatusLabel(selectedAudit.status) }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="提交时间">{{ formatDate(selectedAudit.createdAt) }}</el-descriptions-item>
          <el-descriptions-item
            v-if="selectedAudit.auditReason"
            label="拒绝原因"
            :span="2"
          >
            {{ selectedAudit.auditReason }}
          </el-descriptions-item>
        </el-descriptions>

        <div v-if="selectedAudit.images && selectedAudit.images.length > 0" class="image-section">
          <h4>资质图片</h4>
          <div class="image-list">
            <el-image
              v-for="(img, index) in selectedAudit.images"
              :key="index"
              :src="img"
              :preview-src-list="selectedAudit.images!"
              fit="contain"
              style="width: 150px; height: 150px; margin-right: 10px; margin-bottom: 10px;"
            />
          </div>
        </div>
      </div>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="detailDialogVisible = false">关闭</el-button>
          <el-button
            v-if="activeTab === 'pending' && selectedAudit?.status === 'pending'"
            type="success"
            :loading="auditLoading"
            @click="handleAudit(selectedAudit!)"
          >
            审核通过
          </el-button>
          <el-button
            v-if="activeTab === 'pending' && selectedAudit?.status === 'pending'"
            type="danger"
            :loading="auditLoading"
            @click="handleAudit(selectedAudit!)"
          >
            审核拒绝
          </el-button>
        </div>
      </template>
    </el-dialog>

    <el-dialog
      v-model="auditDialogVisible"
      title="资质审核"
      width="700px"
    >
      <div v-if="selectedAudit" class="audit-content">
        <el-alert
          title="审核提示"
          type="info"
          :closable="false"
          style="margin-bottom: 20px"
        >
          <p>请仔细核对商家提交的资质信息，确保真实有效。</p>
          <p>审核通过后资质将生效，审核拒绝请说明原因。</p>
        </el-alert>

        <el-descriptions :column="2" border>
          <el-descriptions-item label="商家名称">{{ selectedAudit.merchantName }}</el-descriptions-item>
          <el-descriptions-item label="资质类型">{{ getQualificationTypeLabel(selectedAudit.qualificationType) }}</el-descriptions-item>
          <el-descriptions-item label="资质名称" :span="2">{{ selectedAudit.qualificationName }}</el-descriptions-item>
          <el-descriptions-item label="证书编号" :span="2">{{ selectedAudit.certificateNumber }}</el-descriptions-item>
          <el-descriptions-item label="有效期" :span="2">
            {{ formatDate(selectedAudit.validFrom) }} 至 {{ formatDate(selectedAudit.validTo) }}
          </el-descriptions-item>
        </el-descriptions>

        <div v-if="selectedAudit.images && selectedAudit.images.length > 0" class="image-section">
          <h4>资质图片</h4>
          <div class="image-list">
            <el-image
              v-for="(img, index) in selectedAudit.images"
              :key="index"
              :src="img"
              :preview-src-list="selectedAudit.images!"
              fit="contain"
              style="width: 150px; height: 150px; margin-right: 10px; margin-bottom: 10px;"
            />
          </div>
        </div>

        <el-form label-position="top" class="reject-form" style="margin-top: 20px">
          <el-form-item label="拒绝原因">
            <el-input
              v-model="rejectReason"
              type="textarea"
              :rows="3"
              placeholder="请输入拒绝原因（审核拒绝时必填）"
            />
          </el-form-item>
        </el-form>
      </div>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="auditDialogVisible = false">取消</el-button>
          <el-button
            type="success"
            :loading="auditLoading"
            @click="handleApprove"
          >
            通过
          </el-button>
          <el-button
            type="danger"
            :loading="auditLoading"
            @click="handleReject"
          >
            拒绝
          </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.compliance-audit-page {
  padding: 0;
}

.search-card {
  margin-top: 20px;
}

.search-form {
  margin-bottom: 0;
}

.table-card {
  margin-top: 20px;
}

.batch-actions {
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid #ebeef5;
  display: flex;
  align-items: center;
  gap: 12px;
}

.selected-info {
  color: #909399;
  font-size: 14px;
}

.pagination-wrapper {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

.audit-detail {
  padding: 10px 0;
}

.image-section {
  margin-top: 20px;
}

.image-section h4 {
  margin-bottom: 10px;
  font-size: 14px;
  color: #606266;
}

.image-list {
  display: flex;
  flex-wrap: wrap;
}

.audit-content {
  padding: 10px 0;
}

.reject-form {
  margin-top: 20px;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}
</style>

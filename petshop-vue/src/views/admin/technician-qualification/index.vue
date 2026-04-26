<script setup lang="ts">
defineOptions({
  name: 'TechnicianQualification'
})

import { ref, onMounted, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  getQualificationAudits,
  getQualificationAudit,
  auditQualification,
  getExpiringAudits,
  type QualificationAudit
} from '@/api/platform-operations'
import {
  Search,
  Refresh,
  Check,
  Close,
  View,
  Warning,
  Clock
} from '@element-plus/icons-vue'

const loading = ref(false)
const qualifications = ref<QualificationAudit[]>([])
const detailDialogVisible = ref(false)
const auditDialogVisible = ref(false)
const selectedQualification = ref<QualificationAudit | null>(null)
const rejectReason = ref('')
const auditLoading = ref(false)
const searchKeyword = ref('')
const selectedRows = ref<QualificationAudit[]>([])
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)
const qualificationTypeFilter = ref('')
const statusFilter = ref('')
const expiringDialogVisible = ref(false)
const expiringQualifications = ref<QualificationAudit[]>([])

const statusMap: Record<string, string> = {
  pending: '待审核',
  approved: '已通过',
  rejected: '已拒绝',
  expired: '已过期'
}

const statusTagMap: Record<string, string> = {
  pending: 'warning',
  approved: 'success',
  rejected: 'danger',
  expired: 'info'
}

const filteredQualifications = computed(() => {
  let result = qualifications.value

  if (searchKeyword.value) {
    const query = searchKeyword.value.toLowerCase()
    result = result.filter(q =>
      q.merchantName.toLowerCase().includes(query) ||
      q.qualificationName.toLowerCase().includes(query) ||
      q.certificateNumber.toLowerCase().includes(query)
    )
  }

  if (qualificationTypeFilter.value) {
    result = result.filter(q => q.qualificationType === qualificationTypeFilter.value)
  }

  if (statusFilter.value) {
    result = result.filter(q => q.status === statusFilter.value)
  }

  return result
})

const fetchQualifications = async () => {
  loading.value = true
  try {
    const params: Record<string, any> = {
      page: currentPage.value,
      size: pageSize.value
    }
    if (statusFilter.value) {
      params.status = statusFilter.value
    }
    if (qualificationTypeFilter.value) {
      params.qualificationType = qualificationTypeFilter.value
    }

    const res = await getQualificationAudits(params)
    qualifications.value = res.data || []
    total.value = res.data?.length || 0
  } catch {
    ElMessage.error('获取资质列表失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  currentPage.value = 1
  fetchQualifications()
}

const handleReset = () => {
  searchKeyword.value = ''
  qualificationTypeFilter.value = ''
  statusFilter.value = ''
  currentPage.value = 1
  fetchQualifications()
}

const handlePageChange = (page: number) => {
  currentPage.value = page
  fetchQualifications()
}

const handleSizeChange = (size: number) => {
  pageSize.value = size
  currentPage.value = 1
  fetchQualifications()
}

const handleSelectionChange = (rows: QualificationAudit[]) => {
  selectedRows.value = rows
}

const handleViewDetail = async (row: QualificationAudit) => {
  try {
    const res = await getQualificationAudit(row.id)
    selectedQualification.value = res.data
    detailDialogVisible.value = true
  } catch {
    ElMessage.error('获取资质详情失败')
  }
}

const handleAudit = (row: QualificationAudit) => {
  selectedQualification.value = row
  rejectReason.value = ''
  auditDialogVisible.value = true
}

const handleApprove = async () => {
  if (!selectedQualification.value) return
  try {
    await ElMessageBox.confirm('确认通过该资质审核？', '审核确认', {
      confirmButtonText: '确认',
      cancelButtonText: '取消',
      type: 'success'
    })
    auditLoading.value = true
    await auditQualification(selectedQualification.value.id, {
      status: 'approved'
    })
    ElMessage.success('资质审核已通过')
    fetchQualifications()
    auditDialogVisible.value = false
    detailDialogVisible.value = false
  } catch (err: unknown) {
    if (err !== 'cancel') {
      ElMessage.error('操作失败')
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
  if (!selectedQualification.value) return
  try {
    auditLoading.value = true
    await auditQualification(selectedQualification.value.id, {
      status: 'rejected',
      reason: rejectReason.value
    })
    ElMessage.success('已拒绝该资质')
    fetchQualifications()
    auditDialogVisible.value = false
    detailDialogVisible.value = false
  } catch {
    ElMessage.error('操作失败')
  } finally {
    auditLoading.value = false
  }
}

const handleBatchApprove = async () => {
  if (selectedRows.value.length === 0) {
    ElMessage.warning('请先选择要操作的资质')
    return
  }
  try {
    await ElMessageBox.confirm(
      `确认通过选中的 ${selectedRows.value.length} 个资质审核？`,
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
    fetchQualifications()
  } catch (err: unknown) {
    if (err !== 'cancel') {
      ElMessage.error('操作失败')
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
      `确认拒绝选中的 ${selectedRows.value.length} 个资质？`,
      '批量审核确认',
      {
        confirmButtonText: '确认',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    auditLoading.value = true
    for (const row of selectedRows.value) {
      await auditQualification(row.id, { status: 'rejected', reason: '批量拒绝' })
    }
    ElMessage.success('批量已拒绝')
    fetchQualifications()
  } catch (err: unknown) {
    if (err !== 'cancel') {
      ElMessage.error('操作失败')
    }
  } finally {
    auditLoading.value = false
  }
}

const handleViewExpiring = async () => {
  try {
    const res = await getExpiringAudits({ days: 30 })
    expiringQualifications.value = res.data || []
    expiringDialogVisible.value = true
  } catch {
    ElMessage.error('获取即将到期资质失败')
  }
}

const isValidDate = (dateStr: string) => {
  return dateStr && !isNaN(new Date(dateStr).getTime())
}

const formatDate = (dateStr: string) => {
  if (!dateStr) return '-'
  const date = new Date(dateStr)
  return date.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  })
}

const getDaysUntilExpiry = (validTo: string) => {
  if (!validTo) return null
  const now = new Date()
  const expiry = new Date(validTo)
  const diffTime = expiry.getTime() - now.getTime()
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
  return diffDays
}

onMounted(() => {
  fetchQualifications()
})
</script>

<template>
  <div class="qualification-page">
    <el-breadcrumb separator="/">
      <el-breadcrumb-item :to="{ path: '/admin' }">首页</el-breadcrumb-item>
      <el-breadcrumb-item>技师/兽医资质审核</el-breadcrumb-item>
    </el-breadcrumb>

    <el-card shadow="hover" class="search-card">
      <div class="search-bar">
        <el-input
          v-model="searchKeyword"
          placeholder="搜索资质名称、商家名称或证书编号"
          :prefix-icon="Search"
          clearable
          style="max-width: 300px"
          @keyup.enter="handleSearch"
        />
        <el-select
          v-model="qualificationTypeFilter"
          placeholder="资质类型"
          clearable
          style="width: 150px"
        >
          <el-option label="技师资格" value="technician" />
          <el-option label="兽医资格" value="veterinarian" />
          <el-option label="其他资质" value="other" />
        </el-select>
        <el-select
          v-model="statusFilter"
          placeholder="审核状态"
          clearable
          style="width: 120px"
        >
          <el-option label="待审核" value="pending" />
          <el-option label="已通过" value="approved" />
          <el-option label="已拒绝" value="rejected" />
          <el-option label="已过期" value="expired" />
        </el-select>
        <el-button type="primary" :icon="Search" @click="handleSearch">搜索</el-button>
        <el-button :icon="Refresh" @click="handleReset">重置</el-button>
        <el-button type="warning" :icon="Clock" @click="handleViewExpiring">
          即将到期
        </el-button>
        <div class="batch-actions">
          <el-button
            type="success"
            :disabled="selectedRows.length === 0"
            :loading="auditLoading"
            @click="handleBatchApprove"
          >
            批量通过
          </el-button>
          <el-button
            type="danger"
            :disabled="selectedRows.length === 0"
            :loading="auditLoading"
            @click="handleBatchReject"
          >
            批量拒绝
          </el-button>
        </div>
      </div>
    </el-card>

    <el-card shadow="hover" class="table-card">
      <template #header>
        <div class="card-header">
          <span class="title">资质审核列表</span>
          <el-button type="primary" @click="fetchQualifications" :loading="loading">
            刷新列表
          </el-button>
        </div>
      </template>

      <el-table
        :data="filteredQualifications"
        v-loading="loading"
        stripe
        style="width: 100%"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="id" label="资质 ID" width="80" />
        <el-table-column prop="merchantName" label="商家名称" min-width="150" />
        <el-table-column prop="qualificationName" label="资质名称" min-width="150" />
        <el-table-column prop="qualificationType" label="资质类型" width="120">
          <template #default="{ row }">
            <el-tag v-if="row.qualificationType === 'technician'" size="small">
              技师资格
            </el-tag>
            <el-tag v-else-if="row.qualificationType === 'veterinarian'" type="success" size="small">
              兽医资格
            </el-tag>
            <el-tag v-else type="info" size="small">
              其他资质
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="certificateNumber" label="证书编号" min-width="150" />
        <el-table-column label="有效期" width="220">
          <template #default="{ row }">
            <div class="validity-period">
              <span>{{ formatDate(row.validFrom) }} 至 {{ formatDate(row.validTo) }}</span>
              <el-tag
                v-if="getDaysUntilExpiry(row.validTo) && getDaysUntilExpiry(row.validTo)! <= 30"
                type="warning"
                size="small"
                style="margin-left: 8px"
              >
                <el-icon><Warning /></el-icon>
                {{ getDaysUntilExpiry(row.validTo) }}天到期
              </el-tag>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="审核状态" width="100">
          <template #default="{ row }">
            <el-tag :type="statusTagMap[row.status]" size="small">
              {{ statusMap[row.status] }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="280" fixed="right">
          <template #default="{ row }">
            <el-button
              v-if="row.status === 'pending'"
              type="success"
              size="small"
              :icon="Check"
              @click="handleAudit(row)"
            >
              审核通过
            </el-button>
            <el-button
              v-if="row.status === 'pending'"
              type="danger"
              size="small"
              :icon="Close"
              @click="handleAudit(row)"
            >
              审核拒绝
            </el-button>
            <el-button
              type="primary"
              size="small"
              :icon="View"
              @click="handleViewDetail(row)"
            >
              查看详情
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <el-pagination
        v-if="total > 0"
        :current-page="currentPage"
        :page-size="pageSize"
        :total="total"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="handleSizeChange"
        @current-change="handlePageChange"
        style="margin-top: 20px; justify-content: flex-end;"
      />

      <el-empty v-if="!loading && filteredQualifications.length === 0" description="暂无资质记录" />
    </el-card>

    <el-dialog v-model="detailDialogVisible" title="资质详情" width="700px">
      <div v-if="selectedQualification" class="qualification-detail">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="资质 ID">{{ selectedQualification.id }}</el-descriptions-item>
          <el-descriptions-item label="商家名称">{{ selectedQualification.merchantName }}</el-descriptions-item>
          <el-descriptions-item label="资质类型">
            <el-tag v-if="selectedQualification.qualificationType === 'technician'" size="small">
              技师资格
            </el-tag>
            <el-tag
              v-else-if="selectedQualification.qualificationType === 'veterinarian'"
              type="success"
              size="small"
            >
              兽医资格
            </el-tag>
            <el-tag v-else type="info" size="small">
              其他资质
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="资质名称">{{ selectedQualification.qualificationName }}</el-descriptions-item>
          <el-descriptions-item label="证书编号" :span="2">{{ selectedQualification.certificateNumber }}</el-descriptions-item>
          <el-descriptions-item label="有效期" :span="2">
            {{ formatDate(selectedQualification.validFrom) }} 至
            {{ formatDate(selectedQualification.validTo) }}
          </el-descriptions-item>
          <el-descriptions-item label="审核状态">
            <el-tag :type="statusTagMap[selectedQualification.status]" size="small">
              {{ statusMap[selectedQualification.status] }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="审核时间">
            {{ selectedQualification.auditedAt ? formatDate(selectedQualification.auditedAt) : '-' }}
          </el-descriptions-item>
          <el-descriptions-item
            v-if="selectedQualification.status === 'rejected'"
            label="拒绝原因"
            :span="2"
          >
            {{ selectedQualification.auditReason || '-' }}
          </el-descriptions-item>
        </el-descriptions>

        <div v-if="selectedQualification.images && selectedQualification.images.length > 0" class="images-section">
          <h4>资质证书图片</h4>
          <div class="image-grid">
            <el-image
              v-for="(image, index) in selectedQualification.images"
              :key="index"
              :src="image"
              :preview-src-list="selectedQualification.images"
              :initial-index="index"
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
            v-if="selectedQualification?.status === 'pending'"
            type="success"
            :loading="auditLoading"
            @click="handleApprove"
          >
            审核通过
          </el-button>
          <el-button
            v-if="selectedQualification?.status === 'pending'"
            type="danger"
            :loading="auditLoading"
            @click="handleAudit(selectedQualification!)"
          >
            审核拒绝
          </el-button>
        </div>
      </template>
    </el-dialog>

    <el-dialog v-model="auditDialogVisible" title="资质审核" width="600px">
      <div v-if="selectedQualification" class="audit-content">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="资质 ID">{{ selectedQualification.id }}</el-descriptions-item>
          <el-descriptions-item label="商家名称">{{ selectedQualification.merchantName }}</el-descriptions-item>
          <el-descriptions-item label="资质名称">{{ selectedQualification.qualificationName }}</el-descriptions-item>
          <el-descriptions-item label="证书编号" :span="2">{{ selectedQualification.certificateNumber }}</el-descriptions-item>
        </el-descriptions>

        <div v-if="selectedQualification.images && selectedQualification.images.length > 0" class="images-section">
          <h4>资质证书图片</h4>
          <div class="image-grid">
            <el-image
              v-for="(image, index) in selectedQualification.images"
              :key="index"
              :src="image"
              :preview-src-list="selectedQualification.images"
              :initial-index="index"
              fit="contain"
              style="width: 150px; height: 150px; margin-right: 10px; margin-bottom: 10px;"
            />
          </div>
        </div>

        <el-form label-position="top" class="reject-form">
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

    <el-dialog v-model="expiringDialogVisible" title="即将到期资质（30 天内）" width="800px">
      <el-table :data="expiringQualifications" stripe style="width: 100%">
        <el-table-column prop="merchantName" label="商家名称" min-width="150" />
        <el-table-column prop="qualificationName" label="资质名称" min-width="150" />
        <el-table-column prop="certificateNumber" label="证书编号" min-width="150" />
        <el-table-column label="有效期" width="200">
          <template #default="{ row }">
            {{ formatDate(row.validFrom) }} 至 {{ formatDate(row.validTo) }}
          </template>
        </el-table-column>
        <el-table-column label="剩余天数" width="100">
          <template #default="{ row }">
            <el-tag :type="getDaysUntilExpiry(row.validTo)! <= 7 ? 'danger' : 'warning'" size="small">
              {{ getDaysUntilExpiry(row.validTo) }}天
            </el-tag>
          </template>
        </el-table-column>
      </el-table>
      <template #footer>
        <el-button @click="expiringDialogVisible = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.qualification-page {
  padding: 0;
}

.search-card {
  margin-top: 20px;
  margin-bottom: 20px;
}

.search-bar {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.batch-actions {
  margin-left: auto;
  display: flex;
  gap: 10px;
}

.table-card {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.title {
  font-size: 16px;
  font-weight: 600;
}

.validity-period {
  display: flex;
  align-items: center;
}

.qualification-detail,
.audit-content {
  padding: 10px 0;
}

.images-section {
  margin-top: 20px;
}

.images-section h4 {
  margin-bottom: 10px;
  font-size: 14px;
  color: #606266;
}

.image-grid {
  display: flex;
  flex-wrap: wrap;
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

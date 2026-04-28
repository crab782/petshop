<script setup lang="ts">
import { ref, onMounted, reactive } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  getLoanApplications,
  approveLoanApplication,
  rejectLoanApplication,
  type MerchantLoanApplication
} from '@/api/finance'

const loading = ref(false)
const tableData = ref<MerchantLoanApplication[]>([])
const total = ref(0)
const currentPage = ref(1)
const pageSize = ref(10)

const searchForm = reactive({
  status: ''
})

const auditDialogVisible = ref(false)
const auditForm = reactive({
  id: 0,
  type: 'approve' as 'approve' | 'reject',
  approvedAmount: 0,
  approvedPeriod: 12,
  interestRate: 0.08,
  reviewComment: ''
})
const auditLoading = ref(false)

const statusOptions = [
  { label: '待审核', value: 'pending' },
  { label: '已批准', value: 'approved' },
  { label: '已拒绝', value: 'rejected' },
  { label: '已放款', value: 'disbursed' },
  { label: '已取消', value: 'cancelled' }
]

const fetchData = async () => {
  loading.value = true
  try {
    const res = await getLoanApplications({
      status: searchForm.status || undefined,
      page: currentPage.value - 1,
      size: pageSize.value
    })
    tableData.value = res.content
    total.value = res.totalElements
  } catch (error) {
    ElMessage.error('获取贷款申请列表失败')
    console.error('Error fetching loan applications:', error)
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  currentPage.value = 1
  fetchData()
}

const handleReset = () => {
  searchForm.status = ''
  handleSearch()
}

const handleSizeChange = (val: number) => {
  pageSize.value = val
  fetchData()
}

const handleCurrentChange = (val: number) => {
  currentPage.value = val
  fetchData()
}

const handleApprove = (row: MerchantLoanApplication) => {
  auditForm.id = row.id
  auditForm.type = 'approve'
  auditForm.approvedAmount = row.applyAmount
  auditForm.approvedPeriod = row.applyPeriod
  auditForm.interestRate = 0.08
  auditForm.reviewComment = ''
  auditDialogVisible.value = true
}

const handleReject = (row: MerchantLoanApplication) => {
  auditForm.id = row.id
  auditForm.type = 'reject'
  auditForm.reviewComment = ''
  auditDialogVisible.value = true
}

const handleAuditSubmit = async () => {
  if (auditForm.type === 'reject' && !auditForm.reviewComment) {
    ElMessage.warning('请填写拒绝原因')
    return
  }
  
  auditLoading.value = true
  try {
    const reviewerId = 1 // TODO: 从登录信息获取
    
    if (auditForm.type === 'approve') {
      await approveLoanApplication(
        auditForm.id,
        reviewerId,
        auditForm.approvedAmount,
        auditForm.approvedPeriod,
        auditForm.interestRate,
        auditForm.reviewComment
      )
      ElMessage.success('贷款申请已批准')
    } else {
      await rejectLoanApplication(
        auditForm.id,
        reviewerId,
        auditForm.reviewComment
      )
      ElMessage.success('贷款申请已拒绝')
    }
    
    auditDialogVisible.value = false
    fetchData()
  } catch (error) {
    ElMessage.error('操作失败')
    console.error('Error auditing application:', error)
  } finally {
    auditLoading.value = false
  }
}

const getStatusTag = (status: string) => {
  const map: Record<string, string> = {
    pending: 'warning',
    approved: 'success',
    rejected: 'danger',
    disbursed: 'primary',
    cancelled: 'info'
  }
  return map[status] || 'info'
}

const getStatusLabel = (status: string) => {
  const option = statusOptions.find(o => o.value === status)
  return option ? option.label : status
}

const formatAmount = (amount: number) => {
  return `¥${amount.toLocaleString()}`
}

const formatDate = (date: string) => {
  if (!date) return '-'
  return new Date(date).toLocaleString('zh-CN')
}

onMounted(() => {
  fetchData()
})
</script>

<template>
  <div class="loan-audit">
    <div class="page-header">
      <h1 class="page-title">贷款审核</h1>
    </div>

    <el-card shadow="hover" class="search-card">
      <el-form :inline="true" :model="searchForm">
        <el-form-item label="申请状态">
          <el-select v-model="searchForm.status" placeholder="请选择" clearable>
            <el-option
              v-for="item in statusOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">搜索</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card shadow="hover" class="table-card">
      <template #header>
        <span>申请列表</span>
      </template>

      <el-table :data="tableData" v-loading="loading" stripe>
        <el-table-column prop="applicationNo" label="申请编号" width="160" />
        <el-table-column prop="merchantId" label="商户ID" width="100" />
        <el-table-column prop="applyAmount" label="申请金额" width="120">
          <template #default="{ row }">
            {{ formatAmount(row.applyAmount) }}
          </template>
        </el-table-column>
        <el-table-column prop="applyPeriod" label="申请期限" width="100">
          <template #default="{ row }">
            {{ row.applyPeriod }}个月
          </template>
        </el-table-column>
        <el-table-column prop="creditScore" label="信用评分" width="100">
          <template #default="{ row }">
            <el-tag v-if="row.creditScore" :type="row.creditScore >= 700 ? 'success' : row.creditScore >= 600 ? 'warning' : 'danger'">
              {{ row.creditScore }}
            </el-tag>
            <span v-else>-</span>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusTag(row.status)">
              {{ getStatusLabel(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="submittedAt" label="申请时间" width="160">
          <template #default="{ row }">
            {{ formatDate(row.submittedAt || row.createdAt) }}
          </template>
        </el-table-column>
        <el-table-column prop="reviewComment" label="审核意见" min-width="150">
          <template #default="{ row }">
            {{ row.reviewComment || '-' }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="180" fixed="right">
          <template #default="{ row }">
            <template v-if="row.status === 'pending'">
              <el-button type="success" link @click="handleApprove(row)">批准</el-button>
              <el-button type="danger" link @click="handleReject(row)">拒绝</el-button>
            </template>
            <span v-else class="text-gray">已处理</span>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-wrapper">
        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>

    <el-dialog
      v-model="auditDialogVisible"
      :title="auditForm.type === 'approve' ? '批准贷款申请' : '拒绝贷款申请'"
      width="500px"
      :close-on-click-modal="false"
    >
      <el-form :model="auditForm" label-width="100px">
        <template v-if="auditForm.type === 'approve'">
          <el-form-item label="批准金额">
            <el-input-number v-model="auditForm.approvedAmount" :min="0" :step="10000" style="width: 100%" />
          </el-form-item>
          <el-form-item label="批准期限">
            <el-input-number v-model="auditForm.approvedPeriod" :min="1" :max="60" style="width: 100%" />
            <span class="form-tip">月</span>
          </el-form-item>
          <el-form-item label="利率">
            <el-input-number v-model="auditForm.interestRate" :min="0" :max="1" :step="0.01" :precision="4" style="width: 100%" />
          </el-form-item>
        </template>
        <el-form-item label="审核意见">
          <el-input v-model="auditForm.reviewComment" type="textarea" :rows="3" placeholder="请输入审核意见" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="auditDialogVisible = false">取消</el-button>
        <el-button 
          :type="auditForm.type === 'approve' ? 'success' : 'danger'" 
          @click="handleAuditSubmit" 
          :loading="auditLoading"
        >
          {{ auditForm.type === 'approve' ? '批准' : '拒绝' }}
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.loan-audit {
  padding: 20px;
}

.page-header {
  margin-bottom: 20px;
}

.page-title {
  font-size: 24px;
  font-weight: bold;
  color: #303133;
  margin: 0;
}

.search-card {
  margin-bottom: 20px;
}

.table-card {
  margin-bottom: 20px;
}

.pagination-wrapper {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

.form-tip {
  margin-left: 8px;
  color: #909399;
  font-size: 12px;
}

.text-gray {
  color: #909399;
}
</style>

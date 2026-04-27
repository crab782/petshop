<template>
  <div class="my-claims">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>我的理赔</span>
          <el-button type="primary" @click="handleSearch">刷新</el-button>
        </div>
      </template>

      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="理赔状态">
          <el-select v-model="searchForm.status" placeholder="请选择状态" clearable>
            <el-option label="已提交" value="submitted" />
            <el-option label="审核中" value="under_review" />
            <el-option label="已批准" value="approved" />
            <el-option label="已拒绝" value="rejected" />
            <el-option label="已赔付" value="paid" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">查询</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>

      <el-table :data="claims" v-loading="loading" stripe>
        <el-table-column prop="claimNumber" label="理赔号" width="180" />
        <el-table-column prop="policyNumber" label="保单号" width="180" />
        <el-table-column prop="claimAmount" label="理赔金额" width="120">
          <template #default="{ row }">
            ¥{{ row.claimAmount.toLocaleString() }}
          </template>
        </el-table-column>
        <el-table-column prop="approvedAmount" label="批准金额" width="120">
          <template #default="{ row }">
            <span v-if="row.approvedAmount">¥{{ row.approvedAmount.toLocaleString() }}</span>
            <span v-else>-</span>
          </template>
        </el-table-column>
        <el-table-column prop="reason" label="理赔原因" min-width="150" show-overflow-tooltip />
        <el-table-column prop="submittedAt" label="提交时间" width="180" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag v-if="row.status === 'submitted'" type="info">已提交</el-tag>
            <el-tag v-else-if="row.status === 'under_review'" type="warning">审核中</el-tag>
            <el-tag v-else-if="row.status === 'approved'" type="success">已批准</el-tag>
            <el-tag v-else-if="row.status === 'rejected'" type="danger">已拒绝</el-tag>
            <el-tag v-else-if="row.status === 'paid'" type="primary">已赔付</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="100" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link @click="handleViewDetail(row)">详情</el-button>
          </template>
        </el-table-column>
      </el-table>

      <el-pagination
        v-model:current-page="pagination.page"
        v-model:page-size="pagination.size"
        :page-sizes="[10, 20, 50, 100]"
        :total="pagination.total"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="handleSearch"
        @current-change="handleSearch"
        class="pagination"
      />
    </el-card>

    <el-dialog v-model="detailDialogVisible" title="理赔详情" width="700px">
      <el-descriptions :column="2" border v-if="currentClaim">
        <el-descriptions-item label="理赔号">{{ currentClaim.claimNumber }}</el-descriptions-item>
        <el-descriptions-item label="保单号">{{ currentClaim.policyNumber }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag v-if="currentClaim.status === 'submitted'" type="info">已提交</el-tag>
          <el-tag v-else-if="currentClaim.status === 'under_review'" type="warning">审核中</el-tag>
          <el-tag v-else-if="currentClaim.status === 'approved'" type="success">已批准</el-tag>
          <el-tag v-else-if="currentClaim.status === 'rejected'" type="danger">已拒绝</el-tag>
          <el-tag v-else-if="currentClaim.status === 'paid'" type="primary">已赔付</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="理赔金额">¥{{ currentClaim.claimAmount.toLocaleString() }}</el-descriptions-item>
        <el-descriptions-item label="批准金额">
          <span v-if="currentClaim.approvedAmount">¥{{ currentClaim.approvedAmount.toLocaleString() }}</span>
          <span v-else>-</span>
        </el-descriptions-item>
        <el-descriptions-item label="理赔原因" :span="2">{{ currentClaim.reason }}</el-descriptions-item>
        <el-descriptions-item label="理赔描述" :span="2">{{ currentClaim.description || '暂无' }}</el-descriptions-item>
        <el-descriptions-item label="提交时间">{{ currentClaim.submittedAt }}</el-descriptions-item>
        <el-descriptions-item label="审核时间">{{ currentClaim.reviewedAt || '暂无' }}</el-descriptions-item>
        <el-descriptions-item label="审核人">{{ currentClaim.reviewerName || '暂无' }}</el-descriptions-item>
        <el-descriptions-item label="审核意见">{{ currentClaim.reviewComment || '暂无' }}</el-descriptions-item>
        <el-descriptions-item label="赔付时间">{{ currentClaim.paidAt || '暂无' }}</el-descriptions-item>
        <el-descriptions-item label="创建时间">{{ currentClaim.createdAt }}</el-descriptions-item>
      </el-descriptions>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { getMyClaims, type InsuranceClaim } from '@/api/insurance'

const loading = ref(false)
const claims = ref<InsuranceClaim[]>([])
const detailDialogVisible = ref(false)
const currentClaim = ref<InsuranceClaim | null>(null)

const searchForm = reactive({
  status: ''
})

const pagination = reactive({
  page: 1,
  size: 10,
  total: 0
})

const userId = ref(1)

const fetchClaims = async () => {
  loading.value = true
  try {
    const params = {
      userId: userId.value,
      status: searchForm.status || undefined,
      page: pagination.page - 1,
      size: pagination.size
    }
    const data = await getMyClaims(params)
    claims.value = data.content || []
    pagination.total = data.totalElements || 0
  } catch (error) {
    ElMessage.error('获取理赔列表失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.page = 1
  fetchClaims()
}

const handleReset = () => {
  searchForm.status = ''
  handleSearch()
}

const handleViewDetail = (claim: InsuranceClaim) => {
  currentClaim.value = claim
  detailDialogVisible.value = true
}

onMounted(() => {
  fetchClaims()
})
</script>

<style scoped>
.my-claims {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.search-form {
  margin-bottom: 20px;
}

.pagination {
  margin-top: 20px;
  text-align: right;
}
</style>

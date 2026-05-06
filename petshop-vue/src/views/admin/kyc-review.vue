<template>
  <div class="kyc-review-container">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>KYC 认证审核</span>
        </div>
      </template>

      <el-form :inline="true" :model="queryParams" class="filter-form">
        <el-form-item label="认证类型">
          <el-select v-model="queryParams.kycType" placeholder="请选择" clearable>
            <el-option label="全部" value="" />
            <el-option label="法人认证" value="legal" />
            <el-option label="运营管理员认证" value="operator" />
            <el-option label="兽医认证" value="vet" />
          </el-select>
        </el-form-item>
        <el-form-item label="审核状态">
          <el-select v-model="queryParams.status" placeholder="请选择" clearable>
            <el-option label="全部" value="" />
            <el-option label="待审核" value="pending" />
            <el-option label="已通过" value="approved" />
            <el-option label="已拒绝" value="rejected" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleQuery">
            <el-icon><Search /></el-icon>
            查询
          </el-button>
          <el-button @click="handleReset">
            <el-icon><Refresh /></el-icon>
            重置
          </el-button>
        </el-form-item>
      </el-form>

      <el-table :data="kycList" v-loading="loading" style="width: 100%">
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="merchantId" label="商户ID" width="100" />
        <el-table-column prop="kycType" label="认证类型" width="150">
          <template #default="{ row }">
            {{ getKycTypeName(row.kycType) }}
          </template>
        </el-table-column>
        <el-table-column prop="legalName" label="姓名" width="120" />
        <el-table-column prop="idCardNumber" label="身份证号" width="200" />
        <el-table-column prop="bankName" label="开户银行" width="150" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)">{{ row.statusText }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="submissionTime" label="提交时间" width="180" />
        <el-table-column prop="reviewTime" label="审核时间" width="180" />
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link @click="handleView(row)">查看</el-button>
            <el-button
              v-if="row.status === 'pending'"
              type="success"
              link
              @click="handleReview(row, 'approved')"
            >
              通过
            </el-button>
            <el-button
              v-if="row.status === 'pending'"
              type="danger"
              link
              @click="handleReview(row, 'rejected')"
            >
              拒绝
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <el-pagination
        v-model:current-page="pagination.currentPage"
        v-model:page-size="pagination.pageSize"
        :page-sizes="[10, 20, 50, 100]"
        layout="total, sizes, prev, pager, next, jumper"
        :total="pagination.total"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
        class="pagination"
      />
    </el-card>

    <el-dialog v-model="reviewDialogVisible" title="审核认证" width="500px">
      <el-form :model="reviewForm" label-width="100px">
        <el-form-item label="审核结果">
          <el-radio-group v-model="reviewForm.status">
            <el-radio label="approved">通过</el-radio>
            <el-radio label="rejected">拒绝</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="审核备注">
          <el-input v-model="reviewForm.reviewComment" type="textarea" :rows="3" placeholder="请输入审核备注" />
        </el-form-item>
        <el-form-item v-if="reviewForm.status === 'rejected'" label="拒绝原因">
          <el-input v-model="reviewForm.rejectionReason" type="textarea" :rows="3" placeholder="请输入拒绝原因" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="reviewDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitReview">确定</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="detailDialogVisible" title="认证详情" width="800px">
      <el-descriptions :column="2" border v-if="currentDetail">
        <el-descriptions-item label="认证ID">{{ currentDetail.id }}</el-descriptions-item>
        <el-descriptions-item label="商户ID">{{ currentDetail.merchantId }}</el-descriptions-item>
        <el-descriptions-item label="认证类型">{{ getKycTypeName(currentDetail.kycType) }}</el-descriptions-item>
        <el-descriptions-item label="姓名">{{ currentDetail.legalName }}</el-descriptions-item>
        <el-descriptions-item label="身份证号">{{ currentDetail.idCardNumber }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="getStatusType(currentDetail.status)">{{ currentDetail.statusText }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="银行名称">{{ currentDetail.bankName }}</el-descriptions-item>
        <el-descriptions-item label="银行账号">{{ currentDetail.bankAccount }}</el-descriptions-item>
        <el-descriptions-item label="账户名称">{{ currentDetail.bankAccountName }}</el-descriptions-item>
        <el-descriptions-item label="提交时间">{{ currentDetail.submissionTime }}</el-descriptions-item>
        <el-descriptions-item label="审核时间" :span="2">{{ currentDetail.reviewTime || '-' }}</el-descriptions-item>
        <el-descriptions-item label="审核备注" :span="2">{{ currentDetail.reviewComment || '-' }}</el-descriptions-item>
        <el-descriptions-item label="拒绝原因" :span="2">{{ currentDetail.rejectionReason || '-' }}</el-descriptions-item>
      </el-descriptions>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Refresh } from '@element-plus/icons-vue'
import { getKYCList, reviewKYC } from '@/api/merchant/merchant-kyc'

const loading = ref(false)
const kycList = ref<any[]>([])
const reviewDialogVisible = ref(false)
const detailDialogVisible = ref(false)
const currentDetail = ref<any>(null)
const reviewingId = ref<number>(0)

const queryParams = reactive({
  kycType: '',
  status: ''
})

const pagination = reactive({
  currentPage: 1,
  pageSize: 10,
  total: 0
})

const reviewForm = reactive({
  status: 'approved',
  reviewComment: '',
  rejectionReason: ''
})

const getKycTypeName = (type: string) => {
  const map: Record<string, string> = {
    legal: '法人认证',
    operator: '运营管理员认证',
    vet: '兽医认证'
  }
  return map[type] || type
}

const getStatusType = (status: string) => {
  const map: Record<string, string> = {
    pending: 'warning',
    approved: 'success',
    rejected: 'danger'
  }
  return map[status] || 'info'
}

const loadData = async () => {
  loading.value = true
  try {
    const res = await getKYCList({
      pageNum: pagination.currentPage,
      pageSize: pagination.pageSize,
      status: queryParams.status,
      kycType: queryParams.kycType
    })
    if (res.data.code === 200) {
      kycList.value = res.data.data.records || []
      pagination.total = res.data.data.total || 0
    }
  } catch (error) {
    ElMessage.error('加载数据失败')
  } finally {
    loading.value = false
  }
}

const handleQuery = () => {
  pagination.currentPage = 1
  loadData()
}

const handleReset = () => {
  queryParams.kycType = ''
  queryParams.status = ''
  pagination.currentPage = 1
  loadData()
}

const handleView = (row: any) => {
  currentDetail.value = row
  detailDialogVisible.value = true
}

const handleReview = (row: any, status: string) => {
  reviewingId.value = row.id
  reviewForm.status = status
  reviewForm.reviewComment = ''
  reviewForm.rejectionReason = ''
  reviewDialogVisible.value = true
}

const submitReview = async () => {
  try {
    const res = await reviewKYC(reviewingId.value, reviewForm)
    if (res.data.code === 200) {
      ElMessage.success('审核成功')
      reviewDialogVisible.value = false
      loadData()
    }
  } catch (error) {
    ElMessage.error('审核失败')
  }
}

const handleSizeChange = (size: number) => {
  pagination.pageSize = size
  loadData()
}

const handleCurrentChange = (page: number) => {
  pagination.currentPage = page
  loadData()
}

onMounted(() => {
  loadData()
})
</script>

<style scoped>
.kyc-review-container {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.filter-form {
  margin-bottom: 20px;
}

.pagination {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}
</style>

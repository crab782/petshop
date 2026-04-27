<template>
  <div class="application-status-container">
    <el-card class="status-card">
      <template #header>
        <div class="card-header">
          <h2>申请进度查询</h2>
          <el-button type="primary" @click="goToApply">
            <el-icon><Plus /></el-icon>
            新的申请
          </el-button>
        </div>
      </template>

      <div class="filter-section">
        <el-form :inline="true" :model="queryParams">
          <el-form-item label="关键字">
            <el-input
              v-model="queryParams.keyword"
              placeholder="商户名称/申请编号"
              clearable
              style="width: 200px"
              @keyup.enter="handleSearch"
            />
          </el-form-item>

          <el-form-item label="商户类型">
            <el-select
              v-model="queryParams.merchantType"
              placeholder="全部"
              clearable
              style="width: 150px"
            >
              <el-option label="个体工商户" value="individual" />
              <el-option label="企业商户" value="enterprise" />
              <el-option label="连锁品牌" value="chain" />
            </el-select>
          </el-form-item>

          <el-form-item label="申请状态">
            <el-select
              v-model="queryParams.status"
              placeholder="全部"
              clearable
              style="width: 150px"
            >
              <el-option label="待审核" value="pending" />
              <el-option label="审核中" value="reviewing" />
              <el-option label="已通过" value="approved" />
              <el-option label="已驳回" value="rejected" />
              <el-option label="已撤回" value="withdrawn" />
            </el-select>
          </el-form-item>

          <el-form-item>
            <el-button type="primary" @click="handleSearch">查询</el-button>
            <el-button @click="handleReset">重置</el-button>
          </el-form-item>
        </el-form>
      </div>

      <el-table
        v-loading="loading"
        :data="tableData"
        border
        stripe
        style="width: 100%"
      >
        <el-table-column prop="applicationNo" label="申请编号" width="160" />
        <el-table-column prop="merchantType" label="商户类型" width="120">
          <template #default="{ row }">
            <span>
              {{ getMerchantTypeText(row.merchantType) }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="merchantName" label="商户名称" min-width="180" />
        <el-table-column prop="contactPerson" label="联系人" width="100" />
        <el-table-column prop="contactPhone" label="联系电话" width="120" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="rejectReason" label="驳回原因" min-width="150" show-overflow-tooltip />
        <el-table-column prop="createdAt" label="申请时间" width="160">
          <template #default="{ row }">
            {{ formatDate(row.createdAt) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button
              link
              type="primary"
              size="small"
              @click="handleViewDetail(row)"
            >
              详情
            </el-button>
            <el-button
              v-if="row.status === 'pending'"
              link
              type="warning"
              size="small"
              @click="handleWithdraw(row)"
            >
              撤回
            </el-button>
            <el-button
              v-if="row.status === 'rejected'"
              link
              type="success"
              size="small"
              @click="handleReapply(row)"
            >
              重新申请
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-section">
        <el-pagination
          v-model:current-page="pagination.page"
          v-model:page-size="pagination.pageSize"
          :total="pagination.total"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handlePageChange"
        />
      </div>
    </el-card>

    <el-dialog
      v-model="dialogVisible"
      title="申请详情"
      width="800px"
      :close-on-click-modal="false"
    >
      <el-descriptions
        v-if="currentApplication"
        :column="2"
        border
      >
        <el-descriptions-item label="申请编号">
          {{ currentApplication.applicationNo }}
        </el-descriptions-item>
        <el-descriptions-item label="商户类型">
          {{ getMerchantTypeText(currentApplication.merchantType) }}
        </el-descriptions-item>
        <el-descriptions-item label="商户名称" :span="2">
          {{ currentApplication.merchantName }}
        </el-descriptions-item>
        <el-descriptions-item
          v-if="currentApplication.brandName"
          label="品牌名称"
        >
          {{ currentApplication.brandName }}
        </el-descriptions-item>
        <el-descriptions-item
          v-if="currentApplication.creditCode"
          label="统一社会信用代码"
          :span="2"
        >
          {{ currentApplication.creditCode }}
        </el-descriptions-item>
        <el-descriptions-item label="联系人">
          {{ currentApplication.contactPerson }}
        </el-descriptions-item>
        <el-descriptions-item label="联系电话">
          {{ currentApplication.contactPhone }}
        </el-descriptions-item>
        <el-descriptions-item label="邮箱" :span="2">
          {{ currentApplication.contactEmail }}
        </el-descriptions-item>
        <el-descriptions-item
          v-if="currentApplication.businessAddress"
          label="经营地址"
          :span="2"
        >
          {{ currentApplication.businessAddress }}
        </el-descriptions-item>
        <el-descriptions-item
          v-if="currentApplication.businessScope"
          label="经营范围"
          :span="2"
        >
          {{ currentApplication.businessScope }}
        </el-descriptions-item>
        <el-descriptions-item
          v-if="currentApplication.chainStoreCount"
          label="门店数量"
        >
          {{ currentApplication.chainStoreCount }}家
        </el-descriptions-item>
        <el-descriptions-item label="申请状态">
          <el-tag :type="getStatusType(currentApplication.status)">
            {{ getStatusText(currentApplication.status) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="申请时间">
          {{ formatDate(currentApplication.createdAt) }}
        </el-descriptions-item>
        <el-descriptions-item
          v-if="currentApplication.rejectReason"
          label="驳回原因"
          :span="2"
        >
          {{ currentApplication.rejectReason }}
        </el-descriptions-item>
        <el-descriptions-item
          v-if="currentApplication.withdrawReason"
          label="撤回原因"
          :span="2"
        >
          {{ currentApplication.withdrawReason }}
        </el-descriptions-item>
        <el-descriptions-item
          v-if="currentApplication.remarks"
          label="备注"
          :span="2"
        >
          {{ currentApplication.remarks }}
        </el-descriptions-item>
      </el-descriptions>

      <template #footer>
        <el-button @click="dialogVisible = false">关闭</el-button>
        <el-button
          v-if="currentApplication?.status === 'pending'"
          type="warning"
          @click="handleWithdrawConfirm"
        >
          撤回申请
        </el-button>
      </template>
    </el-dialog>

    <el-dialog
      v-model="withdrawDialogVisible"
      title="撤回申请"
      width="500px"
    >
      <el-form :model="withdrawForm" label-width="80px">
        <el-form-item label="撤回原因" required>
          <el-input
            v-model="withdrawForm.reason"
            type="textarea"
            :rows="4"
            placeholder="请输入撤回原因"
            maxlength="200"
            show-word-limit
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="withdrawDialogVisible = false">取消</el-button>
        <el-button type="warning" @click="handleWithdrawSubmit">确认撤回</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  getMyApplications,
  withdrawApplication,
  type MerchantApplication,
} from '@/api/merchant/merchant-application'

const router = useRouter()
const loading = ref(false)
const tableData = ref<MerchantApplication[]>([])
const dialogVisible = ref(false)
const withdrawDialogVisible = ref(false)
const currentApplication = ref<MerchantApplication | null>(null)

const queryParams = reactive({
  keyword: '',
  merchantType: '',
  status: '',
})

const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0,
})

const withdrawForm = reactive({
  reason: '',
})

const getMerchantTypeText = (type: string) => {
  const typeMap: Record<string, string> = {
    individual: '个体工商户',
    enterprise: '企业商户',
    chain: '连锁品牌',
  }
  return typeMap[type] || type
}

const getStatusText = (status: string) => {
  const statusMap: Record<string, string> = {
    pending: '待审核',
    reviewing: '审核中',
    approved: '已通过',
    rejected: '已驳回',
    withdrawn: '已撤回',
  }
  return statusMap[status] || status
}

const getStatusType = (status: string) => {
  const typeMap: Record<string, any> = {
    pending: 'warning',
    reviewing: 'primary',
    approved: 'success',
    rejected: 'danger',
    withdrawn: 'info',
  }
  return typeMap[status] || 'info'
}

const formatDate = (dateStr?: string) => {
  if (!dateStr) return '-'
  const date = new Date(dateStr)
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  })
}

const loadData = async () => {
  loading.value = true
  try {
    const res = await getMyApplications(pagination.page, pagination.pageSize)
    tableData.value = res.list || []
    pagination.total = res.total || 0
  } catch (error) {
    console.error('加载数据失败:', error)
    ElMessage.error('加载数据失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.page = 1
  loadData()
}

const handleReset = () => {
  queryParams.keyword = ''
  queryParams.merchantType = ''
  queryParams.status = ''
  pagination.page = 1
  loadData()
}

const handleSizeChange = () => {
  loadData()
}

const handlePageChange = () => {
  loadData()
}

const handleViewDetail = (row: MerchantApplication) => {
  currentApplication.value = row
  dialogVisible.value = true
}

const handleWithdraw = (row: MerchantApplication) => {
  currentApplication.value = row
  withdrawForm.reason = ''
  withdrawDialogVisible.value = true
}

const handleWithdrawConfirm = async () => {
  if (!withdrawForm.reason.trim()) {
    ElMessage.warning('请输入撤回原因')
    return
  }

  if (!currentApplication.value?.id) return

  try {
    await withdrawApplication(currentApplication.value.id, withdrawForm.reason)
    ElMessage.success('撤回成功')
    withdrawDialogVisible.value = false
    dialogVisible.value = false
    loadData()
  } catch (error) {
    console.error('撤回申请失败:', error)
  }
}

const handleWithdrawSubmit = () => {
  handleWithdrawConfirm()
}

const handleReapply = (row: MerchantApplication) => {
  router.push(`/merchant/application/${row.merchantType}`)
}

const goToApply = () => {
  router.push('/merchant/application')
}

onMounted(() => {
  loadData()
})
</script>

<style scoped lang="scss">
.application-status-container {
  max-width: 1400px;
  margin: 0 auto;
  padding: 24px;

  .status-card {
    .card-header {
      display: flex;
      align-items: center;
      justify-content: space-between;

      h2 {
        margin: 0;
        font-size: 20px;
        color: #303133;
      }
    }

    .filter-section {
      margin-bottom: 16px;
    }

    .pagination-section {
      margin-top: 24px;
      display: flex;
      justify-content: flex-end;
    }
  }
}
</style>

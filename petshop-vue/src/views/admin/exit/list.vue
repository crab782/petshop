<template>
  <div class="merchant-exit-list-container">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>退出管理列表</span>
        </div>
      </template>

      <el-form :inline="true" :model="queryParams" class="filter-form" style="margin-bottom: 20px">
        <el-form-item label="审核状态">
          <el-select v-model="queryParams.reviewStatus" placeholder="请选择" clearable @change="handleQuery">
            <el-option label="全部" value="" />
            <el-option label="申请中" value="applying" />
            <el-option label="审核中" value="reviewing" />
            <el-option label="已批准" value="approved" />
            <el-option label="已驳回" value="rejected" />
            <el-option label="已完成" value="completed" />
          </el-select>
        </el-form-item>
        <el-form-item label="退出类型">
          <el-select v-model="queryParams.exitType" placeholder="请选择" clearable @change="handleQuery">
            <el-option label="全部" value="" />
            <el-option label="主动退出" value="voluntary" />
            <el-option label="强制清退" value="forced" />
          </el-select>
        </el-form-item>
        <el-form-item label="退出状态">
          <el-select v-model="queryParams.status" placeholder="请选择" clearable @change="handleQuery">
            <el-option label="全部" value="" />
            <el-option label="正常" value="active" />
            <el-option label="已冻结" value="frozen" />
            <el-option label="结算中" value="settling" />
            <el-option label="已注销" value="cancelled" />
          </el-select>
        </el-form-item>
        <el-form-item label="关键字">
          <el-input v-model="queryParams.keyword" placeholder="搜索退出原因" clearable @change="handleQuery" />
        </el-form-item>
        <el-form-item label="时间范围">
          <el-date-picker
            v-model="dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            @change="handleDateChange"
          />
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

      <el-table :data="exitList" v-loading="loading" style="width: 100%">
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="merchantId" label="商户ID" width="100" />
        <el-table-column prop="exitType" label="退出类型" width="120">
          <template #default="{ row }">
            <el-tag :type="row.exitType === 'voluntary' ? 'primary' : 'danger'">
              {{ row.exitTypeLabel }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="exitReason" label="退出原因" min-width="150" />
        <el-table-column prop="reviewStatus" label="审核状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getReviewStatusType(row.reviewStatus)">
              {{ row.reviewStatusLabel }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="退出状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)">
              {{ row.statusLabel }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="settlementAmount" label="结算金额" width="120">
          <template #default="{ row }">
            {{ row.settlementAmount ? '¥' + row.settlementAmount : '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="applyTime" label="申请时间" width="180" />
        <el-table-column label="操作" width="250" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link @click="handleView(row)">查看</el-button>
            <el-button
              v-if="row.status === 'frozen'"
              type="success"
              link
              @click="handleUnfreeze(row)"
            >
              解冻
            </el-button>
            <el-button
              v-if="row.reviewStatus === 'applying' || row.reviewStatus === 'reviewing'"
              type="success"
              link
              @click="handleReview(row, 'approved')"
            >
              通过
            </el-button>
            <el-button
              v-if="row.reviewStatus === 'applying' || row.reviewStatus === 'reviewing'"
              type="danger"
              link
              @click="handleReview(row, 'rejected')"
            >
              驳回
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

    <el-dialog v-model="detailDialogVisible" title="退出申请详情" width="800px">
      <el-descriptions :column="2" border v-if="currentExit">
        <el-descriptions-item label="退出申请编号">{{ currentExit.id }}</el-descriptions-item>
        <el-descriptions-item label="商户ID">{{ currentExit.merchantId }}</el-descriptions-item>
        <el-descriptions-item label="退出类型">{{ currentExit.exitTypeLabel }}</el-descriptions-item>
        <el-descriptions-item label="退出原因">{{ currentExit.exitReason }}</el-descriptions-item>
        <el-descriptions-item label="退出说明" :span="2">{{ currentExit.exitDescription || '-' }}</el-descriptions-item>
        <el-descriptions-item label="结算金额">{{ currentExit.settlementAmount ? '¥' + currentExit.settlementAmount : '-' }}</el-descriptions-item>
        <el-descriptions-item label="待退款金额">{{ currentExit.pendingRefundAmount ? '¥' + currentExit.pendingRefundAmount : '-' }}</el-descriptions-item>
        <el-descriptions-item label="申请时间">{{ currentExit.applyTime }}</el-descriptions-item>
        <el-descriptions-item label="审核状态">{{ currentExit.reviewStatusLabel }}</el-descriptions-item>
        <el-descriptions-item label="审核人">{{ currentExit.reviewerName || '-' }}</el-descriptions-item>
        <el-descriptions-item label="审核时间">{{ currentExit.reviewedAt || '-' }}</el-descriptions-item>
        <el-descriptions-item label="审核意见" :span="2">{{ currentExit.reviewComment || '-' }}</el-descriptions-item>
        <el-descriptions-item label="资质已注销">
          <el-tag :type="currentExit.qualificationsCancelled ? 'success' : 'info'">
            {{ currentExit.qualificationsCancelled ? '是' : '否' }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="账户已关闭">
          <el-tag :type="currentExit.accountClosed ? 'success' : 'info'">
            {{ currentExit.accountClosed ? '是' : '否' }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="关闭时间">{{ currentExit.closedAt || '-' }}</el-descriptions-item>
        <el-descriptions-item label="关闭原因">{{ currentExit.closureReason || '-' }}</el-descriptions-item>
      </el-descriptions>
    </el-dialog>

    <el-dialog
      v-model="reviewDialogVisible"
      :title="reviewForm.reviewResult === 'approved' ? '通过审核' : '驳回申请'"
      width="500px"
    >
      <el-form :model="reviewForm" label-width="100px">
        <el-form-item label="审核结果">
          <el-radio-group v-model="reviewForm.reviewResult">
            <el-radio label="approved">通过</el-radio>
            <el-radio label="rejected">驳回</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="审核意见">
          <el-input
            v-model="reviewForm.reviewComment"
            type="textarea"
            :rows="4"
            placeholder="请填写审核意见"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="reviewDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitReview" :loading="submitting">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { Search, Refresh } from '@element-plus/icons-vue'
import { getExitList, reviewExit, unfreezeMerchant } from '@/api/merchant/merchant-exit'

const router = useRouter()
const loading = ref(false)
const submitting = ref(false)
const exitList = ref<any[]>([])
const dateRange = ref<string[]>([])

const queryParams = reactive({
  reviewStatus: '',
  exitType: '',
  status: '',
  keyword: '',
  startDate: '',
  endDate: ''
})

const pagination = reactive({
  currentPage: 1,
  pageSize: 10,
  total: 0
})

const detailDialogVisible = ref(false)
const reviewDialogVisible = ref(false)
const currentExit = ref<any>(null)
const reviewForm = reactive({
  id: 0,
  reviewResult: 'approved' as 'approved' | 'rejected',
  reviewComment: ''
})

const loadExitList = async () => {
  loading.value = true
  try {
    const params = {
      page: pagination.currentPage,
      pageSize: pagination.pageSize,
      ...queryParams
    }
    const res = await getExitList(params as any)
    exitList.value = res.data.data.records || []
    pagination.total = res.data.data.total || 0
  } catch (error) {
    ElMessage.error('加载退出列表失败')
  } finally {
    loading.value = false
  }
}

const handleQuery = () => {
  pagination.currentPage = 1
  loadExitList()
}

const handleReset = () => {
  queryParams.reviewStatus = ''
  queryParams.exitType = ''
  queryParams.status = ''
  queryParams.keyword = ''
  queryParams.startDate = ''
  queryParams.endDate = ''
  dateRange.value = []
  pagination.currentPage = 1
  loadExitList()
}

const handleDateChange = (val: string[]) => {
  if (val && val.length === 2) {
    queryParams.startDate = val[0]
    queryParams.endDate = val[1]
  } else {
    queryParams.startDate = ''
    queryParams.endDate = ''
  }
}

const handleSizeChange = (size: number) => {
  pagination.pageSize = size
  loadExitList()
}

const handleCurrentChange = (page: number) => {
  pagination.currentPage = page
  loadExitList()
}

const handleView = (row: any) => {
  currentExit.value = row
  detailDialogVisible.value = true
}

const handleUnfreeze = async (row: any) => {
  try {
    await unfreezeMerchant(row.merchantId)
    ElMessage.success('解冻成功')
    loadExitList()
  } catch (error) {
    ElMessage.error('解冻失败')
  }
}

const handleReview = (row: any, result: 'approved' | 'rejected') => {
  reviewForm.id = row.id
  reviewForm.reviewResult = result
  reviewForm.reviewComment = ''
  reviewDialogVisible.value = true
}

const submitReview = async () => {
  if (!reviewForm.reviewComment) {
    ElMessage.warning('请填写审核意见')
    return
  }

  submitting.value = true
  try {
    await reviewExit(reviewForm.id, reviewForm)
    ElMessage.success('审核成功')
    reviewDialogVisible.value = false
    loadExitList()
  } catch (error) {
    ElMessage.error('审核失败')
  } finally {
    submitting.value = false
  }
}

const getReviewStatusType = (status: string) => {
  const typeMap: Record<string, string> = {
    'applying': 'info',
    'reviewing': 'warning',
    'approved': 'success',
    'rejected': 'danger',
    'completed': 'success'
  }
  return typeMap[status] || 'info'
}

const getStatusType = (status: string) => {
  const typeMap: Record<string, string> = {
    'active': 'success',
    'frozen': 'danger',
    'settling': 'warning',
    'cancelled': 'info'
  }
  return typeMap[status] || 'info'
}

onMounted(() => {
  loadExitList()
})
</script>

<style scoped>
.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
</style>

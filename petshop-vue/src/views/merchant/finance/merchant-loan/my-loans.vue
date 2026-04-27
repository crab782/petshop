<template>
  <div class="my-loans">
    <el-card class="page-header">
      <template #header>
        <div class="header-content">
          <h2>我的贷款</h2>
          <el-button type="primary" @click="goToApply">申请贷款</el-button>
        </div>
      </template>
    </el-card>

    <el-row :gutter="20" class="stats-row">
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-value">{{ loanStats.totalLoans }}</div>
          <div class="stat-label">贷款总数</div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card active">
          <div class="stat-value">{{ loanStats.activeLoans }}</div>
          <div class="stat-label">进行中</div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card completed">
          <div class="stat-value">{{ loanStats.completedLoans }}</div>
          <div class="stat-label">已完成</div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card overdue">
          <div class="stat-value">{{ loanStats.overdueLoans }}</div>
          <div class="stat-label">逾期</div>
        </el-card>
      </el-col>
    </el-row>

    <el-card>
      <el-tabs v-model="activeTab" @tab-change="handleTabChange">
        <el-tab-pane label="我的贷款" name="loans">
          <el-table :data="loans" v-loading="loansLoading" stripe>
            <el-table-column prop="loanNo" label="贷款编号" width="180" />
            <el-table-column prop="loanAmount" label="贷款金额" width="120">
              <template #default="{ row }">
                {{ formatMoney(row.loanAmount) }}
              </template>
            </el-table-column>
            <el-table-column prop="period" label="期限" width="80">
              <template #default="{ row }">
                {{ row.period }}个月
              </template>
            </el-table-column>
            <el-table-column prop="interestRate" label="年化利率" width="100">
              <template #default="{ row }">
                {{ (row.interestRate * 100).toFixed(2) }}%
              </template>
            </el-table-column>
            <el-table-column prop="monthlyPayment" label="月供" width="120">
              <template #default="{ row }">
                {{ formatMoney(row.monthlyPayment) }}
              </template>
            </el-table-column>
            <el-table-column prop="status" label="状态" width="100">
              <template #default="{ row }">
                <el-tag :type="getStatusType(row.status)">
                  {{ getStatusText(row.status) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="disbursedAt" label="放款时间" width="180">
              <template #default="{ row }">
                {{ formatDate(row.disbursedAt) }}
              </template>
            </el-table-column>
            <el-table-column label="操作" fixed="right" width="200">
              <template #default="{ row }">
                <el-button type="primary" link @click="viewDetail(row)">详情</el-button>
                <el-button type="primary" link @click="repay(row)" v-if="row.status === 'active'">
                  还款
                </el-button>
              </template>
            </el-table-column>
          </el-table>

          <el-pagination
            v-model:current-page="loansPage"
            :page-size="10"
            :total="loansTotal"
            layout="total, prev, pager, next"
            @current-change="loadLoans"
            class="pagination"
          />
        </el-tab-pane>

        <el-tab-pane label="申请记录" name="applications">
          <el-table :data="applications" v-loading="applicationsLoading" stripe>
            <el-table-column prop="applicationNo" label="申请编号" width="180" />
            <el-table-column prop="applyAmount" label="申请金额" width="120">
              <template #default="{ row }">
                {{ formatMoney(row.applyAmount) }}
              </template>
            </el-table-column>
            <el-table-column prop="applyPeriod" label="申请期限" width="100">
              <template #default="{ row }">
                {{ row.applyPeriod }}个月
              </template>
            </el-table-column>
            <el-table-column prop="approvedAmount" label="批准金额" width="120">
              <template #default="{ row }">
                {{ row.approvedAmount ? formatMoney(row.approvedAmount) : '-' }}
              </template>
            </el-table-column>
            <el-table-column prop="status" label="状态" width="100">
              <template #default="{ row }">
                <el-tag :type="getApplicationStatusType(row.status)">
                  {{ getApplicationStatusText(row.status) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="submittedAt" label="提交时间" width="180">
              <template #default="{ row }">
                {{ formatDate(row.submittedAt) }}
              </template>
            </el-table-column>
            <el-table-column prop="reviewComment" label="审核意见" min-width="150">
              <template #default="{ row }">
                {{ row.reviewComment || '-' }}
              </template>
            </el-table-column>
            <el-table-column label="操作" fixed="right" width="100">
              <template #default="{ row }">
                <el-button type="primary" link @click="viewApplicationDetail(row)">详情</el-button>
              </template>
            </el-table-column>
          </el-table>

          <el-pagination
            v-model:current-page="applicationsPage"
            :page-size="10"
            :total="applicationsTotal"
            layout="total, prev, pager, next"
            @current-change="loadApplications"
            class="pagination"
          />
        </el-tab-pane>
      </el-tabs>
    </el-card>

    <el-dialog v-model="repayDialogVisible" title="还款" width="500px">
      <el-form :model="repayForm" label-width="100px">
        <el-form-item label="贷款编号">
          <span>{{ currentLoan?.loanNo }}</span>
        </el-form-item>
        <el-form-item label="贷款金额">
          <span>{{ formatMoney(currentLoan?.loanAmount || 0) }}</span>
        </el-form-item>
        <el-form-item label="月供金额">
          <span>{{ formatMoney(currentLoan?.monthlyPayment || 0) }}</span>
        </el-form-item>
        <el-form-item label="还款方式">
          <el-radio-group v-model="repayForm.type">
            <el-radio value="current">当期还款</el-radio>
            <el-radio value="prepay">提前还款</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="还款金额" v-if="repayForm.type === 'current'">
          <el-input-number v-model="repayForm.amount" :min="0" style="width: 100%" />
        </el-form-item>
        <el-form-item label="还款金额" v-else>
          <span>{{ formatMoney(prepaymentAmount) }}</span>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="repayDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="confirmRepay" :loading="repayLoading">确认还款</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import {
  getMyLoans,
  getMyApplications,
  getLoanStats,
  repayLoan,
  calculatePrepayment,
  type MerchantLoan,
  type MerchantLoanApplication,
  type LoanStats
} from '@/api/merchant-loan'

const router = useRouter()

const activeTab = ref('loans')
const loansLoading = ref(false)
const applicationsLoading = ref(false)
const repayLoading = ref(false)
const repayDialogVisible = ref(false)

const loans = ref<MerchantLoan[]>([])
const applications = ref<MerchantLoanApplication[]>([])
const currentLoan = ref<MerchantLoan | null>(null)
const prepaymentAmount = ref(0)

const loansPage = ref(1)
const loansTotal = ref(0)
const applicationsPage = ref(1)
const applicationsTotal = ref(0)

const loanStats = ref<LoanStats>({
  totalLoans: 0,
  activeLoans: 0,
  completedLoans: 0,
  overdueLoans: 0,
  totalLoanAmount: 0,
  remainingAmount: 0
})

const repayForm = ref({
  type: 'current',
  amount: 0,
  repaymentNo: 1
})

const formatMoney = (amount: number) => {
  if (amount >= 10000) {
    return (amount / 10000).toFixed(2) + '万'
  }
  return amount.toLocaleString() + '元'
}

const formatDate = (date: string) => {
  if (!date) return '-'
  return new Date(date).toLocaleString('zh-CN')
}

const getStatusType = (status: string) => {
  const types: Record<string, string> = {
    active: 'primary',
    completed: 'success',
    overdue: 'danger'
  }
  return types[status] || 'info'
}

const getStatusText = (status: string) => {
  const texts: Record<string, string> = {
    active: '进行中',
    completed: '已完成',
    overdue: '逾期'
  }
  return texts[status] || status
}

const getApplicationStatusType = (status: string) => {
  const types: Record<string, string> = {
    pending: 'warning',
    approved: 'success',
    rejected: 'danger',
    disbursed: 'primary',
    cancelled: 'info'
  }
  return types[status] || 'info'
}

const getApplicationStatusText = (status: string) => {
  const texts: Record<string, string> = {
    pending: '待审核',
    approved: '已通过',
    rejected: '已拒绝',
    disbursed: '已放款',
    cancelled: '已取消'
  }
  return texts[status] || status
}

const loadLoans = async () => {
  loansLoading.value = true
  try {
    const res = await getMyLoans({ page: loansPage.value - 1, size: 10 })
    loans.value = res.data?.content || []
    loansTotal.value = res.data?.totalElements || 0
  } catch (error) {
    ElMessage.error('加载贷款列表失败')
  } finally {
    loansLoading.value = false
  }
}

const loadApplications = async () => {
  applicationsLoading.value = true
  try {
    const res = await getMyApplications({ page: applicationsPage.value - 1, size: 10 })
    applications.value = res.data?.content || []
    applicationsTotal.value = res.data?.totalElements || 0
  } catch (error) {
    ElMessage.error('加载申请列表失败')
  } finally {
    applicationsLoading.value = false
  }
}

const loadStats = async () => {
  try {
    const res = await getLoanStats()
    loanStats.value = res.data || loanStats.value
  } catch (error) {
    console.error('加载统计失败')
  }
}

const handleTabChange = (tab: string) => {
  if (tab === 'loans') {
    loadLoans()
  } else {
    loadApplications()
  }
}

const goToApply = () => {
  router.push('/finance/merchant-loan/products')
}

const viewDetail = (loan: MerchantLoan) => {
  router.push(`/finance/merchant-loan/detail/${loan.id}`)
}

const viewApplicationDetail = (application: MerchantLoanApplication) => {
  ElMessage.info('申请详情功能开发中')
}

const repay = async (loan: MerchantLoan) => {
  currentLoan.value = loan
  repayForm.value = {
    type: 'current',
    amount: loan.monthlyPayment,
    repaymentNo: 1
  }
  
  try {
    const res = await calculatePrepayment(loan.id)
    prepaymentAmount.value = res.data?.prepaymentAmount || 0
  } catch (error) {
    console.error('计算提前还款金额失败')
  }
  
  repayDialogVisible.value = true
}

const confirmRepay = async () => {
  if (!currentLoan.value) return
  
  repayLoading.value = true
  try {
    const data: { amount: number; repaymentNo?: number } = {
      amount: repayForm.value.type === 'current' ? repayForm.value.amount : prepaymentAmount.value
    }
    if (repayForm.value.type === 'current') {
      data.repaymentNo = repayForm.value.repaymentNo
    }
    
    await repayLoan(currentLoan.value.id, data)
    ElMessage.success('还款成功')
    repayDialogVisible.value = false
    loadLoans()
    loadStats()
  } catch (error: any) {
    ElMessage.error(error.message || '还款失败')
  } finally {
    repayLoading.value = false
  }
}

onMounted(() => {
  loadLoans()
  loadStats()
})
</script>

<style scoped>
.my-loans {
  padding: 20px;
}

.page-header {
  margin-bottom: 20px;
}

.header-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-content h2 {
  margin: 0;
}

.stats-row {
  margin-bottom: 20px;
}

.stat-card {
  text-align: center;
  padding: 20px 0;
}

.stat-value {
  font-size: 32px;
  font-weight: bold;
  color: #409eff;
}

.stat-card.active .stat-value {
  color: #67c23a;
}

.stat-card.completed .stat-value {
  color: #909399;
}

.stat-card.overdue .stat-value {
  color: #f56c6c;
}

.stat-label {
  color: #666;
  margin-top: 10px;
}

.pagination {
  margin-top: 20px;
  justify-content: flex-end;
}
</style>

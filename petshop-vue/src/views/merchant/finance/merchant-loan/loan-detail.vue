<template>
  <div class="loan-detail">
    <el-card class="page-header">
      <template #header>
        <div class="header-content">
          <el-page-header @back="goBack">
            <template #content>
              <span class="text-large font-600 mr-3">贷款详情</span>
            </template>
          </el-page-header>
        </div>
      </template>
    </el-card>

    <el-row :gutter="20" v-loading="loading">
      <el-col :span="16">
        <el-card class="info-card">
          <template #header>
            <div class="card-header">
              <span>贷款信息</span>
              <el-tag :type="getStatusType(loan?.status || '')" size="large">
                {{ getStatusText(loan?.status || '') }}
              </el-tag>
            </div>
          </template>
          <el-descriptions :column="2" border>
            <el-descriptions-item label="贷款编号">{{ loan?.loanNo }}</el-descriptions-item>
            <el-descriptions-item label="贷款金额">{{ formatMoney(loan?.loanAmount || 0) }}</el-descriptions-item>
            <el-descriptions-item label="贷款期限">{{ loan?.period }} 个月</el-descriptions-item>
            <el-descriptions-item label="年化利率">{{ ((loan?.interestRate || 0) * 100).toFixed(2) }}%</el-descriptions-item>
            <el-descriptions-item label="月供金额">{{ formatMoney(loan?.monthlyPayment || 0) }}</el-descriptions-item>
            <el-descriptions-item label="还款总额">{{ formatMoney(loan?.totalRepayment || 0) }}</el-descriptions-item>
            <el-descriptions-item label="首次还款日">{{ formatDate(loan?.firstPaymentDate) }}</el-descriptions-item>
            <el-descriptions-item label="放款时间">{{ formatDate(loan?.disbursedAt) }}</el-descriptions-item>
          </el-descriptions>
        </el-card>

        <el-card class="plan-card">
          <template #header>
            <span>还款计划</span>
          </template>
          <el-table :data="repaymentPlan" stripe>
            <el-table-column prop="repaymentNo" label="期数" width="80">
              <template #default="{ row }">
                第{{ row.repaymentNo }}期
              </template>
            </el-table-column>
            <el-table-column prop="dueDate" label="还款日" width="120">
              <template #default="{ row }">
                {{ formatDate(row.dueDate) }}
              </template>
            </el-table-column>
            <el-table-column prop="repaymentAmount" label="应还金额" width="120">
              <template #default="{ row }">
                {{ formatMoney(row.repaymentAmount) }}
              </template>
            </el-table-column>
            <el-table-column prop="principal" label="本金" width="120">
              <template #default="{ row }">
                {{ formatMoney(row.principal) }}
              </template>
            </el-table-column>
            <el-table-column prop="interest" label="利息" width="100">
              <template #default="{ row }">
                {{ formatMoney(row.interest) }}
              </template>
            </el-table-column>
            <el-table-column prop="status" label="状态" width="100">
              <template #default="{ row }">
                <el-tag :type="getRepaymentStatusType(row.status)" size="small">
                  {{ getRepaymentStatusText(row.status) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="overdueDays" label="逾期天数" width="100">
              <template #default="{ row }">
                {{ row.overdueDays > 0 ? row.overdueDays + '天' : '-' }}
              </template>
            </el-table-column>
            <el-table-column prop="overdueFee" label="逾期费" width="100">
              <template #default="{ row }">
                {{ row.overdueFee > 0 ? formatMoney(row.overdueFee) : '-' }}
              </template>
            </el-table-column>
            <el-table-column prop="paidDate" label="还款日期" width="120">
              <template #default="{ row }">
                {{ row.paidDate ? formatDate(row.paidDate) : '-' }}
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>

      <el-col :span="8">
        <el-card class="summary-card">
          <template #header>
            <span>还款概览</span>
          </template>
          <div class="summary-item">
            <span class="label">已还款期数</span>
            <span class="value">{{ paidCount }} / {{ loan?.period }} 期</span>
          </div>
          <div class="summary-item">
            <span class="label">已还款金额</span>
            <span class="value success">{{ formatMoney(totalPaid) }}</span>
          </div>
          <div class="summary-item">
            <span class="label">剩余还款金额</span>
            <span class="value warning">{{ formatMoney(remainingAmount) }}</span>
          </div>
          <el-progress
            :percentage="progressPercent"
            :stroke-width="20"
            :format="(percent: number) => `${percent.toFixed(0)}%`"
            class="progress"
          />
        </el-card>

        <el-card class="action-card" v-if="loan?.status === 'active'">
          <template #header>
            <span>还款操作</span>
          </template>
          <div class="action-buttons">
            <el-button type="primary" size="large" @click="repayCurrent" block>
              当期还款
            </el-button>
            <el-button type="success" size="large" @click="prepay" block>
              提前还款
            </el-button>
          </div>
        </el-card>

        <el-card class="next-card" v-if="nextRepayment">
          <template #header>
            <span>下期还款</span>
          </template>
          <div class="next-info">
            <div class="next-item">
              <span class="label">还款期数</span>
              <span class="value">第{{ nextRepayment.repaymentNo }}期</span>
            </div>
            <div class="next-item">
              <span class="label">还款日</span>
              <span class="value">{{ formatDate(nextRepayment.dueDate) }}</span>
            </div>
            <div class="next-item">
              <span class="label">应还金额</span>
              <span class="value highlight">{{ formatMoney(nextRepayment.repaymentAmount) }}</span>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-dialog v-model="repayDialogVisible" title="还款确认" width="400px">
      <div class="repay-info">
        <p>还款金额：<span class="highlight">{{ formatMoney(repayAmount) }}</span></p>
        <p v-if="repayType === 'prepay'">此操作将结清全部剩余贷款</p>
      </div>
      <template #footer>
        <el-button @click="repayDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="confirmRepay" :loading="repayLoading">确认还款</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import {
  getLoanDetail,
  getRepaymentPlan,
  repayLoan,
  calculatePrepayment,
  getNextRepayment,
  type MerchantLoan,
  type MerchantLoanRepayment
} from '@/api/merchant-loan'

const router = useRouter()
const route = useRoute()

const loading = ref(false)
const repayLoading = ref(false)
const repayDialogVisible = ref(false)
const repayType = ref<'current' | 'prepay'>('current')
const repayAmount = ref(0)

const loan = ref<MerchantLoan | null>(null)
const repaymentPlan = ref<MerchantLoanRepayment[]>([])
const nextRepayment = ref<MerchantLoanRepayment | null>(null)
const totalPaid = ref(0)
const remainingAmount = ref(0)
const paidCount = ref(0)
const pendingCount = ref(0)

const progressPercent = computed(() => {
  if (!loan.value) return 0
  return (paidCount.value / loan.value.period) * 100
})

const formatMoney = (amount: number) => {
  if (amount >= 10000) {
    return (amount / 10000).toFixed(2) + '万'
  }
  return amount.toLocaleString() + '元'
}

const formatDate = (date: string | undefined) => {
  if (!date) return '-'
  return new Date(date).toLocaleDateString('zh-CN')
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

const getRepaymentStatusType = (status: string) => {
  const types: Record<string, string> = {
    pending: 'warning',
    paid: 'success',
    overdue: 'danger'
  }
  return types[status] || 'info'
}

const getRepaymentStatusText = (status: string) => {
  const texts: Record<string, string> = {
    pending: '待还款',
    paid: '已还款',
    overdue: '逾期'
  }
  return texts[status] || status
}

const loadDetail = async () => {
  const loanId = parseInt(route.params.id as string)
  loading.value = true
  try {
    const res = await getLoanDetail(loanId)
    loan.value = res.data?.loan || null
    totalPaid.value = res.data?.totalPaid || 0
    remainingAmount.value = res.data?.remainingAmount || 0
    paidCount.value = res.data?.paidCount || 0
    pendingCount.value = res.data?.pendingCount || 0
  } catch (error) {
    ElMessage.error('加载贷款详情失败')
  } finally {
    loading.value = false
  }
}

const loadRepaymentPlan = async () => {
  const loanId = parseInt(route.params.id as string)
  try {
    const res = await getRepaymentPlan(loanId)
    repaymentPlan.value = res.data || []
  } catch (error) {
    console.error('加载还款计划失败')
  }
}

const loadNextRepayment = async () => {
  const loanId = parseInt(route.params.id as string)
  try {
    const res = await getNextRepayment(loanId)
    nextRepayment.value = res.data || null
  } catch (error) {
    console.error('加载下期还款信息失败')
  }
}

const repayCurrent = () => {
  if (!nextRepayment.value) {
    ElMessage.warning('没有待还款项')
    return
  }
  repayType.value = 'current'
  repayAmount.value = nextRepayment.value.repaymentAmount + nextRepayment.value.overdueFee
  repayDialogVisible.value = true
}

const prepay = async () => {
  if (!loan.value) return
  try {
    const res = await calculatePrepayment(loan.value.id)
    repayType.value = 'prepay'
    repayAmount.value = res.data?.prepaymentAmount || 0
    repayDialogVisible.value = true
  } catch (error) {
    ElMessage.error('计算提前还款金额失败')
  }
}

const confirmRepay = async () => {
  if (!loan.value) return
  
  repayLoading.value = true
  try {
    const data: { amount: number; repaymentNo?: number } = {
      amount: repayAmount.value
    }
    if (repayType.value === 'current' && nextRepayment.value) {
      data.repaymentNo = nextRepayment.value.repaymentNo
    }
    
    await repayLoan(loan.value.id, data)
    ElMessage.success('还款成功')
    repayDialogVisible.value = false
    loadDetail()
    loadRepaymentPlan()
    loadNextRepayment()
  } catch (error: any) {
    ElMessage.error(error.message || '还款失败')
  } finally {
    repayLoading.value = false
  }
}

const goBack = () => {
  router.back()
}

onMounted(() => {
  loadDetail()
  loadRepaymentPlan()
  loadNextRepayment()
})
</script>

<style scoped>
.loan-detail {
  padding: 20px;
}

.page-header {
  margin-bottom: 20px;
}

.info-card,
.plan-card,
.summary-card,
.action-card,
.next-card {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.summary-item {
  display: flex;
  justify-content: space-between;
  padding: 12px 0;
  border-bottom: 1px solid #eee;
}

.summary-item:last-of-type {
  border-bottom: none;
}

.summary-item .label {
  color: #666;
}

.summary-item .value {
  font-weight: 500;
}

.summary-item .value.success {
  color: #67c23a;
}

.summary-item .value.warning {
  color: #e6a23c;
}

.progress {
  margin-top: 20px;
}

.action-buttons {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.next-info {
  padding: 10px 0;
}

.next-item {
  display: flex;
  justify-content: space-between;
  padding: 8px 0;
}

.next-item .label {
  color: #666;
}

.next-item .value.highlight {
  color: #f56c6c;
  font-size: 18px;
  font-weight: bold;
}

.repay-info {
  text-align: center;
  padding: 20px 0;
}

.repay-info p {
  margin: 10px 0;
  font-size: 16px;
}

.repay-info .highlight {
  color: #f56c6c;
  font-size: 24px;
  font-weight: bold;
}
</style>

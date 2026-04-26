<template>
  <div class="installment-order-detail">
    <el-card v-if="detail" v-loading="loading">
      <template #header>
        <div class="card-header">
          <span>分期订单详情</span>
          <el-button @click="goBack">返回</el-button>
        </div>
      </template>

      <el-descriptions title="订单信息" :column="2" border>
        <el-descriptions-item label="订单编号">
          {{ detail.order.orderNo }}
        </el-descriptions-item>
        <el-descriptions-item label="订单状态">
          <el-tag :type="getStatusType(detail.order.status)">
            {{ getStatusText(detail.order.status) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="订单总额">
          {{ formatMoney(detail.order.totalAmount) }}
        </el-descriptions-item>
        <el-descriptions-item label="首付款">
          {{ formatMoney(detail.order.downPayment) }}
        </el-descriptions-item>
        <el-descriptions-item label="贷款金额">
          {{ formatMoney(detail.order.loanAmount) }}
        </el-descriptions-item>
        <el-descriptions-item label="分期期数">
          {{ detail.order.periods }}期
        </el-descriptions-item>
        <el-descriptions-item label="月利率">
          {{ (detail.order.interestRate * 100).toFixed(2) }}%
        </el-descriptions-item>
        <el-descriptions-item label="总利息">
          {{ formatMoney(detail.order.totalInterest) }}
        </el-descriptions-item>
        <el-descriptions-item label="还款总额">
          <span style="color: #f56c6c; font-weight: bold">
            {{ formatMoney(detail.order.totalRepayment) }}
          </span>
        </el-descriptions-item>
        <el-descriptions-item label="每期还款">
          <span style="color: #409eff; font-weight: bold">
            {{ formatMoney(detail.order.monthlyPayment) }}
          </span>
        </el-descriptions-item>
        <el-descriptions-item label="首期还款日">
          {{ formatDate(detail.order.firstPaymentDate) }}
        </el-descriptions-item>
        <el-descriptions-item label="创建时间">
          {{ formatDateTime(detail.order.createdAt) }}
        </el-descriptions-item>
      </el-descriptions>

      <el-divider />

      <el-descriptions title="还款进度" :column="4" border>
        <el-descriptions-item label="已还期数">
          {{ detail.paidPeriods }}期
        </el-descriptions-item>
        <el-descriptions-item label="剩余期数">
          {{ detail.remainingPeriods }}期
        </el-descriptions-item>
        <el-descriptions-item label="已还金额">
          {{ formatMoney(detail.paidAmount) }}
        </el-descriptions-item>
        <el-descriptions-item label="剩余金额">
          {{ formatMoney(detail.remainingAmount) }}
        </el-descriptions-item>
      </el-descriptions>

      <el-divider />

      <h3 style="margin-bottom: 20px">还款计划</h3>
      <el-table :data="detail.repayments" style="width: 100%">
        <el-table-column prop="repaymentNo" label="期数" width="80">
          <template #default="{ row }">
            第{{ row.repaymentNo }}期
          </template>
        </el-table-column>
        <el-table-column label="还款金额" width="120">
          <template #default="{ row }">
            {{ formatMoney(row.repaymentAmount) }}
          </template>
        </el-table-column>
        <el-table-column label="本金" width="120">
          <template #default="{ row }">
            {{ formatMoney(row.principal) }}
          </template>
        </el-table-column>
        <el-table-column label="利息" width="120">
          <template #default="{ row }">
            {{ formatMoney(row.interest) }}
          </template>
        </el-table-column>
        <el-table-column label="到期日" width="120">
          <template #default="{ row }">
            {{ formatDate(row.dueDate) }}
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getRepaymentStatusType(row.status)">
              {{ getRepaymentStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="逾期天数" width="100">
          <template #default="{ row }">
            <span v-if="row.overdueDays > 0" style="color: #f56c6c">
              {{ row.overdueDays }}天
            </span>
            <span v-else>-</span>
          </template>
        </el-table-column>
        <el-table-column label="逾期费用" width="120">
          <template #default="{ row }">
            <span v-if="row.overdueFee > 0" style="color: #f56c6c">
              {{ formatMoney(row.overdueFee) }}
            </span>
            <span v-else>-</span>
          </template>
        </el-table-column>
        <el-table-column label="还款日期" width="120">
          <template #default="{ row }">
            {{ row.paidDate ? formatDate(row.paidDate) : '-' }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="100" fixed="right">
          <template #default="{ row }">
            <el-button
              v-if="row.status === 'pending' || row.status === 'overdue'"
              type="primary"
              size="small"
              @click="handleRepay(row)"
            >
              还款
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-dialog v-model="repayDialogVisible" title="还款" width="400px">
      <el-form :model="repayForm" label-width="100px">
        <el-form-item label="还款金额">
          <el-input-number
            v-model="repayForm.amount"
            :min="minRepayAmount"
            :precision="2"
            style="width: 100%"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="repayDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="confirmRepay" :loading="repayLoading">
          确认还款
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import {
  getOrderDetail,
  repay,
  type InstallmentOrderDetail,
  type InstallmentRepayment
} from '@/api/finance/installment'

const route = useRoute()
const router = useRouter()

const detail = ref<InstallmentOrderDetail | null>(null)
const loading = ref(false)
const repayDialogVisible = ref(false)
const repayLoading = ref(false)
const currentRepayment = ref<InstallmentRepayment | null>(null)
const repayForm = ref({
  amount: 0
})

const orderId = computed(() => parseInt(route.params.id as string))

const minRepayAmount = computed(() => {
  if (!currentRepayment.value) return 0
  let amount = currentRepayment.value.repaymentAmount
  if (currentRepayment.value.status === 'overdue') {
    amount += currentRepayment.value.overdueFee
  }
  return amount
})

const formatMoney = (amount: number) => {
  return new Intl.NumberFormat('zh-CN', {
    style: 'currency',
    currency: 'CNY'
  }).format(amount)
}

const formatDate = (dateStr: string) => {
  if (!dateStr) return '-'
  return new Date(dateStr).toLocaleDateString('zh-CN')
}

const formatDateTime = (dateStr: string) => {
  if (!dateStr) return '-'
  return new Date(dateStr).toLocaleString('zh-CN')
}

const getStatusType = (status: string) => {
  const types: Record<string, string> = {
    pending: 'warning',
    active: 'primary',
    completed: 'success',
    cancelled: 'info'
  }
  return types[status] || 'info'
}

const getStatusText = (status: string) => {
  const texts: Record<string, string> = {
    pending: '待审核',
    active: '进行中',
    completed: '已完成',
    cancelled: '已取消'
  }
  return texts[status] || status
}

const getRepaymentStatusType = (status: string) => {
  const types: Record<string, string> = {
    pending: 'info',
    paid: 'success',
    overdue: 'danger'
  }
  return types[status] || 'info'
}

const getRepaymentStatusText = (status: string) => {
  const texts: Record<string, string> = {
    pending: '待还款',
    paid: '已还款',
    overdue: '已逾期'
  }
  return texts[status] || status
}

const goBack = () => {
  router.back()
}

const handleRepay = (repayment: InstallmentRepayment) => {
  currentRepayment.value = repayment
  let amount = repayment.repaymentAmount
  if (repayment.status === 'overdue') {
    amount += repayment.overdueFee
  }
  repayForm.value.amount = amount
  repayDialogVisible.value = true
}

const confirmRepay = async () => {
  if (!currentRepayment.value) return

  repayLoading.value = true
  try {
    await repay(orderId.value, {
      amount: repayForm.value.amount,
      repaymentNo: currentRepayment.value.repaymentNo
    })
    ElMessage.success('还款成功')
    repayDialogVisible.value = false
    loadDetail()
  } catch (error) {
    ElMessage.error('还款失败')
  } finally {
    repayLoading.value = false
  }
}

const loadDetail = async () => {
  loading.value = true
  try {
    detail.value = await getOrderDetail(orderId.value)
  } catch (error) {
    ElMessage.error('加载订单详情失败')
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadDetail()
})
</script>

<style scoped>
.installment-order-detail {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
</style>

<template>
  <div class="installment-calculator">
    <el-card>
      <template #header>
        <span>分期计算器</span>
      </template>

      <el-form :model="form" label-width="120px" style="max-width: 600px">
        <el-form-item label="选择方案">
          <el-select v-model="form.planId" placeholder="请选择分期方案" @change="onPlanChange">
            <el-option
              v-for="plan in plans"
              :key="plan.id"
              :label="plan.name"
              :value="plan.id"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="订单金额">
          <el-input-number
            v-model="form.amount"
            :min="100"
            :max="1000000"
            :step="100"
            :precision="2"
            style="width: 100%"
          />
        </el-form-item>

        <el-form-item label="分期期数">
          <el-radio-group v-model="form.periods">
            <el-radio
              v-for="period in availablePeriods"
              :key="period"
              :value="period"
            >
              {{ period }}期
            </el-radio>
          </el-radio-group>
        </el-form-item>

        <el-form-item>
          <el-button type="primary" @click="calculate" :loading="loading">
            计算分期详情
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card v-if="result" style="margin-top: 20px">
      <template #header>
        <span>计算结果</span>
      </template>

      <el-descriptions :column="2" border>
        <el-descriptions-item label="订单总额">
          {{ formatMoney(result.totalAmount) }}
        </el-descriptions-item>
        <el-descriptions-item label="首付款">
          {{ formatMoney(result.downPayment) }}
        </el-descriptions-item>
        <el-descriptions-item label="贷款金额">
          {{ formatMoney(result.loanAmount) }}
        </el-descriptions-item>
        <el-descriptions-item label="分期期数">
          {{ result.periods }}期
        </el-descriptions-item>
        <el-descriptions-item label="月利率">
          {{ (result.interestRate * 100).toFixed(2) }}%
        </el-descriptions-item>
        <el-descriptions-item label="总利息">
          {{ formatMoney(result.totalInterest) }}
        </el-descriptions-item>
        <el-descriptions-item label="还款总额">
          <span style="color: #f56c6c; font-weight: bold">
            {{ formatMoney(result.totalRepayment) }}
          </span>
        </el-descriptions-item>
        <el-descriptions-item label="每期还款">
          <span style="color: #409eff; font-weight: bold">
            {{ formatMoney(result.monthlyPayment) }}
          </span>
        </el-descriptions-item>
      </el-descriptions>

      <div style="margin-top: 20px; text-align: center">
        <el-button type="success" @click="applyInstallment">
          申请分期
        </el-button>
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import {
  getAllPlans,
  calculateInstallment,
  type InstallmentPlan,
  type InstallmentCalculation
} from '@/api/finance/installment'

const route = useRoute()
const router = useRouter()

const plans = ref<InstallmentPlan[]>([])
const form = ref({
  planId: null as number | null,
  amount: 1000,
  periods: 3
})
const result = ref<InstallmentCalculation | null>(null)
const loading = ref(false)

const availablePeriods = computed(() => {
  const plan = plans.value.find(p => p.id === form.value.planId)
  if (!plan) return [3, 6, 12, 24]
  return plan.periods.split(',').map(p => parseInt(p.trim()))
})

const formatMoney = (amount: number) => {
  return new Intl.NumberFormat('zh-CN', {
    style: 'currency',
    currency: 'CNY'
  }).format(amount)
}

const onPlanChange = () => {
  result.value = null
  const plan = plans.value.find(p => p.id === form.value.planId)
  if (plan && plan.periods) {
    form.value.periods = parseInt(plan.periods.split(',')[0])
  }
}

const calculate = async () => {
  if (!form.value.planId) {
    ElMessage.warning('请选择分期方案')
    return
  }

  loading.value = true
  try {
    result.value = await calculateInstallment(
      form.value.planId,
      form.value.amount,
      form.value.periods
    )
  } catch (error) {
    ElMessage.error('计算失败')
  } finally {
    loading.value = false
  }
}

const applyInstallment = () => {
  ElMessage.info('请在订单结算时选择分期支付')
}

const loadPlans = async () => {
  try {
    plans.value = await getAllPlans()
    if (route.query.planId) {
      form.value.planId = parseInt(route.query.planId as string)
      onPlanChange()
    }
  } catch (error) {
    ElMessage.error('加载分期方案失败')
  }
}

onMounted(() => {
  loadPlans()
})
</script>

<style scoped>
.installment-calculator {
  padding: 20px;
}
</style>

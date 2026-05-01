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
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

const route = useRoute()
const router = useRouter()

const plans = ref<InstallmentPlan[]>([])
const form = ref({
  planId: '' as string,
  amount: 1000,
  periods: 3
})
const result = ref<InstallmentCalculation | null>(null)
const loading = ref(false)

const availablePeriods = computed(() => {
  const plan = plans.value.find(p => String(p.id) === form.value.planId)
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
  const plan = plans.value.find(p => String(p.id) === form.value.planId)
  if (plan && plan.periods) {
    const periodsArr = plan.periods.split(',')
    form.value.periods = parseInt(periodsArr[0] || '3')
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
      Number(form.value.planId),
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
      form.value.planId = String(route.query.planId)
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

<template>
  <div class="installment-calculator p-5">
    <Card>
      <CardHeader>
        <span class="font-medium">分期计算器</span>
      </CardHeader>
      <CardContent class="p-6">
        <div class="space-y-4 max-w-[600px]">
          <div class="flex items-center gap-4">
            <label class="w-[100px] text-sm text-gray-600">选择方案</label>
            <Select v-model="form.planId" @update:model-value="onPlanChange" class="flex-1">
              <SelectTrigger>
                <SelectValue placeholder="请选择分期方案" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem 
                  v-for="plan in plans" 
                  :key="plan.id" 
                  :value="String(plan.id)"
                >
                  {{ plan.name }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div class="flex items-center gap-4">
            <label class="w-[100px] text-sm text-gray-600">订单金额</label>
            <Input
              v-model="form.amount"
              type="number"
              :min="100"
              :max="1000000"
              :step="100"
              class="flex-1"
            />
          </div>

          <div class="flex items-center gap-4">
            <label class="w-[100px] text-sm text-gray-600">分期期数</label>
            <div class="flex gap-3 flex-1">
              <label 
                v-for="period in availablePeriods" 
                :key="period"
                class="flex items-center gap-2 cursor-pointer"
              >
                <input
                  type="radio"
                  :value="period"
                  v-model="form.periods"
                  class="w-4 h-4 text-green-500"
                />
                <span class="text-sm">{{ period }}期</span>
              </label>
            </div>
          </div>

          <div class="flex gap-3 pt-4">
            <Button :loading="loading" @click="calculate">
              计算分期详情
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>

    <Card v-if="result" class="mt-5">
      <CardHeader>
        <span class="font-medium">计算结果</span>
      </CardHeader>
      <CardContent class="p-6">
        <div class="grid grid-cols-2 gap-4">
          <div class="flex border-b border-gray-100 py-3">
            <span class="w-[100px] text-sm text-gray-500">订单总额</span>
            <span class="flex-1 text-sm text-gray-800 font-medium">{{ formatMoney(result.totalAmount) }}</span>
          </div>
          <div class="flex border-b border-gray-100 py-3">
            <span class="w-[100px] text-sm text-gray-500">首付款</span>
            <span class="flex-1 text-sm text-gray-800 font-medium">{{ formatMoney(result.downPayment) }}</span>
          </div>
          <div class="flex border-b border-gray-100 py-3">
            <span class="w-[100px] text-sm text-gray-500">贷款金额</span>
            <span class="flex-1 text-sm text-gray-800 font-medium">{{ formatMoney(result.loanAmount) }}</span>
          </div>
          <div class="flex border-b border-gray-100 py-3">
            <span class="w-[100px] text-sm text-gray-500">分期期数</span>
            <span class="flex-1 text-sm text-gray-800 font-medium">{{ result.periods }}期</span>
          </div>
          <div class="flex border-b border-gray-100 py-3">
            <span class="w-[100px] text-sm text-gray-500">月利率</span>
            <span class="flex-1 text-sm text-gray-800 font-medium">{{ (result.interestRate * 100).toFixed(2) }}%</span>
          </div>
          <div class="flex border-b border-gray-100 py-3">
            <span class="w-[100px] text-sm text-gray-500">总利息</span>
            <span class="flex-1 text-sm text-gray-800 font-medium">{{ formatMoney(result.totalInterest) }}</span>
          </div>
          <div class="flex border-b border-gray-100 py-3">
            <span class="w-[100px] text-sm text-gray-500">还款总额</span>
            <span class="flex-1 text-sm text-red-500 font-bold">{{ formatMoney(result.totalRepayment) }}</span>
          </div>
          <div class="flex border-b border-gray-100 py-3">
            <span class="w-[100px] text-sm text-gray-500">每期还款</span>
            <span class="flex-1 text-sm text-blue-500 font-bold">{{ formatMoney(result.monthlyPayment) }}</span>
          </div>
        </div>

        <div class="mt-5 text-center">
          <Button @click="applyInstallment">
            申请分期
          </Button>
        </div>
      </CardContent>
    </Card>
  </div>
</template>

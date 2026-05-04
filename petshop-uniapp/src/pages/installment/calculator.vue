<template>
  <view class="installment-calculator">
    <van-cell-group inset title="分期计算器">
      <van-field
        v-model="selectedPlanName"
        is-link
        readonly
        label="选择方案"
        placeholder="请选择分期方案"
        @click="showPlanPicker = true"
      />
      
      <van-field
        v-model="form.amount"
        type="number"
        label="订单金额"
        placeholder="请输入订单金额"
        :rules="[{ required: true, message: '请输入订单金额' }]"
      >
        <template #button>
          <van-stepper v-model="form.amount" :min="100" :max="1000000" :step="100" />
        </template>
      </van-field>
      
      <van-cell title="分期期数">
        <template #value>
          <view class="period-selector">
            <van-button
              v-for="period in availablePeriods"
              :key="period"
              :type="form.periods === period ? 'primary' : 'default'"
              size="small"
              round
              @click="form.periods = period"
            >
              {{ period }}期
            </van-button>
          </view>
        </template>
      </van-cell>
      
      <van-cell>
        <van-button type="primary" round block :loading="calculating" @click="calculate">
          计算分期详情
        </van-button>
      </van-cell>
    </van-cell-group>
    
    <van-cell-group v-if="result" inset title="计算结果">
      <van-cell title="订单总额" :value="formatMoney(result.totalAmount)" />
      <van-cell title="首付款" :value="formatMoney(result.downPayment)" />
      <van-cell title="贷款金额" :value="formatMoney(result.loanAmount)" />
      <van-cell title="分期期数" :value="`${result.periods}期`" />
      <van-cell title="月利率" :value="`${(result.interestRate * 100).toFixed(2)}%`" />
      <van-cell title="总利息" :value="formatMoney(result.totalInterest)" />
      <van-cell title="还款总额">
        <template #value>
          <text class="highlight">{{ formatMoney(result.totalRepayment) }}</text>
        </template>
      </van-cell>
      <van-cell title="每期还款">
        <template #value>
          <text class="highlight">{{ formatMoney(result.monthlyPayment) }}</text>
        </template>
      </van-cell>
      
      <van-cell>
        <van-button type="primary" round block @click="applyInstallment">
          申请分期
        </van-button>
      </van-cell>
    </van-cell-group>
    
    <van-popup v-model:show="showPlanPicker" position="bottom" round>
      <van-picker
        title="选择分期方案"
        :columns="planColumns"
        @confirm="onPlanConfirm"
        @cancel="showPlanPicker = false"
      />
    </van-popup>
    
    <van-loading v-if="loading" class="loading-overlay" />
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { showSuccessToast, showFailToast } from 'vant'

interface InstallmentPlan {
  id: number
  name: string
  provider: string
  interestRates: string
  periods: string
  minAmount: number
  maxAmount: number
  status: 'active' | 'inactive'
}

interface InstallmentCalculation {
  totalAmount: number
  downPayment: number
  loanAmount: number
  periods: number
  interestRate: number
  totalInterest: number
  totalRepayment: number
  monthlyPayment: number
}

const loading = ref(false)
const calculating = ref(false)
const showPlanPicker = ref(false)

const plans = ref<InstallmentPlan[]>([])
const selectedPlanId = ref<number | null>(null)
const selectedPlanName = ref('')

const form = ref({
  amount: 1000,
  periods: 3
})

const result = ref<InstallmentCalculation | null>(null)

const planColumns = computed(() => {
  return plans.value.map(p => ({
    text: p.name,
    value: p.id
  }))
})

const availablePeriods = computed(() => {
  const plan = plans.value.find(p => p.id === selectedPlanId.value)
  if (!plan) return [3, 6, 12, 24]
  return plan.periods.split(',').map(p => parseInt(p.trim()))
})

const formatMoney = (amount: number) => {
  return new Intl.NumberFormat('zh-CN', {
    style: 'currency',
    currency: 'CNY'
  }).format(amount)
}

const onPlanConfirm = ({ selectedOptions }: any) => {
  const selected = selectedOptions[0]
  selectedPlanId.value = selected.value
  selectedPlanName.value = selected.text
  showPlanPicker.value = false
  
  result.value = null
  
  const plan = plans.value.find(p => p.id === selected.value)
  if (plan && plan.periods) {
    const periodsArr = plan.periods.split(',')
    form.value.periods = parseInt(periodsArr[0] || '3')
  }
}

const calculate = async () => {
  if (!selectedPlanId.value) {
    showFailToast('请选择分期方案')
    return
  }
  
  calculating.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 500))
    
    const plan = plans.value.find(p => p.id === selectedPlanId.value)
    const interestRate = 0.005
    
    const totalAmount = form.value.amount
    const downPayment = totalAmount * 0.2
    const loanAmount = totalAmount - downPayment
    const totalInterest = loanAmount * interestRate * form.value.periods
    const totalRepayment = loanAmount + totalInterest
    const monthlyPayment = totalRepayment / form.value.periods
    
    result.value = {
      totalAmount,
      downPayment,
      loanAmount,
      periods: form.value.periods,
      interestRate,
      totalInterest,
      totalRepayment,
      monthlyPayment
    }
  } catch (error) {
    showFailToast('计算失败')
  } finally {
    calculating.value = false
  }
}

const applyInstallment = () => {
  showSuccessToast('请在订单结算时选择分期支付')
}

const loadPlans = async () => {
  loading.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 500))
    plans.value = [
      {
        id: 1,
        name: '标准分期',
        provider: '平安银行',
        interestRates: '0.5% - 0.8%',
        periods: '3, 6, 12, 24',
        minAmount: 1000,
        maxAmount: 50000,
        status: 'active'
      },
      {
        id: 2,
        name: '低息分期',
        provider: '招商银行',
        interestRates: '0.3% - 0.5%',
        periods: '6, 12, 24',
        minAmount: 3000,
        maxAmount: 100000,
        status: 'active'
      },
      {
        id: 3,
        name: '灵活分期',
        provider: '工商银行',
        interestRates: '0.6% - 1.0%',
        periods: '3, 6, 9, 12, 18, 24',
        minAmount: 500,
        maxAmount: 30000,
        status: 'active'
      }
    ]
    
    const urlParams = new URLSearchParams(window.location.search)
    const planId = urlParams.get('planId')
    if (planId) {
      const plan = plans.value.find(p => p.id === parseInt(planId))
      if (plan) {
        selectedPlanId.value = plan.id
        selectedPlanName.value = plan.name
        const periodsArr = plan.periods.split(',')
        form.value.periods = parseInt(periodsArr[0] || '3')
      }
    }
  } catch (error) {
    showFailToast('加载分期方案失败')
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadPlans()
})
</script>

<style scoped lang="scss">
.installment-calculator {
  min-height: 100vh;
  background-color: #f7f8fa;
  padding: 16px;
  padding-bottom: 100px;
}

.period-selector {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.highlight {
  color: #f44336;
  font-weight: bold;
}

.loading-overlay {
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  z-index: 999;
}
</style>

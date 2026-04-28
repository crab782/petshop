<template>
  <div class="loan-apply">
    <el-card class="page-header">
      <template #header>
        <div class="header-content">
          <el-page-header @back="goBack">
            <template #content>
              <span class="text-large font-600 mr-3">申请贷款</span>
            </template>
          </el-page-header>
        </div>
      </template>
    </el-card>

    <el-row :gutter="20">
      <el-col :span="16">
        <el-card>
          <el-form ref="formRef" :model="form" :rules="rules" label-width="120px" v-loading="loading">
            <el-form-item label="选择产品" prop="productId">
              <el-select v-model="form.productId" placeholder="请选择贷款产品" @change="onProductChange" style="width: 100%">
                <el-option v-for="product in products" :key="product.id" :label="product.name" :value="product.id">
                  <span>{{ product.name }}</span>
                  <span style="float: right; color: #999; font-size: 12px">
                    {{ formatMoney(product.minAmount) }}-{{ formatMoney(product.maxAmount) }}
                  </span>
                </el-option>
              </el-select>
            </el-form-item>

            <el-form-item label="申请金额" prop="applyAmount">
              <el-input-number v-model="form.applyAmount" :min="minAmount" :max="maxAmount" :step="1000" style="width: 100%" />
              <div class="form-tip">
                可申请额度：{{ formatMoney(minAmount) }} - {{ formatMoney(maxAmount) }}
              </div>
            </el-form-item>

            <el-form-item label="申请期限" prop="applyPeriod">
              <el-select v-model="form.applyPeriod" placeholder="请选择贷款期限" style="width: 100%">
                <el-option v-for="n in periodOptions" :key="n" :label="`${n}个月`" :value="n" />
              </el-select>
            </el-form-item>

            <el-divider content-position="left">经营信息</el-divider>

            <el-form-item label="年营业额" prop="annualRevenue">
              <el-input-number v-model="form.annualRevenue" :min="0" :step="10000" style="width: 100%" />
            </el-form-item>

            <el-form-item label="月均流水" prop="monthlyAvgRevenue">
              <el-input-number v-model="form.monthlyAvgRevenue" :min="0" :step="1000" style="width: 100%" />
            </el-form-item>

            <el-form-item label="信用评分" prop="creditScore">
              <el-input-number v-model="form.creditScore" :min="300" :max="850" style="width: 100%" />
              <div class="form-tip">信用评分范围：300-850，评分越高利率越低</div>
            </el-form-item>

            <el-form-item>
              <el-button type="primary" @click="submitForm" :loading="submitting">提交申请</el-button>
              <el-button @click="goBack">取消</el-button>
            </el-form-item>
          </el-form>
        </el-card>
      </el-col>

      <el-col :span="8">
        <el-card class="product-info-card" v-if="selectedProduct">
          <template #header>
            <span>产品信息</span>
          </template>
          <el-descriptions :column="1" size="small">
            <el-descriptions-item label="产品名称">{{ selectedProduct.name }}</el-descriptions-item>
            <el-descriptions-item label="贷款额度">
              {{ formatMoney(selectedProduct.minAmount) }} - {{ formatMoney(selectedProduct.maxAmount) }}
            </el-descriptions-item>
            <el-descriptions-item label="贷款期限">
              {{ selectedProduct.minPeriod }} - {{ selectedProduct.maxPeriod }} 个月
            </el-descriptions-item>
            <el-descriptions-item label="年化利率">
              {{ (selectedProduct.minInterestRate * 100).toFixed(2) }}% - {{ (selectedProduct.maxInterestRate * 100).toFixed(2) }}%
            </el-descriptions-item>
          </el-descriptions>
        </el-card>

        <el-card class="calc-card" v-if="form.applyAmount && form.applyPeriod">
          <template #header>
            <span>还款预估</span>
          </template>
          <div class="calc-item">
            <span class="label">贷款金额</span>
            <span class="value">{{ formatMoney(form.applyAmount) }}</span>
          </div>
          <div class="calc-item">
            <span class="label">贷款期限</span>
            <span class="value">{{ form.applyPeriod }} 个月</span>
          </div>
          <div class="calc-item">
            <span class="label">预计利率</span>
            <span class="value rate">{{ estimatedRate }}%</span>
          </div>
          <el-divider />
          <div class="calc-item total">
            <span class="label">预计月供</span>
            <span class="value">{{ formatMoney(estimatedMonthlyPayment) }}</span>
          </div>
          <div class="calc-item total">
            <span class="label">还款总额</span>
            <span class="value">{{ formatMoney(estimatedTotalRepayment) }}</span>
          </div>
        </el-card>

        <el-card class="tips-card">
          <template #header>
            <span>申请须知</span>
          </template>
          <ul class="tips-list">
            <li>请确保填写信息真实有效</li>
            <li>贷款申请提交后需等待审核</li>
            <li>审核通过后资金将在1-3个工作日内到账</li>
            <li>请按时还款，逾期将产生罚息</li>
          </ul>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import { getLoanProducts, applyLoan, type MerchantLoanProduct } from '@/api/merchant-loan'

const router = useRouter()
const route = useRoute()

const loading = ref(false)
const submitting = ref(false)
const formRef = ref<FormInstance>()
const products = ref<MerchantLoanProduct[]>([])
const selectedProduct = ref<MerchantLoanProduct | null>(null)

const form = ref({
  productId: null as number | null,
  applyAmount: 100000,
  applyPeriod: 12,
  annualRevenue: 0,
  monthlyAvgRevenue: 0,
  creditScore: 650
})

const rules: FormRules = {
  productId: [{ required: true, message: '请选择贷款产品', trigger: 'change' }],
  applyAmount: [{ required: true, message: '请输入申请金额', trigger: 'blur' }],
  applyPeriod: [{ required: true, message: '请选择贷款期限', trigger: 'change' }],
  annualRevenue: [{ required: true, message: '请输入年营业额', trigger: 'blur' }],
  monthlyAvgRevenue: [{ required: true, message: '请输入月均流水', trigger: 'blur' }],
  creditScore: [{ required: true, message: '请输入信用评分', trigger: 'blur' }]
}

const minAmount = computed(() => selectedProduct.value?.minAmount || 1000)
const maxAmount = computed(() => selectedProduct.value?.maxAmount || 10000000)

const periodOptions = computed(() => {
  if (!selectedProduct.value) return []
  const options = []
  for (let i = selectedProduct.value.minPeriod; i <= selectedProduct.value.maxPeriod; i++) {
    options.push(i)
  }
  return options
})

const estimatedRate = computed(() => {
  if (!selectedProduct.value) return 0
  const baseRate = selectedProduct.value.minInterestRate * 100
  const creditScore = form.value.creditScore || 650
  let adjustment = 0
  if (creditScore >= 800) adjustment = -0.5
  else if (creditScore >= 750) adjustment = -0.25
  else if (creditScore >= 700) adjustment = 0
  else if (creditScore >= 650) adjustment = 0.25
  else adjustment = 0.5
  return (baseRate + adjustment).toFixed(2)
})

const estimatedMonthlyPayment = computed(() => {
  const amount = form.value.applyAmount
  const period = form.value.applyPeriod
  const rate = parseFloat(estimatedRate.value) / 100 / 12
  if (rate === 0) return Math.round(amount / period)
  const payment = (amount * rate * Math.pow(1 + rate, period)) / (Math.pow(1 + rate, period) - 1)
  return Math.round(payment)
})

const estimatedTotalRepayment = computed(() => {
  return estimatedMonthlyPayment.value * form.value.applyPeriod
})

const formatMoney = (amount: number) => {
  if (amount >= 10000) {
    return (amount / 10000).toFixed(2) + '万'
  }
  return amount.toLocaleString() + '元'
}

const loadProducts = async () => {
  loading.value = true
  try {
    const res = await getLoanProducts()
    products.value = (res.data || []).filter(p => p.status === 'active')
    
    if (route.query.productId) {
      form.value.productId = parseInt(route.query.productId as string)
      onProductChange(form.value.productId)
    }
  } catch (error) {
    ElMessage.error('加载贷款产品失败')
  } finally {
    loading.value = false
  }
}

const onProductChange = (productId: number) => {
  selectedProduct.value = products.value.find(p => p.id === productId) || null
  if (selectedProduct.value) {
    if (form.value.applyAmount < selectedProduct.value.minAmount) {
      form.value.applyAmount = selectedProduct.value.minAmount
    }
    if (form.value.applyAmount > selectedProduct.value.maxAmount) {
      form.value.applyAmount = selectedProduct.value.maxAmount
    }
    if (form.value.applyPeriod < selectedProduct.value.minPeriod) {
      form.value.applyPeriod = selectedProduct.value.minPeriod
    }
    if (form.value.applyPeriod > selectedProduct.value.maxPeriod) {
      form.value.applyPeriod = selectedProduct.value.maxPeriod
    }
  }
}

const submitForm = async () => {
  if (!formRef.value) return
  
  await formRef.value.validate(async (valid) => {
    if (valid) {
      submitting.value = true
      try {
        await applyLoan(form.value)
        ElMessage.success('贷款申请提交成功')
        router.push('/finance/merchant-loan/my-loans')
      } catch (error: any) {
        ElMessage.error(error.message || '提交失败')
      } finally {
        submitting.value = false
      }
    }
  })
}

const goBack = () => {
  router.back()
}

onMounted(() => {
  loadProducts()
})
</script>

<style scoped>
.loan-apply {
  padding: 20px;
}

.page-header {
  margin-bottom: 20px;
}

.form-tip {
  font-size: 12px;
  color: #999;
  margin-top: 5px;
}

.product-info-card,
.calc-card,
.tips-card {
  margin-bottom: 20px;
}

.calc-item {
  display: flex;
  justify-content: space-between;
  padding: 8px 0;
}

.calc-item .label {
  color: #666;
}

.calc-item .value {
  font-weight: 500;
}

.calc-item .value.rate {
  color: #f56c6c;
}

.calc-item.total .value {
  font-size: 18px;
  color: #409eff;
}

.tips-list {
  margin: 0;
  padding-left: 20px;
  color: #666;
  font-size: 14px;
}

.tips-list li {
  margin-bottom: 8px;
}
</style>

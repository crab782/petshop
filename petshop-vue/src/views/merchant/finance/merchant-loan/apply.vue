<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { toast } from 'sonner'
import { ArrowLeft, Check } from 'lucide-vue-next'
import { getLoanProducts, applyLoan, type MerchantLoanProduct } from '@/api/merchant-loan'
import Button from '@/components/ui/button/Button.vue'
import Input from '@/components/ui/input/Input.vue'
import Badge from '@/components/ui/badge/Badge.vue'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Label } from '@/components/ui/label'
import { Progress } from '@/components/ui/progress'

const router = useRouter()
const route = useRoute()

const loading = ref(false)
const submitting = ref(false)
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
    products.value = (res.data || []).filter((p: MerchantLoanProduct) => p.status === 'active')
    
    if (route.query.productId) {
      form.value.productId = parseInt(route.query.productId as string)
      onProductChange(form.value.productId)
    }
  } catch (error) {
    toast.error('加载贷款产品失败')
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
  if (!form.value.productId) {
    toast.error('请选择贷款产品')
    return
  }
  if (!form.value.annualRevenue) {
    toast.error('请输入年营业额')
    return
  }
  if (!form.value.monthlyAvgRevenue) {
    toast.error('请输入月均流水')
    return
  }

  submitting.value = true
  try {
    await applyLoan(form.value)
    toast.success('贷款申请提交成功')
    router.push('/finance/merchant-loan/my-loans')
  } catch (error: any) {
    toast.error(error.message || '提交失败')
  } finally {
    submitting.value = false
  }
}

const goBack = () => {
  router.back()
}

onMounted(() => {
  loadProducts()
})
</script>

<template>
  <div class="loan-apply p-6">
    <div class="page-header mb-6">
      <div class="flex items-center gap-4">
        <Button variant="ghost" size="sm" @click="goBack">
          <ArrowLeft class="w-4 h-4 mr-1" />
          返回
        </Button>
        <h2 class="text-xl font-semibold">申请贷款</h2>
      </div>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div class="lg:col-span-2">
        <div class="p-6 rounded-lg border bg-card">
          <div v-if="loading" class="flex justify-center py-12">
            <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>

          <div v-else class="space-y-6">
            <div class="grid gap-2">
              <Label>选择产品</Label>
              <Select v-model="form.productId" @update:model-value="onProductChange">
                <SelectTrigger>
                  <SelectValue placeholder="请选择贷款产品" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem v-for="product in products" :key="product.id" :value="product.id">
                    <div class="flex justify-between items-center w-full">
                      <span>{{ product.name }}</span>
                      <span class="text-muted-foreground text-xs ml-4">
                        {{ formatMoney(product.minAmount) }}-{{ formatMoney(product.maxAmount) }}
                      </span>
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div class="grid gap-2">
              <Label>申请金额</Label>
              <Input
                v-model.number="form.applyAmount"
                type="number"
                :min="minAmount"
                :max="maxAmount"
                step="1000"
              />
              <p class="text-xs text-muted-foreground">
                可申请额度：{{ formatMoney(minAmount) }} - {{ formatMoney(maxAmount) }}
              </p>
            </div>

            <div class="grid gap-2">
              <Label>申请期限</Label>
              <Select v-model="form.applyPeriod">
                <SelectTrigger>
                  <SelectValue placeholder="请选择贷款期限" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem v-for="n in periodOptions" :key="n" :value="n">
                    {{ n }}个月
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div class="border-t pt-6">
              <h3 class="text-base font-semibold mb-4">经营信息</h3>
              
              <div class="grid gap-4">
                <div class="grid gap-2">
                  <Label>年营业额</Label>
                  <Input
                    v-model.number="form.annualRevenue"
                    type="number"
                    :min="0"
                    step="10000"
                  />
                </div>

                <div class="grid gap-2">
                  <Label>月均流水</Label>
                  <Input
                    v-model.number="form.monthlyAvgRevenue"
                    type="number"
                    :min="0"
                    step="1000"
                  />
                </div>

                <div class="grid gap-2">
                  <Label>信用评分</Label>
                  <Input
                    v-model.number="form.creditScore"
                    type="number"
                    :min="300"
                    :max="850"
                  />
                  <p class="text-xs text-muted-foreground">信用评分范围：300-850，评分越高利率越低</p>
                </div>
              </div>
            </div>

            <div class="flex gap-3 pt-4">
              <Button variant="outline" @click="goBack">取消</Button>
              <Button :loading="submitting" @click="submitForm">
                <Check class="w-4 h-4 mr-1" />
                提交申请
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div class="space-y-6">
        <div v-if="selectedProduct" class="p-6 rounded-lg border bg-card">
          <h3 class="text-base font-semibold mb-4">产品信息</h3>
          <div class="space-y-3 text-sm">
            <div class="flex justify-between">
              <span class="text-muted-foreground">产品名称</span>
              <span class="font-medium">{{ selectedProduct.name }}</span>
            </div>
            <div class="flex justify-between">
              <span class="text-muted-foreground">贷款额度</span>
              <span class="font-medium">{{ formatMoney(selectedProduct.minAmount) }} - {{ formatMoney(selectedProduct.maxAmount) }}</span>
            </div>
            <div class="flex justify-between">
              <span class="text-muted-foreground">贷款期限</span>
              <span class="font-medium">{{ selectedProduct.minPeriod }} - {{ selectedProduct.maxPeriod }} 个月</span>
            </div>
            <div class="flex justify-between">
              <span class="text-muted-foreground">年化利率</span>
              <span class="font-medium">{{ (selectedProduct.minInterestRate * 100).toFixed(2) }}% - {{ (selectedProduct.maxInterestRate * 100).toFixed(2) }}%</span>
            </div>
          </div>
        </div>

        <div v-if="form.applyAmount && form.applyPeriod" class="p-6 rounded-lg border bg-card">
          <h3 class="text-base font-semibold mb-4">还款预估</h3>
          <div class="space-y-3 text-sm">
            <div class="flex justify-between">
              <span class="text-muted-foreground">贷款金额</span>
              <span class="font-medium">{{ formatMoney(form.applyAmount) }}</span>
            </div>
            <div class="flex justify-between">
              <span class="text-muted-foreground">贷款期限</span>
              <span class="font-medium">{{ form.applyPeriod }} 个月</span>
            </div>
            <div class="flex justify-between">
              <span class="text-muted-foreground">预计利率</span>
              <span class="font-medium text-red-500">{{ estimatedRate }}%</span>
            </div>
            <div class="border-t pt-3 mt-3">
              <div class="flex justify-between mb-2">
                <span class="text-muted-foreground">预计月供</span>
                <span class="font-semibold text-lg text-primary">{{ formatMoney(estimatedMonthlyPayment) }}</span>
              </div>
              <div class="flex justify-between">
                <span class="text-muted-foreground">还款总额</span>
                <span class="font-semibold text-lg text-primary">{{ formatMoney(estimatedTotalRepayment) }}</span>
              </div>
            </div>
          </div>
        </div>

        <div class="p-6 rounded-lg border bg-card">
          <h3 class="text-base font-semibold mb-4">申请须知</h3>
          <ul class="space-y-2 text-sm text-muted-foreground">
            <li class="flex items-start gap-2">
              <span class="text-primary">•</span>
              请确保填写信息真实有效
            </li>
            <li class="flex items-start gap-2">
              <span class="text-primary">•</span>
              贷款申请提交后需等待审核
            </li>
            <li class="flex items-start gap-2">
              <span class="text-primary">•</span>
              审核通过后资金将在1-3个工作日内到账
            </li>
            <li class="flex items-start gap-2">
              <span class="text-primary">•</span>
              请按时还款，逾期将产生罚息
            </li>
          </ul>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.loan-apply {
  max-width: 1200px;
  margin: 0 auto;
}
</style>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { Calculator, Loader2 } from 'lucide-vue-next'
import {
  getAllPlans,
  type InstallmentPlan
} from '@/api/finance/installment'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

const router = useRouter()

const plans = ref<InstallmentPlan[]>([])
const loading = ref(false)

const formatMoney = (amount: number) => {
  return new Intl.NumberFormat('zh-CN', {
    style: 'currency',
    currency: 'CNY'
  }).format(amount)
}

const formatPercent = (rate: number) => {
  return (rate * 100).toFixed(2) + '%'
}

const loadPlans = async () => {
  loading.value = true
  try {
    plans.value = await getAllPlans()
  } catch (error) {
    ElMessage.error('加载分期方案失败')
  } finally {
    loading.value = false
  }
}

const goToCalculator = (planId?: number) => {
  const path = '/user/finance/installment/calculator'
  if (planId) {
    router.push(`${path}?planId=${planId}`)
  } else {
    router.push(path)
  }
}

onMounted(() => {
  loadPlans()
})
</script>

<template>
  <div class="installment-plans p-5">
    <Card class="mb-5">
      <CardHeader>
        <div class="flex justify-between items-center">
          <span class="font-medium">分期方案</span>
          <Button size="sm" @click="goToCalculator()" class="flex items-center gap-1">
            <Calculator class="w-4 h-4" />
            分期计算器
          </Button>
        </div>
      </CardHeader>
      <CardContent class="p-4">
        <div v-if="loading" class="flex justify-center py-8">
          <Loader2 class="w-8 h-8 animate-spin text-green-500" />
        </div>
        
        <div v-else-if="plans.length === 0" class="text-center py-8 text-gray-500">
          暂无分期方案
        </div>

        <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          <Card 
            v-for="plan in plans" 
            :key="plan.id" 
            class="plan-card hover:shadow-lg transition-shadow cursor-pointer"
            @click="goToCalculator(plan.id)"
          >
            <CardContent class="p-5">
              <div class="plan-header mb-4">
                <h3 class="plan-name text-lg font-bold text-gray-800 m-0 mb-2">{{ plan.name }}</h3>
                <p class="plan-desc text-sm text-gray-500 m-0">提供商: {{ plan.provider }}</p>
              </div>

              <div class="plan-details space-y-3">
                <div class="detail-row flex justify-between items-center py-2 border-b border-gray-100">
                  <span class="text-sm text-gray-600">利率范围</span>
                  <span class="text-base font-bold text-blue-500">{{ plan.interestRates }}</span>
                </div>
                <div class="detail-row flex justify-between items-center py-2 border-b border-gray-100">
                  <span class="text-sm text-gray-600">可选期数</span>
                  <span class="text-sm text-gray-800">{{ plan.periods }}期</span>
                </div>
                <div class="detail-row flex justify-between items-center py-2 border-b border-gray-100">
                  <span class="text-sm text-gray-600">最低金额</span>
                  <span class="text-sm text-gray-800">{{ formatMoney(plan.minAmount) }}</span>
                </div>
                <div class="detail-row flex justify-between items-center py-2 border-b border-gray-100">
                  <span class="text-sm text-gray-600">最高金额</span>
                  <span class="text-sm text-gray-800">{{ formatMoney(plan.maxAmount) }}</span>
                </div>
              </div>

              <div class="plan-footer mt-4 pt-4 border-t border-gray-200">
                <div class="flex justify-between items-center">
                  <Badge v-if="plan.status === 'active'" class="bg-green-100 text-green-800">
                    可用
                  </Badge>
                  <Badge v-else class="bg-gray-100 text-gray-800">
                    不可用
                  </Badge>
                  <Button size="sm" variant="outline" @click.stop="goToCalculator(plan.id)">
                    立即计算
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </CardContent>
    </Card>
  </div>
</template>

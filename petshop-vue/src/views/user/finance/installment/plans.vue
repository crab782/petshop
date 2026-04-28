<template>
  <div class="installment-plans">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>分期方案</span>
          <el-input
            v-model="searchKeyword"
            placeholder="搜索方案名称"
            style="width: 200px"
            clearable
          >
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input>
        </div>
      </template>

      <el-table :data="filteredPlans" style="width: 100%">
        <el-table-column prop="name" label="方案名称" width="180" />
        <el-table-column prop="provider" label="供应商" width="120" />
        <el-table-column label="金额范围" width="200">
          <template #default="{ row }">
            {{ formatMoney(row.minAmount) }} - {{ formatMoney(row.maxAmount) }}
          </template>
        </el-table-column>
        <el-table-column prop="periods" label="可选期数" width="150">
          <template #default="{ row }">
            <el-tag v-for="period in row.periods.split(',')" :key="period" class="mx-1">
              {{ period }}期
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="interestRates" label="利率信息" min-width="200">
          <template #default="{ row }">
            <div v-for="(rate, index) in parseInterestRates(row.interestRates)" :key="index">
              {{ rate.periods }}期: {{ (rate.rate * 100).toFixed(2) }}%
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.status === 'enabled' ? 'success' : 'danger'">
              {{ row.status === 'enabled' ? '启用' : '禁用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="120" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link @click="goToCalculator(row)">
              计算
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { Search } from '@element-plus/icons-vue'
import { getAllPlans, type InstallmentPlan } from '@/api/finance/installment'

const router = useRouter()
const plans = ref<InstallmentPlan[]>([])
const searchKeyword = ref('')

const filteredPlans = computed(() => {
  if (!searchKeyword.value) {
    return plans.value
  }
  return plans.value.filter(plan =>
    plan.name.toLowerCase().includes(searchKeyword.value.toLowerCase())
  )
})

const formatMoney = (amount: number) => {
  return new Intl.NumberFormat('zh-CN', {
    style: 'currency',
    currency: 'CNY'
  }).format(amount)
}

const parseInterestRates = (ratesStr: string) => {
  return ratesStr.split(',').map(rate => {
    const [periods, rateValue] = rate.split(':')
    return {
      periods: parseInt(periods.trim()),
      rate: parseFloat(rateValue.trim())
    }
  })
}

const goToCalculator = (plan: InstallmentPlan) => {
  router.push({
    path: '/user/finance/installment/calculator',
    query: { planId: plan.id }
  })
}

const loadPlans = async () => {
  try {
    plans.value = await getAllPlans()
  } catch (error) {
    ElMessage.error('加载分期方案失败')
  }
}

onMounted(() => {
  loadPlans()
})
</script>

<style scoped>
.installment-plans {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.mx-1 {
  margin: 0 4px;
}
</style>

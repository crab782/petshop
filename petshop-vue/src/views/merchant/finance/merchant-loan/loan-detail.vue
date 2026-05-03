<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { toast } from 'sonner'
import { ArrowLeft, Clock, CheckCircle, XCircle, AlertCircle, Calendar, DollarSign, FileText, User } from 'lucide-vue-next'
import { getLoanDetail, type MerchantLoanDetail } from '@/api/merchant-loan'
import Button from '@/components/ui/button/Button.vue'
import Badge from '@/components/ui/badge/Badge.vue'
import { Progress } from '@/components/ui/progress'

const route = useRoute()
const router = useRouter()

const loading = ref(false)
const loanDetail = ref<MerchantLoanDetail | null>(null)

const statusConfig = computed(() => {
  if (!loanDetail.value) return { text: '-', variant: 'outline', icon: Clock }
  
  const status = loanDetail.value.status
  switch (status) {
    case 'pending':
      return { text: '待审核', variant: 'warning', icon: Clock }
    case 'approved':
      return { text: '已通过', variant: 'success', icon: CheckCircle }
    case 'rejected':
      return { text: '已拒绝', variant: 'destructive', icon: XCircle }
    case 'disbursed':
      return { text: '已放款', variant: 'success', icon: DollarSign }
    case 'repaying':
      return { text: '还款中', variant: 'info', icon: Calendar }
    case 'completed':
      return { text: '已完成', variant: 'success', icon: CheckCircle }
    case 'overdue':
      return { text: '已逾期', variant: 'destructive', icon: AlertCircle }
    default:
      return { text: status, variant: 'outline', icon: Clock }
  }
})

const repaymentProgress = computed(() => {
  if (!loanDetail.value) return 0
  const { totalPeriods, repaidPeriods } = loanDetail.value
  return Math.round((repaidPeriods / totalPeriods) * 100)
})

const formatMoney = (amount: number) => {
  if (amount >= 10000) {
    return (amount / 10000).toFixed(2) + '万'
  }
  return amount.toLocaleString() + '元'
}

const formatDate = (date: string) => {
  return new Date(date).toLocaleDateString('zh-CN')
}

const loadLoanDetail = async () => {
  const loanId = route.params.id as string
  if (!loanId) {
    toast.error('贷款ID不存在')
    router.back()
    return
  }

  loading.value = true
  try {
    loanDetail.value = await getLoanDetail(parseInt(loanId))
  } catch (error) {
    toast.error('加载贷款详情失败')
    console.error('加载贷款详情失败:', error)
  } finally {
    loading.value = false
  }
}

const goBack = () => {
  router.back()
}

onMounted(() => {
  loadLoanDetail()
})
</script>

<template>
  <div class="loan-detail p-6">
    <div class="page-header mb-6">
      <div class="flex items-center gap-4">
        <Button variant="ghost" size="sm" @click="goBack">
          <ArrowLeft class="w-4 h-4 mr-1" />
          返回
        </Button>
        <h2 class="text-xl font-semibold">贷款详情</h2>
      </div>
    </div>

    <div v-if="loading" class="flex justify-center py-12">
      <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
    </div>

    <div v-else-if="loanDetail" class="space-y-6">
      <div class="p-6 rounded-lg border bg-card">
        <div class="flex items-center justify-between mb-6">
          <div class="flex items-center gap-3">
            <component :is="statusConfig.icon" class="w-5 h-5" />
            <span class="text-lg font-semibold">{{ loanDetail.productName }}</span>
          </div>
          <Badge :variant="statusConfig.variant">
            {{ statusConfig.text }}
          </Badge>
        </div>

        <div class="grid grid-cols-2 md:grid-cols-4 gap-6">
          <div class="text-center p-4 rounded-lg bg-gray-50/50">
            <div class="text-2xl font-bold text-primary">{{ formatMoney(loanDetail.applyAmount) }}</div>
            <div class="text-sm text-muted-foreground mt-1">贷款金额</div>
          </div>
          <div class="text-center p-4 rounded-lg bg-gray-50/50">
            <div class="text-2xl font-bold">{{ loanDetail.applyPeriod }}个月</div>
            <div class="text-sm text-muted-foreground mt-1">贷款期限</div>
          </div>
          <div class="text-center p-4 rounded-lg bg-gray-50/50">
            <div class="text-2xl font-bold text-red-500">{{ (loanDetail.interestRate * 100).toFixed(2) }}%</div>
            <div class="text-sm text-muted-foreground mt-1">年化利率</div>
          </div>
          <div class="text-center p-4 rounded-lg bg-gray-50/50">
            <div class="text-2xl font-bold">{{ formatMoney(loanDetail.monthlyPayment) }}</div>
            <div class="text-sm text-muted-foreground mt-1">月供金额</div>
          </div>
        </div>
      </div>

      <div v-if="loanDetail.status === 'repaying' || loanDetail.status === 'completed'" class="p-6 rounded-lg border bg-card">
        <h3 class="text-base font-semibold mb-4">还款进度</h3>
        <div class="space-y-4">
          <div class="flex justify-between text-sm">
            <span class="text-muted-foreground">已还期数</span>
            <span class="font-medium">{{ loanDetail.repaidPeriods }} / {{ loanDetail.totalPeriods }} 期</span>
          </div>
          <Progress :value="repaymentProgress" class="h-2" />
          <div class="flex justify-between text-sm">
            <span class="text-muted-foreground">已还金额</span>
            <span class="font-medium">{{ formatMoney(loanDetail.repaidAmount) }}</span>
          </div>
          <div class="flex justify-between text-sm">
            <span class="text-muted-foreground">剩余金额</span>
            <span class="font-medium">{{ formatMoney(loanDetail.remainingAmount) }}</span>
          </div>
        </div>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div class="p-6 rounded-lg border bg-card">
          <h3 class="text-base font-semibold mb-4 flex items-center gap-2">
            <FileText class="w-4 h-4" />
            申请信息
          </h3>
          <div class="space-y-3 text-sm">
            <div class="flex justify-between">
              <span class="text-muted-foreground">申请编号</span>
              <span class="font-medium">{{ loanDetail.applicationNo }}</span>
            </div>
            <div class="flex justify-between">
              <span class="text-muted-foreground">申请时间</span>
              <span class="font-medium">{{ formatDate(loanDetail.createdAt) }}</span>
            </div>
            <div class="flex justify-between">
              <span class="text-muted-foreground">年营业额</span>
              <span class="font-medium">{{ formatMoney(loanDetail.annualRevenue) }}</span>
            </div>
            <div class="flex justify-between">
              <span class="text-muted-foreground">月均流水</span>
              <span class="font-medium">{{ formatMoney(loanDetail.monthlyAvgRevenue) }}</span>
            </div>
            <div class="flex justify-between">
              <span class="text-muted-foreground">信用评分</span>
              <span class="font-medium">{{ loanDetail.creditScore }}</span>
            </div>
          </div>
        </div>

        <div class="p-6 rounded-lg border bg-card">
          <h3 class="text-base font-semibold mb-4 flex items-center gap-2">
            <Calendar class="w-4 h-4" />
            时间节点
          </h3>
          <div class="space-y-3 text-sm">
            <div class="flex justify-between">
              <span class="text-muted-foreground">申请时间</span>
              <span class="font-medium">{{ formatDate(loanDetail.createdAt) }}</span>
            </div>
            <div v-if="loanDetail.approvedAt" class="flex justify-between">
              <span class="text-muted-foreground">审批时间</span>
              <span class="font-medium">{{ formatDate(loanDetail.approvedAt) }}</span>
            </div>
            <div v-if="loanDetail.disbursedAt" class="flex justify-between">
              <span class="text-muted-foreground">放款时间</span>
              <span class="font-medium">{{ formatDate(loanDetail.disbursedAt) }}</span>
            </div>
            <div v-if="loanDetail.firstRepaymentDate" class="flex justify-between">
              <span class="text-muted-foreground">首期还款日</span>
              <span class="font-medium">{{ formatDate(loanDetail.firstRepaymentDate) }}</span>
            </div>
            <div v-if="loanDetail.completedAt" class="flex justify-between">
              <span class="text-muted-foreground">结清时间</span>
              <span class="font-medium">{{ formatDate(loanDetail.completedAt) }}</span>
            </div>
          </div>
        </div>
      </div>

      <div v-if="loanDetail.repaymentSchedule && loanDetail.repaymentSchedule.length > 0" class="p-6 rounded-lg border bg-card">
        <h3 class="text-base font-semibold mb-4">还款计划</h3>
        <div class="overflow-x-auto">
          <table class="w-full text-sm">
            <thead>
              <tr class="border-b bg-gray-50/50">
                <th class="h-10 px-4 text-left font-medium text-gray-500">期数</th>
                <th class="h-10 px-4 text-left font-medium text-gray-500">还款日期</th>
                <th class="h-10 px-4 text-left font-medium text-gray-500">应还本金</th>
                <th class="h-10 px-4 text-left font-medium text-gray-500">应还利息</th>
                <th class="h-10 px-4 text-left font-medium text-gray-500">应还总额</th>
                <th class="h-10 px-4 text-left font-medium text-gray-500">状态</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="item in loanDetail.repaymentSchedule" :key="item.period" class="border-b transition-colors hover:bg-gray-50/30">
                <td class="px-4 py-3">第{{ item.period }}期</td>
                <td class="px-4 py-3">{{ formatDate(item.repaymentDate) }}</td>
                <td class="px-4 py-3">{{ formatMoney(item.principal) }}</td>
                <td class="px-4 py-3">{{ formatMoney(item.interest) }}</td>
                <td class="px-4 py-3 font-medium">{{ formatMoney(item.totalAmount) }}</td>
                <td class="px-4 py-3">
                  <Badge :variant="item.status === 'paid' ? 'success' : item.status === 'overdue' ? 'destructive' : 'outline'">
                    {{ item.status === 'paid' ? '已还' : item.status === 'overdue' ? '逾期' : '待还' }}
                  </Badge>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div v-if="loanDetail.rejectReason" class="p-6 rounded-lg border border-red-200 bg-red-50/50">
        <h3 class="text-base font-semibold mb-2 text-red-600">拒绝原因</h3>
        <p class="text-sm text-red-500">{{ loanDetail.rejectReason }}</p>
      </div>
    </div>

    <div v-else class="text-center py-12 text-muted-foreground">
      未找到贷款信息
    </div>
  </div>
</template>

<style scoped>
.loan-detail {
  max-width: 1000px;
  margin: 0 auto;
}
</style>

<template>
  <div class="my-loans p-6 space-y-6">
    <Card>
      <CardHeader class="flex flex-row items-center justify-between space-y-0 pb-6">
        <CardTitle class="text-2xl font-bold">我的贷款</CardTitle>
        <Button @click="goToApply">申请贷款</Button>
      </CardHeader>
    </Card>

    <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <Card>
        <CardHeader class="pb-3">
          <CardTitle class="text-sm font-medium text-muted-foreground">贷款总数</CardTitle>
          <div class="text-3xl font-bold">{{ loanStats.totalLoans }}</div>
        </CardHeader>
      </Card>
      <Card>
        <CardHeader class="pb-3">
          <CardTitle class="text-sm font-medium text-muted-foreground">进行中</CardTitle>
          <div class="text-3xl font-bold text-green-600">{{ loanStats.activeLoans }}</div>
        </CardHeader>
      </Card>
      <Card>
        <CardHeader class="pb-3">
          <CardTitle class="text-sm font-medium text-muted-foreground">已完成</CardTitle>
          <div class="text-3xl font-bold text-gray-600">{{ loanStats.completedLoans }}</div>
        </CardHeader>
      </Card>
      <Card>
        <CardHeader class="pb-3">
          <CardTitle class="text-sm font-medium text-muted-foreground">逾期</CardTitle>
          <div class="text-3xl font-bold text-red-600">{{ loanStats.overdueLoans }}</div>
        </CardHeader>
      </Card>
    </div>

    <Card>
      <CardContent class="p-0">
        <Tabs v-model="activeTab" @update:model-value="handleTabChange">
          <TabsList class="grid w-full grid-cols-2">
            <TabsTrigger value="loans">我的贷款</TabsTrigger>
            <TabsTrigger value="applications">申请记录</TabsTrigger>
          </TabsList>
          <TabsContent value="loans" class="p-4">
            <div v-if="loansLoading" class="flex items-center justify-center py-12">
              <svg class="h-8 w-8 animate-spin text-primary" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              <span class="ml-3 text-muted-foreground">加载中...</span>
            </div>
            <div v-else-if="loans.length === 0" class="flex flex-col items-center justify-center py-12 text-muted-foreground">
              <Package class="h-12 w-12 mb-3" />
              <p>暂无贷款数据</p>
            </div>
            <div v-else class="space-y-4">
              <div class="relative overflow-x-auto rounded-md border">
                <table class="w-full text-sm">
                  <thead class="bg-muted">
                    <tr>
                      <th class="px-4 py-3 text-left font-medium">贷款编号</th>
                      <th class="px-4 py-3 text-left font-medium">贷款金额</th>
                      <th class="px-4 py-3 text-left font-medium">期限</th>
                      <th class="px-4 py-3 text-left font-medium">年化利率</th>
                      <th class="px-4 py-3 text-left font-medium">月供</th>
                      <th class="px-4 py-3 text-left font-medium">状态</th>
                      <th class="px-4 py-3 text-left font-medium">放款时间</th>
                      <th class="px-4 py-3 text-right font-medium">操作</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="row in loans" :key="row.loanNo" class="border-t hover:bg-muted/50">
                      <td class="px-4 py-3">{{ row.loanNo }}</td>
                      <td class="px-4 py-3 font-medium">{{ formatMoney(row.loanAmount) }}</td>
                      <td class="px-4 py-3">{{ row.period }}个月</td>
                      <td class="px-4 py-3">{{ (row.interestRate * 100).toFixed(2) }}%</td>
                      <td class="px-4 py-3 font-medium">{{ formatMoney(row.monthlyPayment) }}</td>
                      <td class="px-4 py-3">
                        <Badge :variant="getStatusVariant(row.status)" class="text-xs">
                          {{ getStatusText(row.status) }}
                        </Badge>
                      </td>
                      <td class="px-4 py-3">{{ formatDate(row.disbursedAt) }}</td>
                      <td class="px-4 py-3 text-right">
                        <div class="flex justify-end gap-2">
                          <Button variant="outline" size="sm" @click="viewDetail(row)">详情</Button>
                          <Button v-if="row.status === 'active'" variant="default" size="sm" @click="repay(row)">还款</Button>
                        </div>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div class="flex items-center justify-between">
                <div class="text-sm text-muted-foreground">
                  共 {{ loansTotal }} 条
                </div>
                <div class="flex gap-1">
                  <Button variant="outline" size="sm" :disabled="loansPage <= 1" @click="handleLoansPageChange(loansPage - 1)">
                    上一页
                  </Button>
                  <span class="flex items-center px-3 text-sm">第 {{ loansPage }} 页</span>
                  <Button variant="outline" size="sm" :disabled="loansPage >= Math.ceil(loansTotal / 10)" @click="handleLoansPageChange(loansPage + 1)">
                    下一页
                  </Button>
                </div>
              </div>
            </div>
          </TabsContent>
          <TabsContent value="applications" class="p-4">
            <div v-if="applicationsLoading" class="flex items-center justify-center py-12">
              <svg class="h-8 w-8 animate-spin text-primary" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              <span class="ml-3 text-muted-foreground">加载中...</span>
            </div>
            <div v-else-if="applications.length === 0" class="flex flex-col items-center justify-center py-12 text-muted-foreground">
              <Package class="h-12 w-12 mb-3" />
              <p>暂无申请记录</p>
            </div>
            <div v-else class="space-y-4">
              <div class="relative overflow-x-auto rounded-md border">
                <table class="w-full text-sm">
                  <thead class="bg-muted">
                    <tr>
                      <th class="px-4 py-3 text-left font-medium">申请编号</th>
                      <th class="px-4 py-3 text-left font-medium">申请金额</th>
                      <th class="px-4 py-3 text-left font-medium">申请期限</th>
                      <th class="px-4 py-3 text-left font-medium">批准金额</th>
                      <th class="px-4 py-3 text-left font-medium">状态</th>
                      <th class="px-4 py-3 text-left font-medium">提交时间</th>
                      <th class="px-4 py-3 text-left font-medium">审核意见</th>
                      <th class="px-4 py-3 text-right font-medium">操作</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="row in applications" :key="row.applicationNo" class="border-t hover:bg-muted/50">
                      <td class="px-4 py-3">{{ row.applicationNo }}</td>
                      <td class="px-4 py-3 font-medium">{{ formatMoney(row.applyAmount) }}</td>
                      <td class="px-4 py-3">{{ row.applyPeriod }}个月</td>
                      <td class="px-4 py-3">{{ row.approvedAmount ? formatMoney(row.approvedAmount) : '-' }}</td>
                      <td class="px-4 py-3">
                        <Badge :variant="getApplicationStatusVariant(row.status)" class="text-xs">
                          {{ getApplicationStatusText(row.status) }}
                        </Badge>
                      </td>
                      <td class="px-4 py-3">{{ formatDate(row.submittedAt) }}</td>
                      <td class="px-4 py-3">{{ row.reviewComment || '-' }}</td>
                      <td class="px-4 py-3 text-right">
                        <Button variant="outline" size="sm" @click="viewApplicationDetail(row)">详情</Button>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div class="flex items-center justify-between">
                <div class="text-sm text-muted-foreground">
                  共 {{ applicationsTotal }} 条
                </div>
                <div class="flex gap-1">
                  <Button variant="outline" size="sm" :disabled="applicationsPage <= 1" @click="handleApplicationsPageChange(applicationsPage - 1)">
                    上一页
                  </Button>
                  <span class="flex items-center px-3 text-sm">第 {{ applicationsPage }} 页</span>
                  <Button variant="outline" size="sm" :disabled="applicationsPage >= Math.ceil(applicationsTotal / 10)" @click="handleApplicationsPageChange(applicationsPage + 1)">
                    下一页
                  </Button>
                </div>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>

    <Dialog v-model:open="repayDialogVisible" @update:open="closeRepayDialog">
      <DialogContent class="max-w-[500px]">
        <DialogHeader>
          <DialogTitle>还款</DialogTitle>
        </DialogHeader>
        <div class="space-y-4 py-4">
          <div class="grid gap-2">
            <label class="text-sm font-medium">贷款编号</label>
            <span class="text-sm">{{ currentLoan?.loanNo }}</span>
          </div>
          <div class="grid gap-2">
            <label class="text-sm font-medium">贷款金额</label>
            <span class="text-sm">{{ formatMoney(currentLoan?.loanAmount || 0) }}</span>
          </div>
          <div class="grid gap-2">
            <label class="text-sm font-medium">月供金额</label>
            <span class="text-sm">{{ formatMoney(currentLoan?.monthlyPayment || 0) }}</span>
          </div>
          <div class="grid gap-2">
            <label class="text-sm font-medium">还款方式</label>
            <div class="flex gap-4">
              <label class="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  v-model="repayForm.type"
                  value="current"
                  class="h-4 w-4"
                />
                <span class="text-sm">当期还款</span>
              </label>
              <label class="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  v-model="repayForm.type"
                  value="prepay"
                  class="h-4 w-4"
                />
                <span class="text-sm">提前还款</span>
              </label>
            </div>
          </div>
          <div class="grid gap-2">
            <label class="text-sm font-medium">还款金额</label>
            <span v-if="repayForm.type === 'prepay'" class="text-sm font-medium">{{ formatMoney(prepaymentAmount) }}</span>
            <input
              v-else
              type="number"
              v-model="repayForm.amount"
              :min="0"
              class="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="closeRepayDialog">取消</Button>
          <Button @click="confirmRepay" :disabled="repayLoading">
            {{ repayLoading ? '处理中...' : '确认还款' }}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { toast } from 'sonner'
import { Package } from 'lucide-vue-next'
import {
  getMyLoans,
  getMyApplications,
  getLoanStats,
  repayLoan,
  calculatePrepayment,
  type MerchantLoan,
  type MerchantLoanApplication,
  type LoanStats
} from '@/api/merchant-loan'
import Button from '@/components/ui/button/Button.vue'
import Card from '@/components/ui/card/Card.vue'
import CardHeader from '@/components/ui/card/CardHeader.vue'
import CardContent from '@/components/ui/card/CardContent.vue'
import CardTitle from '@/components/ui/card/CardTitle.vue'
import Badge from '@/components/ui/badge/Badge.vue'
import Dialog from '@/components/ui/dialog/Dialog.vue'
import DialogContent from '@/components/ui/dialog/DialogContent.vue'
import DialogHeader from '@/components/ui/dialog/DialogHeader.vue'
import DialogTitle from '@/components/ui/dialog/DialogTitle.vue'
import DialogFooter from '@/components/ui/dialog/DialogFooter.vue'
import Tabs from '@/components/ui/tabs/Tabs.vue'
import TabsList from '@/components/ui/tabs/TabsList.vue'
import TabsTrigger from '@/components/ui/tabs/TabsTrigger.vue'
import TabsContent from '@/components/ui/tabs/TabsContent.vue'

const router = useRouter()

const activeTab = ref('loans')
const loansLoading = ref(false)
const applicationsLoading = ref(false)
const repayLoading = ref(false)
const repayDialogVisible = ref(false)

const loans = ref<MerchantLoan[]>([])
const applications = ref<MerchantLoanApplication[]>([])
const currentLoan = ref<MerchantLoan | null>(null)
const prepaymentAmount = ref(0)

const loansPage = ref(1)
const loansTotal = ref(0)
const applicationsPage = ref(1)
const applicationsTotal = ref(0)

const loanStats = ref<LoanStats>({
  totalLoans: 0,
  activeLoans: 0,
  completedLoans: 0,
  overdueLoans: 0,
  totalLoanAmount: 0,
  remainingAmount: 0
})

const repayForm = ref({
  type: 'current',
  amount: 0,
  repaymentNo: 1
})

const formatMoney = (amount: number) => {
  if (amount >= 10000) {
    return (amount / 10000).toFixed(2) + '万'
  }
  return amount.toLocaleString() + '元'
}

const formatDate = (date: string) => {
  if (!date) return '-'
  return new Date(date).toLocaleString('zh-CN')
}

const getStatusVariant = (status: string): 'default' | 'destructive' | 'success' | 'warning' | 'secondary' | 'outline' => {
  const variants: Record<string, 'default' | 'destructive' | 'success' | 'warning' | 'secondary' | 'outline'> = {
    active: 'default',
    completed: 'success',
    overdue: 'destructive'
  }
  return variants[status] || 'secondary'
}

const getStatusText = (status: string) => {
  const texts: Record<string, string> = {
    active: '进行中',
    completed: '已完成',
    overdue: '逾期'
  }
  return texts[status] || status
}

const getApplicationStatusVariant = (status: string): 'default' | 'destructive' | 'success' | 'warning' | 'secondary' | 'outline' => {
  const variants: Record<string, 'default' | 'destructive' | 'success' | 'warning' | 'secondary' | 'outline'> = {
    pending: 'warning',
    approved: 'success',
    rejected: 'destructive',
    disbursed: 'default',
    cancelled: 'secondary'
  }
  return variants[status] || 'secondary'
}

const getApplicationStatusText = (status: string) => {
  const texts: Record<string, string> = {
    pending: '待审核',
    approved: '已通过',
    rejected: '已拒绝',
    disbursed: '已放款',
    cancelled: '已取消'
  }
  return texts[status] || status
}

const loadLoans = async () => {
  loansLoading.value = true
  try {
    const res = await getMyLoans({ page: loansPage.value - 1, size: 10 })
    loans.value = res.data?.content || []
    loansTotal.value = res.data?.totalElements || 0
  } catch (error) {
    toast.error('加载贷款列表失败')
  } finally {
    loansLoading.value = false
  }
}

const loadApplications = async () => {
  applicationsLoading.value = true
  try {
    const res = await getMyApplications({ page: applicationsPage.value - 1, size: 10 })
    applications.value = res.data?.content || []
    applicationsTotal.value = res.data?.totalElements || 0
  } catch (error) {
    toast.error('加载申请列表失败')
  } finally {
    applicationsLoading.value = false
  }
}

const loadStats = async () => {
  try {
    const res = await getLoanStats()
    loanStats.value = res.data || loanStats.value
  } catch (error) {
    console.error('加载统计失败')
  }
}

const handleTabChange = (tab: string) => {
  if (tab === 'loans') {
    loadLoans()
  } else {
    loadApplications()
  }
}

const handleLoansPageChange = (newPage: number) => {
  loansPage.value = newPage
  loadLoans()
}

const handleApplicationsPageChange = (newPage: number) => {
  applicationsPage.value = newPage
  loadApplications()
}

const goToApply = () => {
  router.push('/finance/merchant-loan/products')
}

const viewDetail = (loan: MerchantLoan) => {
  router.push(`/finance/merchant-loan/detail/${loan.id}`)
}

const viewApplicationDetail = (application: MerchantLoanApplication) => {
  toast.info('申请详情功能开发中')
}

const repay = async (loan: MerchantLoan) => {
  currentLoan.value = loan
  repayForm.value = {
    type: 'current',
    amount: loan.monthlyPayment,
    repaymentNo: 1
  }
  
  try {
    const res = await calculatePrepayment(loan.id)
    prepaymentAmount.value = res.data?.prepaymentAmount || 0
  } catch (error) {
    console.error('计算提前还款金额失败')
  }
  
  repayDialogVisible.value = true
}

const closeRepayDialog = () => {
  repayDialogVisible.value = false
}

const confirmRepay = async () => {
  if (!currentLoan.value) return
  
  repayLoading.value = true
  try {
    const data: { amount: number; repaymentNo?: number } = {
      amount: repayForm.value.type === 'current' ? repayForm.value.amount : prepaymentAmount.value
    }
    if (repayForm.value.type === 'current') {
      data.repaymentNo = repayForm.value.repaymentNo
    }
    
    await repayLoan(currentLoan.value.id, data)
    toast.success('还款成功')
    repayDialogVisible.value = false
    loadLoans()
    loadStats()
  } catch (error: any) {
    toast.error(error.message || '还款失败')
  } finally {
    repayLoading.value = false
  }
}

onMounted(() => {
  loadLoans()
  loadStats()
})
</script>



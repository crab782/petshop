// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/finance/merchant-loan/loan-detail.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, onMounted, computed } from '@/migration/compat'
import { getRoute, getRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
import { ArrowLeft, Clock, CheckCircle, XCircle, AlertCircle, Calendar, DollarSign, FileText, User } from '@/migration/compat/icons'
import { getLoanDetail, type MerchantLoanDetail } from '@/api/merchant-loan'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import './loan-detail.migrated.css'

export const LoanDetail = LoanDetailPage
export default function LoanDetailPage() {
  const __vm = useCompatSetup(() => {
const route = getRoute()
const router = getRouter()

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
  return Number(amount ?? 0).toLocaleString() + '元'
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

    return { __jsx: () => (
<div className={"vs-tcxhx4 loan-detail p-6"}><div className={"page-header mb-6"}><div className={"flex items-center gap-4"}><Button variant={"ghost"} size={"sm"} onClick={goBack}><ArrowLeft className={"w-4 h-4 mr-1"} />
 返回 </Button>
<h2 className={"text-xl font-semibold"}>贷款详情</h2></div></div>
<div className={"flex justify-center py-12"}><div className={"animate-spin rounded-full h-8 w-8 border-b-2 border-primary"} /></div>
null
null</div>
    ) }
  })
  return __vm.__jsx()
}

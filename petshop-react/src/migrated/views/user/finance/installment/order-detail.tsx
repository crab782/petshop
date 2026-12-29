// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/user/finance/installment/order-detail.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, onMounted } from '@/migration/compat'
import { getRoute, getRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
import { ArrowLeft, Loader2 } from '@/migration/compat/icons'
import {
  getOrderDetail,
  repay,
  type InstallmentOrderDetail
} from '@/api/finance/installment'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ElMessage } from '@/migration/compat/element'


export const OrderDetail = OrderDetailPage
export default function OrderDetailPage() {
  const __vm = useCompatSetup(() => {
const route = getRoute()
const router = getRouter()

const orderId = ref<number>(0)
const order = ref<InstallmentOrderDetail | null>(null)
const loading = ref(false)
const repaying = ref(false)

const statusMap: Record<string, string> = {
  pending: '待审核',
  approved: '已批准',
  active: '还款中',
  completed: '已完成',
  rejected: '已拒绝',
  overdue: '已逾期',
  cancelled: '已取消'
}

const statusTagType = (status: string) => {
  const map: Record<string, string> = {
    pending: 'bg-yellow-100 text-yellow-800',
    approved: 'bg-blue-100 text-blue-800',
    active: 'bg-green-100 text-green-800',
    completed: 'bg-gray-100 text-gray-800',
    rejected: 'bg-red-100 text-red-800',
    overdue: 'bg-red-100 text-red-800',
    cancelled: 'bg-gray-100 text-gray-800'
  }
  return map[status] || 'bg-gray-100 text-gray-800'
}

const repaymentStatusMap: Record<string, string> = {
  pending: '待还款',
  paid: '已还款',
  overdue: '已逾期'
}

const repaymentStatusType = (status: string) => {
  const map: Record<string, string> = {
    pending: 'bg-yellow-100 text-yellow-800',
    paid: 'bg-green-100 text-green-800',
    overdue: 'bg-red-100 text-red-800'
  }
  return map[status] || 'bg-gray-100 text-gray-800'
}

const formatMoney = (amount: number) => {
  return new Intl.NumberFormat('zh-CN', {
    style: 'currency',
    currency: 'CNY'
  }).format(amount)
}

const formatDate = (dateStr: string) => {
  if (!dateStr) return ''
  return new Date(dateStr).toLocaleDateString('zh-CN')
}

const loadOrderDetail = async () => {
  loading.value = true
  try {
    order.value = await getOrderDetail(orderId.value)
  } catch (error) {
    ElMessage.error('加载订单详情失败')
  } finally {
    loading.value = false
  }
}

const handleRepay = async (scheduleId: number) => {
  repaying.value = true
  try {
    await repay(orderId.value, { amount: 0, repaymentNo: scheduleId })
    ElMessage.success('还款成功')
    loadOrderDetail()
  } catch (error) {
    ElMessage.error('还款失败')
  } finally {
    repaying.value = false
  }
}

const goBack = () => {
  router.back()
}

onMounted(() => {
  orderId.value = parseInt(route.params.id as string)
  if (orderId.value) {
    loadOrderDetail()
  }
})

    return { __jsx: () => (
<div className={"vs-yze9wv installment-order-detail p-5"}><div className={"flex items-center gap-3 mb-5"}><Button variant={"ghost"} size={"icon"} onClick={goBack}><ArrowLeft className={"w-5 h-5"} /></Button>
<h1 className={"text-xl font-bold text-gray-800 m-0"}>分期订单详情</h1></div>
<div className={"flex justify-center py-8"}><Loader2 className={"w-8 h-8 animate-spin text-green-500"} /></div>
<><Card className={"mb-5"}><CardHeader ><div className={"flex justify-between items-center"}><span className={"font-medium"}>基本信息</span>
<Badge className={cn("text-xs", statusTagType(order.value?.order.status))}>{statusMap[order.value?.order.status] || order.value?.order.status}</Badge></div></CardHeader>
<CardContent className={"p-6"}><div className={"grid grid-cols-2 gap-4"}><div className={"flex border-b border-gray-100 py-3"}><span className={"w-[120px] text-sm text-gray-500"}>订单编号</span>
<span className={"flex-1 text-sm text-gray-800 font-medium"}>#
{order.value?.order.id}</span></div>
<div className={"flex border-b border-gray-100 py-3"}><span className={"w-[120px] text-sm text-gray-500"}>商品名称</span>
<span className={"flex-1 text-sm text-gray-800"}>商品订单</span></div>
<div className={"flex border-b border-gray-100 py-3"}><span className={"w-[120px] text-sm text-gray-500"}>订单金额</span>
<span className={"flex-1 text-sm text-gray-800 font-medium"}>{formatMoney(order.value?.order.totalAmount)}</span></div>
<div className={"flex border-b border-gray-100 py-3"}><span className={"w-[120px] text-sm text-gray-500"}>首付款</span>
<span className={"flex-1 text-sm text-gray-800"}>{formatMoney(order.value?.order.downPayment)}</span></div>
<div className={"flex border-b border-gray-100 py-3"}><span className={"w-[120px] text-sm text-gray-500"}>贷款金额</span>
<span className={"flex-1 text-sm text-gray-800"}>{formatMoney(order.value?.order.loanAmount)}</span></div>
<div className={"flex border-b border-gray-100 py-3"}><span className={"w-[120px] text-sm text-gray-500"}>分期期数</span>
<span className={"flex-1 text-sm text-gray-800"}>{order.value?.order.periods}
期</span></div>
<div className={"flex border-b border-gray-100 py-3"}><span className={"w-[120px] text-sm text-gray-500"}>月利率</span>
<span className={"flex-1 text-sm text-gray-800"}>{(order.value?.order.interestRate * 100).toFixed(2)}
%</span></div>
<div className={"flex border-b border-gray-100 py-3"}><span className={"w-[120px] text-sm text-gray-500"}>每期还款</span>
<span className={"flex-1 text-sm text-blue-500 font-bold"}>{formatMoney(order.value?.order.monthlyPayment)}</span></div>
<div className={"flex border-b border-gray-100 py-3"}><span className={"w-[120px] text-sm text-gray-500"}>总利息</span>
<span className={"flex-1 text-sm text-gray-800"}>{formatMoney(order.value?.order.totalInterest)}</span></div>
<div className={"flex border-b border-gray-100 py-3"}><span className={"w-[120px] text-sm text-gray-500"}>还款总额</span>
<span className={"flex-1 text-sm text-red-500 font-bold"}>{formatMoney(order.value?.order.totalRepayment)}</span></div>
<div className={"flex border-b border-gray-100 py-3"}><span className={"w-[120px] text-sm text-gray-500"}>已还金额</span>
<span className={"flex-1 text-sm text-green-500 font-medium"}>{formatMoney(order.value?.paidAmount || 0)}</span></div>
<div className={"flex border-b border-gray-100 py-3"}><span className={"w-[120px] text-sm text-gray-500"}>剩余金额</span>
<span className={"flex-1 text-sm text-orange-500 font-medium"}>{formatMoney(order.value?.remainingAmount || 0)}</span></div>
<div className={"flex border-b border-gray-100 py-3"}><span className={"w-[120px] text-sm text-gray-500"}>申请时间</span>
<span className={"flex-1 text-sm text-gray-800"}>{formatDate(order.value?.order.createdAt)}</span></div></div></CardContent></Card>
<Card ><CardHeader ><span className={"font-medium"}>还款计划</span></CardHeader>
<CardContent className={"p-4"}><div className={"overflow-x-auto"}><table className={"w-full"}><thead ><tr className={"border-b border-gray-200 bg-gray-50"}><th className={"px-4 py-3 text-left text-sm font-medium text-gray-600"}>期数</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-600"}>还款日期</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-600"}>还款金额</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-600"}>本金</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-600"}>利息</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-600"}>状态</th>
<th className={"px-4 py-3 text-left text-sm font-medium text-gray-600"}>操作</th></tr></thead>
<tbody >{(order.value?.repayments)?.map((schedule) => (<tr className={"border-b border-gray-100 hover:bg-gray-50"} key={schedule.id}><td className={"px-4 py-3"}><span className={"text-sm text-gray-800"}>第 
{schedule.repaymentNo}
 期</span></td>
<td className={"px-4 py-3"}><span className={"text-sm text-gray-600"}>{formatDate(schedule.dueDate)}</span></td>
<td className={"px-4 py-3"}><span className={"text-sm font-medium text-gray-800"}>{formatMoney(schedule.repaymentAmount)}</span></td>
<td className={"px-4 py-3"}><span className={"text-sm text-gray-600"}>{formatMoney(schedule.principal)}</span></td>
<td className={"px-4 py-3"}><span className={"text-sm text-gray-600"}>{formatMoney(schedule.interest)}</span></td>
<td className={"px-4 py-3"}><Badge className={cn("text-xs", repaymentStatusType(schedule.status))}>{repaymentStatusMap[schedule.status] || schedule.status}</Badge></td>
<td className={"px-4 py-3"}><Button size={"sm"} loading={repaying.value} onClick={(e) => { handleRepay(schedule.repaymentNo) }}> 还款 </Button>
null</td></tr>))}</tbody></table></div></CardContent></Card></></div>
    ) }
  })
  return __vm.__jsx()
}

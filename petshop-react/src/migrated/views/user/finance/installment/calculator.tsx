// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/user/finance/installment/calculator.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, computed, onMounted } from '@/migration/compat'
import { useRoute, useRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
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

export const Calculator = CalculatorPage
export default function CalculatorPage() {
  const __vm = useCompatSetup(() => {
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
    toast.warning('请选择分期方案')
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
    toast.error('计算失败')
  } finally {
    loading.value = false
  }
}

const applyInstallment = () => {
  toast.info('请在订单结算时选择分期支付')
}

const loadPlans = async () => {
  try {
    plans.value = await getAllPlans()
    if (route.query.planId) {
      form.value.planId = String(route.query.planId)
      onPlanChange()
    }
  } catch (error) {
    toast.error('加载分期方案失败')
  }
}

onMounted(() => {
  loadPlans()
})

    return { __jsx: () => (
<div className={"vs-igoipt installment-calculator p-5"}><Card ><CardHeader ><span className={"font-medium"}>分期计算器</span></CardHeader>
<CardContent className={"p-6"}><div className={"space-y-4 max-w-[600px]"}><div className={"flex items-center gap-4"}><label className={"w-[100px] text-sm text-gray-600"}>选择方案</label>
<Select className={"flex-1"} value={form.value?.planId} onValueChange={(v) => { form.value.planId = v }} onValueChange={(v) => { onPlanChange }}><SelectTrigger ><SelectValue placeholder={"请选择分期方案"} /></SelectTrigger>
<SelectContent >{(plans.value)?.map((plan) => (<SelectItem key={plan.id} value={String(plan.id)}>{plan.name}</SelectItem>))}</SelectContent></Select></div>
<div className={"flex items-center gap-4"}><label className={"w-[100px] text-sm text-gray-600"}>订单金额</label>
<Input className={"flex-1"} value={form.value?.amount ?? ''} onChange={(e) => { form.value.amount = e.target?.value ?? e }} type={"number"} min={100} max={1000000} step={100} /></div>
<div className={"flex items-center gap-4"}><label className={"w-[100px] text-sm text-gray-600"}>分期期数</label>
<div className={"flex gap-3 flex-1"}>{(availablePeriods.value)?.map((period) => (<label className={"flex items-center gap-2 cursor-pointer"} key={period}><input className={"w-4 h-4 text-green-500"} type={"radio"} value={period} value={form.value?.periods ?? ''} onChange={(e) => { form.value.periods = e.target.value }} />
<span className={"text-sm"}>{period}
期</span></label>))}</div></div>
<div className={"flex gap-3 pt-4"}><Button loading={loading.value} onClick={calculate}> 计算分期详情 </Button></div></div></CardContent></Card>
{result.value ? (<Card className={"mt-5"}><CardHeader ><span className={"font-medium"}>计算结果</span></CardHeader>
<CardContent className={"p-6"}><div className={"grid grid-cols-2 gap-4"}><div className={"flex border-b border-gray-100 py-3"}><span className={"w-[100px] text-sm text-gray-500"}>订单总额</span>
<span className={"flex-1 text-sm text-gray-800 font-medium"}>{formatMoney(result.value?.totalAmount)}</span></div>
<div className={"flex border-b border-gray-100 py-3"}><span className={"w-[100px] text-sm text-gray-500"}>首付款</span>
<span className={"flex-1 text-sm text-gray-800 font-medium"}>{formatMoney(result.value?.downPayment)}</span></div>
<div className={"flex border-b border-gray-100 py-3"}><span className={"w-[100px] text-sm text-gray-500"}>贷款金额</span>
<span className={"flex-1 text-sm text-gray-800 font-medium"}>{formatMoney(result.value?.loanAmount)}</span></div>
<div className={"flex border-b border-gray-100 py-3"}><span className={"w-[100px] text-sm text-gray-500"}>分期期数</span>
<span className={"flex-1 text-sm text-gray-800 font-medium"}>{result.value?.periods}
期</span></div>
<div className={"flex border-b border-gray-100 py-3"}><span className={"w-[100px] text-sm text-gray-500"}>月利率</span>
<span className={"flex-1 text-sm text-gray-800 font-medium"}>{(result.value?.interestRate * 100).toFixed(2)}
%</span></div>
<div className={"flex border-b border-gray-100 py-3"}><span className={"w-[100px] text-sm text-gray-500"}>总利息</span>
<span className={"flex-1 text-sm text-gray-800 font-medium"}>{formatMoney(result.value?.totalInterest)}</span></div>
<div className={"flex border-b border-gray-100 py-3"}><span className={"w-[100px] text-sm text-gray-500"}>还款总额</span>
<span className={"flex-1 text-sm text-red-500 font-bold"}>{formatMoney(result.value?.totalRepayment)}</span></div>
<div className={"flex border-b border-gray-100 py-3"}><span className={"w-[100px] text-sm text-gray-500"}>每期还款</span>
<span className={"flex-1 text-sm text-blue-500 font-bold"}>{formatMoney(result.value?.monthlyPayment)}</span></div></div>
<div className={"mt-5 text-center"}><Button onClick={applyInstallment}> 申请分期 </Button></div></CardContent></Card>) : null}</div>
    ) }
  })
  return __vm.__jsx()
}

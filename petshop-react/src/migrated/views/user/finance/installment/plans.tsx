// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/user/finance/installment/plans.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, onMounted } from '@/migration/compat'
import { useRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
import { Calculator, Loader2 } from '@/migration/compat/icons'
import {
  getAllPlans,
  type InstallmentPlan
} from '@/api/finance/installment'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

export const Plans = PlansPage
export default function PlansPage() {
  const __vm = useCompatSetup(() => {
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
    toast.error('加载分期方案失败')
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

    return { __jsx: () => (
<div className={"vs-n492f9 installment-plans p-5"}><Card className={"mb-5"}><CardHeader ><div className={"flex justify-between items-center"}><span className={"font-medium"}>分期方案</span>
<Button className={"flex items-center gap-1"} size={"sm"} onClick={(e) => { goToCalculator() }}><Calculator className={"w-4 h-4"} />
 分期计算器 </Button></div></CardHeader>
<CardContent className={"p-4"}>{loading.value ? (<div className={"flex justify-center py-8"}><Loader2 className={"w-8 h-8 animate-spin text-green-500"} /></div>) : ((plans.value?.length === 0 ? (<div className={"text-center py-8 text-gray-500"}> 暂无分期方案 </div>) : (<div className={"grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5"}>{(plans.value)?.map((plan) => (<Card className={"plan-card hover:shadow-lg transition-shadow cursor-pointer"} key={plan.id} onClick={(e) => { goToCalculator(plan.id) }}><CardContent className={"p-5"}><div className={"plan-header mb-4"}><h3 className={"plan-name text-lg font-bold text-gray-800 m-0 mb-2"}>{plan.name}</h3>
<p className={"plan-desc text-sm text-gray-500 m-0"}>提供商: 
{plan.provider}</p></div>
<div className={"plan-details space-y-3"}><div className={"detail-row flex justify-between items-center py-2 border-b border-gray-100"}><span className={"text-sm text-gray-600"}>利率范围</span>
<span className={"text-base font-bold text-blue-500"}>{plan.interestRates}</span></div>
<div className={"detail-row flex justify-between items-center py-2 border-b border-gray-100"}><span className={"text-sm text-gray-600"}>可选期数</span>
<span className={"text-sm text-gray-800"}>{plan.periods}
期</span></div>
<div className={"detail-row flex justify-between items-center py-2 border-b border-gray-100"}><span className={"text-sm text-gray-600"}>最低金额</span>
<span className={"text-sm text-gray-800"}>{formatMoney(plan.minAmount)}</span></div>
<div className={"detail-row flex justify-between items-center py-2 border-b border-gray-100"}><span className={"text-sm text-gray-600"}>最高金额</span>
<span className={"text-sm text-gray-800"}>{formatMoney(plan.maxAmount)}</span></div></div>
<div className={"plan-footer mt-4 pt-4 border-t border-gray-200"}><div className={"flex justify-between items-center"}>{plan.status === 'active' ? (<Badge className={"bg-green-100 text-green-800"}> 可用 </Badge>) : (<Badge className={"bg-gray-100 text-gray-800"}> 不可用 </Badge>)}
null
<Button size={"sm"} variant={"outline"} onClick={(e) => { e.stopPropagation(); goToCalculator(plan.id) }}> 立即计算 </Button></div></div></CardContent></Card>))}</div>)))}
{plans.value?.length === 0 ? (<div className={"text-center py-8 text-gray-500"}> 暂无分期方案 </div>) : (<div className={"grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5"}>{(plans.value)?.map((plan) => (<Card className={"plan-card hover:shadow-lg transition-shadow cursor-pointer"} key={plan.id} onClick={(e) => { goToCalculator(plan.id) }}><CardContent className={"p-5"}><div className={"plan-header mb-4"}><h3 className={"plan-name text-lg font-bold text-gray-800 m-0 mb-2"}>{plan.name}</h3>
<p className={"plan-desc text-sm text-gray-500 m-0"}>提供商: 
{plan.provider}</p></div>
<div className={"plan-details space-y-3"}><div className={"detail-row flex justify-between items-center py-2 border-b border-gray-100"}><span className={"text-sm text-gray-600"}>利率范围</span>
<span className={"text-base font-bold text-blue-500"}>{plan.interestRates}</span></div>
<div className={"detail-row flex justify-between items-center py-2 border-b border-gray-100"}><span className={"text-sm text-gray-600"}>可选期数</span>
<span className={"text-sm text-gray-800"}>{plan.periods}
期</span></div>
<div className={"detail-row flex justify-between items-center py-2 border-b border-gray-100"}><span className={"text-sm text-gray-600"}>最低金额</span>
<span className={"text-sm text-gray-800"}>{formatMoney(plan.minAmount)}</span></div>
<div className={"detail-row flex justify-between items-center py-2 border-b border-gray-100"}><span className={"text-sm text-gray-600"}>最高金额</span>
<span className={"text-sm text-gray-800"}>{formatMoney(plan.maxAmount)}</span></div></div>
<div className={"plan-footer mt-4 pt-4 border-t border-gray-200"}><div className={"flex justify-between items-center"}>{plan.status === 'active' ? (<Badge className={"bg-green-100 text-green-800"}> 可用 </Badge>) : (<Badge className={"bg-gray-100 text-gray-800"}> 不可用 </Badge>)}
null
<Button size={"sm"} variant={"outline"} onClick={(e) => { e.stopPropagation(); goToCalculator(plan.id) }}> 立即计算 </Button></div></div></CardContent></Card>))}</div>)}
null</CardContent></Card></div>
    ) }
  })
  return __vm.__jsx()
}

// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/user/finance/installment/plans.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, onMounted } from '@/migration/compat'
import { getRouter } from '@/migration/compat/router'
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
const router = getRouter()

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
<CardContent className={"p-4"}><div className={"flex justify-center py-8"}><Loader2 className={"w-8 h-8 animate-spin text-green-500"} /></div>
null
null</CardContent></Card></div>
    ) }
  })
  return __vm.__jsx()
}

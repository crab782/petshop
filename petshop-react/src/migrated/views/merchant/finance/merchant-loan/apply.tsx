// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/finance/merchant-loan/apply.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, computed, onMounted } from '@/migration/compat'
import { useRouter, useRoute } from '@/migration/compat/router'
import { toast } from 'sonner'
import { ArrowLeft, Check } from '@/migration/compat/icons'
import { getLoanProducts, applyLoan, type MerchantLoanProduct } from '@/api/merchant-loan'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Label } from '@/components/ui/label'
import { Progress } from '@/components/ui/progress'
import './apply.migrated.css'

export const Apply = ApplyPage
export default function ApplyPage() {
  const __vm = useCompatSetup(() => {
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

    return { __jsx: () => (
<div className={"vs-uy3ztk loan-apply p-6"}><div className={"page-header mb-6"}><div className={"flex items-center gap-4"}><Button variant={"ghost"} size={"sm"} onClick={goBack}><ArrowLeft className={"w-4 h-4 mr-1"} />
 返回 </Button>
<h2 className={"text-xl font-semibold"}>申请贷款</h2></div></div>
<div className={"grid grid-cols-1 lg:grid-cols-3 gap-6"}><div className={"lg:col-span-2"}><div className={"p-6 rounded-lg border bg-card"}>{loading.value ? (<div className={"flex justify-center py-12"}><div className={"animate-spin rounded-full h-8 w-8 border-b-2 border-primary"} /></div>) : (<div className={"space-y-6"}><div className={"grid gap-2"}><Label >选择产品</Label>
<Select value={form.value?.productId} onValueChange={(v) => { form.value.productId = v }} onValueChange={(v) => { onProductChange }}><SelectTrigger ><SelectValue placeholder={"请选择贷款产品"} /></SelectTrigger>
<SelectContent >{(products.value)?.map((product) => (<SelectItem key={product.id} value={product.id}><div className={"flex justify-between items-center w-full"}><span >{product.name}</span>
<span className={"text-muted-foreground text-xs ml-4"}>{formatMoney(product.minAmount)}
-
{formatMoney(product.maxAmount)}</span></div></SelectItem>))}</SelectContent></Select></div>
<div className={"grid gap-2"}><Label >申请金额</Label>
<Input value={form.value?.applyAmount ?? ''} onChange={(e) => { form.value.applyAmount = e.target?.value ?? e }} type={"number"} min={minAmount.value} max={maxAmount.value} step={"1000"} />
<p className={"text-xs text-muted-foreground"}> 可申请额度：
{formatMoney(minAmount.value)}
 - 
{formatMoney(maxAmount.value)}</p></div>
<div className={"grid gap-2"}><Label >申请期限</Label>
<Select value={form.value?.applyPeriod} onValueChange={(v) => { form.value.applyPeriod = v }}><SelectTrigger ><SelectValue placeholder={"请选择贷款期限"} /></SelectTrigger>
<SelectContent >{(periodOptions.value)?.map((n) => (<SelectItem key={n} value={n}>{n}
个月 </SelectItem>))}</SelectContent></Select></div>
<div className={"border-t pt-6"}><h3 className={"text-base font-semibold mb-4"}>经营信息</h3>
<div className={"grid gap-4"}><div className={"grid gap-2"}><Label >年营业额</Label>
<Input value={form.value?.annualRevenue ?? ''} onChange={(e) => { form.value.annualRevenue = e.target?.value ?? e }} type={"number"} min={0} step={"10000"} /></div>
<div className={"grid gap-2"}><Label >月均流水</Label>
<Input value={form.value?.monthlyAvgRevenue ?? ''} onChange={(e) => { form.value.monthlyAvgRevenue = e.target?.value ?? e }} type={"number"} min={0} step={"1000"} /></div>
<div className={"grid gap-2"}><Label >信用评分</Label>
<Input value={form.value?.creditScore ?? ''} onChange={(e) => { form.value.creditScore = e.target?.value ?? e }} type={"number"} min={300} max={850} />
<p className={"text-xs text-muted-foreground"}>信用评分范围：300-850，评分越高利率越低</p></div></div></div>
<div className={"flex gap-3 pt-4"}><Button variant={"outline"} onClick={goBack}>取消</Button>
<Button loading={submitting.value} onClick={submitForm}><Check className={"w-4 h-4 mr-1"} />
 提交申请 </Button></div></div>)}
null</div></div>
<div className={"space-y-6"}>{selectedProduct.value ? (<div className={"p-6 rounded-lg border bg-card"}><h3 className={"text-base font-semibold mb-4"}>产品信息</h3>
<div className={"space-y-3 text-sm"}><div className={"flex justify-between"}><span className={"text-muted-foreground"}>产品名称</span>
<span className={"font-medium"}>{selectedProduct.value?.name}</span></div>
<div className={"flex justify-between"}><span className={"text-muted-foreground"}>贷款额度</span>
<span className={"font-medium"}>{formatMoney(selectedProduct.value?.minAmount)}
 - 
{formatMoney(selectedProduct.value?.maxAmount)}</span></div>
<div className={"flex justify-between"}><span className={"text-muted-foreground"}>贷款期限</span>
<span className={"font-medium"}>{selectedProduct.value?.minPeriod}
 - 
{selectedProduct.value?.maxPeriod}
 个月</span></div>
<div className={"flex justify-between"}><span className={"text-muted-foreground"}>年化利率</span>
<span className={"font-medium"}>{(selectedProduct.value?.minInterestRate * 100).toFixed(2)}
% - 
{(selectedProduct.value?.maxInterestRate * 100).toFixed(2)}
%</span></div></div></div>) : null}
{form.value?.applyAmount && form.value?.applyPeriod ? (<div className={"p-6 rounded-lg border bg-card"}><h3 className={"text-base font-semibold mb-4"}>还款预估</h3>
<div className={"space-y-3 text-sm"}><div className={"flex justify-between"}><span className={"text-muted-foreground"}>贷款金额</span>
<span className={"font-medium"}>{formatMoney(form.value?.applyAmount)}</span></div>
<div className={"flex justify-between"}><span className={"text-muted-foreground"}>贷款期限</span>
<span className={"font-medium"}>{form.value?.applyPeriod}
 个月</span></div>
<div className={"flex justify-between"}><span className={"text-muted-foreground"}>预计利率</span>
<span className={"font-medium text-red-500"}>{estimatedRate.value}
%</span></div>
<div className={"border-t pt-3 mt-3"}><div className={"flex justify-between mb-2"}><span className={"text-muted-foreground"}>预计月供</span>
<span className={"font-semibold text-lg text-primary"}>{formatMoney(estimatedMonthlyPayment.value)}</span></div>
<div className={"flex justify-between"}><span className={"text-muted-foreground"}>还款总额</span>
<span className={"font-semibold text-lg text-primary"}>{formatMoney(estimatedTotalRepayment.value)}</span></div></div></div></div>) : null}
<div className={"p-6 rounded-lg border bg-card"}><h3 className={"text-base font-semibold mb-4"}>申请须知</h3>
<ul className={"space-y-2 text-sm text-muted-foreground"}><li className={"flex items-start gap-2"}><span className={"text-primary"}>•</span>
 请确保填写信息真实有效 </li>
<li className={"flex items-start gap-2"}><span className={"text-primary"}>•</span>
 贷款申请提交后需等待审核 </li>
<li className={"flex items-start gap-2"}><span className={"text-primary"}>•</span>
 审核通过后资金将在1-3个工作日内到账 </li>
<li className={"flex items-start gap-2"}><span className={"text-primary"}>•</span>
 请按时还款，逾期将产生罚息 </li></ul></div></div></div></div>
    ) }
  })
  return __vm.__jsx()
}

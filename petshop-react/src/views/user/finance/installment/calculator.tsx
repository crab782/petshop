import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'
import { ArrowLeft, Calculator, Loader2 } from 'lucide-react'
import {
  calculateInstallment,
  createOrder,
  getAllPlans,
  type InstallmentCalculation,
  type InstallmentPlan,
} from '@/api/finance/installment'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/Select'

const formatMoney = (amount?: number) =>
  new Intl.NumberFormat('zh-CN', { style: 'currency', currency: 'CNY' }).format(Number(amount || 0))

export function InstallmentCalculator() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const [plans, setPlans] = useState<InstallmentPlan[]>([])
  const [plansLoading, setPlansLoading] = useState(false)
  const [planId, setPlanId] = useState(searchParams.get('planId') || '')
  const [amount, setAmount] = useState('1000')
  const [periods, setPeriods] = useState(3)
  const [result, setResult] = useState<InstallmentCalculation | null>(null)
  const [calculating, setCalculating] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const selectedPlan = useMemo(
    () => plans.find((plan) => String(plan.id) === planId),
    [plans, planId]
  )

  const availablePeriods = useMemo(() => {
    if (!selectedPlan?.periods) return [3, 6, 12, 24]
    const parsed = selectedPlan.periods
      .split(',')
      .map((item) => Number(item.trim()))
      .filter((item) => Number.isFinite(item) && item > 0)
    return parsed.length > 0 ? parsed : [3, 6, 12, 24]
  }, [selectedPlan])

  const loadPlans = useCallback(async () => {
    setPlansLoading(true)
    try {
      const list = await getAllPlans()
      const data = Array.isArray(list) ? list : []
      setPlans(data)
      const queryPlanId = searchParams.get('planId')
      if (queryPlanId && data.some((plan) => String(plan.id) === queryPlanId)) {
        setPlanId(queryPlanId)
      } else if (!queryPlanId && data.length > 0) {
        setPlanId(String(data[0].id))
      }
    } catch {
      toast.error('加载分期方案失败')
      setPlans([])
    } finally {
      setPlansLoading(false)
    }
  }, [searchParams])

  useEffect(() => {
    void loadPlans()
  }, [loadPlans])

  useEffect(() => {
    if (availablePeriods.length > 0 && !availablePeriods.includes(periods)) {
      setPeriods(availablePeriods[0])
    }
  }, [availablePeriods, periods])

  const handleCalculate = async () => {
    if (!planId) {
      toast.warning('请选择分期方案')
      return
    }
    const numericAmount = Number(amount)
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      toast.warning('请输入有效的订单金额')
      return
    }
    if (selectedPlan) {
      if (numericAmount < Number(selectedPlan.minAmount) || numericAmount > Number(selectedPlan.maxAmount)) {
        toast.warning(`订单金额需在 ${formatMoney(selectedPlan.minAmount)} - ${formatMoney(selectedPlan.maxAmount)} 之间`)
        return
      }
    }
    setCalculating(true)
    try {
      const data = await calculateInstallment(Number(planId), numericAmount, periods)
      setResult(data || null)
    } catch {
      setResult(null)
      toast.error('计算失败')
    } finally {
      setCalculating(false)
    }
  }

  const handleApply = async () => {
    if (!planId || !result) {
      toast.warning('请先计算分期详情')
      return
    }
    setSubmitting(true)
    try {
      const order = await createOrder({
        planId: Number(planId),
        totalAmount: Number(amount),
        periods,
        downPayment: result.downPayment,
      })
      toast.success('分期申请已提交')
      if (order?.id) {
        navigate(`/user/finance/installment/order/${order.id}`)
      } else {
        navigate('/user/finance/installment/orders')
      }
    } catch {
      toast.error('提交分期申请失败')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="space-y-5 p-5">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => navigate('/user/finance/installment/plans')}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <h1 className="text-xl font-bold">分期计算器</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>计算分期</CardTitle>
        </CardHeader>
        <CardContent>
          {plansLoading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-green-500" />
            </div>
          ) : (
            <div className="max-w-[640px] space-y-4">
              <div className="flex items-center gap-4">
                <Label className="w-24 shrink-0 text-sm text-muted-foreground">选择方案</Label>
                <Select
                  value={planId}
                  onValueChange={(value) => {
                    setPlanId(value)
                    setResult(null)
                  }}
                >
                  <SelectTrigger className="flex-1">
                    <SelectValue placeholder="请选择分期方案" />
                  </SelectTrigger>
                  <SelectContent>
                    {plans.map((plan) => (
                      <SelectItem key={plan.id} value={String(plan.id)}>
                        {plan.name}（{plan.provider}）
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-center gap-4">
                <Label className="w-24 shrink-0 text-sm text-muted-foreground">订单金额</Label>
                <Input
                  className="flex-1"
                  type="number"
                  min={100}
                  step={100}
                  value={amount}
                  onChange={(event) => {
                    setAmount(event.target.value)
                    setResult(null)
                  }}
                />
              </div>

              <div className="flex items-start gap-4">
                <Label className="w-24 shrink-0 pt-1 text-sm text-muted-foreground">分期期数</Label>
                <div className="flex flex-1 flex-wrap gap-4">
                  {availablePeriods.map((item) => (
                    <label key={item} className="flex cursor-pointer items-center gap-2">
                      <input
                        type="radio"
                        className="h-4 w-4"
                        name="periods"
                        value={item}
                        checked={periods === item}
                        onChange={() => {
                          setPeriods(item)
                          setResult(null)
                        }}
                      />
                      <span className="text-sm">{item} 期</span>
                    </label>
                  ))}
                </div>
              </div>

              {selectedPlan ? (
                <div className="rounded-md bg-muted/50 p-3 text-xs text-muted-foreground">
                  利率范围：{selectedPlan.interestRates}；可选期数：{selectedPlan.periods}；金额范围：
                  {formatMoney(selectedPlan.minAmount)} - {formatMoney(selectedPlan.maxAmount)}
                </div>
              ) : null}

              <div className="flex gap-3 pt-2">
                <Button loading={calculating} onClick={handleCalculate}>
                  <Calculator className="mr-2 h-4 w-4" />
                  计算分期详情
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {result ? (
        <Card>
          <CardHeader>
            <CardTitle>计算结果</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="flex border-b py-3">
                <span className="w-28 text-sm text-muted-foreground">订单总额</span>
                <span className="flex-1 text-sm font-medium">{formatMoney(result.totalAmount)}</span>
              </div>
              <div className="flex border-b py-3">
                <span className="w-28 text-sm text-muted-foreground">首付款</span>
                <span className="flex-1 text-sm font-medium">{formatMoney(result.downPayment)}</span>
              </div>
              <div className="flex border-b py-3">
                <span className="w-28 text-sm text-muted-foreground">贷款金额</span>
                <span className="flex-1 text-sm font-medium">{formatMoney(result.loanAmount)}</span>
              </div>
              <div className="flex border-b py-3">
                <span className="w-28 text-sm text-muted-foreground">分期期数</span>
                <span className="flex-1 text-sm font-medium">{result.periods} 期</span>
              </div>
              <div className="flex border-b py-3">
                <span className="w-28 text-sm text-muted-foreground">月利率</span>
                <span className="flex-1 text-sm font-medium">{(Number(result.interestRate) * 100).toFixed(2)}%</span>
              </div>
              <div className="flex border-b py-3">
                <span className="w-28 text-sm text-muted-foreground">总利息</span>
                <span className="flex-1 text-sm font-medium">{formatMoney(result.totalInterest)}</span>
              </div>
              <div className="flex border-b py-3">
                <span className="w-28 text-sm text-muted-foreground">还款总额</span>
                <span className="flex-1 text-sm font-bold text-red-500">{formatMoney(result.totalRepayment)}</span>
              </div>
              <div className="flex border-b py-3">
                <span className="w-28 text-sm text-muted-foreground">每期还款</span>
                <span className="flex-1 text-sm font-bold text-blue-500">{formatMoney(result.monthlyPayment)}</span>
              </div>
            </div>
            <div className="mt-5 flex justify-center">
              <Button loading={submitting} onClick={handleApply}>
                申请分期
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : null}
    </div>
  )
}

export default InstallmentCalculator

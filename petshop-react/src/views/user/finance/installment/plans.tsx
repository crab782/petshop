import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { Calculator, FileText, Loader2, RefreshCw } from 'lucide-react'
import { getAllPlans, type InstallmentPlan } from '@/api/finance/installment'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'

const formatMoney = (amount?: number) =>
  new Intl.NumberFormat('zh-CN', { style: 'currency', currency: 'CNY' }).format(Number(amount || 0))

export function InstallmentPlans() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [plans, setPlans] = useState<InstallmentPlan[]>([])

  const loadPlans = useCallback(async () => {
    setLoading(true)
    try {
      const list = await getAllPlans()
      setPlans(Array.isArray(list) ? list : [])
    } catch {
      toast.error('加载分期方案失败')
      setPlans([])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadPlans()
  }, [loadPlans])

  return (
    <div className="space-y-5 p-5">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Card
          className="cursor-pointer transition-shadow hover:shadow-md"
          onClick={() => navigate('/user/finance/installment/calculator')}
        >
          <CardContent className="flex items-center justify-center gap-2 py-6 text-center">
            <Calculator className="h-6 w-6 text-blue-500" />
            <div>
              <div className="font-medium">分期计算器</div>
              <div className="text-xs text-muted-foreground">计算每期还款金额并申请分期</div>
            </div>
          </CardContent>
        </Card>
        <Card
          className="cursor-pointer transition-shadow hover:shadow-md"
          onClick={() => navigate('/user/finance/installment/orders')}
        >
          <CardContent className="flex items-center justify-center gap-2 py-6 text-center">
            <FileText className="h-6 w-6 text-green-500" />
            <div>
              <div className="font-medium">我的分期</div>
              <div className="text-xs text-muted-foreground">查看分期订单与还款计划</div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>分期方案</CardTitle>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={loadPlans} disabled={loading}>
                <RefreshCw className="mr-1 h-4 w-4" />
                刷新
              </Button>
              <Button size="sm" onClick={() => navigate('/user/finance/installment/calculator')}>
                <Calculator className="mr-1 h-4 w-4" />
                分期计算器
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center py-10">
              <Loader2 className="h-8 w-8 animate-spin text-green-500" />
            </div>
          ) : plans.length === 0 ? (
            <div className="py-10 text-center text-muted-foreground">暂无分期方案</div>
          ) : (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {plans.map((plan) => (
                <Card
                  key={plan.id}
                  className="cursor-pointer transition-shadow hover:shadow-lg"
                  onClick={() => navigate(`/user/finance/installment/calculator?planId=${plan.id}`)}
                >
                  <CardContent className="p-5">
                    <h3 className="mb-1 text-lg font-bold text-gray-800">{plan.name}</h3>
                    <p className="mb-4 text-sm text-gray-500">提供商：{plan.provider}</p>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between border-b py-2">
                        <span className="text-muted-foreground">利率范围</span>
                        <span className="font-bold text-blue-500">{plan.interestRates}</span>
                      </div>
                      <div className="flex justify-between border-b py-2">
                        <span className="text-muted-foreground">可选期数</span>
                        <span>{plan.periods}</span>
                      </div>
                      <div className="flex justify-between border-b py-2">
                        <span className="text-muted-foreground">最低金额</span>
                        <span>{formatMoney(plan.minAmount)}</span>
                      </div>
                      <div className="flex justify-between border-b py-2">
                        <span className="text-muted-foreground">最高金额</span>
                        <span>{formatMoney(plan.maxAmount)}</span>
                      </div>
                    </div>
                    <div className="mt-4 flex items-center justify-between border-t pt-4">
                      <Badge variant={plan.status === 'active' ? 'default' : 'secondary'}>
                        {plan.status === 'active' ? '可用' : '不可用'}
                      </Badge>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={(event) => {
                          event.stopPropagation()
                          navigate(`/user/finance/installment/calculator?planId=${plan.id}`)
                        }}
                      >
                        立即计算
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

export default InstallmentPlans

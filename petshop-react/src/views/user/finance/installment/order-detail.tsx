import { useCallback, useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { toast } from 'sonner'
import { ArrowLeft, Loader2 } from 'lucide-react'
import {
  cancelOrder,
  getOrderDetail,
  repay,
  type InstallmentOrderDetail,
  type InstallmentRepayment,
} from '@/api/finance/installment'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/Dialog'

const statusMap: Record<string, string> = {
  pending: '待审核',
  approved: '已批准',
  active: '还款中',
  completed: '已完成',
  rejected: '已拒绝',
  overdue: '已逾期',
  cancelled: '已取消',
}

const repaymentStatusMap: Record<string, string> = {
  pending: '待还款',
  paid: '已还款',
  overdue: '已逾期',
}

const formatMoney = (amount?: number) =>
  new Intl.NumberFormat('zh-CN', { style: 'currency', currency: 'CNY' }).format(Number(amount || 0))

const formatDate = (value?: string) => {
  if (!value) return '-'
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString('zh-CN')
}

export function InstallmentOrderDetail() {
  const navigate = useNavigate()
  const params = useParams<{ id: string }>()
  const orderId = Number(params.id)
  const validOrderId = Number.isFinite(orderId) && orderId > 0
  const [loading, setLoading] = useState(false)
  const [detail, setDetail] = useState<InstallmentOrderDetail | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [repayTarget, setRepayTarget] = useState<InstallmentRepayment | null>(null)
  const [cancelOpen, setCancelOpen] = useState(false)

  const loadDetail = useCallback(async () => {
    if (!validOrderId) {
      setDetail(null)
      return
    }
    setLoading(true)
    try {
      const data = await getOrderDetail(orderId)
      setDetail(data || null)
    } catch {
      setDetail(null)
      toast.error('加载订单详情失败')
    } finally {
      setLoading(false)
    }
  }, [orderId, validOrderId])

  useEffect(() => {
    void loadDetail()
  }, [loadDetail])

  const handleRepay = async () => {
    if (!repayTarget) return
    const remaining = Number(repayTarget.repaymentAmount || 0) - Number(repayTarget.paidAmount || 0)
    setSubmitting(true)
    try {
      await repay(orderId, {
        repaymentNo: repayTarget.repaymentNo,
        amount: remaining > 0 ? remaining : Number(repayTarget.repaymentAmount || 0),
      })
      toast.success('还款成功')
      setRepayTarget(null)
      await loadDetail()
    } catch {
      toast.error('还款失败')
    } finally {
      setSubmitting(false)
    }
  }

  const handleCancel = async () => {
    setSubmitting(true)
    try {
      await cancelOrder(orderId)
      toast.success('订单已取消')
      setCancelOpen(false)
      await loadDetail()
    } catch {
      toast.error('取消订单失败')
    } finally {
      setSubmitting(false)
    }
  }

  const order = detail?.order
  const repayments = Array.isArray(detail?.repayments) ? detail!.repayments : []

  return (
    <div className="space-y-5 p-5">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => navigate('/user/finance/installment/orders')}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <h1 className="text-xl font-bold">分期订单详情</h1>
      </div>

      {loading ? (
        <div className="flex justify-center py-10">
          <Loader2 className="h-8 w-8 animate-spin text-green-500" />
        </div>
      ) : !detail || !order ? (
        <Card>
          <CardContent className="py-10 text-center text-muted-foreground">订单不存在</CardContent>
        </Card>
      ) : (
        <>
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>基本信息</CardTitle>
                <div className="flex items-center gap-2">
                  <Badge variant="outline">{statusMap[order.status] || order.status}</Badge>
                  {order.status === 'pending' || order.status === 'active' ? (
                    <Button variant="outline" size="sm" onClick={() => setCancelOpen(true)}>
                      取消订单
                    </Button>
                  ) : null}
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {[
                  ['订单编号', order.orderNo || `#${order.id}`],
                  ['订单金额', formatMoney(order.totalAmount)],
                  ['首付款', formatMoney(order.downPayment)],
                  ['贷款金额', formatMoney(order.loanAmount)],
                  ['分期期数', `${order.periods} 期`],
                  ['月利率', `${(Number(order.interestRate || 0) * 100).toFixed(2)}%`],
                  ['每期还款', formatMoney(order.monthlyPayment)],
                  ['总利息', formatMoney(order.totalInterest)],
                  ['还款总额', formatMoney(order.totalRepayment)],
                  ['已还金额', formatMoney(detail.paidAmount)],
                  ['剩余金额', formatMoney(detail.remainingAmount)],
                  ['申请时间', formatDate(order.createdAt)],
                ].map(([label, value]) => (
                  <div key={label} className="flex border-b border-gray-100 py-3">
                    <span className="w-32 text-sm text-muted-foreground">{label}</span>
                    <span className="flex-1 text-sm font-medium text-gray-800">{value}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>还款计划</CardTitle>
            </CardHeader>
            <CardContent>
              {repayments.length === 0 ? (
                <div className="py-8 text-center text-muted-foreground">暂无还款计划</div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b bg-gray-50">
                        <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">期数</th>
                        <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">应还金额</th>
                        <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">本金</th>
                        <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">利息</th>
                        <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">到期日</th>
                        <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">状态</th>
                        <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">操作</th>
                      </tr>
                    </thead>
                    <tbody>
                      {repayments.map((item) => (
                        <tr key={item.id} className="border-b hover:bg-gray-50">
                          <td className="px-4 py-3 text-sm">第 {item.repaymentNo} 期</td>
                          <td className="px-4 py-3 text-sm">{formatMoney(item.repaymentAmount)}</td>
                          <td className="px-4 py-3 text-sm">{formatMoney(item.principal)}</td>
                          <td className="px-4 py-3 text-sm">{formatMoney(item.interest)}</td>
                          <td className="px-4 py-3 text-sm">{formatDate(item.dueDate)}</td>
                          <td className="px-4 py-3">
                            <Badge variant={item.status === 'paid' ? 'default' : item.status === 'overdue' ? 'destructive' : 'secondary'}>
                              {repaymentStatusMap[item.status] || item.status}
                            </Badge>
                          </td>
                          <td className="px-4 py-3">
                            {item.status !== 'paid' && item.status !== 'cancelled' ? (
                              <Button size="sm" onClick={() => setRepayTarget(item)}>
                                还款
                              </Button>
                            ) : (
                              <span className="text-sm text-muted-foreground">{item.paidDate ? formatDate(item.paidDate) : '-'}</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        </>
      )}

      <Dialog open={Boolean(repayTarget)} onOpenChange={(open) => { if (!open) setRepayTarget(null) }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>确认还款</DialogTitle>
          </DialogHeader>
          {repayTarget ? (
            <div className="space-y-2 py-2 text-sm">
              <div>期数：第 {repayTarget.repaymentNo} 期</div>
              <div>应还金额：{formatMoney(repayTarget.repaymentAmount)}</div>
              <div>已还金额：{formatMoney(repayTarget.paidAmount)}</div>
            </div>
          ) : null}
          <DialogFooter>
            <Button variant="outline" onClick={() => setRepayTarget(null)}>
              取消
            </Button>
            <Button loading={submitting} onClick={handleRepay}>
              确认还款
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={cancelOpen} onOpenChange={setCancelOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>取消订单</DialogTitle>
          </DialogHeader>
          <div className="py-2 text-sm">确定要取消该分期订单吗？取消后无法恢复。</div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCancelOpen(false)}>
              再想想
            </Button>
            <Button variant="destructive" loading={submitting} onClick={handleCancel}>
              确认取消
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default InstallmentOrderDetail

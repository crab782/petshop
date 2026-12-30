import { useCallback, useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { toast } from 'sonner'
import { ArrowLeft, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import {
  getInstallmentOrderDetailById,
  repayInstallmentOrder,
  type InstallmentOrderDetail
} from '@/api/installment'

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

const formatMoney = (amount: number) =>
  new Intl.NumberFormat('zh-CN', { style: 'currency', currency: 'CNY' }).format(amount)

const formatDate = (dateStr: string) => (dateStr ? new Date(dateStr).toLocaleDateString('zh-CN') : '')

const InstallmentOrderDetailPage = () => {
  const navigate = useNavigate()
  const { id } = useParams<{ id: string }>()
  const orderId = Number(id)
  const hasValidOrderId = Number.isFinite(orderId) && orderId > 0
  const [order, setOrder] = useState<InstallmentOrderDetail | null>(null)
  const [loading, setLoading] = useState(false)
  const [repaying, setRepaying] = useState(false)
  const [reloadKey, setReloadKey] = useState(0)

  const loadOrderDetail = useCallback(async () => {
    if (!hasValidOrderId) {
      setOrder(null)
      return
    }
    setLoading(true)
    try {
      const data: any = await getInstallmentOrderDetailById(orderId)
      setOrder(data?.code === 200 ? data.data : data)
    } catch (error) {
      toast.error('加载订单详情失败')
      console.error('加载订单详情失败:', error)
    } finally {
      setLoading(false)
    }
  }, [orderId, hasValidOrderId])

  useEffect(() => {
    loadOrderDetail()
  }, [loadOrderDetail, reloadKey])

  const handleRepay = async (scheduleId: number) => {
    setRepaying(true)
    try {
      await repayInstallmentOrder(orderId, { amount: 0, repaymentNo: scheduleId })
      toast.success('还款成功')
      setReloadKey((prev) => prev + 1)
    } catch (error) {
      toast.error('还款失败')
    } finally {
      setRepaying(false)
    }
  }

  const goBack = () => navigate(-1)

  return (
    <div className="installment-order-detail p-5">
      <div className="flex items-center gap-3 mb-5">
        <Button variant="ghost" size="icon" onClick={goBack}>
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <h1 className="text-xl font-bold text-gray-800 m-0">分期订单详情</h1>
      </div>

      {loading && !order ? (
        <div className="flex justify-center py-8">
          <Loader2 className="w-8 h-8 animate-spin text-green-500" />
        </div>
      ) : (
        order && (
          <>
            <div className="rounded-lg border bg-card text-card-foreground shadow-sm mb-5">
              <div className="flex items-center justify-between p-6 pb-2">
                <span className="font-medium">基本信息</span>
                <Badge className={`text-xs ${statusTagType(order.order.status)}`}>
                  {statusMap[order.order.status] || order.order.status}
                </Badge>
              </div>
              <div className="p-6">
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex border-b border-gray-100 py-3">
                    <span className="w-[120px] text-sm text-gray-500">订单编号</span>
                    <span className="flex-1 text-sm text-gray-800 font-medium">#{order.order.id}</span>
                  </div>
                  <div className="flex border-b border-gray-100 py-3">
                    <span className="w-[120px] text-sm text-gray-500">商品名称</span>
                    <span className="flex-1 text-sm text-gray-800">商品订单</span>
                  </div>
                  <div className="flex border-b border-gray-100 py-3">
                    <span className="w-[120px] text-sm text-gray-500">订单金额</span>
                    <span className="flex-1 text-sm text-gray-800 font-medium">
                      {formatMoney(order.order.totalAmount)}
                    </span>
                  </div>
                  <div className="flex border-b border-gray-100 py-3">
                    <span className="w-[120px] text-sm text-gray-500">首付款</span>
                    <span className="flex-1 text-sm text-gray-800">
                      {formatMoney(order.order.downPayment)}
                    </span>
                  </div>
                  <div className="flex border-b border-gray-100 py-3">
                    <span className="w-[120px] text-sm text-gray-500">贷款金额</span>
                    <span className="flex-1 text-sm text-gray-800">
                      {formatMoney(order.order.loanAmount)}
                    </span>
                  </div>
                  <div className="flex border-b border-gray-100 py-3">
                    <span className="w-[120px] text-sm text-gray-500">分期期数</span>
                    <span className="flex-1 text-sm text-gray-800">{order.order.periods}期</span>
                  </div>
                  <div className="flex border-b border-gray-100 py-3">
                    <span className="w-[120px] text-sm text-gray-500">月利率</span>
                    <span className="flex-1 text-sm text-gray-800">
                      {(order.order.interestRate * 100).toFixed(2)}%
                    </span>
                  </div>
                  <div className="flex border-b border-gray-100 py-3">
                    <span className="w-[120px] text-sm text-gray-500">每期还款</span>
                    <span className="flex-1 text-sm text-blue-500 font-bold">
                      {formatMoney(order.order.monthlyPayment)}
                    </span>
                  </div>
                  <div className="flex border-b border-gray-100 py-3">
                    <span className="w-[120px] text-sm text-gray-500">总利息</span>
                    <span className="flex-1 text-sm text-gray-800">
                      {formatMoney(order.order.totalInterest)}
                    </span>
                  </div>
                  <div className="flex border-b border-gray-100 py-3">
                    <span className="w-[120px] text-sm text-gray-500">还款总额</span>
                    <span className="flex-1 text-sm text-red-500 font-bold">
                      {formatMoney(order.order.totalRepayment)}
                    </span>
                  </div>
                  <div className="flex border-b border-gray-100 py-3">
                    <span className="w-[120px] text-sm text-gray-500">已还金额</span>
                    <span className="flex-1 text-sm text-green-500 font-medium">
                      {formatMoney(order.paidAmount || 0)}
                    </span>
                  </div>
                  <div className="flex border-b border-gray-100 py-3">
                    <span className="w-[120px] text-sm text-gray-500">剩余金额</span>
                    <span className="flex-1 text-sm text-orange-500 font-medium">
                      {formatMoney(order.remainingAmount || 0)}
                    </span>
                  </div>
                  <div className="flex border-b border-gray-100 py-3">
                    <span className="w-[120px] text-sm text-gray-500">申请时间</span>
                    <span className="flex-1 text-sm text-gray-800">
                      {formatDate(order.order.createdAt)}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-lg border bg-card text-card-foreground shadow-sm">
              <div className="p-6 pb-2">
                <span className="font-medium">还款计划</span>
              </div>
              <div className="p-4">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-gray-200 bg-gray-50">
                        <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">期数</th>
                        <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">还款日期</th>
                        <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">还款金额</th>
                        <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">本金</th>
                        <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">利息</th>
                        <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">状态</th>
                        <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">操作</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(order.repayments || []).map((schedule) => (
                        <tr key={schedule.id} className="border-b border-gray-100 hover:bg-gray-50">
                          <td className="px-4 py-3">
                            <span className="text-sm text-gray-800">第 {schedule.repaymentNo} 期</span>
                          </td>
                          <td className="px-4 py-3">
                            <span className="text-sm text-gray-600">{formatDate(schedule.dueDate)}</span>
                          </td>
                          <td className="px-4 py-3">
                            <span className="text-sm font-medium text-gray-800">
                              {formatMoney(schedule.repaymentAmount)}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <span className="text-sm text-gray-600">{formatMoney(schedule.principal)}</span>
                          </td>
                          <td className="px-4 py-3">
                            <span className="text-sm text-gray-600">{formatMoney(schedule.interest)}</span>
                          </td>
                          <td className="px-4 py-3">
                            <Badge className={`text-xs ${repaymentStatusType(schedule.status)}`}>
                              {repaymentStatusMap[schedule.status] || schedule.status}
                            </Badge>
                          </td>
                          <td className="px-4 py-3">
                            {schedule.status === 'pending' ? (
                              <Button size="sm" loading={repaying} onClick={() => handleRepay(schedule.repaymentNo)}>
                                还款
                              </Button>
                            ) : (
                              <span className="text-sm text-gray-400">-</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </>
        )
      )}
    </div>
  )
}

export default InstallmentOrderDetailPage

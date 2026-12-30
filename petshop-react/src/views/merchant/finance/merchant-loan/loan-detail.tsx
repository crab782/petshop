import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { toast } from 'sonner'
import {
  ArrowLeft,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  Calendar,
  DollarSign,
  FileText
} from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { Progress } from '@/components/ui/Progress'
import { getLoanDetail } from '@/api/merchant-loan'
import styles from './loan-detail.module.css'

interface LoanScheduleItem {
  period: number
  repaymentDate: string
  principal: number
  interest: number
  totalAmount: number
  status: string
}

interface LoanDetailView {
  productName?: string
  status: string
  applyAmount: number
  applyPeriod: number
  interestRate: number
  monthlyPayment: number
  repaidPeriods: number
  totalPeriods: number
  repaidAmount: number
  remainingAmount: number
  applicationNo?: string
  createdAt?: string
  annualRevenue?: number
  monthlyAvgRevenue?: number
  creditScore?: number
  approvedAt?: string
  disbursedAt?: string
  firstRepaymentDate?: string
  completedAt?: string
  repaymentSchedule: LoanScheduleItem[]
  rejectReason?: string
}

const normalizeLoanDetail = (res: any): LoanDetailView => {
  const data = res?.code === 200 ? res.data : res
  if (data?.loan) {
    const loan = data.loan
    return {
      productName: data.productName || loan.loanNo || '商户贷款',
      status: data.status || loan.status,
      applyAmount: data.applyAmount ?? loan.loanAmount ?? 0,
      applyPeriod: data.applyPeriod ?? loan.period ?? 0,
      interestRate: data.interestRate ?? loan.interestRate ?? 0,
      monthlyPayment: data.monthlyPayment ?? loan.monthlyPayment ?? 0,
      repaidPeriods: data.repaidPeriods ?? data.paidCount ?? 0,
      totalPeriods: data.totalPeriods ?? loan.period ?? 0,
      repaidAmount: data.repaidAmount ?? data.totalPaid ?? 0,
      remainingAmount: data.remainingAmount ?? 0,
      applicationNo: data.applicationNo || loan.loanNo,
      createdAt: data.createdAt || loan.createdAt,
      annualRevenue: data.annualRevenue,
      monthlyAvgRevenue: data.monthlyAvgRevenue,
      creditScore: data.creditScore,
      approvedAt: data.approvedAt,
      disbursedAt: data.disbursedAt,
      firstRepaymentDate: data.firstRepaymentDate || loan.firstPaymentDate,
      completedAt: data.completedAt,
      repaymentSchedule: data.repaymentSchedule || data.repaymentPlan || [],
      rejectReason: data.rejectReason
    }
  }
  return { ...data, repaymentSchedule: data?.repaymentSchedule || [] }
}

const getStatusConfig = (status: string) => {
  switch (status) {
    case 'pending':
      return { text: '待审核', variant: 'warning' as const, icon: Clock }
    case 'approved':
      return { text: '已通过', variant: 'success' as const, icon: CheckCircle }
    case 'rejected':
      return { text: '已拒绝', variant: 'destructive' as const, icon: XCircle }
    case 'disbursed':
      return { text: '已放款', variant: 'success' as const, icon: DollarSign }
    case 'repaying':
    case 'active':
      return { text: '还款中', variant: 'default' as const, icon: Calendar }
    case 'completed':
      return { text: '已完成', variant: 'success' as const, icon: CheckCircle }
    case 'overdue':
      return { text: '已逾期', variant: 'destructive' as const, icon: AlertCircle }
    default:
      return { text: status, variant: 'outline' as const, icon: Clock }
  }
}

const formatMoney = (amount: number) => {
  if (amount >= 10000) return (amount / 10000).toFixed(2) + '万'
  return (amount || 0).toLocaleString() + '元'
}

const formatDate = (date?: string) => (date ? new Date(date).toLocaleDateString('zh-CN') : '-')

const MerchantLoanDetail = () => {
  const navigate = useNavigate()
  const { id } = useParams<{ id: string }>()
  const loanId = Number(id)
  const hasValidId = Number.isFinite(loanId) && loanId > 0
  const [loading, setLoading] = useState(false)
  const [loanDetail, setLoanDetail] = useState<LoanDetailView | null>(null)

  useEffect(() => {
    if (!hasValidId) {
      toast.error('贷款ID不存在')
      setLoanDetail(null)
      setLoading(false)
      return
    }

    let active = true
    setLoading(true)
    getLoanDetail(loanId)
      .then((res: any) => {
        if (active) setLoanDetail(normalizeLoanDetail(res))
      })
      .catch((error) => {
        if (!active) return
        toast.error('加载贷款详情失败')
        console.error('加载贷款详情失败:', error)
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
      }, [loanId, hasValidId, navigate])

  const goBack = () => navigate(-1)

  const statusConfig = getStatusConfig(loanDetail?.status || '')
  const StatusIcon = statusConfig.icon
  const repaymentProgress =
    loanDetail && loanDetail.totalPeriods
      ? Math.round((loanDetail.repaidPeriods / loanDetail.totalPeriods) * 100)
      : 0

  return (
    <div className={`loan-detail p-6 ${styles.container}`}>
      <div className="page-header mb-6">
        <div className="flex items-center gap-4">
          <button
            type="button"
            className="inline-flex items-center gap-1 rounded-md px-3 py-2 text-sm font-medium hover:bg-accent hover:text-accent-foreground"
            onClick={goBack}
          >
            <ArrowLeft className="w-4 h-4 mr-1" />
            返回
          </button>
          <h2 className="text-xl font-semibold">贷款详情</h2>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
        </div>
      ) : (
        loanDetail && (
          <div className="space-y-6">
            <div className="p-6 rounded-lg border bg-card">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <StatusIcon className="w-5 h-5" />
                  <span className="text-lg font-semibold">{loanDetail.productName}</span>
                </div>
                <Badge variant={statusConfig.variant}>{statusConfig.text}</Badge>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                <div className="text-center p-4 rounded-lg bg-gray-50/50">
                  <div className="text-2xl font-bold text-primary">
                    {formatMoney(loanDetail.applyAmount)}
                  </div>
                  <div className="text-sm text-muted-foreground mt-1">贷款金额</div>
                </div>
                <div className="text-center p-4 rounded-lg bg-gray-50/50">
                  <div className="text-2xl font-bold">{loanDetail.applyPeriod}个月</div>
                  <div className="text-sm text-muted-foreground mt-1">贷款期限</div>
                </div>
                <div className="text-center p-4 rounded-lg bg-gray-50/50">
                  <div className="text-2xl font-bold text-red-500">
                    {(loanDetail.interestRate * 100).toFixed(2)}%
                  </div>
                  <div className="text-sm text-muted-foreground mt-1">年化利率</div>
                </div>
                <div className="text-center p-4 rounded-lg bg-gray-50/50">
                  <div className="text-2xl font-bold">{formatMoney(loanDetail.monthlyPayment)}</div>
                  <div className="text-sm text-muted-foreground mt-1">月供金额</div>
                </div>
              </div>
            </div>

            {(loanDetail.status === 'repaying' ||
              loanDetail.status === 'active' ||
              loanDetail.status === 'completed') && (
              <div className="p-6 rounded-lg border bg-card">
                <h3 className="text-base font-semibold mb-4">还款进度</h3>
                <div className="space-y-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">已还期数</span>
                    <span className="font-medium">
                      {loanDetail.repaidPeriods} / {loanDetail.totalPeriods} 期
                    </span>
                  </div>
                  <Progress value={repaymentProgress} className="h-2" />
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">已还金额</span>
                    <span className="font-medium">{formatMoney(loanDetail.repaidAmount)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">剩余金额</span>
                    <span className="font-medium">{formatMoney(loanDetail.remainingAmount)}</span>
                  </div>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="p-6 rounded-lg border bg-card">
                <h3 className="text-base font-semibold mb-4 flex items-center gap-2">
                  <FileText className="w-4 h-4" />
                  申请信息
                </h3>
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">申请编号</span>
                    <span className="font-medium">{loanDetail.applicationNo}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">申请时间</span>
                    <span className="font-medium">{formatDate(loanDetail.createdAt)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">年营业额</span>
                    <span className="font-medium">{formatMoney(loanDetail.annualRevenue || 0)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">月均流水</span>
                    <span className="font-medium">{formatMoney(loanDetail.monthlyAvgRevenue || 0)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">信用评分</span>
                    <span className="font-medium">{loanDetail.creditScore}</span>
                  </div>
                </div>
              </div>

              <div className="p-6 rounded-lg border bg-card">
                <h3 className="text-base font-semibold mb-4 flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  时间节点
                </h3>
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">申请时间</span>
                    <span className="font-medium">{formatDate(loanDetail.createdAt)}</span>
                  </div>
                  {loanDetail.approvedAt && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">审批时间</span>
                      <span className="font-medium">{formatDate(loanDetail.approvedAt)}</span>
                    </div>
                  )}
                  {loanDetail.disbursedAt && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">放款时间</span>
                      <span className="font-medium">{formatDate(loanDetail.disbursedAt)}</span>
                    </div>
                  )}
                  {loanDetail.firstRepaymentDate && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">首期还款日</span>
                      <span className="font-medium">{formatDate(loanDetail.firstRepaymentDate)}</span>
                    </div>
                  )}
                  {loanDetail.completedAt && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">结清时间</span>
                      <span className="font-medium">{formatDate(loanDetail.completedAt)}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {loanDetail.repaymentSchedule && loanDetail.repaymentSchedule.length > 0 && (
              <div className="p-6 rounded-lg border bg-card">
                <h3 className="text-base font-semibold mb-4">还款计划</h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b bg-gray-50/50">
                        <th className="h-10 px-4 text-left font-medium text-gray-500">期数</th>
                        <th className="h-10 px-4 text-left font-medium text-gray-500">还款日期</th>
                        <th className="h-10 px-4 text-left font-medium text-gray-500">应还本金</th>
                        <th className="h-10 px-4 text-left font-medium text-gray-500">应还利息</th>
                        <th className="h-10 px-4 text-left font-medium text-gray-500">应还总额</th>
                        <th className="h-10 px-4 text-left font-medium text-gray-500">状态</th>
                      </tr>
                    </thead>
                    <tbody>
                      {loanDetail.repaymentSchedule.map((item, index) => (
                        <tr
                          key={`${item.period}-${index}`}
                          className="border-b transition-colors hover:bg-gray-50/30"
                        >
                          <td className="px-4 py-3">第{item.period}期</td>
                          <td className="px-4 py-3">{formatDate(item.repaymentDate)}</td>
                          <td className="px-4 py-3">{formatMoney(item.principal)}</td>
                          <td className="px-4 py-3">{formatMoney(item.interest)}</td>
                          <td className="px-4 py-3 font-medium">{formatMoney(item.totalAmount)}</td>
                          <td className="px-4 py-3">
                            <Badge
                              variant={
                                item.status === 'paid'
                                  ? 'success'
                                  : item.status === 'overdue'
                                    ? 'destructive'
                                    : 'outline'
                              }
                            >
                              {item.status === 'paid' ? '已还' : item.status === 'overdue' ? '逾期' : '待还'}
                            </Badge>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {loanDetail.rejectReason && (
              <div className="p-6 rounded-lg border border-red-200 bg-red-50/50">
                <h3 className="text-base font-semibold mb-2 text-red-600">拒绝原因</h3>
                <p className="text-sm text-red-500">{loanDetail.rejectReason}</p>
              </div>
            )}
          </div>
        )
      )}

      {!loading && !loanDetail && (
        <div className="text-center py-12 text-muted-foreground">未找到贷款信息</div>
      )}
    </div>
  )
}

export default MerchantLoanDetail

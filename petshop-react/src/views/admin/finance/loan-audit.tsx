import { useCallback, useEffect, useState } from 'react'
import { toast } from 'sonner'
import { Check, RefreshCw, X } from 'lucide-react'
import {
  approveLoanApplication,
  getLoanApplications,
  rejectLoanApplication,
  type MerchantLoanApplication,
} from '@/api/finance'
import { useAdminStore } from '@/stores/useAdminStore'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import { Textarea } from '@/components/ui/Textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/Dialog'
import { DataPagination } from '@/components/business/DataPagination'

const statusOptions = [
  { label: '待审核', value: 'pending' },
  { label: '已批准', value: 'approved' },
  { label: '已拒绝', value: 'rejected' },
  { label: '已放款', value: 'disbursed' },
  { label: '已取消', value: 'cancelled' },
]

const statusVariant = (status: string): 'default' | 'secondary' | 'destructive' | 'outline' => {
  const map: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
    pending: 'secondary',
    approved: 'default',
    rejected: 'destructive',
    disbursed: 'outline',
    cancelled: 'outline',
  }
  return map[status] || 'secondary'
}

const statusLabel = (status: string) => statusOptions.find((o) => o.value === status)?.label || status

const formatAmount = (amount: number) => `¥${Number(amount || 0).toLocaleString()}`

const formatDate = (date?: string) => {
  if (!date) return '-'
  const d = new Date(date)
  return Number.isNaN(d.getTime()) ? date : d.toLocaleString('zh-CN', { hour12: false })
}

export function LoanAudit() {
  const adminInfo = useAdminStore((state) => state.adminInfo)
  const [loading, setLoading] = useState(false)
  const [tableData, setTableData] = useState<MerchantLoanApplication[]>([])
  const [total, setTotal] = useState(0)
  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [searchStatus, setSearchStatus] = useState('')
  const [tick, setTick] = useState(0)

  const [auditOpen, setAuditOpen] = useState(false)
  const [auditLoading, setAuditLoading] = useState(false)
  const [auditForm, setAuditForm] = useState({
    id: 0,
    type: 'approve' as 'approve' | 'reject',
    approvedAmount: 0,
    approvedPeriod: 12,
    interestRate: 0.08,
    reviewComment: '',
  })

  const fetchData = useCallback(async () => {
    setLoading(true)
    try {
      const res = await getLoanApplications({
        status: searchStatus || undefined,
        page: currentPage - 1,
        size: pageSize,
      })
      setTableData(res.content ?? res.records ?? [])
      setTotal(Number(res.totalElements ?? res.total ?? 0))
    } catch {
      toast.error('获取贷款申请列表失败')
    } finally {
      setLoading(false)
    }
  }, [searchStatus, currentPage, pageSize, tick])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  const handleSearch = () => {
    setCurrentPage(1)
    setTick((t) => t + 1)
  }

  const handleReset = () => {
    setSearchStatus('')
    setCurrentPage(1)
    setTick((t) => t + 1)
  }

  const handleApprove = (row: MerchantLoanApplication) => {
    setAuditForm({
      id: row.id,
      type: 'approve',
      approvedAmount: Number(row.applyAmount ?? 0),
      approvedPeriod: Number(row.applyPeriod ?? 12),
      interestRate: 0.08,
      reviewComment: '',
    })
    setAuditOpen(true)
  }

  const handleReject = (row: MerchantLoanApplication) => {
    setAuditForm({
      id: row.id,
      type: 'reject',
      approvedAmount: Number(row.applyAmount ?? 0),
      approvedPeriod: Number(row.applyPeriod ?? 12),
      interestRate: 0.08,
      reviewComment: '',
    })
    setAuditOpen(true)
  }

  const handleAuditSubmit = async () => {
    if (auditForm.type === 'reject' && !auditForm.reviewComment.trim()) {
      toast.warning('请填写拒绝原因')
      return
    }
    setAuditLoading(true)
    try {
      const reviewerId = adminInfo?.id || 1
      if (auditForm.type === 'approve') {
        await approveLoanApplication(
          auditForm.id,
          reviewerId,
          Number(auditForm.approvedAmount),
          Number(auditForm.approvedPeriod),
          Number(auditForm.interestRate),
          auditForm.reviewComment.trim() || undefined
        )
        toast.success('贷款申请已批准')
      } else {
        await rejectLoanApplication(auditForm.id, reviewerId, auditForm.reviewComment.trim())
        toast.success('贷款申请已拒绝')
      }
      setAuditOpen(false)
      setTick((t) => t + 1)
    } catch {
      toast.error('操作失败')
    } finally {
      setAuditLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">贷款审核</h1>
        <Button variant="outline" onClick={() => setTick((t) => t + 1)}>
          <RefreshCw className="mr-2 h-4 w-4" /> 刷新
        </Button>
      </div>

      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-wrap items-end gap-4">
            <div className="space-y-2">
              <Label>申请状态</Label>
              <Select value={searchStatus || 'all'} onValueChange={(v) => setSearchStatus(v === 'all' ? '' : v)}>
                <SelectTrigger className="w-36">
                  <SelectValue placeholder="请选择" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">全部状态</SelectItem>
                  {statusOptions.map((item) => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button onClick={handleSearch}>搜索</Button>
            <Button variant="outline" onClick={handleReset}>
              重置
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>申请列表</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto rounded-lg border">
            <table className="w-full">
              <thead className="bg-muted/50">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium">申请编号</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">商户ID</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">申请金额</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">申请期限</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">信用评分</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">状态</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">申请时间</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">审核意见</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {loading ? (
                  <tr>
                    <td colSpan={9} className="px-4 py-8 text-center text-muted-foreground">
                      加载中...
                    </td>
                  </tr>
                ) : tableData.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="px-4 py-8 text-center text-muted-foreground">
                      暂无数据
                    </td>
                  </tr>
                ) : (
                  tableData.map((row) => (
                    <tr key={row.id} className="hover:bg-muted/50">
                      <td className="px-4 py-3 text-sm">{row.applicationNo}</td>
                      <td className="px-4 py-3 text-sm">{row.merchantId}</td>
                      <td className="px-4 py-3 text-sm">{formatAmount(row.applyAmount)}</td>
                      <td className="px-4 py-3 text-sm">{row.applyPeriod} 个月</td>
                      <td className="px-4 py-3 text-sm">
                        {row.creditScore ? (
                          <Badge
                            variant={
                              row.creditScore >= 700
                                ? 'default'
                                : row.creditScore >= 600
                                  ? 'secondary'
                                  : 'destructive'
                            }
                          >
                            {row.creditScore}
                          </Badge>
                        ) : (
                          '-'
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant={statusVariant(row.status)}>{statusLabel(row.status)}</Badge>
                      </td>
                      <td className="px-4 py-3 text-sm">{formatDate(row.submittedAt || row.createdAt)}</td>
                      <td className="max-w-xs truncate px-4 py-3 text-sm">{row.reviewComment || '-'}</td>
                      <td className="px-4 py-3">
                        {row.status === 'pending' ? (
                          <div className="flex items-center gap-1">
                            <Button size="sm" variant="outline" onClick={() => handleApprove(row)}>
                              <Check className="mr-1 h-4 w-4" /> 批准
                            </Button>
                            <Button size="sm" variant="destructive" onClick={() => handleReject(row)}>
                              <X className="mr-1 h-4 w-4" /> 拒绝
                            </Button>
                          </div>
                        ) : (
                          <span className="text-sm text-muted-foreground">已处理</span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          <div className="mt-4">
            <DataPagination
              currentPage={currentPage}
              pageSize={pageSize}
              total={total}
              onPageChange={setCurrentPage}
              onSizeChange={(s) => {
                setPageSize(s)
                setCurrentPage(1)
              }}
            />
          </div>
        </CardContent>
      </Card>

      <Dialog open={auditOpen} onOpenChange={setAuditOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{auditForm.type === 'approve' ? '批准贷款申请' : '拒绝贷款申请'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            {auditForm.type === 'approve' && (
              <>
                <div className="space-y-2">
                  <Label>批准金额</Label>
                  <Input
                    type="number"
                    min={0}
                    step={1000}
                    value={auditForm.approvedAmount}
                    onChange={(e) => setAuditForm({ ...auditForm, approvedAmount: Number(e.target.value) })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>批准期限（月）</Label>
                  <Input
                    type="number"
                    min={1}
                    max={60}
                    value={auditForm.approvedPeriod}
                    onChange={(e) => setAuditForm({ ...auditForm, approvedPeriod: Number(e.target.value) })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>利率</Label>
                  <Input
                    type="number"
                    min={0}
                    max={1}
                    step={0.01}
                    value={auditForm.interestRate}
                    onChange={(e) => setAuditForm({ ...auditForm, interestRate: Number(e.target.value) })}
                  />
                </div>
              </>
            )}
            <div className="space-y-2">
              <Label>审核意见{auditForm.type === 'reject' ? ' *' : ''}</Label>
              <Textarea
                value={auditForm.reviewComment}
                onChange={(e) => setAuditForm({ ...auditForm, reviewComment: e.target.value })}
                placeholder="请输入审核意见"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAuditOpen(false)}>
              取消
            </Button>
            <Button
              variant={auditForm.type === 'approve' ? 'default' : 'destructive'}
              onClick={handleAuditSubmit}
              disabled={auditLoading}
            >
              {auditLoading ? '处理中...' : auditForm.type === 'approve' ? '批准' : '拒绝'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default LoanAudit

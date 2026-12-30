import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { Loader2, RefreshCw } from 'lucide-react'
import {
  cancelPolicy,
  getMyPolicies,
  type InsurancePolicy,
} from '@/api/insurance'
import { loadUserProfile } from '@/auth'
import { useUserStore } from '@/stores/useUserStore'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/Select'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/Dialog'
import { DataPagination } from '@/components/business/DataPagination'

const statusText: Record<string, string> = {
  pending: '待生效',
  active: '生效中',
  expired: '已过期',
  cancelled: '已取消',
  claimed: '已理赔',
}

const normalizePage = <T,>(input: unknown): { list: T[]; total: number } => {
  if (Array.isArray(input)) return { list: input as T[], total: input.length }
  const obj = (input && typeof input === 'object' ? input : {}) as Record<string, unknown>
  const rawList = Array.isArray(obj.records)
    ? (obj.records as T[])
    : Array.isArray(obj.content)
      ? (obj.content as T[])
      : []
  const total = Number(obj.total ?? obj.totalElements ?? rawList.length)
  return { list: rawList, total: Number.isFinite(total) ? total : rawList.length }
}

const formatMoney = (amount?: number) =>
  new Intl.NumberFormat('zh-CN', { style: 'currency', currency: 'CNY' }).format(Number(amount || 0))

const formatDate = (value?: string) => {
  if (!value) return '-'
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString('zh-CN')
}

const resolveUserId = async (): Promise<number | null> => {
  const candidate = Number(useUserStore.getState().userInfo?.id)
  if (Number.isFinite(candidate) && candidate > 0) return candidate
  try {
    const info = await loadUserProfile()
    const id = Number(info?.id)
    return Number.isFinite(id) && id > 0 ? id : null
  } catch {
    return null
  }
}

export function InsuranceMyPolicies() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [policies, setPolicies] = useState<InsurancePolicy[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [status, setStatus] = useState('')
  const [detailPolicy, setDetailPolicy] = useState<InsurancePolicy | null>(null)
  const [detailOpen, setDetailOpen] = useState(false)
  const [cancelTarget, setCancelTarget] = useState<InsurancePolicy | null>(null)
  const [cancelling, setCancelling] = useState(false)

  const fetchPolicies = useCallback(async () => {
    const userId = await resolveUserId()
    if (!userId) {
      toast.error('无法获取当前用户信息，请先登录')
      setPolicies([])
      setTotal(0)
      return
    }
    setLoading(true)
    try {
      const res = await getMyPolicies({
        userId,
        status: status || undefined,
        page: page - 1,
        size: pageSize,
      })
      const normalized = normalizePage<InsurancePolicy>(res)
      setPolicies(normalized.list)
      setTotal(normalized.total)
    } catch {
      toast.error('获取保单列表失败')
      setPolicies([])
      setTotal(0)
    } finally {
      setLoading(false)
    }
  }, [status, page, pageSize])

  useEffect(() => {
    void fetchPolicies()
  }, [fetchPolicies])

  const handleCancel = async () => {
    if (!cancelTarget) return
    setCancelling(true)
    try {
      await cancelPolicy(cancelTarget.id, '用户主动取消')
      toast.success('保单已取消')
      setCancelTarget(null)
      await fetchPolicies()
    } catch {
      toast.error('取消保单失败')
    } finally {
      setCancelling(false)
    }
  }

  return (
    <div className="space-y-5 p-5">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>我的保单</CardTitle>
            <Button variant="outline" size="sm" onClick={fetchPolicies} disabled={loading}>
              <RefreshCw className="mr-1 h-4 w-4" />
              刷新
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="mb-4 flex items-center gap-2">
            <span className="text-sm text-muted-foreground">保单状态：</span>
            <Select
              value={status}
              onValueChange={(value) => {
                setStatus(value)
                setPage(1)
              }}
            >
              <SelectTrigger className="w-[160px]">
                <SelectValue placeholder="全部状态" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">全部状态</SelectItem>
                <SelectItem value="pending">待生效</SelectItem>
                <SelectItem value="active">生效中</SelectItem>
                <SelectItem value="expired">已过期</SelectItem>
                <SelectItem value="cancelled">已取消</SelectItem>
                <SelectItem value="claimed">已理赔</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {loading ? (
            <div className="flex justify-center py-10">
              <Loader2 className="h-8 w-8 animate-spin text-green-500" />
            </div>
          ) : policies.length === 0 ? (
            <div className="py-10 text-center text-muted-foreground">暂无保单</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="border-b bg-muted/50">
                    <th className="w-44 p-3 text-left text-sm font-medium">保单号</th>
                    <th className="min-w-[150px] p-3 text-left text-sm font-medium">产品名称</th>
                    <th className="w-28 p-3 text-left text-sm font-medium">宠物名称</th>
                    <th className="w-28 p-3 text-left text-sm font-medium">保额</th>
                    <th className="w-28 p-3 text-left text-sm font-medium">保费</th>
                    <th className="w-28 p-3 text-left text-sm font-medium">生效日期</th>
                    <th className="w-28 p-3 text-left text-sm font-medium">到期日期</th>
                    <th className="w-24 p-3 text-center text-sm font-medium">状态</th>
                    <th className="w-48 p-3 text-left text-sm font-medium">操作</th>
                  </tr>
                </thead>
                <tbody>
                  {policies.map((row) => (
                    <tr key={row.id} className="border-b hover:bg-muted/50">
                      <td className="p-3 text-sm">{row.policyNumber}</td>
                      <td className="p-3 text-sm">{row.productName || '-'}</td>
                      <td className="p-3 text-sm">{row.petName || '-'}</td>
                      <td className="p-3 text-sm">{formatMoney(row.coverageAmount)}</td>
                      <td className="p-3 text-sm">{formatMoney(row.premium)}</td>
                      <td className="p-3 text-sm">{formatDate(row.startDate)}</td>
                      <td className="p-3 text-sm">{formatDate(row.endDate)}</td>
                      <td className="p-3 text-center">
                        <Badge
                          variant={
                            row.status === 'active'
                              ? 'default'
                              : row.status === 'cancelled'
                                ? 'destructive'
                                : 'secondary'
                          }
                        >
                          {row.statusText || statusText[row.status] || row.status}
                        </Badge>
                      </td>
                      <td className="p-3">
                        <div className="flex flex-wrap gap-2">
                          <Button
                            variant="link"
                            className="h-auto p-0"
                            onClick={() => {
                              setDetailPolicy(row)
                              setDetailOpen(true)
                            }}
                          >
                            详情
                          </Button>
                          {row.status === 'active' ? (
                            <Button
                              variant="link"
                              className="h-auto p-0 text-green-600"
                              onClick={() => navigate(`/user/finance/insurance/my-claims?policyId=${row.id}`)}
                            >
                              申请理赔
                            </Button>
                          ) : null}
                          {row.status === 'pending' || row.status === 'active' ? (
                            <Button
                              variant="link"
                              className="h-auto p-0 text-yellow-600"
                              onClick={() => setCancelTarget(row)}
                            >
                              取消
                            </Button>
                          ) : null}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {total > 0 ? (
            <div className="mt-4">
              <DataPagination
                currentPage={page}
                pageSize={pageSize}
                total={total}
                pageSizes={[10, 20, 50]}
                onPageChange={setPage}
                onSizeChange={(size) => {
                  setPageSize(size)
                  setPage(1)
                }}
              />
            </div>
          ) : null}
        </CardContent>
      </Card>

      <Dialog open={detailOpen} onOpenChange={setDetailOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>保单详情</DialogTitle>
          </DialogHeader>
          {detailPolicy ? (
            <div className="grid grid-cols-2 gap-4 py-2">
              {[
                ['保单号', detailPolicy.policyNumber],
                ['状态', detailPolicy.statusText || statusText[detailPolicy.status] || detailPolicy.status],
                ['产品名称', detailPolicy.productName || '-'],
                ['保险类型', detailPolicy.productType || '-'],
                ['宠物名称', detailPolicy.petName || '-'],
                ['保险公司', detailPolicy.insuranceCompany || '-'],
                ['保额', formatMoney(detailPolicy.coverageAmount)],
                ['保费', formatMoney(detailPolicy.premium)],
                ['生效日期', formatDate(detailPolicy.startDate)],
                ['到期日期', formatDate(detailPolicy.endDate)],
                ['保障期限', `${detailPolicy.coveragePeriod ?? '-'} 天`],
                ['等待期', `${detailPolicy.waitingPeriod ?? '-'} 天`],
                ['创建时间', formatDate(detailPolicy.createdAt)],
              ].map(([label, value]) => (
                <div key={label} className="flex rounded-md border">
                  <div className="w-28 border-r bg-muted px-4 py-3 text-sm text-muted-foreground">{label}</div>
                  <div className="flex-1 px-4 py-3 text-sm">{value}</div>
                </div>
              ))}
            </div>
          ) : null}
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(cancelTarget)} onOpenChange={(open) => { if (!open) setCancelTarget(null) }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>取消保单</DialogTitle>
          </DialogHeader>
          <div className="py-2 text-sm">
            确定要取消保单 {cancelTarget?.policyNumber} 吗？取消后不可恢复。
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCancelTarget(null)}>
              再想想
            </Button>
            <Button variant="destructive" loading={cancelling} onClick={handleCancel}>
              确认取消
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default InsuranceMyPolicies

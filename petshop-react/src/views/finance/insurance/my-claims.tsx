import { useCallback, useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'
import { Loader2, Plus, RefreshCw } from 'lucide-react'
import {
  getMyClaims,
  getMyPolicies,
  submitInsuranceClaim,
  type InsuranceClaim,
  type InsurancePolicy,
} from '@/api/insurance'
import { loadUserProfile } from '@/auth'
import { useUserStore } from '@/stores/useUserStore'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import { Textarea } from '@/components/ui/Textarea'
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

const claimStatusText: Record<string, string> = {
  submitted: '已提交',
  under_review: '审核中',
  approved: '已批准',
  rejected: '已拒绝',
  paid: '已赔付',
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

const formatDateTime = (value?: string) => {
  if (!value) return '-'
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString('zh-CN', { hour12: false })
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

export function InsuranceMyClaims() {
  const [searchParams] = useSearchParams()
  const queryPolicyId = searchParams.get('policyId') || ''
  const [loading, setLoading] = useState(false)
  const [claims, setClaims] = useState<InsuranceClaim[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [status, setStatus] = useState('')
  const [detailClaim, setDetailClaim] = useState<InsuranceClaim | null>(null)
  const [detailOpen, setDetailOpen] = useState(false)

  const [applyOpen, setApplyOpen] = useState(Boolean(queryPolicyId))
  const [policies, setPolicies] = useState<InsurancePolicy[]>([])
  const [policyId, setPolicyId] = useState(queryPolicyId)
  const [claimAmount, setClaimAmount] = useState('')
  const [reason, setReason] = useState('')
  const [description, setDescription] = useState('')
  const [evidenceImages, setEvidenceImages] = useState('')
  const [medicalRecords, setMedicalRecords] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const fetchClaims = useCallback(async () => {
    const userId = await resolveUserId()
    if (!userId) {
      toast.error('无法获取当前用户信息，请先登录')
      setClaims([])
      setTotal(0)
      return
    }
    setLoading(true)
    try {
      const res = await getMyClaims({
        userId,
        status: status || undefined,
        page: page - 1,
        size: pageSize,
      })
      const normalized = normalizePage<InsuranceClaim>(res)
      setClaims(normalized.list)
      setTotal(normalized.total)
    } catch {
      toast.error('获取理赔列表失败')
      setClaims([])
      setTotal(0)
    } finally {
      setLoading(false)
    }
  }, [status, page, pageSize])

  useEffect(() => {
    void fetchClaims()
  }, [fetchClaims])

  const openApply = async () => {
    setApplyOpen(true)
    const userId = await resolveUserId()
    if (!userId) return
    try {
      const res = await getMyPolicies({ userId, status: 'active', page: 0, size: 100 })
      const normalized = normalizePage<InsurancePolicy>(res)
      setPolicies(normalized.list)
      if (queryPolicyId) setPolicyId(queryPolicyId)
    } catch {
      setPolicies([])
    }
  }

  const handleSubmit = async () => {
    const userId = await resolveUserId()
    if (!userId) {
      toast.error('无法获取当前用户信息，请先登录')
      return
    }
    const numericPolicyId = Number(policyId)
    if (!Number.isFinite(numericPolicyId) || numericPolicyId <= 0) {
      toast.warning('请选择保单')
      return
    }
    const numericAmount = Number(claimAmount)
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      toast.warning('请输入有效的理赔金额')
      return
    }
    if (!reason.trim()) {
      toast.warning('请输入理赔原因')
      return
    }
    setSubmitting(true)
    try {
      await submitInsuranceClaim({
        policyId: numericPolicyId,
        userId,
        claimAmount: numericAmount,
        reason: reason.trim(),
        description: description.trim() || undefined,
        evidenceImages: evidenceImages.trim() || undefined,
        medicalRecords: medicalRecords.trim() || undefined,
      })
      toast.success('理赔申请已提交')
      setApplyOpen(false)
      setClaimAmount('')
      setReason('')
      setDescription('')
      setEvidenceImages('')
      setMedicalRecords('')
      setPage(1)
      await fetchClaims()
    } catch {
      toast.error('提交理赔申请失败')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="space-y-5 p-5">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>我的理赔</CardTitle>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={fetchClaims} disabled={loading}>
                <RefreshCw className="mr-1 h-4 w-4" />
                刷新
              </Button>
              <Button size="sm" onClick={openApply}>
                <Plus className="mr-1 h-4 w-4" />
                申请理赔
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="mb-4 flex items-center gap-2">
            <span className="text-sm text-muted-foreground">理赔状态：</span>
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
                <SelectItem value="submitted">已提交</SelectItem>
                <SelectItem value="under_review">审核中</SelectItem>
                <SelectItem value="approved">已批准</SelectItem>
                <SelectItem value="rejected">已拒绝</SelectItem>
                <SelectItem value="paid">已赔付</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {loading ? (
            <div className="flex justify-center py-10">
              <Loader2 className="h-8 w-8 animate-spin text-green-500" />
            </div>
          ) : claims.length === 0 ? (
            <div className="py-10 text-center text-muted-foreground">暂无理赔记录</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="border-b bg-muted/50">
                    <th className="w-44 p-3 text-left text-sm font-medium">理赔号</th>
                    <th className="w-44 p-3 text-left text-sm font-medium">保单号</th>
                    <th className="w-28 p-3 text-left text-sm font-medium">理赔金额</th>
                    <th className="w-28 p-3 text-left text-sm font-medium">批准金额</th>
                    <th className="min-w-[150px] p-3 text-left text-sm font-medium">理赔原因</th>
                    <th className="w-44 p-3 text-left text-sm font-medium">提交时间</th>
                    <th className="w-24 p-3 text-center text-sm font-medium">状态</th>
                    <th className="w-24 p-3 text-left text-sm font-medium">操作</th>
                  </tr>
                </thead>
                <tbody>
                  {claims.map((row) => (
                    <tr key={row.id} className="border-b hover:bg-muted/50">
                      <td className="p-3 text-sm">{row.claimNumber}</td>
                      <td className="p-3 text-sm">{row.policyNumber || '-'}</td>
                      <td className="p-3 text-sm">{formatMoney(row.claimAmount)}</td>
                      <td className="p-3 text-sm">{row.approvedAmount ? formatMoney(row.approvedAmount) : '-'}</td>
                      <td className="max-w-[180px] truncate p-3 text-sm">{row.reason}</td>
                      <td className="p-3 text-sm">{formatDateTime(row.submittedAt || row.createdAt)}</td>
                      <td className="p-3 text-center">
                        <Badge
                          variant={
                            row.status === 'rejected'
                              ? 'destructive'
                              : row.status === 'approved' || row.status === 'paid'
                                ? 'default'
                                : 'secondary'
                          }
                        >
                          {row.statusText || claimStatusText[row.status] || row.status}
                        </Badge>
                      </td>
                      <td className="p-3">
                        <Button
                          variant="link"
                          className="h-auto p-0"
                          onClick={() => {
                            setDetailClaim(row)
                            setDetailOpen(true)
                          }}
                        >
                          详情
                        </Button>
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
            <DialogTitle>理赔详情</DialogTitle>
          </DialogHeader>
          {detailClaim ? (
            <div className="grid grid-cols-2 gap-4 py-2">
              {[
                ['理赔号', detailClaim.claimNumber],
                ['保单号', detailClaim.policyNumber || '-'],
                ['状态', detailClaim.statusText || claimStatusText[detailClaim.status] || detailClaim.status],
                ['理赔金额', formatMoney(detailClaim.claimAmount)],
                ['批准金额', detailClaim.approvedAmount ? formatMoney(detailClaim.approvedAmount) : '-'],
                ['提交时间', formatDateTime(detailClaim.submittedAt || detailClaim.createdAt)],
                ['审核时间', detailClaim.reviewedAt ? formatDateTime(detailClaim.reviewedAt) : '-'],
                ['审核人', detailClaim.reviewerName || '-'],
                ['赔付时间', detailClaim.paidAt ? formatDateTime(detailClaim.paidAt) : '-'],
                ['创建时间', formatDateTime(detailClaim.createdAt)],
              ].map(([label, value]) => (
                <div key={label} className="flex rounded-md border">
                  <div className="w-28 border-r bg-muted px-4 py-3 text-sm text-muted-foreground">{label}</div>
                  <div className="flex-1 px-4 py-3 text-sm">{value}</div>
                </div>
              ))}
              <div className="col-span-2 flex rounded-md border">
                <div className="w-28 border-r bg-muted px-4 py-3 text-sm text-muted-foreground">理赔原因</div>
                <div className="flex-1 px-4 py-3 text-sm">{detailClaim.reason}</div>
              </div>
              <div className="col-span-2 flex rounded-md border">
                <div className="w-28 border-r bg-muted px-4 py-3 text-sm text-muted-foreground">理赔描述</div>
                <div className="flex-1 px-4 py-3 text-sm whitespace-pre-wrap">{detailClaim.description || '-'}</div>
              </div>
              <div className="col-span-2 flex rounded-md border">
                <div className="w-28 border-r bg-muted px-4 py-3 text-sm text-muted-foreground">审核意见</div>
                <div className="flex-1 px-4 py-3 text-sm whitespace-pre-wrap">{detailClaim.reviewComment || '-'}</div>
              </div>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>

      <Dialog open={applyOpen} onOpenChange={setApplyOpen}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>申请理赔</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>保单</Label>
              <Select value={policyId} onValueChange={setPolicyId}>
                <SelectTrigger>
                  <SelectValue placeholder="请选择生效中的保单" />
                </SelectTrigger>
                <SelectContent>
                  {policies.map((policy) => (
                    <SelectItem key={policy.id} value={String(policy.id)}>
                      {policy.policyNumber} - {policy.productName || '保单'}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>理赔金额</Label>
              <Input
                type="number"
                value={claimAmount}
                onChange={(event) => setClaimAmount(event.target.value)}
                placeholder="请输入理赔金额"
              />
            </div>
            <div className="space-y-2">
              <Label>理赔原因</Label>
              <Input
                value={reason}
                onChange={(event) => setReason(event.target.value)}
                placeholder="请输入理赔原因"
              />
            </div>
            <div className="space-y-2">
              <Label>理赔描述</Label>
              <Textarea
                rows={3}
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="请补充理赔说明"
              />
            </div>
            <div className="space-y-2">
              <Label>凭证图片地址</Label>
              <Input
                value={evidenceImages}
                onChange={(event) => setEvidenceImages(event.target.value)}
                placeholder="多个地址用逗号分隔（可选）"
              />
            </div>
            <div className="space-y-2">
              <Label>医疗记录地址</Label>
              <Input
                value={medicalRecords}
                onChange={(event) => setMedicalRecords(event.target.value)}
                placeholder="医疗记录地址（可选）"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setApplyOpen(false)}>
              取消
            </Button>
            <Button loading={submitting} onClick={handleSubmit}>
              提交申请
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default InsuranceMyClaims

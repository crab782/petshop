import { useCallback, useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { toast } from 'sonner'
import { ArrowLeft, Edit, AlertCircle, RefreshCw } from 'lucide-react'
import {
  adjustCredit,
  getCreditByMerchantId,
  getCreditLogList,
  getCreditLevelName,
  getCreditLevelTagType,
  type MerchantCredit,
  type CreditScoreLog,
} from '@/api/merchant/merchant-credit'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/Dialog'
import { DataPagination } from '@/components/business/DataPagination'

type BadgeVariant = 'default' | 'secondary' | 'destructive' | 'outline' | 'success' | 'warning'

const toBadgeVariant = (level?: string): BadgeVariant => {
  const type = getCreditLevelTagType(level || '')
  if (type === 'success') return 'success'
  if (type === 'warning') return 'warning'
  if (type === 'danger') return 'destructive'
  return 'secondary'
}

const formatDateTime = (value?: string) => {
  if (!value) return '-'
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString('zh-CN')
}

export function Adjust() {
  const params = useParams<{ id: string }>()
  const navigate = useNavigate()
  const merchantId = Number(params.id)

  const [loading, setLoading] = useState(false)
  const [credit, setCredit] = useState<MerchantCredit | null>(null)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [adjustScore, setAdjustScore] = useState('')
  const [adjustReason, setAdjustReason] = useState('')
  const [approvalRemark, setApprovalRemark] = useState('')
  const [formErrors, setFormErrors] = useState<Record<string, string>>({})

  const [logs, setLogs] = useState<CreditScoreLog[]>([])
  const [logsLoading, setLogsLoading] = useState(false)
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [total, setTotal] = useState(0)

  const fetchCredit = useCallback(async () => {
    if (!Number.isFinite(merchantId) || merchantId <= 0) {
      setCredit(null)
      return
    }
    setLoading(true)
    try {
      const res = await getCreditByMerchantId(merchantId)
      setCredit(res ?? null)
    } catch {
      toast.error('获取信用信息失败')
      setCredit(null)
    } finally {
      setLoading(false)
    }
  }, [merchantId])

  const fetchLogs = useCallback(async () => {
    if (!Number.isFinite(merchantId) || merchantId <= 0) {
      setLogs([])
      setTotal(0)
      return
    }
    setLogsLoading(true)
    try {
      const res = await getCreditLogList({ merchantId, pageNum: page, pageSize })
      setLogs(Array.isArray(res?.records) ? res.records : [])
      setTotal(Number(res?.total ?? 0))
    } catch {
      toast.error('获取调整日志失败')
      setLogs([])
      setTotal(0)
    } finally {
      setLogsLoading(false)
    }
  }, [merchantId, page, pageSize])

  useEffect(() => {
    fetchCredit()
  }, [fetchCredit])

  useEffect(() => {
    fetchLogs()
  }, [fetchLogs])

  const openDialog = () => {
    setAdjustScore('')
    setAdjustReason('')
    setApprovalRemark('')
    setFormErrors({})
    setDialogOpen(true)
  }

  const validate = () => {
    const errors: Record<string, string> = {}
    const score = Number(adjustScore)
    if (adjustScore.trim() === '' || Number.isNaN(score) || score === 0) {
      errors.adjustScore = '调整分数不能为空且不能为 0'
    } else if (Math.abs(score) > 20) {
      errors.adjustScore = '调整分数不能超过 ±20 分'
    }
    if (!adjustReason.trim()) {
      errors.adjustReason = '请输入调整原因'
    }
    setFormErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleAdjust = async () => {
    if (!validate()) {
      toast.error('请检查表单填写是否正确')
      return
    }
    setSaving(true)
    try {
      await adjustCredit(merchantId, {
        merchantId,
        adjustScore: Number(adjustScore),
        adjustReason: adjustReason.trim(),
        approvalRemark: approvalRemark.trim() || undefined,
      })
      toast.success('信用调整成功')
      setDialogOpen(false)
      await Promise.all([fetchCredit(), fetchLogs()])
    } catch {
      toast.error('信用调整失败')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Button variant="outline" size="sm" onClick={() => navigate(-1)}>
          <ArrowLeft className="mr-1 h-4 w-4" /> 返回
        </Button>
        <div>
          <h2 className="text-xl font-semibold">信用调整（管理端）</h2>
          <p className="text-sm text-muted-foreground">商户 ID：{merchantId || '-'}</p>
        </div>
        <Button variant="outline" size="sm" className="ml-auto" onClick={fetchCredit} disabled={loading}>
          <RefreshCw className={`mr-1 h-4 w-4 ${loading ? 'animate-spin' : ''}`} /> 刷新
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Edit className="h-5 w-5" /> 商户信用信息
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="py-8 text-center text-muted-foreground">加载中...</div>
          ) : !credit ? (
            <div className="py-8 text-center text-muted-foreground">
              暂无信用记录，可直接发起信用调整（将自动创建信用档案）
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              <div className="space-y-1">
                <div className="text-sm text-muted-foreground">商户 ID</div>
                <div className="font-medium">{credit.merchantId}</div>
              </div>
              <div className="space-y-1">
                <div className="text-sm text-muted-foreground">商户名称</div>
                <div className="font-medium">{credit.merchantName || '-'}</div>
              </div>
              <div className="space-y-1">
                <div className="text-sm text-muted-foreground">当前信用分</div>
                <div className="font-medium">{credit.creditScore ?? 0} 分</div>
              </div>
              <div className="space-y-1">
                <div className="text-sm text-muted-foreground">信用等级</div>
                <Badge variant={toBadgeVariant(credit.creditLevel)}>
                  {credit.creditLevelName || getCreditLevelName(credit.creditLevel)}
                </Badge>
              </div>
              <div className="space-y-1">
                <div className="text-sm text-muted-foreground">上次计算时间</div>
                <div className="font-medium">{formatDateTime(credit.lastCalculationTime)}</div>
              </div>
              <div className="space-y-1">
                <div className="text-sm text-muted-foreground">手动调整分数</div>
                <div className="font-medium">{credit.manualAdjustScore ?? 0} 分</div>
              </div>
              <div className="space-y-1">
                <div className="text-sm text-muted-foreground">调整原因</div>
                <div className="font-medium">{credit.adjustReason || '无'}</div>
              </div>
              <div className="space-y-1">
                <div className="text-sm text-muted-foreground">调整时间</div>
                <div className="font-medium">{formatDateTime(credit.adjustTime)}</div>
              </div>
              <div className="space-y-1">
                <div className="text-sm text-muted-foreground">信用额度 / 可用额度</div>
                <div className="font-medium">
                  {Number(credit.creditAmount ?? 0).toLocaleString('zh-CN')} /{' '}
                  {Number(credit.availableAmount ?? 0).toLocaleString('zh-CN')}
                </div>
              </div>
            </div>
          )}
          <div className="mt-6 flex justify-end">
            <Button onClick={openDialog}>
              <Edit className="mr-1 h-4 w-4" /> 调整信用
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertCircle className="h-5 w-5" /> 调整日志
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-hidden rounded-lg border">
            <table className="w-full text-sm">
              <thead className="bg-muted/50">
                <tr>
                  <th className="px-4 py-2 text-left font-medium">时间</th>
                  <th className="px-4 py-2 text-left font-medium">事件类型</th>
                  <th className="px-4 py-2 text-left font-medium">分数变化</th>
                  <th className="px-4 py-2 text-left font-medium">等级变化</th>
                  <th className="px-4 py-2 text-left font-medium">说明</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {logsLoading ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-muted-foreground">
                      加载中...
                    </td>
                  </tr>
                ) : logs.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-muted-foreground">
                      暂无调整日志
                    </td>
                  </tr>
                ) : (
                  logs.map((item) => (
                    <tr key={item.id}>
                      <td className="px-4 py-2">{formatDateTime(item.createdTime)}</td>
                      <td className="px-4 py-2">{item.eventType === 'MANUAL_ADJUST' ? '手动调整' : item.eventType}</td>
                      <td className="px-4 py-2">
                        {item.previousScore ?? '-'} → {item.newScore ?? '-'}（
                        {Number(item.scoreChange ?? 0) > 0 ? '+' : ''}
                        {item.scoreChange ?? 0}）
                      </td>
                      <td className="px-4 py-2">
                        {item.previousLevelName || item.previousLevel || '-'} →{' '}
                        {item.newLevelName || item.newLevel || '-'}
                      </td>
                      <td className="px-4 py-2">{item.eventDescription || '-'}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          <div className="mt-4">
            <DataPagination
              currentPage={page}
              pageSize={pageSize}
              total={total}
              onPageChange={setPage}
              onSizeChange={(size) => {
                setPageSize(size)
                setPage(1)
              }}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertCircle className="h-5 w-5" /> 调整说明
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">
            <li>信用调整需要谨慎操作，调整后将记录到信用日志中</li>
            <li>每次调整分数范围为 -20 到 +20 分</li>
            <li>调整原因必须填写，以便后续追溯</li>
            <li>调整后的信用分数范围为 0-100 分</li>
            <li>信用等级会根据新的分数自动更新</li>
          </ul>
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>调整商户信用</DialogTitle>
            <DialogDescription>请谨慎调整商户信用分数，调整后将记录日志</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="adjustScore">
                调整分数 <span className="text-red-500">*</span>
              </Label>
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">-</span>
                <Input
                  id="adjustScore"
                  type="number"
                  min={-20}
                  max={20}
                  value={adjustScore}
                  onChange={(e) => setAdjustScore(e.target.value)}
                  placeholder="输入调整分数（-20 到 +20）"
                  className={formErrors.adjustScore ? 'border-red-500' : undefined}
                />
                <span className="text-sm text-muted-foreground">+</span>
              </div>
              {formErrors.adjustScore ? <p className="text-sm text-red-500">{formErrors.adjustScore}</p> : null}
              <p className="text-xs text-muted-foreground">正数加分，负数扣分，范围：-20 到 +20</p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="adjustReason">
                调整原因 <span className="text-red-500">*</span>
              </Label>
              <textarea
                id="adjustReason"
                value={adjustReason}
                onChange={(e) => setAdjustReason(e.target.value)}
                placeholder="请输入调整原因"
                className={`flex min-h-[100px] w-full rounded-md border bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ${
                  formErrors.adjustReason ? 'border-red-500' : 'border-input'
                }`}
              />
              {formErrors.adjustReason ? <p className="text-sm text-red-500">{formErrors.adjustReason}</p> : null}
            </div>
            <div className="space-y-2">
              <Label htmlFor="approvalRemark">审批备注</Label>
              <textarea
                id="approvalRemark"
                value={approvalRemark}
                onChange={(e) => setApprovalRemark(e.target.value)}
                placeholder="可选，填写审批备注"
                className="flex min-h-[60px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)} disabled={saving}>
              取消
            </Button>
            <Button onClick={handleAdjust} loading={saving} disabled={saving}>
              确认调整
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default Adjust

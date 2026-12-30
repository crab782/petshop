import { useCallback, useEffect, useState, type ReactNode } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'
import { ArrowLeft, CheckCircle2, RefreshCw, XCircle } from 'lucide-react'
import {
  auditApplication,
  getApplicationById,
  type ApiApplicationDTO,
} from '@/api/open-api/application'
import { getStoredUserInfo } from '@/auth/tokens'
import { useAdminStore } from '@/stores/useAdminStore'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { Label } from '@/components/ui/Label'
import { Textarea } from '@/components/ui/Textarea'
import { RadioGroup, RadioGroupItem } from '@/components/ui/RadioGroup'

const statusMeta: Record<string, { label: string; variant: 'success' | 'warning' | 'destructive' | 'secondary' | 'outline' }> = {
  pending: { label: '待审核', variant: 'warning' },
  approved: { label: '已通过', variant: 'success' },
  rejected: { label: '已拒绝', variant: 'destructive' },
  suspended: { label: '已暂停', variant: 'secondary' },
}

const appTypeLabel: Record<string, string> = {
  internal: '内部应用',
  external: '外部应用',
  partner: '合作伙伴应用',
}

const formatDateTime = (value?: string) => (value ? value.replace('T', ' ').slice(0, 19) : '-')

function InfoItem({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="rounded-lg border p-3">
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className="mt-1 break-all text-sm">{value}</div>
    </div>
  )
}

export default function AdminApiApplicationAuditPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const idParam = searchParams.get('id') || ''
  const isAudit = searchParams.get('action') === 'audit'
  const applicationId = Number(idParam)

  const [loading, setLoading] = useState(false)
  const [detail, setDetail] = useState<ApiApplicationDTO | null>(null)
  const [auditStatus, setAuditStatus] = useState<'approved' | 'rejected'>('approved')
  const [auditRemark, setAuditRemark] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [tick, setTick] = useState(0)

  const loadData = useCallback(async () => {
    if (!applicationId || Number.isNaN(applicationId)) {
      toast.error('应用 ID 无效')
      setDetail(null)
      return
    }
    setLoading(true)
    try {
      const res = await getApplicationById(applicationId)
      setDetail(res || null)
    } catch {
      toast.error('获取应用详情失败')
      setDetail(null)
    } finally {
      setLoading(false)
    }
  }, [applicationId, tick])

  useEffect(() => {
    loadData()
  }, [loadData])

  const handleBack = () => navigate('/admin/api-management/applications')

  const handleSubmitAudit = async () => {
    if (!detail) return
    if (auditStatus === 'rejected' && !auditRemark.trim()) {
      toast.warning('请输入拒绝原因')
      return
    }
    const stored = getStoredUserInfo<{ id?: number }>('admin')
    const auditorId = Number(useAdminStore.getState().adminInfo?.id ?? stored?.id)
    if (!auditorId || Number.isNaN(auditorId)) {
      toast.error('无法获取当前管理员 ID，请重新登录')
      return
    }
    setSubmitting(true)
    try {
      const updated = await auditApplication(
        detail.id,
        { status: auditStatus, auditRemark: auditRemark.trim() || undefined },
        auditorId
      )
      if (updated) setDetail(updated)
      toast.success('审核完成')
      navigate('/admin/api-management/applications')
    } catch {
      toast.error('审核失败')
    } finally {
      setSubmitting(false)
    }
  }

  const canAudit = isAudit && detail?.status === 'pending'

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Button variant="outline" size="sm" onClick={handleBack}>
                <ArrowLeft className="mr-1 h-4 w-4" /> 返回
              </Button>
              <CardTitle className="text-lg">{isAudit ? '应用审核' : '应用详情'}</CardTitle>
            </div>
            <Button variant="outline" size="sm" onClick={() => setTick((t) => t + 1)}>
              <RefreshCw className="mr-1 h-4 w-4" /> 刷新
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="py-8 text-center text-muted-foreground">加载中...</div>
          ) : !detail ? (
            <div className="py-8 text-center text-muted-foreground">应用不存在</div>
          ) : (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
              <InfoItem label="应用 ID" value={detail.id} />
              <InfoItem label="应用名称" value={detail.name || '-'} />
              <InfoItem label="应用类型" value={appTypeLabel[detail.appType || ''] || detail.appType || '-'} />
              <InfoItem
                label="状态"
                value={
                  <Badge variant={statusMeta[detail.status]?.variant || 'outline'}>
                    {statusMeta[detail.status]?.label || detail.status || '-'}
                  </Badge>
                }
              />
              <InfoItem label="所有者 ID" value={detail.ownerId ?? '-'} />
              <InfoItem label="所有者类型" value={detail.ownerType || '-'} />
              <InfoItem label="联系人" value={detail.contactName || '-'} />
              <InfoItem label="联系邮箱" value={detail.contactEmail || '-'} />
              <InfoItem label="联系电话" value={detail.contactPhone || '-'} />
              <InfoItem label="回调地址" value={detail.callbackUrl || '-'} />
              <InfoItem label="官网" value={detail.website || '-'} />
              <InfoItem label="创建时间" value={formatDateTime(detail.createdAt)} />
              <InfoItem label="更新时间" value={formatDateTime(detail.updatedAt)} />
              <InfoItem label="审核人 ID" value={detail.auditorId ?? '-'} />
              <InfoItem label="审核时间" value={formatDateTime(detail.auditedAt)} />
              <InfoItem label="审核意见" value={detail.auditRemark || '-'} />
              <div className="rounded-lg border p-3 md:col-span-2 lg:col-span-3">
                <div className="text-xs text-muted-foreground">应用描述</div>
                <div className="mt-1 whitespace-pre-wrap break-all text-sm">
                  {detail.description || '-'}
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {canAudit ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">审核操作</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>审核结果</Label>
              <RadioGroup
                value={auditStatus}
                onValueChange={(v) => setAuditStatus(v as 'approved' | 'rejected')}
                className="flex items-center gap-6"
              >
                <RadioGroupItem value="approved">
                  <CheckCircle2 className="h-4 w-4 text-green-600" /> 通过
                </RadioGroupItem>
                <RadioGroupItem value="rejected">
                  <XCircle className="h-4 w-4 text-red-600" /> 拒绝
                </RadioGroupItem>
              </RadioGroup>
            </div>
            <div className="space-y-2">
              <Label htmlFor="audit-remark">
                审核意见{auditStatus === 'rejected' ? '（拒绝时必填）' : ''}
              </Label>
              <Textarea
                id="audit-remark"
                rows={4}
                value={auditRemark}
                onChange={(e) => setAuditRemark(e.target.value)}
                placeholder="请输入审核意见"
              />
            </div>
            <div className="flex gap-2">
              <Button onClick={handleSubmitAudit} disabled={submitting}>
                {submitting ? '提交中...' : '提交审核'}
              </Button>
              <Button variant="outline" onClick={handleBack}>
                取消
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : null}
    </div>
  )
}

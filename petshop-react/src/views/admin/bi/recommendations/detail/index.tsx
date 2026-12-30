import { useCallback, useEffect, useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'
import { ArrowLeft, CheckCircle2, MessageSquare } from 'lucide-react'
import {
  adoptRecommendation,
  getRecommendationDetail,
  submitRecommendationFeedback,
} from '@/api/bi/recommendations'
import type { Recommendation } from '@/api/bi/recommendations'
import { formatDateTime, StatusBadge } from '../../components/utils'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import { Textarea } from '@/components/ui/Textarea'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/Dialog'

const typeLabels: Record<string, string> = {
  operational: '运营建议',
  marketing: '营销建议',
  product_optimization: '商品优化',
  shop_management: '门店管理',
}

const statusLabels: Record<string, string> = {
  pending: '待处理',
  adopted: '已采纳',
  rejected: '已拒绝',
  expired: '已过期',
}

export default function BiRecommendationDetailPage() {
  const navigate = useNavigate()
  const params = useParams()
  const [searchParams] = useSearchParams()
  const rawId = params.id || searchParams.get('id') || ''
  const recommendationId = rawId ? Number(rawId) : NaN

  const [loading, setLoading] = useState(false)
  const [detail, setDetail] = useState<Recommendation | null>(null)
  const [tick, setTick] = useState(0)

  const [adoptOpen, setAdoptOpen] = useState(false)
  const [adoptedBy, setAdoptedBy] = useState('管理员')
  const [adopting, setAdopting] = useState(false)

  const [feedbackOpen, setFeedbackOpen] = useState(false)
  const [feedback, setFeedback] = useState('')
  const [submittingFeedback, setSubmittingFeedback] = useState(false)

  const loadData = useCallback(async () => {
    if (!Number.isFinite(recommendationId)) {
      setDetail(null)
      return
    }
    setLoading(true)
    try {
      const res: any = await getRecommendationDetail(recommendationId)
      setDetail(res || null)
    } catch {
      toast.error('加载建议详情失败')
      setDetail(null)
    } finally {
      setLoading(false)
    }
  }, [recommendationId, tick])

  useEffect(() => {
    loadData()
  }, [loadData])

  const handleAdopt = async () => {
    if (!Number.isFinite(recommendationId)) return
    const by = adoptedBy.trim() || '管理员'
    setAdopting(true)
    try {
      await adoptRecommendation(recommendationId, by)
      toast.success('已采纳该建议')
      setAdoptOpen(false)
      setTick((t) => t + 1)
    } catch {
      toast.error('采纳失败')
    } finally {
      setAdopting(false)
    }
  }

  const handleFeedback = async () => {
    if (!Number.isFinite(recommendationId)) return
    const content = feedback.trim()
    if (!content) {
      toast.warning('请输入反馈内容')
      return
    }
    setSubmittingFeedback(true)
    try {
      await submitRecommendationFeedback(recommendationId, content)
      toast.success('反馈已提交')
      setFeedbackOpen(false)
      setFeedback('')
      setTick((t) => t + 1)
    } catch {
      toast.error('提交反馈失败')
    } finally {
      setSubmittingFeedback(false)
    }
  }

  const fields: Array<{ label: string; value: any; span?: boolean }> = detail
    ? [
        { label: '标题', value: detail.title || '-' },
        { label: '建议编号', value: detail.recommendationCode || '-' },
        { label: '推荐类型', value: typeLabels[detail.recommendationType || ''] || detail.recommendationType || '-' },
        { label: '业务域', value: detail.businessDomain || '-' },
        { label: '优先级', value: detail.priorityLevel || detail.priority || '-' },
        { label: '预期影响', value: detail.expectedImpact || '-' },
        { label: '实施难度', value: detail.implementationDifficulty || '-' },
        { label: '状态', value: detail.status || '-' },
        { label: '采纳人', value: detail.adoptedBy || '-' },
        { label: '采纳时间', value: formatDateTime(detail.adoptedAt) },
        { label: '反馈', value: detail.feedback || '-', span: true },
        { label: '反馈时间', value: formatDateTime(detail.feedbackAt) },
        { label: '生成时间', value: formatDateTime(detail.generatedAt) },
        { label: '内容', value: detail.content || '-', span: true },
        { label: '建议', value: detail.suggestion || '-', span: true },
        { label: '关联数据', value: detail.relatedData || '-', span: true },
      ]
    : []

  return (
    <div className="bi-recommendation-detail space-y-6">
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <CardTitle>{detail?.title || '建议详情'}</CardTitle>
              {detail?.status && <StatusBadge value={statusLabels[detail.status] || detail.status} />}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button variant="outline" disabled={!detail} onClick={() => setAdoptOpen(true)}>
                <CheckCircle2 className="mr-2 h-4 w-4" /> 采纳建议
              </Button>
              <Button variant="outline" disabled={!detail} onClick={() => setFeedbackOpen(true)}>
                <MessageSquare className="mr-2 h-4 w-4" /> 提交反馈
              </Button>
              <Button variant="outline" onClick={() => navigate('/admin/bi/recommendations')}>
                <ArrowLeft className="mr-2 h-4 w-4" /> 返回列表
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="py-8 text-center text-muted-foreground">加载中...</div>
          ) : !detail ? (
            <div className="py-8 text-center text-muted-foreground">暂无数据</div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {fields.map((f) => (
                <div key={f.label} className={`rounded-lg border p-3 ${f.span ? 'md:col-span-2' : ''}`}>
                  <div className="text-xs text-muted-foreground">{f.label}</div>
                  <div className="mt-1 break-all whitespace-pre-wrap text-sm">{f.value}</div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={adoptOpen} onOpenChange={setAdoptOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>采纳建议</DialogTitle>
          </DialogHeader>
          <div className="space-y-2">
            <Label>采纳人</Label>
            <Input value={adoptedBy} onChange={(e) => setAdoptedBy(e.target.value)} placeholder="请输入采纳人" />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAdoptOpen(false)}>
              取消
            </Button>
            <Button onClick={handleAdopt} disabled={adopting}>
              {adopting ? '提交中...' : '确认采纳'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={feedbackOpen} onOpenChange={setFeedbackOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>提交反馈</DialogTitle>
          </DialogHeader>
          <div className="space-y-2">
            <Label>反馈内容</Label>
            <Textarea value={feedback} onChange={(e) => setFeedback(e.target.value)} placeholder="请输入反馈内容" />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setFeedbackOpen(false)}>
              取消
            </Button>
            <Button onClick={handleFeedback} disabled={submittingFeedback}>
              {submittingFeedback ? '提交中...' : '提交反馈'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

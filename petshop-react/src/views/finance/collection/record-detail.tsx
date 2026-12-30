import { useCallback, useEffect, useState, type ReactNode } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { toast } from 'sonner'
import { ArrowLeft, Bell, Calendar, Edit, User } from 'lucide-react'
import {
  COLLECTION_STATUS,
  assignCollector,
  getLoanTypeLabel,
  getMethodLabel,
  getRecordById,
  getStatusColor,
  getStatusLabel,
  sendReminder,
  setPromisedPaymentDate,
  updateStatus,
  type CollectionRecord,
} from '@/api/finance/collection'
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

const formatAmount = (amount: number) => Number(amount || 0).toFixed(2)
const formatDate = (date?: string | null) => {
  if (!date) return '-'
  const d = new Date(date)
  return Number.isNaN(d.getTime()) ? date : d.toLocaleDateString('zh-CN')
}
const formatDateTime = (dateTime?: string) => {
  if (!dateTime) return '-'
  const d = new Date(dateTime)
  return Number.isNaN(d.getTime()) ? dateTime : d.toLocaleString('zh-CN', { hour12: false })
}

const InfoRow = ({ label, value }: { label: string; value: ReactNode }) => (
  <div className="flex rounded-md border">
    <div className="w-32 border-r bg-muted px-4 py-3 text-sm text-muted-foreground">{label}</div>
    <div className="flex-1 px-4 py-3 text-sm">{value}</div>
  </div>
)

export function RecordDetail() {
  const navigate = useNavigate()
  const params = useParams<{ id: string }>()
  const recordId = params.id ? Number(params.id) : 0

  const [loading, setLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [reminderLoading, setReminderLoading] = useState(false)
  const [record, setRecord] = useState<CollectionRecord | null>(null)

  const [statusOpen, setStatusOpen] = useState(false)
  const [statusForm, setStatusForm] = useState({ status: '', note: '' })

  const [promisedOpen, setPromisedOpen] = useState(false)
  const [promisedDate, setPromisedDate] = useState('')

  const [collectorOpen, setCollectorOpen] = useState(false)
  const [collectorId, setCollectorId] = useState(0)

  const loadRecord = useCallback(async () => {
    if (!recordId) return
    setLoading(true)
    try {
      const res = await getRecordById(recordId)
      setRecord(res)
    } catch {
      toast.error('加载催收记录失败')
      setRecord(null)
    } finally {
      setLoading(false)
    }
  }, [recordId])

  useEffect(() => {
    loadRecord()
  }, [loadRecord])

  const handleUpdateStatus = () => {
    if (!record) return
    setStatusForm({ status: record.collectionStatus, note: '' })
    setStatusOpen(true)
  }

  const handleSubmitStatus = async () => {
    if (!record) return
    if (!statusForm.status) {
      toast.warning('请选择催收状态')
      return
    }
    setSubmitting(true)
    try {
      await updateStatus(record.id, statusForm.status, statusForm.note || undefined)
      toast.success('状态更新成功')
      setStatusOpen(false)
      await loadRecord()
    } catch {
      toast.error('更新状态失败')
    } finally {
      setSubmitting(false)
    }
  }

  const handleSetPromisedDate = () => {
    if (!record) return
    setPromisedDate(record.promisedPaymentDate ? String(record.promisedPaymentDate).slice(0, 10) : '')
    setPromisedOpen(true)
  }

  const handleSubmitPromisedDate = async () => {
    if (!record) return
    if (!promisedDate) {
      toast.warning('请选择承诺还款日期')
      return
    }
    setSubmitting(true)
    try {
      await setPromisedPaymentDate(record.id, promisedDate)
      toast.success('承诺还款日设置成功')
      setPromisedOpen(false)
      await loadRecord()
    } catch {
      toast.error('设置承诺还款日失败')
    } finally {
      setSubmitting(false)
    }
  }

  const handleAssignCollector = () => {
    if (!record) return
    setCollectorId(Number(record.collectorId || 0))
    setCollectorOpen(true)
  }

  const handleSubmitCollector = async () => {
    if (!record) return
    if (!collectorId) {
      toast.warning('请输入催收员ID')
      return
    }
    setSubmitting(true)
    try {
      await assignCollector(record.id, collectorId)
      toast.success('催收员分配成功')
      setCollectorOpen(false)
      await loadRecord()
    } catch {
      toast.error('分配催收员失败')
    } finally {
      setSubmitting(false)
    }
  }

  const handleSendReminder = async () => {
    if (!record) return
    setReminderLoading(true)
    try {
      const success = await sendReminder(record.id)
      if (success) {
        toast.success('提醒发送成功')
      } else {
        toast.error('提醒发送失败')
      }
    } catch {
      toast.error('发送提醒失败')
    } finally {
      setReminderLoading(false)
    }
  }

  const goBack = () => {
    navigate('/admin/finance/collection')
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>催收记录详情</CardTitle>
            <Button variant="outline" onClick={goBack}>
              <ArrowLeft className="mr-2 h-4 w-4" /> 返回
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="py-10 text-center text-muted-foreground">加载中...</div>
          ) : !record ? (
            <div className="py-10 text-center text-muted-foreground">催收记录不存在</div>
          ) : (
            <div className="space-y-6">
              <div className="flex flex-wrap justify-around gap-4 py-4">
                <div className="text-center">
                  <div className="mb-2 text-sm text-muted-foreground">催收状态</div>
                  <Badge
                    className="px-3 py-1 text-base"
                    style={{ backgroundColor: getStatusColor(record.collectionStatus), color: '#fff' }}
                  >
                    {getStatusLabel(record.collectionStatus)}
                  </Badge>
                </div>
                <div className="text-center">
                  <div className="mb-2 text-sm text-muted-foreground">逾期金额</div>
                  <div className="text-3xl font-bold text-red-500">¥{formatAmount(record.overdueAmount)}</div>
                </div>
                <div className="text-center">
                  <div className="mb-2 text-sm text-muted-foreground">逾期天数</div>
                  <Badge
                    className="px-3 py-1 text-base"
                    variant={
                      record.overdueDays <= 30 ? 'default' : record.overdueDays <= 60 ? 'secondary' : 'destructive'
                    }
                  >
                    {record.overdueDays} 天
                  </Badge>
                </div>
              </div>

              <div>
                <h3 className="mb-4 text-base font-medium">基本信息</h3>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <InfoRow label="记录ID" value={record.id} />
                  <InfoRow label="贷款类型" value={getLoanTypeLabel(record.loanType)} />
                  <InfoRow label="贷款ID" value={record.loanId} />
                  <InfoRow label="用户ID" value={record.userId} />
                  <InfoRow label="商家ID" value={record.merchantId} />
                  <InfoRow label="催收员ID" value={record.collectorId ?? '-'} />
                  <InfoRow label="催收方式" value={getMethodLabel(record.collectionMethod)} />
                  <InfoRow label="承诺还款日" value={formatDate(record.promisedPaymentDate)} />
                  <InfoRow label="创建时间" value={formatDateTime(record.createdAt)} />
                  <InfoRow label="更新时间" value={formatDateTime(record.updatedAt)} />
                </div>
              </div>

              <div>
                <h3 className="mb-4 text-base font-medium">催收备注</h3>
                <div className="min-h-[60px] whitespace-pre-wrap break-all rounded-md bg-muted p-4 text-sm">
                  {record.collectionNote || '暂无备注'}
                </div>
              </div>

              <div>
                <h3 className="mb-4 text-base font-medium">操作</h3>
                <div className="flex flex-wrap gap-3">
                  <Button onClick={handleUpdateStatus}>
                    <Edit className="mr-2 h-4 w-4" /> 更新状态
                  </Button>
                  <Button variant="secondary" onClick={handleSetPromisedDate}>
                    <Calendar className="mr-2 h-4 w-4" /> 设置承诺还款日
                  </Button>
                  <Button variant="outline" onClick={handleAssignCollector}>
                    <User className="mr-2 h-4 w-4" /> 分配催收员
                  </Button>
                  <Button variant="secondary" onClick={handleSendReminder} disabled={reminderLoading}>
                    <Bell className="mr-2 h-4 w-4" /> {reminderLoading ? '发送中...' : '发送提醒'}
                  </Button>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={statusOpen} onOpenChange={setStatusOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>更新催收状态</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>催收状态</Label>
              <Select value={statusForm.status} onValueChange={(v) => setStatusForm({ ...statusForm, status: v })}>
                <SelectTrigger>
                  <SelectValue placeholder="请选择" />
                </SelectTrigger>
                <SelectContent>
                  {COLLECTION_STATUS.map((item) => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>备注</Label>
              <Textarea
                value={statusForm.note}
                onChange={(e) => setStatusForm({ ...statusForm, note: e.target.value })}
                placeholder="请输入备注"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setStatusOpen(false)}>
              取消
            </Button>
            <Button onClick={handleSubmitStatus} disabled={submitting}>
              {submitting ? '保存中...' : '确定'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={promisedOpen} onOpenChange={setPromisedOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>设置承诺还款日</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>承诺还款日期</Label>
              <Input type="date" value={promisedDate} onChange={(e) => setPromisedDate(e.target.value)} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setPromisedOpen(false)}>
              取消
            </Button>
            <Button onClick={handleSubmitPromisedDate} disabled={submitting}>
              {submitting ? '保存中...' : '确定'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={collectorOpen} onOpenChange={setCollectorOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>分配催收员</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>催收员ID</Label>
              <Input
                type="number"
                placeholder="请输入催收员ID"
                value={collectorId}
                onChange={(e) => setCollectorId(Number(e.target.value))}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCollectorOpen(false)}>
              取消
            </Button>
            <Button onClick={handleSubmitCollector} disabled={submitting}>
              {submitting ? '保存中...' : '确定'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default RecordDetail

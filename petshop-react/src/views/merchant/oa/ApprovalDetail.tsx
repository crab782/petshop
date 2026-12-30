import { useState, useEffect, useCallback } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import { ArrowLeft, Check, X, FileText } from 'lucide-react'
import { getApprovalDetail, approve as approveApproval, getApprovalRecords, type Approval, type ApprovalRecord } from '@/api/merchant/oa/approval'
import { toast } from 'sonner'

const typeNames: Record<string, string> = {
  leave: '请假审批',
  expense: '费用报销',
  purchase: '采购申请',
  contract: '合同审批',
  overtime: '加班申请',
  trip: '出差申请',
  other: '其他'
}

const statusMap: Record<string, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
  pending: { label: '待审批', variant: 'outline' },
  processing: { label: '审批中', variant: 'default' },
  approved: { label: '已通过', variant: 'secondary' },
  rejected: { label: '已拒绝', variant: 'destructive' },
  withdrawn: { label: '已撤回', variant: 'outline' }
}

const ApprovalDetail = () => {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const [loading, setLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [approval, setApproval] = useState<Approval | null>(null)
  const [records, setRecords] = useState<ApprovalRecord[]>([])
  const [opinion, setOpinion] = useState('')

  const id = searchParams.get('id')

  const loadDetail = useCallback(async () => {
    if (!id) {
      toast.error('审批 ID 不能为空')
      navigate(-1)
      return
    }

    setLoading(true)
    try {
      const data = await getApprovalDetail(Number(id))
      setApproval(data)
    } catch (error) {
      console.error('获取审批详情失败:', error)
      toast.error('获取审批详情失败')
    } finally {
      setLoading(false)
    }
  }, [id, navigate])

  const loadRecords = useCallback(async () => {
    if (!id) return

    try {
      const data = await getApprovalRecords(Number(id))
      setRecords(data || [])
    } catch (error) {
      console.error('获取审批记录失败:', error)
    }
  }, [id])

  useEffect(() => {
    void loadDetail()
    void loadRecords()
  }, [loadDetail, loadRecords])

  const handleApprove = async (approved: boolean) => {
    if (!approval) return

    setSubmitting(true)
    try {
      if (approved) {
        await approveApproval(approval.id, opinion ? { opinion } : undefined)
        toast.success('审批通过')
      } else {
        const { reject } = await import('@/api/merchant/oa/approval')
        await reject(approval.id, opinion ? { opinion } : undefined)
        toast.success('已拒绝')
      }
      void loadDetail()
      void loadRecords()
      setOpinion('')
    } catch (error: any) {
      console.error('审批操作失败:', error)
      toast.error(error.message || '审批操作失败')
    } finally {
      setSubmitting(false)
    }
  }

  const goBack = () => {
    navigate(-1)
  }

  const formatDate = (date: string) => {
    return new Date(date).toLocaleString('zh-CN')
  }

  if (loading) {
    return (
      <div className="p-6 max-w-4xl mx-auto">
        <Card>
          <CardContent className="py-12 flex justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (!approval) {
    return (
      <div className="p-6 max-w-4xl mx-auto">
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            未找到审批信息
          </CardContent>
        </Card>
      </div>
    )
  }

  const statusInfo = statusMap[approval.status] || { label: approval.status, variant: 'default' as const }

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <Card>
        <CardHeader>
          <div className="flex items-center gap-4">
            <Button variant="ghost" onClick={goBack} className="flex items-center gap-2">
              <ArrowLeft className="w-4 h-4" />
              返回
            </Button>
            <h2 className="text-xl font-semibold flex-1">审批详情</h2>
          </div>
        </CardHeader>
        <CardContent className="space-y-8">
          {/* 基本信息 */}
          <div>
            <CardTitle className="text-lg font-semibold mb-4 flex items-center gap-2 border-l-4 border-blue-500 pl-3">
              基本信息
            </CardTitle>
            <div className="rounded-lg border overflow-hidden">
              <div className="grid grid-cols-2">
                <div className="flex border-b border-r p-3 bg-muted/50">
                  <span className="font-medium w-24">审批 ID</span>
                  <span>{approval.id}</span>
                </div>
                <div className="flex border-b p-3 bg-muted/50">
                  <span className="font-medium w-24">审批类型</span>
                  <span>{typeNames[approval.type] || approval.type}</span>
                </div>
                <div className="flex border-b border-r p-3 col-span-2">
                  <span className="font-medium w-24">审批名称</span>
                  <span className="flex-1">{approval.name}</span>
                </div>
                <div className="flex border-b border-r p-3">
                  <span className="font-medium w-24">申请人</span>
                  <span>{approval.applicantName}</span>
                </div>
                <div className="flex border-b p-3">
                  <span className="font-medium w-24">状态</span>
                  <Badge variant={statusInfo.variant}>{statusInfo.label}</Badge>
                </div>
                <div className="flex border-b border-r p-3 col-span-2">
                  <span className="font-medium w-24">申请原因</span>
                  <span className="flex-1">{approval.reason}</span>
                </div>
                <div className="flex border-b border-r p-3">
                  <span className="font-medium w-24">创建时间</span>
                  <span>{formatDate(approval.createdAt)}</span>
                </div>
                <div className="flex border-b p-3">
                  <span className="font-medium w-24">更新时间</span>
                  <span>{formatDate(approval.updatedAt)}</span>
                </div>
                {approval.attachments && approval.attachments.length > 0 && (
                  <div className="flex p-3 col-span-2">
                    <span className="font-medium w-24">附件</span>
                    <div className="flex gap-2 flex-wrap">
                      {approval.attachments.map((file, index) => (
                        <Badge key={index} variant="outline" className="text-xs">
                          <FileText className="w-3 h-3 mr-1" />
                          {file}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* 审批进度 */}
          <div>
            <CardTitle className="text-lg font-semibold mb-4 flex items-center gap-2 border-l-4 border-blue-500 pl-3">
              审批进度
            </CardTitle>
            <div className="flex items-center gap-2 justify-between p-4 bg-muted rounded-lg overflow-x-auto">
              {records.map((record, index) => (
                <div key={index} className="flex flex-col items-center flex-1 min-w-[80px]">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center mb-2 ${
                      record.action === 'approve'
                        ? 'bg-green-500 text-white'
                        : record.action === 'reject'
                        ? 'bg-red-500 text-white'
                        : 'bg-blue-500 text-white'
                    }`}
                  >
                    {record.action === 'approve' ? (
                      <Check className="w-4 h-4" />
                    ) : record.action === 'reject' ? (
                      <X className="w-4 h-4" />
                    ) : (
                      <span className="text-sm">{index + 1}</span>
                    )}
                  </div>
                  <div className="text-xs text-center">
                    <div className="font-medium">{record.operatorName || '待审批'}</div>
                    <div className="text-muted-foreground">
                      {record.operatedAt ? formatDate(record.operatedAt) : '待处理'}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 审批意见 */}
          {approval.status === 'processing' && (
            <div>
              <CardTitle className="text-lg font-semibold mb-4 flex items-center gap-2 border-l-4 border-blue-500 pl-3">
                审批意见
              </CardTitle>
              <div className="space-y-3">
                <div>
                  <Label>审批意见</Label>
                  <textarea
                    value={opinion}
                    onChange={(e) => setOpinion(e.target.value)}
                    className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm min-h-[100px] focus:outline-none focus:ring-2 focus:ring-ring mt-2"
                    placeholder="请输入审批意见（可选）"
                  />
                </div>
                <div className="flex gap-3">
                  <Button
                    onClick={() => handleApprove(true)}
                    disabled={submitting}
                    className="flex items-center gap-2 bg-green-600 hover:bg-green-700"
                  >
                    <Check className="w-4 h-4" />
                    通过
                  </Button>
                  <Button
                    onClick={() => handleApprove(false)}
                    disabled={submitting}
                    variant="destructive"
                    className="flex items-center gap-2"
                  >
                    <X className="w-4 h-4" />
                    拒绝
                  </Button>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

export default ApprovalDetail

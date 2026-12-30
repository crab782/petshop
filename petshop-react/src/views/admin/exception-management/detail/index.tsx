import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { toast } from 'sonner'
import {
  ArrowLeft,
  AlertTriangle,
  Briefcase,
  Database,
  Shield,
  Gauge,
  HelpCircle,
  Info,
  FileText,
  Code,
  Link2,
  Wrench,
  History,
  Play,
  CheckCircle,
  XCircle,
  Loader2,
  Paperclip
} from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import {
  getExceptionDetail,
  handleException,
  getExceptionHandlingHistory,
  type ExceptionRecord,
  type ExceptionHandlingRecord
} from '@/api/exceptionManagement'

type BadgeVariant = 'default' | 'secondary' | 'destructive' | 'outline' | 'success' | 'warning'

const exceptionTypeMap: Record<string, { label: string; variant: BadgeVariant; icon: any }> = {
  system: { label: '系统异常', variant: 'destructive', icon: AlertTriangle },
  business: { label: '业务异常', variant: 'warning', icon: Briefcase },
  data: { label: '数据异常', variant: 'secondary', icon: Database },
  security: { label: '安全异常', variant: 'destructive', icon: Shield },
  performance: { label: '性能异常', variant: 'warning', icon: Gauge },
  other: { label: '其他异常', variant: 'secondary', icon: HelpCircle }
}

const exceptionLevelMap: Record<string, { label: string; variant: BadgeVariant }> = {
  critical: { label: '严重', variant: 'destructive' },
  major: { label: '主要', variant: 'warning' },
  minor: { label: '次要', variant: 'secondary' },
  warning: { label: '警告', variant: 'warning' },
  info: { label: '提示', variant: 'secondary' }
}

const exceptionStatusMap: Record<string, { label: string; variant: BadgeVariant }> = {
  pending: { label: '待处理', variant: 'warning' },
  processing: { label: '处理中', variant: 'default' },
  resolved: { label: '已解决', variant: 'success' },
  ignored: { label: '已忽略', variant: 'secondary' },
  escalated: { label: '已升级', variant: 'destructive' }
}

const getActionVariant = (action: string): BadgeVariant => {
  const actionMap: Record<string, BadgeVariant> = {
    assign: 'default',
    process: 'success',
    resolve: 'success',
    ignore: 'secondary',
    escalate: 'destructive',
    comment: 'warning'
  }
  return actionMap[action] || 'secondary'
}

const formatDate = (dateString?: string) => (dateString ? new Date(dateString).toLocaleString('zh-CN') : '-')

const formatMetadata = (metadata?: string) => {
  if (!metadata) return ''
  try {
    return JSON.stringify(JSON.parse(metadata), null, 2)
  } catch {
    return metadata
  }
}

const ExceptionDetail = () => {
  const navigate = useNavigate()
  const { id } = useParams<{ id: string }>()
  const exceptionId = Number(id)
  const hasValidId = Number.isFinite(exceptionId) && exceptionId > 0
  const [loading, setLoading] = useState(false)
  const [exception, setException] = useState<ExceptionRecord | null>(null)
  const [handlingHistory, setHandlingHistory] = useState<ExceptionHandlingRecord[]>([])
  const [comment, setComment] = useState('')
  const [processing, setProcessing] = useState(false)

  const fetchHandlingHistory = async () => {
    if (!hasValidId) return
    try {
      const res = await getExceptionHandlingHistory(exceptionId)
      setHandlingHistory(res || [])
    } catch (error) {
      console.error('Error fetching handling history:', error)
    }
  }

  const fetchExceptionDetail = async () => {
    if (!hasValidId) {
      setException(null)
      setLoading(false)
      return
    }
    setLoading(true)
    try {
      const res: any = await getExceptionDetail(exceptionId)
      setException(res?.code === 200 ? res.data : res)
    } catch (error) {
      toast.error('获取异常详情失败')
      console.error('Error fetching exception detail:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (!hasValidId) {
      setException(null)
      setHandlingHistory([])
      setLoading(false)
      return
    }
    fetchExceptionDetail()
    fetchHandlingHistory()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [exceptionId, hasValidId])

  const submitAction = async (action: 'process' | 'resolve' | 'ignore', warningText: string, successText: string, failText: string) => {
    if (!comment.trim()) {
      toast.warning(warningText)
      return
    }
    setProcessing(true)
    try {
      await handleException(exceptionId, { action, comment })
      toast.success(successText)
      setComment('')
      await fetchExceptionDetail()
      await fetchHandlingHistory()
    } catch {
      toast.error(failText)
    } finally {
      setProcessing(false)
    }
  }

  const handleProcess = () => submitAction('process', '请输入处理说明', '处理成功', '处理失败')
  const handleResolve = () => submitAction('resolve', '请输入解决方案', '解决成功', '解决失败')
  const handleIgnore = () => submitAction('ignore', '请输入忽略原因', '忽略成功', '忽略失败')

  const handleBack = () => navigate({ pathname: '/admin/exceptions' })

  const TypeIcon = exceptionTypeMap[exception?.type || '']?.icon

  return (
    <div className="exception-detail-page space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={handleBack}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div className="flex items-center gap-4">
          <h1 className="text-xl font-bold">异常详情</h1>
          {exception && (
            <Badge variant={exceptionStatusMap[exception.status]?.variant} className="text-sm px-3 py-1">
              {exceptionStatusMap[exception.status]?.label}
            </Badge>
          )}
        </div>
      </div>

      <div className="relative">
        {loading && (
          <div className="absolute inset-0 bg-background/50 flex items-center justify-center z-10 rounded-lg">
            <div className="flex items-center gap-2">
              <Loader2 className="h-4 w-4 animate-spin" />
              <span className="text-sm text-muted-foreground">加载中...</span>
            </div>
          </div>
        )}

        {exception && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="rounded-lg border bg-card text-card-foreground shadow-sm">
                <div className="flex items-center gap-2 p-6 pb-2">
                  <Info className="h-5 w-5 text-primary" />
                  <h3 className="text-lg font-semibold">基本信息</h3>
                </div>
                <div className="p-6 pt-2">
                  <dl className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <dt className="text-sm text-muted-foreground">异常 ID</dt>
                      <dd className="font-medium">{exception.id}</dd>
                    </div>
                    <div className="space-y-1">
                      <dt className="text-sm text-muted-foreground">异常标题</dt>
                      <dd className="font-medium">{exception.title}</dd>
                    </div>
                    <div className="space-y-1">
                      <dt className="text-sm text-muted-foreground">异常类型</dt>
                      <dd>
                        <Badge variant={exceptionTypeMap[exception.type]?.variant}>
                          {TypeIcon && <TypeIcon className="h-3 w-3 mr-1" />}
                          {exceptionTypeMap[exception.type]?.label}
                        </Badge>
                      </dd>
                    </div>
                    <div className="space-y-1">
                      <dt className="text-sm text-muted-foreground">异常级别</dt>
                      <dd>
                        <Badge variant={exceptionLevelMap[exception.level]?.variant}>
                          {exceptionLevelMap[exception.level]?.label}
                        </Badge>
                      </dd>
                    </div>
                    <div className="space-y-1">
                      <dt className="text-sm text-muted-foreground">异常状态</dt>
                      <dd>
                        <Badge variant={exceptionStatusMap[exception.status]?.variant}>
                          {exceptionStatusMap[exception.status]?.label}
                        </Badge>
                      </dd>
                    </div>
                    <div className="space-y-1">
                      <dt className="text-sm text-muted-foreground">所属模块</dt>
                      <dd className="font-medium">{exception.module}</dd>
                    </div>
                    <div className="space-y-1">
                      <dt className="text-sm text-muted-foreground">错误码</dt>
                      <dd className="font-medium">{exception.errorCode || '-'}</dd>
                    </div>
                    <div className="space-y-1">
                      <dt className="text-sm text-muted-foreground">Request ID</dt>
                      <dd className="font-medium font-mono text-sm">{exception.requestId || '-'}</dd>
                    </div>
                  </dl>
                </div>
              </div>

              <div className="rounded-lg border bg-card text-card-foreground shadow-sm">
                <div className="flex items-center gap-2 p-6 pb-2">
                  <FileText className="h-5 w-5 text-primary" />
                  <h3 className="text-lg font-semibold">异常描述</h3>
                </div>
                <div className="p-6 pt-2">
                  <p className="text-sm leading-relaxed bg-muted/50 p-4 rounded-lg">{exception.description}</p>
                </div>
              </div>

              {exception.stackTrace && (
                <div className="rounded-lg border bg-card text-card-foreground shadow-sm">
                  <div className="flex items-center gap-2 p-6 pb-2">
                    <Code className="h-5 w-5 text-primary" />
                    <h3 className="text-lg font-semibold">堆栈跟踪</h3>
                  </div>
                  <div className="p-6 pt-2">
                    <pre className="bg-[#282c34] text-[#abb2bf] p-4 rounded-lg font-mono text-xs leading-relaxed overflow-x-auto max-h-[400px] overflow-y-auto">
                      {exception.stackTrace}
                    </pre>
                  </div>
                </div>
              )}

              <div className="rounded-lg border bg-card text-card-foreground shadow-sm">
                <div className="flex items-center gap-2 p-6 pb-2">
                  <Link2 className="h-5 w-5 text-primary" />
                  <h3 className="text-lg font-semibold">关联信息</h3>
                </div>
                <div className="p-6 pt-2">
                  <dl className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <dt className="text-sm text-muted-foreground">用户</dt>
                      <dd className="font-medium">
                        {exception.userName || exception.userId
                          ? `${exception.userName || '未知用户'} (${exception.userId})`
                          : '-'}
                      </dd>
                    </div>
                    <div className="space-y-1">
                      <dt className="text-sm text-muted-foreground">商家</dt>
                      <dd className="font-medium">
                        {exception.merchantName || exception.merchantId
                          ? `${exception.merchantName || '未知商家'} (${exception.merchantId})`
                          : '-'}
                      </dd>
                    </div>
                    <div className="space-y-1">
                      <dt className="text-sm text-muted-foreground">订单</dt>
                      <dd className="font-medium">
                        {exception.orderNo || exception.orderId
                          ? `${exception.orderNo || '未知订单'} (${exception.orderId})`
                          : '-'}
                      </dd>
                    </div>
                    <div className="space-y-1">
                      <dt className="text-sm text-muted-foreground">IP 地址</dt>
                      <dd className="font-medium font-mono text-sm">{exception.ipAddress || '-'}</dd>
                    </div>
                    <div className="space-y-1">
                      <dt className="text-sm text-muted-foreground">发生时间</dt>
                      <dd className="font-medium">{formatDate(exception.occurredAt)}</dd>
                    </div>
                    <div className="space-y-1">
                      <dt className="text-sm text-muted-foreground">创建时间</dt>
                      <dd className="font-medium">{formatDate(exception.createdAt)}</dd>
                    </div>
                  </dl>
                </div>
              </div>

              <div className="rounded-lg border bg-card text-card-foreground shadow-sm">
                <div className="flex items-center gap-2 p-6 pb-2">
                  <Wrench className="h-5 w-5 text-primary" />
                  <h3 className="text-lg font-semibold">处理信息</h3>
                </div>
                <div className="p-6 pt-2">
                  <dl className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <dt className="text-sm text-muted-foreground">当前处理人</dt>
                      <dd className="font-medium">
                        {exception.assignedToName || exception.assignedTo
                          ? `${exception.assignedToName || '未分配'} (${exception.assignedTo})`
                          : '未分配'}
                      </dd>
                    </div>
                    <div className="space-y-1">
                      <dt className="text-sm text-muted-foreground">分配时间</dt>
                      <dd className="font-medium">
                        {exception.assignedAt ? formatDate(exception.assignedAt) : '-'}
                      </dd>
                    </div>
                    <div className="space-y-1">
                      <dt className="text-sm text-muted-foreground">解决人</dt>
                      <dd className="font-medium">
                        {exception.resolvedByName || exception.resolvedBy
                          ? `${exception.resolvedByName || '未知'} (${exception.resolvedBy})`
                          : '-'}
                      </dd>
                    </div>
                    <div className="space-y-1">
                      <dt className="text-sm text-muted-foreground">解决时间</dt>
                      <dd className="font-medium">
                        {exception.resolvedAt ? formatDate(exception.resolvedAt) : '-'}
                      </dd>
                    </div>
                  </dl>
                </div>
              </div>

              {exception.metadata && (
                <div className="rounded-lg border bg-card text-card-foreground shadow-sm">
                  <div className="flex items-center gap-2 p-6 pb-2">
                    <Database className="h-5 w-5 text-primary" />
                    <h3 className="text-lg font-semibold">元数据</h3>
                  </div>
                  <div className="p-6 pt-2">
                    <pre className="bg-muted/50 p-4 rounded-lg font-mono text-xs leading-relaxed overflow-x-auto max-h-[400px] overflow-y-auto">
                      {formatMetadata(exception.metadata)}
                    </pre>
                  </div>
                </div>
              )}
            </div>

            {exception.status !== 'resolved' && (
              <div className="rounded-lg border bg-card text-card-foreground shadow-sm">
                <div className="flex items-center gap-2 p-6 pb-2">
                  <Wrench className="h-5 w-5 text-primary" />
                  <h3 className="text-lg font-semibold">处理操作</h3>
                </div>
                <div className="p-6 pt-2">
                  <div className="space-y-4">
                    <textarea
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      className="flex min-h-[100px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                      placeholder="请输入处理说明、解决方案或忽略原因..."
                      maxLength={2000}
                    />
                    <div className="flex justify-end gap-3">
                      {exception.status !== 'processing' && (
                        <Button loading={processing} onClick={handleProcess}>
                          <Play className="h-4 w-4 mr-2" />
                          开始处理
                        </Button>
                      )}
                      <Button
                        variant="outline"
                        className="bg-green-600 hover:bg-green-700 text-white"
                        loading={processing}
                        onClick={handleResolve}
                      >
                        <CheckCircle className="h-4 w-4 mr-2" />
                        确认解决
                      </Button>
                      {exception.status !== 'ignored' && (
                        <Button variant="outline" loading={processing} onClick={handleIgnore}>
                          <XCircle className="h-4 w-4 mr-2" />
                          忽略异常
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            <div className="rounded-lg border bg-card text-card-foreground shadow-sm">
              <div className="flex items-center gap-2 p-6 pb-2">
                <History className="h-5 w-5 text-primary" />
                <h3 className="text-lg font-semibold">处理历史</h3>
              </div>
              <div className="p-6 pt-2">
                {handlingHistory.length > 0 ? (
                  <div className="space-y-4">
                    {handlingHistory.map((record) => (
                      <div
                        key={record.id}
                        className="relative pl-6 pb-4 border-l-2 border-muted last:pb-0"
                      >
                        <div className="absolute -left-[9px] top-0 w-4 h-4 rounded-full bg-primary" />
                        <div className="bg-muted/30 rounded-lg p-4">
                          <div className="flex items-center justify-between mb-2">
                            <span className="font-medium">{record.handlerName}</span>
                            <Badge variant={getActionVariant(record.action)}>{record.action}</Badge>
                          </div>
                          {record.comment && (
                            <p className="text-sm text-muted-foreground mb-2">{record.comment}</p>
                          )}
                          {record.attachments && record.attachments.length > 0 && (
                            <div className="flex flex-wrap gap-2">
                              {record.attachments.map((attachment, index) => (
                                <Badge key={index} variant="outline" className="cursor-pointer">
                                  <Paperclip className="h-3 w-3 mr-1" />
                                  {attachment}
                                </Badge>
                              ))}
                            </div>
                          )}
                          <div className="text-xs text-muted-foreground mt-2">
                            {formatDate(record.handledAt)}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">暂无处理记录</div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default ExceptionDetail

import { useCallback, useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { toast } from 'sonner'
import {
  ArrowLeft,
  Info,
  FileText,
  Code,
  Link2,
  Wrench,
  History,
  CheckCircle,
  XCircle,
  ArrowUpCircle,
  UserPlus,
  Loader2,
} from 'lucide-react'
import {
  getExceptionDetail,
  getExceptionProgress,
  assignException,
  resolveException,
  closeException,
  escalateException,
  type ExceptionRecord,
  type ExceptionProcessRecord,
} from '@/api/exceptionManagement'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/Dialog'
import {
  formatDateTime,
  exceptionStatusLabel,
  exceptionStatusVariant,
  exceptionLevelLabel,
  exceptionLevelVariant,
  exceptionTypeLabel,
} from '../shared'

type ActionType = 'assign' | 'resolve' | 'close' | 'escalate'

const actionMeta: Record<ActionType, { title: string; confirm: string; placeholder: string }> = {
  assign: { title: '分配异常', confirm: '确认分配', placeholder: '请输入分配说明' },
  resolve: { title: '解决异常', confirm: '确认解决', placeholder: '请输入解决方案' },
  close: { title: '关闭异常', confirm: '确认关闭', placeholder: '请输入关闭说明' },
  escalate: { title: '升级异常', confirm: '确认升级', placeholder: '请输入升级原因' },
}

const operationLabelMap: Record<string, string> = {
  CREATE: '创建',
  UPDATE: '更新',
  ASSIGN: '分配',
  PROCESS: '处理',
  ESCALATE: '升级',
  RESOLVE: '解决',
  CLOSE: '关闭',
  COMMENT: '评论',
}

const formatJson = (value?: string) => {
  if (!value) return ''
  try {
    return JSON.stringify(JSON.parse(value), null, 2)
  } catch {
    return value
  }
}

export default function ExceptionDetailPage() {
  const navigate = useNavigate()
  const { id } = useParams<{ id: string }>()
  const exceptionId = Number(id)
  const hasValidId = Number.isFinite(exceptionId) && exceptionId > 0
  const [loading, setLoading] = useState(false)
  const [record, setRecord] = useState<ExceptionRecord | null>(null)
  const [history, setHistory] = useState<ExceptionProcessRecord[]>([])
  const [percent, setPercent] = useState(0)
  const [tick, setTick] = useState(0)

  const [actionType, setActionType] = useState<ActionType | null>(null)
  const [actionRemark, setActionRemark] = useState('')
  const [handlerId, setHandlerId] = useState('')
  const [handlerName, setHandlerName] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const loadDetail = useCallback(async () => {
    if (!hasValidId) {
      setRecord(null)
      setHistory([])
      setLoading(false)
      return
    }
    setLoading(true)
    try {
      const res: any = await getExceptionDetail(exceptionId)
      setRecord((res ?? null) as ExceptionRecord | null)
      const progress: any = await getExceptionProgress(exceptionId)
      if (progress?.exists !== false) {
        setHistory(Array.isArray(progress?.history) ? progress.history : [])
        setPercent(Number(progress?.percent ?? 0))
      } else {
        setHistory([])
        setPercent(0)
      }
    } catch {
      toast.error('获取异常详情失败')
      setRecord(null)
      setHistory([])
    } finally {
      setLoading(false)
    }
  }, [exceptionId, hasValidId, tick])

  useEffect(() => {
    loadDetail()
  }, [loadDetail])

  const openAction = (type: ActionType) => {
    if (!record) return
    setActionType(type)
    setActionRemark('')
    setHandlerId(record.handlerId ? String(record.handlerId) : '')
    setHandlerName(record.handlerName ?? '')
  }

  const handleActionConfirm = async () => {
    if (!actionType || !record) return
    const needHandler = actionType === 'assign' || actionType === 'resolve'
    const needHandlerId = needHandler || actionType === 'close'
    if (needHandlerId && (!handlerId.trim() || !/^\d+$/.test(handlerId.trim()))) {
      toast.warning('请输入有效的处理人 ID')
      return
    }
    if (needHandler && !handlerName.trim()) {
      toast.warning('请输入处理人姓名')
      return
    }
    if (!actionRemark.trim()) {
      toast.warning(actionMeta[actionType].placeholder)
      return
    }
    setSubmitting(true)
    try {
      if (actionType === 'assign') {
        await assignException(record.id, {
          handlerId: Number(handlerId),
          handlerName: handlerName.trim(),
          remark: actionRemark.trim(),
        })
        toast.success('分配成功')
      } else if (actionType === 'resolve') {
        await resolveException(record.id, {
          solution: actionRemark.trim(),
          handlerId: Number(handlerId),
          handlerName: handlerName.trim(),
        })
        toast.success('解决成功')
      } else if (actionType === 'close') {
        await closeException(record.id, {
          remark: actionRemark.trim(),
          handlerId: Number(handlerId),
        })
        toast.success('关闭成功')
      } else {
        await escalateException(record.id, { reason: actionRemark.trim() })
        toast.success('升级成功')
      }
      setActionType(null)
      setTick((t) => t + 1)
    } catch {
      toast.error('操作失败')
    } finally {
      setSubmitting(false)
    }
  }

  const legacy = record as any
  const statusLabel = exceptionStatusLabel(record?.exceptionStatus ?? legacy?.status)
  const statusVariant = exceptionStatusVariant(record?.exceptionStatus ?? legacy?.status)
  const extraData = record?.extraData ?? legacy?.metadata

  return (
    <div className="exception-detail-page space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => navigate('/admin/exceptions/list')}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div className="flex items-center gap-3">
          <h1 className="text-xl font-bold">异常详情</h1>
          {record && (
            <Badge variant={statusVariant} className="px-3 py-1 text-sm">
              {statusLabel}
            </Badge>
          )}
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-16 text-muted-foreground">
          <Loader2 className="mr-2 h-4 w-4 animate-spin" /> 加载中...
        </div>
      ) : !record ? (
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">异常记录不存在或已被删除</CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader className="flex flex-row items-center gap-2 space-y-0 pb-2">
                <Info className="h-5 w-5 text-primary" />
                <CardTitle className="text-lg">基本信息</CardTitle>
              </CardHeader>
              <CardContent>
                <dl className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <dt className="text-sm text-muted-foreground">异常 ID</dt>
                    <dd className="font-medium">{record.id}</dd>
                  </div>
                  <div className="space-y-1">
                    <dt className="text-sm text-muted-foreground">异常编号</dt>
                    <dd className="font-mono text-sm">{record.exceptionNo || '-'}</dd>
                  </div>
                  <div className="space-y-1">
                    <dt className="text-sm text-muted-foreground">异常标题</dt>
                    <dd className="font-medium">{record.title || '-'}</dd>
                  </div>
                  <div className="space-y-1">
                    <dt className="text-sm text-muted-foreground">异常类型</dt>
                    <dd>
                      <Badge variant="outline">
                        {exceptionTypeLabel(record.exceptionType ?? legacy?.type)}
                      </Badge>
                    </dd>
                  </div>
                  <div className="space-y-1">
                    <dt className="text-sm text-muted-foreground">异常等级</dt>
                    <dd>
                      <Badge variant={exceptionLevelVariant(record.exceptionLevel ?? legacy?.level)}>
                        {exceptionLevelLabel(record.exceptionLevel ?? legacy?.level)}
                      </Badge>
                    </dd>
                  </div>
                  <div className="space-y-1">
                    <dt className="text-sm text-muted-foreground">异常状态</dt>
                    <dd>
                      <Badge variant={statusVariant}>{statusLabel}</Badge>
                    </dd>
                  </div>
                  <div className="space-y-1">
                    <dt className="text-sm text-muted-foreground">业务类型</dt>
                    <dd className="font-medium">{record.businessType || '-'}</dd>
                  </div>
                  <div className="space-y-1">
                    <dt className="text-sm text-muted-foreground">业务 ID</dt>
                    <dd className="font-medium">{record.businessId || '-'}</dd>
                  </div>
                  <div className="space-y-1">
                    <dt className="text-sm text-muted-foreground">来源</dt>
                    <dd className="font-medium">{record.source || '-'}</dd>
                  </div>
                  <div className="space-y-1">
                    <dt className="text-sm text-muted-foreground">影响范围</dt>
                    <dd className="font-medium">{record.impactScope || '-'}</dd>
                  </div>
                </dl>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center gap-2 space-y-0 pb-2">
                <FileText className="h-5 w-5 text-primary" />
                <CardTitle className="text-lg">异常描述</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="rounded-lg bg-muted/50 p-4 text-sm leading-relaxed">
                  {record.description || '无异常描述'}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center gap-2 space-y-0 pb-2">
                <Link2 className="h-5 w-5 text-primary" />
                <CardTitle className="text-lg">关联信息</CardTitle>
              </CardHeader>
              <CardContent>
                <dl className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <dt className="text-sm text-muted-foreground">用户</dt>
                    <dd className="font-medium">
                      {record.userId || legacy?.userName
                        ? `${legacy?.userName || '用户'}${record.userId ? ` (${record.userId})` : ''}`
                        : '-'}
                    </dd>
                  </div>
                  <div className="space-y-1">
                    <dt className="text-sm text-muted-foreground">商家 ID</dt>
                    <dd className="font-medium">{record.merchantId || '-'}</dd>
                  </div>
                  <div className="space-y-1">
                    <dt className="text-sm text-muted-foreground">请求 URL</dt>
                    <dd className="break-all font-mono text-xs">{record.requestUrl || '-'}</dd>
                  </div>
                  <div className="space-y-1">
                    <dt className="text-sm text-muted-foreground">请求方法</dt>
                    <dd className="font-medium">{record.requestMethod || '-'}</dd>
                  </div>
                  <div className="space-y-1">
                    <dt className="text-sm text-muted-foreground">用户 IP</dt>
                    <dd className="font-mono text-sm">{record.userIp || '-'}</dd>
                  </div>
                  <div className="space-y-1">
                    <dt className="text-sm text-muted-foreground">发生时间</dt>
                    <dd className="font-medium">{formatDateTime(record.occurTime ?? legacy?.occurredAt)}</dd>
                  </div>
                  <div className="space-y-1">
                    <dt className="text-sm text-muted-foreground">创建时间</dt>
                    <dd className="font-medium">{formatDateTime(record.createTime ?? legacy?.createdAt)}</dd>
                  </div>
                  <div className="space-y-1">
                    <dt className="text-sm text-muted-foreground">行为位置</dt>
                    <dd className="break-all font-mono text-xs">{record.location || '-'}</dd>
                  </div>
                </dl>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center gap-2 space-y-0 pb-2">
                <Wrench className="h-5 w-5 text-primary" />
                <CardTitle className="text-lg">处理信息</CardTitle>
              </CardHeader>
              <CardContent>
                <dl className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <dt className="text-sm text-muted-foreground">当前处理人</dt>
                    <dd className="font-medium">
                      {record.handlerName || record.handlerId
                        ? `${record.handlerName || '未命名'}${record.handlerId ? ` (${record.handlerId})` : ''}`
                        : '未分配'}
                    </dd>
                  </div>
                  <div className="space-y-1">
                    <dt className="text-sm text-muted-foreground">处理开始时间</dt>
                    <dd className="font-medium">{formatDateTime(record.handleStartTime)}</dd>
                  </div>
                  <div className="space-y-1">
                    <dt className="text-sm text-muted-foreground">解决时间</dt>
                    <dd className="font-medium">{formatDateTime(record.actualResolveTime)}</dd>
                  </div>
                  <div className="space-y-1">
                    <dt className="text-sm text-muted-foreground">解决时长（分钟）</dt>
                    <dd className="font-medium">{record.resolveTimeMinutes ?? '-'}</dd>
                  </div>
                  <div className="space-y-1">
                    <dt className="text-sm text-muted-foreground">升级次数</dt>
                    <dd className="font-medium">{record.escalationCount ?? 0}</dd>
                  </div>
                  <div className="space-y-1">
                    <dt className="text-sm text-muted-foreground">是否超时</dt>
                    <dd className="font-medium">{record.isOverdue ? '是' : '否'}</dd>
                  </div>
                  <div className="space-y-1">
                    <dt className="text-sm text-muted-foreground">处理结果</dt>
                    <dd className="font-medium">{record.handleResult || '-'}</dd>
                  </div>
                  <div className="space-y-1">
                    <dt className="text-sm text-muted-foreground">处理说明</dt>
                    <dd className="font-medium">{record.handleRemark || '-'}</dd>
                  </div>
                </dl>
              </CardContent>
            </Card>
          </div>

          {record.stackTrace && (
            <Card>
              <CardHeader className="flex flex-row items-center gap-2 space-y-0 pb-2">
                <Code className="h-5 w-5 text-primary" />
                <CardTitle className="text-lg">堆栈跟踪</CardTitle>
              </CardHeader>
              <CardContent>
                <pre className="max-h-[400px] overflow-auto rounded-lg bg-[#282c34] p-4 font-mono text-xs leading-relaxed text-[#abb2bf]">
                  {record.stackTrace}
                </pre>
              </CardContent>
            </Card>
          )}

          {extraData && (
            <Card>
              <CardHeader className="flex flex-row items-center gap-2 space-y-0 pb-2">
                <FileText className="h-5 w-5 text-primary" />
                <CardTitle className="text-lg">扩展数据</CardTitle>
              </CardHeader>
              <CardContent>
                <pre className="max-h-[400px] overflow-auto rounded-lg bg-muted/50 p-4 font-mono text-xs leading-relaxed">
                  {formatJson(extraData)}
                </pre>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader className="flex flex-row items-center gap-2 space-y-0 pb-2">
              <Wrench className="h-5 w-5 text-primary" />
              <CardTitle className="text-lg">处理操作</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-3">
                <Button variant="outline" onClick={() => openAction('assign')}>
                  <UserPlus className="mr-2 h-4 w-4" /> 分配
                </Button>
                <Button variant="outline" onClick={() => openAction('resolve')}>
                  <CheckCircle className="mr-2 h-4 w-4" /> 解决
                </Button>
                <Button variant="outline" onClick={() => openAction('close')}>
                  <XCircle className="mr-2 h-4 w-4" /> 关闭
                </Button>
                <Button variant="outline" onClick={() => openAction('escalate')}>
                  <ArrowUpCircle className="mr-2 h-4 w-4" /> 升级
                </Button>
                <span className="ml-auto self-center text-sm text-muted-foreground">
                  处理进度：{percent}%
                </span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center gap-2 space-y-0 pb-2">
              <History className="h-5 w-5 text-primary" />
              <CardTitle className="text-lg">处理历史</CardTitle>
            </CardHeader>
            <CardContent>
              {history.length > 0 ? (
                <div className="space-y-4">
                  {history.map((item, index) => {
                    const legacyItem = item as any
                    return (
                      <div key={item.id ?? index} className="relative border-l-2 border-muted pb-4 pl-6 last:pb-0">
                        <div className="absolute -left-[9px] top-0 h-4 w-4 rounded-full bg-primary" />
                        <div className="rounded-lg bg-muted/30 p-4">
                          <div className="mb-2 flex items-center justify-between">
                            <span className="font-medium">
                              {item.operatorName || legacyItem.handlerName || '系统'}
                            </span>
                            <Badge variant="outline">
                              {operationLabelMap[String(item.operationType ?? legacyItem.action ?? '').toUpperCase()] ??
                                item.operationType ??
                                legacyItem.action ??
                                '-'}
                            </Badge>
                          </div>
                          {(item.operationRemark || legacyItem.comment) && (
                            <p className="mb-2 text-sm text-muted-foreground">
                              {item.operationRemark || legacyItem.comment}
                            </p>
                          )}
                          <div className="text-xs text-muted-foreground">
                            {formatDateTime(item.operationTime ?? item.createTime ?? legacyItem.handledAt)}
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              ) : (
                <div className="py-8 text-center text-muted-foreground">暂无处理记录</div>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      <Dialog open={actionType !== null} onOpenChange={(open) => !open && setActionType(null)}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>{actionType ? actionMeta[actionType].title : ''}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            {(actionType === 'assign' || actionType === 'resolve') && (
              <>
                <div className="space-y-2">
                  <Label>处理人 ID</Label>
                  <Input
                    type="number"
                    placeholder="请输入处理人 ID"
                    value={handlerId}
                    onChange={(e) => setHandlerId(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>处理人姓名</Label>
                  <Input
                    placeholder="请输入处理人姓名"
                    value={handlerName}
                    onChange={(e) => setHandlerName(e.target.value)}
                  />
                </div>
              </>
            )}
            {actionType === 'close' && (
              <div className="space-y-2">
                <Label>处理人 ID</Label>
                <Input
                  type="number"
                  placeholder="请输入处理人 ID"
                  value={handlerId}
                  onChange={(e) => setHandlerId(e.target.value)}
                />
              </div>
            )}
            <div className="space-y-2">
              <Label>{actionType === 'escalate' ? '升级原因' : '处理说明'}</Label>
              <textarea
                className="flex min-h-[110px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                placeholder={actionType ? actionMeta[actionType].placeholder : ''}
                value={actionRemark}
                onChange={(e) => setActionRemark(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setActionType(null)}>
              取消
            </Button>
            <Button loading={submitting} onClick={handleActionConfirm}>
              {actionType ? actionMeta[actionType].confirm : '确定'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

import { useCallback, useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { toast } from 'sonner'
import { Activity, ArrowLeft, Eye, Image as ImageIcon, RefreshCw } from 'lucide-react'
import { workflowApi, type ProcessInstanceDTO, type ProcessMonitorDTO } from '@/api/workflow'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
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
import { formatDateTime, toList, toTotal } from '../utils'

const statusOptions = [
  { value: 'RUNNING', label: '运行中' },
  { value: 'SUSPENDED', label: '已挂起' },
  { value: 'COMPLETED', label: '已完成' },
  { value: 'REJECTED', label: '已拒绝' },
  { value: 'TERMINATED', label: '已终止' },
]

const statusMeta: Record<string, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
  RUNNING: { label: '运行中', variant: 'default' },
  SUSPENDED: { label: '已挂起', variant: 'secondary' },
  COMPLETED: { label: '已完成', variant: 'outline' },
  REJECTED: { label: '已拒绝', variant: 'destructive' },
  TERMINATED: { label: '已终止', variant: 'destructive' },
}

const renderStatus = (status?: string) => {
  const meta = status ? statusMeta[status] : undefined
  return <Badge variant={meta?.variant || 'outline'}>{meta?.label || status || '-'}</Badge>
}

const formatMinutes = (value: number) => {
  if (!value || value <= 0) return '-'
  return `${value} 分钟`
}

interface ConfirmState {
  title: string
  message: string
  action: () => Promise<void> | void
}

interface PromptState {
  title: string
  placeholder: string
  action: (reason: string) => Promise<void> | void
}

export default function WorkflowInstancesPage() {
  const navigate = useNavigate()
  const { processInstanceId } = useParams<{ processInstanceId: string }>()

  if (processInstanceId) {
    return <InstanceDetail id={processInstanceId} onBack={() => navigate('/admin/workflow/instances')} />
  }
  return <InstanceList navigate={navigate} />
}

function InstanceDetail({ id, onBack }: { id: string; onBack: () => void }) {
  const [loading, setLoading] = useState(false)
  const [detail, setDetail] = useState<ProcessInstanceDTO | null>(null)

  useEffect(() => {
    let cancelled = false
    const load = async () => {
      setLoading(true)
      try {
        const res = await workflowApi.getProcessInstance(id)
        if (!cancelled) setDetail(res || null)
      } catch {
        if (!cancelled) {
          setDetail(null)
          toast.error('加载流程实例详情失败')
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    load()
    return () => {
      cancelled = true
    }
  }, [id])

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <Button variant="outline" size="sm" onClick={onBack}>
              <ArrowLeft className="mr-1 h-4 w-4" /> 返回列表
            </Button>
            <CardTitle>{detail?.title || '流程实例详情'}</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="py-8 text-center text-muted-foreground">加载中...</div>
          ) : !detail ? (
            <div className="py-8 text-center text-muted-foreground">流程实例不存在</div>
          ) : (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
              <InfoItem label="流程标题" value={detail.title || '-'} />
              <InfoItem label="流程名称" value={detail.processName || '-'} />
              <InfoItem label="实例ID" value={detail.processInstanceId || '-'} />
              <InfoItem label="业务主键" value={detail.businessKey || '-'} />
              <InfoItem label="业务类型" value={detail.businessType || '-'} />
              <InfoItem label="发起人" value={detail.initiatorName || detail.initiator || '-'} />
              <InfoItem label="状态" value={renderStatus(detail.status)} />
              <InfoItem label="开始时间" value={formatDateTime(detail.startTime)} />
              <InfoItem label="结束时间" value={formatDateTime(detail.endTime)} />
              <InfoItem label="结束原因" value={detail.endReason || '-'} />
              <InfoItem label="创建时间" value={formatDateTime(detail.createTime)} />
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

function InfoItem({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="rounded-lg border p-3">
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className="mt-1 break-all text-sm">{value}</div>
    </div>
  )
}

function InstanceList({ navigate }: { navigate: (to: string) => void }) {
  const [loading, setLoading] = useState(false)
  const [list, setList] = useState<ProcessInstanceDTO[]>([])
  const [status, setStatus] = useState('all')
  const [appliedStatus, setAppliedStatus] = useState('all')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [total, setTotal] = useState(0)
  const [tick, setTick] = useState(0)

  const [diagramUrl, setDiagramUrl] = useState('')
  const [monitorData, setMonitorData] = useState<ProcessMonitorDTO | null>(null)
  const [monitorOpen, setMonitorOpen] = useState(false)
  const [confirm, setConfirm] = useState<ConfirmState | null>(null)
  const [prompt, setPrompt] = useState<PromptState | null>(null)
  const [promptValue, setPromptValue] = useState('')

  const loadData = useCallback(async () => {
    setLoading(true)
    try {
      const res = await workflowApi.listProcessInstances(
        appliedStatus === 'all' ? undefined : appliedStatus,
        page,
        pageSize
      )
      setList(toList<ProcessInstanceDTO>(res))
      setTotal(toTotal(res, 0))
    } catch {
      toast.error('加载流程实例失败')
      setList([])
      setTotal(0)
    } finally {
      setLoading(false)
    }
  }, [appliedStatus, page, pageSize, tick])

  useEffect(() => {
    loadData()
  }, [loadData])

  useEffect(() => {
    return () => {
      if (diagramUrl) URL.revokeObjectURL(diagramUrl)
    }
  }, [diagramUrl])

  const handleSearch = () => {
    setAppliedStatus(status)
    setPage(1)
    setTick((t) => t + 1)
  }

  const handleReset = () => {
    setStatus('all')
    setAppliedStatus('all')
    setPage(1)
    setTick((t) => t + 1)
  }

  const closeDiagram = () => {
    if (diagramUrl) {
      URL.revokeObjectURL(diagramUrl)
      setDiagramUrl('')
    }
  }

  const handleDiagram = async (row: ProcessInstanceDTO) => {
    try {
      const blob = await workflowApi.getProcessDiagram(row.processInstanceId)
      if (diagramUrl) URL.revokeObjectURL(diagramUrl)
      setDiagramUrl(URL.createObjectURL(blob))
    } catch (error: any) {
      toast.error(error?.message || '加载流程图失败')
    }
  }

  const handleMonitor = async (row: ProcessInstanceDTO) => {
    try {
      const res = await workflowApi.getProcessMonitor(row.processInstanceId)
      setMonitorData(res || null)
      setMonitorOpen(true)
    } catch (error: any) {
      toast.error(error?.message || '加载监控信息失败')
    }
  }

  const handleSuspend = (row: ProcessInstanceDTO) => {
    setConfirm({
      title: '挂起流程实例',
      message: `确定要挂起流程实例「${row.title || row.processInstanceId}」吗？`,
      action: async () => {
        try {
          await workflowApi.suspendProcessInstance(row.processInstanceId)
          toast.success('挂起成功')
          setTick((t) => t + 1)
        } catch (error: any) {
          toast.error(error?.message || '挂起失败')
        }
      },
    })
  }

  const handleActivate = (row: ProcessInstanceDTO) => {
    setConfirm({
      title: '激活流程实例',
      message: `确定要激活流程实例「${row.title || row.processInstanceId}」吗？`,
      action: async () => {
        try {
          await workflowApi.activateProcessInstance(row.processInstanceId)
          toast.success('激活成功')
          setTick((t) => t + 1)
        } catch (error: any) {
          toast.error(error?.message || '激活失败')
        }
      },
    })
  }

  const handleTerminate = (row: ProcessInstanceDTO) => {
    setPromptValue('')
    setPrompt({
      title: '终止流程实例',
      placeholder: '请输入终止原因',
      action: async (reason) => {
        try {
          await workflowApi.terminateProcessInstance(row.processInstanceId, reason)
          toast.success('终止成功')
          setTick((t) => t + 1)
        } catch (error: any) {
          toast.error(error?.message || '终止失败')
        }
      },
    })
  }

  const handleConfirm = async () => {
    if (!confirm) return
    const action = confirm.action
    setConfirm(null)
    await action()
  }

  const handlePromptSubmit = async () => {
    if (!prompt) return
    const reason = promptValue.trim()
    if (!reason) {
      toast.warning('请输入终止原因')
      return
    }
    const action = prompt.action
    setPrompt(null)
    setPromptValue('')
    await action(reason)
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>流程实例管理</CardTitle>
            <Button variant="outline" onClick={() => setTick((t) => t + 1)}>
              <RefreshCw className="mr-2 h-4 w-4" /> 刷新
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap items-end gap-3">
            <div className="space-y-2">
              <Label>流程状态</Label>
              <Select value={status} onValueChange={setStatus}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="请选择状态" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">全部</SelectItem>
                  {statusOptions.map((item) => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button onClick={handleSearch}>查询</Button>
            <Button variant="outline" onClick={handleReset}>
              重置
            </Button>
          </div>

          <div className="overflow-hidden rounded-lg border">
            <table className="w-full">
              <thead className="bg-muted/50">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium">流程标题</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">流程名称</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">业务主键</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">发起人</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">状态</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">开始时间</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">结束时间</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {loading ? (
                  <tr>
                    <td colSpan={8} className="px-4 py-8 text-center text-muted-foreground">
                      加载中...
                    </td>
                  </tr>
                ) : list.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-4 py-8 text-center text-muted-foreground">
                      暂无流程实例
                    </td>
                  </tr>
                ) : (
                  list.map((row) => (
                    <tr key={row.processInstanceId} className="hover:bg-muted/50">
                      <td className="px-4 py-3 text-sm">{row.title || '-'}</td>
                      <td className="px-4 py-3 text-sm">{row.processName || '-'}</td>
                      <td className="px-4 py-3 text-sm text-muted-foreground">
                        {row.businessKey || '-'}
                      </td>
                      <td className="px-4 py-3 text-sm">{row.initiatorName || row.initiator || '-'}</td>
                      <td className="px-4 py-3 text-sm">{renderStatus(row.status)}</td>
                      <td className="px-4 py-3 text-sm text-muted-foreground">
                        {formatDateTime(row.startTime)}
                      </td>
                      <td className="px-4 py-3 text-sm text-muted-foreground">
                        {formatDateTime(row.endTime)}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap items-center gap-1">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() =>
                              navigate(`/admin/workflow/instances/${row.processInstanceId}`)
                            }
                          >
                            <Eye className="mr-1 h-4 w-4" /> 查看
                          </Button>
                          <Button size="sm" variant="outline" onClick={() => handleDiagram(row)}>
                            <ImageIcon className="mr-1 h-4 w-4" /> 流程图
                          </Button>
                          <Button size="sm" variant="outline" onClick={() => handleMonitor(row)}>
                            <Activity className="mr-1 h-4 w-4" /> 监控
                          </Button>
                          {row.status === 'RUNNING' && (
                            <Button size="sm" variant="outline" onClick={() => handleSuspend(row)}>
                              挂起
                            </Button>
                          )}
                          {row.status === 'SUSPENDED' && (
                            <Button size="sm" variant="outline" onClick={() => handleActivate(row)}>
                              激活
                            </Button>
                          )}
                          {(row.status === 'RUNNING' || row.status === 'SUSPENDED') && (
                            <Button size="sm" variant="destructive" onClick={() => handleTerminate(row)}>
                              终止
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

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
        </CardContent>
      </Card>

      <Dialog open={!!diagramUrl} onOpenChange={(open) => !open && closeDiagram()}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle>流程图</DialogTitle>
          </DialogHeader>
          <div className="flex justify-center">
            {diagramUrl && (
              <img className="max-h-[60vh] max-w-full" src={diagramUrl} alt="流程图" />
            )}
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={monitorOpen} onOpenChange={setMonitorOpen}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>流程监控</DialogTitle>
          </DialogHeader>
          {monitorData ? (
            <div className="grid grid-cols-1 gap-3 p-1 md:grid-cols-2">
              <InfoItem label="流程名称" value={monitorData.processName || '-'} />
              <InfoItem label="流程状态" value={renderStatus(monitorData.status)} />
              <InfoItem label="当前节点" value={monitorData.currentNode || '-'} />
              <InfoItem
                label="任务总数"
                value={monitorData.statistics?.totalTasks ?? 0}
              />
              <InfoItem
                label="已完成任务"
                value={monitorData.statistics?.completedTasks ?? 0}
              />
              <InfoItem
                label="待处理任务"
                value={monitorData.statistics?.pendingTasks ?? 0}
              />
              <InfoItem
                label="平均耗时"
                value={formatMinutes(monitorData.statistics?.averageDuration ?? 0)}
              />
              <InfoItem
                label="预计剩余时间"
                value={formatMinutes(monitorData.statistics?.estimatedRemainingTime ?? 0)}
              />
            </div>
          ) : (
            <div className="py-8 text-center text-muted-foreground">暂无监控数据</div>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={!!confirm} onOpenChange={(open) => !open && setConfirm(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{confirm?.title || '确认操作'}</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">{confirm?.message}</p>

          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirm(null)}>
              取消
            </Button>
            <Button onClick={handleConfirm}>确定</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={!!prompt}
        onOpenChange={(open) => {
          if (!open) {
            setPrompt(null)
            setPromptValue('')
          }
        }}
      >
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{prompt?.title || '请输入'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-2">
            <Label>终止原因</Label>
            <Textarea
              rows={3}
              value={promptValue}
              onChange={(e) => setPromptValue(e.target.value)}
              placeholder={prompt?.placeholder || '请输入终止原因'}
            />
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setPrompt(null)
                setPromptValue('')
              }}
            >
              取消
            </Button>
            <Button onClick={handlePromptSubmit}>确定</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

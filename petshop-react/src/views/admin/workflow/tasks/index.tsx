import { useCallback, useEffect, useState } from 'react'
import { toast } from 'sonner'
import { Eye, MessageSquare, RefreshCw } from 'lucide-react'
import { workflowApi, type TaskCommentDTO, type TaskDTO } from '@/api/workflow'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import { Textarea } from '@/components/ui/Textarea'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/Dialog'
import { DataPagination } from '@/components/business/DataPagination'
import { cn } from '@/lib/utils'
import { formatDateTime, toList, toTotal } from '../utils'

const tabs = [
  { name: 'pending', label: '待办任务' },
  { name: 'completed', label: '已办任务' },
]

const priorityMeta: Record<string, { label: string; variant: 'destructive' | 'secondary' | 'outline' }> = {
  high: { label: '高', variant: 'destructive' },
  medium: { label: '中', variant: 'secondary' },
  low: { label: '低', variant: 'outline' },
  NORMAL: { label: '普通', variant: 'outline' },
}

const renderPriority = (priority?: string) => {
  const meta = priority ? priorityMeta[priority] : undefined
  return (
    <Badge variant={meta?.variant || 'outline'}>{meta?.label || priority || '-'}</Badge>
  )
}

const isOverdue = (dueDate?: string) => {
  if (!dueDate) return false
  const date = new Date(dueDate)
  if (Number.isNaN(date.getTime())) return false
  return date.getTime() < Date.now()
}

export default function WorkflowTasksPage() {
  const [activeTab, setActiveTab] = useState<'pending' | 'completed'>('pending')
  const [loading, setLoading] = useState(false)
  const [list, setList] = useState<TaskDTO[]>([])
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [total, setTotal] = useState(0)
  const [tick, setTick] = useState(0)

  const [detailOpen, setDetailOpen] = useState(false)
  const [currentTask, setCurrentTask] = useState<TaskDTO | null>(null)
  const [comments, setComments] = useState<TaskCommentDTO[]>([])
  const [commentsLoading, setCommentsLoading] = useState(false)
  const [newComment, setNewComment] = useState('')
  const [commenting, setCommenting] = useState(false)

  const [completeOpen, setCompleteOpen] = useState(false)
  const [approved, setApproved] = useState(true)
  const [completeComment, setCompleteComment] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const [transferOpen, setTransferOpen] = useState(false)
  const [targetUserId, setTargetUserId] = useState('')
  const [transferReason, setTransferReason] = useState('')

  const loadData = useCallback(async () => {
    setLoading(true)
    try {
      const status = activeTab === 'completed' ? 'COMPLETED' : undefined
      const res = await workflowApi.listMyTasks(status, page, pageSize)
      setList(toList<TaskDTO>(res))
      setTotal(toTotal(res, 0))
    } catch {
      toast.error('加载任务失败')
      setList([])
      setTotal(0)
    } finally {
      setLoading(false)
    }
  }, [activeTab, page, pageSize, tick])

  useEffect(() => {
    loadData()
  }, [loadData])

  const loadComments = async (taskId: string) => {
    setCommentsLoading(true)
    try {
      const res = await workflowApi.getTaskComments(taskId)
      setComments(toList<TaskCommentDTO>(res))
    } catch {
      toast.error('加载任务评论失败')
      setComments([])
    } finally {
      setCommentsLoading(false)
    }
  }

  const handleTabChange = (name: 'pending' | 'completed') => {
    if (name === activeTab) return
    setActiveTab(name)
    setPage(1)
    setList([])
    setTotal(0)
  }

  const handleViewTask = async (row: TaskDTO) => {
    setCurrentTask(row)
    setNewComment('')
    setComments([])
    setDetailOpen(true)
    await loadComments(row.taskId)
  }

  const handleClaim = async (row: TaskDTO) => {
    try {
      await workflowApi.claimTask(row.taskId)
      toast.success('认领成功')
      setTick((t) => t + 1)
    } catch (error: any) {
      toast.error(error?.message || '认领失败')
    }
  }

  const openComplete = (row: TaskDTO) => {
    setCurrentTask(row)
    setApproved(true)
    setCompleteComment('')
    setCompleteOpen(true)
  }

  const handleComplete = async () => {
    if (!currentTask) return
    setSubmitting(true)
    try {
      await workflowApi.completeTask(currentTask.taskId, {
        taskId: currentTask.taskId,
        approved,
        comment: completeComment.trim() || undefined,
      })
      toast.success('办理成功')
      setCompleteOpen(false)
      setTick((t) => t + 1)
    } catch (error: any) {
      toast.error(error?.message || '办理失败')
    } finally {
      setSubmitting(false)
    }
  }

  const openTransfer = (row: TaskDTO) => {
    setCurrentTask(row)
    setTargetUserId('')
    setTransferReason('')
    setTransferOpen(true)
  }

  const handleTransfer = async () => {
    if (!currentTask) return
    const target = targetUserId.trim()
    if (!target) {
      toast.warning('请输入目标用户ID')
      return
    }
    setSubmitting(true)
    try {
      await workflowApi.transferTask(currentTask.taskId, {
        taskId: currentTask.taskId,
        targetUserId: target,
        reason: transferReason.trim() || undefined,
      })
      toast.success('转办成功')
      setTransferOpen(false)
      setTick((t) => t + 1)
    } catch (error: any) {
      toast.error(error?.message || '转办失败')
    } finally {
      setSubmitting(false)
    }
  }

  const handleAddComment = async () => {
    if (!currentTask) return
    const message = newComment.trim()
    if (!message) {
      toast.warning('请输入评论内容')
      return
    }
    setCommenting(true)
    try {
      await workflowApi.addTaskComment(currentTask.taskId, message)
      toast.success('评论已添加')
      setNewComment('')
      await loadComments(currentTask.taskId)
    } catch (error: any) {
      toast.error(error?.message || '添加评论失败')
    } finally {
      setCommenting(false)
    }
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>我的任务</CardTitle>
            <Button variant="outline" onClick={() => setTick((t) => t + 1)}>
              <RefreshCw className="mr-2 h-4 w-4" /> 刷新
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="border-b">
            <nav className="-mb-px flex gap-8" aria-label="任务分类">
              {tabs.map((tab) => (
                <button
                  key={tab.name}
                  type="button"
                  onClick={() => handleTabChange(tab.name as 'pending' | 'completed')}
                  className={cn(
                    'whitespace-nowrap border-b-2 px-1 py-3 text-sm font-medium transition-colors',
                    activeTab === tab.name
                      ? 'border-primary text-primary'
                      : 'border-transparent text-muted-foreground hover:border-border hover:text-foreground'
                  )}
                >
                  {tab.label}
                </button>
              ))}
            </nav>
          </div>

          <div className="overflow-hidden rounded-lg border">
            <table className="w-full">
              <thead className="bg-muted/50">
                {activeTab === 'pending' ? (
                  <tr>
                    <th className="px-4 py-3 text-left text-sm font-medium">任务名称</th>
                    <th className="px-4 py-3 text-left text-sm font-medium">流程名称</th>
                    <th className="px-4 py-3 text-left text-sm font-medium">业务主键</th>
                    <th className="px-4 py-3 text-left text-sm font-medium">优先级</th>
                    <th className="px-4 py-3 text-left text-sm font-medium">创建时间</th>
                    <th className="px-4 py-3 text-left text-sm font-medium">到期时间</th>
                    <th className="px-4 py-3 text-left text-sm font-medium">操作</th>
                  </tr>
                ) : (
                  <tr>
                    <th className="px-4 py-3 text-left text-sm font-medium">任务名称</th>
                    <th className="px-4 py-3 text-left text-sm font-medium">流程名称</th>
                    <th className="px-4 py-3 text-left text-sm font-medium">业务主键</th>
                    <th className="px-4 py-3 text-left text-sm font-medium">创建时间</th>
                    <th className="px-4 py-3 text-left text-sm font-medium">完成时间</th>
                    <th className="px-4 py-3 text-left text-sm font-medium">操作</th>
                  </tr>
                )}
              </thead>
              <tbody className="divide-y">
                {loading ? (
                  <tr>
                    <td
                      colSpan={activeTab === 'pending' ? 7 : 6}
                      className="px-4 py-8 text-center text-muted-foreground"
                    >
                      加载中...
                    </td>
                  </tr>
                ) : list.length === 0 ? (
                  <tr>
                    <td
                      colSpan={activeTab === 'pending' ? 7 : 6}
                      className="px-4 py-8 text-center text-muted-foreground"
                    >
                      暂无任务
                    </td>
                  </tr>
                ) : activeTab === 'pending' ? (
                  list.map((row) => (
                    <tr key={row.taskId} className="hover:bg-muted/50">
                      <td className="px-4 py-3 text-sm">{row.taskName || '-'}</td>
                      <td className="px-4 py-3 text-sm">{row.processName || '-'}</td>
                      <td className="px-4 py-3 text-sm text-muted-foreground">
                        {row.businessKey || '-'}
                      </td>
                      <td className="px-4 py-3 text-sm">{renderPriority(row.priority)}</td>
                      <td className="px-4 py-3 text-sm text-muted-foreground">
                        {formatDateTime(row.createTime)}
                      </td>
                      <td
                        className={cn(
                          'px-4 py-3 text-sm',
                          isOverdue(row.dueDate)
                            ? 'font-medium text-red-500'
                            : 'text-muted-foreground'
                        )}
                      >
                        {formatDateTime(row.dueDate)}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap items-center gap-1">
                          <Button size="sm" variant="outline" onClick={() => handleViewTask(row)}>
                            <Eye className="mr-1 h-4 w-4" /> 查看
                          </Button>
                          {!row.assignee && (
                            <Button size="sm" variant="outline" onClick={() => handleClaim(row)}>
                              认领
                            </Button>
                          )}
                          {row.assignee && (
                            <>
                              <Button size="sm" variant="outline" onClick={() => openComplete(row)}>
                                办理
                              </Button>
                              <Button size="sm" variant="outline" onClick={() => openTransfer(row)}>
                                转办
                              </Button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  list.map((row) => (
                    <tr key={row.taskId} className="hover:bg-muted/50">
                      <td className="px-4 py-3 text-sm">{row.taskName || '-'}</td>
                      <td className="px-4 py-3 text-sm">{row.processName || '-'}</td>
                      <td className="px-4 py-3 text-sm text-muted-foreground">
                        {row.businessKey || '-'}
                      </td>
                      <td className="px-4 py-3 text-sm text-muted-foreground">
                        {formatDateTime(row.createTime)}
                      </td>
                      <td className="px-4 py-3 text-sm text-muted-foreground">
                        {formatDateTime(row.endTime)}
                      </td>
                      <td className="px-4 py-3">
                        <Button size="sm" variant="outline" onClick={() => handleViewTask(row)}>
                          <Eye className="mr-1 h-4 w-4" /> 查看
                        </Button>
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

      <Dialog open={detailOpen} onOpenChange={setDetailOpen}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>{currentTask?.taskName || '任务详情'}</DialogTitle>
          </DialogHeader>
          {currentTask && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                <InfoItem label="任务名称" value={currentTask.taskName || '-'} />
                <InfoItem label="流程名称" value={currentTask.processName || '-'} />
                <InfoItem label="实例ID" value={currentTask.processInstanceId || '-'} />
                <InfoItem label="业务主键" value={currentTask.businessKey || '-'} />
                <InfoItem
                  label="任务状态"
                  value={
                    <Badge variant={currentTask.status === 'COMPLETED' ? 'default' : 'secondary'}>
                      {currentTask.status || '-'}
                    </Badge>
                  }
                />
                <InfoItem label="创建时间" value={formatDateTime(currentTask.createTime)} />
                <InfoItem label="到期时间" value={formatDateTime(currentTask.dueDate)} />
                <InfoItem label="办理人" value={currentTask.assignee || '-'} />
                <div className="md:col-span-2">
                  <InfoItem label="任务描述" value={currentTask.description || '-'} />
                </div>
              </div>

              <div className="border-t pt-4">
                <div className="mb-3 flex items-center gap-2 font-medium">
                  <MessageSquare className="h-4 w-4" /> 任务评论
                </div>
                <div className="max-h-60 overflow-y-auto rounded-lg border">
                  {commentsLoading ? (
                    <div className="py-6 text-center text-sm text-muted-foreground">加载中...</div>
                  ) : comments.length === 0 ? (
                    <div className="py-6 text-center text-sm text-muted-foreground">暂无评论</div>
                  ) : (
                    comments.map((comment) => (
                      <div key={comment.id} className="border-b p-3 last:border-b-0">
                        <div className="mb-1 flex justify-between text-xs text-muted-foreground">
                          <span className="font-medium text-foreground">
                            {comment.userName || comment.userId || '-'}
                          </span>
                          <span>{formatDateTime(comment.createTime)}</span>
                        </div>
                        <div className="text-sm">{comment.message}</div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <Label>添加评论</Label>
                <Textarea
                  rows={3}
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  placeholder="请输入评论内容"
                />
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setDetailOpen(false)}>
              关闭
            </Button>
            <Button onClick={handleAddComment} disabled={commenting || !newComment.trim()}>
              {commenting ? '提交中...' : '添加评论'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={completeOpen} onOpenChange={setCompleteOpen}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>办理任务</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>审批意见</Label>
              <div className="flex items-center gap-6">
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="radio"
                    name="approved"
                    checked={approved}
                    onChange={() => setApproved(true)}
                  />
                  同意
                </label>
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="radio"
                    name="approved"
                    checked={!approved}
                    onChange={() => setApproved(false)}
                  />
                  拒绝
                </label>
              </div>
            </div>
            <div className="space-y-2">
              <Label>审批备注</Label>
              <Textarea
                rows={3}
                value={completeComment}
                onChange={(e) => setCompleteComment(e.target.value)}
                placeholder="请输入审批备注"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCompleteOpen(false)}>
              取消
            </Button>
            <Button onClick={handleComplete} disabled={submitting}>
              {submitting ? '提交中...' : '提交'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={transferOpen} onOpenChange={setTransferOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>转办任务</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>目标用户ID</Label>
              <Input
                value={targetUserId}
                onChange={(e) => setTargetUserId(e.target.value)}
                placeholder="请输入目标用户ID"
              />
            </div>
            <div className="space-y-2">
              <Label>转办原因</Label>
              <Textarea
                rows={3}
                value={transferReason}
                onChange={(e) => setTransferReason(e.target.value)}
                placeholder="请输入转办原因"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setTransferOpen(false)}>
              取消
            </Button>
            <Button onClick={handleTransfer} disabled={submitting}>
              {submitting ? '提交中...' : '确定'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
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

import { useState, useEffect, useCallback } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Progress } from '@/components/ui/Progress'
import { ArrowLeft, Check, AlertTriangle, Clock } from 'lucide-react'
import { getTaskDetail, updateTaskProgress, completeTask, type OATask, type TaskLog } from '@/api/merchant/oa/task'
import { toast } from 'sonner'

const priorityMap: Record<string, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
  low: { label: '低', variant: 'outline' },
  medium: { label: '中', variant: 'default' },
  high: { label: '高', variant: 'destructive' },
  urgent: { label: '紧急', variant: 'destructive' }
}

const statusMap: Record<string, string> = {
  todo: '待处理',
  in_progress: '进行中',
  completed: '已完成',
  cancelled: '已取消'
}

const TaskDetail = () => {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const [loading, setLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [task, setTask] = useState<OATask | null>(null)
  const [logs, setLogs] = useState<TaskLog[]>([])
  const [progress, setProgress] = useState(0)

  const id = searchParams.get('id')

  const loadDetail = useCallback(async () => {
    if (!id) {
      toast.error('任务 ID 不能为空')
      navigate(-1)
      return
    }

    setLoading(true)
    try {
      const data = await getTaskDetail(Number(id))
      setTask(data)
      setProgress(data.progress || 0)
    } catch (error) {
      console.error('获取任务详情失败:', error)
      toast.error('获取任务详情失败')
    } finally {
      setLoading(false)
    }
  }, [id, navigate])

  const loadLogs = useCallback(async () => {
    if (!id) return

    try {
      const data = await getTaskDetail(Number(id)).then(t => t.logs || [])
      setLogs(data)
    } catch (error) {
      console.error('获取任务日志失败:', error)
    }
  }, [id])

  useEffect(() => {
    void loadDetail()
    void loadLogs()
  }, [loadDetail, loadLogs])

  const updateProgress = async () => {
    if (!task) return

    setSubmitting(true)
    try {
      await updateTaskProgress(task.id, progress)
      toast.success('更新成功')
      void loadDetail()
      void loadLogs()
    } catch (error: any) {
      console.error('更新进度失败:', error)
      toast.error(error.message || '更新进度失败')
    } finally {
      setSubmitting(false)
    }
  }

  const complete = async () => {
    if (!task) return

    setSubmitting(true)
    try {
      await completeTask(task.id)
      toast.success('任务已完成')
      void loadDetail()
      void loadLogs()
    } catch (error: any) {
      console.error('完成任务失败:', error)
      toast.error(error.message || '完成任务失败')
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

  const isUrgent = task && task.status !== 'completed' && (() => {
    const now = new Date()
    const due = new Date(task.dueDate)
    const diff = (due.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
    return diff <= 3 && diff > 0
  })()

  const isOverdue = task && task.status !== 'completed' && new Date(task.dueDate) < new Date()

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

  if (!task) {
    return (
      <div className="p-6 max-w-4xl mx-auto">
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            未找到任务信息
          </CardContent>
        </Card>
      </div>
    )
  }

  const priorityInfo = priorityMap[task.priority] || { label: task.priority, variant: 'default' as const }

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <Card>
        <CardHeader>
          <div className="flex items-center gap-4">
            <Button variant="ghost" onClick={goBack} className="flex items-center gap-2">
              <ArrowLeft className="w-4 h-4" />
              返回
            </Button>
            <h2 className="text-xl font-semibold flex-1">任务详情</h2>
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
                  <span className="font-medium w-24">任务 ID</span>
                  <span>{task.id}</span>
                </div>
                <div className="flex border-b p-3 bg-muted/50">
                  <span className="font-medium w-24">优先级</span>
                  <Badge variant={priorityInfo.variant}>{priorityInfo.label}</Badge>
                </div>
                <div className="flex border-b border-r p-3 col-span-2">
                  <span className="font-medium w-24">任务标题</span>
                  <span className="flex-1">{task.title}</span>
                </div>
                <div className="flex border-b border-r p-3">
                  <span className="font-medium w-24">负责人</span>
                  <span>{task.assigneeName || '未分配'}</span>
                </div>
                <div className="flex border-b p-3">
                  <span className="font-medium w-24">状态</span>
                  <Badge variant="outline">{statusMap[task.status] || task.status}</Badge>
                </div>
                {task.description && (
                  <div className="flex border-b border-r p-3 col-span-2">
                    <span className="font-medium w-24">任务描述</span>
                    <span className="flex-1">{task.description}</span>
                  </div>
                )}
                <div className="flex border-b border-r p-3">
                  <span className="font-medium w-24">创建时间</span>
                  <span>{formatDate(task.createdAt)}</span>
                </div>
                <div className="flex border-b p-3">
                  <span className="font-medium w-24">截止时间</span>
                  <div className="flex items-center gap-2">
                    {isOverdue && <AlertTriangle className="w-4 h-4 text-red-500" />}
                    {isUrgent && <Clock className="w-4 h-4 text-amber-500" />}
                    <span className={isOverdue ? 'text-red-500' : ''}>
                      {formatDate(task.dueDate)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 进度条 */}
          <div>
            <CardTitle className="text-lg font-semibold mb-4 flex items-center gap-2 border-l-4 border-blue-500 pl-3">
              任务进度
            </CardTitle>
            <div className="space-y-3">
              <div className="flex items-center gap-4">
                <Progress value={progress} className="flex-1" />
                <span className="text-sm font-medium w-16 text-right">{progress}%</span>
              </div>
              {task.status !== 'completed' && task.status !== 'cancelled' && (
                <div className="flex gap-3">
                  <Input
                    type="number"
                    min={0}
                    max={100}
                    value={progress}
                    onChange={(e) => setProgress(Number(e.target.value))}
                    className="w-32"
                  />
                  <Button onClick={updateProgress} disabled={submitting} size="sm">
                    更新进度
                  </Button>
                  <Button onClick={complete} disabled={submitting} variant="default" size="sm">
                    <Check className="w-4 h-4 mr-2" />
                    完成任务
                  </Button>
                </div>
              )}
            </div>
          </div>

          {/* 操作日志 */}
          {logs.length > 0 && (
            <div>
              <CardTitle className="text-lg font-semibold mb-4 flex items-center gap-2 border-l-4 border-blue-500 pl-3">
                操作日志
              </CardTitle>
              <div className="space-y-2">
                {logs.map((log, index) => (
                  <div key={index} className="flex items-start gap-3 p-3 border rounded-md">
                    <div className="w-2 h-2 rounded-full bg-blue-500 mt-2 flex-shrink-0" />
                    <div className="flex-1">
                      <div className="text-sm">{log.action || '更新'}</div>
                      <div className="text-xs text-muted-foreground">
                        {log.operatorName || '系统'} · {formatDate(log.operatedAt)}
                      </div>
                      {log.remark && (
                        <div className="text-sm text-muted-foreground mt-1">{log.remark}</div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

export default TaskDetail

import { useRef } from 'react'
import React, { useState, useEffect, useMemo } from 'react'
import { toast } from 'sonner'
import { Plus, Search, RefreshCw, Eye, Edit, CheckCircle, XCircle, ListTodo, AlertTriangle, Clock, BarChart3 } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { Input } from '@/components/ui/Input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/Table'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/Dialog'
import { Label } from '@/components/ui/Label'
import { Progress } from '@/components/ui/Progress'
import { getMyTasks, createTask, updateOATask as updateTask, cancelTask, type OATask as Task } from '@/api/oa'

const statusOptions = [
  { value: 'all', label: '全部' },
  { value: 'todo', label: '待办' },
  { value: 'in_progress', label: '进行中' },
  { value: 'completed', label: '已完成' },
  { value: 'cancelled', label: '已取消' }
]

const priorityOptions = [
  { value: 'all', label: '全部' },
  { value: 'low', label: '低' },
  { value: 'medium', label: '中' },
  { value: 'high', label: '高' },
  { value: 'urgent', label: '紧急' }
]

const TasksPage: React.FC = () => {
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(false)
  const [dialogVisible, setDialogVisible] = useState(false)
  const [detailVisible, setDetailVisible] = useState(false)
  const [selectedTask, setSelectedTask] = useState<Task | null>(null)
  const [isEdit, setIsEdit] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)

  const [searchKeyword, setSearchKeyword] = useState('')
  const [filterStatus, setFilterStatus] = useState('all')
  const [filterPriority, setFilterPriority] = useState('all')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [total, setTotal] = useState(0)

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    priority: 'medium' as Task['priority'],
    dueDate: '',
    assigneeId: 1,
    assigneeName: '当前用户'
  })

  const fetchTasks = async () => {
    setLoading(true)
    try {
      const res = await getMyTasks({
        page: page - 1,
        pageSize,
        status: filterStatus !== 'all' ? filterStatus : undefined,
        priority: filterPriority !== 'all' ? filterPriority : undefined,
        keyword: searchKeyword || undefined
      })

      if (res && (res as any).data && (res as any).data.list) {
        setTasks((res as any).data.list)
        setTotal((res as any).data.total || 0)
      } else {
        setTasks([])
        setTotal(0)
      }
    } catch (error) {
      toast.error('获取任务列表失败')
      setTasks([])
      setTotal(0)
    } finally {
      setLoading(false)
    }
  }
  const fetchTasksRef = useRef(fetchTasks)
  fetchTasksRef.current = fetchTasks

  useEffect(() => {
    fetchTasksRef.current()
  }, [page, pageSize, fetchTasksRef])

  const filteredTasks = useMemo(() => {
    let result = tasks

    if (searchKeyword) {
      const keyword = searchKeyword.toLowerCase()
      result = result.filter(item =>
        item.title.toLowerCase().includes(keyword) ||
        (item.description && item.description.toLowerCase().includes(keyword))
      )
    }

    if (filterStatus !== 'all') {
      result = result.filter(item => item.status === filterStatus)
    }

    if (filterPriority !== 'all') {
      result = result.filter(item => item.priority === filterPriority)
    }

    return result
  }, [tasks, searchKeyword, filterStatus, filterPriority])

  const paginatedTasks = useMemo(() => {
    const start = (page - 1) * pageSize
    const end = start + pageSize
    return filteredTasks.slice(start, end)
  }, [filteredTasks, page, pageSize])

  const handleCreate = () => {
    setIsEdit(false)
    setEditingId(null)
    setFormData({
      title: '',
      description: '',
      priority: 'medium',
      dueDate: '',
      assigneeId: 1,
      assigneeName: '当前用户'
    })
    setDialogVisible(true)
  }

  const handleEdit = (row: Task) => {
    setIsEdit(true)
    setEditingId(row.id)
    setFormData({
      title: row.title,
      description: row.description || '',
      priority: row.priority,
      dueDate: row.dueDate ? row.dueDate.slice(0, 10) : '',
      assigneeId: row.assigneeId,
      assigneeName: row.assigneeName
    })
    setDialogVisible(true)
  }

  const handleSave = async () => {
    if (!formData.title) {
      toast.error('请输入任务标题')
      return
    }
    if (!formData.dueDate) {
      toast.error('请选择截止日期')
      return
    }

    setLoading(true)
    try {
      const data = {
        title: formData.title,
        description: formData.description,
        priority: formData.priority,
        dueDate: formData.dueDate,
        assigneeId: formData.assigneeId,
        assigneeName: formData.assigneeName,
        status: 'todo' as const
      }

      if (isEdit && editingId) {
        await updateTask(editingId, data)
        toast.success('任务更新成功')
      } else {
        await createTask(data)
        toast.success('任务创建成功')
      }
      setDialogVisible(false)
      fetchTasks()
    } catch (error) {
      toast.error(isEdit ? '更新任务失败' : '创建任务失败')
    } finally {
      setLoading(false)
    }
  }

  const handleViewDetail = (row: Task) => {
    setSelectedTask(row)
    setDetailVisible(true)
  }

  const handleComplete = async (row: Task) => {
    try {
      await updateTask(row.id, { status: 'completed', progress: 100 })
      toast.success('任务已完成')
      fetchTasks()
    } catch (error) {
      toast.error('完成任务失败')
    }
  }

  const handleCancel = async (row: Task) => {
    if (!confirm(`确定要取消任务"${row.title}"吗？`)) return

    try {
      await cancelTask(row.id)
      toast.success('任务已取消')
      fetchTasks()
    } catch (error) {
      toast.error('取消任务失败')
    }
  }

  const resetFilters = () => {
    setSearchKeyword('')
    setFilterStatus('all')
    setFilterPriority('all')
    setPage(1)
    fetchTasks()
  }

  const getStatusVariant = (status: string): 'default' | 'secondary' | 'destructive' | 'outline' => {
    const map: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
      todo: 'outline',
      in_progress: 'default',
      completed: 'secondary',
      cancelled: 'destructive'
    }
    return map[status] || 'secondary'
  }

  const getStatusText = (status: string) => {
    const map: Record<string, string> = {
      todo: '待办',
      in_progress: '进行中',
      completed: '已完成',
      cancelled: '已取消'
    }
    return map[status] || status
  }

  const getPriorityVariant = (priority: string): 'default' | 'secondary' | 'destructive' | 'outline' => {
    const map: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
      low: 'secondary',
      medium: 'outline',
      high: 'default',
      urgent: 'destructive'
    }
    return map[priority] || 'secondary'
  }

  const getPriorityText = (priority: string) => {
    return priorityOptions.find(p => p.value === priority)?.label || priority
  }

  const formatDate = (date: string) => {
    if (!date) return '-'
    return new Date(date).toLocaleDateString('zh-CN')
  }

  const stats = useMemo(() => {
    const todo = tasks.filter(t => t.status === 'todo').length
    const inProgress = tasks.filter(t => t.status === 'in_progress').length
    const completed = tasks.filter(t => t.status === 'completed').length
    const cancelled = tasks.filter(t => t.status === 'cancelled').length
    const urgent = tasks.filter(t => t.priority === 'urgent' && t.status !== 'completed' && t.status !== 'cancelled').length

    return { todo, inProgress, completed, cancelled, urgent, total: tasks.length }
  }, [tasks])

  return (
    <div className="p-6 space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                <ListTodo className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">{stats.total}</div>
                <div className="text-sm text-gray-500">总任务数</div>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">
                <Clock className="w-5 h-5 text-gray-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">{stats.todo}</div>
                <div className="text-sm text-gray-500">待办</div>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-yellow-100 flex items-center justify-center">
                <BarChart3 className="w-5 h-5 text-yellow-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">{stats.inProgress}</div>
                <div className="text-sm text-gray-500">进行中</div>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
                <CheckCircle className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">{stats.completed}</div>
                <div className="text-sm text-gray-500">已完成</div>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center">
                <XCircle className="w-5 h-5 text-red-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">{stats.cancelled}</div>
                <div className="text-sm text-gray-500">已取消</div>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center">
                <AlertTriangle className="w-5 h-5 text-orange-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">{stats.urgent}</div>
                <div className="text-sm text-gray-500">紧急任务</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <CardTitle>任务管理</CardTitle>
            <div className="flex items-center gap-2">
              <Button onClick={handleCreate}>
                <Plus className="w-4 h-4 mr-2" />
                新建任务
              </Button>
              <Button variant="outline" onClick={fetchTasks}>
                <RefreshCw className="w-4 h-4 mr-2" />
                刷新
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-3 mb-6">
            <Input value={searchKeyword} onChange={(e) => setSearchKeyword(e.target.value)} placeholder="搜索任务标题/描述" className="w-48" onKeyDown={(e) => e.key === 'Enter' && fetchTasks()} />
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="w-32">
                <SelectValue placeholder="任务状态" />
              </SelectTrigger>
              <SelectContent>
                {statusOptions.map(status => (
                  <SelectItem key={status.value} value={status.value}>{status.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={filterPriority} onValueChange={setFilterPriority}>
              <SelectTrigger className="w-32">
                <SelectValue placeholder="优先级" />
              </SelectTrigger>
              <SelectContent>
                {priorityOptions.map(priority => (
                  <SelectItem key={priority.value} value={priority.value}>{priority.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button variant="outline" onClick={resetFilters}>重置</Button>
          </div>

          <div className="border rounded-lg overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-48">任务标题</TableHead>
                  <TableHead className="w-24">优先级</TableHead>
                  <TableHead className="w-24">负责人</TableHead>
                  <TableHead className="w-32">截止日期</TableHead>
                  <TableHead className="w-32">进度</TableHead>
                  <TableHead className="w-24">状态</TableHead>
                  <TableHead className="w-44">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginatedTasks.map(row => (
                  <TableRow key={row.id}>
                    <TableCell className="font-medium">{row.title}</TableCell>
                    <TableCell>
                      <Badge variant={getPriorityVariant(row.priority)}>{getPriorityText(row.priority)}</Badge>
                    </TableCell>
                    <TableCell>{row.assigneeName}</TableCell>
                    <TableCell>{formatDate(row.dueDate)}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Progress value={row.progress} className="w-16" />
                        <span className="text-sm text-gray-500">{row.progress}%</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={getStatusVariant(row.status)}>{getStatusText(row.status)}</Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <Button variant="ghost" size="sm" onClick={() => handleViewDetail(row)}>
                          <Eye className="w-4 h-4 mr-1" />
                          详情
                        </Button>
                        {(row.status === 'todo' || row.status === 'in_progress') && (
                          <>
                            <Button variant="ghost" size="sm" onClick={() => handleEdit(row)}>
                              <Edit className="w-4 h-4 mr-1" />
                              编辑
                            </Button>
                            <Button variant="ghost" size="sm" className="text-green-600" onClick={() => handleComplete(row)}>
                              <CheckCircle className="w-4 h-4 mr-1" />
                              完成
                            </Button>
                            <Button variant="ghost" size="sm" className="text-red-600" onClick={() => handleCancel(row)}>
                              取消
                            </Button>
                          </>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
                {paginatedTasks.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8 text-gray-500">暂无任务数据</TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>

          <div className="flex items-center justify-between mt-4">
            <div className="text-sm text-gray-500">共 {total} 条记录</div>
            <div className="flex items-center gap-2">
              <Select value={pageSize.toString()} onValueChange={(v) => { setPageSize(Number(v)); setPage(1); }}>
                <SelectTrigger className="w-[100px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="10">10条/页</SelectItem>
                  <SelectItem value="20">20条/页</SelectItem>
                  <SelectItem value="50">50条/页</SelectItem>
                </SelectContent>
              </Select>
              <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(prev => prev - 1)}>
                上一页
              </Button>
              <span className="text-sm">第 {page} 页</span>
              <Button variant="outline" size="sm" disabled={page >= Math.ceil(total / pageSize)} onClick={() => setPage(prev => prev + 1)}>
                下一页
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Dialog open={dialogVisible} onOpenChange={setDialogVisible}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>{isEdit ? '编辑任务' : '新建任务'}</DialogTitle>
            <DialogDescription>请填写任务信息</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label>任务标题</Label>
              <Input value={formData.title} onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))} placeholder="请输入任务标题" />
            </div>
            <div className="space-y-2">
              <Label>任务描述</Label>
              <textarea value={formData.description} onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))} placeholder="请输入任务描述" rows={3} className="w-full px-3 py-2 border rounded-md resize-none focus:outline-none focus:ring-2 focus:ring-gray-400" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>优先级</Label>
                <Select value={formData.priority} onValueChange={(v) => setFormData(prev => ({ ...prev, priority: v as Task['priority'] }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {priorityOptions.filter(p => p.value !== 'all').map(priority => (
                      <SelectItem key={priority.value} value={priority.value}>{priority.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>截止日期</Label>
                <Input value={formData.dueDate} onChange={(e) => setFormData(prev => ({ ...prev, dueDate: e.target.value }))} type="date" />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogVisible(false)}>取消</Button>
            <Button disabled={loading} onClick={handleSave}>保存</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={detailVisible} onOpenChange={setDetailVisible}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>{selectedTask?.title}</DialogTitle>
          </DialogHeader>
          {selectedTask && (
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-gray-500">优先级</Label>
                  <p><Badge variant={getPriorityVariant(selectedTask.priority)}>{getPriorityText(selectedTask.priority)}</Badge></p>
                </div>
                <div>
                  <Label className="text-gray-500">状态</Label>
                  <p><Badge variant={getStatusVariant(selectedTask.status)}>{getStatusText(selectedTask.status)}</Badge></p>
                </div>
                <div>
                  <Label className="text-gray-500">负责人</Label>
                  <p className="font-medium">{selectedTask.assigneeName}</p>
                </div>
                <div>
                  <Label className="text-gray-500">截止日期</Label>
                  <p className="font-medium">{formatDate(selectedTask.dueDate)}</p>
                </div>
                <div className="col-span-2">
                  <Label className="text-gray-500">进度</Label>
                  <div className="flex items-center gap-2 mt-1">
                    <Progress value={selectedTask.progress} className="flex-1" />
                    <span className="text-sm font-medium">{selectedTask.progress}%</span>
                  </div>
                </div>
              </div>
              <div>
                <Label className="text-gray-500">任务描述</Label>
                <p className="mt-1 whitespace-pre-wrap">{selectedTask.description || '-'}</p>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setDetailVisible(false)}>关闭</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default TasksPage

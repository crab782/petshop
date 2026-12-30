import { useCallback, useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'
import { Plus, Trash2 } from 'lucide-react'
import {
  getOperationProjectDetail,
  createOperationProject,
  updateOperationProject,
  getProjectTasks,
  createProjectTask,
  updateProjectTask,
  deleteProjectTask,
} from '@/api/pms/operation-project'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/Dialog'

const defaultProject = {
  projectName: '',
  projectType: 'operation',
  priority: 'medium',
  status: 'planning',
  description: '',
  goals: '',
  ownerName: '',
  startDate: '',
  endDate: '',
  budget: 0,
}

const defaultTask = {
  taskName: '',
  assigneeName: '',
  status: 'pending',
  dueDate: '',
  description: '',
}

export default function ProjectEditPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const projectId = searchParams.get('id')
  const projectIdNum = Number(projectId)
  const isEdit = Boolean(projectId)

  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [projectForm, setProjectForm] = useState<any>(defaultProject)
  const [tasks, setTasks] = useState<any[]>([])
  const [taskDialogVisible, setTaskDialogVisible] = useState(false)
  const [editingTask, setEditingTask] = useState<any>(null)
  const [taskForm, setTaskForm] = useState<any>(defaultTask)

  const loadDetail = useCallback(async () => {
    if (!projectId) return
    setLoading(true)
    try {
      const detail: any = await getOperationProjectDetail(projectIdNum)
      if (detail && typeof detail === 'object') {
        setProjectForm({
          projectName: detail.projectName || '',
          projectType: detail.projectType || 'operation',
          priority: detail.priority || 'medium',
          status: detail.status || 'planning',
          description: detail.description || '',
          goals: detail.goals || '',
          ownerName: detail.ownerName || '',
          startDate: detail.startDate || '',
          endDate: detail.endDate || '',
          budget: Number(detail.budget ?? 0),
        })
      }
      const taskRes: any = await getProjectTasks(projectIdNum)
      setTasks(Array.isArray(taskRes) ? taskRes : taskRes?.list ?? taskRes?.data ?? [])
    } catch (error) {
      toast.error('加载项目详情失败')
    } finally {
      setLoading(false)
    }
  }, [projectId])

  useEffect(() => { loadDetail() }, [loadDetail])

  const handleSave = async () => {
    if (!projectForm.projectName.trim()) {
      toast.warning('请输入项目名称')
      return
    }
    setSaving(true)
    try {
      const payload = { ...projectForm, budget: Number(projectForm.budget) || 0 }
      if (isEdit && projectId) {
        await updateOperationProject(projectIdNum, payload)
        toast.success('保存成功')
      } else {
        const created: any = await createOperationProject(payload)
        toast.success('创建成功')
        if (created?.id) {
          for (const task of tasks) {
            await createProjectTask(created.id, task)
          }
        }
      }
      navigate('/pms/project/list')
    } catch (error) {
      toast.error(isEdit ? '保存失败' : '创建失败')
    } finally {
      setSaving(false)
    }
  }

  const openCreateTask = () => {
    setEditingTask(null)
    setTaskForm({ ...defaultTask })
    setTaskDialogVisible(true)
  }

  const openEditTask = (task: any) => {
    setEditingTask(task)
    setTaskForm({
      taskName: task.taskName || '',
      assigneeName: task.assigneeName || '',
      status: task.status || 'pending',
      dueDate: task.dueDate || '',
      description: task.description || '',
    })
    setTaskDialogVisible(true)
  }

  const handleTaskSubmit = async () => {
    if (!taskForm.taskName.trim()) {
      toast.warning('请输入任务名称')
      return
    }
    try {
      if (isEdit && projectId) {
        if (editingTask) {
          await updateProjectTask(editingTask.id, taskForm)
          toast.success('任务更新成功')
        } else {
          await createProjectTask(projectIdNum, taskForm)
          toast.success('任务创建成功')
        }
        const taskRes: any = await getProjectTasks(projectIdNum)
        setTasks(Array.isArray(taskRes) ? taskRes : taskRes?.list ?? taskRes?.data ?? [])
      } else if (editingTask) {
        setTasks((prev) => prev.map((t) => (t.id === editingTask.id ? { ...t, ...taskForm } : t)))
      } else {
        setTasks((prev) => [...prev, { ...taskForm, id: `temp-${Date.now()}` }])
      }
      setTaskDialogVisible(false)
    } catch (error) {
      toast.error('任务操作失败')
    }
  }

  const handleDeleteTask = async (task: any) => {
    if (!window.confirm(`确定删除任务「${task.taskName || task.id}」吗？`)) return
    try {
      if (isEdit && projectId) {
        await deleteProjectTask(task.id)
        const taskRes: any = await getProjectTasks(projectIdNum)
        setTasks(Array.isArray(taskRes) ? taskRes : taskRes?.list ?? taskRes?.data ?? [])
      } else {
        setTasks((prev) => prev.filter((t) => t.id !== task.id))
      }
      toast.success('删除成功')
    } catch (error) {
      toast.error('删除失败')
    }
  }

  return (
    <div className="pms-project-edit space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">{isEdit ? '编辑运营项目' : '新建运营项目'}</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="py-8 text-center text-muted-foreground">加载中...</div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label>项目名称</Label>
                <Input value={projectForm.projectName} onChange={(e) => setProjectForm({ ...projectForm, projectName: e.target.value })} placeholder="请输入项目名称" />
              </div>
              <div className="space-y-2">
                <Label>项目类型</Label>
                <Select value={projectForm.projectType} onValueChange={(v) => setProjectForm({ ...projectForm, projectType: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="operation">运营活动</SelectItem>
                    <SelectItem value="marketing">营销推广</SelectItem>
                    <SelectItem value="service">服务提升</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>优先级</Label>
                <Select value={projectForm.priority} onValueChange={(v) => setProjectForm({ ...projectForm, priority: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="high">高</SelectItem>
                    <SelectItem value="medium">中</SelectItem>
                    <SelectItem value="low">低</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>状态</Label>
                <Select value={projectForm.status} onValueChange={(v) => setProjectForm({ ...projectForm, status: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="planning">规划中</SelectItem>
                    <SelectItem value="in_progress">进行中</SelectItem>
                    <SelectItem value="completed">已完成</SelectItem>
                    <SelectItem value="paused">已暂停</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>负责人</Label>
                <Input value={projectForm.ownerName} onChange={(e) => setProjectForm({ ...projectForm, ownerName: e.target.value })} placeholder="请输入负责人" />
              </div>
              <div className="space-y-2">
                <Label>预算 (元)</Label>
                <Input type="number" value={projectForm.budget} onChange={(e) => setProjectForm({ ...projectForm, budget: Number(e.target.value) })} />
              </div>
              <div className="space-y-2">
                <Label>开始日期</Label>
                <Input type="date" value={projectForm.startDate} onChange={(e) => setProjectForm({ ...projectForm, startDate: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label>结束日期</Label>
                <Input type="date" value={projectForm.endDate} onChange={(e) => setProjectForm({ ...projectForm, endDate: e.target.value })} />
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label>项目目标</Label>
                <textarea value={projectForm.goals} onChange={(e) => setProjectForm({ ...projectForm, goals: e.target.value })} className="min-h-[80px] w-full rounded-md border p-2" placeholder="请输入项目目标" />
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label>项目描述</Label>
                <textarea value={projectForm.description} onChange={(e) => setProjectForm({ ...projectForm, description: e.target.value })} className="min-h-[100px] w-full rounded-md border p-2" placeholder="请输入项目描述" />
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg">项目任务</CardTitle>
            <Button onClick={openCreateTask}><Plus className="mr-2 h-4 w-4" /> 新增任务</Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-hidden rounded-lg border">
            <table className="w-full">
              <thead className="bg-muted/50">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium">任务名称</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">负责人</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">状态</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">截止日期</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {tasks.length === 0 ? (
                  <tr><td colSpan={5} className="px-4 py-8 text-center text-muted-foreground">暂无任务</td></tr>
                ) : tasks.map((task) => (
                  <tr key={task.id} className="hover:bg-muted/50">
                    <td className="px-4 py-3 text-sm">{task.taskName || '-'}</td>
                    <td className="px-4 py-3 text-sm">{task.assigneeName || '-'}</td>
                    <td className="px-4 py-3 text-sm">{task.status || '-'}</td>
                    <td className="px-4 py-3 text-sm">{task.dueDate || '-'}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <Button size="sm" variant="outline" onClick={() => openEditTask(task)}>编辑</Button>
                        <Button size="sm" variant="destructive" onClick={() => handleDeleteTask(task)}><Trash2 className="mr-1 h-4 w-4" /> 删除</Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <div className="flex items-center justify-end gap-2">
        <Button variant="outline" onClick={() => navigate('/pms/project/list')}>取消</Button>
        <Button onClick={handleSave} disabled={saving}>{saving ? '保存中...' : '保存项目'}</Button>
      </div>

      <Dialog open={taskDialogVisible} onOpenChange={setTaskDialogVisible}>
        <DialogContent className="sm:max-w-[480px]">
          <DialogHeader><DialogTitle>{editingTask ? '编辑任务' : '新增任务'}</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>任务名称</Label>
              <Input value={taskForm.taskName} onChange={(e) => setTaskForm({ ...taskForm, taskName: e.target.value })} placeholder="请输入任务名称" />
            </div>
            <div className="space-y-2">
              <Label>负责人</Label>
              <Input value={taskForm.assigneeName} onChange={(e) => setTaskForm({ ...taskForm, assigneeName: e.target.value })} placeholder="请输入负责人" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>状态</Label>
                <Select value={taskForm.status} onValueChange={(v) => setTaskForm({ ...taskForm, status: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pending">待开始</SelectItem>
                    <SelectItem value="in_progress">进行中</SelectItem>
                    <SelectItem value="completed">已完成</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>截止日期</Label>
                <Input type="date" value={taskForm.dueDate} onChange={(e) => setTaskForm({ ...taskForm, dueDate: e.target.value })} />
              </div>
            </div>
            <div className="space-y-2">
              <Label>任务描述</Label>
              <textarea value={taskForm.description} onChange={(e) => setTaskForm({ ...taskForm, description: e.target.value })} className="min-h-[80px] w-full rounded-md border p-2" placeholder="请输入任务描述" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setTaskDialogVisible(false)}>取消</Button>
            <Button onClick={handleTaskSubmit}>确定</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

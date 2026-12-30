import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { Card, CardContent, CardHeader } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { ArrowLeft, Plus, AlertTriangle } from 'lucide-react'
import { 
  DndContext, 
  DragEndEvent, 
  DragStartEvent, 
  DragOverlay,
  useSensor,
  useSensors,
  PointerSensor
} from '@dnd-kit/core'
import { 
  SortableContext, 
  verticalListSortingStrategy,
  useSortable,
  arrayMove
} from '@dnd-kit/sortable'
import { getMyTasks, updateTask, type OATask as Task } from '@/api/merchant/oa/task'
import { toast } from 'sonner'

interface TaskColumnProps {
  id: string
  title: string
  tasks: Task[]
  onTaskClick: (task: Task) => void
  count: number
}

interface SortableTaskItemProps {
  task: Task
  onClick: (task: Task) => void
}

const SortableTaskItem = ({ task, onClick }: SortableTaskItemProps) => {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: task.id.toString()
  })

  const style: React.CSSProperties = {
    transform: transform ? `translate3d(${transform.x}px, ${transform.y}px, 0)` : undefined,
    transition,
    opacity: isDragging ? 0.5 : 1
  }

  const getPriorityLabel = (priority: string) => {
    const map: Record<string, string> = {
      low: '低',
      medium: '中',
      high: '高',
      urgent: '紧急'
    }
    return map[priority] || priority
  }

  const getPriorityVariant = (priority: string): 'default' | 'secondary' | 'destructive' | 'outline' => {
    const map: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
      low: 'outline',
      medium: 'default',
      high: 'destructive',
      urgent: 'destructive'
    }
    return map[priority] || 'default'
  }

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('zh-CN')
  }

  const isUrgent = (dueDate: string) => {
    const now = new Date()
    const due = new Date(dueDate)
    const diff = (due.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
    return diff <= 3 && diff > 0
  }

  const isOverdue = (dueDate: string, status: string) => {
    if (status === 'completed') return false
    return new Date(dueDate) < new Date()
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className="bg-background rounded-md p-4 cursor-pointer transition-all hover:shadow-md hover:-translate-y-0.5 border-l-[3px] border-l-transparent hover:border-l-blue-500"
      onClick={() => onClick(task)}
    >
      <div className="flex justify-between items-start mb-2">
        <h4 className="font-medium text-sm line-clamp-2">{task.title}</h4>
        <Badge variant={getPriorityVariant(task.priority)}>
          {getPriorityLabel(task.priority)}
        </Badge>
      </div>
      {task.description && (
        <p className="text-xs text-muted-foreground mb-2 line-clamp-2">{task.description}</p>
      )}
      <div className="flex justify-between items-center text-xs text-muted-foreground">
        <span>{task.assigneeName || '未分配'}</span>
        <div className="flex items-center gap-1">
          {isUrgent(task.dueDate) && <AlertTriangle className="h-3 w-3 text-amber-500" />}
          {isOverdue(task.dueDate, task.status) && (
            <span className="text-red-500">已超期</span>
          )}
          <span>{formatDate(task.dueDate)}</span>
        </div>
      </div>
    </div>
  )
}

const TaskColumn = ({ id, title, tasks, onTaskClick, count }: TaskColumnProps) => {
  return (
    <div className="flex-1 min-w-[300px] bg-muted/50 rounded-lg p-4">
      <div className="flex justify-between items-center mb-4 pb-3 border-b-2 border-gray-400">
        <h3 className="text-base font-semibold">{title}</h3>
        <Badge variant="outline">{count}</Badge>
      </div>
      <div className="flex flex-col gap-3 min-h-[500px]">
        <SortableContext items={tasks.map(t => t.id.toString())} strategy={verticalListSortingStrategy}>
          {tasks.map(task => (
            <SortableTaskItem key={task.id} task={task} onClick={onTaskClick} />
          ))}
        </SortableContext>
        {tasks.length === 0 && (
          <div className="text-center text-muted-foreground py-8">
            暂无任务
          </div>
        )}
      </div>
    </div>
  )
}

const TaskKanban = () => {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [todoTasks, setTodoTasks] = useState<Task[]>([])
  const [inProgressTasks, setInProgressTasks] = useState<Task[]>([])
  const [completedTasks, setCompletedTasks] = useState<Task[]>([])
  const [activeTask, setActiveTask] = useState<Task | null>(null)

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  )

  const fetchTaskList = useCallback(async () => {
    setLoading(true)
    try {
      const res = await getMyTasks({ page: 1, pageSize: 100, status: undefined })
      const list = res.list || res.data || []
      setTodoTasks(list.filter(t => t.status === 'todo'))
      setInProgressTasks(list.filter(t => t.status === 'in_progress'))
      setCompletedTasks(list.filter(t => t.status === 'completed'))
    } catch (error) {
      console.error('获取任务列表失败:', error)
      toast.error('获取任务列表失败')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void fetchTaskList()
  }, [fetchTaskList])

  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event
    const task = [...todoTasks, ...inProgressTasks, ...completedTasks].find(
      t => t.id.toString() === active.id
    )
    if (task) {
      setActiveTask(task)
    }
  }

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event
    setActiveTask(null)

    if (!over) return

    const activeId = active.id.toString()
    const overId = over.id

    // 确定目标列
    let targetStatus: string
    if (overId === 'todo-column' || todoTasks.some(t => t.id.toString() === overId)) {
      targetStatus = 'todo'
    } else if (overId === 'inprogress-column' || inProgressTasks.some(t => t.id.toString() === overId)) {
      targetStatus = 'in_progress'
    } else if (overId === 'completed-column' || completedTasks.some(t => t.id.toString() === overId)) {
      targetStatus = 'completed'
    } else {
      return
    }

    // 找到任务
    const task = [...todoTasks, ...inProgressTasks, ...completedTasks].find(
      t => t.id.toString() === activeId
    )

    if (!task || task.status === targetStatus) return

    try {
      await updateTask(task.id, { status: targetStatus as any })
      toast.success('更新成功')
      void fetchTaskList()
    } catch (error) {
      console.error('更新任务状态失败:', error)
      toast.error('更新任务状态失败')
    }
  }

  const handleTaskClick = (task: Task) => {
    navigate(`/merchant/oa/tasks/detail?id=${task.id}`)
  }

  const goBack = () => {
    navigate('/merchant/oa/tasks')
  }

  const stats = {
    total: todoTasks.length + inProgressTasks.length + completedTasks.length,
    overdue: [...todoTasks, ...inProgressTasks].filter(
      t => new Date(t.dueDate) < new Date()
    ).length
  }

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  return (
    <div className="p-6 max-w-[1600px] mx-auto">
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center gap-4">
            <Button variant="ghost" onClick={goBack} className="flex items-center gap-2">
              <ArrowLeft className="w-4 h-4" />
              返回
            </Button>
            <h2 className="text-xl font-semibold flex-1">任务看板</h2>
            <div className="flex gap-2">
              <Badge variant="outline">总计：{stats.total}</Badge>
              <Badge variant="destructive">超期：{stats.overdue}</Badge>
            </div>
            <Button onClick={() => navigate('/merchant/oa/tasks/create')} className="flex items-center gap-2">
              <Plus className="w-4 h-4" />
              创建任务
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <DndContext
            sensors={sensors}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
          >
            <div className="flex gap-5 overflow-x-auto min-h-[600px]">
              <TaskColumn
                id="todo"
                title="待处理"
                tasks={todoTasks}
                onTaskClick={handleTaskClick}
                count={todoTasks.length}
              />
              <TaskColumn
                id="inprogress"
                title="进行中"
                tasks={inProgressTasks}
                onTaskClick={handleTaskClick}
                count={inProgressTasks.length}
              />
              <TaskColumn
                id="completed"
                title="已完成"
                tasks={completedTasks}
                onTaskClick={handleTaskClick}
                count={completedTasks.length}
              />
            </div>
            <DragOverlay>
              {activeTask && (
                <div className="bg-background rounded-md p-4 shadow-lg border-l-[3px] border-l-blue-500 w-[300px]">
                  <h4 className="font-medium text-sm mb-2">{activeTask.title}</h4>
                  <p className="text-xs text-muted-foreground">{activeTask.assigneeName || '未分配'}</p>
                </div>
              )}
            </DragOverlay>
          </DndContext>
        </CardContent>
      </Card>
    </div>
  )
}

export default TaskKanban

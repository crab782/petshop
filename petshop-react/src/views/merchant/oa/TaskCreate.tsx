import { useState, useEffect, useCallback } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import { ArrowLeft } from 'lucide-react'
import { createTask, getTaskDetail, updateTask, type OATask } from '@/api/merchant/oa/task'
import { toast } from 'sonner'

// Zod Schema 定义
const taskFormSchema = z.object({
  title: z.string({
    required_error: '请输入任务标题'
  }).min(2, '任务标题至少 2 个字符').max(200, '任务标题不能超过 200 字'),
  description: z.string().max(1000, '任务描述不能超过 1000 字').optional(),
  assigneeId: z.number({
    required_error: '请选择负责人'
  }).min(1, '请选择负责人'),
  priority: z.enum(['low', 'medium', 'high', 'urgent'], {
    required_error: '请选择优先级'
  }),
  dueDate: z.string({
    required_error: '请选择截止时间'
  }).regex(/^\d{4}-\d{2}-\d{2}$/, '日期格式不正确')
})

type TaskFormData = z.infer<typeof taskFormSchema>

const priorityOptions = [
  { value: 'low', label: '低' },
  { value: 'medium', label: '中' },
  { value: 'high', label: '高' },
  { value: 'urgent', label: '紧急' }
]

// 示例员工列表（TODO: 从 API 获取）
const staffList = [
  { id: 1, name: '张三' },
  { id: 2, name: '李四' },
  { id: 3, name: '王五' },
  { id: 4, name: '赵六' }
]

const TaskCreate = () => {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const [loading, setLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  
  const taskId = searchParams.get('id')
  const isEdit = !!taskId

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
    setValue
  } = useForm<TaskFormData>({
    resolver: zodResolver(taskFormSchema),
    defaultValues: {
      title: '',
      description: '',
      priority: 'medium',
      dueDate: '',
      assigneeId: 0 as any
    }
  })

  const watchedTitle = watch('title')
  const watchedDescription = watch('description')

  const loadTaskDetail = useCallback(async (id: string) => {
    setLoading(true)
    try {
      const task = await getTaskDetail(Number(id))
      setValue('title', task.title)
      setValue('description', task.description || '')
      setValue('assigneeId', task.assigneeId)
      setValue('priority', task.priority)
      setValue('dueDate', task.dueDate.split('T')[0])
    } catch (error) {
      console.error('获取任务详情失败:', error)
      toast.error('获取任务详情失败')
    } finally {
      setLoading(false)
    }
  }, [setValue])

  useEffect(() => {
    if (isEdit && taskId) {
      void loadTaskDetail(taskId)
    }
  }, [isEdit, taskId, loadTaskDetail])

  const onSubmit = async (data: TaskFormData) => {
    setSubmitting(true)
    try {
      if (isEdit && taskId) {
        await updateTask(Number(taskId), data)
        toast.success('更新成功')
      } else {
        await createTask(data)
        toast.success('创建成功')
      }
      navigate('/merchant/oa/tasks')
    } catch (error: any) {
      console.error('提交任务失败:', error)
      toast.error(error.message || '提交任务失败')
    } finally {
      setSubmitting(false)
    }
  }

  const goBack = () => {
    navigate(-1)
  }

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <Card className="shadow-sm">
        <CardHeader className="flex flex-row items-center gap-4 pb-4">
          <Button variant="ghost" size="sm" onClick={goBack}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            返回
          </Button>
          <CardTitle className="text-xl">
            {isEdit ? '编辑任务' : '创建任务'}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {/* 任务标题 */}
            <div className="space-y-2">
              <Label className="inline-block w-[120px]">
                任务标题 <span className="text-red-500">*</span>
              </Label>
              <Input
                {...register('title')}
                placeholder="请输入任务标题"
                maxLength={200}
                className={errors.title ? 'border-red-500' : ''}
              />
              <p className="text-xs text-muted-foreground text-right">
                {watchedTitle?.length || 0}/200
              </p>
              {errors.title && (
                <p className="text-sm text-red-500">{errors.title.message}</p>
              )}
            </div>

            {/* 任务描述 */}
            <div className="space-y-2">
              <Label className="inline-block w-[120px] align-top pt-2">
                任务描述
              </Label>
              <textarea
                {...register('description')}
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm min-h-[120px] focus:outline-none focus:ring-2 focus:ring-ring"
                placeholder="请输入任务描述"
                maxLength={1000}
              />
              <p className="text-xs text-muted-foreground text-right">
                {watchedDescription?.length || 0}/1000
              </p>
              {errors.description && (
                <p className="text-sm text-red-500">{errors.description.message}</p>
              )}
            </div>

            {/* 负责人 */}
            <div className="space-y-2">
              <Label className="inline-block w-[120px]">
                负责人 <span className="text-red-500">*</span>
              </Label>
              <select
                {...register('assigneeId', { valueAsNumber: true })}
                className={`w-full rounded-md border bg-background px-3 py-2 text-sm ${
                  errors.assigneeId ? 'border-red-500' : 'border-input'
                }`}
              >
                <option value={0}>请选择负责人</option>
                {staffList.map(staff => (
                  <option key={staff.id} value={staff.id}>
                    {staff.name}
                  </option>
                ))}
              </select>
              {errors.assigneeId && (
                <p className="text-sm text-red-500">{errors.assigneeId.message}</p>
              )}
            </div>

            {/* 优先级 */}
            <div className="space-y-2">
              <Label className="inline-block w-[120px]">
                优先级 <span className="text-red-500">*</span>
              </Label>
              <select
                {...register('priority')}
                className={`w-full rounded-md border bg-background px-3 py-2 text-sm ${
                  errors.priority ? 'border-red-500' : 'border-input'
                }`}
              >
                <option value="">请选择优先级</option>
                {priorityOptions.map(option => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              {errors.priority && (
                <p className="text-sm text-red-500">{errors.priority.message}</p>
              )}
            </div>

            {/* 截止时间 */}
            <div className="space-y-2">
              <Label className="inline-block w-[120px]">
                截止时间 <span className="text-red-500">*</span>
              </Label>
              <Input
                {...register('dueDate')}
                type="date"
                className={errors.dueDate ? 'border-red-500' : ''}
              />
              {errors.dueDate && (
                <p className="text-sm text-red-500">{errors.dueDate.message}</p>
              )}
            </div>

            {/* 提交按钮 */}
            <div className="flex gap-3 pt-4">
              <Button type="button" variant="outline" onClick={goBack}>
                取消
              </Button>
              <Button type="submit" disabled={submitting}>
                {submitting ? '提交中...' : isEdit ? '更新任务' : '创建任务'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}

export default TaskCreate

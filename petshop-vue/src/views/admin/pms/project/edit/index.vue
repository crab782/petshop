<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { toast } from 'sonner'
import { ArrowLeft, Plus, Trash2, Save, FileText } from 'lucide-vue-next'
import type {
  OperationProject,
  OperationProjectRequest,
  ProjectTask,
  ProjectTaskRequest
} from '@/api/pms/operation-project'
import {
  getOperationProjectDetail,
  createOperationProject,
  updateOperationProject,
  createProjectTask,
  updateProjectTask,
  deleteProjectTask
} from '@/api/pms/operation-project'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardContent, CardTitle, CardDescription } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogTrigger, DialogDescription } from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'
import { DatePicker } from '@/components/ui/date-picker'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table'

const router = useRouter()
const route = useRoute()

// 表单引用
const formRef = ref<HTMLFormElement>()

// 是否编辑模式
const isEditMode = computed(() => !!route.query.id)

// 加载状态
const loading = ref(false)
const submitting = ref(false)

// 表单数据
const formData = reactive<OperationProjectRequest & {
  id?: number
  actualResult?: string
  status?: string
}>({
  projectName: '',
  projectType: 'promotion',
  description: '',
  startDate: '',
  endDate: '',
  budget: undefined,
  targetAudience: '',
  expectedResult: '',
  managerId: undefined
})

// 任务列表
const tasks = ref<ProjectTask[]>([])

// 新增任务对话框
const taskDialogOpen = ref(false)
const taskFormData = reactive<ProjectTaskRequest>({
  taskName: '',
  description: '',
  assigneeId: undefined,
  dueDate: '',
  priority: 'medium'
})

// 项目类型选项
const projectTypeOptions = [
  { label: '推广活动', value: 'promotion' },
  { label: '营销活动', value: 'activity' },
  { label: '合作项目', value: 'cooperation' }
]

// 任务优先级选项
const priorityOptions = [
  { label: '低', value: 'low', variant: 'secondary' },
  { label: '中', value: 'medium', variant: 'default' },
  { label: '高', value: 'high', variant: 'warning' },
  { label: '紧急', value: 'urgent', variant: 'destructive' }
]

// 获取优先级样式
const getPriorityVariant = (priority: string) => {
  const option = priorityOptions.find(p => p.value === priority)
  return option?.variant || 'default'
}

// 获取优先级标签
const getPriorityLabel = (priority: string) => {
  const option = priorityOptions.find(p => p.value === priority)
  return option?.label || priority
}

// 获取任务状态样式
const getTaskStatusVariant = (status: string) => {
  if (status === 'completed') return 'success'
  if (status === 'in_progress') return 'default'
  return 'secondary'
}

// 获取任务状态标签
const getTaskStatusLabel = (status: string) => {
  if (status === 'completed') return '已完成'
  if (status === 'in_progress') return '进行中'
  return '待处理'
}

// 获取项目详情
const fetchProjectDetail = async () => {
  const projectId = route.query.id
  if (!projectId) return

  loading.value = true
  try {
    const response = await getOperationProjectDetail(Number(projectId))
    const data = response.data
    Object.assign(formData, {
      id: data.id,
      projectName: data.projectName,
      projectType: data.projectType,
      description: data.description,
      startDate: data.startDate,
      endDate: data.endDate,
      budget: data.budget,
      targetAudience: data.targetAudience,
      expectedResult: data.expectedResult,
      actualResult: data.actualResult,
      status: data.status,
      managerId: data.managerId
    })

    // 加载任务列表
    await fetchTasks(Number(projectId))
  } catch (error) {
    toast.error('获取项目详情失败')
    console.error('Error fetching project detail:', error)
  } finally {
    loading.value = false
  }
}

// 获取任务列表
const fetchTasks = async (projectId: number) => {
  try {
    // 这里简化处理，实际应该调用 API
    tasks.value = []
  } catch (error) {
    console.error('Error fetching tasks:', error)
  }
}

// 添加任务
const handleAddTask = () => {
  taskDialogOpen.value = true
}

// 保存任务
const handleSaveTask = async () => {
  if (!formData.id) {
    toast.warning('请先保存项目信息')
    return
  }

  try {
    await createProjectTask(formData.id, taskFormData)
    toast.success('任务添加成功')
    taskDialogOpen.value = false
    // 重置任务表单
    Object.assign(taskFormData, {
      taskName: '',
      description: '',
      assigneeId: undefined,
      dueDate: '',
      priority: 'medium'
    })
    await fetchTasks(formData.id!)
  } catch (error) {
    toast.error('添加任务失败')
    console.error('Error adding task:', error)
  }
}

// 删除任务
const handleDeleteTask = async (task: ProjectTask) => {
  if (!formData.id) return

  try {
    await deleteProjectTask(formData.id, task.id)
    toast.success('删除成功')
    await fetchTasks(formData.id)
  } catch (error) {
    toast.error('删除失败')
    console.error('Error deleting task:', error)
  }
}

// 提交表单
const handleSubmit = async () => {
  if (!formRef.value) return

  // 简单验证
  if (!formData.projectName) {
    toast.error('请输入项目名称')
    return
  }
  if (!formData.projectType) {
    toast.error('请选择项目类型')
    return
  }
  if (!formData.startDate) {
    toast.error('请选择开始日期')
    return
  }
  if (!formData.endDate) {
    toast.error('请选择结束日期')
    return
  }

  // 日期范围验证
  if (formData.startDate && formData.endDate) {
    const start = new Date(formData.startDate)
    const end = new Date(formData.endDate)
    if (end < start) {
      toast.error('结束日期不能早于开始日期')
      return
    }
  }

  submitting.value = true
  try {
    const data = {
      projectName: formData.projectName,
      projectType: formData.projectType,
      description: formData.description,
      startDate: formData.startDate,
      endDate: formData.endDate,
      budget: formData.budget,
      targetAudience: formData.targetAudience,
      expectedResult: formData.expectedResult,
      managerId: formData.managerId
    }

    if (isEditMode.value && formData.id) {
      await updateOperationProject(formData.id, data)
      toast.success('更新成功')
    } else {
      await createOperationProject(data)
      toast.success('创建成功')
    }

    router.push('/admin/pms/project/list')
  } catch (error) {
    toast.error(isEditMode.value ? '更新失败' : '创建失败')
    console.error('Error saving project:', error)
  } finally {
    submitting.value = false
  }
}

// 保存草稿
const handleSaveDraft = async () => {
  if (!formRef.value) return

  // 简单验证
  if (!formData.projectName) {
    toast.error('请输入项目名称')
    return
  }

  submitting.value = true
  try {
    const data: any = {
      projectName: formData.projectName,
      projectType: formData.projectType,
      description: formData.description,
      startDate: formData.startDate,
      endDate: formData.endDate,
      budget: formData.budget,
      targetAudience: formData.targetAudience,
      expectedResult: formData.expectedResult,
      managerId: formData.managerId,
      status: 'planning'
    }

    if (isEditMode.value && formData.id) {
      await updateOperationProject(formData.id, data)
      toast.success('草稿保存成功')
    } else {
      await createOperationProject(data)
      toast.success('草稿保存成功')
    }

    router.push('/admin/pms/project/list')
  } catch (error) {
    toast.error('保存草稿失败')
    console.error('Error saving draft:', error)
  } finally {
    submitting.value = false
  }
}

// 取消返回
const handleCancel = () => {
  router.back()
}

onMounted(() => {
  if (isEditMode.value) {
    fetchProjectDetail()
  }
})
</script>

<template>
  <div class="project-edit space-y-6">
    <Card>
      <CardHeader class="flex flex-row items-center justify-between space-y-0 pb-4">
        <div>
          <CardTitle class="text-2xl font-bold">
            {{ isEditMode ? '编辑项目' : '新建项目' }}
          </CardTitle>
          <CardDescription>
            {{ isEditMode ? '修改项目信息' : '创建新的运营项目' }}
          </CardDescription>
        </div>
        <Button variant="outline" @click="handleCancel">
          <ArrowLeft class="mr-2 h-4 w-4" />
          返回
        </Button>
      </CardHeader>
      <CardContent>
        <form ref="formRef" class="space-y-6">
          <!-- 基本信息 -->
          <div class="space-y-4">
            <div class="flex items-center space-x-2">
              <FileText class="h-5 w-5 text-primary" />
              <h3 class="text-lg font-semibold">基本信息</h3>
            </div>
            <div class="border-t" />
            
            <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div class="space-y-2">
                <Label for="projectName">项目名称 <span class="text-destructive">*</span></Label>
                <Input
                  id="projectName"
                  v-model="formData.projectName"
                  placeholder="请输入项目名称"
                  maxlength="100"
                />
              </div>

              <div class="space-y-2">
                <Label for="projectType">项目类型 <span class="text-destructive">*</span></Label>
                <Select v-model="formData.projectType">
                  <SelectTrigger>
                    <SelectValue placeholder="请选择项目类型" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem
                      v-for="option in projectTypeOptions"
                      :key="option.value"
                      :value="option.value"
                    >
                      {{ option.label }}
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div class="space-y-2 md:col-span-2">
                <Label for="description">项目描述</Label>
                <textarea
                  id="description"
                  v-model="formData.description"
                  class="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                  placeholder="请输入项目描述"
                  rows="4"
                />
              </div>

              <div class="space-y-2">
                <Label for="startDate">开始日期 <span class="text-destructive">*</span></Label>
                <DatePicker
                  id="startDate"
                  v-model="formData.startDate"
                  placeholder="选择开始日期"
                />
              </div>

              <div class="space-y-2">
                <Label for="endDate">结束日期 <span class="text-destructive">*</span></Label>
                <DatePicker
                  id="endDate"
                  v-model="formData.endDate"
                  placeholder="选择结束日期"
                />
              </div>

              <div class="space-y-2">
                <Label for="budget">项目预算</Label>
                <div class="relative">
                  <span class="absolute left-3 top-2.5 text-muted-foreground">¥</span>
                  <Input
                    id="budget"
                    v-model.number="formData.budget"
                    type="number"
                    min="0"
                    step="1000"
                    placeholder="0.00"
                    class="pl-7"
                  />
                </div>
              </div>

              <div class="space-y-2">
                <Label for="managerId">项目负责人</Label>
                <Select v-model="formData.managerId">
                  <SelectTrigger>
                    <SelectValue placeholder="请选择负责人" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">张三</SelectItem>
                    <SelectItem value="2">李四</SelectItem>
                    <SelectItem value="3">王五</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          <!-- 目标与预期 -->
          <div class="space-y-4">
            <div class="flex items-center space-x-2">
              <FileText class="h-5 w-5 text-primary" />
              <h3 class="text-lg font-semibold">目标与预期</h3>
            </div>
            <div class="border-t" />
            
            <div class="space-y-4">
              <div class="space-y-2">
                <Label for="targetAudience">目标受众</Label>
                <textarea
                  id="targetAudience"
                  v-model="formData.targetAudience"
                  class="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                  placeholder="请描述目标受众群体"
                  rows="3"
                />
              </div>

              <div class="space-y-2">
                <Label for="expectedResult">预期结果</Label>
                <textarea
                  id="expectedResult"
                  v-model="formData.expectedResult"
                  class="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                  placeholder="请描述预期达成的结果"
                  rows="3"
                />
              </div>

              <!-- 编辑模式显示实际结果 -->
              <div v-if="isEditMode" class="space-y-2">
                <Label for="actualResult">实际结果</Label>
                <textarea
                  id="actualResult"
                  v-model="formData.actualResult"
                  class="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                  placeholder="请描述实际达成的结果"
                  rows="3"
                />
              </div>
            </div>
          </div>

          <!-- 任务分解 -->
          <div v-if="isEditMode" class="space-y-4">
            <div class="flex items-center justify-between">
              <div class="flex items-center space-x-2">
                <FileText class="h-5 w-5 text-primary" />
                <h3 class="text-lg font-semibold">任务分解</h3>
              </div>
              <Button type="button" size="sm" @click="handleAddTask">
                <Plus class="mr-1 h-4 w-4" />
                添加任务
              </Button>
            </div>
            <div class="border-t" />
            
            <div class="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>任务名称</TableHead>
                    <TableHead>任务描述</TableHead>
                    <TableHead>负责人</TableHead>
                    <TableHead>截止日期</TableHead>
                    <TableHead>优先级</TableHead>
                    <TableHead>状态</TableHead>
                    <TableHead class="text-right">操作</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <TableRow v-for="task in tasks" :key="task.id">
                    <TableCell class="font-medium">{{ task.taskName }}</TableCell>
                    <TableCell>{{ task.description }}</TableCell>
                    <TableCell>{{ task.assigneeName || '-' }}</TableCell>
                    <TableCell>{{ task.dueDate }}</TableCell>
                    <TableCell>
                      <Badge :variant="getPriorityVariant(task.priority) as any">
                        {{ getPriorityLabel(task.priority) }}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge :variant="getTaskStatusVariant(task.status) as any">
                        {{ getTaskStatusLabel(task.status) }}
                      </Badge>
                    </TableCell>
                    <TableCell class="text-right">
                      <div class="flex justify-end space-x-2">
                        <Button variant="ghost" size="sm">编辑</Button>
                        <Button variant="ghost" size="sm" @click="handleDeleteTask(task)">
                          <Trash2 class="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                  <TableRow v-if="tasks.length === 0">
                    <TableCell :colspan="7" class="text-center py-8 text-muted-foreground">
                      暂无任务，请添加任务
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </div>
          </div>

          <!-- 提交按钮 -->
          <div class="flex items-center space-x-2 border-t pt-4">
            <Button type="button" @click="handleSubmit" :disabled="submitting">
              <Save class="mr-2 h-4 w-4" />
              {{ isEditMode ? '保存修改' : '创建项目' }}
            </Button>
            <Button type="button" variant="outline" @click="handleSaveDraft" :disabled="submitting">
              保存草稿
            </Button>
            <Button type="button" variant="outline" @click="handleCancel">
              取消
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>

    <!-- 新增任务对话框 -->
    <Dialog v-model:open="taskDialogOpen">
      <DialogContent class="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>添加任务</DialogTitle>
          <DialogDescription>
            填写任务信息以添加到项目中
          </DialogDescription>
        </DialogHeader>
        <div class="space-y-4 py-4">
          <div class="space-y-2">
            <Label for="taskName">任务名称 <span class="text-destructive">*</span></Label>
            <Input
              id="taskName"
              v-model="taskFormData.taskName"
              placeholder="请输入任务名称"
            />
          </div>
          <div class="space-y-2">
            <Label for="taskDescription">任务描述</Label>
            <textarea
              id="taskDescription"
              v-model="taskFormData.description"
              class="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              placeholder="请输入任务描述"
              rows="3"
            />
          </div>
          <div class="space-y-2">
            <Label for="taskAssignee">负责人</Label>
            <Select v-model="taskFormData.assigneeId">
              <SelectTrigger>
                <SelectValue placeholder="请选择负责人" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="1">张三</SelectItem>
                <SelectItem value="2">李四</SelectItem>
                <SelectItem value="3">王五</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="space-y-2">
            <Label for="taskDueDate">截止日期</Label>
            <DatePicker
              id="taskDueDate"
              v-model="taskFormData.dueDate"
              placeholder="选择截止日期"
            />
          </div>
          <div class="space-y-2">
            <Label for="taskPriority">优先级</Label>
            <Select v-model="taskFormData.priority">
              <SelectTrigger>
                <SelectValue placeholder="请选择优先级" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem
                  v-for="option in priorityOptions"
                  :key="option.value"
                  :value="option.value"
                >
                  {{ option.label }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="taskDialogOpen = false">取消</Button>
          <Button @click="handleSaveTask">确定</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>

<style scoped>
.project-edit {
  padding: 1.5rem;
}
</style>

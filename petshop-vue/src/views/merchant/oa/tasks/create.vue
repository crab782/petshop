<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { toast } from 'sonner'
import { ArrowLeft } from 'lucide-vue-next'
import type { Task, CreateTaskData, Staff } from '@/api/oa'
import { createTask, updateTask, getTaskById, getStaffList } from '@/api/oa'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardContent, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select'

const route = useRoute()
const router = useRouter()
const formRef = ref<HTMLFormElement>()

const loading = ref(false)
const submitting = ref(false)

const formData = reactive<CreateTaskData>({
  title: '',
  description: '',
  assigneeId: 0,
  priority: 'medium',
  dueDate: ''
})

const priorityOptions = [
  { value: 'low', label: '低' },
  { value: 'medium', label: '中' },
  { value: 'high', label: '高' },
  { value: 'urgent', label: '紧急' }
]

const staffList = ref<Staff[]>([])
const isEdit = ref(false)
const taskId = ref<number | undefined>()

const getStaffListData = async () => {
  try {
    const res = await getStaffList()
    staffList.value = res
  } catch (error) {
    console.error('获取员工列表失败:', error)
  }
}

const getTaskDetail = async (id: number) => {
  loading.value = true
  try {
    const task = await getTaskById(id)
    formData.title = task.title
    formData.description = task.description || ''
    formData.assigneeId = task.assigneeId
    formData.priority = task.priority
    formData.dueDate = task.dueDate.split('T')[0]
  } catch (error) {
    console.error('获取任务详情失败:', error)
  } finally {
    loading.value = false
  }
}

const submitForm = async () => {
  if (!formRef.value) return

  const form = formRef.value
  const titleInput = form.querySelector('[name="title"]') as HTMLInputElement
  const descriptionInput = form.querySelector('[name="description"]') as HTMLTextAreaElement
  const assigneeSelect = form.querySelector('[name="assigneeId"]') as HTMLSelectElement
  const prioritySelect = form.querySelector('[name="priority"]') as HTMLSelectElement
  const dueDateInput = form.querySelector('[name="dueDate"]') as HTMLInputElement

  if (!formData.title || formData.title.length < 2 || formData.title.length > 200) {
    toast.error('请输入2到200个字符的任务标题')
    return
  }
  if (!formData.assigneeId) {
    toast.error('请选择负责人')
    return
  }
  if (!formData.priority) {
    toast.error('请选择优先级')
    return
  }
  if (!formData.dueDate) {
    toast.error('请选择截止时间')
    return
  }

  submitting.value = true
  try {
    if (isEdit.value && taskId.value) {
      await updateTask(taskId.value, formData as Partial<Task>)
      toast.success('更新成功')
    } else {
      await createTask(formData)
      toast.success('创建成功')
    }
    router.push('/merchant/oa/tasks')
  } catch (error) {
    console.error('提交任务失败:', error)
  } finally {
    submitting.value = false
  }
}

const goBack = () => {
  router.back()
}

onMounted(async () => {
  await getStaffListData()

  const id = route.query.id as string
  if (id) {
    isEdit.value = true
    taskId.value = Number(id)
    await getTaskDetail(taskId.value)
  }
})
</script>

<template>
  <div class="p-6 max-w-4xl mx-auto">
    <Card v-if="!loading" class="shadow-sm">
      <CardHeader class="flex flex-row items-center gap-4 pb-4">
        <Button variant="ghost" size="sm" @click="goBack">
          <ArrowLeft class="w-4 h-4 mr-2" />
          返回
        </Button>
        <CardTitle class="text-xl">{{ isEdit ? '编辑任务' : '创建任务' }}</CardTitle>
      </CardHeader>
      <CardContent>
        <form ref="formRef" class="space-y-6">
          <div class="space-y-2">
            <label class="text-sm font-medium inline-block w-[120px]">任务标题</label>
            <Input
              v-model="formData.title"
              name="title"
              placeholder="请输入任务标题"
              maxlength="200"
            />
            <p class="text-xs text-muted-foreground">{{ formData.title.length }}/200</p>
          </div>

          <div class="space-y-2">
            <label class="text-sm font-medium inline-block w-[120px] align-top pt-2">任务描述</label>
            <textarea
              v-model="formData.description"
              name="description"
              class="flex min-h-[120px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              placeholder="请输入任务描述（选填）"
            />
          </div>

          <div class="space-y-2">
            <label class="text-sm font-medium inline-block w-[120px]">负责人</label>
            <Select v-model:model-value="formData.assigneeId as any">
              <SelectTrigger name="assigneeId" class="w-full">
                <SelectValue placeholder="请选择负责人" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem
                  v-for="staff in staffList"
                  :key="staff.id"
                  :value="(staff.id as any)"
                >
                  {{ staff.name }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div class="space-y-2">
            <label class="text-sm font-medium inline-block w-[120px]">优先级</label>
            <Select v-model:model-value="formData.priority">
              <SelectTrigger name="priority" class="w-full">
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

          <div class="space-y-2">
            <label class="text-sm font-medium inline-block w-[120px]">截止时间</label>
            <Input
              v-model="formData.dueDate"
              name="dueDate"
              type="datetime-local"
              class="w-full"
            />
          </div>

          <div class="flex gap-3">
            <Button type="button" variant="default" :loading="submitting" @click="submitForm">
              {{ isEdit ? '保存' : '创建' }}
            </Button>
            <Button type="button" variant="outline" @click="goBack">取消</Button>
          </div>
        </form>
      </CardContent>
    </Card>
    <div v-else class="flex items-center justify-center h-64">
      <div class="text-muted-foreground">加载中...</div>
    </div>
  </div>
</template>

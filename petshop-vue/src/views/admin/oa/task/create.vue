<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { toast } from 'sonner'
import { createTask, type TaskPriority, type TaskType } from '@/api/admin/oa/task'
import { ArrowLeft, X, FileText } from 'lucide-vue-next'
import { useRouter } from 'vue-router'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { FileUpload } from '@/components/ui/file-upload'

const router = useRouter()

const loading = ref(false)
const submitLoading = ref(false)

const formData = ref({
  title: '',
  description: '',
  type: 'daily' as TaskType,
  priority: 'medium' as TaskPriority,
  assigneeId: 0,
  dueDate: '',
  startDate: '',
  estimatedHours: 0,
  tags: [] as string[],
  attachments: [] as Array<{ name: string; url: string; size: number; type: string }>
})

const tagInput = ref('')

const typeOptions = [
  { value: 'daily', label: '日常工作' },
  { value: 'project', label: '项目任务' },
  { value: 'temporary', label: '临时任务' },
  { value: 'meeting', label: '会议任务' },
  { value: 'document', label: '文档任务' },
  { value: 'other', label: '其他' }
]

const priorityOptions = [
  { value: 'low', label: '低' },
  { value: 'medium', label: '中' },
  { value: 'high', label: '高' },
  { value: 'urgent', label: '紧急' }
]

const assigneeOptions = ref([
  { id: 1, name: '张三' },
  { id: 2, name: '李四' },
  { id: 3, name: '王五' },
  { id: 4, name: '赵六' },
  { id: 5, name: '钱七' }
])

const handleStartTimeChange = (value: string) => {
  if (value && formData.value.dueDate) {
    const start = new Date(value).getTime()
    const due = new Date(formData.value.dueDate).getTime()
    if (start >= due) {
      formData.value.startDate = ''
      toast.warning('开始时间必须早于截止日期')
    }
  }
}

const handleDueDateChange = (value: string) => {
  if (value && formData.value.startDate) {
    const start = new Date(formData.value.startDate).getTime()
    const due = new Date(value).getTime()
    if (start >= due) {
      formData.value.dueDate = ''
      toast.warning('截止日期必须晚于开始时间')
    }
  }
}

const handleSubmit = async () => {
  if (!formData.value.title.trim()) {
    toast.warning('请输入任务标题')
    return
  }
  if (!formData.value.assigneeId) {
    toast.warning('请选择执行人')
    return
  }
  if (!formData.value.dueDate) {
    toast.warning('请选择截止日期')
    return
  }

  submitLoading.value = true
  try {
    await createTask({
      title: formData.value.title,
      description: formData.value.description,
      type: formData.value.type,
      priority: formData.value.priority,
      assigneeId: formData.value.assigneeId,
      dueDate: formData.value.dueDate,
      startDate: formData.value.startDate,
      estimatedHours: formData.value.estimatedHours || undefined,
      tags: formData.value.tags,
      attachments: formData.value.attachments
    })
    toast.success('任务创建成功')
    router.push('/admin/oa/task')
  } catch (error) {
    toast.error('任务创建失败')
    console.error('Error creating task:', error)
  } finally {
    submitLoading.value = false
  }
}

const handleBack = () => {
  router.back()
}

const handleAddTag = () => {
  if (tagInput.value.trim() && !formData.value.tags.includes(tagInput.value.trim())) {
    formData.value.tags.push(tagInput.value.trim())
    tagInput.value = ''
  }
}

const handleRemoveTag = (tag: string) => {
  formData.value.tags = formData.value.tags.filter(t => t !== tag)
}

const handleFileUpload = (file: File) => {
  formData.value.attachments.push({
    name: file.name,
    url: '#',
    size: file.size,
    type: file.type
  })
}

const handleRemoveAttachment = (index: number) => {
  formData.value.attachments.splice(index, 1)
}

const getPriorityColor = (priority: string) => {
  const map: Record<string, string> = {
    low: 'bg-gray-400',
    medium: 'bg-blue-500',
    high: 'bg-yellow-500',
    urgent: 'bg-red-500'
  }
  return map[priority] || 'bg-gray-400'
}

onMounted(() => {
})
</script>

<template>
  <div class="p-5">
    <div class="flex items-center gap-2 text-sm text-muted-foreground mb-4">
      <router-link to="/admin/dashboard" class="hover:text-foreground">首页</router-link>
      <span>/</span>
      <router-link to="/admin/oa/task" class="hover:text-foreground">任务管理</router-link>
      <span>/</span>
      <span class="text-foreground">创建任务</span>
    </div>

    <Card>
      <CardHeader>
        <div class="flex justify-between items-center">
          <CardTitle>创建任务</CardTitle>
          <Button variant="outline" @click="handleBack">
            <ArrowLeft class="w-4 h-4 mr-2" />
            返回
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div class="space-y-6 max-w-3xl">
          <div class="space-y-2">
            <Label for="title">任务标题 <span class="text-red-500">*</span></Label>
            <Input
              id="title"
              v-model="formData.title"
              placeholder="请输入任务标题"
              maxlength="200"
            />
            <p class="text-xs text-muted-foreground text-right">{{ formData.title.length }}/200</p>
          </div>

          <div class="space-y-2">
            <Label>任务类型</Label>
            <Select v-model="formData.type">
              <SelectTrigger>
                <SelectValue placeholder="请选择任务类型" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem v-for="item in typeOptions" :key="item.value" :value="item.value">
                  {{ item.label }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div class="space-y-2">
            <Label>优先级 <span class="text-red-500">*</span></Label>
            <Select v-model="formData.priority">
              <SelectTrigger>
                <SelectValue placeholder="请选择优先级" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem v-for="item in priorityOptions" :key="item.value" :value="item.value">
                  <div class="flex items-center gap-2">
                    <span :class="['w-2 h-2 rounded-full', getPriorityColor(item.value)]"></span>
                    {{ item.label }}
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div class="space-y-2">
            <Label>执行人 <span class="text-red-500">*</span></Label>
            <Select v-model="formData.assigneeId">
              <SelectTrigger>
                <SelectValue placeholder="请选择执行人" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem v-for="person in assigneeOptions" :key="person.id" :value="person.id">
                  {{ person.name }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div class="space-y-2">
            <Label>开始时间</Label>
            <Input
              type="datetime-local"
              v-model="formData.startDate"
              @change="handleStartTimeChange(formData.startDate)"
            />
          </div>

          <div class="space-y-2">
            <Label>截止日期 <span class="text-red-500">*</span></Label>
            <Input
              type="datetime-local"
              v-model="formData.dueDate"
              @change="handleDueDateChange(formData.dueDate)"
            />
          </div>

          <div class="space-y-2">
            <Label>预计工时</Label>
            <div class="flex items-center gap-2">
              <Input
                type="number"
                v-model="formData.estimatedHours"
                :min="0"
                :max="1000"
                :step="0.5"
                class="w-40"
              />
              <span class="text-sm text-muted-foreground">小时</span>
            </div>
          </div>

          <div class="space-y-2">
            <Label>任务描述</Label>
            <textarea
              v-model="formData.description"
              placeholder="请输入任务描述"
              rows="6"
              maxlength="2000"
              class="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            ></textarea>
            <p class="text-xs text-muted-foreground text-right">{{ formData.description.length }}/2000</p>
          </div>

          <div class="space-y-2">
            <Label>标签</Label>
            <div class="flex flex-wrap gap-2 mb-2">
              <Badge
                v-for="tag in formData.tags"
                :key="tag"
                variant="secondary"
                class="cursor-pointer"
                @click="handleRemoveTag(tag)"
              >
                {{ tag }}
                <X class="w-3 h-3 ml-1" />
              </Badge>
            </div>
            <div class="flex gap-2" v-if="formData.tags.length < 10">
              <Input
                v-model="tagInput"
                placeholder="输入标签后按回车"
                class="w-48"
                @keyup.enter="handleAddTag"
              />
              <Button variant="outline" size="sm" @click="handleAddTag">添加</Button>
            </div>
          </div>

          <div class="space-y-2">
            <Label>任务附件</Label>
            <FileUpload @upload="handleFileUpload" />
            <p class="text-xs text-muted-foreground">支持多种文件类型，单个文件不超过 10MB</p>
            <div v-if="formData.attachments.length > 0" class="space-y-2 mt-3">
              <div
                v-for="(file, index) in formData.attachments"
                :key="index"
                class="flex items-center gap-3 p-3 bg-gray-50 rounded-md"
              >
                <FileText class="w-5 h-5 text-gray-400" />
                <span class="flex-1 text-sm">{{ file.name }}</span>
                <span class="text-xs text-muted-foreground">{{ (file.size / 1024).toFixed(1) }} KB</span>
                <Button variant="ghost" size="sm" class="text-red-500" @click="handleRemoveAttachment(index)">
                  删除
                </Button>
              </div>
            </div>
          </div>

          <div class="flex gap-3 pt-4">
            <Button :disabled="submitLoading" @click="handleSubmit">
              立即创建
            </Button>
            <Button variant="outline" @click="handleBack">取消</Button>
          </div>
        </div>
      </CardContent>
    </Card>
  </div>
</template>

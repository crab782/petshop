<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { createTask, type TaskPriority, type TaskType } from '@/api/admin/oa/task'
import { ArrowLeft } from '@element-plus/icons-vue'
import { useRouter } from 'vue-router'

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

const formRef = ref()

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

const rules = {
  title: [{ required: true, message: '请输入任务标题', trigger: 'blur' }],
  priority: [{ required: true, message: '请选择优先级', trigger: 'change' }],
  assigneeId: [{ required: true, message: '请选择执行人', trigger: 'change' }],
  dueDate: [{ required: true, message: '请选择截止日期', trigger: 'change' }]
}

const handleStartTimeChange = (value: string) => {
  if (value && formData.value.dueDate) {
    const start = new Date(value).getTime()
    const due = new Date(formData.value.dueDate).getTime()
    if (start >= due) {
      formData.value.startDate = ''
      ElMessage.warning('开始时间必须早于截止日期')
    }
  }
}

const handleDueDateChange = (value: string) => {
  if (value && formData.value.startDate) {
    const start = new Date(formData.value.startDate).getTime()
    const due = new Date(value).getTime()
    if (start >= due) {
      formData.value.dueDate = ''
      ElMessage.warning('截止日期必须晚于开始时间')
    }
  }
}

const handleSubmit = async () => {
  if (!formRef.value) return

  await formRef.value.validate(async (valid: boolean) => {
    if (!valid) return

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
      ElMessage.success('任务创建成功')
      router.push('/admin/oa/task')
    } catch (error) {
      ElMessage.error('任务创建失败')
      console.error('Error creating task:', error)
    } finally {
      submitLoading.value = false
    }
  })
}

const handleBack = () => {
  router.back()
}

const handleTagInput = (value: string) => {
  if (value && !formData.value.tags.includes(value)) {
    formData.value.tags.push(value)
  }
}

const handleRemoveTag = (tag: string) => {
  formData.value.tags = formData.value.tags.filter(t => t !== tag)
}

onMounted(() => {
  // 可以在这里加载执行人列表
})
</script>

<template>
  <div class="task-create">
    <el-breadcrumb separator="/">
      <el-breadcrumb-item :to="{ path: '/admin/dashboard' }">首页</el-breadcrumb-item>
      <el-breadcrumb-item :to="{ path: '/admin/oa/task' }">任务管理</el-breadcrumb-item>
      <el-breadcrumb-item>创建任务</el-breadcrumb-item>
    </el-breadcrumb>

    <el-card shadow="hover" class="form-card">
      <template #header>
        <div class="card-header">
          <span>创建任务</span>
          <el-button @click="handleBack">
            <el-icon><ArrowLeft /></el-icon> 返回
          </el-button>
        </div>
      </template>

      <el-form
        ref="formRef"
        :model="formData"
        :rules="rules"
        label-width="120px"
      >
        <el-form-item label="任务标题" prop="title">
          <el-input
            v-model="formData.title"
            placeholder="请输入任务标题"
            clearable
            maxlength="200"
            show-word-limit
          />
        </el-form-item>

        <el-form-item label="任务类型" prop="type">
          <el-select
            v-model="formData.type"
            placeholder="请选择任务类型"
            style="width: 100%"
          >
            <el-option
              v-for="item in typeOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="优先级" prop="priority">
          <el-select
            v-model="formData.priority"
            placeholder="请选择优先级"
            style="width: 100%"
          >
            <el-option
              v-for="item in priorityOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            >
              <span :class="['priority-indicator', `priority-${item.value}`]"></span>
              {{ item.label }}
            </el-option>
          </el-select>
        </el-form-item>

        <el-form-item label="执行人" prop="assigneeId">
          <el-select
            v-model="formData.assigneeId"
            placeholder="请选择执行人"
            style="width: 100%"
            filterable
          >
            <el-option
              v-for="person in assigneeOptions"
              :key="person.id"
              :label="person.name"
              :value="person.id"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="开始时间">
          <el-date-picker
            v-model="formData.startDate"
            type="datetime"
            placeholder="请选择开始时间（可选）"
            value-format="YYYY-MM-DDTHH:mm:ss"
            style="width: 100%"
            @change="handleStartTimeChange"
          />
        </el-form-item>

        <el-form-item label="截止日期" prop="dueDate">
          <el-date-picker
            v-model="formData.dueDate"
            type="datetime"
            placeholder="请选择截止日期"
            value-format="YYYY-MM-DDTHH:mm:ss"
            style="width: 100%"
            @change="handleDueDateChange"
          />
        </el-form-item>

        <el-form-item label="预计工时">
          <el-input-number
            v-model="formData.estimatedHours"
            :min="0"
            :max="1000"
            :step="0.5"
            style="width: 100%"
          />
          <span class="unit">小时</span>
        </el-form-item>

        <el-form-item label="任务描述">
          <el-input
            v-model="formData.description"
            type="textarea"
            placeholder="请输入任务描述"
            :rows="6"
            maxlength="2000"
            show-word-limit
          />
        </el-form-item>

        <el-form-item label="标签">
          <el-tag
            v-for="tag in formData.tags"
            :key="tag"
            closable
            :disable-transitions="false"
            @close="handleRemoveTag(tag)"
            style="margin-right: 8px"
          >
            {{ tag }}
          </el-tag>
          <el-input
            v-if="formData.tags.length < 10"
            v-model="formData.tags[formData.tags.length]"
            class="input-new-tag"
            placeholder="输入标签后按回车"
            size="small"
            @keyup.enter="handleTagInput($event.target.value); $event.target.value = ''"
          />
        </el-form-item>

        <el-form-item label="任务附件">
          <el-upload
            action="#"
            :auto-upload="false"
            :limit="10"
            :on-change="(file) => {
              formData.attachments.push({
                name: file.name,
                url: '#',
                size: file.size,
                type: file.raw?.type || ''
              })
            }"
          >
            <el-button type="primary">选择文件</el-button>
            <template #tip>
              <div class="el-upload__tip">
                支持多种文件类型，单个文件不超过 10MB
              </div>
            </template>
          </el-upload>
          <div v-if="formData.attachments.length > 0" class="attachment-list">
            <div
              v-for="(file, index) in formData.attachments"
              :key="index"
              class="attachment-item"
            >
              <el-icon><Document /></el-icon>
              <span class="file-name">{{ file.name }}</span>
              <span class="file-size">{{ (file.size / 1024).toFixed(1) }} KB</span>
              <el-button
                type="danger"
                size="small"
                @click="formData.attachments.splice(index, 1)"
              >
                删除
              </el-button>
            </div>
          </div>
        </el-form-item>

        <el-form-item>
          <el-button type="primary" :loading="submitLoading" @click="handleSubmit">
            立即创建
          </el-button>
          <el-button @click="handleBack">取消</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<style scoped>
.task-create {
  padding: 0;
}

.form-card {
  margin-top: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.priority-indicator {
  display: inline-block;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  margin-right: 8px;
}

.priority-low {
  background-color: #909399;
}

.priority-medium {
  background-color: #409eff;
}

.priority-high {
  background-color: #e6a23c;
}

.priority-urgent {
  background-color: #f56c6c;
}

.unit {
  margin-left: 8px;
  color: #909399;
  font-size: 14px;
}

.input-new-tag {
  width: 200px;
  vertical-align: bottom;
}

.attachment-list {
  margin-top: 10px;
  width: 100%;
}

.attachment-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  background-color: #f5f7fa;
  border-radius: 4px;
  margin-bottom: 8px;
}

.file-name {
  flex: 1;
  font-size: 14px;
  color: #606266;
}

.file-size {
  font-size: 12px;
  color: #909399;
}

:deep(.el-upload__tip) {
  margin-top: 8px;
  font-size: 12px;
  color: #909399;
}

:deep(.el-tag) {
  margin-bottom: 8px;
}
</style>

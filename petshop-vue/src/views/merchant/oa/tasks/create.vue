<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { ArrowLeft } from '@element-plus/icons-vue'
import type { Task, CreateTaskData, Staff } from '@/api/oa'
import { createTask, updateTask, getTaskById, getStaffList } from '@/api/oa'

const route = useRoute()
const router = useRouter()
const formRef = ref()

// 加载状态
const loading = ref(false)
const submitting = ref(false)

// 表单数据
const formData = reactive<CreateTaskData>({
  title: '',
  description: '',
  assigneeId: 0,
  priority: 'medium',
  dueDate: ''
})

// 表单验证规则
const rules = {
  title: [
    { required: true, message: '请输入任务标题', trigger: 'blur' },
    { min: 2, max: 200, message: '长度在 2 到 200 个字符', trigger: 'blur' }
  ],
  assigneeId: [
    { required: true, message: '请选择负责人', trigger: 'change' }
  ],
  priority: [
    { required: true, message: '请选择优先级', trigger: 'change' }
  ],
  dueDate: [
    { required: true, message: '请选择截止时间', trigger: 'change' }
  ]
}

// 优先级选项
const priorityOptions = [
  { value: 'low', label: '低' },
  { value: 'medium', label: '中' },
  { value: 'high', label: '高' },
  { value: 'urgent', label: '紧急' }
]

// 员工列表
const staffList = ref<Staff[]>([])

// 是否为编辑模式
const isEdit = ref(false)
const taskId = ref<number | undefined>()

// 获取员工列表
const getStaffListData = async () => {
  try {
    const res = await getStaffList()
    staffList.value = res
  } catch (error) {
    console.error('获取员工列表失败:', error)
  }
}

// 获取任务详情（编辑模式）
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

// 提交表单
const submitForm = async () => {
  if (!formRef.value) return
  
  await formRef.value.validate(async (valid: boolean) => {
    if (!valid) return
    
    submitting.value = true
    try {
      if (isEdit.value && taskId.value) {
        await updateTask(taskId.value, formData as Partial<Task>)
        ElMessage.success('更新成功')
      } else {
        await createTask(formData)
        ElMessage.success('创建成功')
      }
      router.push('/merchant/oa/tasks')
    } catch (error) {
      console.error('提交任务失败:', error)
    } finally {
      submitting.value = false
    }
  })
}

// 返回列表
const goBack = () => {
  router.back()
}

// 初始化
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
  <div class="task-create">
    <el-card shadow="never" v-loading="loading">
      <template #header>
        <div class="card-header">
          <el-button :icon="ArrowLeft" link @click="goBack">
            返回
          </el-button>
          <h2>{{ isEdit ? '编辑任务' : '创建任务' }}</h2>
        </div>
      </template>

      <el-form ref="formRef" :model="formData" :rules="rules" label-width="120px">
        <el-form-item label="任务标题" prop="title">
          <el-input
            v-model="formData.title"
            placeholder="请输入任务标题"
            maxlength="200"
            show-word-limit
          />
        </el-form-item>

        <el-form-item label="任务描述" prop="description">
          <el-input
            v-model="formData.description"
            type="textarea"
            :rows="6"
            placeholder="请输入任务描述（选填）"
          />
        </el-form-item>

        <el-form-item label="负责人" prop="assigneeId">
          <el-select v-model="formData.assigneeId" placeholder="请选择负责人" style="width: 100%">
            <el-option
              v-for="staff in staffList"
              :key="staff.id"
              :label="staff.name"
              :value="staff.id"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="优先级" prop="priority">
          <el-select v-model="formData.priority" placeholder="请选择优先级" style="width: 100%">
            <el-option
              v-for="option in priorityOptions"
              :key="option.value"
              :label="option.label"
              :value="option.value"
            >
              <span style="float: left">{{ option.label }}</span>
              <span style="float: right; color: #8492a6; font-size: 12px; margin-left: 10px">{{ option.tip }}</span>
            </el-option>
          </el-select>
        </el-form-item>

        <el-form-item label="截止时间" prop="dueDate">
          <el-date-picker
            v-model="formData.dueDate"
            type="datetime"
            placeholder="选择截止时间"
            style="width: 100%"
            value-format="YYYY-MM-DD HH:mm:ss"
          />
        </el-form-item>

        <el-form-item>
          <el-button type="primary" :loading="submitting" @click="submitForm">
            {{ isEdit ? '保存' : '创建' }}
          </el-button>
          <el-button @click="goBack">取消</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<style scoped>
.task-create {
  padding: 20px;
  max-width: 800px;
  margin: 0 auto;
}

.card-header {
  display: flex;
  align-items: center;
  gap: 20px;
}

.card-header h2 {
  margin: 0;
  font-size: 20px;
  color: #303133;
}
</style>

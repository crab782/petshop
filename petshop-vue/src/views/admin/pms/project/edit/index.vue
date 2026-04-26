<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage, FormInstance, FormRules } from 'element-plus'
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

const router = useRouter()
const route = useRoute()

// 表单引用
const formRef = ref<FormInstance>()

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

// 新增任务表单
const taskFormVisible = ref(false)
const taskFormData = reactive<ProjectTaskRequest>({
  taskName: '',
  description: '',
  assigneeId: undefined,
  dueDate: '',
  priority: 'medium'
})

// 表单验证规则
const rules: FormRules = {
  projectName: [
    { required: true, message: '请输入项目名称', trigger: 'blur' },
    { max: 100, message: '项目名称不能超过 100 个字符', trigger: 'blur' }
  ],
  projectType: [
    { required: true, message: '请选择项目类型', trigger: 'change' }
  ],
  startDate: [
    { required: true, message: '请选择开始日期', trigger: 'change' }
  ],
  endDate: [
    { required: true, message: '请选择结束日期', trigger: 'change' }
  ],
  budget: [
    {
      type: 'number',
      min: 0,
      message: '预算必须大于等于 0',
      trigger: 'blur'
    }
  ]
}

// 项目类型选项
const projectTypeOptions = [
  { label: '推广活动', value: 'promotion' },
  { label: '营销活动', value: 'activity' },
  { label: '合作项目', value: 'cooperation' }
]

// 任务优先级选项
const priorityOptions = [
  { label: '低', value: 'low', type: 'info' },
  { label: '中', value: 'medium', type: '' },
  { label: '高', value: 'high', type: 'warning' },
  { label: '紧急', value: 'urgent', type: 'danger' }
]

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
    ElMessage.error('获取项目详情失败')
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
  taskFormVisible.value = true
}

// 保存任务
const handleSaveTask = async () => {
  if (!formData.id) {
    ElMessage.warning('请先保存项目信息')
    return
  }

  try {
    await createProjectTask(formData.id, taskFormData)
    ElMessage.success('任务添加成功')
    taskFormVisible.value = false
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
    ElMessage.error('添加任务失败')
    console.error('Error adding task:', error)
  }
}

// 删除任务
const handleDeleteTask = async (task: ProjectTask) => {
  if (!formData.id) return

  try {
    await deleteProjectTask(formData.id, task.id)
    ElMessage.success('删除成功')
    await fetchTasks(formData.id)
  } catch (error) {
    ElMessage.error('删除失败')
    console.error('Error deleting task:', error)
  }
}

// 提交表单
const handleSubmit = async () => {
  if (!formRef.value) return

  await formRef.value.validate(async (valid) => {
    if (!valid) return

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
        ElMessage.success('更新成功')
      } else {
        await createOperationProject(data)
        ElMessage.success('创建成功')
      }

      router.push('/admin/pms/project/list')
    } catch (error) {
      ElMessage.error(isEditMode.value ? '更新失败' : '创建失败')
      console.error('Error saving project:', error)
    } finally {
      submitting.value = false
    }
  })
}

// 保存草稿
const handleSaveDraft = async () => {
  if (!formRef.value) return

  await formRef.value.validate(async (valid) => {
    if (!valid) return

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
        ElMessage.success('草稿保存成功')
      } else {
        await createOperationProject(data)
        ElMessage.success('草稿保存成功')
      }

      router.push('/admin/pms/project/list')
    } catch (error) {
      ElMessage.error('保存草稿失败')
      console.error('Error saving draft:', error)
    } finally {
      submitting.value = false
    }
  })
}

// 取消返回
const handleCancel = () => {
  router.back()
}

// 日期范围验证
const validateDateRange = (rule: any, value: any, callback: any) => {
  if (formData.startDate && formData.endDate) {
    const start = new Date(formData.startDate)
    const end = new Date(formData.endDate)
    if (end < start) {
      callback(new Error('结束日期不能早于开始日期'))
    } else {
      callback()
    }
  } else {
    callback()
  }
}

onMounted(() => {
  if (isEditMode.value) {
    fetchProjectDetail()
  }
})
</script>

<template>
  <div class="project-edit">
    <el-card shadow="hover" v-loading="loading">
      <template #header>
        <div class="card-header">
          <h2 class="card-title">
            {{ isEditMode ? '编辑项目' : '新建项目' }}
          </h2>
          <el-button @click="handleCancel">
            <i class="fa fa-arrow-left"></i> 返回
          </el-button>
        </div>
      </template>

      <el-form
        ref="formRef"
        :model="formData"
        :rules="rules"
        label-width="120px"
      >
        <el-row :gutter="24">
          <!-- 基本信息 -->
          <el-col :span="24">
            <h3 class="section-title">基本信息</h3>
            <el-divider />
          </el-col>

          <el-col :span="12">
            <el-form-item label="项目名称" prop="projectName">
              <el-input
                v-model="formData.projectName"
                placeholder="请输入项目名称"
                maxlength="100"
                show-word-limit
              />
            </el-form-item>
          </el-col>

          <el-col :span="12">
            <el-form-item label="项目类型" prop="projectType">
              <el-select v-model="formData.projectType" placeholder="请选择项目类型" style="width: 100%">
                <el-option
                  v-for="option in projectTypeOptions"
                  :key="option.value"
                  :label="option.label"
                  :value="option.value"
                />
              </el-select>
            </el-form-item>
          </el-col>

          <el-col :span="24">
            <el-form-item label="项目描述" prop="description">
              <el-input
                v-model="formData.description"
                type="textarea"
                :rows="4"
                placeholder="请输入项目描述"
              />
            </el-form-item>
          </el-col>

          <el-col :span="12">
            <el-form-item label="开始日期" prop="startDate">
              <el-date-picker
                v-model="formData.startDate"
                type="date"
                placeholder="选择开始日期"
                style="width: 100%"
                format="YYYY-MM-DD"
                value-format="YYYY-MM-DD"
              />
            </el-form-item>
          </el-col>

          <el-col :span="12">
            <el-form-item label="结束日期" prop="endDate" :rules="[{ validator: validateDateRange, trigger: 'change' }]">
              <el-date-picker
                v-model="formData.endDate"
                type="date"
                placeholder="选择结束日期"
                style="width: 100%"
                format="YYYY-MM-DD"
                value-format="YYYY-MM-DD"
              />
            </el-form-item>
          </el-col>

          <el-col :span="12">
            <el-form-item label="项目预算" prop="budget">
              <el-input-number
                v-model="formData.budget"
                :min="0"
                :precision="2"
                :step="1000"
                placeholder="请输入预算金额"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>

          <el-col :span="12">
            <el-form-item label="项目负责人" prop="managerId">
              <el-select v-model="formData.managerId" placeholder="请选择负责人" style="width: 100%" clearable>
                <el-option label="张三" :value="1" />
                <el-option label="李四" :value="2" />
                <el-option label="王五" :value="3" />
              </el-select>
            </el-form-item>
          </el-col>

          <!-- 目标受众 -->
          <el-col :span="24">
            <h3 class="section-title">目标与预期</h3>
            <el-divider />
          </el-col>

          <el-col :span="24">
            <el-form-item label="目标受众" prop="targetAudience">
              <el-input
                v-model="formData.targetAudience"
                type="textarea"
                :rows="3"
                placeholder="请描述目标受众群体"
              />
            </el-form-item>
          </el-col>

          <el-col :span="24">
            <el-form-item label="预期结果" prop="expectedResult">
              <el-input
                v-model="formData.expectedResult"
                type="textarea"
                :rows="3"
                placeholder="请描述预期达成的结果"
              />
            </el-form-item>
          </el-col>

          <!-- 编辑模式显示实际结果 -->
          <el-col :span="24" v-if="isEditMode">
            <el-form-item label="实际结果" prop="actualResult">
              <el-input
                v-model="formData.actualResult"
                type="textarea"
                :rows="3"
                placeholder="请描述实际达成的结果"
              />
            </el-form-item>
          </el-col>

          <!-- 任务分解 -->
          <el-col :span="24" v-if="isEditMode">
            <h3 class="section-title">
              任务分解
              <el-button type="primary" size="small" @click="handleAddTask">
                <i class="fa fa-plus"></i> 添加任务
              </el-button>
            </h3>
            <el-divider />

            <el-table :data="tasks" style="width: 100%">
              <el-table-column prop="taskName" label="任务名称" min-width="150" />
              <el-table-column prop="description" label="任务描述" min-width="200" />
              <el-table-column prop="assigneeName" label="负责人" width="100" />
              <el-table-column prop="dueDate" label="截止日期" width="120" />
              <el-table-column label="优先级" width="80">
                <template #default="{ row }">
                  <el-tag :type="priorityOptions.find(p => p.value === row.priority)?.type" size="small">
                    {{ priorityOptions.find(p => p.value === row.priority)?.label }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column label="状态" width="100">
                <template #default="{ row }">
                  <el-tag :type="row.status === 'completed' ? 'success' : 'primary'" size="small">
                    {{ row.status === 'completed' ? '已完成' : row.status === 'in_progress' ? '进行中' : '待处理' }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column label="操作" width="120">
                <template #default="{ row }">
                  <el-button type="primary" link size="small">编辑</el-button>
                  <el-button type="danger" link size="small" @click="handleDeleteTask(row)">删除</el-button>
                </template>
              </el-table-column>
            </el-table>
          </el-col>
        </el-row>

        <!-- 提交按钮 -->
        <el-form-item>
          <el-button type="primary" :loading="submitting" @click="handleSubmit">
            {{ isEditMode ? '保存修改' : '创建项目' }}
          </el-button>
          <el-button @click="handleSaveDraft" :loading="submitting">
            保存草稿
          </el-button>
          <el-button @click="handleCancel">
            取消
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 新增任务对话框 -->
    <el-dialog
      v-model="taskFormVisible"
      title="添加任务"
      width="600px"
    >
      <el-form :model="taskFormData" label-width="100px">
        <el-form-item label="任务名称" required>
          <el-input v-model="taskFormData.taskName" placeholder="请输入任务名称" />
        </el-form-item>
        <el-form-item label="任务描述">
          <el-input
            v-model="taskFormData.description"
            type="textarea"
            :rows="3"
            placeholder="请输入任务描述"
          />
        </el-form-item>
        <el-form-item label="负责人">
          <el-select v-model="taskFormData.assigneeId" placeholder="请选择负责人" style="width: 100%">
            <el-option label="张三" :value="1" />
            <el-option label="李四" :value="2" />
            <el-option label="王五" :value="3" />
          </el-select>
        </el-form-item>
        <el-form-item label="截止日期">
          <el-date-picker
            v-model="taskFormData.dueDate"
            type="date"
            placeholder="选择截止日期"
            style="width: 100%"
            format="YYYY-MM-DD"
            value-format="YYYY-MM-DD"
          />
        </el-form-item>
        <el-form-item label="优先级">
          <el-select v-model="taskFormData.priority" style="width: 100%">
            <el-option
              v-for="option in priorityOptions"
              :key="option.value"
              :label="option.label"
              :value="option.value"
            />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="taskFormVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSaveTask">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.project-edit {
  display: flex;
  flex-direction: column;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-title {
  font-size: 20px;
  font-weight: bold;
  color: #333333;
  margin: 0;
}

.section-title {
  font-size: 16px;
  font-weight: semibold;
  color: #333333;
  margin: 24px 0 16px 0;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

:deep(.el-divider) {
  margin: 12px 0;
}
</style>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import {
  getExceptionRules,
  createExceptionRule,
  updateExceptionRule,
  deleteExceptionRule,
  toggleExceptionRule,
  type ExceptionRule,
  type ExceptionLevel,
  type ExceptionType
} from '@/api/admin/exception-management'

const loading = ref(false)
const rules = ref<ExceptionRule[]>([])
const dialogVisible = ref(false)
const dialogTitle = ref('新增规则')
const ruleFormRef = ref<FormInstance>()
const editingRuleId = ref<number | null>(null)

const ruleForm = reactive<Partial<ExceptionRule>>({
  name: '',
  description: '',
  type: 'system',
  level: 'warning',
  module: '',
  errorCodePattern: '',
  keywords: [],
  threshold: 1,
  timeWindow: 60,
  autoAssign: false,
  assignedTo: undefined,
  notifyEmail: false,
  notifySms: false,
  notifyDingtalk: false,
  escalationLevel: 1,
  escalationThreshold: 5,
  escalationTime: 30,
  enabled: true,
  priority: 0
})

const formRules: FormRules = {
  name: [{ required: true, message: '请输入规则名称', trigger: 'blur' }],
  type: [{ required: true, message: '请选择异常类型', trigger: 'change' }],
  level: [{ required: true, message: '请选择异常级别', trigger: 'change' }],
  priority: [{ required: true, message: '请输入优先级', trigger: 'blur' }]
}

const exceptionTypeOptions = [
  { value: 'system', label: '系统异常' },
  { value: 'business', label: '业务异常' },
  { value: 'data', label: '数据异常' },
  { value: 'security', label: '安全异常' },
  { value: 'performance', label: '性能异常' },
  { value: 'other', label: '其他异常' }
]

const exceptionLevelOptions = [
  { value: 'critical', label: '严重' },
  { value: 'major', label: '主要' },
  { value: 'minor', label: '次要' },
  { value: 'warning', label: '警告' },
  { value: 'info', label: '提示' }
]

// 获取规则列表
const fetchRules = async () => {
  loading.value = true
  try {
    rules.value = await getExceptionRules()
  } catch (error) {
    ElMessage.error('获取规则列表失败')
    console.error('Error fetching rules:', error)
  } finally {
    loading.value = false
  }
}

// 打开新增对话框
const handleAdd = () => {
  dialogTitle.value = '新增规则'
  editingRuleId.value = null
  resetForm()
  dialogVisible.value = true
}

// 打开编辑对话框
const handleEdit = (row: ExceptionRule) => {
  dialogTitle.value = '编辑规则'
  editingRuleId.value = row.id
  Object.assign(ruleForm, row)
  dialogVisible.value = true
}

// 保存规则
const handleSave = async () => {
  try {
    await ruleFormRef.value?.validate()
    
    if (editingRuleId.value) {
      await updateExceptionRule(editingRuleId.value, ruleForm)
      ElMessage.success('更新成功')
    } else {
      await createExceptionRule(ruleForm)
      ElMessage.success('创建成功')
    }
    
    dialogVisible.value = false
    fetchRules()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('保存失败')
    }
  }
}

// 删除规则
const handleDelete = async (row: ExceptionRule) => {
  try {
    await ElMessageBox.confirm('确定要删除此规则吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    await deleteExceptionRule(row.id)
    ElMessage.success('删除成功')
    fetchRules()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败')
    }
  }
}

// 切换规则状态
const handleToggle = async (row: ExceptionRule) => {
  try {
    await toggleExceptionRule(row.id)
    ElMessage.success('操作成功')
    fetchRules()
  } catch (error) {
    ElMessage.error('操作失败')
  }
}

// 重置表单
const resetForm = () => {
  Object.assign(ruleForm, {
    name: '',
    description: '',
    type: 'system',
    level: 'warning',
    module: '',
    errorCodePattern: '',
    keywords: [],
    threshold: 1,
    timeWindow: 60,
    autoAssign: false,
    assignedTo: undefined,
    notifyEmail: false,
    notifySms: false,
    notifyDingtalk: false,
    escalationLevel: 1,
    escalationThreshold: 5,
    escalationTime: 30,
    enabled: true,
    priority: 0
  })
  ruleFormRef.value?.clearValidate()
}

onMounted(() => {
  fetchRules()
})
</script>

<template>
  <div class="exception-rules-page">
    <el-card shadow="hover">
      <template #header>
        <div class="card-header">
          <span class="card-title">异常规则配置</span>
          <el-button type="primary" @click="handleAdd">
            <i class="fa fa-plus"></i>
            新增规则
          </el-button>
        </div>
      </template>

      <el-table v-loading="loading" :data="rules" style="width: 100%">
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="name" label="规则名称" min-width="150" />
        <el-table-column label="类型" width="100">
          <template #default="{ row }">
            {{ exceptionTypeOptions.find((opt) => opt.value === row.type)?.label }}
          </template>
        </el-table-column>
        <el-table-column label="级别" width="80">
          <template #default="{ row }">
            {{ exceptionLevelOptions.find((opt) => opt.value === row.level)?.label }}
          </template>
        </el-table-column>
        <el-table-column prop="module" label="模块" width="120" />
        <el-table-column prop="threshold" label="阈值" width="80" />
        <el-table-column prop="timeWindow" label="时间窗口 (秒)" width="100" />
        <el-table-column label="通知方式" width="150">
          <template #default="{ row }">
            <el-tag v-if="row.notifyEmail" size="small" style="margin-right: 4px">邮件</el-tag>
            <el-tag v-if="row.notifySms" size="small" style="margin-right: 4px">短信</el-tag>
            <el-tag v-if="row.notifyDingtalk" size="small">钉钉</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="状态" width="80">
          <template #default="{ row }">
            <el-tag :type="row.enabled ? 'success' : 'info'" size="small">
              {{ row.enabled ? '启用' : '禁用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="priority" label="优先级" width="80" />
        <el-table-column label="操作" width="220" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="handleEdit(row)">
              编辑
            </el-button>
            <el-switch
              v-model="row.enabled"
              :active-value="true"
              :inactive-value="false"
              @change="handleToggle(row)"
            />
            <el-button type="danger" link size="small" @click="handleDelete(row)">
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="800px"
      @close="resetForm"
    >
      <el-form ref="ruleFormRef" :model="ruleForm" :rules="formRules" label-width="120px">
        <el-row :gutter="24">
          <el-col :span="12">
            <el-form-item label="规则名称" prop="name">
              <el-input v-model="ruleForm.name" placeholder="请输入规则名称" />
            </el-form-item>
          </el-col>

          <el-col :span="12">
            <el-form-item label="优先级" prop="priority">
              <el-input-number v-model="ruleForm.priority" :min="0" :max="100" />
            </el-form-item>
          </el-col>

          <el-col :span="12">
            <el-form-item label="异常类型" prop="type">
              <el-select v-model="ruleForm.type" placeholder="请选择异常类型" style="width: 100%">
                <el-option
                  v-for="opt in exceptionTypeOptions"
                  :key="opt.value"
                  :label="opt.label"
                  :value="opt.value"
                />
              </el-select>
            </el-form-item>
          </el-col>

          <el-col :span="12">
            <el-form-item label="异常级别" prop="level">
              <el-select v-model="ruleForm.level" placeholder="请选择异常级别" style="width: 100%">
                <el-option
                  v-for="opt in exceptionLevelOptions"
                  :key="opt.value"
                  :label="opt.label"
                  :value="opt.value"
                />
              </el-select>
            </el-form-item>
          </el-col>

          <el-col :span="24">
            <el-form-item label="规则描述" prop="description">
              <el-input
                v-model="ruleForm.description"
                type="textarea"
                :rows="3"
                placeholder="请输入规则描述"
              />
            </el-form-item>
          </el-col>

          <el-col :span="12">
            <el-form-item label="模块" prop="module">
              <el-input v-model="ruleForm.module" placeholder="匹配模块，留空匹配所有" />
            </el-form-item>
          </el-col>

          <el-col :span="12">
            <el-form-item label="错误码模式" prop="errorCodePattern">
              <el-input v-model="ruleForm.errorCodePattern" placeholder="错误码正则表达式" />
            </el-form-item>
          </el-col>

          <el-col :span="12">
            <el-form-item label="触发阈值" prop="threshold">
              <el-input-number v-model="ruleForm.threshold" :min="1" />
            </el-form-item>
          </el-col>

          <el-col :span="12">
            <el-form-item label="时间窗口 (秒)" prop="timeWindow">
              <el-input-number v-model="ruleForm.timeWindow" :min="1" />
            </el-form-item>
          </el-col>

          <el-col :span="24">
            <el-form-item label="自动分配" prop="autoAssign">
              <el-switch v-model="ruleForm.autoAssign" />
              <span style="margin-left: 12px; color: #999">启用后自动分配给指定处理人</span>
            </el-form-item>
          </el-col>

          <el-col :span="24">
            <el-form-item label="通知方式" prop="notifyEmail">
              <el-checkbox v-model="ruleForm.notifyEmail">邮件通知</el-checkbox>
              <el-checkbox v-model="ruleForm.notifySms">短信通知</el-checkbox>
              <el-checkbox v-model="ruleForm.notifyDingtalk">钉钉通知</el-checkbox>
            </el-form-item>
          </el-col>

          <el-col :span="12">
            <el-form-item label="升级级别" prop="escalationLevel">
              <el-input-number v-model="ruleForm.escalationLevel" :min="1" :max="5" />
            </el-form-item>
          </el-col>

          <el-col :span="12">
            <el-form-item label="升级阈值" prop="escalationThreshold">
              <el-input-number v-model="ruleForm.escalationThreshold" :min="1" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>

      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSave">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.exception-rules-page {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-title {
  font-size: 18px;
  font-weight: bold;
  color: #333333;
}
</style>

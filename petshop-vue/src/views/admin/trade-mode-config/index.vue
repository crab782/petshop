<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Refresh, Plus, Edit, Delete, View } from '@element-plus/icons-vue'
import type { FormInstance, FormRules } from 'element-plus'

interface WorkflowStep {
  step: number
  name: string
  description: string
  actor: 'buyer' | 'seller' | 'system'
  actorLabel?: string
}

interface TradeMode {
  id: number
  name: string
  code?: string
  type: 'service' | 'product' | 'appointment'
  typeLabel?: string
  description?: string
  workflow?: string
  workflowSteps?: WorkflowStep[]
  sortOrder: number
  enabled: boolean
  createTime?: string
}

const loading = ref(false)
const tradeModes = ref<TradeMode[]>([])
const searchQuery = ref('')
const typeFilter = ref('')
const enabledFilter = ref('')
const selectedTradeModes = ref<TradeMode[]>([])
const selectedIds = ref<number[]>([])
const dialogVisible = ref(false)
const editMode = ref(false)
const workflowDialogVisible = ref(false)
const currentTradeMode = ref<TradeMode | null>(null)

const formRef = ref<FormInstance>()
const formData = ref<Partial<TradeMode>>({
  name: '',
  code: '',
  type: 'service',
  description: '',
  workflow: '[]',
  sortOrder: 0,
  enabled: true
})

const workflowForm = ref<WorkflowStep[]>([])

const formRules: FormRules = {
  name: [
    { required: true, message: '请输入模式名称', trigger: 'blur' },
    { min: 1, max: 100, message: '长度在 1 到 100 个字符', trigger: 'blur' }
  ],
  type: [
    { required: true, message: '请选择交易类型', trigger: 'change' }
  ],
  sortOrder: [
    { required: true, message: '请输入排序值', trigger: 'blur' },
    { type: 'number', message: '排序值必须为数字', trigger: 'blur' }
  ]
}

const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 0
})

const typeOptions = [
  { value: 'service', label: '服务' },
  { value: 'product', label: '商品' },
  { value: 'appointment', label: '预约' }
]

const getTypeLabel = (type: string) => {
  const option = typeOptions.find(opt => opt.value === type)
  return option ? option.label : type
}

const actorOptions = [
  { value: 'buyer', label: '买家' },
  { value: 'seller', label: '卖家' },
  { value: 'system', label: '系统' }
]

const filteredTradeModes = ref<TradeMode[]>([])

const loadTradeModes = async () => {
  loading.value = true
  try {
    const response = await fetch('/api/admin/trade-modes')
    if (!response.ok) throw new Error('获取交易模式列表失败')
    const data = await response.json()
    tradeModes.value = data.map((mode: any) => ({
      id: mode.id,
      name: mode.name,
      code: mode.code,
      type: mode.type,
      typeLabel: getTypeLabel(mode.type),
      description: mode.description,
      workflow: mode.workflow,
      workflowSteps: mode.workflow ? JSON.parse(mode.workflow) : [],
      sortOrder: mode.sortOrder,
      enabled: mode.enabled,
      createTime: mode.createdAt ? new Date(mode.createdAt).toLocaleString('zh-CN') : ''
    }))
    handleSearch()
  } catch (error) {
    ElMessage.error('加载交易模式列表失败')
    console.error('Error loading trade modes:', error)
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  let result = tradeModes.value
  
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    result = result.filter(mode =>
      mode.name.toLowerCase().includes(query) ||
      (mode.description && mode.description.toLowerCase().includes(query))
    )
  }
  
  if (typeFilter.value) {
    result = result.filter(mode => mode.type === typeFilter.value)
  }
  
  if (enabledFilter.value !== '') {
    const enabled = enabledFilter.value === 'true'
    result = result.filter(mode => mode.enabled === enabled)
  }
  
  filteredTradeModes.value = result
  pagination.value.total = result.length
  pagination.value.current = 1
}

const handleReset = () => {
  searchQuery.value = ''
  typeFilter.value = ''
  enabledFilter.value = ''
  handleSearch()
}

const handlePageChange = (page: number) => {
  pagination.value.current = page
}

const handlePageSizeChange = (size: number) => {
  pagination.value.pageSize = size
  pagination.value.current = 1
}

const handleSelectionChange = (selection: TradeMode[]) => {
  selectedTradeModes.value = selection
  selectedIds.value = selection.map(t => t.id)
}

const handleAdd = () => {
  editMode.value = false
  formData.value = {
    name: '',
    code: '',
    type: 'service',
    description: '',
    workflow: '[]',
    sortOrder: 0,
    enabled: true
  }
  dialogVisible.value = true
}

const handleEdit = (row: TradeMode) => {
  editMode.value = true
  formData.value = {
    id: row.id,
    name: row.name,
    code: row.code || '',
    type: row.type,
    description: row.description || '',
    workflow: row.workflow || '[]',
    sortOrder: row.sortOrder,
    enabled: row.enabled
  }
  dialogVisible.value = true
}

const handleSubmit = async () => {
  if (!formRef.value) return
  
  await formRef.value.validate(async (valid) => {
    if (!valid) return
    
    try {
      const url = editMode.value 
        ? `/api/admin/trade-modes/${formData.value.id}`
        : '/api/admin/trade-modes'
      
      const method = editMode.value ? 'PUT' : 'POST'
      
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData.value)
      })
      
      if (!response.ok) throw new Error(editMode.value ? '更新失败' : '创建失败')
      
      ElMessage.success(editMode.value ? '更新成功' : '创建成功')
      dialogVisible.value = false
      loadTradeModes()
    } catch (error) {
      ElMessage.error(editMode.value ? '更新失败' : '创建失败')
      console.error('Error saving trade mode:', error)
    }
  })
}

const handleDelete = async (row: TradeMode) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除交易模式 "${row.name}" 吗？此操作不可恢复！`,
      '删除确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    const response = await fetch(`/api/admin/trade-modes/${row.id}`, {
      method: 'DELETE'
    })
    
    if (!response.ok) throw new Error('删除失败')
    
    ElMessage.success('删除成功')
    loadTradeModes()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败')
      console.error('Error deleting trade mode:', error)
    }
  }
}

const handleToggleEnabled = async (row: TradeMode) => {
  try {
    const response = await fetch(`/api/admin/trade-modes/${row.id}/toggle`, {
      method: 'PUT'
    })
    
    if (!response.ok) throw new Error('状态更新失败')
    
    ElMessage.success('状态更新成功')
    loadTradeModes()
  } catch (error) {
    ElMessage.error('状态更新失败')
    console.error('Error toggling trade mode:', error)
  }
}

const handleEditWorkflow = (row: TradeMode) => {
  currentTradeMode.value = row
  if (row.workflow) {
    try {
      workflowForm.value = JSON.parse(row.workflow)
    } catch (e) {
      workflowForm.value = []
    }
  } else {
    workflowForm.value = []
  }
  workflowDialogVisible.value = true
}

const handleAddWorkflowStep = () => {
  workflowForm.value.push({
    step: workflowForm.value.length + 1,
    name: '',
    description: '',
    actor: 'buyer'
  })
}

const handleRemoveWorkflowStep = (index: number) => {
  workflowForm.value.splice(index, 1)
  workflowForm.value.forEach((step, i) => {
    step.step = i + 1
  })
}

const handleSaveWorkflow = async () => {
  if (!currentTradeMode.value) return
  
  try {
    const workflowJson = JSON.stringify(workflowForm.value)
    const updateData = {
      workflow: workflowJson
    }
    
    const response = await fetch(`/api/admin/trade-modes/${currentTradeMode.value.id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(updateData)
    })
    
    if (!response.ok) throw new Error('保存失败')
    
    ElMessage.success('保存成功')
    workflowDialogVisible.value = false
    loadTradeModes()
  } catch (error) {
    ElMessage.error('保存失败')
    console.error('Error saving workflow:', error)
  }
}

onMounted(() => {
  loadTradeModes()
})
</script>

<template>
  <div class="trade-mode-config-management">
    <el-breadcrumb separator="/">
      <el-breadcrumb-item :to="{ path: '/admin/dashboard' }">首页</el-breadcrumb-item>
      <el-breadcrumb-item>交易模式配置</el-breadcrumb-item>
    </el-breadcrumb>

    <el-card shadow="hover" class="search-card">
      <el-form :inline="true" class="search-form">
        <el-form-item label="关键词搜索">
          <el-input
            v-model="searchQuery"
            placeholder="请输入模式名称"
            clearable
            style="width: 250px"
            @keyup.enter="handleSearch"
          >
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input>
        </el-form-item>
        <el-form-item label="交易类型">
          <el-select v-model="typeFilter" placeholder="全部类型" clearable style="width: 150px">
            <el-option label="全部" value="" />
            <el-option label="服务" value="service" />
            <el-option label="商品" value="product" />
            <el-option label="预约" value="appointment" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态筛选">
          <el-select v-model="enabledFilter" placeholder="全部状态" clearable style="width: 150px">
            <el-option label="全部" value="" />
            <el-option label="启用" value="true" />
            <el-option label="禁用" value="false" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">
            <el-icon><Search /></el-icon> 搜索
          </el-button>
          <el-button @click="handleReset">
            <el-icon><Refresh /></el-icon> 重置
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card shadow="hover" class="table-card">
      <div class="batch-actions">
        <el-button type="primary" size="small" :icon="Plus" @click="handleAdd">
          添加模式
        </el-button>
      </div>

      <el-table
        :data="filteredTradeModes.slice((pagination.current - 1) * pagination.pageSize, pagination.current * pagination.pageSize)"
        v-loading="loading"
        stripe
        style="width: 100%"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="id" label="模式 ID" width="80" />
        <el-table-column prop="name" label="模式名称" min-width="150" />
        <el-table-column prop="code" label="模式编码" width="120" />
        <el-table-column prop="type" label="交易类型" width="100">
          <template #default="{ row }">
            <el-tag :type="row.type === 'service' ? 'primary' : row.type === 'product' ? 'success' : 'warning'" size="small">
              {{ row.typeLabel || row.type }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="sortOrder" label="排序" width="80" />
        <el-table-column prop="description" label="描述" min-width="200" show-overflow-tooltip />
        <el-table-column prop="enabled" label="状态" width="100">
          <template #default="{ row }">
            <el-tag v-if="row.enabled" type="success" size="small">
              启用
            </el-tag>
            <el-tag v-else type="danger" size="small">
              禁用
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="创建时间" width="180" />
        <el-table-column label="操作" width="320" fixed="right">
          <template #default="{ row }">
            <el-button
              type="primary"
              size="small"
              :icon="Edit"
              @click="handleEdit(row)"
            >
              编辑
            </el-button>
            <el-button
              type="warning"
              size="small"
              :icon="View"
              @click="handleEditWorkflow(row)"
            >
              流程
            </el-button>
            <el-button
              v-if="row.enabled"
              type="warning"
              size="small"
              @click="handleToggleEnabled(row)"
            >
              禁用
            </el-button>
            <el-button
              v-else
              type="success"
              size="small"
              @click="handleToggleEnabled(row)"
            >
              启用
            </el-button>
            <el-popconfirm
              title="确定要删除该模式吗？"
              @confirm="handleDelete(row)"
            >
              <template #reference>
                <el-button type="danger" size="small" :icon="Delete">
                  删除
                </el-button>
              </template>
            </el-popconfirm>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-wrapper">
        <el-pagination
          v-model:current-page="pagination.current"
          v-model:page-size="pagination.pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="pagination.total"
          layout="total, sizes, prev, pager, next, jumper"
          @current-change="handlePageChange"
          @size-change="handlePageSizeChange"
        />
      </div>
    </el-card>

    <el-dialog
      v-model="dialogVisible"
      :title="editMode ? '编辑交易模式' : '添加交易模式'"
      width="600px"
    >
      <el-form ref="formRef" :model="formData" :rules="formRules" label-width="120px">
        <el-form-item label="模式名称" prop="name">
          <el-input v-model="formData.name" placeholder="请输入模式名称" />
        </el-form-item>
        <el-form-item label="模式编码" prop="code">
          <el-input v-model="formData.code" placeholder="请输入模式编码（可选）" />
        </el-form-item>
        <el-form-item label="交易类型" prop="type">
          <el-select v-model="formData.type" placeholder="请选择交易类型" style="width: 100%">
            <el-option label="服务" value="service" />
            <el-option label="商品" value="product" />
            <el-option label="预约" value="appointment" />
          </el-select>
        </el-form-item>
        <el-form-item label="排序" prop="sortOrder">
          <el-input-number v-model="formData.sortOrder" :min="0" :max="999" style="width: 100%" />
        </el-form-item>
        <el-form-item label="描述" prop="description">
          <el-input
            v-model="formData.description"
            type="textarea"
            :rows="3"
            placeholder="请输入模式描述"
          />
        </el-form-item>
        <el-form-item label="状态" prop="enabled">
          <el-switch
            v-model="formData.enabled"
            active-text="启用"
            inactive-text="禁用"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>

    <el-dialog
      v-model="workflowDialogVisible"
      :title="`工作流程配置 - ${currentTradeMode?.name || ''}`"
      width="800px"
    >
      <div class="workflow-editor">
        <div class="workflow-header">
          <h4>工作流程步骤</h4>
          <el-button type="primary" size="small" :icon="Plus" @click="handleAddWorkflowStep">
            添加步骤
          </el-button>
        </div>
        
        <el-table :data="workflowForm" stripe style="width: 100%">
          <el-table-column prop="step" label="步骤" width="80" />
          <el-table-column prop="name" label="步骤名称" min-width="150">
            <template #default="{ row, $index }">
              <el-input v-model="row.name" placeholder="请输入步骤名称" size="small" />
            </template>
          </el-table-column>
          <el-table-column prop="description" label="描述" min-width="200">
            <template #default="{ row, $index }">
              <el-input v-model="row.description" placeholder="请输入步骤描述" size="small" />
            </template>
          </el-table-column>
          <el-table-column prop="actor" label="执行角色" width="150">
            <template #default="{ row, $index }">
              <el-select v-model="row.actor" placeholder="请选择" size="small" style="width: 100%">
                <el-option label="买家" value="buyer" />
                <el-option label="卖家" value="seller" />
                <el-option label="系统" value="system" />
              </el-select>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="80">
            <template #default="{ $index }">
              <el-button
                type="danger"
                size="small"
                :icon="Delete"
                @click="handleRemoveWorkflowStep($index)"
              />
            </template>
          </el-table-column>
        </el-table>
      </div>
      <template #footer>
        <el-button @click="workflowDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSaveWorkflow">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.trade-mode-config-management {
  padding: 0;
}

.search-card {
  margin-top: 20px;
}

.search-form {
  margin-bottom: 0;
}

.table-card {
  margin-top: 20px;
}

.batch-actions {
  margin-bottom: 16px;
  padding-bottom: 16px;
  border-bottom: 1px solid #ebeef5;
  display: flex;
  align-items: center;
  gap: 12px;
}

.pagination-wrapper {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

.workflow-editor {
  margin-top: 20px;
}

.workflow-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.workflow-header h4 {
  margin: 0;
  font-size: 16px;
  color: #303133;
}
</style>

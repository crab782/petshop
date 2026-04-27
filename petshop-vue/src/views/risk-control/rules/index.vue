<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'

interface RiskRule {
  id: number
  name: string
  type: string
  description?: string
  expression: string
  priority: number
  status: string
  version: number
  lastTriggeredAt?: string
  createdAt: string
  updatedAt: string
}

const loading = ref(false)
const dialogVisible = ref(false)
const testDialogVisible = ref(false)
const editMode = ref(false)
const formRef = ref<FormInstance>()
const testResult = ref<any>(null)
const testLoading = ref(false)

const searchForm = reactive({
  keyword: '',
  type: '',
  status: ''
})

const pagination = reactive({
  page: 0,
  pageSize: 10,
  total: 0
})

const tableData = ref<RiskRule[]>([])

const formData = reactive({
  id: null as number | null,
  name: '',
  type: 'brush_order',
  description: '',
  expression: '{}',
  priority: 0,
  status: 'enabled'
})

const testFormData = reactive({
  inputData: '{}'
})

const formRules: FormRules = {
  name: [
    { required: true, message: '请输入规则名称', trigger: 'blur' },
    { max: 100, message: '长度不能超过 100 个字符', trigger: 'blur' }
  ],
  type: [
    { required: true, message: '请选择规则类型', trigger: 'change' }
  ],
  expression: [
    { required: true, message: '请输入规则表达式', trigger: 'blur' },
    { 
      validator: (rule, value, callback) => {
        try {
          JSON.parse(value)
          callback()
        } catch (e) {
          callback(new Error('请输入有效的 JSON 格式'))
        }
      },
      trigger: 'blur'
    }
  ],
  priority: [
    { required: true, message: '请输入优先级', trigger: 'blur' },
    { type: 'number', min: 0, max: 100, message: '优先级范围 0-100', trigger: 'blur' }
  ]
}

const typeOptions = [
  { value: 'brush_order', label: '刷单检测' },
  { value: 'price_abnormal', label: '价格异常' },
  { value: 'content_audit', label: '内容审核' },
  { value: 'user_behavior', label: '用户行为' },
  { value: 'transaction', label: '交易风控' },
  { value: 'custom', label: '自定义' }
]

const statusOptions = [
  { value: 'enabled', label: '启用' },
  { value: 'disabled', label: '禁用' }
]

const fetchRules = async () => {
  loading.value = true
  try {
    const params = new URLSearchParams({
      page: pagination.page.toString(),
      pageSize: pagination.pageSize.toString(),
      ...(searchForm.keyword && { keyword: searchForm.keyword }),
      ...(searchForm.type && { type: searchForm.type }),
      ...(searchForm.status && { status: searchForm.status })
    })
    
    const response = await fetch(`/api/risk-control/rules?${params}`)
    if (!response.ok) throw new Error('获取规则列表失败')
    const data = await response.json()
    if (data.code === 200 && data.data) {
      tableData.value = data.data.data || []
      pagination.total = data.data.total || 0
    }
  } catch (error) {
    ElMessage.error('获取规则列表失败')
    console.error('Error fetching rules:', error)
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.page = 0
  fetchRules()
}

const handleReset = () => {
  searchForm.keyword = ''
  searchForm.type = ''
  searchForm.status = ''
  pagination.page = 0
  fetchRules()
}

const handleAdd = () => {
  editMode.value = false
  formData.id = null
  formData.name = ''
  formData.type = 'brush_order'
  formData.description = ''
  formData.expression = '{}'
  formData.priority = 0
  formData.status = 'enabled'
  dialogVisible.value = true
}

const handleEdit = (row: RiskRule) => {
  editMode.value = true
  formData.id = row.id
  formData.name = row.name
  formData.type = row.type
  formData.description = row.description || ''
  formData.expression = row.expression
  formData.priority = row.priority
  formData.status = row.status
  dialogVisible.value = true
}

const handleSubmit = async () => {
  if (!formRef.value) return
  
  await formRef.value.validate(async (valid) => {
    if (!valid) return
    
    try {
      const url = editMode.value 
        ? `/api/risk-control/rules/${formData.id}`
        : '/api/risk-control/rules'
      
      const method = editMode.value ? 'PUT' : 'POST'
      
      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })
      
      if (!response.ok) throw new Error('操作失败')
      
      ElMessage.success(editMode.value ? '更新成功' : '添加成功')
      dialogVisible.value = false
      fetchRules()
    } catch (error) {
      ElMessage.error(editMode.value ? '更新失败' : '添加失败')
      console.error('Error submitting form:', error)
    }
  })
}

const handleDelete = (row: RiskRule) => {
  ElMessageBox.confirm('确定要删除该规则吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    try {
      const response = await fetch(`/api/risk-control/rules/${row.id}`, {
        method: 'DELETE'
      })
      
      if (!response.ok) throw new Error('删除失败')
      
      ElMessage.success('删除成功')
      fetchRules()
    } catch (error) {
      ElMessage.error('删除失败')
      console.error('Error deleting:', error)
    }
  })
}

const handleStatusChange = async (row: RiskRule) => {
  try {
    const response = await fetch(`/api/risk-control/rules/${row.id}/status`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: row.status })
    })
    
    if (!response.ok) throw new Error('更新状态失败')
    
    ElMessage.success('更新状态成功')
  } catch (error) {
    ElMessage.error('更新状态失败')
    row.status = row.status === 'enabled' ? 'disabled' : 'enabled'
    console.error('Error updating status:', error)
  }
}

const handleTest = (row: RiskRule) => {
  formData.id = row.id
  testFormData.inputData = '{}'
  testResult.value = null
  testDialogVisible.value = true
}

const handleRunTest = async () => {
  if (!formData.id) return
  
  testLoading.value = true
  testResult.value = null
  
  try {
    const inputData = JSON.parse(testFormData.inputData)
    
    const response = await fetch(`/api/risk-control/rules/${formData.id}/test`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ inputData })
    })
    
    if (!response.ok) throw new Error('测试失败')
    
    const data = await response.json()
    if (data.code === 200) {
      testResult.value = data.data
      ElMessage.success('测试完成')
    }
  } catch (error: any) {
    if (error.message.includes('JSON')) {
      ElMessage.error('请输入有效的 JSON 格式测试数据')
    } else {
      ElMessage.error('测试失败')
    }
    console.error('Error running test:', error)
  } finally {
    testLoading.value = false
  }
}

const handlePageChange = (page: number) => {
  pagination.page = page - 1
  fetchRules()
}

const handleSizeChange = (size: number) => {
  pagination.pageSize = size
  pagination.page = 0
  fetchRules()
}

const getTypeLabel = (type: string) => {
  const option = typeOptions.find(opt => opt.value === type)
  return option?.label || type
}

const getStatusType = (status: string) => {
  const typeMap: Record<string, string> = {
    'enabled': 'success',
    'disabled': 'info'
  }
  return typeMap[status] || 'info'
}

const getStatusLabel = (status: string) => {
  const option = statusOptions.find(opt => opt.value === status)
  return option?.label || status
}

onMounted(() => {
  fetchRules()
})
</script>

<template>
  <div class="rules-page">
    <el-card shadow="hover">
      <template #header>
        <div class="card-header">
          <h2 class="page-title">风控规则配置</h2>
          <div class="header-actions">
            <el-button type="primary" @click="handleAdd">
              <i class="fa fa-plus"></i> 添加规则
            </el-button>
          </div>
        </div>
      </template>

      <div class="search-form">
        <el-form :inline="true" :model="searchForm">
          <el-form-item label="规则名称">
            <el-input 
              v-model="searchForm.keyword" 
              placeholder="请输入规则名称" 
              clearable
              style="width: 200px"
            />
          </el-form-item>
          <el-form-item label="规则类型">
            <el-select v-model="searchForm.type" placeholder="请选择类型" clearable style="width: 150px">
              <el-option
                v-for="option in typeOptions"
                :key="option.value"
                :label="option.label"
                :value="option.value"
              />
            </el-select>
          </el-form-item>
          <el-form-item label="状态">
            <el-select v-model="searchForm.status" placeholder="请选择状态" clearable style="width: 120px">
              <el-option
                v-for="option in statusOptions"
                :key="option.value"
                :label="option.label"
                :value="option.value"
              />
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleSearch">
              <i class="fa fa-search"></i> 搜索
            </el-button>
            <el-button @click="handleReset">
              <i class="fa fa-redo"></i> 重置
            </el-button>
          </el-form-item>
        </el-form>
      </div>

      <div class="table-container" v-loading="loading">
        <el-table :data="tableData" style="width: 100%">
          <el-table-column prop="id" label="ID" width="80" />
          <el-table-column prop="name" label="规则名称" min-width="150" />
          <el-table-column prop="type" label="类型" width="120">
            <template #default="{ row }">
              <span>{{ getTypeLabel(row.type) }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="description" label="描述" min-width="150" show-overflow-tooltip />
          <el-table-column prop="priority" label="优先级" width="80" />
          <el-table-column prop="version" label="版本" width="80" />
          <el-table-column prop="status" label="状态" width="80">
            <template #default="{ row }">
              <el-switch
                v-model="row.status"
                :active-value="'enabled'"
                :inactive-value="'disabled'"
                @change="handleStatusChange(row)"
              />
            </template>
          </el-table-column>
          <el-table-column prop="lastTriggeredAt" label="最后触发" width="160" />
          <el-table-column prop="createdAt" label="创建时间" width="160" />
          <el-table-column label="操作" width="220" fixed="right">
            <template #default="{ row }">
              <el-button type="primary" link size="small" @click="handleEdit(row)">
                <i class="fa fa-edit"></i> 编辑
              </el-button>
              <el-button type="success" link size="small" @click="handleTest(row)">
                <i class="fa fa-flask"></i> 测试
              </el-button>
              <el-button type="danger" link size="small" @click="handleDelete(row)">
                <i class="fa fa-trash"></i> 删除
              </el-button>
            </template>
          </el-table-column>
        </el-table>

        <div class="pagination-container">
          <el-pagination
            v-model:current-page="pagination.page"
            v-model:page-size="pagination.pageSize"
            :page-sizes="[10, 20, 50, 100]"
            :total="pagination.total"
            layout="total, sizes, prev, pager, next, jumper"
            @size-change="handleSizeChange"
            @current-change="handlePageChange"
          />
        </div>
      </div>
    </el-card>

    <el-dialog
      v-model="dialogVisible"
      :title="editMode ? '编辑规则' : '添加规则'"
      width="700px"
    >
      <el-form ref="formRef" :model="formData" :rules="formRules" label-width="100px">
        <el-form-item label="规则名称" prop="name">
          <el-input v-model="formData.name" placeholder="请输入规则名称" />
        </el-form-item>
        <el-form-item label="规则类型" prop="type">
          <el-select v-model="formData.type" placeholder="请选择规则类型" style="width: 100%">
            <el-option
              v-for="option in typeOptions"
              :key="option.value"
              :label="option.label"
              :value="option.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="规则描述" prop="description">
          <el-input 
            v-model="formData.description" 
            type="textarea" 
            :rows="3"
            placeholder="请输入规则描述"
          />
        </el-form-item>
        <el-form-item label="优先级" prop="priority">
          <el-input-number 
            v-model="formData.priority" 
            :min="0" 
            :max="100" 
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="规则表达式" prop="expression">
          <el-input 
            v-model="formData.expression" 
            type="textarea" 
            :rows="8"
            placeholder="请输入 JSON 格式的规则表达式"
          />
          <div class="form-tip">
            提示：规则表达式使用 JSON 格式，定义风控规则的判断条件和动作
          </div>
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-radio-group v-model="formData.status">
            <el-radio label="enabled">启用</el-radio>
            <el-radio label="disabled">禁用</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>

    <el-dialog 
      v-model="testDialogVisible" 
      title="规则测试" 
      width="800px"
    >
      <div class="test-content">
        <el-form label-width="120px">
          <el-form-item label="测试数据">
            <el-input 
              v-model="testFormData.inputData" 
              type="textarea" 
              :rows="8"
              placeholder="请输入 JSON 格式的测试数据"
            />
          </el-form-item>
        </el-form>

        <div v-if="testResult" class="test-result">
          <el-divider content-position="left">测试结果</el-divider>
          <pre class="result-json">{{ JSON.stringify(testResult, null, 2) }}</pre>
        </div>
      </div>
      <template #footer>
        <el-button @click="testDialogVisible = false">关闭</el-button>
        <el-button 
          type="primary" 
          @click="handleRunTest" 
          :loading="testLoading"
        >
          <i class="fa fa-flask"></i> 运行测试
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.rules-page {
  min-height: 100%;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.page-title {
  font-size: 20px;
  font-weight: bold;
  color: #333333;
  margin: 0;
}

.header-actions {
  display: flex;
  gap: 12px;
}

.search-form {
  margin-bottom: 20px;
}

.table-container {
  margin-top: 20px;
}

.pagination-container {
  display: flex;
  justify-content: flex-end;
  margin-top: 20px;
}

.form-tip {
  font-size: 12px;
  color: #999999;
  margin-top: 4px;
}

.test-content {
  max-height: 500px;
  overflow-y: auto;
}

.test-result {
  margin-top: 20px;
}

.result-json {
  background: #f5f7fa;
  padding: 16px;
  border-radius: 4px;
  font-family: 'Courier New', monospace;
  font-size: 13px;
  max-height: 300px;
  overflow-y: auto;
  margin: 0;
}
</style>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'

interface SensitiveWord {
  id: number
  word: string
  type: string
  level: string
  priority: number
  status: string
  createdAt: string
}

const loading = ref(false)
const dialogVisible = ref(false)
const importDialogVisible = ref(false)
const editMode = ref(false)
const formRef = ref<FormInstance>()

const searchForm = reactive({
  keyword: '',
  type: '',
  level: ''
})

const pagination = reactive({
  page: 0,
  pageSize: 10,
  total: 0
})

const tableData = ref<SensitiveWord[]>([])
const selectedRows = ref<SensitiveWord[]>([])

const formData = reactive({
  id: null as number | null,
  word: '',
  type: 'political',
  level: 'high',
  priority: 0,
  status: 'enabled'
})

const formRules: FormRules = {
  word: [
    { required: true, message: '请输入敏感词', trigger: 'blur' },
    { max: 100, message: '长度不能超过 100 个字符', trigger: 'blur' }
  ],
  type: [
    { required: true, message: '请选择类型', trigger: 'change' }
  ],
  level: [
    { required: true, message: '请选择级别', trigger: 'change' }
  ],
  priority: [
    { required: true, message: '请输入优先级', trigger: 'blur' },
    { type: 'number', min: 0, max: 100, message: '优先级范围 0-100', trigger: 'blur' }
  ]
}

const typeOptions = [
  { value: 'political', label: '政治敏感' },
  { value: 'pornographic', label: '色情低俗' },
  { value: 'violent', label: '暴力恐怖' },
  { value: 'advertisement', label: '广告推广' },
  { value: 'abuse', label: '辱骂诽谤' },
  { value: 'other', label: '其他' }
]

const levelOptions = [
  { value: 'low', label: '低' },
  { value: 'medium', label: '中' },
  { value: 'high', label: '高' },
  { value: 'critical', label: '危急' }
]

const statusOptions = [
  { value: 'enabled', label: '启用' },
  { value: 'disabled', label: '禁用' }
]

const fetchSensitiveWords = async () => {
  loading.value = true
  try {
    const params = new URLSearchParams({
      page: pagination.page.toString(),
      pageSize: pagination.pageSize.toString(),
      ...(searchForm.keyword && { keyword: searchForm.keyword }),
      ...(searchForm.type && { type: searchForm.type }),
      ...(searchForm.level && { level: searchForm.level })
    })
    
    const response = await fetch(`/api/risk-control/sensitive-words?${params}`)
    if (!response.ok) throw new Error('获取敏感词列表失败')
    const data = await response.json()
    if (data.code === 200 && data.data) {
      tableData.value = data.data.data || []
      pagination.total = data.data.total || 0
    }
  } catch (error) {
    ElMessage.error('获取敏感词列表失败')
    console.error('Error fetching sensitive words:', error)
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.page = 0
  fetchSensitiveWords()
}

const handleReset = () => {
  searchForm.keyword = ''
  searchForm.type = ''
  searchForm.level = ''
  pagination.page = 0
  fetchSensitiveWords()
}

const handleAdd = () => {
  editMode.value = false
  formData.id = null
  formData.word = ''
  formData.type = 'political'
  formData.level = 'high'
  formData.priority = 0
  formData.status = 'enabled'
  dialogVisible.value = true
}

const handleEdit = (row: SensitiveWord) => {
  editMode.value = true
  formData.id = row.id
  formData.word = row.word
  formData.type = row.type
  formData.level = row.level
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
        ? `/api/risk-control/sensitive-words/${formData.id}`
        : '/api/risk-control/sensitive-words'
      
      const method = editMode.value ? 'PUT' : 'POST'
      
      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })
      
      if (!response.ok) throw new Error('操作失败')
      
      ElMessage.success(editMode.value ? '更新成功' : '添加成功')
      dialogVisible.value = false
      fetchSensitiveWords()
    } catch (error) {
      ElMessage.error(editMode.value ? '更新失败' : '添加失败')
      console.error('Error submitting form:', error)
    }
  })
}

const handleDelete = (row: SensitiveWord) => {
  ElMessageBox.confirm('确定要删除该敏感词吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    try {
      const response = await fetch(`/api/risk-control/sensitive-words/${row.id}`, {
        method: 'DELETE'
      })
      
      if (!response.ok) throw new Error('删除失败')
      
      ElMessage.success('删除成功')
      fetchSensitiveWords()
    } catch (error) {
      ElMessage.error('删除失败')
      console.error('Error deleting:', error)
    }
  })
}

const handleStatusChange = async (row: SensitiveWord) => {
  try {
    const response = await fetch(`/api/risk-control/sensitive-words/${row.id}/status`, {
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

const handleBatchDelete = () => {
  if (selectedRows.value.length === 0) {
    ElMessage.warning('请选择要删除的记录')
    return
  }
  
  ElMessageBox.confirm(`确定要删除选中的 ${selectedRows.value.length} 条记录吗？`, '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    try {
      const ids = selectedRows.value.map(item => item.id)
      const response = await fetch('/api/risk-control/sensitive-words/batch-delete', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ids })
      })
      
      if (!response.ok) throw new Error('批量删除失败')
      
      ElMessage.success('批量删除成功')
      selectedRows.value = []
      fetchSensitiveWords()
    } catch (error) {
      ElMessage.error('批量删除失败')
      console.error('Error batch deleting:', error)
    }
  })
}

const handleImport = () => {
  importDialogVisible.value = true
}

const handleExport = async () => {
  try {
    const response = await fetch('/api/risk-control/sensitive-words/export', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...(searchForm.keyword && { keyword: searchForm.keyword }),
        ...(searchForm.type && { type: searchForm.type }),
        ...(searchForm.level && { level: searchForm.level })
      })
    })
    
    if (!response.ok) throw new Error('导出失败')
    
    const blob = await response.blob()
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `敏感词列表_${new Date().getTime()}.xlsx`
    link.click()
    window.URL.revokeObjectURL(url)
    
    ElMessage.success('导出成功')
  } catch (error) {
    ElMessage.error('导出失败')
    console.error('Error exporting:', error)
  }
}

const handleSelectionChange = (selection: SensitiveWord[]) => {
  selectedRows.value = selection
}

const handlePageChange = (page: number) => {
  pagination.page = page - 1
  fetchSensitiveWords()
}

const handleSizeChange = (size: number) => {
  pagination.pageSize = size
  pagination.page = 0
  fetchSensitiveWords()
}

const getTypeLabel = (type: string) => {
  const option = typeOptions.find(opt => opt.value === type)
  return option?.label || type
}

const getLevelType = (level: string) => {
  const typeMap: Record<string, string> = {
    'low': 'info',
    'medium': 'warning',
    'high': 'danger',
    'critical': 'danger'
  }
  return typeMap[level] || 'info'
}

const getLevelLabel = (level: string) => {
  const option = levelOptions.find(opt => opt.value === level)
  return option?.label || level
}

onMounted(() => {
  fetchSensitiveWords()
})
</script>

<template>
  <div class="sensitive-words-page">
    <el-card shadow="hover">
      <template #header>
        <div class="card-header">
          <h2 class="page-title">敏感词管理</h2>
          <div class="header-actions">
            <el-button type="primary" @click="handleAdd">
              <i class="fa fa-plus"></i> 添加
            </el-button>
            <el-button @click="handleImport">
              <i class="fa fa-upload"></i> 导入
            </el-button>
            <el-button @click="handleExport">
              <i class="fa fa-download"></i> 导出
            </el-button>
            <el-button 
              type="danger" 
              @click="handleBatchDelete" 
              :disabled="selectedRows.length === 0"
            >
              <i class="fa fa-trash"></i> 批量删除
            </el-button>
          </div>
        </div>
      </template>

      <div class="search-form">
        <el-form :inline="true" :model="searchForm">
          <el-form-item label="关键词">
            <el-input 
              v-model="searchForm.keyword" 
              placeholder="请输入敏感词" 
              clearable
              style="width: 200px"
            />
          </el-form-item>
          <el-form-item label="类型">
            <el-select v-model="searchForm.type" placeholder="请选择类型" clearable style="width: 150px">
              <el-option
                v-for="option in typeOptions"
                :key="option.value"
                :label="option.label"
                :value="option.value"
              />
            </el-select>
          </el-form-item>
          <el-form-item label="级别">
            <el-select v-model="searchForm.level" placeholder="请选择级别" clearable style="width: 120px">
              <el-option
                v-for="option in levelOptions"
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
        <el-table
          :data="tableData"
          style="width: 100%"
          @selection-change="handleSelectionChange"
        >
          <el-table-column type="selection" width="55" />
          <el-table-column prop="id" label="ID" width="80" />
          <el-table-column prop="word" label="敏感词" min-width="150" />
          <el-table-column prop="type" label="类型" width="120">
            <template #default="{ row }">
              <span>{{ getTypeLabel(row.type) }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="level" label="级别" width="80">
            <template #default="{ row }">
              <el-tag :type="getLevelType(row.level)" size="small">
                {{ getLevelLabel(row.level) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="priority" label="优先级" width="80" />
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
          <el-table-column prop="createdAt" label="创建时间" width="160" />
          <el-table-column label="操作" width="180" fixed="right">
            <template #default="{ row }">
              <el-button type="primary" link size="small" @click="handleEdit(row)">
                <i class="fa fa-edit"></i> 编辑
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
      :title="editMode ? '编辑敏感词' : '添加敏感词'"
      width="500px"
    >
      <el-form ref="formRef" :model="formData" :rules="formRules" label-width="100px">
        <el-form-item label="敏感词" prop="word">
          <el-input v-model="formData.word" placeholder="请输入敏感词" />
        </el-form-item>
        <el-form-item label="类型" prop="type">
          <el-select v-model="formData.type" placeholder="请选择类型" style="width: 100%">
            <el-option
              v-for="option in typeOptions"
              :key="option.value"
              :label="option.label"
              :value="option.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="级别" prop="level">
          <el-select v-model="formData.level" placeholder="请选择级别" style="width: 100%">
            <el-option
              v-for="option in levelOptions"
              :key="option.value"
              :label="option.label"
              :value="option.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="优先级" prop="priority">
          <el-input-number 
            v-model="formData.priority" 
            :min="0" 
            :max="100" 
            style="width: 100%"
          />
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

    <el-dialog v-model="importDialogVisible" title="批量导入敏感词" width="600px">
      <el-upload
        drag
        action="/api/risk-control/sensitive-words/import"
        :multiple="false"
        :show-file-list="true"
        accept=".xlsx,.xls,.csv"
        :on-success="() => {
          ElMessage.success('导入成功')
          importDialogVisible.value = false
          fetchSensitiveWords()
        }"
        :on-error="() => ElMessage.error('导入失败')"
      >
        <i class="fa fa-upload fa-2x"></i>
        <div class="el-upload__text">
          将文件拖到此处，或<em>点击上传</em>
        </div>
        <template #tip>
          <div class="el-upload__tip">
            只能上传 xlsx/xls/csv 文件
          </div>
        </template>
      </el-upload>
    </el-dialog>
  </div>
</template>

<style scoped>
.sensitive-words-page {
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
</style>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { ElMessage, ElMessageBox, type FormInstance, type FormRules } from 'element-plus'
import {
  getPrivacyConfigs,
  createPrivacyConfig,
  updatePrivacyConfig,
  deletePrivacyConfig,
  type PrivacyConfig
} from '@/api/platform-operations'
import { Search, Refresh, Plus, Edit, Delete } from '@element-plus/icons-vue'

defineOptions({
  name: 'PrivacyConfig'
})

const loading = ref(false)
const dialogVisible = ref(false)
const dialogTitle = ref('添加配置')
const formLoading = ref(false)

const searchForm = ref({
  type: '',
  category: ''
})

const configList = ref<PrivacyConfig[]>([])
const selectedRows = ref<PrivacyConfig[]>([])
const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 0
})

const formData = ref<Partial<PrivacyConfig>>({
  type: '',
  key: '',
  value: '',
  description: '',
  required: false,
  status: 'enabled'
})

const formRef = ref<FormInstance>()

const formRules: FormRules = {
  type: [
    { required: true, message: '请选择配置类型', trigger: 'change' }
  ],
  key: [
    { required: true, message: '请输入配置键', trigger: 'blur' },
    { max: 100, message: '长度不能超过 100 个字符', trigger: 'blur' }
  ],
  value: [
    { required: true, message: '请输入配置值', trigger: 'blur' }
  ],
  description: [
    { max: 500, message: '长度不能超过 500 个字符', trigger: 'blur' }
  ]
}

const typeOptions = [
  { label: '隐私政策', value: 'privacy_policy' },
  { label: '用户协议', value: 'user_agreement' },
  { label: '数据收集', value: 'data_collection' },
  { label: '数据共享', value: 'data_sharing' },
  { label: 'Cookie 政策', value: 'cookie_policy' },
  { label: '儿童隐私', value: 'children_privacy' },
  { label: '其他', value: 'other' }
]

const categoryOptions = [
  { label: '用户隐私', value: 'user_privacy' },
  { label: '数据安全', value: 'data_security' },
  { label: '第三方共享', value: 'third_party' },
  { label: '法律法规', value: 'legal' },
  { label: '其他', value: 'other' }
]

const statusOptions = [
  { label: '启用', value: 'enabled' },
  { label: '禁用', value: 'disabled' }
]

const filteredList = computed(() => {
  let result = configList.value
  
  if (searchForm.value.type) {
    result = result.filter(item => item.type === searchForm.value.type)
  }
  
  return result
})

const paginatedList = computed(() => {
  const start = (pagination.value.current - 1) * pagination.value.pageSize
  const end = start + pagination.value.pageSize
  return filteredList.value.slice(start, end)
})

const loadConfigs = async () => {
  loading.value = true
  try {
    const res = await getPrivacyConfigs({
      page: pagination.value.current,
      size: pagination.value.pageSize,
      status: searchForm.value.category || undefined
    })
    
    if (res.code === 200 && res.data) {
      configList.value = Array.isArray(res.data) ? res.data : []
      pagination.value.total = configList.value.length
    }
  } catch (error) {
    ElMessage.error('加载配置列表失败')
    console.error('Error loading privacy configs:', error)
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.value.current = 1
  loadConfigs()
}

const handleReset = () => {
  searchForm.value = {
    type: '',
    category: ''
  }
  pagination.value.current = 1
  loadConfigs()
}

const handlePageChange = (page: number) => {
  pagination.value.current = page
}

const handlePageSizeChange = (size: number) => {
  pagination.value.pageSize = size
  pagination.value.current = 1
}

const handleSelectionChange = (selection: PrivacyConfig[]) => {
  selectedRows.value = selection
}

const handleAdd = () => {
  dialogTitle.value = '添加配置'
  formData.value = {
    type: '',
    key: '',
    value: '',
    description: '',
    required: false,
    status: 'enabled'
  }
  formRef.value?.clearValidate()
  dialogVisible.value = true
}

const handleEdit = (row: PrivacyConfig) => {
  dialogTitle.value = '编辑配置'
  formData.value = { ...row }
  formRef.value?.clearValidate()
  dialogVisible.value = true
}

const handleSubmit = async () => {
  if (!formRef.value) return
  
  await formRef.value.validate(async (valid) => {
    if (!valid) return
    
    formLoading.value = true
    try {
      if (formData.value.id) {
        await updatePrivacyConfig(formData.value.id, formData.value)
        ElMessage.success('更新成功')
      } else {
        await createPrivacyConfig(formData.value)
        ElMessage.success('添加成功')
      }
      dialogVisible.value = false
      loadConfigs()
    } catch (error) {
      ElMessage.error(formData.value.id ? '更新失败' : '添加失败')
      console.error('Error saving privacy config:', error)
    } finally {
      formLoading.value = false
    }
  })
}

const handleDelete = async (row: PrivacyConfig) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除配置 "${row.key}" 吗？此操作不可恢复！`,
      '删除确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    await deletePrivacyConfig(row.id)
    ElMessage.success('删除成功')
    loadConfigs()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败')
      console.error('Error deleting privacy config:', error)
    }
  }
}

const handleStatusChange = async (row: PrivacyConfig) => {
  const newStatus = row.status === 'enabled' ? 'disabled' : 'enabled'
  const action = newStatus === 'enabled' ? '启用' : '禁用'
  
  try {
    await updatePrivacyConfig(row.id, { status: newStatus })
    ElMessage.success(`${action}成功`)
    row.status = newStatus
  } catch (error) {
    ElMessage.error(`${action}失败`)
    console.error('Error updating status:', error)
    row.status = newStatus === 'enabled' ? 'disabled' : 'enabled'
  }
}

const getTypeLabel = (type: string) => {
  return typeOptions.find(opt => opt.value === type)?.label || type
}

const getCategoryLabel = (category: string) => {
  return categoryOptions.find(opt => opt.value === category)?.label || category
}

onMounted(() => {
  loadConfigs()
})
</script>

<template>
  <div class="privacy-config-page">
    <el-breadcrumb separator="/">
      <el-breadcrumb-item :to="{ path: '/admin/dashboard' }">首页</el-breadcrumb-item>
      <el-breadcrumb-item>合规运营</el-breadcrumb-item>
      <el-breadcrumb-item>隐私配置</el-breadcrumb-item>
    </el-breadcrumb>

    <el-card shadow="hover" class="search-card">
      <el-form :inline="true" class="search-form">
        <el-form-item label="配置类型">
          <el-select
            v-model="searchForm.type"
            placeholder="请选择"
            clearable
            style="width: 180px"
          >
            <el-option
              v-for="opt in typeOptions"
              :key="opt.value"
              :label="opt.label"
              :value="opt.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="分类">
          <el-select
            v-model="searchForm.category"
            placeholder="请选择"
            clearable
            style="width: 180px"
          >
            <el-option
              v-for="opt in categoryOptions"
              :key="opt.value"
              :label="opt.label"
              :value="opt.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" :icon="Search" @click="handleSearch">
            搜索
          </el-button>
          <el-button :icon="Refresh" @click="handleReset">
            重置
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card shadow="hover" class="table-card">
      <template #header>
        <div class="card-header">
          <span class="title">隐私保护配置</span>
          <el-button type="primary" :icon="Plus" @click="handleAdd">
            添加配置
          </el-button>
        </div>
      </template>

      <div class="batch-actions" v-if="selectedRows.length > 0">
        <span class="selected-info">已选择 {{ selectedRows.length }} 项</span>
      </div>

      <el-table
        :data="paginatedList"
        v-loading="loading"
        stripe
        style="width: 100%"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="type" label="配置类型" width="120">
          <template #default="{ row }">
            <el-tag size="small">{{ getTypeLabel(row.type) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="key" label="配置键" min-width="150" />
        <el-table-column prop="value" label="配置值" min-width="200" show-overflow-tooltip />
        <el-table-column prop="description" label="描述" min-width="180" show-overflow-tooltip />
        <el-table-column label="是否必需" width="80">
          <template #default="{ row }">
            <el-tag :type="row.required ? 'success' : 'info'" size="small">
              {{ row.required ? '是' : '否' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-switch
              v-model="row.status"
              :active-value="'enabled'"
              :inactive-value="'disabled'"
              @change="handleStatusChange(row)"
            />
          </template>
        </el-table-column>
        <el-table-column prop="createdAt" label="创建时间" width="180" />
        <el-table-column label="操作" width="180" fixed="right">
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
              type="danger"
              size="small"
              :icon="Delete"
              @click="handleDelete(row)"
            >
              删除
            </el-button>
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
      :title="dialogTitle"
      width="700px"
      :close-on-click-modal="false"
    >
      <el-form
        ref="formRef"
        :model="formData"
        :rules="formRules"
        label-width="120px"
      >
        <el-form-item label="配置类型" prop="type">
          <el-select v-model="formData.type" placeholder="请选择配置类型" style="width: 100%">
            <el-option
              v-for="opt in typeOptions"
              :key="opt.value"
              :label="opt.label"
              :value="opt.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="配置键" prop="key">
          <el-input
            v-model="formData.key"
            placeholder="请输入配置键"
            maxlength="100"
            show-word-limit
          />
        </el-form-item>
        <el-form-item label="配置值" prop="value">
          <el-input
            v-model="formData.value"
            placeholder="请输入配置值"
            type="textarea"
            :rows="3"
          />
        </el-form-item>
        <el-form-item label="描述" prop="description">
          <el-input
            v-model="formData.description"
            placeholder="请输入描述信息"
            type="textarea"
            :rows="2"
            maxlength="500"
            show-word-limit
          />
        </el-form-item>
        <el-form-item label="是否必需" prop="required">
          <el-switch v-model="formData.required" />
          <span class="form-tip">必需配置项用户必须同意才能使用服务</span>
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-radio-group v-model="formData.status">
            <el-radio label="enabled">启用</el-radio>
            <el-radio label="disabled">禁用</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" :loading="formLoading" @click="handleSubmit">
            确定
          </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.privacy-config-page {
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

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.title {
  font-size: 16px;
  font-weight: 600;
}

.batch-actions {
  margin-bottom: 16px;
  padding-bottom: 16px;
  border-bottom: 1px solid #ebeef5;
  display: flex;
  align-items: center;
  gap: 12px;
}

.selected-info {
  color: #909399;
  font-size: 14px;
}

.pagination-wrapper {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

.form-tip {
  margin-left: 10px;
  color: #909399;
  font-size: 12px;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}
</style>
